import { format, startOfMonth, endOfMonth, startOfDay, endOfDay, isSameDay, addMonths, subMonths, eachDayOfInterval, isSameMonth, parseISO, isWithinInterval, addDays, subDays } from 'date-fns';

export interface Booking {
  id: string;
  startDateTime: string; // ISO string
  endDateTime: string;   // ISO string
  name: string;
  equipment: string;
  notes?: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  id?: string;
}

export const EQUIPMENT_LIST = [
  "Sarspec spectrometer",
  "Thorlabs Powermeter",
  "Infrared Laser",
  "NIR-II spectrometer",
  "Fluoromax"
];

export const LAB_PROTOCOLS = [
  "PRESS  [+]  TO MAKE RESERVATION",
  "Clean the laser room and equipment after every use.",
  "Always wear appropriate safety goggles for the specific laser wavelength.",
  "Report any equipment malfunctions or misalignments immediately.",
  "No food or drinks allowed inside the laser room."
];
