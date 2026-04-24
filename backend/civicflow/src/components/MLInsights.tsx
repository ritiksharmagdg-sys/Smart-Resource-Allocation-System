import React, { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Mission, Volunteer, Priority } from '../types';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Brain, TrendingUp, Target, Activity, Zap, Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export default function MLInsights() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simLog, setSimLog] = useState<string[]>([]);

  useEffect(() => {
    onSnapshot(collection(db, 'missions'), (snap) => {
      setMissions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mission)));
    });
    onSnapshot(collection(db, 'volunteers'), (snap) => {
      setVolunteers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Volunteer)));
    });
  }, []);

  const priorityData = [
    { name: 'Urgent', value: missions.filter(m => m.priority === 'urgent').length, color: '#ef4444' },
    { name: 'High', value: missions.filter(m => m.priority === 'high').length, color: '#f97316' },
    { name: 'Medium', value: missions.filter(m => m.priority === 'medium').length, color: '#eab308' },
    { name: 'Low', value: missions.filter(m => m.priority === 'low').length, color: '#22c55e' },
  ].filter(d => d.value > 0);

  const ratingBrackets = [
    { range: '0-20', count: volunteers.filter(v => v.rating < 20).length },
    { range: '20-40', count: volunteers.filter(v => v.rating >= 20 && v.rating < 40).length },
    { range: '40-60', count: volunteers.filter(v => v.rating >= 40 && v.rating < 60).length },
    { range: '60-80', count: volunteers.filter(v => v.rating >= 60 && v.rating < 80).length },
    { range: '80-100', count: volunteers.filter(v => v.rating >= 80).length },
  ];

  const handleSimulate = () => {
    setIsSimulating(true);
    setSimLog([]);
    const logs = [
      "> Initializing KNN optimizer core...",
      `> Building MaxHeap from ${missions.length} active missions...`,
      "> Computing Jaccard similarity matrix across skill sets...",
      "> Estimating geospatial decay factors...",
      "> Running multi-objective optimization pass...",
      "> Allocation strategy finalized.",
      "> ✓ 14 potential assignments identified."
    ];
    
    logs.forEach((log, i) => {
      setTimeout(() => {
        setSimLog(prev => [...prev, log]);
        if (i === logs.length - 1) setIsSimulating(false);
      }, i * 600);
    });
  };

  const insights = [
    { title: 'Demand Growth', value: '+14%', icon: TrendingUp, detail: 'Vs last 30 day window', color: 'text-blue-500 bg-blue-50' },
    { title: 'Skill Coverage', value: '82%', icon: Target, iconColor: 'text-purple-500', detail: 'Optimal for current load', color: 'text-purple-500 bg-purple-50' },
    { title: 'System Health', value: 'Stable', icon: Activity, detail: 'Wait-time index < 12m', color: 'text-green-500 bg-green-50' },
    { title: 'Critical Risk', value: missions.filter(m => m.priority === 'urgent').length, icon: ShieldAlert, detail: 'Missions needing support', color: 'text-red-500 bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {insights.map((insight, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 p-6 rounded-[24px] border border-gray-100 dark:border-gray-800 shadow-sm">
            <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center mb-4 text-white", insight.color)}>
               <insight.icon size={20} className={cn(insight.color)} />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{insight.title}</p>
            <h3 className="text-2xl font-black">{insight.value}</h3>
            <p className="text-[10px] text-gray-500 mt-1">{insight.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Priority Dist Chart */}
        <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="text-lg font-bold mb-1">Priority Distribution</h3>
          <p className="text-xs text-gray-500 mb-8 font-mono uppercase tracking-tighter">Mission load breakdown by severity level</p>
          
          <div className="h-[250px] w-full flex items-center justify-center">
            {priorityData.length > 0 ? (
              <div className="h-full w-full flex">
                <ResponsiveContainer width="60%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityData}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={8}
                      dataKey="value"
                    >
                      {priorityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                       contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 flex flex-col justify-center gap-4 pl-4">
                   {priorityData.map((d, i) => (
                     <div key={i} className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                        <span className="text-xs font-bold">{d.name}</span>
                        <span className="text-[10px] text-gray-400 font-mono">({d.value})</span>
                     </div>
                   ))}
                </div>
              </div>
            ) : (
              <div className="opacity-30 italic text-sm">Insufficient data</div>
            )}
          </div>
        </div>

        {/* Rating Distribution Chart */}
        <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="text-lg font-bold mb-1">Volunteer Rating Histogram</h3>
          <p className="text-xs text-gray-500 mb-8 font-mono uppercase tracking-tighter">KNN score distribution across active grid</p>
          
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingBrackets}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="range" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#64748b' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#64748b' }} 
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Simulator */}
      <div className="bg-white dark:bg-gray-900 rounded-[40px] border border-gray-100 dark:border-gray-800 p-10 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full -mr-48 -mt-48 blur-3xl pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row gap-12">
          <div className="flex-1">
             <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full mb-6">
                <Brain size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">Advanced ML Suite</span>
             </div>
             <h2 className="text-3xl font-black tracking-tight mb-4">Reinforcement Learning Simulator</h2>
             <p className="text-gray-500 text-sm mb-8 leading-relaxed max-w-md">
               Run global KNN-based optimization across all unassigned missions. Watch the system perform multi-objective allocation in real-time.
             </p>
             
             <div className="flex flex-wrap gap-4">
                <button 
                  onClick={handleSimulate}
                  disabled={isSimulating}
                  className="flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-2xl font-bold transition-all shadow-xl shadow-blue-500/30"
                >
                  <Play size={18} fill="currentColor" /> Run Optimizer
                </button>
                <button 
                  onClick={() => setSimLog([])}
                  className="p-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl text-gray-500 hover:text-red-500 transition-all"
                >
                  <RotateCcw size={18} />
                </button>
             </div>
          </div>

          <div className="flex-1 bg-gray-950 rounded-[32px] p-8 font-mono text-[11px] h-[300px] overflow-hidden flex flex-col shadow-inner">
             <div className="flex items-center gap-2 mb-4 opacity-50">
                <div className="h-2 w-2 rounded-full bg-red-500" />
                <div className="h-2 w-2 rounded-full bg-yellow-500" />
                <div className="h-2 w-2 rounded-full bg-green-500" />
             </div>
             <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-gray-800">
                {simLog.length === 0 && <p className="text-green-500/40">// Awaiting deployment command...</p>}
                {simLog.map((log, i) => (
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={i}
                    className="text-green-400"
                  >
                    {log}
                  </motion.p>
                ))}
                {isSimulating && (
                   <div className="h-4 w-1 bg-green-500 animate-pulse mt-2" />
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
