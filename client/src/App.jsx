import { useEffect, useState } from 'react';
import ConfirmationView from './components/ConfirmationView.jsx';
import DisclaimerBanner from './components/DisclaimerBanner.jsx';
import LandingPage from './components/LandingPage.jsx';
import Questionnaire from './components/Questionnaire.jsx';
import ResultsView from './components/ResultsView.jsx';
import { clearSavedState, loadSavedState, saveState } from './utils/storage.js';

const INITIAL_ANSWERS = {
  problems: [],
  tools: [],
  audience: '',
  industry: '',
  description: '',
  timeline: '',
  budget: '',
};

const EMPTY_BRIEF = {
  title: '',
  summary: '',
  notes: '',
};

function createSubmissionId() {
  return crypto.randomUUID();
}

function getInitialState() {
  const saved = loadSavedState();
  if (!saved) {
    return {
      view: 'landing',
      step: 1,
      answers: INITIAL_ANSWERS,
      result: null,
      brief: EMPTY_BRIEF,
      briefEdited: false,
      answersChangedSinceEdit: false,
      submissionId: createSubmissionId(),
      submittedReferenceId: '',
    };
  }

  if (saved.view === 'confirmed' && saved.submittedReferenceId) {
    return {
      view: 'confirmed',
      step: 1,
      answers: INITIAL_ANSWERS,
      result: null,
      brief: EMPTY_BRIEF,
      briefEdited: false,
      answersChangedSinceEdit: false,
      submissionId: createSubmissionId(),
      submittedReferenceId: saved.submittedReferenceId,
    };
  }

  return {
    view: ['landing', 'questionnaire', 'results'].includes(saved.view) ? saved.view : 'landing',
    step: Number.isInteger(saved.step) && saved.step >= 1 && saved.step <= 4 ? saved.step : 1,
    answers: { ...INITIAL_ANSWERS, ...(saved.answers || {}) },
    result: saved.result || null,
    brief: saved.brief ? { ...EMPTY_BRIEF, ...saved.brief } : EMPTY_BRIEF,
    briefEdited: Boolean(saved.briefEdited),
    answersChangedSinceEdit: Boolean(saved.answersChangedSinceEdit),
    submissionId: saved.submissionId || createSubmissionId(),
    submittedReferenceId: '',
  };
}

export default function App() {
  const [initial] = useState(getInitialState);
  const [view, setView] = useState(initial.view);
  const [step, setStep] = useState(initial.step);
  const [answers, setAnswers] = useState(initial.answers);
  const [result, setResult] = useState(initial.result);
  const [brief, setBrief] = useState(initial.brief);
  const [briefEdited, setBriefEdited] = useState(initial.briefEdited);
  const [answersChangedSinceEdit, setAnswersChangedSinceEdit] = useState(
    initial.answersChangedSinceEdit,
  );
  const [submissionId, setSubmissionId] = useState(initial.submissionId);
  const [submittedReferenceId, setSubmittedReferenceId] = useState(initial.submittedReferenceId);

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [hasUncertainOutcome, setHasUncertainOutcome] = useState(false);
  const [editedAfterUncertainError, setEditedAfterUncertainError] = useState(false);

  useEffect(() => {
    if (view === 'confirmed' && submittedReferenceId) {
      saveState({ view: 'confirmed', submittedReferenceId });
      return;
    }

    saveState({
      view,
      step,
      answers,
      result,
      brief,
      briefEdited,
      answersChangedSinceEdit,
      submissionId,
    });
  }, [
    view,
    step,
    answers,
    result,
    brief,
    briefEdited,
    answersChangedSinceEdit,
    submissionId,
    submittedReferenceId,
  ]);

  const hasSavedProgress =
    answers.problems.length > 0 ||
    answers.tools.length > 0 ||
    Boolean(answers.audience || answers.timeline || answers.industry || answers.description);

  async function handleSubmitAnswers(validatedAnswers) {
    if (isLoading) return;
    setIsLoading(true);
    setApiError('');

    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: validatedAnswers }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          data?.error?.message ||
          (response.status === 429
            ? 'Too many requests. Please wait a few minutes and try again.'
            : 'Unable to generate your recommendation. Please try again.');
        setApiError(message);
        return;
      }

      setResult(data);
      if (briefEdited) {
        setAnswersChangedSinceEdit(true);
      } else {
        setBrief(data.brief);
        setAnswersChangedSinceEdit(false);
      }
      setView('results');
    } catch {
      setApiError('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleBriefChange(nextBrief) {
    setBrief(nextBrief);
    setBriefEdited(true);
    if (hasUncertainOutcome) {
      setEditedAfterUncertainError(true);
    }
  }

  function handleRegenerateBrief() {
    if (!result?.brief) return;
    setBrief(result.brief);
    setBriefEdited(false);
    setAnswersChangedSinceEdit(false);
    if (hasUncertainOutcome) {
      setEditedAfterUncertainError(true);
    }
  }

  async function handleSubmitInquiry({ brief: validatedBrief, contact, consent, website }) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError('');

    const payloadAnswers = {
      problems: answers.problems,
      tools: answers.tools,
      audience: answers.audience,
      industry: answers.industry.trim(),
      description: answers.description.trim(),
      timeline: answers.timeline,
      ...(answers.budget ? { budget: answers.budget } : {}),
    };

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId,
          answers: payloadAnswers,
          brief: validatedBrief,
          contact,
          consent,
          website,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status >= 500) {
          setHasUncertainOutcome(true);
        }
        const message =
          data?.error?.message ||
          (response.status === 429
            ? 'Too many submission attempts. Please wait a few minutes and try again.'
            : 'Unable to submit your sample inquiry. Please try again.');
        setSubmitError(message);
        return;
      }

      setSubmittedReferenceId(data.referenceId);
      setAnswers(INITIAL_ANSWERS);
      setResult(null);
      setBrief(EMPTY_BRIEF);
      setBriefEdited(false);
      setAnswersChangedSinceEdit(false);
      setHasUncertainOutcome(false);
      setEditedAfterUncertainError(false);
      setStep(1);
      setView('confirmed');
    } catch {
      setHasUncertainOutcome(true);
      setSubmitError('Network error. Your work is preserved — please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStartNewDiscovery() {
    clearSavedState();
    setAnswers(INITIAL_ANSWERS);
    setResult(null);
    setBrief(EMPTY_BRIEF);
    setBriefEdited(false);
    setAnswersChangedSinceEdit(false);
    setSubmissionId(createSubmissionId());
    setSubmittedReferenceId('');
    setApiError('');
    setSubmitError('');
    setHasUncertainOutcome(false);
    setEditedAfterUncertainError(false);
    setStep(1);
    setView('landing');
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <DisclaimerBanner
        showHomeLink={view !== 'landing' && view !== 'confirmed'}
        onGoHome={() => {
          setApiError('');
          setSubmitError('');
          setView('landing');
        }}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {view === 'landing' && (
          <LandingPage
            hasSavedProgress={hasSavedProgress}
            onStart={() => {
              setApiError('');
              setView('questionnaire');
            }}
          />
        )}

        {view === 'questionnaire' && (
          <Questionnaire
            step={step}
            answers={answers}
            onChangeAnswers={setAnswers}
            onStepChange={(nextStep) => {
              setApiError('');
              setStep(nextStep);
            }}
            onBackToLanding={() => {
              setApiError('');
              setView('landing');
            }}
            onSubmit={handleSubmitAnswers}
            isLoading={isLoading}
            apiError={apiError}
          />
        )}

        {view === 'results' && result && (
          <ResultsView
            answers={answers}
            result={result}
            brief={brief}
            briefEdited={briefEdited}
            answersChangedSinceEdit={answersChangedSinceEdit}
            onBriefChange={handleBriefChange}
            onRegenerateBrief={handleRegenerateBrief}
            onEditAnswers={() => {
              setSubmitError('');
              setStep(4);
              setView('questionnaire');
            }}
            onSubmitInquiry={handleSubmitInquiry}
            isSubmitting={isSubmitting}
            submitError={submitError}
            hasUncertainOutcome={hasUncertainOutcome}
            editedAfterUncertainError={editedAfterUncertainError}
            onResetSubmissionId={() => {
              setSubmissionId(createSubmissionId());
              setHasUncertainOutcome(false);
              setEditedAfterUncertainError(false);
              setSubmitError('');
            }}
            onRefreshRecommendation={() => {
              const payloadAnswers = {
                problems: answers.problems,
                tools: answers.tools,
                audience: answers.audience,
                industry: answers.industry.trim(),
                description: answers.description.trim(),
                timeline: answers.timeline,
                ...(answers.budget ? { budget: answers.budget } : {}),
              };
              handleSubmitAnswers(payloadAnswers);
            }}
            isRefreshing={isLoading}
          />
        )}

        {view === 'confirmed' && submittedReferenceId && (
          <ConfirmationView
            referenceId={submittedReferenceId}
            onStartNew={handleStartNewDiscovery}
          />
        )}
      </main>
    </div>
  );
}
