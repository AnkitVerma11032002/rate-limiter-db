import { Request, Response, NextFunction } from 'express';
import pool from '../config/database-sqlite';

interface RateLimitConfig {
  userLimit: number;
  ipLimit: number;
  windowMinutes: number;
}

const config: RateLimitConfig = {
  userLimit: 5,
  ipLimit: 20,
  windowMinutes: 1
};

// Helper function to get client IP
function getClientIP(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'] as string;
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.connection.remoteAddress || req.socket.remoteAddress || 'unknown';
}

// Helper function to check and update rate limit
async function checkRateLimit(identifier: string, limitType: 'user' | 'ip', limit: number): Promise<{ allowed: boolean; remaining: number }> {
  try {
    const now = new Date();
    const windowStart = new Date(now.getTime() - (config.windowMinutes * 60 * 1000));
    
    // Check rate limit for identifier
    
    // Clean up old records first
    await pool.query(
      'DELETE FROM rate_limits WHERE window_start < ?',
      [windowStart.toISOString()]
    );
    
    // Try to get existing record first
    const existingResult = await pool.query(
      'SELECT request_count, window_start FROM rate_limits WHERE identifier = ? AND limit_type = ?',
      [identifier, limitType]
    );
    
    
    let currentCount = 0;
    let recordExists = false;
    
    if (existingResult.rows.length > 0) {
      const row = existingResult.rows[0];
      const recordTime = new Date(row.window_start);
      
      // Check if record is within current window
      if (now.getTime() - recordTime.getTime() < config.windowMinutes * 60 * 1000) {
        currentCount = row.request_count;
        recordExists = true;
      } else {
        // Delete the expired record
        await pool.query(
          'DELETE FROM rate_limits WHERE identifier = ? AND limit_type = ?',
          [identifier, limitType]
        );
      }
    }
    
    // Check if limit exceeded BEFORE incrementing
    if (currentCount >= limit) {
      return { allowed: false, remaining: 0 };
    }
    
    // Increment the count
    if (recordExists) {
      // Update existing record
      await pool.query(
        'UPDATE rate_limits SET request_count = ?, updated_at = CURRENT_TIMESTAMP WHERE identifier = ? AND limit_type = ?',
        [currentCount + 1, identifier, limitType]
      );
      currentCount += 1;
    } else {
      // Insert new record
      await pool.query(
        'INSERT INTO rate_limits (identifier, limit_type, request_count, window_start, updated_at) VALUES (?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
        [identifier, limitType]
      );
      currentCount = 1;
    }
    
    
    return { 
      allowed: true, 
      remaining: limit - currentCount 
    };
    
  } catch (error) {
    console.error('Rate limit check error:', error);
    throw error;
  }
}

export async function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.headers.userid as string;
    const clientIP = getClientIP(req);
    
    // Check if userId is provided
    if (!userId) {
      res.status(400).json({ 
        error: 'Missing userId header',
        message: 'Please provide userId in request headers'
      });
      return;
    }
    
    // Check user rate limit
    const userCheck = await checkRateLimit(userId, 'user', config.userLimit);
    if (!userCheck.allowed) {
      res.status(429).json({
        error: 'Rate limit exceeded',
        message: `User rate limit exceeded. Maximum ${config.userLimit} requests per minute allowed.`,
        type: 'user_limit'
      });
      return;
    }
    
    // Check IP rate limit
    const ipCheck = await checkRateLimit(clientIP, 'ip', config.ipLimit);
    if (!ipCheck.allowed) {
      res.status(429).json({
        error: 'Rate limit exceeded',
        message: `IP rate limit exceeded. Maximum ${config.ipLimit} requests per minute allowed.`,
        type: 'ip_limit'
      });
      return;
    }
    
    // Add rate limit info to response headers
    res.set({
      'X-RateLimit-User-Limit': config.userLimit.toString(),
      'X-RateLimit-User-Remaining': userCheck.remaining.toString(),
      'X-RateLimit-IP-Limit': config.ipLimit.toString(),
      'X-RateLimit-IP-Remaining': ipCheck.remaining.toString(),
      'X-RateLimit-Window': `${config.windowMinutes} minute(s)`
    });
    
    next();
    
  } catch (error) {
    console.error('Rate limiter error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Rate limiter service temporarily unavailable'
    });
  }
}
