import { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Download, Filter, FileText, ChevronDown, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { fetchStats } from '../services/api';

const COLORS = ['#5A7D5A', '#D4A373', '#A9B388', '#3A4D39'];

export default function Reports() {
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

  const conversionData = stats ? [
    { name: 'Total Leads', value: stats.totalLeads },
    { name: 'Active Projects', value: stats.activeProjects },
    { name: 'Completed', value: stats.completedProjects },
  ] : [];

  if (loading) {
    return (
      <div className="p-20 flex flex-col items-center justify-center gap-4 bg-white rounded-[40px] border border-[#E8ECE0] shadow-sm">
        <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
        <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Generating SQL Business Intelligence...</p>
      </div>
    );
  }

  const salesData = [
    { name: 'Jan', offline: 40, online: 24, referral: 24 },
    { name: 'Feb', offline: 30, online: 13, referral: 22 },
    { name: 'Mar', offline: 20, online: 98, referral: 22 },
    { name: 'Apr', offline: 27, online: 39, referral: 20 },
    { name: 'May', offline: 18, online: 48, referral: 21 },
    { name: 'Jun', offline: 23, online: 38, referral: 25 },
  ];

  return (
    <div className="space-y-8">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-6 justify-between items-center bg-white p-8 rounded-[40px] border border-[#E8ECE0] shadow-sm">
        <div>
          <h2 className="text-2xl font-bold font-serif text-[#3A4D39] tracking-tight">Performance Analytics</h2>
          <p className="text-[#6A7163] text-sm font-medium mt-1">Real-time sync with Core Database Architecture</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-8 py-3 bg-[#F9FAF7] text-[#6A7163] border border-[#E8ECE0] rounded-2xl font-bold text-xs hover:bg-[#F1F3EA] transition-all uppercase tracking-widest shadow-sm">
            <Filter className="w-4 h-4" /> Period
          </button>
          <div className="relative group">
            <button className="flex items-center gap-3 px-8 py-3 bg-[#5A7D5A] text-white rounded-2xl font-bold text-xs hover:bg-[#4D6A4D] transition-all uppercase tracking-[0.15em] shadow-lg">
              <Download className="w-4 h-4" /> Export Report <ChevronDown className="w-4 h-4 text-[#A9B388]" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales by Source */}
        <div className="bg-white p-10 rounded-[40px] border border-[#E8ECE0] shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-bold font-serif text-[#3A4D39] text-xl tracking-tight">Lead Source Distribution</h3>
            <span className="text-[10px] font-black text-[#A9B388] uppercase tracking-[0.2em] bg-[#F9FAF7] px-4 py-2 rounded-full border border-[#E8ECE0]">Live SQL Sync</span>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8ECE0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6A7163', fontSize: 11, fontWeight: 'bold'}} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6A7163', fontSize: 11, fontWeight: 'bold'}} />
                <Tooltip 
                  cursor={{fill: '#F9FAF7'}}
                  contentStyle={{borderRadius: '24px', border: '1px solid #E8ECE0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.05)', padding: '16px'}}
                />
                <Legend iconType="circle" wrapperStyle={{paddingTop: '30px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em'}} />
                <Bar dataKey="online" fill="#5A7D5A" radius={[6, 6, 0, 0]} name="Website Leads" />
                <Bar dataKey="offline" fill="#D4A373" radius={[6, 6, 0, 0]} name="Walk-ins" />
                <Bar dataKey="referral" fill="#A9B388" radius={[6, 6, 0, 0]} name="Referrals" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conversion Funnel */}
        <div className="bg-white p-10 rounded-[40px] border border-[#E8ECE0] shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-bold font-serif text-[#3A4D39] text-xl tracking-tight">Project Conversion Funnel</h3>
            <span className="text-[10px] font-black text-[#5A7D5A] uppercase tracking-[0.2em] bg-[#F1F3EA] px-4 py-2 rounded-full border border-[#E8ECE0]">{stats?.conversionRate}% Efficiency</span>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={conversionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {conversionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{borderRadius: '24px', border: '1px solid #E8ECE0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.05)', padding: '16px'}}
                />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Report Table */}
      <div className="bg-white p-10 rounded-[40px] border border-[#E8ECE0] shadow-sm">
        <h3 className="font-bold font-serif text-[#3A4D39] text-xl mb-8 tracking-tight">Generated Protocols</h3>
        <div className="grid grid-cols-1 gap-4">
          {[
            { name: 'Monthly Performance - Q2 Projections', size: '2.4 MB', date: 'May 01, 2024' },
            { name: 'Supply Chain Integrity Analysis', size: '1.8 MB', date: 'April 15, 2024' },
            { name: 'Technician Yield Metrics', size: '3.1 MB', date: 'April 02, 2024' },
          ].map((report, i) => (
            <div key={i} className="flex items-center justify-between p-6 bg-[#F9FAF7] rounded-[2rem] group hover:bg-[#F1F3EA] transition-all cursor-pointer border border-[#E8ECE0]">
              <div className="flex items-center gap-5">
                <div className="bg-white p-4 rounded-2xl shadow-sm text-[#A9B388] group-hover:text-[#5A7D5A] transition-all border border-[#E8ECE0] group-hover:scale-110">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-[#3A4D39] font-serif tracking-tight">{report.name}</p>
                  <p className="text-[10px] text-[#6A7163] font-bold uppercase tracking-widest mt-1 opacity-70">{report.size} • Issued {report.date}</p>
                </div>
              </div>
              <button className="p-3 bg-white border border-[#E8ECE0] rounded-xl text-[#3A4D39] group-hover:bg-[#5A7D5A] group-hover:text-white shadow-sm transition-all">
                <Download className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
