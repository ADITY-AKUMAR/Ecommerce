import User from '../models/userModel.js';

// Get all workers nearby (within 3km)
export const getNearbyWorkers = async (req, res) => {
  try {
    const { latitude, longitude, maxDistance = 3000, workerType, page = 1, limit = 10 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const coordinates = [parseFloat(longitude), parseFloat(latitude)];
    
    // Build query
    let query = {
      userType: 'worker',
      isActive: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: coordinates
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    };

    // Add worker type filter if provided
    if (workerType && workerType !== 'all') {
      query.workerType = workerType;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const workers = await User.find(query)
      .select('-password -resetPasswordToken -resetPasswordExpire')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ rating: -1, totalRatings: -1 });

    // Get total count for pagination
    const totalWorkers = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Workers fetched successfully',
      workers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalWorkers / parseInt(limit)),
        totalWorkers,
        hasNextPage: skip + workers.length < totalWorkers,
        hasPrevPage: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get nearby workers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching nearby workers',
      error: error.message
    });
  }
};

// Get all workers (for admin)
export const getAllWorkers = async (req, res) => {
  try {
    const { workerType, isActive, page = 1, limit = 10, search } = req.query;

    // Build query
    let query = { userType: 'worker' };

    if (workerType && workerType !== 'all') {
      query.workerType = workerType;
    }

    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const workers = await User.find(query)
      .select('-password -resetPasswordToken -resetPasswordExpire')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const totalWorkers = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Workers fetched successfully',
      workers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalWorkers / parseInt(limit)),
        totalWorkers,
        hasNextPage: skip + workers.length < totalWorkers,
        hasPrevPage: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get all workers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching workers',
      error: error.message
    });
  }
};

// Get worker by ID
export const getWorkerById = async (req, res) => {
  try {
    const { workerId } = req.params;

    const worker = await User.findOne({
      _id: workerId,
      userType: 'worker'
    }).select('-password -resetPasswordToken -resetPasswordExpire');

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Worker details fetched successfully',
      worker
    });

  } catch (error) {
    console.error('Get worker by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching worker details',
      error: error.message
    });
  }
};

// Get worker types
export const getWorkerTypes = async (req, res) => {
  try {
    const workerTypes = [
      { value: 'plumber', label: 'Plumber', icon: '🔧' },
      { value: 'electrician', label: 'Electrician', icon: '⚡' },
      { value: 'carpenter', label: 'Carpenter', icon: '🔨' },
      { value: 'painter', label: 'Painter', icon: '🎨' },
      { value: 'mason', label: 'Mason', icon: '🧱' },
      { value: 'cleaner', label: 'Cleaner', icon: '🧹' },
      { value: 'gardener', label: 'Gardener', icon: '🌱' },
      { value: 'mechanic', label: 'Mechanic', icon: '🔧' },
      { value: 'other', label: 'Other', icon: '👷' }
    ];

    res.status(200).json({
      success: true,
      message: 'Worker types fetched successfully',
      workerTypes
    });

  } catch (error) {
    console.error('Get worker types error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching worker types',
      error: error.message
    });
  }
};

// Search workers
export const searchWorkers = async (req, res) => {
  try {
    const { 
      query: searchQuery, 
      latitude, 
      longitude, 
      maxDistance = 3000,
      workerType,
      minRating = 0,
      maxCharge,
      page = 1,
      limit = 10
    } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const coordinates = [parseFloat(longitude), parseFloat(latitude)];

    // Build aggregation pipeline
    let pipeline = [
      {
        $match: {
          userType: 'worker',
          isActive: true,
          location: {
            $near: {
              $geometry: {
                type: 'Point',
                coordinates: coordinates
              },
              $maxDistance: parseInt(maxDistance)
            }
          }
        }
      }
    ];

    // Add search filter
    if (searchQuery) {
      pipeline.push({
        $match: {
          $or: [
            { name: { $regex: searchQuery, $options: 'i' } },
            { workerType: { $regex: searchQuery, $options: 'i' } },
            { address: { $regex: searchQuery, $options: 'i' } }
          ]
        }
      });
    }

    // Add worker type filter
    if (workerType && workerType !== 'all') {
      pipeline.push({
        $match: { workerType }
      });
    }

    // Add rating filter
    if (minRating > 0) {
      pipeline.push({
        $match: { rating: { $gte: parseFloat(minRating) } }
      });
    }

    // Add charge filter
    if (maxCharge) {
      pipeline.push({
        $match: { dailyCharge: { $lte: parseFloat(maxCharge) } }
      });
    }

    // Remove sensitive fields
    pipeline.push({
      $project: {
        password: 0,
        resetPasswordToken: 0,
        resetPasswordExpire: 0
      }
    });

    // Add pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: parseInt(limit) });

    const workers = await User.aggregate(pipeline);

    // Get total count (without pagination)
    const countPipeline = pipeline.slice(0, -2); // Remove skip and limit
    countPipeline.push({ $count: 'total' });
    const countResult = await User.aggregate(countPipeline);
    const totalWorkers = countResult[0]?.total || 0;

    res.status(200).json({
      success: true,
      message: 'Search results fetched successfully',
      workers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalWorkers / parseInt(limit)),
        totalWorkers,
        hasNextPage: skip + workers.length < totalWorkers,
        hasPrevPage: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Search workers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching workers',
      error: error.message
    });
  }
};

// Get worker statistics (for admin dashboard)
export const getWorkerStats = async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $match: { userType: 'worker' }
      },
      {
        $group: {
          _id: null,
          totalWorkers: { $sum: 1 },
          activeWorkers: {
            $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
          },
          verifiedWorkers: {
            $sum: { $cond: [{ $eq: ['$isVerified', true] }, 1, 0] }
          },
          avgRating: { $avg: '$rating' },
          avgDailyCharge: { $avg: '$dailyCharge' }
        }
      }
    ]);

    const workerTypeStats = await User.aggregate([
      {
        $match: { userType: 'worker', isActive: true }
      },
      {
        $group: {
          _id: '$workerType',
          count: { $sum: 1 },
          avgRating: { $avg: '$rating' },
          avgCharge: { $avg: '$dailyCharge' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      message: 'Worker statistics fetched successfully',
      stats: stats[0] || {
        totalWorkers: 0,
        activeWorkers: 0,
        verifiedWorkers: 0,
        avgRating: 0,
        avgDailyCharge: 0
      },
      workerTypeStats
    });

  } catch (error) {
    console.error('Get worker stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching worker statistics',
      error: error.message
    });
  }
};