import { z } from 'zod';

export const PROBLEM_OPTIONS = [
  { value: 'manual_work', label: 'We do too much work by hand', exclusive: false },
  { value: 'disconnected_tools', label: 'We type the same information into different places', exclusive: false },
  { value: 'outdated_system', label: 'Our current system is old or hard to use', exclusive: false },
  { value: 'new_product', label: 'We need a new website or app', exclusive: false },
  { value: 'not_found', label: 'Customers have trouble finding us online', exclusive: false },
  { value: 'slow_replies', label: 'We are slow to answer inquiries or follow up', exclusive: false },
  { value: 'reliability', label: 'Our system is slow or often unavailable', exclusive: false },
  { value: 'reviews', label: 'We struggle to keep up with customer reviews', exclusive: false },
  { value: 'rentals', label: 'We manage tenants and rent by hand', exclusive: false },
  { value: 'not_sure', label: 'Not sure, or something else', exclusive: true },
];

export const TOOL_OPTIONS = [
  { value: 'paper', label: 'Paper records', exclusive: false },
  { value: 'spreadsheets', label: 'Spreadsheets', exclusive: false },
  { value: 'messaging', label: 'Phone, email or chat apps', exclusive: false },
  { value: 'website', label: 'A website', exclusive: false },
  { value: 'business_software', label: 'Business software', exclusive: false },
  { value: 'nothing', label: 'Nothing yet', exclusive: true },
  { value: 'not_sure', label: 'Not sure', exclusive: true },
];

export const AUDIENCE_OPTIONS = [
  { value: 'team', label: 'Our internal team' },
  { value: 'customers', label: 'Our customers' },
  { value: 'both', label: 'Both our team and customers' },
  { value: 'not_sure', label: 'Not sure' },
];

export const TIMELINE_OPTIONS = [
  { value: 'within_1_month', label: 'Within 1 month' },
  { value: '1_to_3_months', label: '1 to 3 months' },
  { value: '3_to_6_months', label: '3 to 6 months' },
  { value: 'flexible', label: 'Flexible' },
  { value: 'not_sure', label: 'Not sure' },
];

export const BUDGET_OPTIONS = [
  { value: 'under_50k', label: 'Below ₹50,000' },
  { value: '50k_to_2l', label: '₹50,000 to under ₹2 lakh' },
  { value: '2l_to_5l', label: '₹2 lakh to under ₹5 lakh' },
  { value: 'over_5l', label: '₹5 lakh or more' },
  { value: 'not_sure', label: 'Not sure' },
];

const PROBLEM_VALUES = PROBLEM_OPTIONS.map((o) => o.value);
const TOOL_VALUES = TOOL_OPTIONS.map((o) => o.value);
const AUDIENCE_VALUES = AUDIENCE_OPTIONS.map((o) => o.value);
const TIMELINE_VALUES = TIMELINE_OPTIONS.map((o) => o.value);
const BUDGET_VALUES = BUDGET_OPTIONS.map((o) => o.value);

const EXCLUSIVE_PROBLEMS = new Set(PROBLEM_OPTIONS.filter((o) => o.exclusive).map((o) => o.value));
const EXCLUSIVE_TOOLS = new Set(TOOL_OPTIONS.filter((o) => o.exclusive).map((o) => o.value));

function hasUniqueValues(items) {
  return new Set(items).size === items.length;
}

function respectsExclusive(items, exclusiveSet) {
  if (items.length <= 1) return true;
  return !items.some((item) => exclusiveSet.has(item));
}

export const answersSchema = z
  .object({
    problems: z
      .array(z.enum(PROBLEM_VALUES))
      .min(1, 'Select at least 1 problem.')
      .max(2, 'Select up to 2 problems.')
      .refine(hasUniqueValues, 'Duplicate problem selections are not allowed.')
      .refine((items) => respectsExclusive(items, EXCLUSIVE_PROBLEMS), {
        message: '"Not sure, or something else" cannot be combined with other options.',
      }),
    tools: z
      .array(z.enum(TOOL_VALUES))
      .min(1, 'Select at least 1 current tool option.')
      .refine(hasUniqueValues, 'Duplicate tool selections are not allowed.')
      .refine((items) => respectsExclusive(items, EXCLUSIVE_TOOLS), {
        message: '"Nothing yet" and "Not sure" cannot be combined with other options.',
      }),
    audience: z.enum(AUDIENCE_VALUES),
    industry: z
      .string()
      .trim()
      .max(80, 'Industry must be 80 characters or fewer.')
      .optional()
      .default(''),
    description: z
      .string()
      .trim()
      .max(1000, 'Description must be 1000 characters or fewer.')
      .optional()
      .default(''),
    timeline: z.enum(TIMELINE_VALUES),
    budget: z.enum(BUDGET_VALUES).optional(),
  })
  .strict();

export const recommendationRequestSchema = z
  .object({
    answers: answersSchema,
  })
  .strict();

const SAMPLE_EMAIL_DOMAINS = ['@example.com', '@example.org', '@example.net'];

export function isAllowedSampleEmail(email) {
  const lower = email.toLowerCase();
  return SAMPLE_EMAIL_DOMAINS.some((domain) => lower.endsWith(domain)) || lower.endsWith('.test');
}

export const briefSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Brief title is required.')
      .max(120, 'Brief title must be 120 characters or fewer.'),
    summary: z
      .string()
      .trim()
      .min(1, 'Brief summary is required.')
      .max(2000, 'Brief summary must be 2000 characters or fewer.'),
    notes: z
      .string()
      .trim()
      .max(1000, 'Notes must be 1000 characters or fewer.')
      .optional()
      .default(''),
  })
  .strict();

export const contactSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(80, 'Name must be 80 characters or fewer.'),
    email: z
      .string()
      .trim()
      .email('Enter a valid email address.')
      .refine(isAllowedSampleEmail, {
        message: 'Use a sample email ending in @example.com, @example.org, @example.net, or .test.',
      }),
    company: z
      .string()
      .trim()
      .max(120, 'Company must be 120 characters or fewer.')
      .optional()
      .default(''),
  })
  .strict();

export const inquiryRequestSchema = z
  .object({
    submissionId: z.string().uuid('Invalid submission ID.'),
    answers: answersSchema,
    brief: briefSchema,
    contact: contactSchema,
    consent: z.literal(true, {
      message: 'Consent is required to submit.',
    }),
    website: z.string().max(0, 'Invalid submission.'),
  })
  .strict();

