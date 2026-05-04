import TrekDetails from '../models/trekDetails.model.js';
import { successResponse } from '../utils/response.util.js';

// @desc    Get details for a trek
// @route   GET /api/treks/:trekId/details
// @access  Public
export const getTrekDetails = async (req, res, next) => {
  try {
    const { trekId } = req.params;
    let details = await TrekDetails.findOne({ trekId }).lean();

    if (!details) {
      // Return empty details structure if not found
      details = { trekId, included: [], notIncluded: [], description: '' };
    }

    res.status(200).json(successResponse('Trek details retrieved successfully', details));
  } catch (error) {
    next(error);
  }
};

// @desc    Update or create trek details
// @route   PUT /api/treks/:trekId/details
// @access  Private (Admin only)
export const updateTrekDetails = async (req, res, next) => {
  try {
    const { trekId } = req.params;
    
    const details = await TrekDetails.findOneAndUpdate(
      { trekId },
      { ...req.body, trekId },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json(successResponse('Trek details updated successfully', details));
  } catch (error) {
    next(error);
  }
};
