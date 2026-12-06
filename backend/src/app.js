import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { configureCors } from './middlewares/cors.js';
import { apiRateLimiter } from './middlewares/rateLimiter.js';
import { notFoundHandler, globalErrorHandler } from './middlewares/errorHandler.js';
import { serveSwaggerDocs } from './config/swagger.js';
import v1Routes from './routes/v1/index.js';
import { env } from './config/env.js';

const app = express();

// Trust proxy if behind a reverse proxy (e.g. Nginx, Heroku, Render)
app.set('trust proxy', 1);

// 1. Security Headers (Helmet)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false // Disabled for Swagger UI compatibility in dev
  })
);

// 2. HTTP Request Logger (Morgan)
if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

// 3. CORS Configuration (Store & Admin Panel Origins)
app.use(configureCors());

// 4. Request Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 5. Rate Limiting on /api
app.use('/api', apiRateLimiter);

// 6. Swagger API Documentation (mounted at /api/v1/docs and /docs)
serveSwaggerDocs(app);

// 7. API Version 1 Mounting
app.use('/api/v1', v1Routes);

// 8. Convenience Aliases
app.get('/health', (req, res, next) => {
  req.url = '/api/v1/health';
  app.handle(req, res, next);
});

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    name: 'مكتبة ريهام - Reham Bookstore Unified Backend',
    version: '1.0.0',
    documentation: '/api/v1/docs',
    healthCheck: '/api/v1/health',
    apiRoot: '/api/v1'
  });
});

// 9. 404 Undefined Route Handler
app.use(notFoundHandler);

// 10. Centralized Global Error Handler
app.use(globalErrorHandler);

export default app;
