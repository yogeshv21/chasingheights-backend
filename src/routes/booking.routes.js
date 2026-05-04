import express from 'express';
import {
  createBooking,
  getMyBookings,
  getBookingById,
  getAllBookings,
  updateBookingStatus,
  cancelBooking
} from '../controllers/booking.controller.js';
import authMiddleware, { adminMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

// All booking routes require authentication
router.use(authMiddleware);

// User & Shared routes
router.post('/', createBooking);
router.get('/my', getMyBookings);
router.get('/:id', getBookingById);
router.patch('/:id/cancel', cancelBooking);

// Admin specific routes
router.get('/admin/all', adminMiddleware, getAllBookings);
router.patch('/:id/status', adminMiddleware, updateBookingStatus);

export default router;
