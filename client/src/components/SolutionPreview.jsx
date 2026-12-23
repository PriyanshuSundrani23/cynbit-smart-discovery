import { CheckIcon, OptionBadgeIcon } from './Icons.jsx';

function ArrowDownIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        d="M10 3a.75.75 0 0 1 .75.75v10.638l3.96-4.158a.75.75 0 1 1 1.08 1.04l-5.25 5.5a.75.75 0 0 1-1.08 0l-5.25-5.5a.75.75 0 1 1 1.08-1.04l3.96 4.158V3.75A.75.75 0 0 1 10 3Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function WorkflowColumn({ title, steps, variant }) {
  const isProposed = variant === 'proposed';

  return (
    <div
      className={`rounded-lg border p-4 space-y-3 ${
        isProposed ? 'border-teal-200 bg-teal-50/40' : 'border-slate-200 bg-slate-50/70'
      }`}
    >
      <p
        className={`text-xs font-semibold uppercase tracking-wider ${
          isProposed ? 'text-teal-900' : 'text-slate-600'
        }`}
      >
        {title}
      </p>

      <ol className="space-y-1.5">
        {steps.map((stepLabel, index) => (
          <li key={`${index}-${stepLabel}`} className="space-y-1.5">
            <div
              className={`rounded-md border px-3 py-2 text-sm font-medium flex items-center gap-2.5 ${
                isProposed
                  ? 'border-teal-200 bg-white text-slate-900'
                  : 'border-slate-200 bg-white text-slate-800'
              }`}
            >
              <span
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  isProposed ? 'bg-teal-800 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {index + 1}
              </span>
              <span>{stepLabel}</span>
            </div>

            {index < steps.length - 1 && (
              <div className="flex justify-center" aria-hidden="true">
                <ArrowDownIcon
                  className={`h-4 w-4 ${isProposed ? 'text-teal-700' : 'text-slate-400'}`}
                />
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function SolutionPreview({ solutionPreview, onRefreshRecommendation, isRefreshing }) {
  if (!solutionPreview) {
    return (
      <section
        aria-labelledby="solution-preview-missing"
        className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div className="space-y-1">
          <h3 id="solution-preview-missing" className="text-base font-semibold text-slate-950">
            Solution Preview
          </h3>
          <p className="text-sm text-slate-600">
            This saved session was created before the solution preview was added. Regenerate your
            recommendation to view it (your edited brief will be kept).
          </p>
        </div>
        {onRefreshRecommendation && (
          <button
            type="button"
            onClick={onRefreshRecommendation}
            disabled={isRefreshing}
            className="shrink-0 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 cursor-pointer"
          >
            {isRefreshing ? 'Loading preview...' : 'Load solution preview'}
          </button>
        )}
      </section>
    );
  }

  return (
    <section
      aria-labelledby="solution-preview-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6"
    >
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-900">
          What your solution could look like
        </p>
        <h3 id="solution-preview-heading" className="text-xl sm:text-2xl font-bold text-slate-950">
          {solutionPreview.title}
        </h3>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          {solutionPreview.description}
        </p>
      </div>

      <div className="space-y-3 pt-4 border-t border-slate-200">
        <h4 className="text-sm font-semibold text-slate-950">What it could include</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {solutionPreview.capabilities.map((cap) => (
            <div
              key={cap.title}
              className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 flex items-start gap-3"
            >
              <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-teal-100 text-teal-800">
                <OptionBadgeIcon className="h-3.5 w-3.5" />
              </span>
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-slate-900">{cap.title}</p>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {cap.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-slate-200">
        <h4 className="text-sm font-semibold text-slate-950">How your workflow could change</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <WorkflowColumn
            title="Current workflow"
            steps={solutionPreview.currentWorkflow}
            variant="current"
          />
          <WorkflowColumn
            title="Potential workflow"
            steps={solutionPreview.proposedWorkflow}
            variant="proposed"
          />
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-slate-200">
        <h4 className="text-sm font-semibold text-slate-950">Potential business benefits</h4>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {solutionPreview.benefits.map((benefit) => (
            <li key={benefit} className="flex items-start gap-2.5 text-sm text-slate-800">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                <CheckIcon className="h-3.5 w-3.5" />
              </span>
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-slate-600 pt-3 border-t border-slate-200">
        This is an illustrative solution direction based on your answers. Actual features,
        integrations, feasibility, costs, and implementation would be determined during a discovery
        call.
      </p>
    </section>
  );
}
