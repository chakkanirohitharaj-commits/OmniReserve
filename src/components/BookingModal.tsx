import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, AlertTriangle, ShieldCheck, Sparkles, CheckCircle2, Database, Wand2, Zap, Layout, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, where, getDocs, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { calculatePriorityScore, detectConflict } from '../lib/allocation';
import { Resource, Booking } from '../types';
import { cn } from '../lib/utils';
import { getAlternativeSuggestion, getAutoAllocation } from '../lib/gemini';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBooking?: Booking | null;
}

export function BookingModal({ isOpen, onClose, editingBooking }: BookingModalProps) {
  const { user, profile } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState<'manual' | 'ai'>('manual');
  const [aiPrompt, setAiPrompt] = useState('');
  
  const [useCustomResource, setUseCustomResource] = useState(false);
  const [customResourceName, setCustomResourceName] = useState('');

  const [formData, setFormData] = useState({
    resourceId: '',
    requesterName: profile?.name || '',
    requesterRole: profile?.role || 'user',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    duration: 60,
    urgencyLevel: 1 
  });

  const [allocationInfo, setAllocationInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [analyzingAi, setAnalyzingAi] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);

  useEffect(() => {
    if (profile && !formData.requesterName && !editingBooking) {
      setFormData(prev => ({ ...prev, requesterName: profile.name, requesterRole: profile.role }));
    }
  }, [profile, editingBooking]);

  useEffect(() => {
    if (editingBooking) {
      const d = new Date(editingBooking.startTime);
      setFormData({
        resourceId: editingBooking.resourceId,
        requesterName: editingBooking.userName || profile?.name || '',
        requesterRole: profile?.role || 'user',
        date: d.toISOString().split('T')[0],
        startTime: d.toTimeString().slice(0, 5),
        duration: (editingBooking.endTime - editingBooking.startTime) / (60 * 1000),
        urgencyLevel: editingBooking.urgencyLevel
      });
      setUseCustomResource(!editingBooking.resourceId.startsWith('res_') && !resources.some(r => r.id === editingBooking.resourceId));
      if (!editingBooking.resourceId) setCustomResourceName(editingBooking.resourceName);
    }
  }, [editingBooking, resources, profile]);

  useEffect(() => {
    if (isOpen) {
      const fetchResources = async () => {
        try {
          const snap = await getDocs(collection(db, 'resources'));
          const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Resource));
          setResources(fetched);
          if (fetched.length > 0 && !formData.resourceId && !editingBooking) {
            setFormData(prev => ({ ...prev, resourceId: fetched[0].id }));
          }
        } catch (err) {
          console.error("Fetch resources error:", err);
        }
      };
      fetchResources();
    }
  }, [isOpen, editingBooking]);

  const handleSmartAllocate = async () => {
    if (!aiPrompt.trim() || resources.length === 0) return;
    setLoading(true);
    try {
      const result = await getAutoAllocation(aiPrompt, resources);
      if (result) {
        const date = new Date(result.startTime).toISOString().split('T')[0];
        const time = new Date(result.startTime).toTimeString().slice(0, 5);
        
        setFormData(prev => ({
          ...prev,
          resourceId: result.resourceId,
          date,
          startTime: time,
          duration: result.duration,
          urgencyLevel: result.urgencyLevel
        }));
        setMode('manual');
        setUseCustomResource(false);
        alert(`AI Analysis: ${result.rationale}`);
      }
    } catch (err) {
      console.error("Smart Allocation Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async () => {
    setLoading(true);

    const start = new Date(`${formData.date}T${formData.startTime}:00`).getTime();
    const end = start + (formData.duration * 60 * 1000);

    const score = calculatePriorityScore({
      urgencyLevel: formData.urgencyLevel,
      role: formData.requesterRole,
      startTime: start,
      displacementCount: profile?.displacementCount || 0
    });

    // If custom resource, skip conflict check for specific resource registry but score it
    if (useCustomResource) {
      setAllocationInfo({ score, conflict: null, start, end });
      setStep(2);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'bookings'),
      where('resourceId', '==', formData.resourceId),
      where('status', '==', 'active')
    );
    const snap = await getDocs(q);
    const existing = snap.docs
      .map(d => ({ id: d.id, ...d.data() } as any))
      .filter(b => b.id !== editingBooking?.id);
    
    const conflict = detectConflict({ startTime: start, endTime: end }, existing);
    
    setAllocationInfo({ score, conflict, start, end });
    setStep(2);
    setLoading(false);

    if (conflict) {
      setAnalyzingAi(true);
      try {
        const alt = await getAlternativeSuggestion({
          startTime: new Date(start).toLocaleTimeString(),
          endTime: new Date(end).toLocaleTimeString(),
          resourceName: resources.find(r => r.id === formData.resourceId)?.name
        }, existing.map(e => ({ start: new Date(e.startTime).toLocaleTimeString(), end: new Date(e.endTime).toLocaleTimeString() })));
        setAiSuggestion(alt);
      } catch (err) {
        console.error("AI Analysis failed:", err);
      } finally {
        setAnalyzingAi(false);
      }
    }
  };

  const handleBook = async () => {
    if (!user || !profile || !allocationInfo) return;
    setLoading(true);

    try {
      const { score, conflict, start, end } = allocationInfo;
      const resource = resources.find(r => r.id === formData.resourceId);
      const resourceName = useCustomResource ? customResourceName : (resource?.name || 'Unknown Asset');

      if (conflict) {
        if (score > conflict.priorityScore) {
          await updateDoc(doc(db, 'bookings', conflict.id), {
            status: 'overridden',
            updatedAt: serverTimestamp()
          });
          
          await addDoc(collection(db, 'notifications'), {
            userId: conflict.userId,
            message: `Your booking for ${resourceName} has been overridden by a higher priority emergency request.`,
            type: 'alert',
            read: false,
            timestamp: Date.now()
          });
        } else {
          alert('Cannot override. The existing booking has higher priority.');
          setLoading(false);
          return;
        }
      }

      const bookingData = {
        userId: user.uid,
        userName: formData.requesterName, // Custom requester name
        resourceId: useCustomResource ? 'custom_' + Date.now() : formData.resourceId,
        resourceName: resourceName,
        startTime: start,
        endTime: end,
        priorityScore: score,
        urgencyLevel: formData.urgencyLevel,
        status: 'active',
        updatedAt: serverTimestamp()
      };

      if (editingBooking) {
        await updateDoc(doc(db, 'bookings', editingBooking.id!), bookingData);
      } else {
        await addDoc(collection(db, 'bookings'), { ...bookingData, createdAt: Date.now() });
      }
      onClose();
      reset();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setMode('manual');
    setAiPrompt('');
    setUseCustomResource(false);
    setCustomResourceName('');
    setFormData({
      resourceId: '',
      requesterName: profile?.name || '',
      requesterRole: profile?.role || 'user',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      duration: 60,
      urgencyLevel: 1
    });
    setAllocationInfo(null);
    setAiSuggestion(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-black text-slate-950 tracking-tight uppercase">
                    {editingBooking ? 'Edit Matrix Entry' : 'Resource Allocation'}
                  </h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Operational Protocol: {editingBooking ? 'UPDT_V3' : 'NEW_ALLOC_V3'}</p>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X className="w-5 h-5 text-slate-400" /></button>
              </div>

              {step === 1 ? (
                <div className="space-y-8">
                   {!editingBooking && (
                     <div className="flex p-1 bg-slate-100 rounded-2xl">
                        <button onClick={() => setMode('manual')} className={cn("flex-1 py-3 text-xs font-black rounded-xl transition-all uppercase tracking-widest", mode === 'manual' ? "bg-white text-slate-950 shadow-sm" : "text-slate-500")}>Manual</button>
                        <button onClick={() => setMode('ai')} className={cn("flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 uppercase tracking-widest", mode === 'ai' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500")}><Wand2 className="w-3.5 h-3.5" />Smart</button>
                     </div>
                   )}

                   {mode === 'ai' ? (
                     <div className="space-y-6">
                        <div className="bg-blue-50/50 border-2 border-dashed border-blue-200 p-6 rounded-[24px]">
                           <label className="block text-[10px] font-black text-blue-600 uppercase tracking-widest mb-3">Neural Request String</label>
                           <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="Type your allocation needs in plain english..." className="w-full h-32 bg-transparent text-slate-900 font-bold text-sm outline-none resize-none placeholder:text-blue-300" />
                        </div>
                        <button disabled={!aiPrompt.trim() || loading} onClick={handleSmartAllocate} className="w-full py-5 bg-blue-600 text-white rounded-[20px] font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-[0.98]">
                          {loading ? 'Synthesizing...' : 'Optimize Allocation'}
                          <Zap className="w-5 h-5 fill-white" />
                        </button>
                     </div>
                   ) : (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 gap-6">
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Requester Name</label>
                          <input type="text" value={formData.requesterName} onChange={e => setFormData({ ...formData, requesterName: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 outline-none font-bold text-slate-950" />
                        </div>

                        <div>
                           <div className="flex items-center justify-between mb-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Identification</label>
                              <button onClick={() => setUseCustomResource(!useCustomResource)} className="text-[9px] font-black text-blue-600 uppercase tracking-widest px-2 py-1 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                                 {useCustomResource ? 'Select from Registry' : 'Define Custom Asset'}
                              </button>
                           </div>
                           {useCustomResource ? (
                             <input value={customResourceName} onChange={e => setCustomResourceName(e.target.value)} placeholder="Enter specific resource name..." className="w-full px-5 py-4 bg-slate-50 border-2 border-blue-100 rounded-2xl outline-none focus:border-blue-500 font-bold text-slate-950" />
                           ) : (
                            <select value={formData.resourceId} onChange={e => setFormData({ ...formData, resourceId: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-slate-950 appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgc3Ryb2tlPSIjOTQ5O2FhIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik02IDlsNiA2IDYtNiIvPjwvc3ZnPg==')] bg-[length:16px] bg-[right_20px_center] bg-no-repeat">
                                {resources.map(r => <option key={r.id} value={r.id}>{r.name} // {r.type.toUpperCase()}</option>)}
                            </select>
                           )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Operation Date</label>
                          <input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-950 outline-none" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Start Vector</label>
                          <input type="time" value={formData.startTime} onChange={e => setFormData({ ...formData, startTime: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-950 outline-none" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Duration (Minutes)</label>
                        <input type="number" value={formData.duration} onChange={e => setFormData({ ...formData, duration: parseInt(e.target.value) })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-950 outline-none" />
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Priority Tier</label>
                        <div className="grid grid-cols-3 gap-3">
                          {[1, 2, 3].map(level => (
                            <button key={level} onClick={() => setFormData({ ...formData, urgencyLevel: level })} className={cn("py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border-2", formData.urgencyLevel === level ? "bg-slate-950 text-white border-slate-950 shadow-lg" : "bg-slate-50 text-slate-400 border-transparent hover:border-slate-200")}>
                               {level === 1 ? 'NORMAL' : level === 2 ? 'HIGH' : 'EMERGENCY'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button disabled={(!formData.resourceId && !useCustomResource) || (useCustomResource && !customResourceName) || loading} onClick={handlePreview} className="w-full py-5 bg-blue-600 text-white rounded-[20px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20">
                         Run Deterministic Analysis
                      </button>
                    </div>
                   )}
                </div>
              ) : (
                <div className="space-y-8">
                   <div className="bg-slate-50 rounded-[28px] p-6 border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Priority Validation Score</span>
                      <span className="text-4xl font-black text-blue-600 tracking-tighter">{allocationInfo.score.toFixed(1)}</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${allocationInfo.score}%` }} className="h-full bg-blue-600" />
                    </div>
                  </div>

                  {allocationInfo.conflict ? (
                    <div className="bg-rose-50 border border-rose-100 rounded-[32px] p-8">
                       <div className="flex items-start gap-5">
                          <AlertTriangle className="text-rose-600 w-8 h-8 shrink-0" />
                          <div>
                             <p className="text-lg font-black text-rose-950 uppercase tracking-tight mb-1">Vector Jam Detected</p>
                             <p className="text-xs text-rose-700 mb-6 leading-relaxed font-medium">Currently engaged by <span className="font-black underline">{allocationInfo.conflict.userName}</span> (Priority: {allocationInfo.conflict.priorityScore.toFixed(1)})</p>
                             
                             {allocationInfo.score > allocationInfo.conflict.priorityScore ? (
                               <div className="bg-emerald-500 p-5 rounded-2xl text-white shadow-lg shadow-emerald-500/20">
                                  <div className="flex items-center gap-2 mb-2">
                                     <ShieldCheck className="w-4 h-4" />
                                     <p className="text-[10px] font-black uppercase tracking-[0.2em]">Priority Overrun Authorized</p>
                                  </div>
                                  <p className="text-xs font-bold leading-relaxed">System recognizes high-urgency claim. Displacement protocol available for immediate activation.</p>
                               </div>
                             ) : (
                               <div className="bg-white/80 p-5 rounded-2xl border border-rose-100 backdrop-blur-sm">
                                  <div className="flex items-center gap-2 mb-3">
                                     <Sparkles className={cn("text-blue-600 w-4 h-4", analyzingAi && "animate-spin")} />
                                     <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Neural Mitigation Advice</p>
                                  </div>
                                  <p className="text-[11px] text-slate-700 leading-relaxed font-bold italic mb-4">"{aiSuggestion?.suggestedTime || 'Scanning chronological vectors... please standby.'}"</p>
                                  {aiSuggestion?.suggestedTime && (
                                    <button onClick={() => { setFormData({ ...formData, startTime: aiSuggestion.suggestedTime.match(/\d{2}:\d{2}/)?.[0] || formData.startTime }); setStep(1); setAiSuggestion(null); setAllocationInfo(null); }} className="w-full py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/10">Apply Transition Suggestion</button>
                                  )}
                               </div>
                             )}
                          </div>
                       </div>
                    </div>
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-[32px] p-8 flex items-start gap-5">
                      <div className="bg-emerald-100 p-3 rounded-2xl"><CheckCircle2 className="text-emerald-600 w-6 h-6" /></div>
                      <div>
                        <p className="text-lg font-black text-emerald-950 uppercase tracking-tight mb-1">Clear Channel</p>
                        <p className="text-xs text-emerald-700 font-medium leading-relaxed">System metrics indicate an open vector. Allocation verified for immediate deployment without displacement interference.</p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button onClick={() => setStep(1)} className="py-5 border-2 border-slate-100 text-slate-400 rounded-2xl font-black uppercase tracking-widest hover:text-slate-900 transition-all">Retry</button>
                    <button onClick={handleBook} disabled={loading || (allocationInfo.conflict && allocationInfo.score <= allocationInfo.conflict.priorityScore)} className="md:col-span-2 py-5 bg-slate-950 text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-slate-950/20 active:scale-[0.98] transition-all disabled:opacity-40">
                      {loading ? 'Committing...' : editingBooking ? 'Update Allocation' : 'Finalize Deployment'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
