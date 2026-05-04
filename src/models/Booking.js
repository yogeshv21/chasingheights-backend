import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // References the User model
    required: true
  },
  trek_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trek', // References the Trek model
    required: true
  },
  availability_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  participants: {
    type: Number,
    required: [true, 'Number of participants is required'],
    min: 1
  },
  start_date: {
    type: Date,
    required: true
  },
  price_per_person: {
    type: Number,
    required: true
  },
  total_cost: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['confirmed', 'pending', 'cancelled'],
    default: 'pending'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  expires_at: {
    type: Date
  }
}, {
  timestamps: true 
});

// Index for auto-deletion of expired pending bookings
bookingSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

// Production Optimization Indexes
bookingSchema.index({ user_id: 1, createdAt: -1 });
bookingSchema.index({ trek_id: 1 });
bookingSchema.index({ status: 1 });

export default mongoose.model('Booking', bookingSchema);

