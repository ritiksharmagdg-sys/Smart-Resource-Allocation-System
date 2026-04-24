import React, { useState, useEffect } from 'react';
import { collection, query, addDoc, onSnapshot, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Mission, Volunteer, Assignment, Priority, Zone } from '../types';
import { Flag, Trash2, CheckCircle2, AlertCircle, Clock, Zap, MapPin, Search, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Missions() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [location, setLocation] = useState<Zone>('Downtown');
  const [requiredSkills, setRequiredSkills] = useState('');

  useEffect(() => {
    onSnapshot(collection(db, 'missions'), (snap) => {
      setMissions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mission)));
    });
    onSnapshot(collection(db, 'volunteers'), (snap) => {
      setVolunteers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Volunteer)));
    });
    onSnapshot(collection(db, 'assignments'), (snap) => {
      setAssignments(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Assignment)));
    });
  }, []);

  const handleAddMission = async (e: React.FormEvent) => {
    e.preventDefault();
    const scores = { urgent: 9.5, high: 7.5, medium: 5.5, low: 3.5 };
    try {
      await addDoc(collection(db, 'missions'), {
        title,
        priority,
        requiredSkills: requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
        location,
        status: 'open',
        urgencyScore: scores[priority],
        createdAt: new Date().toISOString()
      });
      setIsModalOpen(false);
      setTitle(''); setRequiredSkills('');
    } catch (err) {
      console.error(err);
    }
  };

  const resolveMission = async (id: string) => {
    // In a real app, maybe update status. Here we'll delete for simplicity as in original demo
    await deleteDoc(doc(db, 'missions', id));
    const linked = assignments.find(a => a.missionId === id);
    if (linked) await deleteDoc(doc(db, 'assignments', linked.id));
  };

  const smartAssign = async (missionId: string) => {
    const mission = missions.find(m => m.id === missionId);
    if (!mission) return;

    // Simple KNN-like matching
    const available = volunteers.filter(v => v.availability && !assignments.find(a => a.volunteerId === v.id));
    if (available.length === 0) return;

    const matches = available.map(v => {
      let score = 0;
      // Skill overlap
      const overlap = v.skills.filter(s => mission.requiredSkills.includes(s)).length;
      score += overlap * 2;
      // Location match
      if (v.location === mission.location) score += 5;
      // Rating boost
      score += v.rating / 20;
      return { volunteer: v, score };
    }).sort((a, b) => b.score - a.score);

    if (matches.length > 0) {
      const best = matches[0].volunteer;
      await addDoc(collection(db, 'assignments'), {
        missionId,
        volunteerId: best.id,
        assignedAt: new Date().toISOString()
      });
    }
  };

  const filtered = missions.filter(m => 
    m.title.toLowerCase().includes(search.toLowerCase())
  );

  const getPriorityInfo = (p: Priority) => {
    const map = {
      urgent: { color: 'text-red-500 bg-red-500/10', icon: AlertCircle },
      high: { color: 'text-orange-500 bg-orange-500/10', icon: Clock },
      medium: { color: 'text-blue-500 bg-blue-500/10', icon: Flag },
      low: { color: 'text-green-500 bg-green-500/10', icon: Flag },
    };
    return map[p];
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search missions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none shadow-sm transition-all"
          />
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-blue-500/30 transition-all"
        >
          <Plus size={18} /> New Mission
        </button>
      </div>

      <div className="space-y-3">
        {filtered.map((m) => {
          const info = getPriorityInfo(m.priority);
          const assignment = assignments.find(a => a.missionId === m.id);
          const volunteer = assignment ? volunteers.find(v => v.id === assignment.volunteerId) : null;

          return (
            <motion.div
              layout
              key={m.id}
              className="bg-white dark:bg-gray-900 rounded-[28px] border border-gray-100 dark:border-gray-800 p-6 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-center gap-6"
            >
              <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center shrink-0", info.color)}>
                <info.icon size={20} />
              </div>

              <div className="flex-1 min-w-0 text-center md:text-left">
                 <h3 className="font-bold text-lg mb-1">{m.title}</h3>
                 <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-xs text-gray-500 font-medium">
                    <span className="flex items-center gap-1.5 uppercase tracking-wider">
                      <MapPin size={12} className="text-blue-500" /> {m.location}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-gray-300" />
                    <span className="flex items-center gap-1.5 uppercase tracking-wider italic font-bold">
                       Urgency {m.urgencyScore}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-gray-300" />
                    <div className="flex gap-1">
                      {m.requiredSkills.map((s, i) => (
                        <span key={i} className="text-[10px] text-gray-400">#{s}</span>
                      ))}
                    </div>
                 </div>
              </div>

              <div className="flex flex-col items-center md:items-end gap-3 w-full md:w-auto">
                 {volunteer ? (
                    <div className="flex items-center gap-3 bg-green-50 dark:bg-green-500/10 px-4 py-2 rounded-2xl border border-green-100 dark:border-green-500/20">
                       <CheckCircle2 size={16} className="text-green-500" />
                       <span className="text-xs font-bold text-green-700 dark:text-green-400">Assigned: {volunteer.name}</span>
                    </div>
                 ) : (
                    <div className="text-[10px] uppercase font-black text-gray-400 tracking-[0.2em] animate-pulse">
                      Awaiting deployment
                    </div>
                 )}

                 <div className="flex gap-2 w-full md:w-auto">
                    {!volunteer && (
                      <button
                        onClick={() => smartAssign(m.id)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/20"
                      >
                        <Zap size={14} /> Smart Match
                      </button>
                    )}
                    <button
                      onClick={() => resolveMission(m.id)}
                      className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl text-xs font-bold text-gray-500 transition-all"
                    >
                      <Trash2 size={14} /> Resolve
                    </button>
                 </div>
              </div>
            </motion.div>
          );
        })}
      </div>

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
              <h3 className="text-xl font-bold mb-1">Impact Event</h3>
              <p className="text-sm text-gray-500 mb-6">Create a new mission and deploy resources optimally.</p>

              <form onSubmit={handleAddMission} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Mission Title</label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Flood Response - Eastside"
                    className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-transparent rounded-2xl px-4 text-sm focus:border-blue-500 focus:outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Priority</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as Priority)}
                      className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-transparent rounded-2xl px-4 text-sm focus:border-blue-500 focus:outline-none appearance-none"
                    >
                      <option value="urgent">Urgent</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Target Zone</label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value as Zone)}
                      className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-transparent rounded-2xl px-4 text-sm focus:border-blue-500 focus:outline-none appearance-none"
                    >
                      <option value="Downtown">Downtown</option>
                      <option value="Northside">Northside</option>
                      <option value="Eastside">Eastside</option>
                      <option value="Westside">Westside</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Required Skills</label>
                  <input
                    required
                    type="text"
                    value={requiredSkills}
                    onChange={(e) => setRequiredSkills(e.target.value)}
                    placeholder="rescue, medical, logistics"
                    className="w-full h-12 bg-gray-50 dark:bg-gray-800 border border-transparent rounded-2xl px-4 text-sm focus:border-blue-500 focus:outline-none transition-all"
                  />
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
                    className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    Deploy <ChevronRight size={18} />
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
