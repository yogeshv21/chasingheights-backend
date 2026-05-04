import mongoose from 'mongoose';

const trekDetailsSchema = new mongoose.Schema({
  trekId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trek',
    required: true,
    index: true
  },

  description: String,

  included: [String],
  notIncluded: [String]

}, { timestamps: true });

export default mongoose.model('TrekDetails', trekDetailsSchema);