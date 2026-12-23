import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { createInquiryLimiter, createRecommendationLimiter } from '../server/middleware/rateLimit.js';

function createMockDb() {
  const rowsBySubmissionId = new Map();
  const rowsByReferenceId = new Map();

  return {
    rows: rowsBySubmissionId,
    insert() {
      return {
        values(row) {
          return {
            onConflictDoNothing() {
              return {
                async returning() {
                  if (rowsBySubmissionId.has(row.submissionId)) {
                    return [];
                  }
                  if (rowsByReferenceId.has(row.referenceId)) {
                    const err = new Error('duplicate key value violates unique constraint');
                    err.code = '23505';
                    err.constraint = 'inquiries_reference_id_unique';
                    throw err;
                  }
                  rowsBySubmissionId.set(row.submissionId, row);
                  rowsByReferenceId.set(row.referenceId, row);
                  return [{ referenceId: row.referenceId }];
                },
              };
            },
          };
        },
      };
    },
    select() {
      return {
        from() {
          return {
            where(expr) {
              return {
                async limit() {
                  const paramChunk = expr?.queryChunks?.find(
                    (chunk) => chunk && typeof chunk === 'object' && typeof chunk.value === 'string',
                  );
                  const submissionId = paramChunk?.value;
                  const found = submissionId ? rowsBySubmissionId.get(submissionId) : undefined;
                  return found ? [{ referenceId: found.referenceId }] : [];
                },
              };
            },
          };
        },
      };
    },
  };
}

function makeValidAnswers(overrides = {}) {
  return {
    problems: ['manual_work'],
    tools: ['paper'],
    audience: 'team',
    industry: 'Logistics',
    description: 'Invoices are typed manually every day.',
    timeline: '1_to_3_months',
    budget: 'under_50k',
    ...overrides,
  };
}

function makeValidInquiry(overrides = {}) {
  return {
    submissionId: crypto.randomUUID(),
    answers: makeValidAnswers(),
    brief: {
      title: 'Edited brief title',
      summary: 'Edited brief summary text.',
      notes: 'Call after 2 PM.',
    },
    contact: {
      name: 'Alex Rivera',
      email: 'alex.rivera@example.com',
      company: 'Sample Logistics Co',
    },
    consent: true,
    website: '',
    ...overrides,
  };
}

describe('POST /api/recommendations', () => {
  it('returns 200 with recommendation, brief, and rulesVersion for valid answers', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/recommendations')
      .send({ answers: makeValidAnswers() });

    expect(res.status).toBe(200);
    expect(res.body.rulesVersion).toBe('1');
    expect(res.body.recommendation.primary).toEqual({
      code: 'AI',
      name: 'AI agents and automation',
    });
    expect(res.body.brief).toMatchObject({
      title: expect.any(String),
      summary: expect.any(String),
      notes: '',
    });
    expect(res.body.solutionPreview).toMatchObject({
      title: expect.any(String),
      description: expect.any(String),
      capabilities: expect.any(Array),
      benefits: expect.any(Array),
      currentWorkflow: expect.any(Array),
      proposedWorkflow: expect.any(Array),
    });
  });

  it('rejects invalid answers and unknown fields with 400', async () => {
    const app = createApp();

    const emptyProblems = await request(app)
      .post('/api/recommendations')
      .send({ answers: makeValidAnswers({ problems: [] }) });
    expect(emptyProblems.status).toBe(400);
    expect(emptyProblems.body.error.code).toBe('VALIDATION_ERROR');
    expect(emptyProblems.body.error.fields).toHaveProperty('answers.problems');

    const unknownField = await request(app)
      .post('/api/recommendations')
      .send({ answers: makeValidAnswers(), unexpected: true });
    expect(unknownField.status).toBe(400);
    expect(unknownField.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /api/inquiries (mocked DB)', () => {
  it('stores a valid inquiry, preserves edited brief, recalculates service, and returns 201', async () => {
    const mockDb = createMockDb();
    const app = createApp({ db: mockDb });
    const payload = makeValidInquiry();

    const res = await request(app).post('/api/inquiries').send(payload);

    expect(res.status).toBe(201);
    expect(res.body.referenceId).toMatch(/^CPD-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/);
    expect(mockDb.rows.size).toBe(1);

    const saved = mockDb.rows.get(payload.submissionId);
    expect(saved.briefTitle).toBe('Edited brief title');
    expect(saved.briefSummary).toBe('Edited brief summary text.');
    expect(saved.briefNotes).toBe('Call after 2 PM.');
    expect(saved.primaryService).toBe('AI');
    expect(saved.secondaryService).toBeNull();
    expect(saved.rulesVersion).toBe('1');
  });

  it('returns 200 with the original referenceId on duplicate submissionId without creating another row', async () => {
    const mockDb = createMockDb();
    const app = createApp({ db: mockDb });
    const payload = makeValidInquiry();

    const first = await request(app).post('/api/inquiries').send(payload);
    const second = await request(app).post('/api/inquiries').send(payload);

    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    expect(second.body.referenceId).toBe(first.body.referenceId);
    expect(mockDb.rows.size).toBe(1);
  });

  it('rejects non-sample email, missing consent, and non-empty honeypot with 400', async () => {
    const mockDb = createMockDb();
    const app = createApp({ db: mockDb });

    const badEmail = await request(app)
      .post('/api/inquiries')
      .send(
        makeValidInquiry({
          contact: { name: 'Alex Rivera', email: 'alex@gmail.com', company: '' },
        }),
      );
    expect(badEmail.status).toBe(400);
    expect(badEmail.body.error.fields).toHaveProperty('contact.email');

    const noConsent = await request(app)
      .post('/api/inquiries')
      .send(makeValidInquiry({ consent: false }));
    expect(noConsent.status).toBe(400);
    expect(noConsent.body.error.fields).toHaveProperty('consent');

    const spamBot = await request(app)
      .post('/api/inquiries')
      .send(makeValidInquiry({ website: 'https://spam.example' }));
    expect(spamBot.status).toBe(400);
    expect(spamBot.body.error.fields).toHaveProperty('website');

    expect(mockDb.rows.size).toBe(0);
  });

  it('returns 503 without leaking database details when DB fails', async () => {
    const failingDb = {
      insert() {
        return {
          values() {
            return {
              onConflictDoNothing() {
                return {
                  async returning() {
                    throw new Error('ECONNREFUSED postgresql://user:secret@neon.tech/db');
                  },
                };
              },
            };
          },
        };
      },
    };
    const app = createApp({ db: failingDb });

    const res = await request(app).post('/api/inquiries').send(makeValidInquiry());

    expect(res.status).toBe(503);
    expect(res.body).toEqual({
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Unable to save your inquiry right now. Please try again.',
      },
    });
    expect(JSON.stringify(res.body)).not.toContain('secret');
    expect(JSON.stringify(res.body)).not.toContain('ECONNREFUSED');
  });

  it('has no public GET /api/inquiries endpoint (returns JSON 404)', async () => {
    const app = createApp({ db: createMockDb() });
    const res = await request(app).get('/api/inquiries');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('Rate limiting and trust proxy', () => {
  it('enforces the 10-requests-per-10-minutes inquiry limit per client IP', async () => {
    const mockDb = createMockDb();
    const app = createApp({ db: mockDb, inquiryLimiter: createInquiryLimiter() });

    for (let i = 0; i < 10; i += 1) {
      const res = await request(app)
        .post('/api/inquiries')
        .set('X-Forwarded-For', '203.0.113.10')
        .send(makeValidInquiry());
      expect(res.status).toBe(201);
    }

    const blocked = await request(app)
      .post('/api/inquiries')
      .set('X-Forwarded-For', '203.0.113.10')
      .send(makeValidInquiry());
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');

    // Different forwarded IP is tracked separately via trust proxy.
    const otherIp = await request(app)
      .post('/api/inquiries')
      .set('X-Forwarded-For', '203.0.113.11')
      .send(makeValidInquiry());
    expect(otherIp.status).toBe(201);
  });

  it('enforces recommendation rate limit and returns 429', async () => {
    const app = createApp({
      recommendationLimiter: createRecommendationLimiter({ limit: 2 }),
    });

    await request(app)
      .post('/api/recommendations')
      .set('X-Forwarded-For', '198.51.100.5')
      .send({ answers: makeValidAnswers() });
    await request(app)
      .post('/api/recommendations')
      .set('X-Forwarded-For', '198.51.100.5')
      .send({ answers: makeValidAnswers() });

    const blocked = await request(app)
      .post('/api/recommendations')
      .set('X-Forwarded-For', '198.51.100.5')
      .send({ answers: makeValidAnswers() });

    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
  });
});
