/**
 * Application Configuration
 * Centralized configuration management
 */

export interface AppConfig {
  server: {
    port: number;
    environment: string;
    trustProxy: boolean;
  };
  rateLimit: {
    userLimit: number;
    ipLimit: number;
    windowMinutes: number;
    cleanupIntervalMs: number;
  };
  cors: {
    allowedOrigins: string[];
    allowedMethods: string[];
    allowedHeaders: string[];
  };
  logging: {
    level: string;
    enableRequestLogging: boolean;
  };
}

/**
 * Load and validate configuration from environment variables
 */
export function loadConfig(): AppConfig {
  return {
    server: {
      port: parseInt(process.env.PORT || '3000'),
      environment: process.env.NODE_ENV || 'development',
      trustProxy: process.env.TRUST_PROXY === 'true' || true
    },
    rateLimit: {
      userLimit: parseInt(process.env.USER_RATE_LIMIT || '5'),
      ipLimit: parseInt(process.env.IP_RATE_LIMIT || '20'),
      windowMinutes: parseInt(process.env.RATE_LIMIT_WINDOW_MINUTES || '1'),
      cleanupIntervalMs: parseInt(process.env.CLEANUP_INTERVAL_MS || '30000')
    },
    cors: {
      allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['*'],
      allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'userId', 'User-Agent']
    },
    logging: {
      level: process.env.LOG_LEVEL || 'info',
      enableRequestLogging: process.env.ENABLE_REQUEST_LOGGING !== 'false'
    }
  };
}

// Export singleton instance
export const config = loadConfig();

