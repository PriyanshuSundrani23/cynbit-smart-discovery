import { rateLimit } from 'express-rate-limit';

const TEN_MINUTES_MS = 10 * 60 * 1000;

function rateLimitHandler(_req, res) {
  res.status(429).json({
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please wait a few minutes and try again.',
    },
  });
}

export function createRecommendationLimiter(overrides = {}) {
  return rateLimit({
    windowMs: TEN_MINUTES_MS,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: rateLimitHandler,
    ...overrides,
  });
}

export function createInquiryLimiter(overrides = {}) {
  return rateLimit({
    windowMs: TEN_MINUTES_MS,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: rateLimitHandler,
    ...overrides,
  });
}
