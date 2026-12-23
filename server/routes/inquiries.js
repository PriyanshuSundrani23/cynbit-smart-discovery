import crypto from 'node:crypto';
import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { inquiryRequestSchema } from '@cynbit/shared';
import { inquiries } from '../db/schema.js';
import { generateRecommendation } from '../rules/recommend.js';
import { formatZodFields } from './recommendations.js';

const REFERENCE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const MAX_REFERENCE_RETRIES = 5;

export function generateReferenceId() {
  const bytes = crypto.randomBytes(8);
  let suffix = '';
  for (let i = 0; i < 8; i += 1) {
    suffix += REFERENCE_ALPHABET[bytes[i] & 31];
  }
  return `CPD-${suffix}`;
}

function isReferenceIdCollision(err) {
  return err?.code === '23505' && String(err?.constraint || '').includes('reference_id');
}

export function createInquiriesRouter({ db }) {
  const router = Router();

  router.post('/', async (req, res, next) => {
    const parsed = inquiryRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please check the highlighted fields.',
          fields: formatZodFields(parsed.error),
        },
      });
    }

    const { submissionId, answers, brief, contact } = parsed.data;
    const { recommendation, rulesVersion } = generateRecommendation(answers);
    const consentedAt = new Date();

    try {
      for (let attempt = 0; attempt < MAX_REFERENCE_RETRIES; attempt += 1) {
        const referenceId = generateReferenceId();

        try {
          const inserted = await db
            .insert(inquiries)
            .values({
              referenceId,
              submissionId,
              answers,
              briefTitle: brief.title,
              briefSummary: brief.summary,
              briefNotes: brief.notes || null,
              primaryService: recommendation.primary?.code ?? null,
              secondaryService: recommendation.secondary?.code ?? null,
              rulesVersion,
              contactName: contact.name,
              contactEmail: contact.email,
              company: contact.company || null,
              consentedAt,
            })
            .onConflictDoNothing({ target: inquiries.submissionId })
            .returning({ referenceId: inquiries.referenceId });

          if (inserted.length > 0) {
            return res.status(201).json({ referenceId: inserted[0].referenceId });
          }

          const existing = await db
            .select({ referenceId: inquiries.referenceId })
            .from(inquiries)
            .where(eq(inquiries.submissionId, submissionId))
            .limit(1);

          if (existing.length > 0) {
            return res.status(200).json({ referenceId: existing[0].referenceId });
          }
        } catch (err) {
          if (isReferenceIdCollision(err) && attempt < MAX_REFERENCE_RETRIES - 1) {
            continue;
          }
          throw err;
        }
      }

      return res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Unable to generate a unique reference ID.',
        },
      });
    } catch (err) {
      err.isDatabaseError = true;
      return next(err);
    }
  });

  return router;
}
