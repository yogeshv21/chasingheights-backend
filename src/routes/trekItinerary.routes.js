import express from 'express';
import {
  getItinerary,
  addItineraryDay,
  updateItineraryDay,
  deleteItineraryDay
} from '../controllers/trekItinerary.controller.js';
import authMiddleware, { adminMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router({ mergeParams: true });

router.route('/')
  .get(getItinerary)
  .post(authMiddleware, adminMiddleware, addItineraryDay);

router.route('/:dayId')
  .put(authMiddleware, adminMiddleware, updateItineraryDay)
  .delete(authMiddleware, adminMiddleware, deleteItineraryDay);

export default router;
