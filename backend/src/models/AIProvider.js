const mongoose = require('mongoose');
const crypto = require('crypto');

const aiProviderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  type: {
    type: String,
    required: true,
    enum: ['openai', 'anthropic', 'google', 'azure', 'custom'],
  },
  apiKey: {
    type: String,
    required: true,
    // Encrypted field - will be encrypted before saving
  },
  baseUrl: {
    type: String,
    default: null,
    trim: true,
  },
  model: {
    type: String,
    default: null,
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  config: {
    maxTokens: {
      type: Number,
      default: 4000,
    },
    temperature: {
      type: Number,
      default: 0.7,
      min: 0,
      max: 2,
    },
    topP: {
      type: Number,
      default: 1,
      min: 0,
      max: 1,
    },
    frequencyPenalty: {
      type: Number,
      default: 0,
      min: -2,
      max: 2,
    },
    presencePenalty: {
      type: Number,
      default: 0,
      min: -2,
      max: 2,
    },
  },
  usage: {
    totalRequests: {
      type: Number,
      default: 0,
    },
    totalTokens: {
      type: Number,
      default: 0,
    },
    lastUsed: {
      type: Date,
      default: null,
    },
  },
  limits: {
    dailyRequests: {
      type: Number,
      default: 1000,
    },
    monthlyTokens: {
      type: Number,
      default: 1000000,
    },
  },
}, {
  timestamps: true,
});

// Indexes
aiProviderSchema.index({ owner: 1, isActive: 1 });
aiProviderSchema.index({ type: 1, isActive: 1 });

// Encryption key (in production, use environment variable)
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32);
const ALGORITHM = 'aes-256-cbc';

// Encrypt function
function encrypt(text) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher(ALGORITHM, ENCRYPTION_KEY);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

// Decrypt function
function decrypt(encryptedText) {
  const textParts = encryptedText.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encrypted = textParts.join(':');
  const decipher = crypto.createDecipher(ALGORITHM, ENCRYPTION_KEY);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

// Encrypt API key before saving
aiProviderSchema.pre('save', function(next) {
  if (this.isModified('apiKey') && this.apiKey) {
    this.apiKey = encrypt(this.apiKey);
  }
  next();
});

// Decrypt API key when retrieving
aiProviderSchema.methods.getDecryptedApiKey = function() {
  return decrypt(this.apiKey);
};

// Method to test the provider
aiProviderSchema.methods.testConnection = async function() {
  try {
    const apiKey = this.getDecryptedApiKey();
    
    // This would be implemented based on the provider type
    // For now, just return a mock response
    return {
      success: true,
      message: 'Connection successful',
      latency: Math.random() * 100,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
    };
  }
};

// Method to update usage
aiProviderSchema.methods.updateUsage = function(tokens) {
  this.usage.totalRequests += 1;
  this.usage.totalTokens += tokens;
  this.usage.lastUsed = new Date();
  return this.save();
};

// Method to check if limits are exceeded
aiProviderSchema.methods.isLimitExceeded = function() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  // This would need to be implemented with proper usage tracking
  return false;
};

module.exports = mongoose.model('AIProvider', aiProviderSchema);
