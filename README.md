# Rate Limiter Service

This is a simple backend service that includes rate limiting features. It is built using TypeScript, Express.js, and PostgreSQL.

## Features

- **User-based Rate Limiting**: 5 requests per minute per user (identified by `userId` header)
- **IP-based Rate Limiting**: 20 requests per minute per IP address
- **In-Memory Storage**: Fast rate limiting without database dependencies
- **RESTful API**: Clean API endpoints with comprehensive responses
- **Professional Structure**: Organized codebase with separation of concerns
- **Error Handling**: Comprehensive error handling and logging
- **Health Monitoring**: Built-in health check and system monitoring
- **TypeScript**: Full type safety and modern development experience
- **Configurable**: Environment-based configuration management

## Tech Stack

- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Node.js**: Runtime environment

## API Endpoints

### GET /data
This endpoint returns sample data with rate limiting applied.

**Headers Required:**
- `userId`: User identifier (string)

**Rate Limits:**
- User: 5 requests per minute
- IP: 20 requests per minute

**Response Headers:**
- `X-RateLimit-User-Limit`: User rate limit
- `X-RateLimit-User-Remaining`: Remaining user requests
- `X-RateLimit-IP-Limit`: IP rate limit  
- `X-RateLimit-IP-Remaining`: Remaining IP requests
- `X-RateLimit-Window`: Duration of the rate limit window

### GET /health
This is the health check endpoint to verify the service status.

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Copy `env.example` to `.env` and update the values:
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your PostgreSQL credentials:
   ```
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=rate_limiter_db
   DB_USER=your_username
   DB_PASSWORD=your_password
   ```

3. **Create PostgreSQL database:**
   ```sql
   CREATE DATABASE rate_limiter_db;
   ```

4. **Build the project:**
   ```bash
   npm run build
   ```

5. **Start the server:**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

## Usage Examples

### Successful Request
```bash
curl -H "userId: user123" http://localhost:3000/data
```

### Rate Limit Exceeded (User)
After making 5 requests within a minute:
```json
{
  "error": "Rate limit exceeded",
  "message": "User rate limit exceeded. Maximum 5 requests per minute allowed.",
  "type": "user_limit"
}
```

### Rate Limit Exceeded (IP)
After making 20 requests within a minute from the same IP:
```json
{
  "error": "Rate limit exceeded", 
  "message": "IP rate limit exceeded. Maximum 20 requests per minute allowed.",
  "type": "ip_limit"
}
```

### Missing userId Header
```json
{
  "error": "Missing userId header",
  "message": "Please provide userId in request headers"
}
```

## Project Structure

```
src/
├── app.ts                   # Express application setup and configuration
├── index.ts                 # Application entry point
├── config/
│   ├── appConfig.ts         # Application configuration management
│   ├── database.ts          # Database connection (PostgreSQL)
│   └── database-sqlite.ts   # Database connection (SQLite - backup)
├── controllers/
│   ├── dataController.ts    # Data endpoint business logic
│   └── healthController.ts  # Health check endpoint logic
├── middleware/
│   ├── rateLimitMiddleware.ts # Rate limiting middleware (new structure)
│   ├── errorMiddleware.ts   # Error handling and logging middleware
│   ├── rateLimiter.ts       # Legacy rate limiter (PostgreSQL)
│   └── simpleRateLimiter.ts # Legacy rate limiter (in-memory)
├── routes/
│   ├── api.ts               # Main API routes
│   └── data.ts              # Legacy data routes
├── services/
│   └── rateLimitService.ts  # Rate limiting business logic
└── utils/
    ├── ipUtils.ts           # IP address utility functions
    └── responseUtils.ts     # Standardized response helpers
```

## Database Schema

The service uses a single table, `rate_limits`, to track requests:

```sql
CREATE TABLE rate_limits (
    id SERIAL PRIMARY KEY,
    identifier VARCHAR(255) NOT NULL,
    limit_type VARCHAR(50) NOT NULL, -- 'user' or 'ip'
    request_count INTEGER DEFAULT 0,
    window_start TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(identifier, limit_type)
);
```

## Development

- **Build**: `npm run build`
- **Development**: `npm run dev`
- **Watch**: `npm run watch`

## Testing

The project includes a test script to verify rate limiting functionality:

```bash
# Start the server first
npm run dev

# Run the test script in another terminal
node test-rate-limiter.js
```

The test script will:
- ✅ Test missing userId header validation
- ✅ Test user rate limiting (5 requests/minute)
- ✅ Test IP rate limiting (20 requests/minute)
- ✅ Display detailed results with pass/fail status

**Sample test output:**
```
🧪 Testing User Rate Limit (5 requests per minute)...
Request 1: ✅ Success - Data retrieved successfully
Request 2: ✅ Success - Data retrieved successfully
...
Request 6: ❌ Rate Limited - User rate limit exceeded
```

## Error Handling

The service includes thorough error handling for:
- Missing required headers
- Database connection issues
- Rate limit violations
- Invalid requests
- Server errors

## Notes

This implementation serves as a learning project that demonstrates:
- Basic rate limiting concepts
- TypeScript with Express.js
- PostgreSQL integration
- Middleware implementation
- Error handling patterns

For production use, consider adding:
- Authentication and authorization
- A logging framework
- Monitoring and metrics
- Docker containerization
- Environment-specific configurations