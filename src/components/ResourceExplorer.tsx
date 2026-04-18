import React, { useState, useEffect } from 'react';
import { Layers, MapPin, Users, Trash2, Edit, AlertCircle, Clock, Plus, X, Check } from 'lucide-react';
import { collection, query, onSnapshot, addDoc, getDocs, where, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Resource, Booking } from '../types';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

interface ResourceExplorerProps {
  onBook?: () => void;
}

export function ResourceExplorer({ onBook }: ResourceExplorerProps) {
  const { profile } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [activeBookings, setActiveBookings] = useState<Booking[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'room' as Resource['type'],
    capacity: 1,
    description: '',
    status: 'available' as Resource['status']
  });

  useEffect(() => {
    const qR = query(collection(db, 'resources'));
    const unsubscribeR = onSnapshot(qR, (snapshot) => {
      setResources(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Resource)));
    });

    const now = Date.now();
    const qB = query(collection(db, 'bookings'), where('status', '==', 'active'));
    const unsubscribeB = onSnapshot(qB, (snapshot) => {
       const bookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
       setActiveBookings(bookings.filter(b => b.startTime <= now && b.endTime >= now));
    });

    return () => {
      unsubscribeR();
      unsubscribeB();
    };
  }, []);

  const handleSaveResource = async () => {
    if (!formData.name.trim()) return;
    try {
      if (editingResource) {
        await updateDoc(doc(db, 'resources', editingResource.id!), formData);
      } else {
        await addDoc(collection(db, 'resources'), formData);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Save resource error:", err);
    }
  };

  const handleDeleteResource = async (id: string) => {
    if (!window.confirm("Are you sure you want to decommission this asset? All associated telemetry legacy will be archived.")) return;
    try {
      await deleteDoc(doc(db, 'resources', id));
    } catch (err) {
      console.error("Delete resource error:", err);
    }
  };

  const handleOpenEdit = (resource: Resource) => {
    setEditingResource(resource);
    setFormData({
      name: resource.name,
      type: resource.type,
      capacity: resource.capacity,
      description: resource.description,
      status: resource.status
    });
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingResource(null);
    setFormData({ name: '', type: 'room', capacity: 1, description: '', status: 'available' });
  };

  const getOccupancy = (resourceId: string) => {
    return activeBookings.find(b => b.resourceId === resourceId);
  };

  return (
    <div className="flex-1 overflow-auto p-8 bg-slate-50/30">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-3xl font-display font-black text-slate-950 tracking-tight">Resource Matrix</h2>
          <p className="text-slate-500 font-medium">Real-time status monitoring for all organizational assets</p>
        </div>
        {profile?.role === 'admin' && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            New Asset
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {resources.map((resource) => {
          const currentOccupant = getOccupancy(resource.id!);
          return (
            <div key={resource.id} className="bg-white border border-slate-200 rounded-[28px] p-6 shadow-sm hover:shadow-xl transition-all duration-300 group relative overflow-hidden">
              <div className="flex items-start justify-between mb-6">
                <div className={cn(
                  "p-4 rounded-2xl transition-colors",
                  resource.type === 'lab' ? "bg-purple-50 text-purple-600" :
                  resource.type === 'bed' ? "bg-rose-50 text-rose-600" :
                  resource.type === 'equipment' ? "bg-amber-50 text-amber-600" :
                  "bg-blue-50 text-blue-600"
                )}>
                  <Layers className="w-6 h-6" />
                </div>
                <div className="flex flex-col items-end gap-2">
                   <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                    currentOccupant ? "bg-rose-100 text-rose-600" : "bg-emerald-50 text-emerald-600"
                  )}>
                    {currentOccupant ? "OCCUPIED" : "AVAILABLE"}
                  </span>
                  {currentOccupant?.urgencyLevel === 3 && (
                    <span className="flex items-center gap-1 text-[9px] font-black text-rose-500 uppercase tracking-tighter animate-pulse">
                       <AlertCircle className="w-3 h-3" />
                       Emergency Mode
                    </span>
                  )}
                </div>
              </div>

              <h3 className="text-xl font-display font-black text-slate-950 mb-2 truncate group-hover:text-blue-600 transition-colors uppercase tracking-tight">{resource.name}</h3>
              <p className="text-sm text-slate-500 line-clamp-2 mb-6 leading-relaxed font-medium">{resource.description}</p>

              <div className="space-y-4">
                 {currentOccupant && (
                   <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                         <div className="w-2 h-2 bg-rose-500 rounded-full animate-ping" />
                         <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Active: {currentOccupant.userName}</span>
                      </div>
                      <Clock className="w-3 h-3 text-slate-300" />
                   </div>
                 )}
                 
                 <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <Users className="w-4 h-4" />
                      {resource.capacity}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <MapPin className="w-4 h-4" />
                      {resource.type}
                    </div>
                  </div>
                  <button 
                    onClick={onBook}
                    disabled={!!currentOccupant && currentOccupant.urgencyLevel === 3}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                      currentOccupant?.urgencyLevel === 3 
                        ? "bg-slate-100 text-slate-300 cursor-not-allowed" 
                        : "bg-slate-950 text-white hover:bg-slate-800 shadow-lg shadow-slate-950/10 active:scale-95"
                    )}
                  >
                    Request
                  </button>
                </div>
              </div>
              
              {profile?.role === 'admin' && (
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                   <button 
                    onClick={() => handleOpenEdit(resource)}
                    className="p-2 text-slate-400 hover:text-blue-600 bg-white shadow-xl border border-slate-100 rounded-xl transition-all hover:scale-110"
                   >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteResource(resource.id!)}
                    className="p-2 text-slate-400 hover:text-rose-600 bg-white shadow-xl border border-slate-100 rounded-xl transition-all hover:scale-110"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={handleCloseModal} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl overflow-hidden">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-black text-slate-950 uppercase tracking-tight">{editingResource ? 'Edit Asset' : 'Register New Asset'}</h3>
                <button onClick={handleCloseModal} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5 text-slate-400" /></button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Asset Name</label>
                  <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold text-slate-950" placeholder="e.g. Bio-Lab Sigma" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Type</label>
                    <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value as any })} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-950 outline-none">
                      <option value="room">ROOM</option>
                      <option value="lab">LAB</option>
                      <option value="equipment">EQUIPMENT</option>
                      <option value="bed">BED</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Capacity</label>
                    <input type="number" value={formData.capacity} onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) })} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-slate-950" />
                  </div>
                </div>

                <div>
                   <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Operational Description</label>
                   <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full h-24 px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-medium text-slate-700 resize-none" placeholder="Asset capabilities and specifics..." />
                </div>

                <button onClick={handleSaveResource} className="w-full py-4 bg-slate-950 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-slate-950/20 hover:bg-slate-800 transition-all flex items-center justify-center gap-3">
                  {editingResource ? 'Update Registry' : 'Confirm Registration'}
                  <Check className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
