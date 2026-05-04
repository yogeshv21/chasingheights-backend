import express from 'express';
import * as indexController from '../controllers/index.controller.js';
import authRoutes from './auth.routes.js';
import trekRoutes from './trek.routes.js';
import bookingRoutes from './booking.routes.js';
import reviewRoutes from './review.routes.js';
import uploadRoutes from './upload.routes.js';

const router = express.Router();

// GET /api/status - Basic health check
router.get('/status', indexController.getStatus);

// Mount routes
router.use('/auth', authRoutes);
router.use('/treks', trekRoutes);
router.use('/bookings', bookingRoutes);
router.use('/reviews', reviewRoutes);
router.use('/upload', uploadRoutes);

export default router;
