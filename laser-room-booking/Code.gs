/**
 * Google Apps Script for Laser Room Booking System
 * Deploy as Web App:
 * 1. Open a Google Sheet
 * 2. Extensions > Apps Script
 * 3. Paste this code
 * 4. Deploy > New Deployment > Web App
 * 5. Execute as: Me, Who has access: Anyone
 */

const SHEET_NAME = 'bookings';

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['id', 'startDateTime', 'endDateTime', 'name', 'equipment', 'notes', 'createdAt']);
  }
  return sheet;
}

function doGet(e) {
  const dateStr = e.parameter.date; // YYYY-MM-DD
  if (!dateStr) {
    return createResponse({ success: false, message: 'Date parameter missing' });
  }

  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data.shift();
  
  const targetDate = new Date(dateStr);
  const targetStart = new Date(targetDate.setHours(0, 0, 0, 0)).getTime();
  const targetEnd = new Date(targetDate.setHours(23, 59, 59, 999)).getTime();

  const bookings = data.map(row => {
    const obj = {};
    headers.forEach((header, i) => obj[header] = row[i]);
    return obj;
  }).filter(b => {
    const bStart = new Date(b.startDateTime).getTime();
    const bEnd = new Date(b.endDateTime).getTime();
    // Overlap logic: (StartA <= EndB) and (EndA >= StartB)
    return (bStart <= targetEnd) && (bEnd >= targetStart);
  });

  return createResponse({ success: true, data: bookings });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;
    const sheet = getSheet();

    if (action === 'CREATE') {
      const { startDateTime, endDateTime, name, equipment, notes } = body;
      
      // Conflict Detection
      const data = sheet.getDataRange().getValues();
      data.shift(); // remove headers
      const newStart = new Date(startDateTime).getTime();
      const newEnd = new Date(endDateTime).getTime();

      const hasConflict = data.some(row => {
        const eStart = new Date(row[1]).getTime();
        const eEnd = new Date(row[2]).getTime();
        return (newStart < eEnd) && (newEnd > eStart);
      });

      if (hasConflict) {
        return createResponse({ success: false, message: 'Time slot already booked' });
      }

      const id = Utilities.getUuid();
      const createdAt = new Date().toISOString();
      sheet.appendRow([id, startDateTime, endDateTime, name, equipment, notes || '', createdAt]);
      
      return createResponse({ success: true, message: 'Booking created', id });
    }

    if (action === 'DELETE') {
      const { id } = body;
      const data = sheet.getDataRange().getValues();
      for (let i = 1; i < data.length; i++) {
        if (data[i][0] === id) {
          sheet.deleteRow(i + 1);
          return createResponse({ success: true, message: 'Booking deleted' });
        }
      }
      return createResponse({ success: false, message: 'Booking not found' });
    }

    return createResponse({ success: false, message: 'Invalid action' });
  } catch (err) {
    return createResponse({ success: false, message: err.toString() });
  }
}

function createResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
