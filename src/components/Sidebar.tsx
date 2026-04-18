import React, { useState } from 'react';
import { 
  BarChart3, 
  Calendar, 
  Layers, 
  LogOut, 
  Settings, 
  User, 
  Bell,
  LayoutDashboard,
  Check,
  X,
  Edit2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { doc, updateDoc, collection, query, where, getDocs, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { profile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(profile?.name || '');
  const [syncing, setSyncing] = useState(false);

  const handleUpdateProfile = async () => {
    if (!profile || !newName.trim()) return;
    setSyncing(true);
    try {
      const userRef = doc(db, 'users', profile.userId);
      await updateDoc(userRef, { name: newName });
      
      // Real-time synchronization of bookings
      const bookingsRef = collection(db, 'bookings');
      const q = query(bookingsRef, where('userId', '==', profile.userId));
      const snap = await getDocs(q);
      
      const batch = writeBatch(db);
      snap.docs.forEach(d => {
        batch.update(d.ref, { userName: newName });
      });
      await batch.commit();
      
      setIsEditing(false);
    } catch (err) {
      console.error("Sync error:", err);
    } finally {
      setSyncing(false);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'resources', label: 'Resources', icon: Layers },
    { id: 'bookings', label: 'My Bookings', icon: Calendar },
    { id: 'analytics', label: 'Insights', icon: BarChart3 },
    { id: 'admin', label: 'Admin Panel', icon: Settings, adminOnly: true },
  ];

  return (
    <div className="w-64 h-full bg-white border-r border-slate-200 flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8">
          <div className="bg-blue-600 w-8 h-8 rounded-lg flex items-center justify-center">
            <Layers className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">OmniReserve</span>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            if (item.adminOnly && profile?.role !== 'admin') return null;
            const Icon = item.icon;
            const active = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  active 
                    ? "bg-blue-50 text-blue-600" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <Icon className={cn("w-5 h-5", active ? "text-blue-600" : "text-slate-400")} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-4 border-t border-slate-200">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="bg-slate-100 w-9 h-9 rounded-full flex items-center justify-center shrink-0">
            <User className="text-slate-500 w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="flex items-center gap-1">
                <input 
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full text-sm font-semibold bg-slate-50 border-b border-blue-500 outline-none"
                  onKeyDown={(e) => e.key === "Enter" && handleUpdateProfile()}
                />
                <button onClick={handleUpdateProfile} disabled={syncing}>
                  <Check className="w-4 h-4 text-emerald-500" />
                </button>
                <button onClick={() => setIsEditing(false)}>
                  <X className="w-4 h-4 text-rose-500" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between group">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{profile?.name}</p>
                  <p className="text-xs text-slate-500 truncate capitalize">{profile?.role}</p>
                </div>
                <button 
                  onClick={() => {
                    setNewName(profile?.name || "");
                    setIsEditing(true);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-100 rounded"
                >
                  <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
            )}
          </div>
        </div>
        <button 
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
