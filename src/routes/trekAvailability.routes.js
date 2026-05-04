import express from 'express';
import {
  getAvailability,
  addAvailability,
  updateAvailability,
  deleteAvailability
} from '../controllers/trekAvailability.controller.js';
import authMiddleware, { adminMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router({ mergeParams: true });

router.route('/')
  .get(getAvailability)
  .post(authMiddleware, adminMiddleware, addAvailability);

router.route('/:dateId')
  .put(authMiddleware, adminMiddleware, updateAvailability)
  .delete(authMiddleware, adminMiddleware, deleteAvailability);

export default router;
