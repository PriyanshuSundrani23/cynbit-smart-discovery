import { ArrowRightIcon, CheckIcon, ExternalLinkIcon } from './Icons.jsx';

const STEPS_OVERVIEW = [
  {
    number: '1',
    title: 'Challenges',
    detail: 'Pick one or two everyday business bottlenecks in plain language.',
  },
  {
    number: '2',
    title: 'Current tools',
    detail: 'Share whether you rely on paper, spreadsheets, chat apps, or software.',
  },
  {
    number: '3',
    title: 'Audience & context',
    detail: 'Note who will use the solution and optional background.',
  },
  {
    number: '4',
    title: 'Timeline & budget',
    detail: 'Set a rough timeframe and optional budget bracket.',
  },
];

const OUTCOMES = [
  {
    title: 'Suggested service direction',
    detail: 'A clear starting point with plain-language reasons tied to your answers.',
  },
  {
    title: 'Discovery call questions',
    detail: 'Practical questions to help you prepare for a technical conversation.',
  },
  {
    title: 'Editable project brief',
    detail: 'A structured summary you can refine in your own words before submitting.',
  },
];

export default function LandingPage({ onStart, hasSavedProgress }) {
  return (
    <div className="space-y-10">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-900">
            Guided Project Discovery
          </p>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 leading-tight">
            Describe your business problem before choosing a technology
          </h1>

          <p className="text-slate-700 text-base sm:text-lg leading-relaxed">
            Small business owners often know what slows their team down without knowing whether
            they need automation, custom software, or online visibility work. This four-step guide
            turns everyday challenges into a clear project brief.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-800 px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 transition-colors cursor-pointer"
            >
              <span>
                {hasSavedProgress ? 'Continue my project brief' : 'Help me describe my project'}
              </span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>

            <a
              href="https://www.cynbit.in/contact"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3.5 text-sm font-medium text-slate-800 hover:bg-slate-50 hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 transition-colors"
            >
              <span>I already know what to write</span>
              <ExternalLinkIcon className="h-4 w-4 text-slate-500 shrink-0" />
            </a>
          </div>

          <p className="text-xs sm:text-sm text-slate-600">
            Takes 2–3 minutes. Selecting &ldquo;I already know what to write&rdquo; leaves this
            prototype for Cynbit&apos;s public contact page and sends no data.
          </p>
        </div>

        <aside
          aria-labelledby="outcomes-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4"
        >
          <h2 id="outcomes-heading" className="text-base font-semibold text-slate-950">
            What you receive at the end
          </h2>
          <ul className="space-y-3.5">
            {OUTCOMES.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section aria-labelledby="how-it-works-heading" className="space-y-4 pt-2 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <h2 id="how-it-works-heading" className="text-lg font-semibold text-slate-950">
            Four-step discovery flow
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            You can move back and forth at any time without losing your answers.
          </p>
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS_OVERVIEW.map((item) => (
            <li
              key={item.number}
              className="bg-white border border-slate-200 rounded-lg p-4 space-y-2"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-900 text-white text-xs font-semibold">
                  {item.number}
                </span>
                <h3 className="text-sm font-semibold text-slate-950">{item.title}</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
