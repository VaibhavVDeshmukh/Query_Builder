// Query Builder Platform Backend
// Main entry point for the Express.js API server

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from 'dotenv';
import metadataRoutes from './routes/metadata';
import queryRoutes from './routes/query';
import savedQueriesRoutes from './routes/saved-queries';
import exportRoutes from './routes/export';
import auditRoutes from './routes/audit';
import { generalRateLimit } from './middleware/rateLimiting';
import { ExportService } from './export/export.service';

// Load environment variables
config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
);

// Rate limiting middleware (applied globally)
app.use(generalRateLimit);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// API routes (authentication removed)
app.use('/metadata', metadataRoutes);
app.use('/query', queryRoutes);
app.use('/queries', savedQueriesRoutes);
app.use('/export', exportRoutes);
app.use('/audit', auditRoutes);

// API routes will be added in subsequent tasks
app.get('/api', (req, res) => {
  res.json({
    message: 'Query Builder Platform API',
    version: '1.0.0',
  });
});

// Error handling middleware
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
        timestamp: new Date().toISOString(),
      },
    });
  }
);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found',
      timestamp: new Date().toISOString(),
    },
  });
});

// Start server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, async () => {
    console.log(`🚀 Query Builder Platform API server running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    
    // Initialize export service
    try {
      await ExportService.initialize();
      console.log('📁 Export service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize export service:', error);
    }
  });
}

export default app;
