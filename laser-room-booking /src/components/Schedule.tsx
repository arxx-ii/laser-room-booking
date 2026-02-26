import React from 'react';
import { format, startOfDay, endOfDay, parseISO, differenceInMinutes, isSameDay } from 'date-fns';
import { Booking } from '../types';
import { Trash2, Clock } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ScheduleProps {
  selectedDate: Date;
  bookings: Booking[];
  onDelete?: (id: string) => void;
}

export const Schedule: React.FC<ScheduleProps> = ({ selectedDate, bookings, onDelete }) => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  
  const dayStart = startOfDay(selectedDate);
  const dayEnd = endOfDay(selectedDate);
  const isToday = isSameDay(selectedDate, new Date());

  // Filter and process bookings for the current day view
  const visibleBookings = bookings.filter(b => {
    const start = parseISO(b.startDateTime);
    const end = parseISO(b.endDateTime);
    return (start <= dayEnd) && (end >= dayStart);
  });

  const [now, setNow] = React.useState(new Date());

  React.useEffect(() => {
    if (isToday) {
      const timer = setInterval(() => setNow(new Date()), 60000);
      return () => clearInterval(timer);
    }
  }, [isToday]);

  const currentTimeTop = isToday ? (differenceInMinutes(now, dayStart) / 60) * 48 : null;

  return (
    <div className="bg-white border border-black rounded-lg overflow-hidden relative">
      <div className="p-4 border-b border-black bg-black text-white flex justify-between items-center">
        <h3 className="font-bold uppercase tracking-widest text-sm">
          Schedule — {format(selectedDate, 'EEE, MMM d')}
        </h3>
        <span className="text-[10px] opacity-70">24H VIEW</span>
      </div>
      
      <div className="relative flex flex-col">
        {hours.map((hour) => (
          <div key={hour} className="flex border-b border-black/5 h-12 group">
            <div className="w-16 flex-shrink-0 border-r border-black/5 flex items-center justify-center text-[10px] font-mono opacity-50 group-hover:opacity-100 transition-opacity">
              {hour.toString().padStart(2, '0')}:00
            </div>
            <div className="flex-grow relative bg-white/50" />
          </div>
        ))}

        {/* Current Time Indicator */}
        {currentTimeTop !== null && currentTimeTop >= 0 && currentTimeTop <= 1152 && (
          <div 
            className="absolute left-16 right-0 z-20 flex items-center pointer-events-none"
            style={{ top: `${currentTimeTop}px` }}
          >
            <div className="w-2 h-2 bg-red-500 rounded-full -ml-1 shadow-sm" />
            <div className="flex-grow h-[1px] bg-red-500/50" />
            <div className="bg-red-500 text-white text-[8px] font-bold px-1 rounded-sm mr-2 shadow-sm">
              {format(now, 'HH:mm')}
            </div>
          </div>
        )}

        {/* Booking Blocks Overlay */}
        <div className="absolute top-0 left-16 right-0 bottom-0 pointer-events-none">
          {visibleBookings.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
              <p className="text-xs font-bold uppercase tracking-widest">No Bookings</p>
            </div>
          )}
          
          {visibleBookings.map((booking, index) => {
            const start = parseISO(booking.startDateTime);
            const end = parseISO(booking.endDateTime);
            
            // Calculate position relative to the current day view
            const viewStart = start < dayStart ? dayStart : start;
            const viewEnd = end > dayEnd ? dayEnd : end;
            
            const topMinutes = differenceInMinutes(viewStart, dayStart);
            const durationMinutes = differenceInMinutes(viewEnd, viewStart);
            
            // 48px height per hour cell
            const top = (topMinutes / 60) * 48;
            const height = (durationMinutes / 60) * 48;

            if (height <= 0) return null;

            return (
              <div
                key={booking.id || `booking-${index}`}
                className="absolute left-1 right-1 bg-black/10 border border-black/20 rounded-sm p-2 pointer-events-auto overflow-hidden group/block flex flex-col justify-center"
                style={{ top: `${top}px`, height: `${height}px` }}
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-grow min-w-0">
                    <div className="text-[10px] font-bold uppercase leading-tight truncate">
                      {booking.name}
                    </div>
                    <div className="text-[9px] opacity-70 truncate">
                      {booking.equipment}
                    </div>
                  </div>
                  {onDelete && (
                    <button 
                      onClick={() => onDelete(booking.id)}
                      className="opacity-0 group-hover/block:opacity-100 transition-opacity p-1 hover:bg-black hover:text-white rounded-sm"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                {durationMinutes >= 30 && (
                  <div className="text-[8px] mt-1 opacity-50 font-mono">
                    {format(start, 'HH:mm')} - {format(end, 'HH:mm')}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
