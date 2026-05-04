import Trek from '../models/trek.model.js';
import { successResponse } from '../utils/response.util.js';

// @desc    Get all waypoints for a trek
// @route   GET /api/treks/:trekId/waypoints
// @access  Public
export const getWaypoints = async (req, res, next) => {
  try {
    const { trekId } = req.params;

    const trek = await Trek.findById(trekId)
      .select('routeMap.waypoints')
      .lean();

    if (!trek) {
      return res.status(404).json({
        success: false,
        message: "Trek not found"
      });
    }

    const waypoints = trek.routeMap?.waypoints || [];

    res.status(200).json(
      successResponse("Waypoints retrieved successfully", waypoints)
    );

  } catch (error) {
    next(error);
  }
};

// @desc    Add a waypoint to a trek
// @route   POST /api/treks/:trekId/waypoints
// @access  Private (Admin only)
export const addWaypoint = async (req, res, next) => {
  try {
    const { trekId } = req.params;

    const { name, lat, lng, altitude, order } = req.body;

    // Validation based on schema
    if (lat === undefined || lng === undefined) {
      return res.status(400).json({
        success: false,
        message: "Latitude (lat) and longitude (lng) are required"
      });
    }

    const newWaypoint = {
      name,
      lat,
      lng,
      altitude,
      order
    };

    const trek = await Trek.findByIdAndUpdate(
      trekId,
      {
        $push: {
          'routeMap.waypoints': {
            $each: [newWaypoint],
            $sort: { order: 1 }
          }
        }
      },
      { new: true, runValidators: true }
    ).select('routeMap.waypoints');

    if (!trek) {
      return res.status(404).json({
        success: false,
        message: "Trek not found"
      });
    }

    res.status(201).json(
      successResponse("Waypoint added successfully", trek.routeMap.waypoints)
    );

  } catch (error) {
    next(error);
  }
};

// @desc    Update a specific waypoint
// @route   PUT /api/treks/:trekId/waypoints/:waypointId
// @access  Private (Admin only)
export const updateWaypoint = async (req, res, next) => {
  try {
    const { trekId, waypointId } = req.params;

    const updateFields = {};

    // Match EXACT schema fields
    if (req.body.name !== undefined)
      updateFields['routeMap.waypoints.$.name'] = req.body.name;

    if (req.body.lat !== undefined)
      updateFields['routeMap.waypoints.$.lat'] = req.body.lat;

    if (req.body.lng !== undefined)
      updateFields['routeMap.waypoints.$.lng'] = req.body.lng;

    if (req.body.altitude !== undefined)
      updateFields['routeMap.waypoints.$.altitude'] = req.body.altitude;

    if (req.body.order !== undefined)
      updateFields['routeMap.waypoints.$.order'] = req.body.order;

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided"
      });
    }

    const trek = await Trek.findOneAndUpdate(
      { _id: trekId, 'routeMap.waypoints._id': waypointId },
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('routeMap.waypoints');

    if (!trek) {
      return res.status(404).json({
        success: false,
        message: "Trek or waypoint not found"
      });
    }

    const updated = trek.routeMap.waypoints.find(
      w => w._id.toString() === waypointId
    );

    res.status(200).json(
      successResponse("Waypoint updated successfully", updated)
    );

  } catch (error) {
    next(error);
  }
};

// @desc    Delete a specific waypoint
// @route   DELETE /api/treks/:trekId/waypoints/:waypointId
// @access  Private (Admin only)
export const deleteWaypoint = async (req, res, next) => {
  try {
    const { trekId, waypointId } = req.params;

    const trek = await Trek.findOneAndUpdate(
      { _id: trekId, 'routeMap.waypoints._id': waypointId },
      {
        $pull: { 'routeMap.waypoints': { _id: waypointId } }
      },
      { new: true }
    );

    if (!trek) {
      return res.status(404).json({
        success: false,
        message: "Trek or waypoint not found"
      });
    }

    res.status(200).json(
      successResponse("Waypoint deleted successfully", {})
    );

  } catch (error) {
    next(error);
  }
};
