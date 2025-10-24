const mongoose = require('mongoose');

const insightSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['explanation', 'suggestion', 'sdk', 'test', 'optimization', 'security'],
  },
  content: {
    type: String,
    required: true,
  },
  confidence: {
    type: Number,
    required: true,
    min: 0,
    max: 1,
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AIProvider',
    required: true,
  },
  request: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ApiHistory',
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  metadata: {
    model: String,
    tokens: Number,
    processingTime: Number,
    version: String,
  },
  tags: [{
    type: String,
    trim: true,
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    comment: String,
    helpful: Boolean,
  },
}, {
  timestamps: true,
});

// Indexes
insightSchema.index({ user: 1, createdAt: -1 });
insightSchema.index({ request: 1, type: 1 });
insightSchema.index({ provider: 1, createdAt: -1 });
insightSchema.index({ type: 1, isActive: 1 });

// Virtual for age in days
insightSchema.virtual('ageInDays').get(function() {
  const now = new Date();
  const diffTime = Math.abs(now - this.createdAt);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Method to add feedback
insightSchema.methods.addFeedback = function(rating, comment, helpful) {
  this.feedback = {
    rating,
    comment,
    helpful,
  };
  return this.save();
};

// Method to mark as inactive
insightSchema.methods.deactivate = function() {
  this.isActive = false;
  return this.save();
};

// Static method to get insights by type
insightSchema.statics.getByType = function(type, limit = 10) {
  return this.find({ type, isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('provider', 'name type')
    .populate('request', 'request.name request.method request.url');
};

// Static method to get insights by confidence
insightSchema.statics.getByConfidence = function(minConfidence = 0.7) {
  return this.find({ 
    confidence: { $gte: minConfidence },
    isActive: true 
  })
    .sort({ confidence: -1, createdAt: -1 })
    .populate('provider', 'name type')
    .populate('request', 'request.name request.method request.url');
};

module.exports = mongoose.model('AIInsight', insightSchema);
