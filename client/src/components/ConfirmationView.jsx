import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CopyIcon } from './Icons.jsx';

export default function ConfirmationView({ referenceId, onStartNew }) {
  const [copied, setCopied] = useState(false);
  const headingRef = useRef(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(referenceId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800">
          <CheckIcon className="h-5 w-5" />
        </span>
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-900">
            Sample Inquiry Saved
          </p>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl sm:text-3xl font-bold text-slate-950 focus:outline-none"
          >
            Your demonstration inquiry is recorded
          </h2>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-600">
            Reference ID
          </p>
          <p className="text-xl sm:text-2xl font-mono font-bold text-slate-950 tracking-wide mt-0.5">
            {referenceId}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 cursor-pointer self-start sm:self-auto"
        >
          {copied ? <CheckIcon className="h-4 w-4 text-teal-800" /> : <CopyIcon className="h-4 w-4 text-slate-600" />}
          <span>{copied ? 'Copied' : 'Copy reference ID'}</span>
        </button>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 space-y-1.5">
        <p className="font-semibold">Demonstration notice</p>
        <p>
          This sample inquiry was saved only in this prototype&apos;s demonstration database.
          Nothing has been sent to Cynbit, and no one will reply or follow up.
        </p>
      </div>

      <div className="pt-2 border-t border-slate-200">
        <button
          type="button"
          onClick={onStartNew}
          className="rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 cursor-pointer"
        >
          Start a new discovery
        </button>
      </div>
    </section>
  );
}
