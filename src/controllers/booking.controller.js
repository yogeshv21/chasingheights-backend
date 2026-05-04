import Booking from '../models/Booking.js';
import Trek from '../models/trek.model.js';
import TrekAvailability from '../models/trekAvailability.model.js';
import { successResponse } from '../utils/response.util.js';
import { getStatus } from '../utils/trek.util.js';
import mongoose from 'mongoose';

/**
 * @desc    Create new booking
 * @route   POST /api/bookings
 * @access  Private
 */
export const createBooking = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { trek_id, dateId, participants, notes } = req.body;

    if (!trek_id || !dateId || !participants) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields (trek_id, dateId, participants)'
      });
    }

    if (participants <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Participants must be greater than 0'
      });
    }

    await session.withTransaction(async () => {
      // ✅ Get availability record
      const availability = await TrekAvailability.findById(dateId).session(session);

      if (!availability) {
        throw new Error('Availability record not found');
      }

      // ✅ Check seats
      if (availability.seatsAvailable < participants) {
        throw new Error('Not enough seats available');
      }

      // ✅ Deduct seats
      availability.seatsAvailable -= participants;
      availability.status = getStatus(availability.seatsAvailable);
      await availability.save({ session });

      // ✅ Calculate pricing
      const price = availability.price;
      const total_cost = price * participants;

      const booking = await Booking.create([{
        user_id: req.user.id,
        trek_id,
        availability_id: dateId,
        participants,
        start_date: availability.date,
        price_per_person: price,
        total_cost,
        notes,
        expires_at: new Date(Date.now() + 10 * 60 * 1000) // 10 min
      }], { session });

      res.status(201).json(
        successResponse('Booking created (pending)', booking[0])
      );
    });

  } catch (error) {
    next(error);
  } finally {
    session.endSession();
  }
};

/**
 * @desc    Get my bookings
 * @route   GET /api/bookings/my
 * @access  Private
 */
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user_id: req.user.id })
      .populate('trek_id', 'title location image')
      .sort('-createdAt')
      .lean();

    res.status(200).json(
      successResponse('Your bookings retrieved successfully', bookings)
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get booking by ID
 * @route   GET /api/bookings/:id
 * @access  Private/Admin
 */
export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('trek_id', 'title location image')
      .populate('user_id', 'name email')
      .lean();

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (
      booking.user_id._id.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    res.status(200).json(
      successResponse('Booking retrieved successfully', booking)
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all bookings (Admin only)
 * @route   GET /api/bookings/admin/all
 * @access  Private/Admin
 */
export const getAllBookings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const total = await Booking.countDocuments();

    const bookings = await Booking.find()
      .populate('trek_id', 'title location')
      .populate('user_id', 'name email')
      .sort('-createdAt')
      .skip(startIndex)
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      message: 'All bookings retrieved successfully',
      count: bookings.length,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update booking status (Admin only)
 * @route   PATCH /api/bookings/:id/status
 * @access  Private/Admin
 */
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const validStatuses = ['confirmed', 'pending', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status`
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    booking.status = status;
    await booking.save();

    res.status(200).json(
      successResponse(`Booking updated to ${status}`, booking)
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel booking (User or Admin)
 * @route   PATCH /api/bookings/:id/cancel
 * @access  Private
 */
export const cancelBooking = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);

      if (!booking) {
        throw new Error('Booking not found');
      }

      if (
        booking.user_id.toString() !== req.user.id &&
        req.user.role !== 'admin'
      ) {
        throw new Error('Not authorized');
      }

      if (booking.status === 'cancelled') {
        throw new Error('Already cancelled');
      }

      // ✅ Restore seats and Update status
      const availability = await TrekAvailability.findById(booking.availability_id).session(session);
      
      if (!availability) {
        throw new Error('Availability record not found');
      }

      availability.seatsAvailable += booking.participants;
      availability.status = getStatus(availability.seatsAvailable);
      await availability.save({ session });

      booking.status = 'cancelled';
      await booking.save({ session });

      res.status(200).json(
        successResponse('Booking cancelled & seats restored', booking)
      );
    });

  } catch (error) {
    next(error);
  } finally {
    session.endSession();
  }
};

