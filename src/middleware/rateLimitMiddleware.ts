import { Request, Response, NextFunction } from 'express';
import { RateLimitService } from '../services/rateLimitService';
import { IPUtils } from '../utils/ipUtils';
import { ResponseUtils } from '../utils/responseUtils';

/**
 * Rate Limiting Middleware
 * Applies rate limits based on user ID and IP address
 */
export class RateLimitMiddleware {
  /**
   * Main rate limiting middleware function
   */
  public static async apply(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.headers.userid as string;
      const clientIP = IPUtils.normalizeIP(IPUtils.getClientIP(req));
      
      // Validate required headers
      if (!userId) {
        ResponseUtils.validationError(
          res, 
          'Please provide userId in request headers', 
          'userId'
        );
        return;
      }
      
      // Check user rate limit
      const userCheck = RateLimitService.checkUserLimit(userId);
      if (!userCheck.allowed) {
        const config = RateLimitService.getConfig();
        ResponseUtils.rateLimitExceeded(
          res,
          `User rate limit exceeded. Maximum ${config.userLimit} requests per minute allowed.`,
          'user_limit',
          userCheck.resetTime
        );
        return;
      }
      
      // Check IP rate limit
      const ipCheck = RateLimitService.checkIPLimit(clientIP);
      if (!ipCheck.allowed) {
        const config = RateLimitService.getConfig();
        ResponseUtils.rateLimitExceeded(
          res,
          `IP rate limit exceeded. Maximum ${config.ipLimit} requests per minute allowed.`,
          'ip_limit',
          ipCheck.resetTime
        );
        return;
      }
      
      // Add rate limit headers to response
      RateLimitMiddleware.setRateLimitHeaders(res, userCheck, ipCheck);
      
      // Add request metadata for logging/debugging
      (req as any).rateLimitInfo = {
        userId,
        clientIP,
        userRemaining: userCheck.remaining,
        ipRemaining: ipCheck.remaining
      };
      
      next();
      
    } catch (error) {
      console.error('Rate limiter error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Something went wrong with rate limiting'
      });
    }
  }
  
  /**
   * Set rate limit headers in response
   */
  private static setRateLimitHeaders(
    res: Response,
    userCheck: { remaining: number; resetTime?: number },
    ipCheck: { remaining: number; resetTime?: number }
  ): void {
    const config = RateLimitService.getConfig();
    
    res.set({
      'X-RateLimit-User-Limit': config.userLimit.toString(),
      'X-RateLimit-User-Remaining': userCheck.remaining.toString(),
      'X-RateLimit-IP-Limit': config.ipLimit.toString(),
      'X-RateLimit-IP-Remaining': ipCheck.remaining.toString(),
      'X-RateLimit-Window': `${config.windowMinutes} minute(s)`
    });
    
    // Add reset time headers if available
    if (userCheck.resetTime) {
      res.set('X-RateLimit-User-Reset', new Date(userCheck.resetTime).toISOString());
    }
    
    if (ipCheck.resetTime) {
      res.set('X-RateLimit-IP-Reset', new Date(ipCheck.resetTime).toISOString());
    }
  }
}
