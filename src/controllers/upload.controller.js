import { successResponse } from '../utils/response.util.js';

// @desc    Upload an image to Cloudinary
// @route   POST /api/upload
// @access  Private
export const uploadImage = (req, res, next) => {
  try {
    // req.file is provided by Multer
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image file' });
    }

    // req.file.path contains the secure Cloudinary URL
    const imageUrl = req.file.path;

    res.status(200).json(successResponse('Image uploaded successfully', { url: imageUrl }));
  } catch (error) {
    next(error);
  }
};
