import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import dotenv from 'dotenv';

dotenv.config();

// Configure cloudinary with environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Set up the Multer Storage Engine to pipe files directly to Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'chasing_heights', // Folder name in your Cloudinary account
    allowed_formats:['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'] ,
    transformation: [{ width: 1000, crop: 'limit' }] // Optional: compress/resize huge images automatically
  }
});

// Initialize Multer with this storage
const upload = multer({ storage });

export default upload;
