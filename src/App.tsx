/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CRM from './components/CRM';
import Quotation from './components/Quotation';
import Inventory from './components/Inventory';
import Tracker from './components/Tracker';
import Payments from './components/Payments';
import Reports from './components/Reports';
import Settings from './components/Settings';
import SolarInsights from './components/SolarInsights';
import Chatbot from './components/Chatbot';
import Logo from './components/Logo';
import { auth } from './lib/firebase';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import { LogIn, Sun, Lock, User as UserIcon, AlertCircle, Phone, Mail, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export type View = 'dashboard' | 'crm' | 'quotation' | 'inventory' | 'tracker' | 'payments' | 'reports' | 'insights' | 'settings';

interface LocalUser {
  displayName: string;
  email: string;
  photoURL: string | null;
  role: 'admin' | 'customer';
}

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [user, setUser] = useState<LocalUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginType, setLoginType] = useState<'admin' | 'phone' | 'google'>('admin');
  
  // Admin Login States
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Phone Login States
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  
  const [error, setError] = useState('');

  useEffect(() => {
    // Check Firebase Auth state first
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const newUser: LocalUser = {
          displayName: firebaseUser.displayName || 'Solar User',
          email: firebaseUser.email || '',
          photoURL: firebaseUser.photoURL,
          role: firebaseUser.email === 'thannmay12@gmail.com' ? 'admin' : 'customer' // Set user as admin based on email
        };
        setUser(newUser);
        localStorage.setItem('nglow_user', JSON.stringify(newUser));
        if (newUser.role === 'customer') {
          setCurrentView('quotation');
        }
      } else {
        // Fallback to local storage for local admin login
        const storedUser = localStorage.getItem('nglow_user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const metaEnv = (import.meta as any).env || {};
    const expectedId = (metaEnv.VITE_ADMIN_ID || 'NGLOW').trim().toUpperCase();
    const expectedPassword = (metaEnv.VITE_ADMIN_PASSWORD || 'SOLAR').trim();

    const inputId = adminId.trim().toUpperCase();
    const inputPassword = password.trim();

    if (inputId === expectedId && inputPassword === expectedPassword) {
      const newUser: LocalUser = {
        displayName: 'Solar Admin',
        email: 'admin@nglow.in',
        photoURL: null,
        role: 'admin'
      };
      setUser(newUser);
      localStorage.setItem('nglow_user', JSON.stringify(newUser));
      setCurrentView('dashboard');
    } else {
      setError('Invalid Admin ID or Password');
    }
  };

  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleGoogleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    setError('');
    
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error("Login failed", err);
      if (err.code === 'auth/popup-blocked') {
        setError('Popup blocked! Please allow popups for this site or open the app in a new tab.');
      } else if (err.code === 'auth/cancelled-popup-request') {
        setError('Another login request is already in progress.');
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError('Login window was closed before completion.');
      } else {
        setError(err.message || 'Google Login failed');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handlePhoneLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      setError('Enter phone number');
      return;
    }
    
    if (!otpSent) {
      setOtpSent(true);
      setError('');
      // In a real app, you would use Firebase phone verification here
      console.log("OTP Sent to", phone);
    } else {
      if (otp === '123456') { // Mock OTP for demo
        const newUser: LocalUser = {
          displayName: 'Phone User',
          email: phone,
          photoURL: null,
          role: 'customer'
        };
        setUser(newUser);
        localStorage.setItem('nglow_user', JSON.stringify(newUser));
        setCurrentView('quotation');
      } else {
        setError('Invalid OTP. Try 123456');
      }
    }
  };

  const handleLogout = () => {
    auth.signOut();
    setUser(null);
    localStorage.removeItem('nglow_user');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center">
        <Sun className="w-12 h-12 text-orange-500 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div id="login-container" className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-orange-100"
        >
          <div className="flex items-center justify-center mx-auto mb-8">
            <Logo className="w-full max-w-[200px]" />
          </div>
          
          <div className="flex p-1 bg-gray-100 rounded-xl mb-8">
            <button 
              onClick={() => { setLoginType('admin'); setError(''); }}
              className={`flex-1 py-2 rounded-lg transition-all text-sm font-medium ${loginType === 'admin' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500'}`}
            >
              Admin
            </button>
            <button 
              onClick={() => { setLoginType('phone'); setError(''); }}
              className={`flex-1 py-2 rounded-lg transition-all text-sm font-medium ${loginType === 'phone' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500'}`}
            >
              Phone
            </button>
            <button 
              onClick={() => { setLoginType('google'); setError(''); }}
              className={`flex-1 py-2 rounded-lg transition-all text-sm font-medium ${loginType === 'google' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500'}`}
            >
              Google
            </button>
          </div>

          <AnimatePresence mode="wait">
            {loginType === 'admin' && (
              <motion.form 
                key="admin-form"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handleAdminLogin} 
                className="space-y-4"
              >
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Admin ID"
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                    required
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <button 
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-all shadow-lg active:scale-95"
                >
                  <LogIn className="w-5 h-5" /> Admin Login
                </button>
              </motion.form>
            )}

            {loginType === 'phone' && (
              <motion.form 
                key="phone-form"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handlePhoneLogin} 
                className="space-y-4"
              >
                {!otpSent ? (
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="tel" 
                      placeholder="Phone Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                      required
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 outline-none transition-all text-center"
                      maxLength={6}
                      required
                    />
                  </div>
                )}
                <button 
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-all shadow-lg active:scale-95"
                >
                  {otpSent ? 'Verify OTP' : 'Send OTP'}
                </button>
                {otpSent && (
                  <button 
                    type="button" 
                    onClick={() => setOtpSent(false)}
                    className="w-full text-center text-sm text-gray-500 hover:text-orange-500 mt-2"
                  >
                    Change Number
                  </button>
                )}
              </motion.form>
            )}

            {loginType === 'google' && (
              <motion.div 
                key="google-login"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <button 
                  onClick={handleGoogleLogin}
                  disabled={isLoggingIn}
                  className={`w-full flex items-center justify-center gap-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium py-3 rounded-xl transition-all active:scale-95 ${isLoggingIn ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isLoggingIn ? (
                    <Sun className="w-5 h-5 animate-spin text-orange-500" />
                  ) : (
                    <Mail className="w-5 h-5 text-gray-500" />
                  )}
                  {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-xl border border-red-100 mt-6"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
            </motion.div>
          )}

          <div className="mt-8 pt-8 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">© 2026 NGlow Energy Industries</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView} user={user as any} onLogout={handleLogout}>
      {currentView === 'dashboard' && <Dashboard />}
      {currentView === 'crm' && <CRM />}
      {currentView === 'quotation' && <Quotation />}
      {currentView === 'inventory' && <Inventory />}
      {currentView === 'tracker' && <Tracker />}
      {currentView === 'payments' && <Payments />}
      {currentView === 'reports' && <Reports />}
      {currentView === 'insights' && <SolarInsights />}
      {currentView === 'settings' && <Settings user={user} onLogout={handleLogout} />}
      <Chatbot />
    </Layout>
  );
}
