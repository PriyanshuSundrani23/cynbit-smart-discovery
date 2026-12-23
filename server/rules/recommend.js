import {
  AUDIENCE_OPTIONS,
  BUDGET_OPTIONS,
  PROBLEM_OPTIONS,
  TIMELINE_OPTIONS,
  TOOL_OPTIONS,
} from '@cynbit/shared';
import { SOLUTION_TEMPLATES } from './solutionTemplates.js';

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

const PROBLEM_TITLES = {
  manual_work: 'Business Process Automation',
  disconnected_tools: 'Business Systems Integration',
  outdated_system: 'Software Modernization',
  new_product: 'Digital Product Development',
  not_found: 'Digital Visibility Improvement',
  slow_replies: 'Customer Response Automation',
  reliability: 'System Reliability & Performance',
  reviews: 'Customer Review Management',
  rentals: 'Tenant & Rent Management',
  not_sure: 'Project Discovery Brief',
};

function buildBrief(answers, recommendation) {
  const mappedTitles = answers.problems.map((p) => PROBLEM_TITLES[p] || PROBLEM_LABELS[p]);
  const rawTitle = mappedTitles.join(' & ');
  const title = rawTitle.length <= 120 ? rawTitle : `${rawTitle.slice(0, 117)}...`;

  const problemText = answers.problems.map((p) => PROBLEM_LABELS[p].toLowerCase()).join(' and ');
  const toolsText = answers.tools.map((t) => TOOL_LABELS[t].toLowerCase()).join(', ');
  const audienceText = AUDIENCE_LABELS[answers.audience];
  const timelineText = TIMELINE_LABELS[answers.timeline];
  const budgetText = answers.budget ? BUDGET_LABELS[answers.budget] : 'Not provided';

  const isNotSure = answers.problems.length === 1 && answers.problems[0] === 'not_sure';
  const overviewLine = isNotSure
    ? `Overview: The business would like to explore options through a discovery call. Current tools: ${toolsText}.`
    : `Overview: The business is looking to address ${problemText}. Current tools: ${toolsText}.`;

  const scopeParts = [`Intended users: ${audienceText}.`];
  if (answers.industry) {
    scopeParts.push(`Industry: ${answers.industry}.`);
  }
  scopeParts.push(`Target timeline: ${timelineText}.`);
  scopeParts.push(`Estimated budget: ${budgetText}.`);

  const blocks = [overviewLine, scopeParts.join(' ')];

  if (answers.description) {
    blocks.push(`Context: ${answers.description}`);
  }

  if (recommendation.primary) {
    const suggested = recommendation.secondary
      ? `${recommendation.primary.name} (with ${recommendation.secondary.name})`
      : recommendation.primary.name;
    blocks.push(`Suggested starting direction: ${suggested}.`);
  } else {
    blocks.push('Suggested starting direction: Start with a discovery call.');
  }

  const summary = blocks.join('\n\n').slice(0, 2000);

  return {
    title,
    summary,
    notes: '',
  };
}

function selectLeadAndCompanion(problems, primaryCode) {
  if (problems.length <= 1 || !primaryCode) {
    return { lead: problems[0], companion: null };
  }

  const [first, second] = problems;
  const firstScore = PROBLEM_RULES[first].scores[primaryCode] || 0;
  const secondScore = PROBLEM_RULES[second].scores[primaryCode] || 0;

  if (secondScore > firstScore) {
    return { lead: second, companion: first };
  }
  return { lead: first, companion: second };
}

function personalizeWorkflow(currentWorkflow, tools, lead) {
  if (lead === 'not_sure') return [...currentWorkflow];

  const steps = [...currentWorkflow];
  const has = (t) => tools.includes(t);

  if (has('messaging') && (has('spreadsheets') || has('paper'))) {
    steps[0] = 'Communication tools';
    if (steps.length >= 2 && (lead === 'disconnected_tools' || lead === 'manual_work')) {
      steps[1] = has('spreadsheets') ? 'Manual entry into spreadsheets' : 'Manual entry into paper records';
    }
  } else if (has('spreadsheets') && (lead === 'disconnected_tools' || lead === 'manual_work')) {
    steps[0] = 'Separate spreadsheets';
  } else if (has('paper') && (lead === 'manual_work' || lead === 'rentals')) {
    steps[0] = 'Paper records and manual logs';
  } else if (has('messaging') && lead === 'slow_replies') {
    steps[0] = 'Phone, email, or chat inquiries';
  } else if (has('business_software') && lead === 'disconnected_tools') {
    steps[0] = 'Existing business software';
  } else if (has('nothing') && lead === 'new_product') {
    steps[0] = 'No website or digital system yet';
  }

  return steps;
}

function buildSolutionPreview(answers, recommendation) {
  const { lead, companion } = selectLeadAndCompanion(
    answers.problems,
    recommendation.primary?.code ?? null,
  );
  const leadTemplate = SOLUTION_TEMPLATES[lead] || SOLUTION_TEMPLATES.not_sure;
  const companionTemplate = companion ? SOLUTION_TEMPLATES[companion] : null;

  let description = leadTemplate.description;

  if (companionTemplate) {
    if (recommendation.secondary) {
      description += ` Alongside this, it can incorporate ${companionTemplate.title.toLowerCase()} to support ${recommendation.secondary.name}.`;
    } else {
      description += ` It can also address ${PROBLEM_LABELS[companion].toLowerCase()} within the same workflow.`;
    }
  }

  if (lead !== 'not_sure') {
    if (answers.audience === 'team') {
      description += " Designed around your internal team's daily workflow.";
    } else if (answers.audience === 'customers') {
      description += ' Designed to make the experience clearer for your customers.';
    } else if (answers.audience === 'both') {
      description += ' Designed to support both your internal team and your customers.';
    }
  }

  let capabilities = leadTemplate.capabilities.slice(0, 4);
  let benefits = leadTemplate.benefits.slice(0, 4);

  if (companionTemplate) {
    const leadCapTitles = new Set(leadTemplate.capabilities.slice(0, 3).map((c) => c.title));
    const extraCap = companionTemplate.capabilities.find((c) => !leadCapTitles.has(c.title));
    capabilities = extraCap
      ? [...leadTemplate.capabilities.slice(0, 3), extraCap]
      : leadTemplate.capabilities.slice(0, 4);

    const leadBenefitSet = new Set(leadTemplate.benefits.slice(0, 3));
    const extraBenefit = companionTemplate.benefits.find((b) => !leadBenefitSet.has(b));
    benefits = extraBenefit
      ? [...leadTemplate.benefits.slice(0, 3), extraBenefit]
      : leadTemplate.benefits.slice(0, 4);
  }

  return {
    title: leadTemplate.title,
    description,
    capabilities,
    benefits,
    currentWorkflow: personalizeWorkflow(leadTemplate.currentWorkflow, answers.tools, lead),
    proposedWorkflow: [...leadTemplate.proposedWorkflow],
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
  const solutionPreview = buildSolutionPreview(answers, recommendation);

  return {
    rulesVersion: RULES_VERSION,
    recommendation,
    solutionPreview,
    brief,
  };
}
