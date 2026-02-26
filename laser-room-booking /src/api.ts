import { ApiResponse, Booking } from './types';

// Provided Apps Script URL
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyIwZG6TG4UJpyE_5L6daUzNKEJXnB_6gUdi3KHQd5ULLxaR2IDnPyRjDeQudpiUDuigQ/exec';

export const api = {
  async getBookings(date: string): Promise<ApiResponse<Booking[]>> {
    try {
      const response = await fetch(`${SCRIPT_URL}?date=${date}`);
      if (!response.ok) throw new Error('Network response was not ok');
      return await response.json();
    } catch (error) {
      console.error('Fetch error:', error);
      return { success: false, message: 'Failed to fetch bookings' };
    }
  },

  async createBooking(booking: Omit<Booking, 'id' | 'createdAt'>): Promise<ApiResponse<any>> {
    try {
      // Using text/plain to avoid preflight CORS issues with Apps Script
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          action: 'CREATE',
          ...booking
        }),
      });
      
      // Apps Script usually returns a redirect or a JSON response depending on deployment
      // If it's a standard JSON response:
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Create error:', error);
      return { success: false, message: 'Failed to connect to booking service' };
    }
  },

  async postAction(payload: any): Promise<ApiResponse<any>> {
    try {
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      return await response.json();
    } catch (error) {
      console.error('Action error:', error);
      return { success: false, message: 'Network error. Check your connection.' };
    }
  }
};
