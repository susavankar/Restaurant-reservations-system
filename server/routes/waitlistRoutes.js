// server/routes/waitlistRoutes.js
import express from 'express';
import { store } from '../data/store.js';

const router = express.Router();

// GET /api/waitlist - List all waitlist entries
router.get('/', async (req, res) => {
  const waitlist = await store.getWaitlist();
  res.json({
    success: true,
    count: waitlist.length,
    waitlist
  });
});

// GET /api/waitlist/:id - Get single entry
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const entry = await store.getWaitlistById(id);
  if (!entry) {
    return res.status(404).json({ success: false, message: `Waitlist entry #${id} not found.` });
  }
  return res.json({ success: true, entry });
});

// POST /api/waitlist - Add guest to waitlist queue
router.post('/', async (req, res) => {
  const { guestName, phone, partySize, seatingPreference, estimatedWaitMinutes, notes } = req.body;

  if (!guestName || !phone) {
    return res.status(400).json({
      success: false,
      message: 'Guest name and contact phone number are required.'
    });
  }

  const entry = await store.addWaitlist({
    guestName: guestName.trim(),
    phone: phone.trim(),
    partySize: Number(partySize) || 2,
    seatingPreference: seatingPreference || 'Any Available',
    estimatedWaitMinutes: Number(estimatedWaitMinutes) || 15,
    notes: notes ? notes.trim() : ''
  });

  return res.status(201).json({
    success: true,
    message: `${entry.guestName} added to waitlist queue!`,
    entry
  });
});

// PUT /api/waitlist/:id - Update waitlist party
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const updated = await store.updateWaitlist(id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, message: `Waitlist entry #${id} not found.` });
  }
  return res.json({
    success: true,
    message: 'Waitlist party updated successfully.',
    entry: updated
  });
});

// PATCH /api/waitlist/:id/status - Update queue status (Waiting, Notified, Seated, Cancelled)
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required.' });
  }

  const updated = await store.updateWaitlist(id, { status });
  if (!updated) {
    return res.status(404).json({ success: false, message: `Waitlist entry #${id} not found.` });
  }

  return res.json({
    success: true,
    message: `Waitlist party status set to "${status}".`,
    entry: updated
  });
});

// POST /api/waitlist/:id/seat - Seat a waitlist party at a specific table
router.post('/:id/seat', async (req, res) => {
  const { id } = req.params;
  const { tableNumber } = req.body;

  if (!tableNumber) {
    return res.status(400).json({ success: false, message: 'Table number is required for seating.' });
  }

  const seated = await store.seatWaitlistParty(id, tableNumber);
  if (!seated) {
    return res.status(404).json({ success: false, message: `Waitlist entry #${id} not found.` });
  }

  return res.json({
    success: true,
    message: `Party ${seated.guestName} seated at ${tableNumber}.`,
    entry: seated
  });
});

// DELETE /api/waitlist/:id - Remove from waitlist
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const removed = await store.removeWaitlist(id);
  if (!removed) {
    return res.status(404).json({ success: false, message: `Waitlist entry #${id} not found.` });
  }
  return res.json({
    success: true,
    message: `Waitlist entry #${id} removed.`
  });
});

export default router;
