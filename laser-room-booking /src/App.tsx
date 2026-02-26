import React from 'react';
import { format } from 'date-fns';
import { Calendar } from './components/Calendar';
import { Schedule } from './components/Schedule';
import { BookingModal } from './components/BookingModal';
import { InfoBoxes } from './components/InfoBoxes';
import { api } from './api';
import { Booking } from './types';
import { Plus, Loader2, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [notification, setNotification] = React.useState<{ type: 'success' | 'error', message: string } | null>(null);

  const fetchBookings = React.useCallback(async () => {
    setIsLoading(true);
    // Fetch all bookings to support calendar counts across the month
    const response = await api.getBookings('');
    if (response.success && response.data) {
      setBookings(response.data);
    } else {
      console.error(response.message);
    }
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleBookingSubmit = async (data: any) => {
    setIsLoading(true);
    const response = await api.postAction({
      action: 'CREATE',
      ...data
    });

    if (response.success) {
      setNotification({ type: 'success', message: 'Booking confirmed successfully!' });
      setIsModalOpen(false);
      fetchBookings();
    } else {
      setNotification({ type: 'error', message: response.message || 'Failed to create booking' });
    }
    setIsLoading(false);

    setTimeout(() => setNotification(null), 5000);
  };

  const handleDeleteBooking = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) return;
    
    setIsLoading(true);
    const response = await api.postAction({
      action: 'DELETE',
      id
    });

    if (response.success) {
      setNotification({ type: 'success', message: 'Booking deleted successfully' });
      fetchBookings();
    } else {
      setNotification({ type: 'error', message: response.message || 'Failed to delete booking' });
    }
    setIsLoading(false);
    setTimeout(() => setNotification(null), 5000);
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8] text-black font-sans selection:bg-black selection:text-white pb-24">
      {/* Header */}
      <header className="bg-white border-b-2 border-black sticky top-0 z-30 px-6 py-4">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter leading-none">Laser Room</h1>
            <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-1">Huang's Lab Management</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="hidden sm:flex bg-black text-white px-4 py-2 rounded-lg font-bold uppercase text-xs items-center gap-2 hover:bg-zinc-800 transition-colors"
            >
              <Plus size={16} />
              New Booking
            </button>
            <button 
              onClick={fetchBookings}
              disabled={isLoading}
              className="p-2 hover:bg-black/5 rounded-lg transition-colors disabled:opacity-30"
              title="Refresh Schedule"
            >
              <RefreshCw className={isLoading ? 'animate-spin' : ''} size={18} />
            </button>
            <div className="hidden sm:block text-right">
              <p className="text-[10px] font-bold opacity-50 uppercase">Current Session</p>
              <p className="text-xs font-mono">{format(new Date(), 'HH:mm:ss')}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Info Section */}
        <section>
          <InfoBoxes />
        </section>

        {/* Calendar Section */}
        <section>
          <Calendar 
            selectedDate={selectedDate} 
            onDateSelect={setSelectedDate} 
            bookings={bookings}
          />
        </section>

        {/* Schedule Section */}
        <section>
          <Schedule 
            selectedDate={selectedDate} 
            bookings={bookings} 
            onDelete={handleDeleteBooking}
          />
        </section>
      </main>

      {/* Floating Action Button (Mobile Only) */}
      <div className="fixed bottom-8 right-8 z-40 sm:hidden">
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-black text-white p-5 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full border-2 border-black flex items-center gap-3 shadow-xl ${
              notification.type === 'success' ? 'bg-white' : 'bg-red-50'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="text-emerald-600" size={20} />
            ) : (
              <AlertCircle className="text-red-600" size={20} />
            )}
            <span className="text-sm font-bold uppercase tracking-tight">{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <BookingModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleBookingSubmit}
        selectedDate={selectedDate}
        existingBookings={bookings}
        isSubmitting={isLoading}
      />
    </div>
  );
}
