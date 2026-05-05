import React from 'react';
import Logo from './Logo';
import { 
  LayoutDashboard, 
  Users, 
  Zap, 
  Package, 
  ClipboardList, 
  CreditCard, 
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles
} from 'lucide-react';
import { View } from '../App';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PortalUser {
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  role?: 'admin' | 'customer';
}

export default function Layout({ 
  children, 
  currentView, 
  onViewChange,
  user,
  onLogout
}: { 
  children: React.ReactNode; 
  currentView: View; 
  onViewChange: (view: View) => void;
  user: PortalUser;
  onLogout: () => void;
}) {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'crm', label: 'Customers', icon: Users },
    { id: 'quotation', label: 'AI Quotation', icon: Zap },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'tracker', label: 'Projects', icon: ClipboardList },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'insights', label: 'AI Engine', icon: Sparkles },
  ] as const;

  const filteredMenu = menuItems;

  return (
    <div className="flex h-screen bg-[#F8F9FA] overflow-hidden font-sans">
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-[#0A0A0A] text-white transition-all duration-300 ease-in-out flex flex-col shrink-0",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="p-4 flex flex-col items-center">
          <Logo variant="light" className={isSidebarOpen ? "w-40" : "w-12"} />
          {isSidebarOpen && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[8px] font-black tracking-[0.4em] text-[#4ADE80] uppercase mt-2 opacity-60"
            >
              System Portal
            </motion.span>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-8 overflow-y-auto">
          {filteredMenu.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group",
                currentView === item.id 
                  ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20" 
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", currentView === item.id ? "text-white" : "text-gray-400")} />
              {isSidebarOpen && (
                <span className="font-medium whitespace-nowrap">{item.label}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="px-4 py-6 border-t border-white/10 space-y-2">
          <button 
            onClick={() => onViewChange('settings')}
            className={cn(
              "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group",
              currentView === 'settings' ? "bg-white/10 text-white" : "text-gray-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <Settings className="w-5 h-5 flex-shrink-0" />
            {isSidebarOpen && <span className="font-medium">Settings</span>}
          </button>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all font-bold"
          >
            <LogOut className="w-5 h-5" />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-20 border-b border-gray-200 bg-white px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-xl font-semibold capitalize text-gray-900">{currentView.replace('-', ' ')}</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right mr-4 hidden sm:block">
              <p className="text-sm font-semibold text-gray-900">{user.displayName || 'Solar Expert'}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.displayName || ''} className="w-10 h-10 rounded-full border-2 border-orange-500/10" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold border-2 border-orange-500/10">
                {user.displayName?.charAt(0) || 'U'}
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8 relative">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
