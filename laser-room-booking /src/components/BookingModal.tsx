import React from 'react';
import { X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { EQUIPMENT_LIST, Booking } from '../types';
import { format, addHours, startOfHour, parseISO, isBefore, isSameMinute, differenceInHours } from 'date-fns';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  selectedDate: Date;
  existingBookings: Booking[];
  isSubmitting: boolean;
}

export const BookingModal: React.FC<BookingModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  selectedDate, 
  existingBookings,
  isSubmitting 
}) => {
  const [name, setName] = React.useState('');
  const [equipment, setEquipment] = React.useState(EQUIPMENT_LIST[0]);
  const [startTime, setStartTime] = React.useState('');
  const [endTime, setEndTime] = React.useState('');
  const [notes, setNotes] = React.useState('');
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (isOpen) {
      const base = startOfHour(selectedDate);
      setStartTime(format(base, "yyyy-MM-dd'T'HH:mm"));
      setEndTime(format(addHours(base, 1), "yyyy-MM-dd'T'HH:mm"));
      setErrors({});
      setName('');
      setNotes('');
    }
  }, [isOpen, selectedDate]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const start = new Date(startTime);
    const end = new Date(endTime);

    // 1. Basic presence
    if (!name.trim()) newErrors.name = 'Student name is required';

    // 2. End must be after start
    if (!isBefore(start, end)) {
      newErrors.endTime = 'End time must be after start time';
    }

    // 3. Hour alignment
    if (start.getMinutes() !== 0 || end.getMinutes() !== 0) {
      newErrors.time = 'Bookings must start and end on the hour (e.g., 10:00, 11:00).';
    }

    // 4. Minimum 1 hour
    if (differenceInHours(end, start) < 1 && isBefore(start, end)) {
      newErrors.duration = 'Minimum booking duration is 1 hour';
    }

    // 5. Conflict detection (Client-side)
    const hasConflict = existingBookings.some(existing => {
      const eStart = parseISO(existing.startDateTime);
      const eEnd = parseISO(existing.endDateTime);
      // Logic: NOT (newEnd <= existingStart OR newStart >= existingEnd)
      // Which is: (newEnd > existingStart AND newStart < existingEnd)
      return (end > eStart && start < eEnd);
    });

    if (hasConflict) {
      newErrors.conflict = 'This time slot overlaps with an existing booking.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        name,
        equipment,
        startDateTime: new Date(startTime).toISOString(),
        endDateTime: new Date(endTime).toISOString(),
        notes
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-black z-50 rounded-t-3xl p-6 sm:max-w-lg sm:mx-auto sm:bottom-10 sm:rounded-3xl sm:border-2 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black uppercase tracking-tighter">New Booking</h2>
              <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {errors.conflict && (
                <div className="bg-red-50 border border-red-200 p-3 rounded-xl flex items-center gap-2 text-red-600 text-xs font-bold uppercase">
                  <AlertCircle size={16} />
                  {errors.conflict}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold uppercase mb-1 opacity-50">Student Name</label>
                <input 
                  required
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full border-2 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all ${
                    errors.name ? 'border-red-500' : 'border-black'
                  }`}
                  placeholder="Enter your full name"
                />
                {errors.name && <p className="text-[10px] text-red-500 font-bold mt-1 uppercase">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase mb-1 opacity-50">Equipment</label>
                <select 
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  className="w-full border-2 border-black p-3 rounded-xl focus:outline-none bg-white font-medium"
                >
                  {EQUIPMENT_LIST.map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase mb-1 opacity-50">Start Time</label>
                  <input 
                    required
                    type="datetime-local" 
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className={`w-full border-2 p-3 rounded-xl focus:outline-none text-sm font-mono ${
                      errors.time ? 'border-red-500' : 'border-black'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase mb-1 opacity-50">End Time</label>
                  <input 
                    required
                    type="datetime-local" 
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className={`w-full border-2 p-3 rounded-xl focus:outline-none text-sm font-mono ${
                      errors.endTime || errors.time ? 'border-red-500' : 'border-black'
                    }`}
                  />
                </div>
              </div>
              
              {(errors.time || errors.endTime || errors.duration) && (
                <div className="space-y-1">
                  {errors.time && <p className="text-[10px] text-red-500 font-bold uppercase">{errors.time}</p>}
                  {errors.endTime && <p className="text-[10px] text-red-500 font-bold uppercase">{errors.endTime}</p>}
                  {errors.duration && <p className="text-[10px] text-red-500 font-bold uppercase">{errors.duration}</p>}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold uppercase mb-1 opacity-50">Notes (Optional)</label>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border-2 border-black p-3 rounded-xl focus:outline-none h-20 resize-none"
                  placeholder="Any special requirements?"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={onClose}
                  className="flex-1 border-2 border-black font-bold uppercase py-4 rounded-xl hover:bg-black/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] bg-black text-white font-bold uppercase py-4 rounded-xl hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Saving...
                    </>
                  ) : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
