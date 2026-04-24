import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Flag, Mail, Lock, User, Tags, MapPin, ArrowRight, Sun, Moon } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { cn } from '../lib/utils';

interface AuthProps {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export default function Auth({ theme, setTheme }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [skills, setSkills] = useState('');
  const [location, setLocation] = useState('Downtown');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        await updateProfile(user, { displayName: name });
        
        // Save initial volunteer profile in Firestore
        await setDoc(doc(db, 'volunteers', user.uid), {
          name,
          email,
          skills: skills.split(',').map(s => s.trim()).filter(Boolean),
          location,
          availability: true,
          rating: 80,
          createdAt: new Date().toISOString()
        });
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950 transition-colors duration-500">
      <button
        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        className="fixed top-6 right-6 p-2 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm"
      >
        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
      </button>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[1000px] bg-white dark:bg-gray-900 rounded-[32px] shadow-2xl overflow-hidden flex flex-col md:flex-row border border-gray-100 dark:border-gray-800"
      >
        {/* Left Side: Art & Branding */}
        <div className="hidden md:flex flex-1 bg-blue-50 dark:bg-gray-800/50 p-12 flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100 dark:bg-blue-900/10 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-100 dark:bg-purple-900/10 rounded-full -ml-32 -mb-32 blur-3xl" />

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="w-64 h-64 mb-8 bg-white dark:bg-gray-900 rounded-3xl shadow-xl flex items-center justify-center p-8 relative z-10"
          >
            <div className="grid grid-cols-3 gap-2 w-full">
               {[...Array(9)].map((_, i) => (
                 <div 
                   key={i} 
                   className={cn(
                     "h-12 rounded-lg transition-colors",
                     i % 3 === 0 ? "bg-blue-500" : i % 3 === 1 ? "bg-purple-400" : "bg-gray-200 dark:bg-gray-800",
                     i === 4 && "scale-110 shadow-lg shadow-blue-500/50"
                   )}
                   style={{ opacity: 0.3 + (i * 0.08) }}
                 />
               ))}
            </div>
          </motion.div>

          <h1 className="text-3xl font-extrabold tracking-tight mb-4 relative z-10">
            Coordinate.<br />Deploy. Impact.
          </h1>
          <p className="text-gray-500 dark:text-gray-400 max-w-[280px] text-sm relative z-10 leading-relaxed">
            Real-time volunteer allocation powered by smart matching algorithms and live geospatial intelligence.
          </p>

          <div className="mt-8 flex gap-4 relative z-10">
            <div className="px-4 py-2 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
               <p className="text-xl font-bold text-blue-500">2.4k</p>
               <p className="text-[10px] text-gray-500 font-medium">Volunteers</p>
            </div>
            <div className="px-4 py-2 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
               <p className="text-xl font-bold text-blue-500">98%</p>
               <p className="text-[10px] text-gray-500 font-medium">Match Rate</p>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="flex-[0.8] p-8 md:p-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-xl bg-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Flag size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold">Civic<span className="text-blue-500">Flow</span></h2>
              <p className="text-[10px] text-gray-500 font-mono">v3.0 Production Edition</p>
            </div>
          </div>

          <h3 className="text-2xl font-extrabold mb-1">{isLogin ? 'Welcome back' : 'Join the network'}</h3>
          <p className="text-sm text-gray-500 mb-8">{isLogin ? 'Sign in to access your dashboard' : 'Register as a coordinator or volunteer'}</p>

          {/* Tab Switcher */}
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl mb-8">
             <button
               onClick={() => setIsLogin(true)}
               className={cn("flex-1 py-2 text-sm font-bold rounded-xl transition-all", isLogin ? "bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white" : "text-gray-500")}
             >
               Sign In
             </button>
             <button
               onClick={() => setIsLogin(false)}
               className={cn("flex-1 py-2 text-sm font-bold rounded-xl transition-all", !isLogin ? "bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white" : "text-gray-500")}
             >
               Register
             </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Priya Patel"
                      className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Skills (comma separated)</label>
                  <div className="relative">
                    <Tags className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      required
                      type="text"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="medical, first aid, driving"
                      className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Zone</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all appearance-none"
                    >
                      <option value="Downtown">Downtown</option>
                      <option value="Northside">Northside</option>
                      <option value="Eastside">Eastside</option>
                      <option value="Westside">Westside</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all"
                />
              </div>
            </div>

            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

            <button
              disabled={loading}
              type="submit"
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/30"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <>
                  {isLogin ? 'Access Dashboard' : 'Join CivicFlow'} <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-gray-400 font-mono">
            Demo Credentials: test@example.com / password123
          </p>
        </div>
      </motion.div>
    </div>
  );
}
