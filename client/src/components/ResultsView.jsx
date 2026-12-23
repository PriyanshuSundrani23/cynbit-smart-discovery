import { useEffect, useRef, useState } from 'react';
import {
  AUDIENCE_OPTIONS,
  BUDGET_OPTIONS,
  PROBLEM_OPTIONS,
  TIMELINE_OPTIONS,
  TOOL_OPTIONS,
  briefSchema,
  contactSchema,
} from '@cynbit/shared';
import { OptionBadgeIcon } from './Icons.jsx';
import SolutionPreview from './SolutionPreview.jsx';

function labelLookup(options) {
  return Object.fromEntries(options.map((opt) => [opt.value, opt.label]));
}

const PROBLEM_LABELS = labelLookup(PROBLEM_OPTIONS);
const TOOL_LABELS = labelLookup(TOOL_OPTIONS);
const AUDIENCE_LABELS = labelLookup(AUDIENCE_OPTIONS);
const TIMELINE_LABELS = labelLookup(TIMELINE_OPTIONS);
const BUDGET_LABELS = labelLookup(BUDGET_OPTIONS);

export default function ResultsView({
  answers,
  result,
  brief,
  briefEdited,
  answersChangedSinceEdit,
  onBriefChange,
  onRegenerateBrief,
  onEditAnswers,
  onSubmitInquiry,
  isSubmitting,
  submitError,
  hasUncertainOutcome,
  editedAfterUncertainError,
  onResetSubmissionId,
  onRefreshRecommendation,
  isRefreshing,
}) {
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const [contact, setContact] = useState({ name: '', email: '', company: '' });
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const headingRef = useRef(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const { recommendation } = result;

  function handleBriefField(field, value) {
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    onBriefChange({ ...brief, [field]: value });
  }

  function handleContactField(field, value) {
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setContact((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors = {};
    const briefCheck = briefSchema.safeParse(brief);
    if (!briefCheck.success) {
      for (const issue of briefCheck.error.issues) {
        const key = issue.path[0];
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
    }

    const contactCheck = contactSchema.safeParse(contact);
    if (!contactCheck.success) {
      for (const issue of contactCheck.error.issues) {
        const key = issue.path[0];
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
    }

    if (!consent) {
      nextErrors.consent = 'Please confirm that you understand this is a demonstration prototype.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmitInquiry({
      brief: briefCheck.data,
      contact: contactCheck.data,
      consent: true,
      website,
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-900">
            Discovery Outcome
          </p>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl sm:text-3xl font-bold text-slate-950 focus:outline-none"
          >
            Your Project Discovery Results
          </h2>
        </div>

        <button
          type="button"
          onClick={onEditAnswers}
          disabled={isSubmitting}
          className="self-start sm:self-auto rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 cursor-pointer"
        >
          Edit answers
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-labelledby="recommendation-heading"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Suggested Service Direction
              </p>
              <span className="text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                Read-only
              </span>
            </div>
            <h3 id="recommendation-heading" className="text-xl sm:text-2xl font-bold text-slate-950">
              {recommendation.headline}
            </h3>
            {recommendation.secondary && (
              <p className="text-sm text-slate-700">
                Secondary area to consider:{' '}
                <span className="font-semibold text-slate-900">{recommendation.secondary.name}</span>
              </p>
            )}
          </div>

          {recommendation.reasons.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900">Why this fits your answers</h4>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                {recommendation.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>
          )}

          {recommendation.callQuestions.length > 0 && (
            <div className="space-y-2.5 pt-4 border-t border-slate-200">
              <h4 className="text-sm font-semibold text-slate-900">
                Questions for a discovery call
              </h4>
              <ul className="space-y-2">
                {recommendation.callQuestions.map((question) => (
                  <li key={question} className="flex items-start gap-2 text-sm text-slate-700">
                    <OptionBadgeIcon
                      kind="question"
                      className="h-4 w-4 text-teal-800 mt-0.5 shrink-0"
                    />
                    <span>{question}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-xs text-slate-600 pt-3 border-t border-slate-200">
            This recommendation is a suggested starting point based on your answers, not a
            definitive technical assessment or quotation.
          </p>
        </section>

        <aside
          aria-labelledby="glance-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4"
        >
          <h3 id="glance-heading" className="text-base font-semibold text-slate-950">
            Project at a glance
          </h3>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Selected challenges
              </dt>
              <dd className="text-slate-900 mt-0.5">
                {answers.problems.map((p) => PROBLEM_LABELS[p] || p).join('; ')}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Existing tools
              </dt>
              <dd className="text-slate-900 mt-0.5">
                {answers.tools.map((t) => TOOL_LABELS[t] || t).join(', ')}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Intended users
              </dt>
              <dd className="text-slate-900 mt-0.5">
                {AUDIENCE_LABELS[answers.audience] || answers.audience}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Industry
              </dt>
              <dd className="text-slate-900 mt-0.5">{answers.industry || 'Not provided'}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Target timeline
              </dt>
              <dd className="text-slate-900 mt-0.5">
                {TIMELINE_LABELS[answers.timeline] || answers.timeline}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Estimated budget
              </dt>
              <dd className="text-slate-900 mt-0.5">
                {answers.budget ? BUDGET_LABELS[answers.budget] || answers.budget : 'Not provided'}
              </dd>
            </div>
          </dl>
        </aside>
      </div>

      <SolutionPreview
        solutionPreview={result.solutionPreview}
        onRefreshRecommendation={onRefreshRecommendation}
        isRefreshing={isRefreshing}
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        <section
          aria-labelledby="brief-heading"
          className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 id="brief-heading" className="text-lg font-semibold text-slate-950">
                Editable Project Brief
              </h3>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                  briefEdited
                    ? 'bg-teal-50 text-teal-900 border-teal-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {briefEdited ? 'Edited by you' : 'Auto-generated'}
              </span>
            </div>

            {briefEdited && !confirmRegenerate && (
              <button
                type="button"
                onClick={() => setConfirmRegenerate(true)}
                className="self-start sm:self-auto text-sm font-medium text-teal-800 hover:text-teal-950 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 rounded px-1 cursor-pointer"
              >
                Regenerate brief
              </button>
            )}
          </div>

          {answersChangedSinceEdit && (
            <div
              role="status"
              className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-amber-950"
            >
              <p>
                Your questionnaire answers changed after you edited the brief. Your manual edits
                were kept.
              </p>
              {!confirmRegenerate && (
                <button
                  type="button"
                  onClick={() => setConfirmRegenerate(true)}
                  className="shrink-0 rounded-md border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer"
                >
                  Regenerate from answers
                </button>
              )}
            </div>
          )}

          {confirmRegenerate && (
            <div
              role="alertdialog"
              aria-label="Confirm brief regeneration"
              className="rounded-lg border border-slate-300 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm"
            >
              <p className="text-slate-800 font-medium">
                Replace your edited brief title and summary with the latest generated version?
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onRegenerateBrief();
                    setConfirmRegenerate(false);
                  }}
                  className="rounded-md bg-teal-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-900 cursor-pointer"
                >
                  Confirm regenerate
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRegenerate(false)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="brief-title" className="block text-sm font-semibold text-slate-900">
                Brief title <span className="font-normal text-slate-600">(Required)</span>
              </label>
              <input
                id="brief-title"
                type="text"
                maxLength={120}
                value={brief.title}
                onChange={(e) => handleBriefField('title', e.target.value)}
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={fieldErrors.title ? 'brief-title-error' : undefined}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 focus:border-teal-800 focus:outline-none focus:ring-1 focus:ring-teal-800"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>1 to 120 characters</span>
                <span>{brief.title.length}/120</span>
              </div>
              {fieldErrors.title && (
                <p id="brief-title-error" role="alert" className="text-sm font-medium text-red-800">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-summary" className="block text-sm font-semibold text-slate-900">
                Problem summary <span className="font-normal text-slate-600">(Required)</span>
              </label>
              <textarea
                id="brief-summary"
                rows={6}
                maxLength={2000}
                value={brief.summary}
                onChange={(e) => handleBriefField('summary', e.target.value)}
                aria-invalid={Boolean(fieldErrors.summary)}
                aria-describedby={fieldErrors.summary ? 'brief-summary-error' : undefined}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 focus:border-teal-800 focus:outline-none focus:ring-1 focus:ring-teal-800"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>1 to 2000 characters</span>
                <span>{brief.summary.length}/2000</span>
              </div>
              {fieldErrors.summary && (
                <p id="brief-summary-error" role="alert" className="text-sm font-medium text-red-800">
                  {fieldErrors.summary}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-notes" className="block text-sm font-semibold text-slate-900">
                Additional notes <span className="font-normal text-slate-600">(Optional)</span>
              </label>
              <textarea
                id="brief-notes"
                rows={3}
                maxLength={1000}
                value={brief.notes}
                onChange={(e) => handleBriefField('notes', e.target.value)}
                placeholder="Add any extra context, constraints, or questions for the discovery call."
                aria-invalid={Boolean(fieldErrors.notes)}
                aria-describedby={fieldErrors.notes ? 'brief-notes-error' : undefined}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-800 focus:outline-none focus:ring-1 focus:ring-teal-800"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>Up to 1000 characters</span>
                <span>{brief.notes.length}/1000</span>
              </div>
              {fieldErrors.notes && (
                <p id="brief-notes-error" role="alert" className="text-sm font-medium text-red-800">
                  {fieldErrors.notes}
                </p>
              )}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="contact-heading"
          className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5"
        >
          <div className="space-y-1.5">
            <h3 id="contact-heading" className="text-lg font-semibold text-slate-950">
              Sample Contact Details
            </h3>
            <p className="text-sm text-amber-950 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2">
              Use fictional details only. Submissions are stored only by this assessment prototype
              and are never sent to Cynbit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="block text-sm font-semibold text-slate-900">
                Full name <span className="font-normal text-slate-600">(Required)</span>
              </label>
              <input
                id="contact-name"
                type="text"
                maxLength={80}
                value={contact.name}
                onChange={(e) => handleContactField('name', e.target.value)}
                placeholder="e.g. Alex Rivera"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-800 focus:outline-none focus:ring-1 focus:ring-teal-800"
              />
              {fieldErrors.name && (
                <p id="contact-name-error" role="alert" className="text-sm font-medium text-red-800">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="block text-sm font-semibold text-slate-900">
                Sample email <span className="font-normal text-slate-600">(Required)</span>
              </label>
              <input
                id="contact-email"
                type="email"
                value={contact.email}
                onChange={(e) => handleContactField('email', e.target.value)}
                placeholder="alex@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'contact-email-error' : 'contact-email-help'}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-800 focus:outline-none focus:ring-1 focus:ring-teal-800"
              />
              <p id="contact-email-help" className="text-xs text-slate-600">
                Must end in @example.com, @example.org, @example.net, or .test (e.g.{' '}
                <span className="font-mono">alex@example.com</span>).
              </p>
              {fieldErrors.email && (
                <p id="contact-email-error" role="alert" className="text-sm font-medium text-red-800">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="contact-company" className="block text-sm font-semibold text-slate-900">
                Company <span className="font-normal text-slate-600">(Optional)</span>
              </label>
              <input
                id="contact-company"
                type="text"
                maxLength={120}
                value={contact.company}
                onChange={(e) => handleContactField('company', e.target.value)}
                placeholder="e.g. Sample Trading Co"
                aria-invalid={Boolean(fieldErrors.company)}
                aria-describedby={fieldErrors.company ? 'contact-company-error' : undefined}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-800 focus:outline-none focus:ring-1 focus:ring-teal-800"
              />
              {fieldErrors.company && (
                <p
                  id="contact-company-error"
                  role="alert"
                  className="text-sm font-medium text-red-800"
                >
                  {fieldErrors.company}
                </p>
              )}
            </div>
          </div>

          <div className="sr-only" aria-hidden="true">
            <label htmlFor="website-honeypot">Website</label>
            <input
              id="website-honeypot"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setFieldErrors((prev) => ({ ...prev, consent: undefined }));
                  setConsent(e.target.checked);
                }}
                aria-invalid={Boolean(fieldErrors.consent)}
                aria-describedby={fieldErrors.consent ? 'consent-error' : undefined}
                className="mt-0.5 h-4 w-4 shrink-0 accent-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
              />
              <span className="text-sm text-slate-800 leading-snug">
                I understand this is an unofficial assessment prototype, my answers and sample
                details will be stored in a demonstration database, and nothing is sent to Cynbit.
              </span>
            </label>
            {fieldErrors.consent && (
              <p id="consent-error" role="alert" className="text-sm font-medium text-red-800">
                {fieldErrors.consent}
              </p>
            )}
          </div>

          {hasUncertainOutcome && editedAfterUncertainError && (
            <div
              role="status"
              className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-2 text-sm text-amber-950"
            >
              <p className="font-semibold">Previous submission outcome was uncertain</p>
              <p>
                Because you edited your details after a network or server timeout, retrying will
                reuse the previous submission ID (keeping any record already saved) unless you start
                a fresh submission ID.
              </p>
              <button
                type="button"
                onClick={onResetSubmissionId}
                className="rounded-md border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer"
              >
                Use a new submission ID for these changes
              </button>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 space-y-1"
            >
              <p className="font-semibold">Submission failed</p>
              <p>{submitError}</p>
            </div>
          )}

          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-teal-800 px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-teal-900 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 cursor-pointer"
            >
              {isSubmitting
                ? 'Submitting sample inquiry...'
                : submitError
                  ? 'Retry sample inquiry'
                  : 'Submit sample inquiry'}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
