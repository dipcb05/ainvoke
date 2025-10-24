const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  method: {
    type: String,
    required: true,
    enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
    uppercase: true,
  },
  url: {
    type: String,
    required: true,
    trim: true,
  },
  headers: {
    type: Map,
    of: String,
    default: new Map(),
  },
  body: {
    type: String,
    default: null,
  },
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
  description: {
    type: String,
    default: '',
  },
  tags: [{
    type: String,
    trim: true,
  }],
}, {
  timestamps: true,
});

const collectionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  description: {
    type: String,
    default: '',
    maxlength: 500,
  },
  requests: [requestSchema],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isPublic: {
    type: Boolean,
    default: false,
  },
  tags: [{
    type: String,
    trim: true,
  }],
  version: {
    type: String,
    default: '1.0.0',
  },
}, {
  timestamps: true,
});

// Indexes
collectionSchema.index({ owner: 1, createdAt: -1 });
collectionSchema.index({ isPublic: 1, createdAt: -1 });
collectionSchema.index({ tags: 1 });

// Virtual for request count
collectionSchema.virtual('requestCount').get(function() {
  return this.requests.length;
});

// Method to add request
collectionSchema.methods.addRequest = function(requestData) {
  this.requests.push(requestData);
  return this.save();
};

// Method to update request
collectionSchema.methods.updateRequest = function(requestId, requestData) {
  const request = this.requests.id(requestId);
  if (request) {
    Object.assign(request, requestData);
    return this.save();
  }
  throw new Error('Request not found');
};

// Method to remove request
collectionSchema.methods.removeRequest = function(requestId) {
  this.requests.pull(requestId);
  return this.save();
};

module.exports = mongoose.model('ApiCollection', collectionSchema);
