import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

function StatusBadge({ status, completed }) {
  if (completed) return (
    <span className="px-2.5 py-1 text-xs font-medium bg-[#ECFDF5] text-[#059669] rounded-full">Completed</span>
  );
  if (status === 'unlocked') return (
    <span className="px-2.5 py-1 text-xs font-medium bg-[#EEF2FF] text-[#003087] rounded-full">Open now</span>
  );
  if (status === 'closed') return (
    <span className="px-2.5 py-1 text-xs font-medium bg-[#F5F5F5] text-[#A0A0A0] rounded-full">Closed</span>
  );
  return null;
}

function SessionCard({ session, onStart }) {
  const canStart = session.status === 'unlocked' && !session.completed;
  const isClosed = session.status === 'closed' && !session.completed;

  return (
    <div className={`bg-white rounded-xl border p-5 transition ${canStart ? 'border-[#003087]/20' : 'border-[#E5E5E5]'}`}
      style={canStart ? { boxShadow: '0 1px 3px rgba(0,48,135,0.06)' } : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-[#A0A0A0] font-medium mb-1">
            {session.session_date
              ? new Date(session.session_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
              : 'Date TBD'}
            {session.presenter_name && ` · ${session.presenter_name}`}
          </p>
          <h3 className="text-sm font-semibold text-[#1A1A1A] leading-tight">{session.title}</h3>
          {session.session_summary && (
            <p className="mt-1 text-sm text-[#6B6B6B] line-clamp-2">{session.session_summary}</p>
          )}
        </div>
        <StatusBadge status={session.status} completed={session.completed} />
      </div>

      <div className="mt-4 flex items-center gap-3">
        {canStart && (
          <button
            onClick={() => onStart(session.id)}
            className="px-5 py-2 bg-[#003087] hover:bg-[#002070] text-white text-sm font-medium rounded-lg transition"
            style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
          >
            Start — 5 min
          </button>
        )}
        {session.completed && (
          <button
            onClick={() => onStart(session.id, true)}
            className="px-5 py-2 bg-white border border-[#E5E5E5] hover:border-[#D1D5DB] hover:bg-[#FAFAFA] text-[#1A1A1A] text-sm font-medium rounded-lg transition"
          >
            View results
          </button>
        )}
        {isClosed && (
          <p className="text-sm text-[#A0A0A0] italic">Missed this one — more ahead.</p>
        )}
        {session.status === 'unlocked' && !session.completed && (
          <span className="text-xs text-[#A0A0A0]">5-minute window</span>
        )}
      </div>
    </div>
  );
}

export default function ParticipantHome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [leaderboard, setLeaderboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/participant/sessions'),
      api.get('/participant/leaderboard'),
    ]).then(([sRes, lRes]) => {
      setSessions(sRes.data);
      setLeaderboard(lRes.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function handleStart(sessionId, viewResult = false) {
    if (viewResult) navigate(`/results/${sessionId}`);
    else navigate(`/session/${sessionId}`);
  }

  const completed = sessions.filter(s => s.completed).length;
  const total = sessions.length;

  function rankMessage() {
    if (!leaderboard?.my_rank) return null;
    const r = leaderboard.my_rank;
    if (leaderboard.is_top_candidate) return { text: "You're among the best in your batch!", color: 'text-[#D97706]' };
    if (r <= 20) return { text: 'Strong performance — keep it up!', color: 'text-[#059669]' };
    return { text: 'Great effort — every session is a new chance.', color: 'text-[#003087]' };
  }

  const msg = rankMessage();

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Header */}
      <header className="bg-white border-b border-[#E5E5E5] px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#F4B400] flex items-center justify-center shrink-0">
              <span className="font-black text-[#003087] text-xs">H</span>
            </div>
            <div>
              <p className="font-semibold text-sm text-[#1A1A1A] leading-none">Onboarding Connect</p>
              <p className="text-[#6B6B6B] text-xs mt-0.5">Welcome, {user?.name?.split(' ')[0]}</p>
            </div>
          </div>
          <button onClick={logout} className="text-sm text-[#6B6B6B] hover:text-[#1A1A1A] transition">Sign out</button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Rank card */}
        {leaderboard && (
          <div className={`rounded-xl p-5 flex items-center gap-4 border ${
            leaderboard.is_top_candidate
              ? 'bg-[#FFFBEB] border-[#F4B400]/40'
              : 'bg-white border-[#E5E5E5]'
          }`}>
            <div className="text-center min-w-[52px]">
              <p className="text-3xl font-black text-[#003087]">#{leaderboard.my_rank || '—'}</p>
              <p className="text-xs text-[#A0A0A0]">of {leaderboard.total_participants}</p>
            </div>
            <div className="flex-1">
              {leaderboard.is_top_candidate && (
                <span className="inline-block mb-1.5 px-2 py-0.5 text-xs font-bold bg-[#F4B400] text-[#003087] rounded-full">TOP CANDIDATE</span>
              )}
              {msg && <p className={`text-sm font-semibold ${msg.color}`}>{msg.text}</p>}
              <p className="text-xs text-[#A0A0A0] mt-0.5">
                {leaderboard.sessions_completed} session{leaderboard.sessions_completed !== 1 ? 's' : ''} completed · {leaderboard.my_score} pts
              </p>
            </div>
          </div>
        )}

        {/* Progress */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#1A1A1A]">Your progress</h2>
            <span className="text-sm text-[#A0A0A0]">{completed} / {total} sessions</span>
          </div>
          <div className="w-full bg-[#F5F5F5] rounded-full h-1.5">
            <div
              className="bg-[#003087] h-1.5 rounded-full transition-all"
              style={{ width: total ? `${(completed / total) * 100}%` : '0%' }}
            />
          </div>
        </div>

        {/* Sessions list */}
        <div>
          <h2 className="text-sm font-semibold text-[#1A1A1A] mb-3">Sessions</h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-xl border border-[#E5E5E5] p-5 animate-pulse">
                  <div className="h-3 bg-[#F5F5F5] rounded w-1/4 mb-2" />
                  <div className="h-4 bg-[#F5F5F5] rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-8 text-center">
              <p className="text-[#1A1A1A] font-medium">No sessions open yet</p>
              <p className="text-[#6B6B6B] text-sm mt-1">The HR team will unlock sessions after each presentation.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.map(s => (
                <SessionCard key={s.id} session={s} onStart={handleStart} />
              ))}
            </div>
          )}
        </div>

        {/* Top 5 leaderboard preview */}
        {leaderboard?.top_5?.length > 0 && (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-5">
            <h2 className="text-sm font-semibold text-[#1A1A1A] mb-3">Top candidates so far</h2>
            <div className="space-y-2.5">
              {leaderboard.top_5.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    i === 0 ? 'bg-[#F4B400] text-[#003087]' : 'bg-[#F5F5F5] text-[#6B6B6B]'
                  }`}>
                    {p.rank}
                  </span>
                  <span className="text-sm font-medium text-[#1A1A1A]">{p.name}</span>
                  {p.department && <span className="text-xs text-[#A0A0A0]">{p.department}</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
