const express = require('express');
const { body, validationResult } = require('express-validator');
const axios = require('axios');
const ApiHistory = require('../models/ApiHistory');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/api/execute
// @desc    Execute an API request
// @access  Private
router.post('/execute', [
  auth,
  body('method').isIn(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']).withMessage('Invalid HTTP method'),
  body('url').isURL().withMessage('Invalid URL'),
  body('headers').optional().isObject().withMessage('Headers must be an object'),
  body('body').optional().isString().withMessage('Body must be a string'),
  body('params').optional().isObject().withMessage('Params must be an object'),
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

    const { method, url, headers = {}, body, params = {} } = req.body;
    const startTime = Date.now();

    // Create history record
    const historyRecord = new ApiHistory({
      request: {
        name: `${method} ${url}`,
        method,
        url,
        headers,
        body,
        params,
        auth: req.body.auth,
      },
      user: req.userId,
      success: false,
    });

    try {
      // Build request config
      const requestConfig = {
        method: method.toLowerCase(),
        url,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        timeout: 30000, // 30 seconds
      };

      // Add body for non-GET requests
      if (body && method !== 'GET') {
        requestConfig.data = body;
      }

      // Add query parameters
      if (Object.keys(params).length > 0) {
        requestConfig.params = params;
      }

      // Add authentication
      if (req.body.auth) {
        const { type, token, username, password, key, value } = req.body.auth;
        
        if (type === 'bearer' && token) {
          requestConfig.headers.Authorization = `Bearer ${token}`;
        } else if (type === 'basic' && username && password) {
          const credentials = Buffer.from(`${username}:${password}`).toString('base64');
          requestConfig.headers.Authorization = `Basic ${credentials}`;
        } else if (type === 'apikey' && key && value) {
          requestConfig.headers[key] = value;
        }
      }

      // Execute request
      const response = await axios(requestConfig);
      const endTime = Date.now();
      const duration = endTime - startTime;

      // Calculate response size
      const responseSize = JSON.stringify(response.data).length;

      // Update history record with success
      historyRecord.response = {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data,
        duration,
        size: responseSize,
        contentType: response.headers['content-type'],
      };
      historyRecord.success = true;
      await historyRecord.save();

      res.json({
        success: true,
        data: {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
          data: response.data,
          duration,
          size: responseSize,
        },
        historyId: historyRecord._id,
      });

    } catch (error) {
      const endTime = Date.now();
      const duration = endTime - startTime;

      // Update history record with error
      historyRecord.error = {
        message: error.message,
        code: error.code,
        stack: error.stack,
      };
      historyRecord.success = false;
      await historyRecord.save();

      // Handle different error types
      if (error.response) {
        // Server responded with error status
        res.status(error.response.status).json({
          success: false,
          error: {
            message: error.response.statusText,
            status: error.response.status,
            data: error.response.data,
            duration,
          },
          historyId: historyRecord._id,
        });
      } else if (error.request) {
        // Request was made but no response received
        res.status(408).json({
          success: false,
          error: {
            message: 'Request timeout or network error',
            code: 'TIMEOUT',
            duration,
          },
          historyId: historyRecord._id,
        });
      } else {
        // Something else happened
        res.status(500).json({
          success: false,
          error: {
            message: error.message,
            code: 'UNKNOWN_ERROR',
            duration,
          },
          historyId: historyRecord._id,
        });
      }
    }

  } catch (error) {
    console.error('API execution error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during API execution',
    });
  }
});

// @route   GET /api/api/history
// @desc    Get API request history
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, method, status, success } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { user: req.userId };
    if (method) filter['request.method'] = method.toUpperCase();
    if (status) filter['response.status'] = parseInt(status);
    if (success !== undefined) filter.success = success === 'true';

    const history = await ApiHistory.find(filter)
      .sort({ executedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-request.body -response.data')
      .populate('collection', 'name')
      .lean();

    const total = await ApiHistory.countDocuments(filter);

    res.json({
      success: true,
      data: {
        history,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });

  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching history',
    });
  }
});

// @route   GET /api/api/history/:id
// @desc    Get specific API request history
// @access  Private
router.get('/history/:id', auth, async (req, res) => {
  try {
    const history = await ApiHistory.findOne({
      _id: req.params.id,
      user: req.userId,
    }).populate('collection', 'name');

    if (!history) {
      return res.status(404).json({
        success: false,
        message: 'History record not found',
      });
    }

    res.json({
      success: true,
      data: history,
    });

  } catch (error) {
    console.error('Get history item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching history item',
    });
  }
});

// @route   DELETE /api/api/history/:id
// @desc    Delete API request history
// @access  Private
router.delete('/history/:id', auth, async (req, res) => {
  try {
    const history = await ApiHistory.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!history) {
      return res.status(404).json({
        success: false,
        message: 'History record not found',
      });
    }

    res.json({
      success: true,
      message: 'History record deleted successfully',
    });

  } catch (error) {
    console.error('Delete history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting history',
    });
  }
});

// @route   DELETE /api/api/history
// @desc    Clear all API request history
// @access  Private
router.delete('/history', auth, async (req, res) => {
  try {
    await ApiHistory.deleteMany({ user: req.userId });

    res.json({
      success: true,
      message: 'All history records deleted successfully',
    });

  } catch (error) {
    console.error('Clear history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while clearing history',
    });
  }
});

// @route   GET /api/api/stats
// @desc    Get API usage statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (period) {
      case '1d':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    // Get statistics
    const totalRequests = await ApiHistory.countDocuments({
      user: req.userId,
      executedAt: { $gte: startDate },
    });

    const successfulRequests = await ApiHistory.countDocuments({
      user: req.userId,
      success: true,
      executedAt: { $gte: startDate },
    });

    const failedRequests = totalRequests - successfulRequests;

    // Get method distribution
    const methodStats = await ApiHistory.aggregate([
      {
        $match: {
          user: req.userId,
          executedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: '$request.method',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    // Get status code distribution
    const statusStats = await ApiHistory.aggregate([
      {
        $match: {
          user: req.userId,
          success: true,
          executedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: '$response.status',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    // Get average response time
    const avgResponseTime = await ApiHistory.aggregate([
      {
        $match: {
          user: req.userId,
          success: true,
          executedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: null,
          avgDuration: { $avg: '$response.duration' },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        period,
        totalRequests,
        successfulRequests,
        failedRequests,
        successRate: totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 0,
        avgResponseTime: avgResponseTime[0]?.avgDuration || 0,
        methodDistribution: methodStats,
        statusDistribution: statusStats,
      },
    });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics',
    });
  }
});

module.exports = router;
