import { successResponse } from '../utils/response.util.js';

export const getStatus = (req, res, next) => {
  try {
    const data = {
      status: 'API is operational',
      timestamp: new Date()
    };
    return res.status(200).json(successResponse('System status retrieved successfully', data));
  } catch (error) {
    next(error);
  }
};
