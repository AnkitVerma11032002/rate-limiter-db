import { Router, Request, Response } from 'express';
import { simpleRateLimitMiddleware } from '../middleware/simpleRateLimiter';

const router = Router();

// GET /data endpoint with rate limiting
router.get('/data', simpleRateLimitMiddleware, (req: Request, res: Response) => {
  try {
    const userId = req.headers.userid as string;
    
    // Simple response with some mock data
    const responseData = {
      message: 'Data retrieved successfully',
      timestamp: new Date().toISOString(),
      userId: userId,
      data: {
        id: Math.floor(Math.random() * 1000),
        value: 'Sample data value',
        description: 'This is sample data from the rate-limited API'
      }
    };
    
    res.status(200).json(responseData);
    
  } catch (error) {
    console.error('Error in /data endpoint:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve data'
    });
  }
});

export default router;
