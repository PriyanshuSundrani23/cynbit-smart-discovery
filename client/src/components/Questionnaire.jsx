import { useEffect, useRef, useState } from 'react';
import {
  AUDIENCE_OPTIONS,
  BUDGET_OPTIONS,
  PROBLEM_OPTIONS,
  TIMELINE_OPTIONS,
  TOOL_OPTIONS,
  answersSchema,
} from '@cynbit/shared';
import { CheckIcon } from './Icons.jsx';

const STAGES = [
  { number: 1, label: 'Challenges', heading: 'What would you like to improve?' },
  { number: 2, label: 'Tools', heading: 'What do you use today?' },
  { number: 3, label: 'Audience', heading: 'Who is this for?' },
  { number: 4, label: 'Timeline', heading: 'Timing and budget' },
];

function OptionCard({ type, name, value, label, checked, onChange, describedBy }) {
  return (
    <label
      className={`flex items-start gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
        checked
          ? 'border-teal-800 bg-teal-50/70 ring-1 ring-teal-800'
          : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50/60'
      }`}
    >
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        aria-describedby={describedBy}
        className="mt-0.5 h-4 w-4 shrink-0 accent-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
      />
      <span className="flex-1 text-sm text-slate-900 font-medium leading-snug">{label}</span>
      {checked && (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-900 bg-teal-100 border border-teal-300 px-2 py-0.5 rounded shrink-0">
          <CheckIcon className="h-3 w-3" />
          <span>Selected</span>
        </span>
      )}
    </label>
  );
}

export default function Questionnaire({
  step,
  answers,
  onChangeAnswers,
  onStepChange,
  onBackToLanding,
  onSubmit,
  isLoading,
  apiError,
}) {
  const [errors, setErrors] = useState({});
  const headingRef = useRef(null);

  useEffect(() => {
    setErrors({});
    headingRef.current?.focus();
  }, [step]);

  function toggleProblem(option) {
    setErrors({});
    const current = answers.problems;
    const exists = current.includes(option.value);

    if (exists) {
      onChangeAnswers({ ...answers, problems: current.filter((v) => v !== option.value) });
      return;
    }

    if (option.exclusive) {
      onChangeAnswers({ ...answers, problems: [option.value] });
      return;
    }

    const withoutExclusive = current.filter(
      (v) => !PROBLEM_OPTIONS.find((o) => o.value === v)?.exclusive,
    );

    if (withoutExclusive.length >= 2) {
      setErrors({ problems: 'You can select up to 2 problems. Uncheck one to choose another.' });
      return;
    }

    onChangeAnswers({ ...answers, problems: [...withoutExclusive, option.value] });
  }

  function toggleTool(option) {
    setErrors({});
    const current = answers.tools;
    const exists = current.includes(option.value);

    if (exists) {
      onChangeAnswers({ ...answers, tools: current.filter((v) => v !== option.value) });
      return;
    }

    if (option.exclusive) {
      onChangeAnswers({ ...answers, tools: [option.value] });
      return;
    }

    const withoutExclusive = current.filter(
      (v) => !TOOL_OPTIONS.find((o) => o.value === v)?.exclusive,
    );
    onChangeAnswers({ ...answers, tools: [...withoutExclusive, option.value] });
  }

  function validateCurrentStep() {
    const nextErrors = {};

    if (step === 1) {
      const result = answersSchema.shape.problems.safeParse(answers.problems);
      if (!result.success) {
        nextErrors.problems = result.error.issues[0]?.message || 'Select 1 or 2 problems.';
      }
    } else if (step === 2) {
      const result = answersSchema.shape.tools.safeParse(answers.tools);
      if (!result.success) {
        nextErrors.tools = result.error.issues[0]?.message || 'Select at least 1 tool option.';
      }
    } else if (step === 3) {
      if (!answers.audience) {
        nextErrors.audience = 'Select who this is for.';
      }
      const industryCheck = answersSchema.shape.industry.safeParse(answers.industry);
      if (!industryCheck.success) {
        nextErrors.industry = industryCheck.error.issues[0]?.message;
      }
      const descCheck = answersSchema.shape.description.safeParse(answers.description);
      if (!descCheck.success) {
        nextErrors.description = descCheck.error.issues[0]?.message;
      }
    } else if (step === 4) {
      if (!answers.timeline) {
        nextErrors.timeline = 'Select a target timeline.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleNext(e) {
    e.preventDefault();
    if (isLoading) return;
    if (!validateCurrentStep()) return;

    if (step < 4) {
      onStepChange(step + 1);
      return;
    }

    const payload = {
      problems: answers.problems,
      tools: answers.tools,
      audience: answers.audience,
      industry: answers.industry.trim(),
      description: answers.description.trim(),
      timeline: answers.timeline,
      ...(answers.budget ? { budget: answers.budget } : {}),
    };

    const fullCheck = answersSchema.safeParse(payload);
    if (!fullCheck.success) {
      setErrors({ form: fullCheck.error.issues[0]?.message || 'Please review your answers.' });
      return;
    }

    onSubmit(fullCheck.data);
  }

  function handleBack() {
    if (isLoading) return;
    if (step === 1) {
      onBackToLanding();
    } else {
      onStepChange(step - 1);
    }
  }

  const currentStage = STAGES[step - 1];
  const hasExclusiveProblem = answers.problems.includes('not_sure');

  return (
    <form
      onSubmit={handleNext}
      noValidate
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8 shadow-sm space-y-6"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-medium text-slate-600">
          <span>Step {step} of 4</span>
          <span>{currentStage.label}</span>
        </div>

        <nav aria-label="Questionnaire stages">
          <ol className="grid grid-cols-4 gap-2">
            {STAGES.map((stage) => {
              const isCompleted = stage.number < step;
              const isCurrent = stage.number === step;

              return (
                <li
                  key={stage.number}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`rounded-lg border px-2.5 py-2 transition-colors ${
                    isCurrent
                      ? 'border-teal-800 bg-teal-50 text-teal-950'
                      : isCompleted
                        ? 'border-slate-300 bg-slate-100 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                        isCurrent
                          ? 'bg-teal-800 text-white'
                          : isCompleted
                            ? 'bg-slate-800 text-white'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isCompleted ? <CheckIcon className="h-3 w-3" /> : stage.number}
                    </span>
                    <span className="text-xs font-semibold truncate">{stage.label}</span>
                  </div>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-xl sm:text-2xl font-bold text-slate-950 focus:outline-none"
      >
        {currentStage.heading}
      </h2>

      {step === 1 && (
        <fieldset className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <legend className="text-sm text-slate-700">
              Required — choose 1 or 2 challenges. Selecting &ldquo;Not sure&rdquo; clears other
              choices.
            </legend>
            <span className="inline-flex items-center self-start sm:self-auto rounded-md bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-800 shrink-0">
              {hasExclusiveProblem
                ? 'Exclusive option selected'
                : `${answers.problems.length} of 2 selected`}
            </span>
          </div>

          {errors.problems && (
            <p
              id="problems-error"
              role="alert"
              className="text-sm font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
            >
              {errors.problems}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PROBLEM_OPTIONS.map((option) => (
              <OptionCard
                key={option.value}
                type="checkbox"
                name="problems"
                value={option.value}
                label={option.label}
                checked={answers.problems.includes(option.value)}
                onChange={() => toggleProblem(option)}
                describedBy={errors.problems ? 'problems-error' : undefined}
              />
            ))}
          </div>
        </fieldset>
      )}

      {step === 2 && (
        <fieldset className="space-y-3">
          <legend className="text-sm text-slate-700">
            Required — choose 1 or more tools. Selecting &ldquo;Nothing yet&rdquo; or &ldquo;Not
            sure&rdquo; clears other choices.
          </legend>

          {errors.tools && (
            <p
              id="tools-error"
              role="alert"
              className="text-sm font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
            >
              {errors.tools}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {TOOL_OPTIONS.map((option) => (
              <OptionCard
                key={option.value}
                type="checkbox"
                name="tools"
                value={option.value}
                label={option.label}
                checked={answers.tools.includes(option.value)}
                onChange={() => toggleTool(option)}
                describedBy={errors.tools ? 'tools-error' : undefined}
              />
            ))}
          </div>
        </fieldset>
      )}

      {step === 3 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <fieldset className="lg:col-span-5 space-y-3">
            <legend className="text-sm font-semibold text-slate-900">
              Who will use this? <span className="font-normal text-slate-600">(Required)</span>
            </legend>
            {errors.audience && (
              <p
                id="audience-error"
                role="alert"
                className="text-sm font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {errors.audience}
              </p>
            )}
            <div className="space-y-2.5">
              {AUDIENCE_OPTIONS.map((option) => (
                <OptionCard
                  key={option.value}
                  type="radio"
                  name="audience"
                  value={option.value}
                  label={option.label}
                  checked={answers.audience === option.value}
                  onChange={() => {
                    setErrors((prev) => ({ ...prev, audience: undefined }));
                    onChangeAnswers({ ...answers, audience: option.value });
                  }}
                  describedBy={errors.audience ? 'audience-error' : undefined}
                />
              ))}
            </div>
          </fieldset>

          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="industry-input" className="block text-sm font-semibold text-slate-900">
                Industry <span className="font-normal text-slate-600">(Optional)</span>
              </label>
              <input
                id="industry-input"
                type="text"
                maxLength={80}
                value={answers.industry}
                onChange={(e) => onChangeAnswers({ ...answers, industry: e.target.value })}
                placeholder="e.g. Retail, Clinic, Property management"
                aria-invalid={Boolean(errors.industry)}
                aria-describedby={errors.industry ? 'industry-error' : 'industry-help'}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-800 focus:outline-none focus:ring-1 focus:ring-teal-800"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span id="industry-help">Up to 80 characters</span>
                <span>{answers.industry.length}/80</span>
              </div>
              {errors.industry && (
                <p id="industry-error" role="alert" className="text-sm font-medium text-red-800">
                  {errors.industry}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="description-input"
                className="block text-sm font-semibold text-slate-900"
              >
                Describe a recent time this caused trouble{' '}
                <span className="font-normal text-slate-600">(Optional)</span>
              </label>
              <p
                id="description-warning"
                className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5"
              >
                Do not enter real personal or confidential information.
              </p>
              <textarea
                id="description-input"
                rows={5}
                maxLength={1000}
                value={answers.description}
                onChange={(e) => onChangeAnswers({ ...answers, description: e.target.value })}
                placeholder="Example: Staff copy order details from chat messages into a spreadsheet every evening."
                aria-invalid={Boolean(errors.description)}
                aria-describedby="description-warning"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-800 focus:outline-none focus:ring-1 focus:ring-teal-800"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>Up to 1000 characters</span>
                <span>{answers.description.length}/1000</span>
              </div>
              {errors.description && (
                <p role="alert" className="text-sm font-medium text-red-800">
                  {errors.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-slate-900">
              Target timeline <span className="font-normal text-slate-600">(Required)</span>
            </legend>
            {errors.timeline && (
              <p
                id="timeline-error"
                role="alert"
                className="text-sm font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {errors.timeline}
              </p>
            )}
            <div className="space-y-2.5">
              {TIMELINE_OPTIONS.map((option) => (
                <OptionCard
                  key={option.value}
                  type="radio"
                  name="timeline"
                  value={option.value}
                  label={option.label}
                  checked={answers.timeline === option.value}
                  onChange={() => {
                    setErrors((prev) => ({ ...prev, timeline: undefined }));
                    onChangeAnswers({ ...answers, timeline: option.value });
                  }}
                  describedBy={errors.timeline ? 'timeline-error' : undefined}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <legend className="text-sm font-semibold text-slate-900">
                Estimated budget <span className="font-normal text-slate-600">(Optional)</span>
              </legend>
              {answers.budget && (
                <button
                  type="button"
                  onClick={() => onChangeAnswers({ ...answers, budget: '' })}
                  className="text-xs font-medium text-slate-700 underline underline-offset-2 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 rounded px-1 cursor-pointer"
                >
                  Clear budget
                </button>
              )}
            </div>
            <p className="text-xs text-slate-600">
              Illustrative INR ranges, not Cynbit pricing. Budget never affects the recommendation.
            </p>
            <div className="space-y-2.5">
              {BUDGET_OPTIONS.map((option) => (
                <OptionCard
                  key={option.value}
                  type="radio"
                  name="budget"
                  value={option.value}
                  label={option.label}
                  checked={answers.budget === option.value}
                  onChange={() => onChangeAnswers({ ...answers, budget: option.value })}
                />
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {errors.form && (
        <p
          role="alert"
          className="text-sm font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
        >
          {errors.form}
        </p>
      )}

      {apiError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-1 text-sm text-red-900"
        >
          <p className="font-semibold">Could not generate project brief</p>
          <p>{apiError}</p>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={handleBack}
          disabled={isLoading}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 cursor-pointer"
        >
          {step === 1 ? 'Back to overview' : 'Back'}
        </button>

        <button
          type="submit"
          disabled={isLoading}
          className="rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 cursor-pointer"
        >
          {step < 4
            ? 'Continue'
            : isLoading
              ? 'Generating brief...'
              : apiError
                ? 'Try again'
                : 'Generate my project brief'}
        </button>
      </div>
    </form>
  );
}
