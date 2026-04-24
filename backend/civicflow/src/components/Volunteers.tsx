import React, { useState, useEffect } from 'react';
import { collection, query, addDoc, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Volunteer, Zone } from '../types';
import { UserPlus, Star, MapPin, CheckCircle2, XCircle, Search, Filter, Tags } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Volunteers() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [skills, setSkills] = useState('');
  const [location, setLocation] = useState<Zone>('Downtown');

  useEffect(() => {
    const q = query(collection(db, 'volunteers'));
    const unsub = onSnapshot(q, (snap) => {
      setVolunteers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Volunteer)));
    });
    return () => unsub();
  }, []);

  const handleAddVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'volunteers'), {
        name,
        email,
        skills: skills.split(',').map(s => s.trim()).filter(Boolean),
        location,
        availability: true,
        rating: 80,
        createdAt: new Date().toISOString()
      });
      setIsModalOpen(false);
      setName(''); setEmail(''); setSkills('');
    } catch (err) {
      console.error(err);
    }
  };

  const toggleAvailability = async (v: Volunteer) => {
    await updateDoc(doc(db, 'volunteers', v.id), {
      availability: !v.availability
    });
  };

  const filtered = volunteers.filter(v => 
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.skills.some(s => s.toLowerCase().includes(search.toLowerCase())) ||
    v.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search name, skill, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none shadow-sm transition-all"
          />
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-blue-500/30 transition-all"
        >
          <UserPlus size={18} /> Add Volunteer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((v) => (
          <motion.div
            layout
            key={v.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-[28px] p-6 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-4">
               <button 
                 onClick={() => toggleAvailability(v)}
                 className={cn(
                   "p-2 rounded-xl transition-colors",
                   v.availability ? "text-green-500 bg-green-50 dark:bg-green-500/10" : "text-gray-400 bg-gray-50 dark:bg-gray-800"
                 )}
               >
                 {v.availability ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
               </button>
            </div>

            <div className="flex items-center gap-4 mb-6">
               <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/20">
                 {v.name[0]}
               </div>
               <div className="min-w-0">
                  <h3 className="font-bold text-lg leading-tight truncate">{v.name}</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin size={10} /> {v.location}
                  </p>
               </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {v.skills.map((skill, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    {skill}
                  </span>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-50 dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Star size={14} className="text-amber-500 fill-amber-500" />
                  <span className="text-sm font-black italic">{v.rating}%</span>
                  <span className="text-[10px] text-gray-400 font-medium">MATCH RATE</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className={cn("h-2 w-2 rounded-full", v.availability ? "bg-green-500" : "bg-gray-300")} />
                   <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{v.availability ? 'Active' : 'Offline'}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-gray-950/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-[32px] p-8 shadow-2xl border border-gray-100 dark:border-gray-800"
            >
              <h3 className="text-xl font-bold mb-1">New Volunteer</h3>
              <p className="text-sm text-gray-500 mb-6">Register a new hero into the CivicFlow grid.</p>

              <form onSubmit={handleAddVolunteer} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Full Name</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Patel"
                    className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-transparent rounded-2xl px-4 text-sm focus:border-blue-500 focus:outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Email Address</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-transparent rounded-2xl px-4 text-sm focus:border-blue-500 focus:outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Skills (comma separated)</label>
                  <input
                    required
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="medical, logistics, translation"
                    className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-transparent rounded-2xl px-4 text-sm focus:border-blue-500 focus:outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Zone</label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value as Zone)}
                    className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-transparent rounded-2xl px-4 text-sm focus:border-blue-500 focus:outline-none transition-all appearance-none"
                  >
                    <option value="Downtown">Downtown</option>
                    <option value="Northside">Northside</option>
                    <option value="Eastside">Eastside</option>
                    <option value="Westside">Westside</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 h-12 rounded-2xl font-bold text-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-500/20 transition-all"
                  >
                    Add Volunteer
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
