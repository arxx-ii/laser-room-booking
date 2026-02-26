import React from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, parseISO, startOfDay, endOfDay } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Booking } from '../types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CalendarProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  bookings: Booking[];
}

export const Calendar: React.FC<CalendarProps> = ({ selectedDate, onDateSelect, bookings }) => {
  const [currentMonth, setCurrentMonth] = React.useState(new Date());

  const days = React.useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getBookingCountForDay = (day: Date) => {
    const dayStart = startOfDay(day);
    const dayEnd = endOfDay(day);
    
    return bookings.filter(b => {
      const bStart = parseISO(b.startDateTime);
      const bEnd = parseISO(b.endDateTime);
      // Overlap logic: (StartA <= EndB) and (EndA >= StartB)
      return (bStart <= dayEnd) && (bEnd >= dayStart);
    }).length;
  };

  return (
    <div className="bg-white border border-black p-4 rounded-lg shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold tracking-tight uppercase">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-2">
          <button 
            onClick={prevMonth}
            className="p-2 hover:bg-black hover:text-white transition-colors border border-black rounded-md"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={nextMonth}
            className="p-2 hover:bg-black hover:text-white transition-colors border border-black rounded-md"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-[10px] font-bold uppercase opacity-50 pb-2">
            {day}
          </div>
        ))}
        {days.map((day, idx) => {
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isToday = isSameDay(day, new Date());
          const bookingCount = getBookingCountForDay(day);

          return (
            <button
              key={idx}
              onClick={() => onDateSelect(day)}
              className={cn(
                "h-12 sm:h-14 flex flex-col items-center justify-center border border-black/5 rounded-md transition-all relative",
                !isCurrentMonth && "opacity-20",
                isSelected ? "bg-black text-white" : "hover:bg-black/5",
                isToday && !isSelected && "border-black"
              )}
            >
              <span className="text-sm font-medium">{format(day, 'd')}</span>
              {bookingCount > 0 && (
                <span className={cn(
                  "text-[9px] font-bold mt-0.5",
                  isSelected ? "text-white/70" : "text-black/40"
                )}>
                  {bookingCount}
                </span>
              )}
              {isToday && !isSelected && (
                <div className="absolute top-1 right-1 w-1 h-1 bg-black rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
