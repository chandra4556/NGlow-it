import { useState, useEffect, FormEvent } from 'react';
import { 
  ClipboardList, 
  MapPin, 
  User, 
  Calendar, 
  CheckCircle2, 
  Circle, 
  ChevronRight,
  Plus,
  MoreVertical,
  Activity,
  Image as ImageIcon,
  ExternalLink,
  X,
  Loader2,
  FileText,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchProjects, createProjectInvoice } from '../services/api';

interface Project {
  id: string | number;
  title: string;
  customer_name: string;
  capacity: string;
  status: string;
  progress: number;
  start_date: string;
  end_date: string;
  assigned_to: string;
}

const stagesMapping: Record<string, string> = {
  'Planning': 'Design',
  'Survey': 'Survey',
  'Execution': 'Installation',
  'Completed': 'Handover',
  'Approval': 'Approval'
};

const stages = ['Survey', 'Design', 'Approval', 'Installation', 'Handover'] as const;

export default function Tracker() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [invoicingId, setInvoicingId] = useState<number | string | null>(null);
  const [view, setView] = useState<'list' | 'kanban'>('kanban');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    customer: '',
    address: '',
    stage: 'Survey' as const,
    technician: '',
    deadline: '',
    progress: 0
  });

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await fetchProjects();
      setProjects(data);
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreateInvoice = async (p: Project) => {
    try {
      setInvoicingId(p.id);
      await createProjectInvoice(p.id, 150000); // Default milestone payment
      alert(`Invoice generated for ${p.customer_name}`);
    } catch (err) {
      console.error('Invoice error:', err);
    } finally {
      setInvoicingId(null);
    }
  };

  const getMappedStage = (status: string) => stagesMapping[status] || 'Survey';

  const handleAddProject = (e: FormEvent) => {
    e.preventDefault();
    // Implementation for adding project would go here
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-[2rem] sm:rounded-full border border-[#E8ECE0] shadow-sm gap-4">
        <div className="flex bg-gray-100 rounded-full p-1 gap-1 w-full sm:w-auto">
          <button 
            onClick={() => setView('kanban')}
            className={`flex-1 sm:px-6 py-2 text-sm font-medium rounded-full transition-all ${view === 'kanban' ? 'bg-white shadow-sm text-orange-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Kanban
          </button>
          <button 
            onClick={() => setView('list')}
            className={`flex-1 sm:px-6 py-2 text-sm font-medium rounded-full transition-all ${view === 'list' ? 'bg-white shadow-sm text-orange-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            List
          </button>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-2 bg-orange-500 text-white rounded-full font-semibold text-sm hover:bg-orange-600 transition-all shadow-md w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      {view === 'kanban' ? (
        <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide -mx-2 px-2">
          {stages.map((stage) => (
            <div key={stage} className="min-w-[340px] max-w-[340px] flex flex-col gap-6">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-700">{stage}</h3>
                  <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs font-medium">
                    {projects.filter(p => getMappedStage(p.status) === stage).length}
                  </span>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-2xl p-4 min-h-[500px] flex flex-col gap-4">
                {projects.filter(p => getMappedStage(p.status) === stage).map((p) => (
                  <motion.div 
                    layoutId={String(p.id)}
                    key={p.id} 
                    className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-move group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">PRJ-{p.id}</span>
                    </div>
                    
                    <h4 className="font-bold text-gray-900 mb-1">{p.title}</h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-4">
                      <MapPin className="w-3 h-3" /> {p.customer_name}
                    </p>

                    <div className="space-y-3 pt-4 border-t border-gray-50">
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                        <span>Progress</span>
                        <span className="font-semibold text-orange-600">{p.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-orange-500 rounded-full transition-all duration-500"
                          style={{ width: `${p.progress}%` }}
                        />
                      </div>

                      <div className="flex justify-between items-center bg-gray-50 p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-xs font-bold text-orange-600">
                            {p.assigned_to?.charAt(0)}
                          </div>
                          <span className="text-xs font-medium text-gray-700">{p.assigned_to}</span>
                        </div>
                        <span className="text-xs font-bold text-gray-400">{p.capacity}</span>
                      </div>

                      <button 
                        onClick={(e) => { e.stopPropagation(); handleCreateInvoice(p); }}
                        disabled={invoicingId === p.id}
                        className="w-full mt-2 flex items-center justify-center gap-2 py-2 bg-white hover:bg-gray-50 text-gray-600 rounded-lg text-xs font-semibold border border-gray-200 transition-all"
                      >
                        {invoicingId === p.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CreditCard className="w-3 h-3" />}
                        Invoice
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E8ECE0] rounded-[40px] shadow-sm overflow-hidden py-10 px-4">
           {loading ? (
             <div className="p-20 flex flex-col items-center justify-center gap-4">
               <Loader2 className="w-10 h-10 text-[#5A7D5A] animate-spin" />
               <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Accessing Ledgers...</p>
             </div>
           ) : (
           <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-bottom border-gray-100">
                <th className="px-6 py-4 text-[10px] font-black text-[#A9B388] uppercase tracking-[0.2em]">Project</th>
                <th className="px-6 py-4 text-[10px] font-black text-[#A9B388] uppercase tracking-[0.2em]">Stage</th>
                <th className="px-6 py-4 text-[10px] font-black text-[#A9B388] uppercase tracking-[0.2em]">Progress</th>
                <th className="px-6 py-4 text-[10px] font-black text-[#A9B388] uppercase tracking-[0.2em]">Technician</th>
                <th className="px-6 py-4 text-[10px] font-black text-[#A9B388] uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/30 transition-all group font-medium">
                  <td className="px-6 py-5">
                    <p className="font-bold text-[#3A4D39]">{p.title}</p>
                    <p className="text-[10px] text-[#6A7163] uppercase tracking-wider">{p.customer_name}</p>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 bg-[#F1F3EA] text-[#5A7D5A] text-[10px] font-black rounded-full border border-[#E8ECE0] uppercase tracking-widest">{p.status}</span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-[#F1F3EA] h-2 rounded-full overflow-hidden">
                        <div className="h-full bg-[#5A7D5A] rounded-full" style={{ width: `${p.progress}%` }} />
                      </div>
                      <span className="text-xs font-bold text-[#3A4D39]">{p.progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-xs text-[#3A4D39]">{p.assigned_to}</p>
                    <p className="text-[10px] text-[#D4A373] uppercase font-black tracking-wider">{p.capacity}</p>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button 
                      onClick={() => handleCreateInvoice(p)}
                      disabled={invoicingId === p.id}
                      className="p-2 text-[#6A7163] hover:text-[#D4A373] transition-colors"
                      title="Generate Invoice"
                    >
                      {invoicingId === p.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
           )}
        </div>
      )}

      {/* Add Project Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-900">Initiate Project</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleAddProject} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Customer / Project Name</label>
                    <input 
                      required
                      value={newProject.customer}
                      onChange={e => setNewProject({...newProject, customer: e.target.value})}
                      type="text" 
                      className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium" 
                      placeholder="e.g. Sunrise Apartment"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Site Address</label>
                    <input 
                      required
                      value={newProject.address}
                      onChange={e => setNewProject({...newProject, address: e.target.value})}
                      type="text" 
                      className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium" 
                      placeholder="e.g. South Delhi, Plot 4"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Assigned Tech</label>
                      <input 
                        required
                        value={newProject.technician}
                        onChange={e => setNewProject({...newProject, technician: e.target.value})}
                        type="text" 
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium" 
                        placeholder="e.g. Rahul Singh"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Installation Target</label>
                      <input 
                        required
                        value={newProject.deadline}
                        onChange={e => setNewProject({...newProject, deadline: e.target.value})}
                        type="date" 
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium" 
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-gray-500 font-bold hover:bg-gray-50 rounded-2xl">Cancel</button>
                  <button type="submit" className="flex-1 py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-lg">Create Project</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
