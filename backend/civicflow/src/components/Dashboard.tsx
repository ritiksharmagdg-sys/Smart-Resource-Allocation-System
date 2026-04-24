import React, { useEffect, useState } from 'react';
import { collection, query, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Volunteer, Mission, Assignment, Priority, Zone } from '../types';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Info, AlertTriangle, Users, ListChecks, Zap, ArrowUpRight } from 'lucide-react';
import { cn } from '../lib/utils';

const ZONE_COORDS: Record<Zone, [number, number]> = {
  Downtown: [28.6139, 77.2090],
  Northside: [28.6290, 77.2250],
  Eastside: [28.6020, 77.2370],
  Westside: [28.6100, 77.1950],
};

function getUrgencyColor(score: number): string {
  if (score >= 9) return 'text-red-500 bg-red-500/10';
  if (score >= 7) return 'text-orange-500 bg-orange-500/10';
  if (score >= 5) return 'text-yellow-600 bg-yellow-500/10';
  return 'text-green-500 bg-green-500/10';
}

export default function Dashboard() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const vUnsub = onSnapshot(collection(db, 'volunteers'), (snap) => {
      setVolunteers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Volunteer)));
    });
    const mUnsub = onSnapshot(collection(db, 'missions'), (snap) => {
      setMissions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mission)));
    });
    const aUnsub = onSnapshot(collection(db, 'assignments'), (snap) => {
      setAssignments(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Assignment)));
      setLoading(false);
    });

    return () => {
      vUnsub();
      mUnsub();
      aUnsub();
    };
  }, []);

  const kpis = [
    { label: 'Active Missions', value: missions.length, icon: ListChecks, color: 'text-blue-500 bg-blue-50' },
    { label: 'Ready Volunteers', value: volunteers.filter(v => v.availability).length, icon: Users, color: 'text-green-500 bg-green-50' },
    { label: 'Critical Tasks', value: missions.filter(m => m.priority === 'urgent').length, icon: AlertTriangle, color: 'text-red-500 bg-red-50' },
    { label: 'Completion Rate', value: '92%', icon: Zap, color: 'text-purple-500 bg-purple-50' },
  ];

  const forecastData = [
    { name: 'W1', value: 12 },
    { name: 'W2', value: 18 },
    { name: 'W3', value: 15 },
    { name: 'W4', value: 24 },
    { name: 'W5', value: 20 },
    { name: 'W6', value: 32 },
  ];

  const topMissions = [...missions]
    .sort((a, b) => b.urgencyScore - a.urgencyScore)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 p-6 rounded-[24px] border border-gray-100 dark:border-gray-800 shadow-sm transition-transform hover:scale-[1.02]">
            <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center mb-4", kpi.color)}>
              <kpi.icon size={20} />
            </div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{kpi.label}</p>
            <div className="flex items-baseline gap-2">
               <h3 className="text-2xl font-extrabold tracking-tight">{kpi.value}</h3>
               <span className="text-[10px] text-green-500 font-bold flex items-center gap-0.5">
                 <ArrowUpRight size={10} /> +12%
               </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map */}
        <div className="lg:col-span-2 h-[450px] bg-white dark:bg-gray-900 rounded-[32px] border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm relative">
           <div className="absolute top-4 left-4 z-[1000] px-4 py-2 bg-white/80 dark:bg-gray-950/80 backdrop-blur rounded-full border border-gray-100 dark:border-gray-800 text-[10px] font-bold tracking-widest uppercase flex items-center gap-2">
             <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" /> Live Deployment Map
           </div>
           
           <MapContainer 
             center={[28.6139, 77.2090]} 
             zoom={12} 
             scrollWheelZoom={false}
             style={{ height: '100%', width: '100%' }}
             zoomControl={false}
           >
             <TileLayer
               url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
             />
             {missions.map((mission) => (
               <Marker 
                 key={mission.id} 
                 position={ZONE_COORDS[mission.location]}
                 icon={L.divIcon({
                    className: 'custom-icon',
                    html: `<div style="width:12px;height:12px;background-color:${mission.priority === 'urgent' ? '#ef4444' : '#3b82f6'};border-radius:50%;box-shadow:0 0 10px ${mission.priority === 'urgent' ? '#ef444488' : '#3b82f688'};"></div>`
                 })}
               >
                 <Popup>
                   <div className="text-xs font-sans">
                     <p className="font-bold">{mission.title}</p>
                     <p className="opacity-70">{mission.location}</p>
                   </div>
                 </Popup>
               </Marker>
             ))}
           </MapContainer>
        </div>

        {/* Priority Mission Queue */}
        <div className="bg-white dark:bg-gray-900 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm p-6 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold flex items-center gap-2">
              <Zap size={16} className="text-amber-500" />
              Priority Heap
            </h3>
            <span className="text-[10px] font-mono text-gray-500">SORT BY URGENCY</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {topMissions.map((task) => (
              <div key={task.id} className="group p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-transparent hover:border-blue-500/30 transition-all cursor-default">
                 <div className="flex items-start justify-between gap-3 mb-2">
                    <h4 className="text-sm font-bold leading-tight line-clamp-1">{task.title}</h4>
                    <div className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase", getUrgencyColor(task.urgencyScore))}>
                      {task.urgencyScore.toFixed(1)}
                    </div>
                 </div>
                 <div className="flex items-center gap-2 text-[10px] text-gray-500">
                    <span className="flex items-center gap-1"><Info size={10} /> {task.location}</span>
                    <span>•</span>
                    <span>{task.requiredSkills.slice(0, 2).join(', ')}</span>
                 </div>
                 <div className="mt-3 h-1 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 transition-all duration-1000"
                      style={{ width: `${task.urgencyScore * 10}%` }}
                    />
                 </div>
              </div>
            ))}
            {missions.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full opacity-30 italic text-sm">
                No active missions
              </div>
            )}
          </div>
          
          <button className="mt-6 w-full py-3 bg-blue-500 text-white rounded-xl font-bold text-xs hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20">
            Auto-Optimize All
          </button>
        </div>
      </div>

      {/* Forecast Chart */}
      <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
           <div>
             <h3 className="text-lg font-bold">Resource Demand Forecast</h3>
             <p className="text-xs text-gray-500 font-mono">LINEAR REGRESSION MODEL · WEEKLY RESOLUTION</p>
           </div>
           <div className="flex gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                 <div className="h-2 w-2 rounded-full bg-blue-500" />
                 <span className="text-[10px] font-bold uppercase tracking-wider">Historical</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                 <div className="h-2 w-2 rounded-full bg-purple-500" />
                 <span className="text-[10px] font-bold uppercase tracking-wider">Predictive</span>
              </div>
           </div>
        </div>

        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecastData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#6B7280' }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#6B7280' }} 
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '16px', 
                  border: 'none', 
                  boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorValue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
