import { DISCLAIMER_TEXT, PROJECT_NAME } from '@cynbit/shared';

export default function DisclaimerBanner({ onGoHome, showHomeLink }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div
        role="note"
        aria-label="Prototype disclaimer"
        className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs sm:text-sm font-medium text-amber-950"
      >
        {DISCLAIMER_TEXT}
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-800 text-white text-sm font-bold tracking-tight"
          >
            C
          </span>
          <div className="min-w-0">
            <span className="block font-semibold text-slate-950 text-sm sm:text-base truncate">
              {PROJECT_NAME}
            </span>
          </div>
        </div>

        {showHomeLink && (
          <button
            type="button"
            onClick={onGoHome}
            className="text-sm font-medium text-slate-700 hover:text-slate-950 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 rounded px-1.5 py-1 shrink-0 cursor-pointer"
          >
            Overview
          </button>
        )}
      </div>
    </header>
  );
}
