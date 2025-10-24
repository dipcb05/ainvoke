const express = require('express');
const { body, validationResult } = require('express-validator');
const AIProvider = require('../models/AIProvider');
const AIInsight = require('../models/AIInsight');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/ai/providers
// @desc    Add AI provider
// @access  Private
router.post('/providers', [
  auth,
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name is required'),
  body('type').isIn(['openai', 'anthropic', 'google', 'azure', 'custom']).withMessage('Invalid provider type'),
  body('apiKey').isLength({ min: 1 }).withMessage('API key is required'),
  body('baseUrl').optional().isURL().withMessage('Invalid base URL'),
  body('model').optional().isString().withMessage('Model must be a string'),
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { name, type, apiKey, baseUrl, model, config } = req.body;

    // Check if provider with same name already exists
    const existingProvider = await AIProvider.findOne({
      name,
      owner: req.userId,
    });

    if (existingProvider) {
      return res.status(400).json({
        success: false,
        message: 'Provider with this name already exists',
      });
    }

    // Create new provider
    const provider = new AIProvider({
      name,
      type,
      apiKey,
      baseUrl,
      model,
      config: config || {},
      owner: req.userId,
    });

    await provider.save();

    res.status(201).json({
      success: true,
      message: 'AI provider added successfully',
      provider: {
        id: provider._id,
        name: provider.name,
        type: provider.type,
        isActive: provider.isActive,
        createdAt: provider.createdAt,
      },
    });

  } catch (error) {
    console.error('Add AI provider error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding AI provider',
    });
  }
});

// @route   GET /api/ai/providers
// @desc    Get user's AI providers
// @access  Private
router.get('/providers', auth, async (req, res) => {
  try {
    const providers = await AIProvider.find({ owner: req.userId })
      .select('-apiKey')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: providers,
    });

  } catch (error) {
    console.error('Get AI providers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching AI providers',
    });
  }
});

// @route   GET /api/ai/providers/:id
// @desc    Get specific AI provider
// @access  Private
router.get('/providers/:id', auth, async (req, res) => {
  try {
    const provider = await AIProvider.findOne({
      _id: req.params.id,
      owner: req.userId,
    }).select('-apiKey');

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'AI provider not found',
      });
    }

    res.json({
      success: true,
      data: provider,
    });

  } catch (error) {
    console.error('Get AI provider error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching AI provider',
    });
  }
});

// @route   PUT /api/ai/providers/:id
// @desc    Update AI provider
// @access  Private
router.put('/providers/:id', [
  auth,
  body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Name must be between 1 and 100 characters'),
  body('apiKey').optional().isLength({ min: 1 }).withMessage('API key cannot be empty'),
  body('baseUrl').optional().isURL().withMessage('Invalid base URL'),
  body('model').optional().isString().withMessage('Model must be a string'),
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { name, apiKey, baseUrl, model, config, isActive } = req.body;

    const provider = await AIProvider.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'AI provider not found',
      });
    }

    // Update fields
    if (name) provider.name = name;
    if (apiKey) provider.apiKey = apiKey;
    if (baseUrl !== undefined) provider.baseUrl = baseUrl;
    if (model) provider.model = model;
    if (config) provider.config = { ...provider.config, ...config };
    if (isActive !== undefined) provider.isActive = isActive;

    await provider.save();

    res.json({
      success: true,
      message: 'AI provider updated successfully',
      provider: {
        id: provider._id,
        name: provider.name,
        type: provider.type,
        isActive: provider.isActive,
        updatedAt: provider.updatedAt,
      },
    });

  } catch (error) {
    console.error('Update AI provider error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating AI provider',
    });
  }
});

// @route   DELETE /api/ai/providers/:id
// @desc    Delete AI provider
// @access  Private
router.delete('/providers/:id', auth, async (req, res) => {
  try {
    const provider = await AIProvider.findOneAndDelete({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'AI provider not found',
      });
    }

    res.json({
      success: true,
      message: 'AI provider deleted successfully',
    });

  } catch (error) {
    console.error('Delete AI provider error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting AI provider',
    });
  }
});

// @route   POST /api/ai/providers/:id/test
// @desc    Test AI provider connection
// @access  Private
router.post('/providers/:id/test', auth, async (req, res) => {
  try {
    const provider = await AIProvider.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'AI provider not found',
      });
    }

    // Test the provider connection
    const testResult = await provider.testConnection();

    res.json({
      success: true,
      data: testResult,
    });

  } catch (error) {
    console.error('Test AI provider error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while testing AI provider',
    });
  }
});

// @route   POST /api/ai/generate
// @desc    Generate AI insight
// @access  Private
router.post('/generate', [
  auth,
  body('type').isIn(['explanation', 'suggestion', 'sdk', 'test', 'optimization', 'security']).withMessage('Invalid insight type'),
  body('requestData').isObject().withMessage('Request data is required'),
  body('responseData').isObject().withMessage('Response data is required'),
  body('context').optional().isString().withMessage('Context must be a string'),
  body('language').optional().isString().withMessage('Language must be a string'),
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { type, requestData, responseData, context, language } = req.body;

    // Get active AI provider
    const provider = await AIProvider.findOne({
      owner: req.userId,
      isActive: true,
    });

    if (!provider) {
      return res.status(400).json({
        success: false,
        message: 'No active AI provider found. Please add and activate an AI provider.',
      });
    }

    // Generate insight (this would call the AI service)
    const insight = new AIInsight({
      type,
      content: `AI-generated ${type} for API request`,
      confidence: 0.8,
      provider: provider._id,
      request: req.body.requestId,
      user: req.userId,
      metadata: {
        model: provider.model,
        tokens: 150,
        processingTime: 1000,
        version: '1.0',
      },
    });

    await insight.save();

    res.json({
      success: true,
      message: 'AI insight generated successfully',
      insight: {
        id: insight._id,
        type: insight.type,
        content: insight.content,
        confidence: insight.confidence,
        provider: insight.provider,
        metadata: insight.metadata,
        createdAt: insight.createdAt,
      },
    });

  } catch (error) {
    console.error('Generate AI insight error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating AI insight',
    });
  }
});

// @route   GET /api/ai/insights/:requestId
// @desc    Get insights for a specific request
// @access  Private
router.get('/insights/:requestId', auth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const insights = await AIInsight.find({
      request: req.params.requestId,
      user: req.userId,
    })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('provider', 'name type')
      .lean();

    res.json({
      success: true,
      data: insights,
    });

  } catch (error) {
    console.error('Get insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching insights',
    });
  }
});

// @route   GET /api/ai/insights
// @desc    Get all user insights
// @access  Private
router.get('/insights', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { user: req.userId };
    if (type) filter.type = type;

    const insights = await AIInsight.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('provider', 'name type')
      .lean();

    const total = await AIInsight.countDocuments(filter);

    res.json({
      success: true,
      data: {
        insights,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });

  } catch (error) {
    console.error('Get insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching insights',
    });
  }
});

// @route   POST /api/ai/insights/:id/feedback
// @desc    Add feedback to insight
// @access  Private
router.post('/insights/:id/feedback', [
  auth,
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isString().withMessage('Comment must be a string'),
  body('helpful').optional().isBoolean().withMessage('Helpful must be a boolean'),
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { rating, comment, helpful } = req.body;

    const insight = await AIInsight.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: 'Insight not found',
      });
    }

    await insight.addFeedback(rating, comment, helpful);

    res.json({
      success: true,
      message: 'Feedback added successfully',
    });

  } catch (error) {
    console.error('Add feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding feedback',
    });
  }
});

// @route   DELETE /api/ai/insights/:id
// @desc    Delete insight
// @access  Private
router.delete('/insights/:id', auth, async (req, res) => {
  try {
    const insight = await AIInsight.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: 'Insight not found',
      });
    }

    res.json({
      success: true,
      message: 'Insight deleted successfully',
    });

  } catch (error) {
    console.error('Delete insight error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting insight',
    });
  }
});

module.exports = router;
