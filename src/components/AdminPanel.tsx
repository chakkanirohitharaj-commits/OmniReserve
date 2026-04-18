import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Settings, 
  Shield, 
  Database, 
  Trash2, 
  Plus,
  RefreshCw
} from 'lucide-react';
import { collection, query, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, Resource } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

export function AdminPanel() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const urs = usersSnap.docs.map(doc => ({ ...doc.data() } as UserProfile));
      setUsers(urs);

      const resSnap = await getDocs(collection(db, 'resources'));
      const rs = resSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Resource));
      setResources(rs);
    } catch (error) {
      console.error("Fetch Data Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleRole = async (userId: string, currentRole: string) => {
    try {
      const newRole = currentRole === 'admin' ? 'user' : 'admin';
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      fetchData();
    } catch (error) {
      alert("Failed to update role");
    }
  };

  const deleteResource = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      await deleteDoc(doc(db, 'resources', id));
      fetchData();
    } catch (error) {
      alert("Failed to delete resource");
    }
  };

  if (profile?.role !== 'admin') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50">
        <Shield className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900">Access Denied</h2>
        <p className="text-slate-500">Administrative privileges required.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-8 bg-slate-50/30">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">System Administration</h2>
          <p className="text-slate-500 text-sm">Manage users, resources, and global system parameters</p>
        </div>
        <button 
          onClick={fetchData}
          className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-all"
        >
          <RefreshCw className={cn("w-5 h-5 text-slate-500", loading && "animate-spin")} />
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* User Management */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold">User Directory</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-[400px] overflow-auto">
            {users.map(u => (
              <div key={u.userId} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest",
                    u.role === 'admin' ? "bg-purple-100 text-purple-600" : "bg-slate-100 text-slate-600"
                  )}>
                    {u.role}
                  </span>
                  <button 
                    onClick={() => toggleRole(u.userId, u.role)}
                    className="text-[10px] font-bold text-blue-600 hover:underline"
                  >
                    Change Role
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Resource Management */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold">Global Resource Inventory</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-[400px] overflow-auto">
            {resources.map(r => (
              <div key={r.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{r.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{r.type} // {r.status}</p>
                </div>
                <button 
                  onClick={() => deleteResource(r.id!)}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 bg-blue-50 border border-blue-100 p-6 rounded-2xl">
        <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          System Health Audit
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-4">
          <div>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Database Latency</p>
            <p className="text-2xl font-black text-blue-950">14ms</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">AI Uptime</p>
            <p className="text-2xl font-black text-blue-950">99.98%</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Total Bookings</p>
            <p className="text-2xl font-black text-blue-950">1,242</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Failover Status</p>
            <p className="text-2xl font-black text-green-600">Active</p>
          </div>
        </div>
      </div>
    </div>
  );
}
