import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { BrainCircuit, TrendingUp, Zap } from 'lucide-react';
import { motion } from 'motion/react';

const data = [
  { name: 'Mon', bookings: 12, load: 45 },
  { name: 'Tue', bookings: 19, load: 60 },
  { name: 'Wed', bookings: 15, load: 55 },
  { name: 'Thu', bookings: 22, load: 85 },
  { name: 'Fri', bookings: 30, load: 95 },
  { name: 'Sat', bookings: 10, load: 30 },
  { name: 'Sun', bookings: 8, load: 20 },
];

const resourceUtilization = [
  { name: 'Labs', value: 40 },
  { name: 'Beds', value: 30 },
  { name: 'Meeting', value: 20 },
  { name: 'CT Scan', value: 10 },
];

const COLORS = ['#2563EB', '#7C3AED', '#DB2777', '#F59E0B'];

export function AnalyticsView() {
  const [suggestionApplied, setSuggestionApplied] = React.useState(false);

  return (
    <div className="flex-1 overflow-auto bg-slate-50 p-10">
      <div className="mb-12 flex justify-between items-end border-b border-slate-200 pb-8">
        <div>
          <h2 className="text-4xl font-display font-black text-slate-950 tracking-tighter mb-2 italic">Allocation Insights</h2>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">System-wide operational telemetry // v4.2.0</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1 italic">Network Status</p>
             <p className="text-xs font-mono font-bold text-emerald-500">OPERATIONAL_STABLE</p>
          </div>
          {suggestionApplied && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="px-4 py-2 bg-slate-950 text-white rounded-xl text-[10px] font-black uppercase tracking-wider border border-white/10 shadow-xl"
            >
              Tactical adjustments synchronized
            </motion.div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-10">
        {/* Load Trends */}
        <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingUp className="w-24 h-24 text-blue-600" />
          </div>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-display font-black text-xl text-slate-950 tracking-tight italic">Peak Demand Trends</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">7-Day Rolling Cycle</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                   <filter id="shadow" height="200%">
                      <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#2563EB" floodOpacity="0.2"/>
                   </filter>
                  <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8', textAnchor: 'middle' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', border: 'none', borderRadius: '16px', color: '#FFF', fontSize: '10px', padding: '12px' }}
                  itemStyle={{ color: '#60A5FA', fontWeight: 'bold', textTransform: 'uppercase' }}
                />
                <Area type="monotone" dataKey="load" stroke="#2563EB" fillOpacity={1} fill="url(#colorLoad)" strokeWidth={4} filter="url(#shadow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resource Split */}
        <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm relative group">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-display font-black text-xl text-slate-950 tracking-tight italic">Asset Utilization</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Global Inventory Analysis</p>
            </div>
          </div>
          <div className="h-64 flex items-center">
            <div className="flex-1">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={resourceUtilization}
                     cx="50%"
                     cy="50%"
                     innerRadius={65}
                     outerRadius={90}
                     paddingAngle={10}
                     dataKey="value"
                   >
                     {resourceUtilization.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                     ))}
                   </Pie>
                   <Tooltip />
                 </PieChart>
               </ResponsiveContainer>
            </div>
            <div className="w-1/3 flex flex-col gap-4 pl-4 border-l border-slate-100">
              {resourceUtilization.map((entry, index) => (
                <div key={entry.name} className="space-y-1">
                   <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{entry.name}</span>
                      <span className="font-mono text-xs font-black text-slate-900">{entry.value}%</span>
                   </div>
                   <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${entry.value}%`, backgroundColor: COLORS[index % COLORS.length] }} />
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* AI Recommendation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="bg-slate-950 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-20 transform translate-x-4 -translate-y-4">
             <BrainCircuit className="w-24 h-24 text-blue-500" />
          </div>
          <div className="relative z-10 h-full flex flex-col justify-between">
             <div>
                <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-600/30">
                   <Zap className="text-white w-5 h-5" />
                </div>
                <h4 className="font-display font-black text-2xl tracking-tight mb-3 italic underline decoration-blue-500 underline-offset-4">Shifted Priority Beta</h4>
                <p className="text-sm text-slate-400 leading-relaxed mb-8">
                  Autonomous analysis recommends increasing Doctor priority weight by <span className="text-blue-400 font-bold">15%</span> for AM peak shifts.
                </p>
             </div>
             <button 
               onClick={() => setSuggestionApplied(true)}
               className="w-full py-4 bg-white text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] hover:bg-blue-500 hover:text-white transition-all shadow-xl active:scale-95"
             >
               Apply Synchronization
             </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm flex flex-col justify-between group hover:border-blue-500/30 transition-colors">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 italic">Operational Efficiency</p>
            <div className="flex items-end gap-3 mb-6">
              <span className="text-6xl font-black text-slate-950 tracking-tighter italic">89</span>
              <div className="flex flex-col mb-2">
                 <span className="text-xs text-green-600 font-black">+4.2%</span>
                 <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter leading-none">Global Delta</span>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-100">
             <p className="text-[10px] font-medium text-slate-500 leading-relaxed italic">
               Resource reuse velocity has accelerated by 12% following the WP-v4 deployment.
             </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm flex flex-col justify-between group hover:border-blue-500/30 transition-colors">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 italic">Backlog Management</p>
            <div className="flex items-end gap-3 mb-6">
              <span className="text-6xl font-black text-slate-950 tracking-tighter italic font-mono">12</span>
              <div className="flex flex-col mb-2">
                 <span className="text-xs text-slate-400 font-black">MINS</span>
                 <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter leading-none">Mean Interval</span>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-100">
             <p className="text-[10px] font-medium text-slate-500 leading-relaxed italic">
               Mean interval for waitlist clearing has reduced to 42 minutes across all sectors.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
