import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sun, 
  Search, 
  ArrowRight, 
  Zap, 
  MapPin, 
  ShieldCheck, 
  MessageCircle,
  Smartphone,
  Phone,
  LayoutDashboard,
  CheckCircle2,
  Clock,
  Wrench,
  Truck
} from 'lucide-react';
import Quotation from './Quotation';
import Logo from './Logo';

interface CustomerPortalProps {
  onAdminClick?: () => void;
}

export default function CustomerPortal({ onAdminClick }: CustomerPortalProps) {
  const [view, setView] = useState<'home' | 'quote' | 'track'>('home');
  const [trackInfo, setTrackInfo] = useState({ phone: '', orderId: '' });
  const [projectStatus, setProjectStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate lookup
    setTimeout(() => {
      setProjectStatus({
        customerName: 'Jaya Chandra',
        status: 'Installation',
        progress: 65,
        steps: [
          { label: 'Site Survey', done: true, date: '2026-05-01' },
          { label: 'Approval', done: true, date: '2026-05-03' },
          { label: 'Material Delivery', done: true, date: '2026-05-04' },
          { label: 'Panel Installation', done: false, active: true },
          { label: 'Final Audit', done: false }
        ]
      });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#F9FAF7] text-[#3A4D39]">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <button onClick={() => setView('home')} className="hover:opacity-80 transition-opacity">
            <Logo className="h-10 w-auto" />
          </button>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setView('quote')}
              className="text-[10px] font-black uppercase tracking-widest text-[#3A4D39] hover:text-[#5A7D5A]"
            >
              Get Quote
            </button>
            <button 
              onClick={() => setView('track')}
              className="px-6 py-2.5 bg-[#3A4D39] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:shadow-green-900/20 transition-all"
            >
              Track Project
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-20"
            >
              {/* Hero Section */}
              <section className="text-center space-y-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#5A7D5A]/10 rounded-full text-[#3A4D39] text-[10px] font-black uppercase tracking-widest mb-4">
                  <Sun size={14} className="animate-spin-slow" /> 
                  Sustainable Living with NGlow
                </div>
                <h1 className="text-5xl md:text-7xl font-serif font-black leading-tight max-w-4xl mx-auto">
                  Solar andhra Pradesh.<br/>
                  <span className="text-[#5A7D5A]">Clear transparency.</span>
                </h1>
                <p className="text-[#6A7163] max-w-xl mx-auto text-sm leading-relaxed">
                  The most advanced solar platform for homes and businesses in Andhra Pradesh. 
                  Generate AI-powered quotes and track your installation in real-time.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <button 
                    onClick={() => setView('quote')}
                    className="w-full sm:w-auto px-10 py-5 bg-[#3A4D39] text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-105 transition-all flex items-center justify-center gap-3"
                  >
                    Start AI Quotation <ArrowRight size={18} />
                  </button>
                  <button 
                    onClick={() => setView('track')}
                    className="w-full sm:w-auto px-10 py-5 bg-white text-[#3A4D39] border-2 border-[#3A4D39]/5 rounded-3xl font-black text-xs uppercase tracking-widest hover:border-[#3A4D39]/20 transition-all flex items-center justify-center gap-3"
                  >
                    <LayoutDashboard size={18} /> Track Installation
                  </button>
                </div>
              </section>

              {/* Features Grid */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  { icon: Zap, title: "Smart Projection", desc: "Our AI engine analyzes your bill and roof to suggest the perfect system size." },
                  { icon: ShieldCheck, title: "Govt. Subsidy", desc: "Full support for PM SURYAGHAR and MNRE subsidies for all AP residents." },
                  { icon: MessageCircle, title: "24/7 Support", desc: "Get real-time updates and support via our smart dashboard." }
                ].map((f, i) => (
                  <div key={i} className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
                    <div className="bg-[#F9FAF7] p-4 rounded-2xl w-fit text-[#3A4D39]"><f.icon size={24} /></div>
                    <h3 className="text-xl font-bold font-serif">{f.title}</h3>
                    <p className="text-[#6A7163] text-xs leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </section>

              {/* Contact / Footer CTA */}
              <section className="bg-[#3A4D39] rounded-[3rem] p-12 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl" />
                <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
                  <div>
                    <h2 className="text-4xl font-serif font-black mb-6">Ready to switch to clean energy?</h2>
                    <p className="text-white/70 text-sm mb-8">Join thousands of households in Andhra Pradesh making the change today.</p>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2">
                        <Phone size={16} />
                        <span className="font-bold text-sm">+91 9701322611</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#A2C18C] mb-4">Corporate Office</p>
                    <p className="text-sm font-bold">NGlow Energy Private Limited</p>
                    <p className="text-xs text-white/60 mt-2 leading-relaxed">
                      #3-21, Sri Ganga Arcade,<br/>
                      Near RDO Office, Anakapalli,<br/>
                      Andhra Pradesh - 531001
                    </p>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {view === 'quote' && (
            <motion.div
              key="quote"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="flex items-center gap-4 mb-10">
                <button onClick={() => setView('home')} className="p-3 bg-white rounded-2xl border border-gray-100 hover:bg-gray-50 text-[#3A4D39] transition-all">
                  <ArrowRight size={20} className="rotate-180" />
                </button>
                <div>
                  <h2 className="text-2xl font-serif font-black text-[#3A4D39]">AI System Configurator</h2>
                  <p className="text-[10px] font-black text-[#5A7D5A] uppercase tracking-widest mt-1">Get your formal proposal in seconds</p>
                </div>
              </div>
              <Quotation />
            </motion.div>
          )}

          {view === 'track' && (
            <motion.div
              key="track"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-xl mx-auto"
            >
              {!projectStatus ? (
                <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-2xl space-y-8">
                  <div className="text-center">
                    <div className="bg-[#F9FAF7] p-5 rounded-full w-fit mx-auto mb-6 text-[#3A4D39]">
                      <Smartphone size={32} />
                    </div>
                    <h2 className="text-3xl font-serif font-black text-[#3A4D39]">Track Your Order</h2>
                    <p className="text-xs text-[#6A7163] mt-2">Enter your details to see the current status of your installation.</p>
                  </div>

                  <form onSubmit={handleTrack} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#A9B388]">Phone Number</label>
                      <input 
                        type="tel"
                        required
                        value={trackInfo.phone}
                        onChange={(e) => setTrackInfo({ ...trackInfo, phone: e.target.value })}
                        className="w-full px-6 py-4 bg-[#F9FAF7] border border-[#E8ECE0] rounded-2xl outline-none focus:ring-2 focus:ring-[#3A4D39]/10 font-bold transition-all"
                        placeholder="+91 XXXXX XXXXX"
                      />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-[#A9B388]">Order ID</label>
                       <input 
                        type="text"
                        required
                        value={trackInfo.orderId}
                        onChange={(e) => setTrackInfo({ ...trackInfo, orderId: e.target.value })}
                        className="w-full px-6 py-4 bg-[#F9FAF7] border border-[#E8ECE0] rounded-2xl outline-none focus:ring-2 focus:ring-[#3A4D39]/10 font-bold transition-all"
                        placeholder="NGEPL-XXXX"
                      />
                    </div>
                    <button 
                      type="submit"
                      disabled={loading}
                      className="w-full py-5 bg-[#3A4D39] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {loading ? 'Searching Dynamics...' : 'Check Status'}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="bg-[#3A4D39] p-8 rounded-3xl text-white shadow-xl">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest mb-1">PROJECT TRACKING</p>
                        <h3 className="text-2xl font-serif font-black">{projectStatus.customerName}</h3>
                      </div>
                      <div className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                        {projectStatus.status}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                        <span>Total Progress</span>
                        <span>{projectStatus.progress}%</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${projectStatus.progress}%` }}
                          className="h-full bg-[#A2C18C]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-[#A9B388]">Installation Steps</h4>
                    <div className="space-y-4">
                      {projectStatus.steps.map((step: any, idx: number) => (
                        <div key={idx} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${step.done ? 'bg-[#5A7D5A] text-white' : step.active ? 'bg-[#3A4D39] text-white ring-4 ring-[#3A4D39]/10' : 'bg-gray-100 text-gray-300'}`}>
                              {step.done ? <CheckCircle2 size={16} /> : step.active ? <Clock size={16} /> : <Wrench size={16} />}
                            </div>
                            {idx < projectStatus.steps.length - 1 && <div className={`w-0.5 h-full ${step.done ? 'bg-[#5A7D5A]' : 'bg-gray-100'}`} />}
                          </div>
                          <div className="pb-8">
                            <p className={`text-sm font-bold ${step.done ? 'text-[#3A4D39]' : step.active ? 'text-[#3A4D39]' : 'text-gray-400'}`}>{step.label}</p>
                            {step.date && <p className="text-[10px] text-[#A9B388] font-bold mt-1 uppercase tracking-widest">{step.date}</p>}
                            {step.active && <p className="text-[10px] text-[#D4A373] font-bold mt-1 uppercase tracking-widest">Current Action</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => setProjectStatus(null)}
                    className="w-full py-4 text-[10px] font-black text-[#A9B388] uppercase tracking-[0.2em] hover:text-[#3A4D39] transition-colors"
                  >
                    Track another order
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Branding */}
      <footer className="max-w-7xl mx-auto px-6 py-20 border-t border-gray-100 mt-20">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <Logo className="h-8 opacity-40 grayscale" />
          <div className="flex gap-8 text-[10px] font-black text-[#A9B388] uppercase tracking-[0.2em]">
            <button onClick={onAdminClick} className="hover:text-[#3A4D39]">Admin Login</button>
            <a href="#" className="hover:text-[#3A4D39]">Privacy</a>
            <a href="#" className="hover:text-[#3A4D39]">Terms</a>
          </div>
          <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">© 2025 NGlow Energy Industries</p>
        </div>
      </footer>
    </div>
  );
}
