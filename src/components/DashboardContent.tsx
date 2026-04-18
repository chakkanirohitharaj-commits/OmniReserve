import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  AlertCircle, 
  Clock, 
  Activity, 
  BrainCircuit,
  Database,
  ArrowUpRight,
  Monitor,
  Settings,
  TrendingUp,
  ArrowRight,
  Trash2,
  Sparkles,
  ShieldAlert,
  Zap,
  ListRestart,
  Edit
} from 'lucide-react';
import { motion } from 'motion/react';
import { collection, query, onSnapshot, orderBy, limit, where, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Booking, UserProfile } from '../types';
import { cn, formatTimestamp } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { getIntelligenceStream, getStrategicFollowUp } from '../lib/gemini';

interface DashboardContentProps {
  onNewBooking: () => void;
  onEditBooking: (booking: Booking) => void;
}

export function DashboardContent({ onNewBooking, onEditBooking }: DashboardContentProps) {
  const { profile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [intelligence, setIntelligence] = useState<any[]>([]);
  const [forecast, setForecast] = useState<any[]>([]);
  const [fetchingIntelligence, setFetchingIntelligence] = useState(false);
  const [fetchingForecast, setFetchingForecast] = useState(false);
  const [stats, setStats] = useState({
    totalResources: 0,
    activeBookings: 0,
    emergencyOverrides: 0,
    utilizationRate: 0
  });

  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [overrides, setOverrides] = useState<Booking[]>([]);

  const autoSeed = async () => {
    try {
      const snap = await getDocs(collection(db, 'resources'));
      if (snap.empty) {
        const initial = [
          { name: 'Research Lab Alpha', type: 'lab', capacity: 12, status: 'available', description: 'Advanced Bio-Research Facility with Level 4 Isolation.' },
          { name: 'Surgical Suite 01', type: 'room', capacity: 4, status: 'occupied', description: 'Main Theatre for Critical Procedures.' },
          { name: 'Crisis Bed C12', type: 'bed', capacity: 1, status: 'available', description: 'Priority Cardiac Unit with 24/7 Telemetry.' },
          { name: 'High-Field MRI', type: 'equipment', capacity: 1, status: 'available', description: '3.0 Tesla Diagnostic Asset.' },
          { name: 'Isolation Ward G4', type: 'room', capacity: 20, status: 'available', description: 'Infectious Disease Control Unit.' },
          { name: 'Pediatric ICU 02', type: 'bed', capacity: 1, status: 'available', description: 'Specialized NICU Monitoring Unit.' },
          { name: 'Radiology Lab Sigma', type: 'lab', capacity: 8, status: 'available', description: 'Contrast Agent Diagnostic HQ.' },
          { name: 'Neuro-Surgical Wing', type: 'room', capacity: 2, status: 'available', description: 'Precision Robotics Surgery Center.' },
          { name: 'Blood Bank 01', type: 'equipment', capacity: 50, status: 'available', description: 'Critical Storage for Rare Phenotypes.' },
          { name: 'Emergency Heli-Pad', type: 'room', capacity: 1, status: 'available', description: 'Rapid Transit Ingress Point.' },
          { name: 'Mobile ICU Unit 05', type: 'equipment', capacity: 1, status: 'available', description: 'Field Response Critical Care Vehicle.' },
          { name: 'Genomic Sequencer', type: 'equipment', capacity: 1, status: 'available', description: 'High-Throughput DNA Analytics Asset.' },
          { name: 'Trauma Bay 03', type: 'bed', capacity: 1, status: 'occupied', description: 'Acute Resuscitation Station.' },
          { name: 'Dialysis Unit 12', type: 'equipment', capacity: 1, status: 'available', description: 'Renal Support Network Asset.' },
          { name: 'Virtual Health Hub', type: 'room', capacity: 10, status: 'available', description: 'Global Consultation Telemetry Node.' },
          { name: 'Pharmacy Depot Alpha', type: 'equipment', capacity: 500, status: 'available', description: 'Automated Inpatient Dispensing System.' },
          { name: 'Burn Recovery Suite', type: 'bed', capacity: 4, status: 'available', description: 'Sterile Environment Recovery Zone.' },
          { name: 'CT Scanner B-Side', type: 'equipment', capacity: 1, status: 'available', description: 'Secondary Diagnostic Radiology Asset.' },
          { name: 'Staff Crisis Center', type: 'room', capacity: 25, status: 'available', description: 'Emergency Coordination Headquarters.' },
          { name: 'Cold Storage Lab', type: 'lab', capacity: 100, status: 'available', description: 'Low-Temp Bio-Sample Archive.' },
        ];
        for (const r of initial) {
          await addDoc(collection(db, 'resources'), r);
        }
        console.log("Seeding complete: 20+ realistic assets deployed.");
      }
    } catch (err) {
      console.error("Seeding error:", err);
    }
  };

  const deleteBooking = async (id: string) => {
    if (!profile || !['admin', 'doctor', 'staff'].includes(profile.role)) {
      alert("Access Denied: Only operational staff can decommission active allocations.");
      return;
    }
    if (!window.confirm('Are you sure you want to decommission this allocation?')) return;
    try {
      await deleteDoc(doc(db, 'bookings', id));
    } catch (err) {
      console.error("Deletion error:", err);
    }
  };

  useEffect(() => {
    if (authLoading || !profile) return;
    autoSeed();
    
    const isStaff = ['admin', 'doctor', 'staff'].includes(profile.role);
    const bBaseQuery = collection(db, 'bookings');
    
    const oQuery = query(bBaseQuery, where('status', '==', 'overridden'), orderBy('updatedAt', 'desc'), limit(5));
    const unsubscribeO = onSnapshot(oQuery, (snapshot) => {
       setOverrides(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking)));
    });

    const bQuery = isStaff 
      ? query(bBaseQuery, orderBy('createdAt', 'desc'), limit(15))
      : query(bBaseQuery, where('userId', '==', profile.userId), orderBy('createdAt', 'desc'), limit(15));

    const unsubscribeB = onSnapshot(bQuery, (snapshot) => {
      const bookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      setRecentBookings(bookings);
      setStats(prev => ({ 
        ...prev, 
        activeBookings: snapshot.docs.filter(b => b.data().status === 'active').length,
        emergencyOverrides: snapshot.docs.filter(b => b.data().urgencyLevel === 3).length
      }));
      setLoading(false);
    });

    const rQuery = collection(db, 'resources');
    const unsubscribeR = onSnapshot(rQuery, (snapshot) => {
      setStats(prev => ({ ...prev, totalResources: snapshot.size }));
    });

    const triggerIntelligence = async () => {
      if (stats.totalResources === 0 && stats.activeBookings === 0) return;
      setFetchingIntelligence(true);
      setFetchingForecast(true);
      try {
        const context = {
          totalResources: stats.totalResources,
          activeBookings: stats.activeBookings,
          emergencyCount: stats.emergencyOverrides,
          timestamp: new Date().toISOString()
        };
        
        const [stream, followUp] = await Promise.all([
          getIntelligenceStream(context),
          getStrategicFollowUp(context)
        ]);
        
        setIntelligence(stream);
        setForecast(followUp);
      } catch (error) {
        console.error("Intelligence Fetch Error:", error);
      }
      setFetchingIntelligence(false);
      setFetchingForecast(false);
    };

    if (!loading && intelligence.length === 0) {
      triggerIntelligence();
    }

    return () => {
      unsubscribeB();
      unsubscribeR();
      unsubscribeO();
    };
  }, [profile, authLoading, loading, stats.totalResources, stats.activeBookings]);

  if (loading || authLoading) {
    return (
      <div className="flex-1 p-8 space-y-8 animate-pulse bg-white">
        <div className="h-20 bg-slate-100 rounded-2xl w-1/3" />
        <div className="grid grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-slate-100 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-8 bg-slate-50/30">
      <header className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-display font-black text-slate-950 tracking-tight">System Overview</h1>
          <p className="text-slate-500 font-medium">Monitoring {stats.totalResources} organization resources</p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="hidden sm:flex flex-col items-end">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">System Status</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              <span className="text-xs font-bold text-emerald-600">Operational</span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 hidden sm:block mx-2" />
          <button 
            onClick={onNewBooking}
            className="flex items-center gap-3 px-6 py-3 bg-slate-950 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-950/20 active:scale-[0.98] group"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            Initiate Allocation
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard title="Total Resources" value={stats.totalResources.toString()} icon={Database} trend="Verified" color="blue" />
          <StatCard title="Active Load" value={stats.activeBookings.toString()} icon={Activity} trend="Live Sync" color="indigo" />
          <StatCard title="Emergency Spike" value={stats.emergencyOverrides.toString()} icon={ShieldAlert} trend={stats.emergencyOverrides > 0 ? "High Risk" : "Stable"} color="red" />
          <StatCard title="Operational Zen" value="98.2%" icon={Sparkles} trend="Optimized" color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white border border-slate-200 rounded-[24px] overflow-hidden shadow-sm">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <Monitor className="w-5 h-5 text-slate-950" />
                <h3 className="font-display font-bold text-slate-900 tracking-tight text-lg">Operational Telemetry</h3>
              </div>
              <div className="flex gap-2 items-center bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Flow</span>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {recentBookings.length > 0 ? recentBookings.map((booking) => (
                <div key={booking.id} className="px-8 py-5 flex items-center gap-6 hover:bg-slate-50/50 transition-all group overflow-hidden">
                   <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-all shadow-sm",
                    booking.status === 'overridden' ? "bg-red-50 border-red-100" : "bg-white border-slate-100 group-hover:border-blue-100"
                  )}>
                    <Clock className={cn("w-6 h-6", booking.status === 'overridden' ? "text-red-500" : "text-slate-400 group-hover:text-blue-500")} />
                  </div>
                  <div className="flex-1">
                     <div className="flex items-center gap-2 mb-1">
                        <p className="font-display font-bold text-slate-950 truncate max-w-[140px]">
                          {booking.userName}
                        </p>
                        {booking.urgencyLevel === 3 && <span className="bg-red-500 px-1.5 py-0.5 rounded text-[8px] font-black text-white uppercase tracking-tighter animate-pulse">Emergency</span>}
                     </div>
                     <p className="text-xs text-slate-500 font-medium font-mono tracking-tight">{booking.resourceName.toUpperCase()} // {formatTimestamp(booking.startTime)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                     <div className="flex items-center gap-2 overflow-hidden">
                        <span className={cn(
                           "px-2.5 py-1 rounded-lg text-[10px] font-black text-white uppercase tracking-widest leading-none",
                           booking.status === 'active' ? "bg-emerald-500" : booking.status === 'overridden' ? "bg-red-500" : "bg-slate-400"
                        )}>
                           {booking.status}
                        </span>
                        <div className="flex gap-1">
                           <button 
                            onClick={() => onEditBooking(booking)}
                            className="p-2 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                           >
                            <Edit className="w-4 h-4" />
                          </button>
                          {['admin', 'doctor', 'staff'].includes(profile?.role || '') && (
                            <button 
                              onClick={() => deleteBooking(booking.id!)}
                              className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                     </div>
                     <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-slate-400 pr-1">
                        SCORE: <span className="text-slate-900 font-black tracking-widest">#{booking.priorityScore.toFixed(0)}</span>
                     </div>
                  </div>
                </div>
              )) : (
                <div className="py-20 text-center opacity-40">
                  <Activity className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-sm font-bold uppercase tracking-widest">No Active Telemetry</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[24px] p-8 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-100 p-2 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="font-display font-bold text-slate-900 tracking-tight text-lg">AI Strategic Forecast</h3>
              </div>
              {fetchingForecast && <span className="text-[10px] font-bold text-blue-500 animate-pulse tracking-widest">CALCULATING...</span>}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {forecast.length > 0 ? forecast.map((f, i) => (
                <div key={i} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-200 transition-all group">
                   <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mb-3 leading-none">{f.phase}</p>
                   <h5 className="font-bold text-slate-950 mb-2 truncate group-hover:text-emerald-700 transition-colors">{f.forecast}</h5>
                   <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{f.action}</p>
                </div>
              )) : (
                [1,2,3].map(i => (
                  <div key={i} className="h-32 bg-slate-50 rounded-2xl animate-pulse" />
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
           <div className="bg-white border border-slate-200 rounded-[28px] overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                 <div className="bg-rose-100 p-2 rounded-lg">
                    <ListRestart className="w-4 h-4 text-rose-600" />
                 </div>
                 <h3 className="font-bold text-slate-900 uppercase tracking-widest text-[10px]">Triage Overrides</h3>
              </div>
              <div className="p-2 divide-y divide-slate-50">
                {overrides.length > 0 ? overrides.map(o => (
                  <div key={o.id} className="p-4 flex gap-4 bg-rose-50/30 rounded-xl mb-1 last:mb-0">
                    <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
                       <Zap className="w-4 h-4 text-rose-600 fill-rose-600" />
                    </div>
                    <div>
                       <p className="text-[11px] font-black text-slate-950 leading-tight mb-1">Displacement Event</p>
                       <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                          Resource <span className="font-bold text-slate-700">{o.resourceName}</span> was reclaimed for an emergency allocation.
                       </p>
                    </div>
                  </div>
                )) : (
                  <div className="py-12 text-center text-slate-300">
                    <p className="text-[8px] font-bold uppercase tracking-[0.2em]">Zero Override Events Logged</p>
                  </div>
                )}
              </div>
           </div>

           <div className="bg-slate-950 rounded-[28px] p-8 shadow-2xl relative overflow-hidden border border-slate-800">
              <div className="relative z-10">
                 <div className="flex items-center gap-4 mb-10">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                       <BrainCircuit className="text-white w-7 h-7" />
                    </div>
                    <div>
                       <h3 className="font-display font-bold text-white text-lg leading-none mb-1">OmniPulse v2</h3>
                       <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest leading-none">AI Intelligence Engine</p>
                    </div>
                 </div>

                 <div className="space-y-6">
                    {fetchingIntelligence ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/5 animate-pulse">
                            <div className="h-2 w-16 bg-white/10 rounded mb-4" />
                            <div className="h-4 w-3/4 bg-white/10 rounded mb-2" />
                            <div className="h-3 w-full bg-white/10 rounded" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      intelligence.length > 0 ? (
                        intelligence.map((item, idx) => (
                          <IntelligenceCard 
                            key={idx}
                            label={item.label}
                            title={item.title}
                            desc={item.desc}
                            accent={item.accent}
                          />
                        ))
                      ) : (
                        <div className="py-20 text-center text-slate-600 text-[10px] font-bold uppercase tracking-[0.2em]">
                          Intelligence Stream: SYNCHRONIZING...
                        </div>
                      )
                    )}
                 </div>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[90px] rounded-full" />
           </div>

           <div className="bg-white border border-slate-200 rounded-[24px] p-8 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                 <Settings className="w-5 h-5 text-blue-600" />
                 <h4 className="font-display font-bold text-slate-950 uppercase tracking-widest text-xs">Quick Protocol</h4>
              </div>
              <p className="text-xs text-slate-500 font-medium leading-relaxed mb-8">
                 Manage your allocation preferences and notification thresholds for smoother resource utilization.
              </p>
              <div className="space-y-4">
                 <ProtocolLine label="Auto-Reschedule" value="High Activity" />
                 <ProtocolLine label="Notification" value="Secure Webhook" />
                 <ProtocolLine label="Audit Frequency" value="10ms Telemetry" />
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, color }: any) {
  const colors: any = {
    blue: "bg-blue-600/10 text-blue-600 border-blue-100",
    indigo: "bg-indigo-600/10 text-indigo-600 border-indigo-100",
    red: "bg-rose-600/10 text-rose-600 border-rose-100",
    green: "bg-emerald-600/10 text-emerald-600 border-emerald-100"
  };

  return (
    <div className="bg-white border border-slate-200 p-8 rounded-[24px] shadow-sm hover:shadow-lg transition-all duration-300 group">
       <div className="flex justify-between items-start mb-8">
          <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-300 group-hover:scale-110", colors[color])}>
             <Icon className="w-7 h-7" />
          </div>
          <div className="px-2 py-1 bg-slate-50 border border-slate-100 rounded text-[9px] font-black uppercase tracking-widest text-slate-400">
             {trend}
          </div>
       </div>
       <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{title}</p>
       <h4 className="text-5xl font-display font-black text-slate-950 tracking-tighter">{value}</h4>
    </div>
  );
}

function IntelligenceCard({ label, title, desc, accent }: any) {
  const accents: any = {
    blue: "text-blue-400 border-blue-500/20",
    red: "text-rose-400 border-rose-500/20",
    emerald: "text-emerald-400 border-emerald-500/20"
  };

  return (
    <div className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors group">
       <p className={cn("text-[9px] font-bold uppercase tracking-[0.3em] mb-2 leading-none", accents[accent])}>{label}</p>
       <h5 className="font-bold text-white mb-2 text-sm flex items-center justify-between">
          {title}
          <ArrowRight className="w-4 h-4 text-white/30 group-hover:text-white transition-colors" />
       </h5>
       <p className="text-xs text-slate-400 leading-relaxed font-medium">{desc}</p>
    </div>
  );
}

function ProtocolLine({ label, value }: any) {
  return (
    <div className="flex justify-between items-center py-1 border-b border-slate-50 last:border-0">
       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
       <span className="font-mono text-[10px] font-bold text-slate-900">{value}</span>
    </div>
  );
}
