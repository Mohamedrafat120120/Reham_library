import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { env } from './env.js';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Reham Bookstore & Admin API',
      version: '1.0.0',
      description: 'Unified RESTful API powering both the Reham Bookstore Storefront (Port 5173) and the Reham Admin Panel (Port 5174).',
      contact: {
        name: 'Reham Bookstore Support',
        email: 'contact@rehambookstore.com'
      }
    },
    servers: [
      {
        url: `http://localhost:${env.port}/api/v1`,
        description: 'Local Development Server (API v1)'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token in the format: Bearer <token>'
        }
      }
    }
  },
  apis: ['./src/routes/**/*.js', './src/modules/**/*.js']
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);

export const serveSwaggerDocs = (app) => {
  // Mount Swagger UI at /api/v1/docs and /docs
  app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  // Expose JSON specification
  app.get('/api/v1/docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });
};
