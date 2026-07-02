import { useState, useEffect, useRef } from 'react';
import api from '../api/client';

export function useAssessment(sessionId) {
  const [questions, setQuestions] = useState([]);
  const [session, setSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [feedback, setFeedback] = useState(null); // { is_correct, correct_answer, explanation }
  const [phase, setPhase] = useState('loading'); // loading | answering | explaining | completing | done | error
  const [completionData, setCompletionData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [timedOut, setTimedOut] = useState(false);

  const questionStartRef = useRef(null);
  const answeredRef = useRef(new Set()); // question IDs already answered
  const pendingCompleteRef = useRef(false);

  useEffect(() => {
    api.get(`/participant/sessions/${sessionId}/start`)
      .then(({ data }) => {
        setSession(data.session);
        setQuestions(data.questions);
        questionStartRef.current = new Date();
        setPhase('answering');
      })
      .catch(err => {
        setErrorMsg(err.response?.data?.error || 'Could not load session');
        setPhase('error');
      });
  }, [sessionId]);

  async function submitAnswer(questionId, selectedAnswer) {
    if (answeredRef.current.has(questionId)) return;
    answeredRef.current.add(questionId);

    const startedAt = questionStartRef.current?.toISOString();
    const timeTaken = Math.round((Date.now() - (questionStartRef.current?.getTime() || Date.now())) / 1000);

    try {
      const { data } = await api.post('/participant/respond', {
        question_id: questionId,
        session_id: sessionId,
        selected_answer: selectedAnswer,
        time_taken_seconds: timeTaken,
        started_at: startedAt,
      });

      setFeedback({
        is_correct: data.is_correct,
        correct_answer: data.correct_answer,
        explanation: data.explanation,
        selected: selectedAnswer,
      });
      setPhase('explaining');
    } catch (err) {
      // Still advance even if save fails
      setFeedback({ is_correct: null, explanation: null });
      setPhase('explaining');
    }
  }

  function advance() {
    const next = currentIndex + 1;
    if (next >= questions.length) {
      complete();
    } else {
      setCurrentIndex(next);
      setFeedback(null);
      setPhase('answering');
      questionStartRef.current = new Date();
    }
  }

  async function complete(isTimeout = false) {
    if (pendingCompleteRef.current) return;
    pendingCompleteRef.current = true;
    if (isTimeout) setTimedOut(true);
    setPhase('completing');
    try {
      const { data } = await api.post(`/participant/sessions/${sessionId}/complete`);
      setCompletionData(data.leaderboard);
    } catch {}
    setPhase('done');
  }

  function handleTimeout() {
    complete(true);
  }

  const currentQuestion = questions[currentIndex] || null;

  return {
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
  };
}
