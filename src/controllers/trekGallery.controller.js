import TrekGallery from '../models/trekGallery.model.js';
import { successResponse } from '../utils/response.util.js';

// @desc    Get gallery for a trek
// @route   GET /api/treks/:trekId/gallery
// @access  Public
export const getTrekGallery = async (req, res, next) => {
  try {
    const { trekId } = req.params;
    let gallery = await TrekGallery.findOne({ trekId }).lean();

    if (!gallery) {
      gallery = { trekId, photos: [], videos: [] };
    }

    res.status(200).json(successResponse('Trek gallery retrieved successfully', gallery));
  } catch (error) {
    next(error);
  }
};

// @desc    Update trek gallery (photos and videos)
// @route   PUT /api/treks/:trekId/gallery
// @access  Private (Admin only)
export const updateTrekGallery = async (req, res, next) => {
  try {
    const { trekId } = req.params;
    
    const updateData = { ...req.body };

    // If photos are uploaded via multer, they will be in req.files
    if (req.files && req.files.length > 0) {
      const uploadedPhotos = req.files.map(file => file.path);
      // If photos already exist in body, merge them, otherwise just use uploaded
      if (updateData.photos && Array.isArray(updateData.photos)) {
        updateData.photos = [...updateData.photos, ...uploadedPhotos];
      } else {
        updateData.photos = uploadedPhotos;
      }
    }

    const gallery = await TrekGallery.findOneAndUpdate(
      { trekId },
      { ...updateData, trekId },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json(successResponse('Trek gallery updated successfully', gallery));
  } catch (error) {
    next(error);
  }
};

// @desc    Add a photo to gallery
// @route   POST /api/treks/:trekId/gallery/photos
// @access  Private (Admin only)
export const addPhotoToGallery = async (req, res, next) => {
  try {
    const { trekId } = req.params;
    const { photoUrl } = req.body;

    if (!photoUrl && !req.file) {
      return res.status(400).json({ success: false, message: 'Photo URL or file is required' });
    }

    const url = req.file ? req.file.path : photoUrl;

    const gallery = await TrekGallery.findOneAndUpdate(
      { trekId },
      { $push: { photos: url } },
      { new: true, upsert: true }
    );

    res.status(201).json(successResponse('Photo added to gallery', gallery));
  } catch (error) {
    next(error);
  }
};
