import express from 'express';
import { getTrekGallery, updateTrekGallery, addPhotoToGallery } from '../controllers/trekGallery.controller.js';
import authMiddleware, { adminMiddleware } from '../middlewares/authMiddleware.js';
import upload from '../config/cloudinary.js';

const router = express.Router({ mergeParams: true });

router.route('/')
  .get(getTrekGallery)
  .put(authMiddleware, adminMiddleware, upload.array('photos', 10), updateTrekGallery);

router.post('/photos', authMiddleware, adminMiddleware, upload.single('photo'), addPhotoToGallery);

export default router;
