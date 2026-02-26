# Laser Room Booking System Setup Instructions

## 1. Google Sheets Backend Setup
1. Create a new Google Sheet.
2. Rename the first tab to `bookings`.
3. Go to **Extensions > Apps Script**.
4. Delete any existing code and paste the content of `Code.gs` from this project.
5. Click **Save** (disk icon).
6. Click **Deploy > New Deployment**.
7. Select **Type: Web App**.
8. Description: `Laser Booking API`.
9. Execute as: **Me**.
10. Who has access: **Anyone**.
11. Click **Deploy**.
12. **MANDATORY:** Copy the **Web App URL** provided. It should look like `https://script.google.com/macros/s/.../exec`.

## 2. Frontend Configuration
1. In your local environment or AI Studio, create a `.env` file (or use the Secrets panel).
2. Add the following variable:
   ```env
   VITE_APPS_SCRIPT_URL="YOUR_COPIED_WEB_APP_URL"
   ```
3. Restart the development server.

## 3. Usage
- **Monthly Calendar:** Click on any day to see the schedule for that date.
- **Hourly Grid:** View existing bookings. Overlapping bookings are handled automatically.
- **New Booking:** Click the floating "+" button to open the booking form.
- **Validation:** The system prevents overlapping bookings and ensures end time is after start time.

## 4. Deployment
- **Frontend:** This app can be deployed to Netlify, Vercel, or GitHub Pages.
- Ensure the `VITE_APPS_SCRIPT_URL` environment variable is set in your deployment platform's settings.
