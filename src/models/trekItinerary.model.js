import mongoose from 'mongoose';

const trekItinerarySchema = new mongoose.Schema({
  trekId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trek',
    required: true,
    index: true
  },

  day: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },

  accommodation: String,
  meals: String,
  altitude: String,
  walkingHours: String,
  drivingHours: String,

  isDeleted: { type: Boolean, default: false },
  deletedAt: Date

}, { timestamps: true });

trekItinerarySchema.index({ trekId: 1, day: 1 });

export default mongoose.model('TrekItinerary', trekItinerarySchema);