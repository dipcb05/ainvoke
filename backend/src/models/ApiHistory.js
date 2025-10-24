const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  status: {
    type: Number,
    required: true,
  },
  statusText: {
    type: String,
    required: true,
  },
  headers: {
    type: Map,
    of: String,
    default: new Map(),
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  duration: {
    type: Number,
    required: true, // in milliseconds
  },
  size: {
    type: Number,
    required: true, // in bytes
  },
  contentType: {
    type: String,
    default: null,
  },
});

const historySchema = new mongoose.Schema({
  request: {
    name: {
      type: String,
      required: true,
    },
    method: {
      type: String,
      required: true,
      enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
    },
    url: {
      type: String,
      required: true,
    },
    headers: {
      type: Map,
      of: String,
      default: new Map(),
    },
    body: String,
    params: {
      type: Map,
      of: String,
      default: new Map(),
    },
    auth: {
      type: {
        type: String,
        enum: ['none', 'bearer', 'basic', 'apikey'],
        default: 'none',
      },
      token: String,
      username: String,
      password: String,
      key: String,
      value: String,
    },
  },
  response: responseSchema,
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  collection: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ApiCollection',
    default: null,
  },
  executedAt: {
    type: Date,
    default: Date.now,
  },
  success: {
    type: Boolean,
    required: true,
  },
  error: {
    message: String,
    code: String,
    stack: String,
  },
  tags: [{
    type: String,
    trim: true,
  }],
  notes: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

// Indexes
historySchema.index({ user: 1, executedAt: -1 });
historySchema.index({ collection: 1, executedAt: -1 });
historySchema.index({ 'request.method': 1, executedAt: -1 });
historySchema.index({ 'request.url': 1, executedAt: -1 });
historySchema.index({ success: 1, executedAt: -1 });

// Virtual for duration in seconds
historySchema.virtual('durationSeconds').get(function() {
  return (this.response.duration / 1000).toFixed(2);
});

// Virtual for size in KB
historySchema.virtual('sizeKB').get(function() {
  return (this.response.size / 1024).toFixed(2);
});

// Method to mark as successful
historySchema.methods.markSuccess = function(responseData) {
  this.success = true;
  this.response = responseData;
  return this.save();
};

// Method to mark as failed
historySchema.methods.markFailed = function(errorData) {
  this.success = false;
  this.error = errorData;
  return this.save();
};

module.exports = mongoose.model('ApiHistory', historySchema);
