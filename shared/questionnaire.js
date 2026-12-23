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
