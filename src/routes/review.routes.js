import express from 'express';
import {
  getReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview
} from '../controllers/review.controller.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getReviews)
  .post(authMiddleware, createReview);

router.route('/:id')
  .get(getReviewById)
  .put(authMiddleware, updateReview)
  .delete(authMiddleware, deleteReview);

export default router;
