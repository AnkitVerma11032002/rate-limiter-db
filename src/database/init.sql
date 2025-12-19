-- Create database 
-- CREATE DATABASE rate_limiter_db;

-- Create table for storing rate limit data
CREATE TABLE IF NOT EXISTS rate_limits (
    id SERIAL PRIMARY KEY,
    identifier VARCHAR(255) NOT NULL,
    limit_type VARCHAR(50) NOT NULL, -- 'user' or 'ip'
    request_count INTEGER DEFAULT 0,
    window_start TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(identifier, limit_type)
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_rate_limits_identifier_type ON rate_limits(identifier, limit_type);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window_start ON rate_limits(window_start);

