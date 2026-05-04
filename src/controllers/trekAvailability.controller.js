import TrekAvailability from '../models/trekAvailability.model.js';
import { successResponse } from '../utils/response.util.js';
import { getStatus } from '../utils/trek.util.js';

// @desc    Get all availability dates for a trek
// @route   GET /api/treks/:trekId/availability
// @access  Public
export const getAvailability = async (req, res, next) => {
  try {
    const { trekId } = req.params;

    const availability = await TrekAvailability.find({ trekId })
      .sort('date')
      .lean();

    res.status(200).json(
      successResponse(
        'Availability retrieved successfully',
        availability
      )
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Add a specific date to a trek
// @route   POST /api/treks/:trekId/availability
// @access  Private (Admin only)
export const addAvailability = async (req, res, next) => {
  try {
    const { trekId } = req.params;
    const { date, price, seatsAvailable } = req.body;

    if (!date || price == null || seatsAvailable == null) {
      return res.status(400).json({
        success: false,
        message: 'date, price and seatsAvailable are required'
      });
    }

    // Check for duplicate date
    const exists = await TrekAvailability.findOne({ trekId, date: new Date(date) });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Date already exists' });
    }

    const newDate = await TrekAvailability.create({
      trekId,
      date,
      price,
      seatsAvailable,
      status: getStatus(seatsAvailable)
    });

    res.status(201).json(
      successResponse('Date added successfully', newDate)
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Update a specific date entry
// @route   PUT /api/treks/:trekId/availability/:dateId
// @access  Private (Admin only)
export const updateAvailability = async (req, res, next) => {
  try {
    const { dateId } = req.params;
    const { seatsAvailable } = req.body;

    if (seatsAvailable !== undefined) {
      req.body.status = getStatus(seatsAvailable);
    }

    const updatedDate = await TrekAvailability.findByIdAndUpdate(
      dateId,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedDate) {
      return res.status(404).json({
        success: false,
        message: 'Date record not found'
      });
    }

    res.status(200).json(
      successResponse('Date updated successfully', updatedDate)
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a specific date entry
// @route   DELETE /api/treks/:trekId/availability/:dateId
// @access  Private (Admin only)
export const deleteAvailability = async (req, res, next) => {
  try {
    const { dateId } = req.params;

    const deletedDate = await TrekAvailability.findByIdAndDelete(dateId);

    if (!deletedDate) {
      return res.status(404).json({
        success: false,
        message: 'Date record not found'
      });
    }

    res.status(200).json(
      successResponse('Date deleted successfully', {})
    );
  } catch (error) {
    next(error);
  }
};


