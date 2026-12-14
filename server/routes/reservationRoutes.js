// server/routes/reservationRoutes.js
import express from 'express';
import { store } from '../data/store.js';

const router = express.Router();

// GET /api/reservations/availability - Check real-time table & slot availability
router.get('/availability', async (req, res) => {
  const { date, time, guests, seatingPreference } = req.query;
  const availability = await store.checkAvailability(date, time, guests, seatingPreference);
  res.json({
    success: true,
    ...availability
  });
});

// GET /api/reservations - List all reservations with filtering
router.get('/', async (req, res) => {
  const { status, date, customerId, search } = req.query;
  const list = await store.getReservations({ status, date, customerId, search });
  res.json({
    success: true,
    count: list.length,
    reservations: list
  });
});

// GET /api/reservations/:id - Single reservation by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const reservation = await store.getReservationById(id);
  if (!reservation) {
    return res.status(404).json({ success: false, message: `Reservation #${id} not found.` });
  }
  return res.json({ success: true, reservation });
});

// POST /api/reservations - Create new reservation
router.post('/', async (req, res) => {
  const {
    customerId,
    customerName,
    customerEmail,
    customerPhone,
    date,
    time,
    guests,
    seatingPreference,
    specialRequests,
    tableNumber,
    preOrderedItems
  } = req.body;

  if (!date || !time || !guests) {
    return res.status(400).json({
      success: false,
      message: 'Reservation date, dining time, and number of guests are required.'
    });
  }

  const numGuests = Number(guests);
  if (numGuests < 1 || numGuests > 25) {
    return res.status(400).json({
      success: false,
      message: 'Party size must be between 1 and 25 guests.'
    });
  }

  if (!customerName || !customerPhone) {
    return res.status(400).json({
      success: false,
      message: 'Primary guest name and contact phone number are required.'
    });
  }

  const reservation = await store.addReservation({
    customerId,
    customerName: customerName.trim(),
    customerEmail: customerEmail ? customerEmail.trim() : '',
    customerPhone: customerPhone.trim(),
    date,
    time,
    guests: numGuests,
    seatingPreference: seatingPreference || 'Main Dining (Indoor)',
    specialRequests: specialRequests ? specialRequests.trim() : '',
    tableNumber: tableNumber || 'Unassigned',
    preOrderedItems: Array.isArray(preOrderedItems) ? preOrderedItems : []
  });

  return res.status(201).json({
    success: true,
    message: `Reservation #${reservation.id} confirmed successfully!`,
    reservation
  });
});

// PUT /api/reservations/:id - Update existing reservation
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const updated = await store.updateReservation(id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, message: `Reservation #${id} not found.` });
  }
  return res.json({
    success: true,
    message: `Reservation #${id} updated successfully.`,
    reservation: updated
  });
});

// PATCH /api/reservations/:id/status - Status change (Confirmed, Seated, Completed, Cancelled, No-Show)
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, tableNumber } = req.body;

  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required.' });
  }

  const validStatuses = ['Pending', 'Confirmed', 'Seated', 'Completed', 'Cancelled', 'No-Show'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
    });
  }

  const fields = { status };
  if (tableNumber !== undefined) {
    fields.tableNumber = tableNumber;
  }

  const updated = await store.updateReservation(id, fields);
  if (!updated) {
    return res.status(404).json({ success: false, message: `Reservation #${id} not found.` });
  }

  return res.json({
    success: true,
    message: `Reservation #${id} marked as "${status}".`,
    reservation: updated
  });
});

// DELETE /api/reservations/:id - Cancel or delete reservation
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const { permanent } = req.query;

  if (permanent === 'true') {
    const deleted = await store.deleteReservation(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: `Reservation #${id} not found.` });
    }
    return res.json({
      success: true,
      message: `Reservation #${id} permanently deleted.`
    });
  }

  const cancelled = await store.cancelReservation(id);
  if (!cancelled) {
    return res.status(404).json({ success: false, message: `Reservation #${id} not found.` });
  }
  return res.json({
    success: true,
    message: `Reservation #${id} cancelled successfully.`,
    reservation: cancelled
  });
});

export default router;
