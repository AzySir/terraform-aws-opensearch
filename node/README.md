# OpenSearch Logging Demo

A Node.js API that demonstrates logging HTTP requests directly to OpenSearch.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

3. **Update your .env file with the correct OpenSearch domain:**
   ```
   OPENSEARCH_DOMAIN=https://search-sandbox-am4uu2b3hzljlqxet6objy222a.eu-west-2.es.amazonaws.com
   NODE_ENV=development
   PORT=3000
   ```

4. **Start the server:**
   ```bash
   npm start
   ```

## API Endpoints

- `GET /` - Home page
- `GET /api/users` - Get users (with optional page query param)
- `POST /api/users` - Create user (requires name in body)
- `GET /api/error` - Test error logging
- `GET /api/slow` - Test slow endpoint logging

## Testing

Try these curl commands to generate logs:

```bash
# Basic request
curl http://localhost:3000/

# Get users with pagination
curl http://localhost:3000/api/users?page=2

# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Test User"}'

# Test error logging
curl http://localhost:3000/api/error

# Test slow endpoint
curl http://localhost:3000/api/slow

# Test 404
curl http://localhost:3000/nonexistent
```

## What Gets Logged

Each request logs:
- HTTP method and URL
- Status code and response time
- User agent and IP
- Query parameters and request body
- Error details (for errors)

All logs are sent to OpenSearch in the `api-logs` index with structured JSON format.

## View Logs

1. Go to your OpenSearch Dashboards
2. Navigate to "Index Management" to see the `api-logs` index
3. Use "Discover" to view and search logs
4. Create visualizations and dashboards based on the log data