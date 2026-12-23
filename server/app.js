import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import { createInquiryLimiter, createRecommendationLimiter } from './middleware/rateLimit.js';
import { createInquiriesRouter } from './routes/inquiries.js';
import { createRecommendationsRouter } from './routes/recommendations.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Create and configure the Express application without starting the HTTP server.
 * Accepts optional dependencies so tests can inject a mock database or custom limiters.
 */
export function createApp({
  db = null,
  recommendationLimiter = createRecommendationLimiter(),
  inquiryLimiter = createInquiryLimiter(),
} = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/recommendations', recommendationLimiter, createRecommendationsRouter());

  if (db) {
    app.use('/api/inquiries', inquiryLimiter, createInquiriesRouter({ db }));
  } else {
    app.post('/api/inquiries', inquiryLimiter, (_req, res) => {
      res.status(503).json({
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'Database connection is not configured.',
        },
      });
    });
  }

  // Return JSON 404 for any unknown API route instead of falling through to the SPA.
  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'API endpoint not found.',
      },
    });
  });

  const clientDistPath = path.resolve(__dirname, '../client/dist');
  const clientIndexPath = path.join(clientDistPath, 'index.html');

  if (process.env.NODE_ENV !== 'test' && fs.existsSync(clientIndexPath)) {
    app.use(express.static(clientDistPath));
    app.get('*', (_req, res) => {
      res.sendFile(clientIndexPath);
    });
  }

  // Centralized error handler returning structured JSON without stack traces or DB details.
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.too.large') {
      return res.status(413).json({
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: 'Request body exceeds the 20 KB limit.',
        },
      });
    }

    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({
        error: {
          code: 'INVALID_JSON',
          message: 'Malformed JSON request body.',
        },
      });
    }

    if (err.isDatabaseError) {
      return res.status(503).json({
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'Unable to save your inquiry right now. Please try again.',
        },
      });
    }

    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred.',
      },
    });
  });

  return app;
}
