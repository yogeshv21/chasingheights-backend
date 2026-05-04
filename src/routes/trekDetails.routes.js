import express from 'express';
import { getTrekDetails, updateTrekDetails } from '../controllers/trekDetails.controller.js';
import authMiddleware, { adminMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router({ mergeParams: true });

router.route('/')
  .get(getTrekDetails)
  .put(authMiddleware, adminMiddleware, updateTrekDetails);

export default router;
