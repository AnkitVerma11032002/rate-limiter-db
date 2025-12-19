import { Request } from 'express';

// IP utility functions
export class IPUtils {
  // Get client IP from request
  public static getClientIP(req: Request): string {
    // Check x-forwarded-for header (most common proxy header)
    const forwarded = req.headers['x-forwarded-for'] as string;
    if (forwarded) {
      // x-forwarded-for can contain multiple IPs, take the first one
      return forwarded.split(',')[0].trim();
    }
    
    // Check x-real-ip header (nginx proxy)
    const realIP = req.headers['x-real-ip'] as string;
    if (realIP) {
      return realIP.trim();
    }
    
    // Check x-client-ip header
    const clientIP = req.headers['x-client-ip'] as string;
    if (clientIP) {
      return clientIP.trim();
    }
    
    // Fallback to connection remote address
    const remoteAddress = req.connection?.remoteAddress || 
                         req.socket?.remoteAddress || 
                         (req as any).ip;
    
    return remoteAddress || 'unknown';
  }
  
  /**
   * Normalize IP address (convert IPv4-mapped IPv6 to IPv4)
   */
  public static normalizeIP(ip: string): string {
    // Convert IPv4-mapped IPv6 addresses to IPv4
    if (ip.startsWith('::ffff:')) {
      return ip.substring(7);
    }
    
    // Convert localhost IPv6 to IPv4
    if (ip === '::1') {
      return '127.0.0.1';
    }
    
    return ip;
  }
  
  /**
   * Validate if IP address is valid
   */
  public static isValidIP(ip: string): boolean {
    // IPv4 regex
    const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    
    // IPv6 regex (simplified)
    const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
    
    return ipv4Regex.test(ip) || ipv6Regex.test(ip) || ip === 'unknown';
  }
}
