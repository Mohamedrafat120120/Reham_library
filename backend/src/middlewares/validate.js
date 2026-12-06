import { AppError } from '../utils/AppError.js';

/**
 * Generic Validation Middleware Runner
 * Accepts a validator function that takes req.body and returns an error message or null.
 *
 * @param {Function} validatorFn - (body) => string | null
 */
export const validate = (validatorFn) => {
  return (req, res, next) => {
    const error = validatorFn(req.body);
    if (error) {
      return next(new AppError(error, 400));
    }
    next();
  };
};
