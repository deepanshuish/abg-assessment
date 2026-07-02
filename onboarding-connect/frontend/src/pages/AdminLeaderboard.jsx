import { useEffect, useState } from 'react';
import api from '../api/client';

function exportCSV(rows) {
  const headers = ['Rank', 'Name', 'Employee ID', 'Department', 'Batch', 'Sessions Done', 'Score', 'Avg Time (s)', 'Top Candidate'];
  const lines = rows.map(r => {
    const p = r.participants || {};
    return [
      r.rank ?? '',
      p.full_name ?? '',
      p.employee_id ?? '',
      p.department ?? '',
      p.batch ?? '',
      r.sessions_completed ?? 0,
      r.total_score ?? 0,
      r.average_time_seconds != null ? r.average_time_seconds.toFixed(1) : '',
      r.is_top_candidate ? 'Yes' : 'No',
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
  });

  const csv = [headers.join(','), ...lines].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `leaderboard_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function RankBadge({ rank }) {
  if (rank === 1) return <span className="w-7 h-7 rounded-full bg-[#F4B400] text-[#003087] text-xs font-black flex items-center justify-center">{rank}</span>;
  if (rank === 2) return <span className="w-7 h-7 rounded-full bg-[#E5E5E5] text-[#6B6B6B] text-xs font-bold flex items-center justify-center">{rank}</span>;
  if (rank === 3) return <span className="w-7 h-7 rounded-full bg-[#FEF3C7] text-[#D97706] text-xs font-bold flex items-center justify-center">{rank}</span>;
  return <span className="w-7 h-7 rounded-full bg-[#F5F5F5] text-[#A0A0A0] text-xs font-medium flex items-center justify-center">{rank ?? '—'}</span>;
}

export default function AdminLeaderboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    api.get('/admin/leaderboard')
      .then(r => setRows(r.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = rows.filter(r => {
    if (!filter) return true;
    const p = r.participants || {};
    return [p.full_name, p.department, p.employee_id]
      .some(v => v?.toLowerCase().includes(filter.toLowerCase()));
  });

  const top5 = rows.filter(r => r.is_top_candidate);

  return (
    <div className="px-4 md:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[#1A1A1A]">Leaderboard</h1>
          <p className="text-sm text-[#A0A0A0] mt-0.5">{rows.length} participants</p>
        </div>
        <button
          onClick={() => exportCSV(filtered)}
          className="px-4 py-2 text-sm font-medium border border-[#E5E5E5] rounded-lg hover:bg-[#FAFAFA] text-[#6B6B6B] hover:text-[#1A1A1A] transition flex items-center gap-2"
        >
          Export CSV
        </button>
      </div>

      {/* Top 5 spotlight */}
      {top5.length > 0 && (
        <div className="bg-[#FFFBEB] border border-[#F4B400]/30 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[#D97706] mb-3">Top Candidates</h2>
          <div className="flex flex-wrap gap-3">
            {top5.map(r => (
              <div key={r.id} className="bg-white rounded-xl border border-[#E5E5E5] px-4 py-3 flex items-center gap-3">
                <RankBadge rank={r.rank} />
                <div>
                  <p className="text-sm font-medium text-[#1A1A1A]">{r.participants?.full_name}</p>
                  <p className="text-xs text-[#A0A0A0]">{r.participants?.department} · {r.total_score} pts</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <input
          value={filter}
          onChange={e => setFilter(e.target.value)}
          placeholder="Search by name, department or employee ID…"
          className="w-full pl-4 pr-4 py-3 border border-[#E5E5E5] rounded-lg text-sm text-[#1A1A1A] placeholder:text-[#A0A0A0] focus:outline-none focus:border-[#003087] focus:ring-2 focus:ring-[#003087]/10 transition bg-white"
        />
      </div>

      {/* Full table */}
      {loading ? (
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-8 flex justify-center">
          <div className="w-7 h-7 border-2 border-[#003087] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-8 text-center text-[#A0A0A0] text-sm">
          No participants found.
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white rounded-xl border border-[#E5E5E5] overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-[#E5E5E5] text-xs text-[#A0A0A0] uppercase tracking-wide">
                  <th className="text-left px-5 py-3 w-14">Rank</th>
                  <th className="text-left px-5 py-3">Name</th>
                  <th className="text-left px-5 py-3">Department</th>
                  <th className="text-right px-5 py-3">Sessions</th>
                  <th className="text-right px-5 py-3">Score</th>
                  <th className="text-right px-5 py-3">Avg time</th>
                  <th className="text-center px-5 py-3">Badge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F5F5]">
                {filtered.map(r => {
                  const p = r.participants || {};
                  return (
                    <tr
                      key={r.id}
                      className={r.is_top_candidate ? 'bg-[#FFFBEB]' : 'hover:bg-[#FAFAFA]'}
                    >
                      <td className="px-5 py-3">
                        <RankBadge rank={r.rank} />
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-[#1A1A1A]">{p.full_name}</p>
                        <p className="text-xs text-[#A0A0A0]">{p.employee_id}</p>
                      </td>
                      <td className="px-5 py-3 text-[#6B6B6B]">{p.department || '—'}</td>
                      <td className="px-5 py-3 text-right text-[#6B6B6B]">{r.sessions_completed ?? 0}</td>
                      <td className="px-5 py-3 text-right font-semibold text-[#003087]">{r.total_score ?? 0}</td>
                      <td className="px-5 py-3 text-right text-[#6B6B6B]">
                        {r.average_time_seconds != null ? `${r.average_time_seconds.toFixed(1)}s` : '—'}
                      </td>
                      <td className="px-5 py-3 text-center">
                        {r.is_top_candidate && (
                          <span className="inline-block px-2 py-0.5 text-xs font-bold bg-[#F4B400] text-[#003087] rounded-full">
                            TOP 5
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-2">
            {filtered.map(r => {
              const p = r.participants || {};
              return (
                <div
                  key={r.id}
                  className={`rounded-xl border p-4 flex items-center gap-3 ${
                    r.is_top_candidate ? 'bg-[#FFFBEB] border-[#F4B400]/30' : 'bg-white border-[#E5E5E5]'
                  }`}
                >
                  <RankBadge rank={r.rank} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-[#1A1A1A] text-sm truncate">{p.full_name}</p>
                      {r.is_top_candidate && (
                        <span className="shrink-0 text-xs font-bold bg-[#F4B400] text-[#003087] px-1.5 py-0.5 rounded-full">TOP 5</span>
                      )}
                    </div>
                    <p className="text-xs text-[#A0A0A0]">{p.department || '—'} · {p.employee_id}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold text-[#003087] text-sm">{r.total_score ?? 0} pts</p>
                    <p className="text-xs text-[#A0A0A0]">{r.sessions_completed ?? 0} sessions</p>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
