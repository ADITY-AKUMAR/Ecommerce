import express from 'express';
import {
  getNearbyWorkers,
  getAllWorkers,
  getWorkerById,
  getWorkerTypes,
  searchWorkers,
  getWorkerStats
} from '../controllers/workerController.js';
import { requireAuth, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/nearby', getNearbyWorkers);
router.get('/types', getWorkerTypes);
router.get('/search', searchWorkers);
router.get('/:workerId', getWorkerById);

// Admin only routes
router.get('/', requireAuth, requireAdmin, getAllWorkers);
router.get('/admin/stats', requireAuth, requireAdmin, getWorkerStats);

export default router;