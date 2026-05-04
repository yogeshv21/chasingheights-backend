import Trek from '../models/trek.model.js';
import { successResponse } from '../utils/response.util.js';

// @desc    Get all treks
// @route   GET /api/treks
// @access  Public
export const getTreks = async (req, res, next) => {
  try {
    let query;
    const reqQuery = { ...req.query };

    // Fields to exclude from direct matching
    const removeFields = ['select', 'sort', 'page', 'limit', 'search'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string for advanced operators (gte, gt, lte, lt, in)
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Initial query object
    let finalQuery = JSON.parse(queryStr);

    // Add search functionality
    if (req.query.search) {
      finalQuery.title = { $regex: req.query.search, $options: 'i' };
    }

    query = Trek.find(finalQuery);

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    } else {
      // Default: exclude heavy fields if not specifically requested for list view
      // In the new structure, itinerary/availability/gallery are virtuals and not returned by default in .find() anyway
      query = query.select('-description');
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const total = await Trek.countDocuments(finalQuery);

    query = query.skip(startIndex).limit(limit).lean({ virtuals: true });

    const treks = await query;
    
    res.status(200).json({
      success: true,
      message: 'Treks retrieved successfully',
      count: treks.length,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: treks
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single trek by ID
// @route   GET /api/treks/:id
// @access  Public
export const getTrekById = async (req, res, next) => {
  try {
    const trek = await Trek.findById(req.params.id)
      .populate('itinerary')
      .populate('availability')
      .populate('gallery')
      .populate('details');

    if (!trek) {
      return res.status(404).json({ success: false, message: 'Trek not found' });
    }

    res.status(200).json(successResponse('Trek retrieved successfully', trek));
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new trek
// @route   POST /api/treks
// @access  Private (Admin only)
export const createTrek = async (req, res, next) => {
  try {
    // ✅ Whitelist allowed fields (security)
    const allowedFields = [
      'title',
      'location',
      'duration',
      'difficulty',
      'basePrice',
      'season',
      'months',
      'description',
      'image',
      'category',
      'highlights',
      'isActive'
    ];

    const data = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        data[key] = req.body[key];
      }
    }

    // ✅ Attach Cloudinary image URL if an image was uploaded
    if (req.file) {
      data.image = req.file.path;
    }

    // ✅ Basic validation
    if (!data.title || !data.basePrice) {
      return res.status(400).json({
        success: false,
        message: 'Title and basePrice are required'
      });
    }

    // ✅ Create trek
    const trek = await Trek.create(data);

    res
      .status(201)
      .json(successResponse('Trek created successfully', trek));

  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors).map(e => e.message)
      });
    }
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate field value'
      });
    }
    next(error);
  }
};

// @desc    Update a trek
// @route   PUT /api/treks/:id
// @access  Private (Admin only)
export const updateTrek = async (req, res, next) => {
  try {
    const { id } = req.params;

    let trek = await Trek.findById(id);

    if (!trek) {
      return res.status(404).json({
        success: false,
        message: 'Trek not found'
      });
    }

    // ✅ Whitelist allowed fields
    const allowedFields = [
      'title',
      'location',
      'duration',
      'difficulty',
      'basePrice',
      'season',
      'months',
      'description',
      'category',
      'highlights',
      'isActive'
    ];

    const data = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        data[key] = req.body[key];
      }
    }

    if (req.file) {
      data.image = req.file.path;
    }

    // ✅ Update trek
    trek = await Trek.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true
    });

    res
      .status(200)
      .json(successResponse('Trek updated successfully', trek));

  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors).map(e => e.message)
      });
    }
    next(error);
  }
};

// @desc    Delete a trek
// @route   DELETE /api/treks/:id
// @access  Private (Admin only)
export const deleteTrek = async (req, res, next) => {
  try {
    const trek = await Trek.findByIdAndDelete(req.params.id);

    if (!trek) {
      return res.status(404).json({ success: false, message: 'Trek not found' });
    }

    // Optional: Cascade delete related documents (itinerary, etc.)
    // For now we just delete the trek

    res.status(200).json(successResponse('Trek deleted successfully', {}));
  } catch (error) {
    next(error);
  }
};

