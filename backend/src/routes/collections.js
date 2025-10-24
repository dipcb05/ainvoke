const express = require('express');
const { body, validationResult } = require('express-validator');
const ApiCollection = require('../models/ApiCollection');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/collections
// @desc    Create a new API collection
// @access  Private
router.post('/', [
  auth,
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name is required'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description must be less than 500 characters'),
  body('isPublic').optional().isBoolean().withMessage('isPublic must be a boolean'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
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

    const { name, description, isPublic = false, tags = [] } = req.body;

    // Check if collection with same name already exists
    const existingCollection = await ApiCollection.findOne({
      name,
      owner: req.userId,
    });

    if (existingCollection) {
      return res.status(400).json({
        success: false,
        message: 'Collection with this name already exists',
      });
    }

    // Create new collection
    const collection = new ApiCollection({
      name,
      description,
      isPublic,
      tags,
      owner: req.userId,
    });

    await collection.save();

    res.status(201).json({
      success: true,
      message: 'Collection created successfully',
      collection: {
        id: collection._id,
        name: collection.name,
        description: collection.description,
        isPublic: collection.isPublic,
        tags: collection.tags,
        requestCount: collection.requestCount,
        createdAt: collection.createdAt,
      },
    });

  } catch (error) {
    console.error('Create collection error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating collection',
    });
  }
});

// @route   GET /api/collections
// @desc    Get user's API collections
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, tags } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { owner: req.userId };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (tags) {
      filter.tags = { $in: tags.split(',') };
    }

    const collections = await ApiCollection.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-requests')
      .lean();

    const total = await ApiCollection.countDocuments(filter);

    res.json({
      success: true,
      data: {
        collections,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });

  } catch (error) {
    console.error('Get collections error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching collections',
    });
  }
});

// @route   GET /api/collections/:id
// @desc    Get specific API collection
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const collection = await ApiCollection.findOne({
      _id: req.params.id,
      owner: req.userId,
    }).populate('owner', 'name email');

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found',
      });
    }

    res.json({
      success: true,
      data: collection,
    });

  } catch (error) {
    console.error('Get collection error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching collection',
    });
  }
});

// @route   PUT /api/collections/:id
// @desc    Update API collection
// @access  Private
router.put('/:id', [
  auth,
  body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Name must be between 1 and 100 characters'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description must be less than 500 characters'),
  body('isPublic').optional().isBoolean().withMessage('isPublic must be a boolean'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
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

    const { name, description, isPublic, tags } = req.body;

    const collection = await ApiCollection.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found',
      });
    }

    // Check if name is being changed and if it conflicts
    if (name && name !== collection.name) {
      const existingCollection = await ApiCollection.findOne({
        name,
        owner: req.userId,
        _id: { $ne: req.params.id },
      });

      if (existingCollection) {
        return res.status(400).json({
          success: false,
          message: 'Collection with this name already exists',
        });
      }
    }

    // Update fields
    if (name) collection.name = name;
    if (description !== undefined) collection.description = description;
    if (isPublic !== undefined) collection.isPublic = isPublic;
    if (tags) collection.tags = tags;

    await collection.save();

    res.json({
      success: true,
      message: 'Collection updated successfully',
      collection: {
        id: collection._id,
        name: collection.name,
        description: collection.description,
        isPublic: collection.isPublic,
        tags: collection.tags,
        updatedAt: collection.updatedAt,
      },
    });

  } catch (error) {
    console.error('Update collection error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating collection',
    });
  }
});

// @route   DELETE /api/collections/:id
// @desc    Delete API collection
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const collection = await ApiCollection.findOneAndDelete({
    _id: req.params.id,
    owner: req.userId,
  });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found',
      });
    }

    res.json({
      success: true,
      message: 'Collection deleted successfully',
    });

  } catch (error) {
    console.error('Delete collection error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting collection',
    });
  }
});

// @route   POST /api/collections/:id/requests
// @desc    Add request to collection
// @access  Private
router.post('/:id/requests', [
  auth,
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name is required'),
  body('method').isIn(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']).withMessage('Invalid HTTP method'),
  body('url').isURL().withMessage('Invalid URL'),
  body('headers').optional().isObject().withMessage('Headers must be an object'),
  body('body').optional().isString().withMessage('Body must be a string'),
  body('params').optional().isObject().withMessage('Params must be an object'),
  body('auth').optional().isObject().withMessage('Auth must be an object'),
  body('description').optional().isString().withMessage('Description must be a string'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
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

    const collection = await ApiCollection.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found',
      });
    }

    const requestData = {
      name: req.body.name,
      method: req.body.method,
      url: req.body.url,
      headers: req.body.headers || {},
      body: req.body.body,
      params: req.body.params || {},
      auth: req.body.auth,
      description: req.body.description || '',
      tags: req.body.tags || [],
    };

    await collection.addRequest(requestData);

    res.json({
      success: true,
      message: 'Request added to collection successfully',
      requestCount: collection.requestCount,
    });

  } catch (error) {
    console.error('Add request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding request',
    });
  }
});

// @route   PUT /api/collections/:id/requests/:requestId
// @desc    Update request in collection
// @access  Private
router.put('/:id/requests/:requestId', [
  auth,
  body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Name must be between 1 and 100 characters'),
  body('method').optional().isIn(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']).withMessage('Invalid HTTP method'),
  body('url').optional().isURL().withMessage('Invalid URL'),
  body('headers').optional().isObject().withMessage('Headers must be an object'),
  body('body').optional().isString().withMessage('Body must be a string'),
  body('params').optional().isObject().withMessage('Params must be an object'),
  body('auth').optional().isObject().withMessage('Auth must be an object'),
  body('description').optional().isString().withMessage('Description must be a string'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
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

    const collection = await ApiCollection.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found',
      });
    }

    const requestData = {};
    const allowedFields = ['name', 'method', 'url', 'headers', 'body', 'params', 'auth', 'description', 'tags'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        requestData[field] = req.body[field];
      }
    });

    await collection.updateRequest(req.params.requestId, requestData);

    res.json({
      success: true,
      message: 'Request updated successfully',
    });

  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating request',
    });
  }
});

// @route   DELETE /api/collections/:id/requests/:requestId
// @desc    Remove request from collection
// @access  Private
router.delete('/:id/requests/:requestId', auth, async (req, res) => {
  try {
    const collection = await ApiCollection.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found',
      });
    }

    await collection.removeRequest(req.params.requestId);

    res.json({
      success: true,
      message: 'Request removed from collection successfully',
      requestCount: collection.requestCount,
    });

  } catch (error) {
    console.error('Remove request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while removing request',
    });
  }
});

// @route   GET /api/collections/public
// @desc    Get public collections
// @access  Public
router.get('/public', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, tags } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { isPublic: true };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (tags) {
      filter.tags = { $in: tags.split(',') };
    }

    const collections = await ApiCollection.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-requests')
      .populate('owner', 'name')
      .lean();

    const total = await ApiCollection.countDocuments(filter);

    res.json({
      success: true,
      data: {
        collections,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });

  } catch (error) {
    console.error('Get public collections error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching public collections',
    });
  }
});

module.exports = router;
