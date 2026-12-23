import { Router } from 'express';
import { recommendationRequestSchema } from '@cynbit/shared';
import { generateRecommendation } from '../rules/recommend.js';

export function formatZodFields(zodError) {
  const fields = {};
  for (const issue of zodError.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : 'request';
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}

export function createRecommendationsRouter() {
  const router = Router();

  router.post('/', (req, res) => {
    const parsed = recommendationRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please check the highlighted fields.',
          fields: formatZodFields(parsed.error),
        },
      });
    }

    const result = generateRecommendation(parsed.data.answers);
    return res.status(200).json(result);
  });

  return router;
}
