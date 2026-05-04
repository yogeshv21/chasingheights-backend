import Review from '../models/Review.js';
import Trek from '../models/trek.model.js';
import { successResponse } from '../utils/response.util.js';

// @desc    Get all reviews
// @route   GET /api/reviews
// @access  Public
export const getReviews = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // If they pass ?trek_id=xyz, it will only return reviews for that trek
    const filter = {};
    if (req.query.trek_id) {
      filter.trek_id = req.query.trek_id;
    }

    const total = await Review.countDocuments(filter);

    const reviews = await Review.find(filter)
      .populate('user_id', 'name')
      .populate('trek_id', 'title')
      .sort('-createdAt')
      .skip(startIndex)
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      message: 'Reviews retrieved successfully',
      count: reviews.length,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single review
// @route   GET /api/reviews/:id
// @access  Public
export const getReviewById = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('user_id', 'name')
      .populate('trek_id', 'title');

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    res.status(200).json(successResponse('Review retrieved', review));
  } catch (error) {
    next(error);
  }
};

// @desc    Add a review
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res, next) => {
  try {
    req.body.user_id = req.user.id;

    // Check if the trek actually exists
    const trek = await Trek.findById(req.body.trek_id);
    if (!trek) {
      return res.status(404).json({ success: false, message: 'Trek not found' });
    }

    // Creating the review
    const review = await Review.create(req.body);

    res.status(201).json(successResponse('Review submitted successfully', review));
  } catch (error) {
    next(error);
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
export const updateReview = async (req, res, next) => {
  try {
    let review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    // Make sure review belongs to user or user is admin
    if (review.user_id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to update review' });
    }

    // Just merge new rating and comment
    review.rating = req.body.rating || review.rating;
    review.comment = req.body.comment || review.comment;
    await review.save();

    res.status(200).json(successResponse('Review updated successfully', review));
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    // Make sure review belongs to user or user is admin
    if (review.user_id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to delete review' });
    }

    await review.deleteOne();

    res.status(200).json(successResponse('Review deleted', {}));
  } catch (error) {
    next(error);
  }
};
