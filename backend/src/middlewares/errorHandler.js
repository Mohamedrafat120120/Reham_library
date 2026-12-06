import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

/**
 * 404 Handler for undefined routes
 */
export const notFoundHandler = (req, res, next) => {
  next(new AppError(`Cannot ${req.method} ${req.originalUrl} - Route not found on this server`, 404));
};

/**
 * Global Centralized Error Handling Middleware
 */
export const globalErrorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let status = err.status || 'error';

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    message = `Invalid value for field: ${err.path}`;
    statusCode = 400;
    status = 'fail';
  }

  // Handle Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists.`;
    statusCode = 409;
    status = 'fail';
  }

  // Handle Mongoose ValidationError
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((el) => el.message);
    message = `Validation Error: ${errors.join('. ')}`;
    statusCode = 400;
    status = 'fail';
  }

  // Handle JSON Web Token Errors
  if (err.name === 'JsonWebTokenError') {
    message = 'Invalid authentication token. Please log in again.';
    statusCode = 401;
    status = 'fail';
  }

  if (err.name === 'TokenExpiredError') {
    message = 'Your authentication token has expired. Please log in again.';
    statusCode = 401;
    status = 'fail';
  }

  // Format response
  const errorResponse = {
    status,
    statusCode,
    message,
    timestamp: new Date().toISOString()
  };

  if (env.nodeEnv === 'development') {
    errorResponse.stack = err.stack;
    errorResponse.error = err;
  }

  res.status(statusCode).json(errorResponse);
};
