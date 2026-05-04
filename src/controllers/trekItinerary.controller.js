import TrekItinerary from '../models/trekItinerary.model.js';
import { successResponse } from '../utils/response.util.js';

// @desc    Get itinerary for a trek
// @route   GET /api/treks/:trekId/itinerary
// @access  Public
export const getItinerary = async (req, res, next) => {
  try {
    const { trekId } = req.params;
    const {
      page = 1,
      limit = 10,
      search = "",
      minDay,
      maxDay,
      includeDeleted = "false"
    } = req.query;

    const filter = { trekId };

    // Soft delete filter
    if (includeDeleted !== "true") {
      filter.isDeleted = false;
    }

    // Day range filter
    if (minDay !== undefined || maxDay !== undefined) {
      filter.day = {};
      if (minDay !== undefined) filter.day.$gte = Number(minDay);
      if (maxDay !== undefined) filter.day.$lte = Number(maxDay);
    }

    // Search filter
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    const total = await TrekItinerary.countDocuments(filter);
    const startIndex = (page - 1) * limit;

    const itinerary = await TrekItinerary.find(filter)
      .sort('day')
      .skip(startIndex)
      .limit(Number(limit))
      .lean();

    res.status(200).json({
      success: true,
      message: "Itinerary retrieved successfully",
      data: itinerary,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Add a day to the itinerary
// @route   POST /api/treks/:trekId/itinerary
// @access  Private (Admin only)
export const addItineraryDay = async (req, res, next) => {
  try {
    const { trekId } = req.params;
    const {
      day,
      title,
      description,
      accommodation,
      meals,
      altitude,
      walkingHours,
      drivingHours
    } = req.body;

    if (!day || !title || !description) {
      return res.status(400).json({
        success: false,
        message: "Day, title and description are required"
      });
    }

    const itineraryDay = await TrekItinerary.create({
      trekId,
      day,
      title,
      description,
      accommodation,
      meals,
      altitude,
      walkingHours,
      drivingHours
    });

    res.status(201).json(
      successResponse("Itinerary day added successfully", itineraryDay)
    );

  } catch (error) {
    next(error);
  }
};

// @desc    Update an itinerary day
// @route   PUT /api/treks/:trekId/itinerary/:dayId
// @access  Private (Admin only)
export const updateItineraryDay = async (req, res, next) => {
  try {
    const { dayId } = req.params;

    const itineraryDay = await TrekItinerary.findByIdAndUpdate(
      dayId,
      req.body,
      { new: true, runValidators: true }
    );

    if (!itineraryDay) {
      return res.status(404).json({
        success: false,
        message: "Itinerary day not found"
      });
    }

    res.status(200).json(
      successResponse("Itinerary day updated successfully", itineraryDay)
    );

  } catch (error) {
    next(error);
  }
};

// @desc    Delete an itinerary day
// @route   DELETE /api/treks/:trekId/itinerary/:dayId
// @access  Private (Admin only)
export const deleteItineraryDay = async (req, res, next) => {
  try {
    const { dayId } = req.params;
    const { soft = "false" } = req.query;

    if (soft === "true") {
      const itineraryDay = await TrekItinerary.findByIdAndUpdate(
        dayId,
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );

      if (!itineraryDay) {
        return res.status(404).json({ success: false, message: "Itinerary day not found" });
      }

      return res.status(200).json(
        successResponse("Itinerary day soft deleted", itineraryDay)
      );
    }

    const itineraryDay = await TrekItinerary.findByIdAndDelete(dayId);

    if (!itineraryDay) {
      return res.status(404).json({
        success: false,
        message: "Itinerary day not found"
      });
    }

    res.status(200).json(
      successResponse("Itinerary day deleted successfully", {})
    );

  } catch (error) {
    next(error);
  }
};