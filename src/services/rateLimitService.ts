// Rate limiting service

interface RateLimitRecord {
  count: number;
  windowStart: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime?: number;
}

export class RateLimitService {
  private static userLimits = new Map<string, RateLimitRecord>();
  private static ipLimits = new Map<string, RateLimitRecord>();
  
  private static readonly USER_LIMIT = 5; // 5 requests per minute per user
  private static readonly IP_LIMIT = 20; // 20 requests per minute per IP
  private static readonly WINDOW_MINUTES = 1; // 1 minute window
  
  public static initialize(): void {
    // Clean up old records every 30 seconds
    setInterval(() => {
      this.cleanupExpiredRecords();
    }, 30000);
    
    console.log('Rate limiter initialized');
  }
  
  public static checkUserLimit(userId: string): RateLimitResult {
    return this.checkRateLimit(userId, this.userLimits, this.USER_LIMIT);
  }
  
  public static checkIPLimit(ip: string): RateLimitResult {
    return this.checkRateLimit(ip, this.ipLimits, this.IP_LIMIT);
  }
  
  /**
   * Get rate limit configuration
   */
  public static getConfig() {
    return {
      userLimit: this.USER_LIMIT,
      ipLimit: this.IP_LIMIT,
      windowMinutes: this.WINDOW_MINUTES
    };
  }
  
  /**
   * Get current statistics
   */
  public static getStats() {
    return {
      activeUsers: this.userLimits.size,
      activeIPs: this.ipLimits.size,
      totalRecords: this.userLimits.size + this.ipLimits.size
    };
  }
  
  /**
   * Core rate limiting logic
   */
  private static checkRateLimit(
    identifier: string,
    limitMap: Map<string, RateLimitRecord>,
    limit: number
  ): RateLimitResult {
    const now = Date.now();
    const windowMs = this.WINDOW_MINUTES * 60 * 1000;
    
    const record = limitMap.get(identifier);
    
    if (!record || (now - record.windowStart) >= windowMs) {
      // No record or window expired - create new record
      const newRecord = {
        count: 1,
        windowStart: now
      };
      limitMap.set(identifier, newRecord);
      
      return {
        allowed: true,
        remaining: limit - 1,
        resetTime: now + windowMs
      };
    }
    
    // Record exists and is within window
    if (record.count >= limit) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: record.windowStart + windowMs
      };
    }
    
    // Increment count
    record.count += 1;
    limitMap.set(identifier, record);
    
    return {
      allowed: true,
      remaining: limit - record.count,
      resetTime: record.windowStart + windowMs
    };
  }
  
  /**
   * Clean up expired records
   */
  private static cleanupExpiredRecords(): void {
    const now = Date.now();
    const windowMs = this.WINDOW_MINUTES * 60 * 1000;
    
    // Clean user limits
    for (const [key, record] of this.userLimits.entries()) {
      if ((now - record.windowStart) >= windowMs) {
        this.userLimits.delete(key);
      }
    }
    
    // Clean IP limits
    for (const [key, record] of this.ipLimits.entries()) {
      if ((now - record.windowStart) >= windowMs) {
        this.ipLimits.delete(key);
      }
    }
  }
}
