import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  Users, 
  Sun, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight,
  Activity,
  MapPin,
  Loader2
} from 'lucide-react';
import { fetchStats } from '../services/api';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';

const chartData = [
  { name: 'Jan', revenue: 4000, installations: 24 },
  { name: 'Feb', revenue: 3000, installations: 18 },
  { name: 'Mar', revenue: 5000, installations: 32 },
  { name: 'Apr', revenue: 4500, installations: 28 },
  { name: 'May', revenue: 6000, installations: 38 },
  { name: 'Jun', revenue: 5500, installations: 35 },
];

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await fetchStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load stats:', err);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
     return (
       <div className="p-20 flex flex-col items-center justify-center gap-4">
         <Loader2 className="w-10 h-10 text-[#5A7D5A] animate-spin" />
         <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Loading Intelligence...</p>
       </div>
     );
  }

  const statCards = [
    { label: 'Total Leads', value: stats?.totalLeads || 0, change: '+12.5%', icon: Users, trend: 'up' },
    { label: 'Conversion Rate', value: `${stats?.conversionRate || 0}%`, change: '+3.2%', icon: TrendingUp, trend: 'up' },
    { label: 'Active Projects', value: stats?.activeProjects || 0, change: '+18.4%', icon: Activity, trend: 'up' },
    { label: 'Inventory Units', value: stats?.totalInventory || 0, change: '+5.7%', icon: Sun, trend: 'up' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="bg-orange-50 p-3 rounded-xl">
                <stat.icon className="w-6 h-6 text-orange-600" />
              </div>
              <span className={`flex items-center text-xs font-bold px-2 py-1 rounded-full ${
                stat.trend === 'up' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
              }`}>
                {stat.trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                {stat.change}
              </span>
            </div>
            <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Performance Trend</h3>
              <p className="text-gray-500 text-sm">Monthly installations and revenue</p>
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Area type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Funnel Chart */}
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-8">Lead Funnel</h3>
          <div className="space-y-6">
            {[
              { name: 'Leads', value: stats?.totalLeads || 0, color: 'bg-blue-500' },
              { name: 'Projects', value: stats?.activeProjects || 0, color: 'bg-orange-500' },
              { name: 'Completed', value: stats?.completedProjects || 0, color: 'bg-green-500' },
            ].map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-xs mb-2 text-gray-500 font-medium uppercase tracking-wider">
                  <span>{item.name}</span>
                  <span className="text-gray-900 font-bold">{item.value}</span>
                </div>
                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: stats?.totalLeads > 0 ? `${(item.value / stats.totalLeads) * 100}%` : '0%' }}
                    className={`h-full rounded-full ${item.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
