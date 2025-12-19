import { Request, Response, NextFunction } from 'express';
import { ResponseUtils } from '../utils/responseUtils';

/**
 * Error Handling Middleware
 * Global error handler for the application
 */
export class ErrorMiddleware {
  /**
   * Global error handler
   */
  public static handle(err: any, req: Request, res: Response, next: NextFunction): void {
    console.error('Error:', err.message);
    
    // Don't send error details in production
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    ResponseUtils.error(
      res,
      500,
      'Something went wrong on the server',
      'Internal Server Error',
      isDevelopment ? { message: err.message, stack: err.stack } : undefined
    );
  }
  
  /**
   * 404 Not Found handler
   */
  public static notFound(req: Request, res: Response): void {
    ResponseUtils.notFound(res, `Endpoint ${req.method} ${req.path}`);
  }
  
  /**
   * Request logging middleware
   */
  public static logRequests(req: Request, res: Response, next: NextFunction): void {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      const rateLimitInfo = (req as any).rateLimitInfo;
      
      console.log(`${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
    });
    
    next();
  }
}
