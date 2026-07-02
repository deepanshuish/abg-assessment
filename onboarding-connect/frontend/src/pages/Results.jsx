import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';

function AnswerRow({ response }) {
  const q = response.questions;
  if (!q) return null;
  const isReflection = q.question_type === 'reflection';
  const isCorrect = response.is_correct;

  let containerCls = 'rounded-xl border p-4 text-sm ';
  if (isReflection)  containerCls += 'bg-[#EEF2FF] border-[#C7D2FE]';
  else if (isCorrect) containerCls += 'bg-[#ECFDF5] border-[#A7F3D0]';
  else               containerCls += 'bg-[#FFFBEB] border-[#FDE68A]';

  return (
    <div className={containerCls}>
      <div className="flex items-start gap-3">
        <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold ${
          isReflection ? 'bg-[#003087] text-white' :
          isCorrect ? 'bg-[#059669] text-white' :
          'bg-[#D97706] text-white'
        }`}>
          {isReflection ? '?' : isCorrect ? '✓' : '~'}
        </span>
        <div className="flex-1">
          <p className="font-medium text-[#1A1A1A] leading-snug">{q.question_text}</p>
          <p className="mt-1 text-[#6B6B6B] text-sm">
            <span className="font-medium">Your answer: </span>
            {response.selected_answer || '—'}
          </p>
          {!isReflection && !isCorrect && q.correct_answer && (
            <p className="text-[#059669] text-sm">
              <span className="font-medium">Correct: </span>
              {q.correct_answer}
            </p>
          )}
          {q.explanation && (
            <p className="mt-1.5 text-[#6B6B6B] text-sm italic">{q.explanation}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Results() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/participant/sessions/${sessionId}/result`)
      .then(r => setData(r.data))
      .catch(e => setError(e.response?.data?.error || 'Could not load results'))
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
      <div className="w-7 h-7 border-2 border-[#003087] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-[#6B6B6B] text-sm">{error}</p>
        <button
          onClick={() => navigate('/home')}
          className="mt-4 px-4 py-2 bg-[#003087] text-white rounded-lg text-sm hover:bg-[#002070] transition"
        >
          Back to Home
        </button>
      </div>
    </div>
  );

  const { responses, summary } = data;

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <header className="bg-white border-b border-[#E5E5E5] px-4 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate('/home')}
          className="text-sm text-[#6B6B6B] hover:text-[#1A1A1A] transition"
        >
          ← Home
        </button>
        <span className="text-sm font-medium text-[#1A1A1A]">Session results</span>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* Score summary */}
        <div className="bg-white border border-[#E5E5E5] rounded-xl p-6 text-center">
          <p className="text-5xl font-black text-[#003087]">
            {summary.correct}/{summary.total}
          </p>
          <p className="text-[#6B6B6B] text-sm mt-1">correct answers</p>

          {summary.rank && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-[#EEF2FF] rounded-full">
              <span className="text-sm font-bold text-[#003087]">#{summary.rank}</span>
              <span className="text-xs text-[#6B6B6B]">overall rank</span>
              {summary.is_top_candidate && (
                <span className="text-xs font-bold bg-[#F4B400] text-[#003087] px-2 py-0.5 rounded-full">TOP 5</span>
              )}
            </div>
          )}
        </div>

        {/* All answers */}
        <div className="space-y-3">
          {responses.map(r => <AnswerRow key={r.id} response={r} />)}
        </div>

        <button
          onClick={() => navigate('/home')}
          className="w-full py-3 bg-[#003087] hover:bg-[#002070] text-white font-medium rounded-lg transition"
          style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
        >
          Back to Home
        </button>
      </main>
    </div>
  );
}
