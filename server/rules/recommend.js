import {
  AUDIENCE_OPTIONS,
  BUDGET_OPTIONS,
  PROBLEM_OPTIONS,
  TIMELINE_OPTIONS,
  TOOL_OPTIONS,
} from '@cynbit/shared';

export const RULES_VERSION = '1';

export const SERVICES = {
  AI: { code: 'AI', name: 'AI agents and automation' },
  SW: { code: 'SW', name: 'Software development and cloud' },
  MK: { code: 'MK', name: 'Digital marketing and SEO' },
};

const SERVICE_PRIORITY = ['SW', 'AI', 'MK'];

const PROBLEM_RULES = {
  manual_work: {
    scores: { AI: 3, SW: 1, MK: 0 },
    reason: 'Repeated manual tasks may be candidates for automation.',
    callQuestions: ['Which task takes longest?', 'How often is it done?'],
  },
  disconnected_tools: {
    scores: { AI: 2, SW: 3, MK: 0 },
    reason: 'Connecting your tools could reduce repeated entry.',
    callQuestions: ['Which tools hold the information?', 'What gets re-typed?'],
  },
  outdated_system: {
    scores: { AI: 0, SW: 4, MK: 0 },
    reason: 'An old system may need redesign or modernisation.',
    callQuestions: ['What is hardest to do today?', 'What data must be kept?'],
  },
  new_product: {
    scores: { AI: 0, SW: 4, MK: 0 },
    reason: 'A new website or app needs design and development.',
    callQuestions: ['What must a visitor be able to do?', 'Who updates it?'],
  },
  not_found: {
    scores: { AI: 0, SW: 0, MK: 4 },
    reason: 'Search and marketing work targets online visibility.',
    callQuestions: ['Where do customers come from now?', 'Which areas matter?'],
  },
  slow_replies: {
    scores: { AI: 3, SW: 0, MK: 1 },
    reason: 'Automated assistance could help with first replies and follow-up.',
    callQuestions: ['Where do inquiries arrive?', 'Which questions repeat?'],
  },
  reliability: {
    scores: { AI: 0, SW: 4, MK: 0 },
    reason: 'Speed and downtime point to software or hosting work.',
    callQuestions: ['When does it fail?', 'Where is it hosted?'],
  },
  reviews: {
    scores: { AI: 0, SW: 0, MK: 2 },
    reason: 'Reviews are part of your online presence.',
    callQuestions: ['Which sites carry your reviews?', 'Who replies?'],
  },
  rentals: {
    scores: { AI: 0, SW: 2, MK: 0 },
    reason: 'Tenant and rent tracking is a software need.',
    callQuestions: ['How many units?', 'What do you track?'],
  },
  not_sure: {
    scores: { AI: 0, SW: 0, MK: 0 },
    reason: 'A conversation is the best next step.',
    callQuestions: ['What prompted you to look for help?', 'What would success look like?'],
  },
};

function toLabelMap(options) {
  return Object.fromEntries(options.map((opt) => [opt.value, opt.label]));
}

const PROBLEM_LABELS = toLabelMap(PROBLEM_OPTIONS);
const TOOL_LABELS = toLabelMap(TOOL_OPTIONS);
const AUDIENCE_LABELS = toLabelMap(AUDIENCE_OPTIONS);
const TIMELINE_LABELS = toLabelMap(TIMELINE_OPTIONS);
const BUDGET_LABELS = toLabelMap(BUDGET_OPTIONS);

function calculateScores(answers) {
  const scores = { AI: 0, SW: 0, MK: 0 };

  for (const problem of answers.problems) {
    const rule = PROBLEM_RULES[problem];
    scores.AI += rule.scores.AI;
    scores.SW += rule.scores.SW;
    scores.MK += rule.scores.MK;
  }

  const hasProblem = (value) => answers.problems.includes(value);
  const hasTool = (value) => answers.tools.includes(value);

  if (hasProblem('manual_work') && (hasTool('paper') || hasTool('spreadsheets'))) {
    scores.SW += 1;
  }
  if (hasProblem('slow_replies') && hasTool('messaging')) {
    scores.AI += 1;
  }
  if (hasProblem('not_found') && hasTool('website')) {
    scores.MK += 1;
  }

  return scores;
}

function buildBrief(answers, recommendation) {
  const problemText = answers.problems.map((p) => PROBLEM_LABELS[p]).join(' and ');
  const rawTitle =
    answers.problems.length === 1 && answers.problems[0] === 'not_sure'
      ? 'Project discovery brief'
      : `Project brief: ${problemText}`;
  const title = rawTitle.length <= 120 ? rawTitle : `${rawTitle.slice(0, 117)}...`;

  const toolsText = answers.tools.map((t) => TOOL_LABELS[t]).join(', ');
  const audienceText = AUDIENCE_LABELS[answers.audience];
  const timelineText = TIMELINE_LABELS[answers.timeline];
  const budgetText = answers.budget ? BUDGET_LABELS[answers.budget] : 'Not provided';

  const sentences = [
    `Focus area: ${problemText}.`,
    `Current tools: ${toolsText}.`,
    `Intended users: ${audienceText}.`,
  ];

  if (answers.industry) {
    sentences.push(`Industry: ${answers.industry}.`);
  }

  sentences.push(`Target timeline: ${timelineText}.`);
  sentences.push(`Estimated budget: ${budgetText}.`);

  if (answers.description) {
    sentences.push(`Context: ${answers.description}`);
  }

  if (recommendation.primary) {
    const suggested = recommendation.secondary
      ? `${recommendation.primary.name} (with ${recommendation.secondary.name})`
      : recommendation.primary.name;
    sentences.push(`Suggested direction: ${suggested}.`);
  } else {
    sentences.push('Suggested direction: Start with a discovery call.');
  }

  const summary = sentences.join(' ').slice(0, 2000);

  return {
    title,
    summary,
    notes: '',
  };
}

/**
 * Generate deterministic service recommendations and an initial project brief
 * from validated questionnaire answers.
 */
export function generateRecommendation(answers) {
  const scores = calculateScores(answers);
  const rankedCodes = [...SERVICE_PRIORITY].sort((a, b) => scores[b] - scores[a]);
  const topCode = rankedCodes[0];
  const secondCode = rankedCodes[1];

  const isNoMatch = scores[topCode] === 0;
  const primary = isNoMatch ? null : SERVICES[topCode];
  const secondary = !isNoMatch && scores[secondCode] >= 3 ? SERVICES[secondCode] : null;

  const shownCodes = [primary?.code, secondary?.code].filter(Boolean);
  const reasons = isNoMatch
    ? answers.problems.map((p) => PROBLEM_RULES[p].reason)
    : answers.problems
        .filter((p) => shownCodes.some((code) => PROBLEM_RULES[p].scores[code] > 0))
        .map((p) => PROBLEM_RULES[p].reason);

  const callQuestions = Array.from(
    new Set(answers.problems.flatMap((p) => PROBLEM_RULES[p].callQuestions)),
  );

  const recommendation = {
    headline: primary ? primary.name : 'Start with a discovery call',
    primary,
    secondary,
    reasons,
    callQuestions,
  };

  const brief = buildBrief(answers, recommendation);

  return {
    rulesVersion: RULES_VERSION,
    recommendation,
    brief,
  };
}
