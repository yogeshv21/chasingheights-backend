import mongoose from 'mongoose';

const trekAvailabilitySchema = new mongoose.Schema({
  trekId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trek',
    required: true,
    index: true
  },

  date: { type: Date, required: true },

  price: { type: Number, required: true },

  seatsAvailable: { type: Number, required: true },

  status: {
    type: String,
    enum: ['available', 'limited', 'full'],
    default: 'available'
  }

}, { timestamps: true });

trekAvailabilitySchema.index({ trekId: 1, date: 1 });

export default mongoose.model('TrekAvailability', trekAvailabilitySchema);