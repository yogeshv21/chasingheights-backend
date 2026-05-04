import express from 'express';
import {
  getWaypoints,
  addWaypoint,
  updateWaypoint,
  deleteWaypoint
} from '../controllers/waypoint.controller.js';
import authMiddleware, { adminMiddleware } from '../middlewares/authMiddleware.js';

// { mergeParams: true } is required to access :trekId from the parent route
const router = express.Router({ mergeParams: true });

router.route('/')
  .get(getWaypoints)
  .post(authMiddleware, adminMiddleware, addWaypoint);

router.route('/:waypointId')
  .put(authMiddleware, adminMiddleware, updateWaypoint)
  .delete(authMiddleware, adminMiddleware, deleteWaypoint);

export default router;
