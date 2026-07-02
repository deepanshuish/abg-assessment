import { useParams, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAssessment } from '../hooks/useAssessment';
import { useTimer } from '../hooks/useTimer';
import Timer from '../components/Timer';
import QuestionCard from '../components/QuestionCard';
import CompletionScreen from '../components/CompletionScreen';

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
      <div className="text-center">
        <div className="w-7 h-7 border-2 border-[#003087] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-[#6B6B6B] text-sm">Loading your session…</p>
      </div>
    </div>
  );
}

function ErrorScreen({ message, onBack }) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4">
      <div className="bg-white border border-[#E5E5E5] rounded-xl p-8 max-w-sm w-full text-center">
        <h2 className="text-base font-semibold text-[#1A1A1A] mb-2">Couldn't open this session</h2>
        <p className="text-[#6B6B6B] text-sm">{message}</p>
        <button
          onClick={onBack}
          className="mt-5 px-5 py-2 bg-[#003087] hover:bg-[#002070] text-white rounded-lg text-sm font-medium transition"
        >
          Go back
        </button>
      </div>
    </div>
  );
}

export default function SessionInteraction() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const {
    session,
    questions,
    currentIndex,
    currentQuestion,
    feedback,
    phase,
    completionData,
    errorMsg,
    timedOut,
    submitAnswer,
    advance,
    handleTimeout,
  } = useAssessment(sessionId);

  const DURATION = (session?.deadline_minutes || 5) * 60;
  const { progress, display, urgency } = useTimer(
    phase === 'answering' || phase === 'explaining' ? DURATION : DURATION,
    handleTimeout
  );

  if (phase === 'loading') return <LoadingScreen />;

  if (phase === 'error') return (
    <ErrorScreen message={errorMsg} onBack={() => navigate('/home')} />
  );

  if (phase === 'done' || phase === 'completing') {
    const answeredQuestions = questions.filter(q => q.question_type !== 'reflection');
    return (
      <CompletionScreen
        timedOut={timedOut}
        summary={{
          correct: completionData?.total_correct ?? 0,
          total: answeredQuestions.length,
          rank: completionData?.rank ?? null,
          total_participants: 0,
          is_top_candidate: completionData?.is_top_candidate ?? false,
          faster_than_pct: null,
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#E8EEF3]">
      <Timer progress={progress} display={display} urgency={urgency} />

      {/* Full-screen conversation scene */}
      <AnimatePresence mode="wait">
        {currentQuestion && (
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            feedback={feedback}
            onAnswer={submitAnswer}
            questionNumber={currentIndex + 1}
            totalQuestions={questions.length}
          />
        )}
      </AnimatePresence>

      {/* Floating advance button */}
      {phase === 'explaining' && (
        <div className="fixed bottom-6 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none">
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={advance}
            className="pointer-events-auto px-10 py-3.5 bg-[#003087] hover:bg-[#002070] text-white font-semibold rounded-full transition"
            style={{ boxShadow: '0 8px 24px rgba(0,48,135,0.35)' }}
          >
            {currentIndex + 1 >= questions.length ? 'See my results →' : 'Continue →'}
          </motion.button>
        </div>
      )}
    </div>
  );
}
