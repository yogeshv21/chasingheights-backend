
import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  trek_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trek',
    required: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  comment: {
    type: String,
    required: [true, 'Please add a comment text']
  }
}, {
  timestamps: true
});

// Prevent a user from submitting more than one review per trek
reviewSchema.index({ trek_id: 1, user_id: 1 }, { unique: true });

// Static method to get avg rating and save
reviewSchema.statics.getAverageRating = async function(trekId) {
  const obj = await this.aggregate([
    {
      $match: { trek_id: trekId }
    },
    {
      $group: {
        _id: '$trek_id',
        averageRating: { $avg: '$rating' },
        nReviews: { $sum: 1 }
      }
    }
  ]);

  try {
    if (obj.length > 0) {
      await mongoose.model('Trek').findByIdAndUpdate(trekId, {
        rating: Math.round(obj[0].averageRating * 10) / 10,
        reviews: obj[0].nReviews
      });
    } else {
      await mongoose.model('Trek').findByIdAndUpdate(trekId, {
        rating: 0,
        reviews: 0
      });
    }
  } catch (err) {
    console.error(err);
  }
};

// Call getAverageRating after save
reviewSchema.post('save', async function() {
  await this.constructor.getAverageRating(this.trek_id);
});

// Call getAverageRating after remove (or deleteOne)
reviewSchema.post('deleteOne', { document: true, query: false }, async function() {
  await this.constructor.getAverageRating(this.trek_id);
});

export default mongoose.model('Review', reviewSchema);
