import cors from 'cors';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const configureCors = () => {
  const allowedOrigins = env.corsOrigins;

  return cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman)
      if (!origin) return callback(null, true);

      // Check if the origin matches allowed origins
      const isAllowed = allowedOrigins.some((allowed) => {
        if (allowed === '*') return true;
        return allowed.toLowerCase() === origin.toLowerCase();
      });

      if (isAllowed) {
        return callback(null, true);
      } else {
        return callback(new AppError(`CORS Error: Origin '${origin}' is not allowed by Access-Control-Allow-Origin.`, 403));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    exposedHeaders: ['Content-Range', 'X-Content-Range'],
    maxAge: 86400 // 24 hours preflight cache
  });
};
