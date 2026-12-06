import express from 'express';
import { getDatabaseStatus } from '../../config/database.js';
import { env } from '../../config/env.js';

const router = express.Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: System Health Check
 *     description: Checks server uptime, environment, and MongoDB connection status.
 *     tags:
 *       - System
 *     responses:
 *       200:
 *         description: Server is healthy and operational.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Reham Bookstore Backend API is operational
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 uptimeSeconds:
 *                   type: number
 *                   example: 12.34
 *                 environment:
 *                   type: string
 *                   example: development
 *                 database:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: connected
 *                     isConnected:
 *                       type: boolean
 *                       example: true
 *                     name:
 *                       type: string
 *                       example: reham_bookstore
 *                     host:
 *                       type: string
 *                       example: localhost
 *       503:
 *         description: Database is disconnected or server is degraded.
 */
router.get('/', (req, res) => {
  const dbStatus = getDatabaseStatus();

  const healthData = {
    status: dbStatus.isConnected ? 'success' : 'degraded',
    message: 'Reham Bookstore Backend API is operational',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: env.nodeEnv,
    database: dbStatus
  };

  const statusCode = dbStatus.isConnected ? 200 : 503;
  return res.status(statusCode).json(healthData);
});

export default router;
