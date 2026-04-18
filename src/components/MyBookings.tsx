import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Trash2, AlertCircle, Edit } from 'lucide-react';
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Booking } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { formatTimestamp } from '../lib/utils';
import { cn } from '../lib/utils';

interface MyBookingsProps {
  onEditBooking: (booking: Booking) => void;
}

export function MyBookings({ onEditBooking }: MyBookingsProps) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking)));
    });

    return () => unsubscribe();
  }, [user]);

  const cancelBooking = async (id: string) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      try {
        await updateDoc(doc(db, 'bookings', id), {
          status: 'cancelled',
          updatedAt: Date.now()
        });
      } catch (err) {
        console.error("Cancellation error:", err);
      }
    }
  };

  return (
    <div className="flex-1 overflow-auto p-8 bg-slate-50/30">
      <div className="mb-10">
        <h2 className="text-3xl font-display font-black text-slate-950 tracking-tight">Your Matrix Entries</h2>
        <p className="text-slate-500 font-medium tracking-tight">Track and manage your scheduled organizational allocations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {bookings.length > 0 ? bookings.map((booking) => (
          <div key={booking.id} className="bg-white border border-slate-200 rounded-[28px] p-6 shadow-sm hover:shadow-xl transition-all duration-300 group relative overflow-hidden">
             <div className="flex items-start justify-between mb-6">
                <div className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest leading-none",
                  booking.status === 'active' ? "bg-emerald-100 text-emerald-600" :
                  booking.status === 'overridden' ? "bg-rose-100 text-rose-600" :
                  "bg-slate-100 text-slate-600"
                )}>
                  {booking.status}
                </div>
                <div className="flex gap-2">
                   <button 
                    onClick={() => onEditBooking(booking)}
                    className="p-2 text-slate-300 hover:text-blue-600 bg-slate-50 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => cancelBooking(booking.id!)}
                    className="p-2 text-slate-300 hover:text-rose-600 bg-slate-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
             </div>

             <h3 className="text-xl font-display font-black text-slate-950 mb-4 uppercase tracking-tight">{booking.resourceName}</h3>
             
             <div className="space-y-4">
                <div className="flex items-center gap-3 text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                   <Calendar className="w-4 h-4 text-blue-500" />
                   <span className="text-[11px] font-bold uppercase tracking-wider">{formatTimestamp(booking.startTime)}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                   <Clock className="w-4 h-4 text-blue-500" />
                   <span className="text-[11px] font-bold uppercase tracking-wider">{Math.round((booking.endTime - booking.startTime) / 60000)} MINS</span>
                </div>
             </div>

             <div className="mt-8 flex items-center justify-between pt-5 border-t border-slate-100">
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-blue-500 shadow-sm" />
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Priority Score</span>
                </div>
                <span className="text-sm font-black text-slate-950 font-mono">#{booking.priorityScore.toFixed(0)}</span>
             </div>

             {booking.status === 'overridden' && (
                <div className="absolute inset-0 bg-rose-600/5 backdrop-blur-[1px] flex flex-col items-center justify-center p-8 text-center bg-white/40">
                   <div className="bg-white p-4 rounded-3xl shadow-2xl shadow-rose-600/20 mb-4">
                      <AlertCircle className="w-10 h-10 text-rose-600" />
                   </div>
                   <p className="text-xs font-black text-rose-800 uppercase tracking-[0.2em] max-w-[120px]">Vector Reclaimed for Emergency</p>
                </div>
             )}
          </div>
        )) : (
          <div className="col-span-full py-48 text-center opacity-30">
             <Calendar className="w-16 h-16 mx-auto mb-6" />
             <p className="text-xs font-black uppercase tracking-[0.3em]">No Active Matrix Entities</p>
          </div>
        )}
      </div>
    </div>
  );
}
