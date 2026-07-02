import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

function Stars({ correct, total }) {
  return (
    <div className="flex justify-center gap-1 my-2">
      {Array.from({ length: total }).map((_, i) => (
        <motion.span
          key={i}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: i * 0.08, type: 'spring', stiffness: 300 }}
          className={`text-xl ${i < correct ? 'text-[#F4B400]' : 'text-[#E5E5E5]'}`}
        >
          ★
        </motion.span>
      ))}
    </div>
  );
}

export default function CompletionScreen({ summary, timedOut }) {
  const navigate = useNavigate();
  const { correct, total, rank, total_participants, is_top_candidate, faster_than_pct } = summary || {};

  useEffect(() => {
    if (is_top_candidate) {
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.4 }, colors: ['#F4B400', '#003087', '#fff'] });
    }
  }, [is_top_candidate]);

  function rankMessage() {
    if (is_top_candidate) return { text: "You're among the best in your batch!", color: 'text-[#D97706]' };
    if (rank <= 20) return { text: 'Strong performance — keep it up!', color: 'text-[#059669]' };
    return { text: 'Great effort — every session is a new chance.', color: 'text-[#003087]' };
  }

  const msg = rank ? rankMessage() : null;

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <div className="bg-white border border-[#E5E5E5] rounded-2xl overflow-hidden"
          style={{ boxShadow: '0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.05)' }}
        >
          {/* Header strip */}
          <div className="px-6 py-6 border-b border-[#E5E5E5] text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15, type: 'spring' }}
              className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3"
              style={{ background: timedOut ? '#FEF3C7' : '#ECFDF5' }}
            >
              <span className="text-xl">{timedOut ? '⏱' : '✓'}</span>
            </motion.div>
            <h1 className="text-lg font-semibold text-[#1A1A1A]">
              {timedOut ? "Time's up" : 'Session complete'}
            </h1>
            <p className="text-[#6B6B6B] text-sm mt-1">Great job taking the time to reflect.</p>
          </div>

          <div className="px-6 py-6 space-y-4">
            {/* Stars */}
            {total > 0 && (
              <div className="text-center">
                <p className="text-xs text-[#A0A0A0] uppercase tracking-wide mb-1">Your score</p>
                <Stars correct={correct || 0} total={total} />
                <p className="text-3xl font-black text-[#1A1A1A]">{correct ?? '—'} / {total}</p>
              </div>
            )}

            {/* Speed */}
            {faster_than_pct != null && (
              <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl px-4 py-3 text-center">
                <p className="text-xs text-[#A0A0A0] mb-0.5">Speed vs. your batch</p>
                <p className="text-base font-semibold text-[#003087]">
                  Faster than {faster_than_pct > 0 ? faster_than_pct : 0}% of participants
                </p>
              </div>
            )}

            {/* Rank */}
            {rank && (
              <div className={`rounded-xl border px-4 py-4 text-center ${
                is_top_candidate ? 'bg-[#FFFBEB] border-[#F4B400]/40' : 'bg-[#FAFAFA] border-[#E5E5E5]'
              }`}>
                {is_top_candidate && (
                  <span className="inline-block mb-2 px-2.5 py-0.5 text-xs font-bold bg-[#F4B400] text-[#003087] rounded-full">
                    TOP CANDIDATE
                  </span>
                )}
                <p className="text-3xl font-black text-[#003087]">#{rank}</p>
                <p className="text-sm text-[#A0A0A0]">of {total_participants} participants</p>
                {msg && <p className={`text-sm font-medium mt-1 ${msg.color}`}>{msg.text}</p>}
              </div>
            )}

            <button
              onClick={() => navigate('/home')}
              className="w-full py-3 bg-[#003087] hover:bg-[#002070] text-white font-medium rounded-lg transition"
              style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
            >
              Back to Home
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
