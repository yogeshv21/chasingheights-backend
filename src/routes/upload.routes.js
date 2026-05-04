import express from 'express';
import { uploadImage } from '../controllers/upload.controller.js';
import upload from '../config/cloudinary.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

// The `upload.single('image')` middleware expects the form-data key to be "image"
router.post('/', authMiddleware, upload.single('image'), uploadImage);

export default router;
