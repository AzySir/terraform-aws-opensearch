import express from 'express';
import { info, error, warn, testConnection } from './opensearch-logger.js';

let app = express();
let PORT = process.env.PORT || 3000;

// Middleware to parse JSON
app.use(express.json());

// Logging middleware for all requests
app.use(async (req, res, next) => {
  let startTime = Date.now();
  
  res.on('finish', async () => {
    let duration = Date.now() - startTime;
    
    await info('HTTP Request', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      query: req.query,
      body: req.body
    });
  });
  
  next();
});

// Test connection on startup
async function startServer() {
  try {
    let connected = await testConnection();
    if (!connected) {
      await error('OpenSearch connection failed on startup');
    }
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      info('Server started', { port: PORT });
    });
  } catch (err) {
    await error('Failed to start server', { error: err.message });
    process.exit(1);
  }
}

// API Routes
app.get('/', async (req, res) => {
  await info('Home page accessed');
  res.json({ message: 'OpenSearch Logging Demo API', timestamp: new Date().toISOString() });
});

app.get('/api/users', async (req, res) => {
  await info('Users endpoint accessed', { page: req.query.page || 1 });
  res.json({ 
    users: [
      { id: 1, name: 'John Doe' },
      { id: 2, name: 'Jane Smith' }
    ],
    page: req.query.page || 1
  });
});

app.post('/api/users', async (req, res) => {
  await info('User creation attempted', { userData: req.body });
  
  if (!req.body.name) {
    await warn('User creation failed - missing name', { body: req.body });
    return res.status(400).json({ error: 'Name is required' });
  }
  
  res.status(201).json({ 
    message: 'User created successfully',
    user: { id: 3, name: req.body.name }
  });
});

app.get('/api/error', async (req, res) => {
  await error('Test error endpoint accessed', { 
    intentional: true,
    userAgent: req.get('User-Agent')
  });
  res.status(500).json({ error: 'This is a test error' });
});

app.get('/api/slow', async (req, res) => {
  await info('Slow endpoint accessed - simulating delay');
  
  // Simulate slow operation
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  await info('Slow endpoint completed');
  res.json({ message: 'Slow operation completed', delay: '2000ms' });
});

// 404 handler
app.use(async (req, res) => {
  await warn('404 Not Found', { 
    method: req.method,
    url: req.url,
    ip: req.ip
  });
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use(async (err, req, res, next) => {
  await error('Server error', { 
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method
  });
  res.status(500).json({ error: 'Internal server error' });
});

startServer();