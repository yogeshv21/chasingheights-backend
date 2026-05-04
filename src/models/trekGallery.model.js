import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema({
  title: String,
  thumbnail: String,
  youtubeId: String,
  duration: String
}, { _id: false });

const trekGallerySchema = new mongoose.Schema({
  trekId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trek',
    required: true,
    index: true
  },

  photos: [String],
  videos: [videoSchema]

}, { timestamps: true });

export default mongoose.model('TrekGallery', trekGallerySchema);