// server/routes/tableRoutes.js
import express from 'express';
import { store } from '../data/store.js';

const router = express.Router();

// GET /api/tables - List all tables
router.get('/', async (req, res) => {
  const tables = await store.getTables();
  res.json({
    success: true,
    count: tables.length,
    tables
  });
});

// GET /api/tables/sections - Section breakdown
router.get('/sections', async (req, res) => {
  const sections = await store.getTableSections();
  res.json({
    success: true,
    sections
  });
});

// GET /api/tables/:id - Single table by ID or number
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const table = await store.getTableById(id);
  if (!table) {
    return res.status(404).json({ success: false, message: `Table "${id}" not found.` });
  }
  return res.json({ success: true, table });
});

// POST /api/tables - Add a new table
router.post('/', async (req, res) => {
  const { number, section, capacity, status } = req.body;

  if (!number || !capacity) {
    return res.status(400).json({
      success: false,
      message: 'Table number and seating capacity are required.'
    });
  }

  const existing = await store.getTableById(number);
  if (existing) {
    return res.status(409).json({
      success: false,
      message: `Table with number "${number}" already exists.`
    });
  }

  const newTable = await store.addTable({
    number,
    section: section || 'Main Dining',
    capacity: Number(capacity),
    status: status || 'Available'
  });

  return res.status(201).json({
    success: true,
    message: `Table ${newTable.number} added to floor plan.`,
    table: newTable
  });
});

// PUT /api/tables/:id - Update table
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { number, section, capacity, status, currentReservationId } = req.body;

  const updated = await store.updateTable(id, {
    ...(number && { number }),
    ...(section && { section }),
    ...(capacity && { capacity: Number(capacity) }),
    ...(status && { status }),
    ...(currentReservationId !== undefined && { currentReservationId })
  });

  if (!updated) {
    return res.status(404).json({ success: false, message: `Table "${id}" not found.` });
  }

  return res.json({
    success: true,
    message: `Table ${updated.number} updated successfully.`,
    table: updated
  });
});

// PATCH /api/tables/:id/status - Quick status toggle
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, currentReservationId } = req.body;

  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required.' });
  }

  const updated = await store.updateTable(id, {
    status,
    ...(currentReservationId !== undefined && { currentReservationId })
  });

  if (!updated) {
    return res.status(404).json({ success: false, message: `Table "${id}" not found.` });
  }

  return res.json({
    success: true,
    message: `Table ${updated.number} status changed to "${status}".`,
    table: updated
  });
});

// DELETE /api/tables/:id - Remove table
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const deleted = await store.deleteTable(id);

  if (!deleted) {
    return res.status(404).json({ success: false, message: `Table "${id}" not found.` });
  }

  return res.json({
    success: true,
    message: `Table "${id}" removed from floor plan.`
  });
});

export default router;
