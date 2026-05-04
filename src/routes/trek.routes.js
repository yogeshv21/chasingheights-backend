import express from 'express';
import {
  getTreks,
  getTrekById,
  createTrek,
  updateTrek,
  deleteTrek
} from '../controllers/trek.controller.js';
import authMiddleware, { adminMiddleware } from '../middlewares/authMiddleware.js';
import waypointRoutes from './waypoint.routes.js';
import trekItineraryRoutes from './trekItinerary.routes.js';
import trekAvailabilityRoutes from './trekAvailability.routes.js';
import trekDetailsRoutes from './trekDetails.routes.js';
import trekGalleryRoutes from './trekGallery.routes.js';
import upload from '../config/cloudinary.js';

const router = express.Router();

// Mount nested routes
router.use('/:trekId/waypoints', waypointRoutes);
router.use('/:trekId/itinerary', trekItineraryRoutes);
router.use('/:trekId/availability', trekAvailabilityRoutes);
router.use('/:trekId/details', trekDetailsRoutes);
router.use('/:trekId/gallery', trekGalleryRoutes);


// Public routes
router.route('/')
  .get(getTreks);

router.route('/:id')
  .get(getTrekById);

// Protected routes (require user to be logged in)
// In a full app, you would add an adminMiddleware here too
router.use(authMiddleware);
router.use(adminMiddleware);

router.route('/')
  .post(upload.single('image'), createTrek);

router.route('/:id')
  .put(upload.single('image'), updateTrek)
  .delete(deleteTrek);

export default router;

