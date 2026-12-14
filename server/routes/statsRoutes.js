// server/routes/statsRoutes.js
import express from 'express';
import { store } from '../data/store.js';

const router = express.Router();

// GET /api/stats - Live restaurant operational analytics
router.get('/', async (req, res) => {
  const stats = await store.getStats();
  res.json({
    success: true,
    stats
  });
});

// GET /api/stats/summary - Quick high-level status banner
router.get('/summary', async (req, res) => {
  const stats = await store.getStats();
  res.json({
    success: true,
    summary: {
      todayDate: stats.todayDate,
      totalReservationsToday: stats.todayTotalReservations,
      currentlySeated: stats.currentlySeated,
      occupancyRate: `${stats.occupancyRate}%`,
      waitingParties: stats.activeWaitlist,
      expectedCovers: stats.coversToday,
      estimatedRevenue: `₹${stats.estimatedTodayRevenue}`
    }
  });
});

export default router;
