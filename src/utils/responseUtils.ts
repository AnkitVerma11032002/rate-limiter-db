import { Response } from 'express';

// Response helper functions
export class ResponseUtils {
  public static success(res: Response, data: any, message: string = 'Success'): void {
    res.status(200).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  }
  
  /**
   * Send error response
   */
  public static error(
    res: Response, 
    statusCode: number, 
    message: string, 
    error?: string,
    details?: any
  ): void {
    res.status(statusCode).json({
      success: false,
      error: error || 'Error',
      message,
      ...(details && { details }),
      timestamp: new Date().toISOString()
    });
  }
  
  /**
   * Send rate limit exceeded response
   */
  public static rateLimitExceeded(
    res: Response,
    message: string,
    type: 'user_limit' | 'ip_limit',
    resetTime?: number
  ): void {
    const response: any = {
      success: false,
      error: 'Rate limit exceeded',
      message,
      type,
      timestamp: new Date().toISOString()
    };
    
    if (resetTime) {
      response.resetTime = new Date(resetTime).toISOString();
      response.retryAfter = Math.ceil((resetTime - Date.now()) / 1000);
    }
    
    res.status(429).json(response);
  }
  
  /**
   * Send validation error response
   */
  public static validationError(res: Response, message: string, field?: string): void {
    res.status(400).json({
      success: false,
      error: 'Validation Error',
      message,
      ...(field && { field }),
      timestamp: new Date().toISOString()
    });
  }
  
  /**
   * Send not found response
   */
  public static notFound(res: Response, resource: string = 'Resource'): void {
    res.status(404).json({
      success: false,
      error: 'Not Found',
      message: `${resource} not found`,
      timestamp: new Date().toISOString()
    });
  }
}
