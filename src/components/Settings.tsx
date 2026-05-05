import { User as UserIcon, Shield, Bell, Database, LogOut, ChevronRight, Moon, Globe, Mail, Code, Terminal, Copy, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';

interface SettingsProps {
  user: any;
  onLogout: () => void;
}

const SQL_SCHEMA = `-- 1. MYSQL PRODUCTION SCHEMA (Use in MySQL Workbench)
-- --------------------------------------------------
CREATE TABLE leads (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  status VARCHAR(50) DEFAULT 'New',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  customer_name VARCHAR(255),
  capacity VARCHAR(50),
  status VARCHAR(50) DEFAULT 'Planning',
  progress INT DEFAULT 0,
  lead_id INT,
  FOREIGN KEY (lead_id) REFERENCES leads(id)
);

CREATE TABLE invoices (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_name VARCHAR(255) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  due_date DATE,
  project_id INT,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

-- 2. SQLITE LOCAL SCHEMA (Internal Use Only)
-- --------------------------------------------------
-- Table structure for SQLite local development
-- uses INTEGER PRIMARY KEY AUTOINCREMENT syntax.`;

export default function Settings({ user, onLogout }: SettingsProps) {
  const [showSql, setShowSql] = useState(false);

  const sections = [
    {
      title: 'Profile & Account',
      items: [
        { icon: UserIcon, label: 'Profile Information', desc: 'Update your display name and photo' },
        { icon: Mail, label: 'Email Security', desc: user?.email || 'admin@nglow.in' },
      ]
    },
    {
      title: 'System Preferences',
      items: [
        { icon: Moon, label: 'Appearance', desc: 'Light / Dark mode selection' },
        { icon: Globe, label: 'Region & Currency', desc: 'INR (₹) • IST' },
        { icon: Bell, label: 'Notifications', desc: 'Email and Push configurations' },
      ]
    },
    {
      title: 'Database & Backend',
      items: [
        { icon: Database, label: 'SQL Management', desc: 'View MySQL / SQLite architecture', onClick: () => setShowSql(true) },
        { icon: Shield, label: 'API Protocols', desc: 'AI Quotation engine limits' },
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden relative">
        <div className="flex items-center gap-8 mb-10">
          <div className="w-24 h-24 rounded-[2rem] bg-orange-100 flex items-center justify-center text-3xl font-black text-orange-600 border-4 border-white shadow-xl">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="" className="w-full h-full rounded-[2rem] object-cover" />
            ) : (
              user?.displayName?.charAt(0) || 'A'
            )}
          </div>
          <div>
            <h2 className="text-3xl font-bold font-serif text-gray-900">{user?.displayName || 'Solar Expert'}</h2>
            <p className="text-gray-500 font-medium">{user?.email || 'System Administrator'}</p>
            <div className="flex gap-2 mt-4">
              <span className="px-4 py-1 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-green-100">Verified Admin</span>
              <span className="px-4 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-blue-100">Solar Tier-1</span>
            </div>
          </div>
        </div>

        <div className="space-y-10">
          {sections.map((section, idx) => (
            <div key={idx} className="space-y-4">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] pl-2">{section.title}</h3>
              <div className="grid gap-2">
                {section.items.map((item, i) => (
                  <button 
                    key={i} 
                    onClick={item.onClick}
                    className="w-full flex items-center justify-between p-6 bg-gray-50 rounded-[2rem] hover:bg-gray-100 transition-all group"
                  >
                    <div className="flex items-center gap-6">
                      <div className="bg-white p-3.5 rounded-2xl shadow-sm text-gray-400 group-hover:text-gray-900 transition-all border border-gray-100">
                        <item.icon className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-gray-900 group-hover:translate-x-1 transition-transform">{item.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-900 transition-all translate-x-0 group-hover:translate-x-2" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-gray-50">
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-3 py-5 bg-red-50 text-red-600 rounded-[2rem] font-bold hover:bg-red-100 transition-all group"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> Sign Out from All Devices
          </button>
        </div>
      </div>

      {/* SQL Modal */}
      <AnimatePresence>
        {showSql && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSql(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-900 text-white rounded-lg">
                    <Terminal size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">SQL Database Logic</h3>
                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Connect to External MySQL/SQLite</p>
                  </div>
                </div>
                <button onClick={() => setShowSql(false)} className="p-2 hover:bg-white rounded-full transition-colors">
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <div className="p-8 overflow-y-auto bg-[#0a0a0b]">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">v2.1.0 Architecture</span>
                  <button 
                    onClick={() => navigator.clipboard.writeText(SQL_SCHEMA)}
                    className="flex items-center gap-2 text-[10px] font-black text-white/40 hover:text-white uppercase tracking-widest"
                  >
                    <Copy size={12} /> Copy Code
                  </button>
                </div>
                <pre className="text-green-500 font-mono text-sm leading-relaxed overflow-x-auto whitespace-pre-wrap">
                  {SQL_SCHEMA}
                </pre>
              </div>

              <div className="p-6 bg-gray-50 border-t border-gray-100 text-center">
                <p className="text-xs text-gray-400 italic">Use these commands to recreate the architecture in your own production environment.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="text-center opacity-40">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">NGlow Solar Terminal v2.1.0 • Schema: MULTI-SQL</p>
      </div>
    </div>
  );
}
