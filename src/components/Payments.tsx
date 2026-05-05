import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Download, 
  Filter, 
  Plus, 
  Search, 
  ArrowUpRight, 
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { fetchInvoices } from '../services/api';

interface Invoice {
  id: number;
  customer_name: string;
  amount: number;
  status: 'Pending' | 'Paid' | 'Overdue';
  due_date: string;
  created_at: string;
}

export default function Payments() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        const data = await fetchInvoices();
        setInvoices(data);
      } catch (err) {
        console.error('Failed to fetch invoices:', err);
      } finally {
        setLoading(false);
      }
    };
    loadInvoices();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Paid': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'Pending': return <Clock className="w-4 h-4 text-orange-500" />;
      case 'Overdue': return <AlertCircle className="w-4 h-4 text-red-500" />;
      default: return null;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Paid': return 'bg-green-50 text-green-700 border-green-100';
      case 'Pending': return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'Overdue': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  const filteredInvoices = invoices.filter(inv => 
    inv.customer_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.status === 'Paid' ? inv.amount : 0), 0);
  const pendingAmount = invoices.reduce((sum, inv) => sum + (inv.status === 'Pending' ? inv.amount : 0), 0);

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-[40px] border border-[#E8ECE0] shadow-sm"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F1F3EA] flex items-center justify-center text-[#5A7D5A]">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#6A7163] uppercase tracking-widest">Total Collected</p>
              <p className="text-2xl font-black text-[#3A4D39]">₹{totalRevenue.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-green-600 bg-green-50 px-3 py-1.5 rounded-full w-fit">
            <ArrowUpRight className="w-3 h-3" /> 14% increase
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-8 rounded-[40px] border border-[#E8ECE0] shadow-sm"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF1E6] flex items-center justify-center text-[#D4A373]">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#6A7163] uppercase tracking-widest">Outstanding</p>
              <p className="text-2xl font-black text-[#3A4D39]">₹{pendingAmount.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#D4A373] bg-[#FEF6EE] px-3 py-1.5 rounded-full w-fit">
            <Clock className="w-3 h-3" /> {invoices.filter(i => i.status === 'Pending').length} Invoices pending
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-[#3A4D39] p-8 rounded-[40px] shadow-xl text-white overflow-hidden relative"
        >
          <div className="relative z-10">
            <p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-2">Collection Efficiency</p>
            <p className="text-4xl font-black mb-4">98.2%</p>
            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '98.2%' }}
                className="bg-white h-full"
              />
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 opacity-10">
            <CreditCard size={200} />
          </div>
        </motion.div>
      </div>

      <div className="bg-white border border-[#E8ECE0] rounded-[40px] shadow-sm overflow-hidden">
        <div className="p-8 border-b border-[#E8ECE0] flex flex-col sm:flex-row gap-6 items-center justify-between bg-[#F9FAF7]">
          <div>
            <h3 className="text-2xl font-bold font-serif text-[#3A4D39]">Recent Invoices</h3>
            <p className="text-[#6A7163] text-sm font-medium mt-1">Financial summary and collection protocols from SQL</p>
          </div>
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A9B388]" />
              <input 
                value={search}
                onChange={e => setSearch(e.target.value)}
                type="text" 
                placeholder="Bill ID or Customer" 
                className="pl-12 pr-4 py-3 bg-white border border-[#E8ECE0] rounded-full text-xs font-bold uppercase tracking-wider focus:ring-2 focus:ring-[#5A7D5A]/20 outline-none w-full sm:w-72" 
              />
            </div>
            <button className="p-3 hover:bg-white border border-[#E8ECE0] rounded-2xl text-[#6A7163] transition-all shadow-sm"><Download className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-20 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
              <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Accessing SQL Ledgers...</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#E8ECE0] text-[10px] font-black text-[#A9B388] uppercase tracking-[0.25em]">
                  <th className="px-8 py-6 uppercase">Document</th>
                  <th className="px-8 py-6 uppercase">Customer</th>
                  <th className="px-8 py-6 uppercase">Amount (₹)</th>
                  <th className="px-8 py-6 uppercase">Due Date</th>
                  <th className="px-8 py-6 uppercase">Clearance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8ECE0] text-sm">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F9FAF7] transition-all group">
                    <td className="px-8 py-6">
                      <p className="font-bold text-[#3A4D39] font-serif">INV-{String(inv.id).padStart(4, '0')}</p>
                      <p className="text-[10px] font-bold text-[#A9B388] uppercase tracking-wider mt-1">Digital Bill</p>
                    </td>
                    <td className="px-8 py-6 font-bold text-[#3A4D39] font-serif">{inv.customer_name}</td>
                    <td className="px-8 py-6 font-bold text-[#3A4D39] font-serif">₹{inv.amount.toLocaleString()}</td>
                    <td className="px-8 py-6 text-[#6A7163] font-medium">{inv.due_date}</td>
                    <td className="px-8 py-6">
                      <span className={`px-5 py-2 rounded-full text-[10px] font-bold border flex items-center gap-2 w-fit uppercase tracking-widest ${getStatusStyle(inv.status)}`}>
                        {getStatusIcon(inv.status)}
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
