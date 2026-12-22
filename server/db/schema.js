import { jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const inquiries = pgTable('inquiries', {
  id: uuid('id').defaultRandom().primaryKey(),
  referenceId: text('reference_id').notNull().unique(),
  submissionId: uuid('submission_id').notNull().unique(),
  answers: jsonb('answers').notNull(),
  briefTitle: text('brief_title').notNull(),
  briefSummary: text('brief_summary').notNull(),
  briefNotes: text('brief_notes'),
  primaryService: text('primary_service'),
  secondaryService: text('secondary_service'),
  rulesVersion: text('rules_version').notNull(),
  contactName: text('contact_name').notNull(),
  contactEmail: text('contact_email').notNull(),
  company: text('company'),
  consentedAt: timestamp('consented_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
