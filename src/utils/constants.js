// src/utils/constants.js

// Helper to get formatted date string (YYYY-MM-DD) relative to today
export const getRelativeDate = (offsetDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
};

// Helper to format 24h time to 12h AM/PM display
export const formatTimeDisplay = (timeStr) => {
  if (!timeStr) return '';
  if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
  const parts = timeStr.split(':').map(Number);
  if (parts.length < 2 || isNaN(parts[0])) return timeStr;
  const [h, m] = parts;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  const minute = (m || 0).toString().padStart(2, '0');
  return `${hour12.toString().padStart(2, '0')}:${minute} ${ampm}`;
};

// Standard seating options
export const SEATING_OPTIONS = [
  'Main Dining (Indoor)',
  'Window',
  'Patio / Outdoor',
  'Booth',
  'Bar / High Top',
  'Private Room (6+ Guests)'
];

// Standard dining service time slots
export const TIME_SLOTS = [
  '12:00 PM',
  '12:30 PM',
  '01:00 PM',
  '01:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
  '07:30 PM',
  '08:00 PM',
  '08:30 PM',
  '09:00 PM',
  '09:30 PM'
];

export const RESERVATION_STATUSES = [
  'All',
  'Confirmed',
  'Pending',
  'Seated',
  'Completed',
  'Cancelled'
];

