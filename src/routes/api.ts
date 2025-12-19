import { Router } from 'express';
import { DataController } from '../controllers/dataController';
import { HealthController } from '../controllers/healthController';
import { RateLimitMiddleware } from '../middleware/rateLimitMiddleware';

/**
 * API Routes
 * Defines all API endpoints and their handlers
 */
const router = Router();

// Health check endpoint (no rate limiting)
router.get('/health', HealthController.getHealth);

// Data endpoint with rate limiting
router.get('/data', RateLimitMiddleware.apply, DataController.getData);

// API info endpoint
router.get('/info', (req, res) => {
  res.json({
    name: 'Rate Limiter API',
    version: '1.0.0',
    description: 'Simple rate limiter service with user and IP-based limits',
    endpoints: {
      'GET /health': 'Health check endpoint',
      'GET /data': 'Data endpoint with rate limiting (requires userId header)',
      'GET /info': 'API information'
    },
    rateLimits: {
      user: '5 requests per minute',
      ip: '20 requests per minute'
    },
    headers: {
      required: ['userId'],
      optional: ['User-Agent']
    }
  });
});

export default router;

