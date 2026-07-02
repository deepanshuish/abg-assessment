import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine, Cell,
} from 'recharts';
import api from '../api/client';

function StatCard({ label, value, sub, accent }) {
  return (
    <div className={`bg-white rounded-xl border shadow-sm p-5 ${accent ? 'border-amber-200 bg-amber-50' : 'border-slate-100'}`}>
      <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</p>
      <p className={`text-3xl font-black mt-1 ${accent ? 'text-amber-700' : 'text-blue-900'}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 shadow text-sm">
        <p className="font-semibold text-slate-700">{label}</p>
        <p className="text-blue-800">{payload[0].value}{unit}</p>
      </div>
    );
  }
  return null;
};

export default function AdminAnalytics() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/sessions/${sessionId}/analytics`),
      api.get(`/sessions/${sessionId}`),
    ]).then(([aRes, sRes]) => {
      setData(aRes.data);
      setSession(sRes.data);
    }).finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <div className="px-4 md:px-8 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-100 rounded w-1/3" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-slate-100 rounded-xl" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const {
    total_participants, completed_count, completion_rate,
    average_score, question_stats = [], hardest_question, slow_responders = [],
  } = data;

  // Chart data
  const timeChartData = question_stats.map(q => ({
    name: `Q${q.display_order}`,
    seconds: q.avg_time_seconds || 0,
    text: q.question_text,
  }));

  const accuracyChartData = question_stats.map(q => ({
    name: `Q${q.display_order}`,
    pct: q.correct_pct || 0,
    text: q.question_text,
  }));

  // Color time bars: <20s green, 20-40s amber, >40s red
  function timeColor(seconds) {
    if (seconds < 20) return '#16a34a';
    if (seconds <= 40) return '#d97706';
    return '#dc2626';
  }

  // Color accuracy bars: >70% green, 40-70% amber, <40% red
  function accColor(pct) {
    if (pct >= 70) return '#16a34a';
    if (pct >= 40) return '#d97706';
    return '#dc2626';
  }

  return (
    <div className="px-4 md:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/sessions')} className="text-slate-400 hover:text-slate-700 text-sm">
          ← Sessions
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-800">{session?.title || 'Analytics'}</h1>
          <p className="text-sm text-slate-400">{session?.presenter_name} · {session?.session_date}</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Participants" value={total_participants} sub="started" />
        <StatCard label="Completion rate" value={`${completion_rate}%`} sub={`${completed_count} finished`} />
        <StatCard label="Avg score" value={`${average_score}`} sub="correct answers" />
        <StatCard
          label="Slow responders"
          value={slow_responders.length}
          sub="> 45s on 3+ questions"
          accent={slow_responders.length > 0}
        />
      </div>

      {/* Hardest question */}
      {hardest_question && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">⚡</span>
            <span className="text-sm font-bold text-amber-800 uppercase tracking-wide">Hardest question</span>
            <span className="ml-auto text-2xl font-black text-amber-700">{hardest_question.correct_pct}%</span>
          </div>
          <p className="text-sm font-medium text-slate-800">{hardest_question.question_text}</p>
          <p className="text-xs text-slate-500 mt-1">
            {hardest_question.correct_count} of {hardest_question.total_responses} answered correctly
          </p>
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Accuracy chart */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <h2 className="text-sm font-bold text-slate-700 mb-4">Question accuracy (%)</h2>
          {accuracyChartData.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No responses yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={accuracyChartData} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip unit="%" />} />
                <ReferenceLine y={50} stroke="#cbd5e1" strokeDasharray="4 4" label={{ value: '50%', position: 'right', fontSize: 10, fill: '#94a3b8' }} />
                <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
                  {accuracyChartData.map((entry, i) => (
                    <Cell key={i} fill={accColor(entry.pct)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Time heatmap */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <h2 className="text-sm font-bold text-slate-700 mb-1">Avg time per question (sec)</h2>
          <div className="flex gap-3 text-xs text-slate-400 mb-3">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-600 inline-block" /> &lt;20s</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> 20–40s</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> &gt;40s</span>
          </div>
          {timeChartData.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No responses yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={timeChartData} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip unit="s" />} />
                <ReferenceLine y={45} stroke="#fca5a5" strokeDasharray="4 4" label={{ value: '45s', position: 'right', fontSize: 10, fill: '#f87171' }} />
                <Bar dataKey="seconds" radius={[4, 4, 0, 0]}>
                  {timeChartData.map((entry, i) => (
                    <Cell key={i} fill={timeColor(entry.seconds)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Question breakdown table */}
      {question_stats.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-700">Per-question breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                  <th className="text-left px-5 py-3">#</th>
                  <th className="text-left px-5 py-3">Question</th>
                  <th className="text-right px-5 py-3">Responses</th>
                  <th className="text-right px-5 py-3">Correct</th>
                  <th className="text-right px-5 py-3">Avg time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {question_stats.map(q => (
                  <tr key={q.question_id} className={q.question_id === hardest_question?.question_id ? 'bg-amber-50' : ''}>
                    <td className="px-5 py-3 text-slate-400 font-medium">Q{q.display_order}</td>
                    <td className="px-5 py-3 text-slate-700 max-w-xs">
                      <span className="line-clamp-2">{q.question_text}</span>
                    </td>
                    <td className="px-5 py-3 text-right text-slate-600">{q.total_responses}</td>
                    <td className="px-5 py-3 text-right">
                      <span className={`font-semibold ${q.correct_pct >= 70 ? 'text-green-700' : q.correct_pct >= 40 ? 'text-amber-600' : 'text-red-600'}`}>
                        {q.correct_pct}%
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right text-slate-600">{q.avg_time_seconds}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slow responders */}
      {slow_responders.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-700">Slow responders</h2>
            <p className="text-xs text-slate-400 mt-0.5">Participants who took &gt;45s on 3 or more questions</p>
          </div>
          <div className="divide-y divide-slate-50">
            {slow_responders.map((r, i) => (
              <div key={i} className="px-5 py-3 flex items-center justify-between">
                <span className="text-sm text-slate-700 font-mono text-xs">{r.participant_id.slice(0, 8)}…</span>
                <span className="text-sm font-semibold text-amber-600">{r.slow_count} slow questions</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
