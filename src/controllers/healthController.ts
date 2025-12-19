import { Request, Response } from 'express';

// Health check controller
export class HealthController {
  public static async getHealth(req: Request, res: Response): Promise<void> {
    try {
      const uptime = process.uptime();
      const memoryUsage = process.memoryUsage();
      
      const healthData = {
        status: 'OK',
        message: 'Rate limiter service is running',
        timestamp: new Date().toISOString(),
        uptime: {
          seconds: Math.floor(uptime),
          human: `${Math.floor(uptime / 60)}m ${Math.floor(uptime % 60)}s`
        },
        system: {
          nodeVersion: process.version,
          platform: process.platform,
          memory: {
            used: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
            total: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`
          }
        },
        rateLimits: {
          userLimit: '5 requests per minute',
          ipLimit: '20 requests per minute',
          window: '1 minute'
        }
      };
      
      res.status(200).json(healthData);
      
    } catch (error) {
      console.error('Error in health check:', error);
      res.status(500).json({
        status: 'ERROR',
        message: 'Health check failed',
        timestamp: new Date().toISOString()
      });
    }
  }
}
