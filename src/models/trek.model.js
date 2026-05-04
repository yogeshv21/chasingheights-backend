import mongoose from 'mongoose';

const waypointSchema = new mongoose.Schema({
  name: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  altitude: String,
  order: { type: Number, default: 0 }
});

const trekSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },

  location: {
    state: String,
    country: String,
    region: String
  },

  duration: { type: String, required: true },

  difficulty: {
    type: String,
    enum: ['Easy', 'Moderate', 'Hard', 'Extreme'],
    required: true
  },

  basePrice: { type: Number, required: true },

  season: String,
  months: [String],

  description: { type: String, required: true },

  image: { type: String, required: true },

  category: { type: String, required: true },

  rating: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },

  highlights: [String],

  isActive: { type: Boolean, default: true },
  
  routeMap: {
    waypoints: [waypointSchema]
  }

}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for Itinerary
trekSchema.virtual('itinerary', {
  ref: 'TrekItinerary',
  localField: '_id',
  foreignField: 'trekId'
});

// Virtual for Availability
trekSchema.virtual('availability', {
  ref: 'TrekAvailability',
  localField: '_id',
  foreignField: 'trekId'
});

// Virtual for Gallery
trekSchema.virtual('gallery', {
  ref: 'TrekGallery',
  localField: '_id',
  foreignField: 'trekId',
  justOne: true
});

// Virtual for Details (included, notIncluded, extra description)
trekSchema.virtual('details', {
  ref: 'TrekDetails',
  localField: '_id',
  foreignField: 'trekId',
  justOne: true
});

trekSchema.index({ difficulty: 1 });
trekSchema.index({ basePrice: 1 });
trekSchema.index({ rating: -1 });
trekSchema.index({ months: 1 });
trekSchema.index({ category: 1 });

export default mongoose.model('Trek', trekSchema);