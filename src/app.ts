import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/api';
import { RateLimitService } from './services/rateLimitService';
import { ErrorMiddleware } from './middleware/errorMiddleware';

// Load environment variables
dotenv.config();

// Main app class
export class App {
  public app: express.Application;
  private readonly port: number;
  
  constructor() {
    this.app = express();
    this.port = parseInt(process.env.PORT || '3000');
    
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
    this.initializeServices();
  }
  
  private initializeMiddleware(): void {
    // CORS configuration
    this.app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization', 'userId']
    }));
    
    // Body parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    
    // Trust proxy for getting real IP addresses
    this.app.set('trust proxy', true);
    
    // Request logging
    this.app.use(ErrorMiddleware.logRequests);
  }
  
  /**
   * Initialize routes
   */
  private initializeRoutes(): void {
    // API routes
    this.app.use('/', apiRoutes);
    
    // 404 handler
    this.app.use('*', ErrorMiddleware.notFound);
  }
  
  /**
   * Initialize error handling
   */
  private initializeErrorHandling(): void {
    // Global error handler
    this.app.use(ErrorMiddleware.handle);
  }
  
  /**
   * Initialize services
   */
  private initializeServices(): void {
    // Initialize rate limiting service
    RateLimitService.initialize();
  }
  
  /**
   * Start the server
   */
  public async start(): Promise<void> {
    try {
      console.log('Starting server...');
      
      this.app.listen(this.port, () => {
        console.log(`Server running on port ${this.port}`);
        console.log(`Health: http://localhost:${this.port}/health`);
        console.log(`API: http://localhost:${this.port}/data`);
        console.log('Rate limits: 5/min per user, 20/min per IP');
      });
      
    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  }
  
  /**
   * Graceful shutdown
   */
  public async shutdown(): Promise<void> {
    console.log('Shutting down...');
    process.exit(0);
  }
}
