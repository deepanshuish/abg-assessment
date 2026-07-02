const supabase = require('./supabase');

// Total sessions available in a batch (used for consistency bonus)
async function getTotalSessionsInBatch(batch) {
  const { data } = await supabase
    .from('sessions')
    .select('id')
    .eq('status', 'closed') // only count finished sessions
    .neq('status', 'draft');
  return data?.length || 0;
}

function calcSpeedBonus(avgTimeSeconds, questionCount) {
  if (!avgTimeSeconds || !questionCount) return 0;
  if (avgTimeSeconds < 20) return 5 * questionCount;
  if (avgTimeSeconds <= 40) return 2 * questionCount;
  return 0;
}

async function recalculateLeaderboard(participantId, batch) {
  // Fetch all responses for this participant
  const { data: responses } = await supabase
    .from('responses')
    .select('session_id, is_correct, time_taken_seconds')
    .eq('participant_id', participantId);

  if (!responses || responses.length === 0) return;

  const totalAttempted = responses.length;
  const totalCorrect = responses.filter(r => r.is_correct).length;
  const times = responses.map(r => r.time_taken_seconds || 0).filter(t => t > 0);
  const avgTime = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;

  const sessionsCompleted = [...new Set(responses.map(r => r.session_id))].length;

  // Fetch total sessions in batch to check consistency
  const { data: allSessions } = await supabase
    .from('sessions')
    .select('id')
    .in('status', ['unlocked', 'closed']);
  const totalSessions = allSessions?.length || 0;

  const consistencyBonus = totalSessions > 0 && sessionsCompleted >= totalSessions ? 20 : 0;
  const speedBonus = calcSpeedBonus(avgTime, totalAttempted);
  const totalScore = totalCorrect * 10 + speedBonus + consistencyBonus;

  await supabase
    .from('leaderboard')
    .upsert(
      {
        participant_id: participantId,
        batch,
        total_score: totalScore,
        total_questions_attempted: totalAttempted,
        total_correct: totalCorrect,
        average_time_seconds: avgTime ? Math.round(avgTime * 10) / 10 : null,
        sessions_completed: sessionsCompleted,
        last_updated: new Date().toISOString(),
      },
      { onConflict: 'participant_id' }
    );

  // Re-rank the entire batch
  await rerankBatch(batch);
}

async function rerankBatch(batch) {
  const { data: rows } = await supabase
    .from('leaderboard')
    .select('id, total_score, average_time_seconds')
    .eq('batch', batch)
    .order('total_score', { ascending: false });

  if (!rows) return;

  // Sort: higher score first; ties broken by lower avg time
  const sorted = [...rows].sort((a, b) => {
    if (b.total_score !== a.total_score) return b.total_score - a.total_score;
    return (a.average_time_seconds || 9999) - (b.average_time_seconds || 9999);
  });

  const updates = sorted.map((row, i) => ({
    id: row.id,
    rank: i + 1,
    is_top_candidate: i < 5,
  }));

  for (const u of updates) {
    await supabase
      .from('leaderboard')
      .update({ rank: u.rank, is_top_candidate: u.is_top_candidate })
      .eq('id', u.id);
  }
}

module.exports = { recalculateLeaderboard };
