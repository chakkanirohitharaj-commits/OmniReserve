import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Sidebar } from './components/Sidebar';
import { DashboardContent } from './components/DashboardContent';
import { BookingModal } from './components/BookingModal';
import { ResourceExplorer } from './components/ResourceExplorer';
import { MyBookings } from './components/MyBookings';
import { LandingPage } from './components/LandingPage';
import { AnalyticsView } from './components/AnalyticsView';
import { AdminPanel } from './components/AdminPanel';
import { Booking } from './types';

function AppContent() {
  const { user, loading, signIn } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const openBooking = (booking?: Booking) => {
    setEditingBooking(booking || null);
    setIsBookingOpen(true);
  };

  const closeBooking = () => {
    setIsBookingOpen(false);
    setEditingBooking(null);
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user) {
    return <LandingPage onLogin={signIn} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardContent onNewBooking={() => openBooking()} onEditBooking={openBooking} />;
      case 'resources': return <ResourceExplorer onBook={() => openBooking()} />;
      case 'bookings': return <MyBookings onEditBooking={openBooking} />;
      case 'analytics': return <AnalyticsView />;
      case 'admin': return <AdminPanel />;
      default: return <DashboardContent onNewBooking={() => openBooking()} onEditBooking={openBooking} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {renderContent()}
      </main>
      <BookingModal 
        isOpen={isBookingOpen} 
        onClose={closeBooking} 
        editingBooking={editingBooking}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
