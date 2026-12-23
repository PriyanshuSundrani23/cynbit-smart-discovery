import { describe, expect, it } from 'vitest';
import { answersSchema } from '@cynbit/shared';
import { RULES_VERSION, generateRecommendation } from '../server/rules/recommend.js';

function makeAnswers(overrides = {}) {
  return {
    problems: ['manual_work'],
    tools: ['paper'],
    audience: 'team',
    timeline: '1_to_3_months',
    ...overrides,
  };
}

describe('answersSchema validation', () => {
  it('accepts valid required fields with optional fields omitted', () => {
    const result = answersSchema.safeParse(makeAnswers());
    expect(result.success).toBe(true);
    expect(result.data.industry).toBe('');
    expect(result.data.description).toBe('');
    expect(result.data.budget).toBeUndefined();
  });

  it('trims industry and description before checking length limits', () => {
    const paddedIndustry = `  ${'a'.repeat(80)}  `;
    const result = answersSchema.safeParse(
      makeAnswers({
        industry: paddedIndustry,
        description: `  ${'b'.repeat(1000)}  `,
      }),
    );
    expect(result.success).toBe(true);
    expect(result.data.industry).toHaveLength(80);
    expect(result.data.description).toHaveLength(1000);

    const tooLong = answersSchema.safeParse(makeAnswers({ industry: 'a'.repeat(81) }));
    expect(tooLong.success).toBe(false);

    const descTooLong = answersSchema.safeParse(makeAnswers({ description: 'b'.repeat(1001) }));
    expect(descTooLong.success).toBe(false);
  });

  it('enforces problem count and exclusive not_sure rule', () => {
    expect(answersSchema.safeParse(makeAnswers({ problems: [] })).success).toBe(false);
    expect(
      answersSchema.safeParse(
        makeAnswers({ problems: ['manual_work', 'disconnected_tools', 'outdated_system'] }),
      ).success,
    ).toBe(false);
    expect(
      answersSchema.safeParse(makeAnswers({ problems: ['manual_work', 'manual_work'] })).success,
    ).toBe(false);
    expect(
      answersSchema.safeParse(makeAnswers({ problems: ['not_sure', 'manual_work'] })).success,
    ).toBe(false);
    expect(answersSchema.safeParse(makeAnswers({ problems: ['not_sure'] })).success).toBe(true);
  });

  it('enforces tool count and exclusive nothing / not_sure rules', () => {
    expect(answersSchema.safeParse(makeAnswers({ tools: [] })).success).toBe(false);
    expect(answersSchema.safeParse(makeAnswers({ tools: ['paper', 'paper'] })).success).toBe(false);
    expect(answersSchema.safeParse(makeAnswers({ tools: ['nothing', 'paper'] })).success).toBe(false);
    expect(answersSchema.safeParse(makeAnswers({ tools: ['not_sure', 'website'] })).success).toBe(false);
    expect(answersSchema.safeParse(makeAnswers({ tools: ['nothing'] })).success).toBe(true);
  });

  it('rejects unknown fields and invalid option values', () => {
    expect(answersSchema.safeParse(makeAnswers({ extraField: 'nope' })).success).toBe(false);
    expect(answersSchema.safeParse(makeAnswers({ audience: 'everyone' })).success).toBe(false);
    expect(answersSchema.safeParse(makeAnswers({ timeline: 'tomorrow' })).success).toBe(false);
    expect(answersSchema.safeParse(makeAnswers({ budget: 'free' })).success).toBe(false);
  });
});

describe('recommendation engine — PRD 6.5 cases', () => {
  it('manual_work + paper -> AI primary, no secondary', () => {
    const out = generateRecommendation(makeAnswers({ problems: ['manual_work'], tools: ['paper'] }));
    expect(out.rulesVersion).toBe(RULES_VERSION);
    expect(out.recommendation.primary?.code).toBe('AI');
    expect(out.recommendation.secondary).toBeNull();
  });

  it('manual_work + disconnected_tools + business_software -> AI primary, SW secondary', () => {
    const out = generateRecommendation(
      makeAnswers({ problems: ['manual_work', 'disconnected_tools'], tools: ['business_software'] }),
    );
    expect(out.recommendation.primary?.code).toBe('AI');
    expect(out.recommendation.secondary?.code).toBe('SW');
  });

  it('disconnected_tools + spreadsheets -> SW primary, no secondary', () => {
    const out = generateRecommendation(
      makeAnswers({ problems: ['disconnected_tools'], tools: ['spreadsheets'] }),
    );
    expect(out.recommendation.primary?.code).toBe('SW');
    expect(out.recommendation.secondary).toBeNull();
  });

  it('not_found + disconnected_tools + website -> MK primary, SW secondary', () => {
    const out = generateRecommendation(
      makeAnswers({ problems: ['not_found', 'disconnected_tools'], tools: ['website'] }),
    );
    expect(out.recommendation.primary?.code).toBe('MK');
    expect(out.recommendation.secondary?.code).toBe('SW');
  });

  it('slow_replies + messaging -> AI primary, no secondary', () => {
    const out = generateRecommendation(
      makeAnswers({ problems: ['slow_replies'], tools: ['messaging'] }),
    );
    expect(out.recommendation.primary?.code).toBe('AI');
    expect(out.recommendation.secondary).toBeNull();
  });

  it('reviews + website -> MK primary, no secondary', () => {
    const out = generateRecommendation(makeAnswers({ problems: ['reviews'], tools: ['website'] }));
    expect(out.recommendation.primary?.code).toBe('MK');
    expect(out.recommendation.secondary).toBeNull();
  });

  it('rentals + paper -> SW primary, no secondary', () => {
    const out = generateRecommendation(makeAnswers({ problems: ['rentals'], tools: ['paper'] }));
    expect(out.recommendation.primary?.code).toBe('SW');
    expect(out.recommendation.secondary).toBeNull();
  });

  it('not_sure + not_sure -> no match, Start with a discovery call', () => {
    const out = generateRecommendation(makeAnswers({ problems: ['not_sure'], tools: ['not_sure'] }));
    expect(out.recommendation.primary).toBeNull();
    expect(out.recommendation.secondary).toBeNull();
    expect(out.recommendation.headline).toBe('Start with a discovery call');
    expect(out.recommendation.reasons).toEqual(['A conversation is the best next step.']);
  });
});

describe('recommendation engine — tie-breaking, adjustments, brief, and budget', () => {
  it('breaks ties in order SW, AI, MK', () => {
    // manual_work (AI=3, SW=1) + rentals (SW=2) => SW=3, AI=3 -> SW wins
    const swVsAi = generateRecommendation(
      makeAnswers({ problems: ['manual_work', 'rentals'], tools: ['business_software'] }),
    );
    expect(swVsAi.recommendation.primary?.code).toBe('SW');
    expect(swVsAi.recommendation.secondary?.code).toBe('AI');

    // slow_replies (AI=3, MK=1) + reviews (MK=2) => AI=3, MK=3 -> AI wins
    const aiVsMk = generateRecommendation(
      makeAnswers({ problems: ['slow_replies', 'reviews'], tools: ['business_software'] }),
    );
    expect(aiVsMk.recommendation.primary?.code).toBe('AI');
    expect(aiVsMk.recommendation.secondary?.code).toBe('MK');
  });

  it('applies tool-based score adjustments', () => {
    // manual_work (AI=3, SW=1) + spreadsheets -> SW=2, AI=3 (still AI primary, no secondary)
    const manualSpreadsheets = generateRecommendation(
      makeAnswers({ problems: ['manual_work'], tools: ['spreadsheets'] }),
    );
    expect(manualSpreadsheets.recommendation.primary?.code).toBe('AI');
    expect(manualSpreadsheets.recommendation.secondary).toBeNull();

    // disconnected_tools (AI=2, SW=3) + manual_work (AI=3, SW=1) + paper (SW+1) => AI=5, SW=5 -> tie breaks to SW!
    const adjustedTie = generateRecommendation(
      makeAnswers({ problems: ['manual_work', 'disconnected_tools'], tools: ['paper'] }),
    );
    expect(adjustedTie.recommendation.primary?.code).toBe('SW');
    expect(adjustedTie.recommendation.secondary?.code).toBe('AI');
  });

  it('does not change recommendation when budget changes or is omitted', () => {
    const noBudget = generateRecommendation(makeAnswers());
    const under50k = generateRecommendation(makeAnswers({ budget: 'under_50k' }));
    const over5l = generateRecommendation(makeAnswers({ budget: 'over_5l' }));

    expect(noBudget.recommendation).toEqual(under50k.recommendation);
    expect(under50k.recommendation).toEqual(over5l.recommendation);
    expect(noBudget.brief.summary).toContain('Estimated budget: Not provided.');
    expect(over5l.brief.summary).toContain('Estimated budget: ₹5 lakh or more.');
  });

  it('generates brief within PRD length limits and without numeric scores', () => {
    const out = generateRecommendation(
      makeAnswers({
        problems: ['manual_work', 'disconnected_tools'],
        tools: ['spreadsheets', 'messaging'],
        industry: 'Retail',
        description: 'Orders are copied from WhatsApp into Excel every evening.',
        budget: '50k_to_2l',
      }),
    );

    expect(out.brief.title.length).toBeGreaterThan(0);
    expect(out.brief.title.length).toBeLessThanOrEqual(120);
    expect(out.brief.summary.length).toBeGreaterThan(0);
    expect(out.brief.summary.length).toBeLessThanOrEqual(2000);
    expect(out.brief.notes).toBe('');
    expect(out.brief.summary).toContain('Orders are copied from WhatsApp into Excel every evening.');
    expect(JSON.stringify(out.recommendation)).not.toMatch(/\bscore\b|%/i);
  });
});
