import { DISCLAIMER_TEXT, PROJECT_NAME } from '@cynbit/shared';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs sm:text-sm text-amber-950">
        {DISCLAIMER_TEXT}
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <section className="max-w-xl w-full bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8 space-y-4">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {PROJECT_NAME}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Project scaffold is ready. The guided discovery flow will be built incrementally in upcoming phases.
          </p>
        </section>
      </main>
    </div>
  );
}
