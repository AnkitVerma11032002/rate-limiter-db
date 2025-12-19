import { Request, Response, NextFunction } from 'express';

interface RateLimitRecord {
  count: number;
  windowStart: number;
}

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

// In-memory storage for rate limiting
const userLimits = new Map<string, RateLimitRecord>();
const ipLimits = new Map<string, RateLimitRecord>();

// Helper function to get client IP
function getClientIP(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'] as string;
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.connection.remoteAddress || req.socket.remoteAddress || 'unknown';
}

// Helper function to check and update rate limit
function checkRateLimit(
  identifier: string, 
  limitMap: Map<string, RateLimitRecord>, 
  limit: number
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const windowMs = config.windowMinutes * 60 * 1000;
  
  const record = limitMap.get(identifier);
  
  if (!record || (now - record.windowStart) >= windowMs) {
    // No record or window expired - create new record
    limitMap.set(identifier, {
      count: 1,
      windowStart: now
    });
    // New rate limit window started
    return { allowed: true, remaining: limit - 1 };
  }
  
  // Record exists and is within window
  if (record.count >= limit) {
    // Rate limit exceeded
    return { allowed: false, remaining: 0 };
  }
  
  // Increment count
  record.count += 1;
  limitMap.set(identifier, record);
  
  const remaining = limit - record.count;
  // Request count updated
  
  return { allowed: true, remaining };
}

// Cleanup function to remove expired records
function cleanupExpiredRecords() {
  const now = Date.now();
  const windowMs = config.windowMinutes * 60 * 1000;
  
  for (const [key, record] of userLimits.entries()) {
    if ((now - record.windowStart) >= windowMs) {
      userLimits.delete(key);
    }
  }
  
  for (const [key, record] of ipLimits.entries()) {
    if ((now - record.windowStart) >= windowMs) {
      ipLimits.delete(key);
    }
  }
}

// Run cleanup every 30 seconds
setInterval(cleanupExpiredRecords, 30000);

export async function simpleRateLimitMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.headers.userid as string;
    const clientIP = getClientIP(req);
    
    // Rate limit check initiated
    
    // Check if userId is provided
    if (!userId) {
      res.status(400).json({ 
        error: 'Missing userId header',
        message: 'Please provide userId in request headers'
      });
      return;
    }
    
    // Check user rate limit
    const userCheck = checkRateLimit(userId, userLimits, config.userLimit);
    if (!userCheck.allowed) {
      res.status(429).json({
        error: 'Rate limit exceeded',
        message: `User rate limit exceeded. Maximum ${config.userLimit} requests per minute allowed.`,
        type: 'user_limit'
      });
      return;
    }
    
    // Check IP rate limit
    const ipCheck = checkRateLimit(clientIP, ipLimits, config.ipLimit);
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
