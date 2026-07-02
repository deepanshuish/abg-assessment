import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/client';

const TYPE_LABELS = {
  mcq: 'MCQ',
  true_false: 'True / False',
  scenario: 'Scenario',
  reflection: 'Reflection',
};

const DIFFICULTY_COLORS = {
  easy:   'bg-[#ECFDF5] text-[#059669]',
  medium: 'bg-[#FFFBEB] text-[#D97706]',
  hard:   'bg-[#FFF5F5] text-[#DC2626]',
};

const inputCls = 'w-full text-sm text-[#1A1A1A] border border-[#E5E5E5] rounded-lg p-2.5 resize-none focus:outline-none focus:border-[#003087] focus:ring-2 focus:ring-[#003087]/10 transition';

function QuestionItem({ q, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({ question_text: q.question_text, explanation: q.explanation || '' });
  const [approved, setApproved] = useState(q.approved);

  async function toggleApprove() {
    setSaving(true);
    try {
      const { data } = await api.patch(`/questions/${q.id}`, { approved: !approved });
      setApproved(data.approved);
      onUpdate(data);
    } finally {
      setSaving(false);
    }
  }

  async function saveEdit() {
    setSaving(true);
    try {
      const { data } = await api.patch(`/questions/${q.id}`, draft);
      onUpdate(data);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this question?')) return;
    await api.delete(`/questions/${q.id}`);
    onDelete(q.id);
  }

  return (
    <div className={`border rounded-xl p-4 transition ${
      approved ? 'border-[#A7F3D0] bg-[#ECFDF5]/30' : 'border-[#E5E5E5] bg-white'
    }`}>
      {/* Header row */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-medium px-2 py-0.5 bg-[#EEF2FF] text-[#003087] rounded-full">
          {TYPE_LABELS[q.question_type] || q.question_type}
        </span>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${DIFFICULTY_COLORS[q.difficulty] || 'bg-[#F5F5F5] text-[#6B6B6B]'}`}>
          {q.difficulty}
        </span>
        <span className="ml-auto text-xs text-[#A0A0A0]">Q{q.display_order}</span>
      </div>

      {/* Question text */}
      {editing ? (
        <textarea
          value={draft.question_text}
          onChange={e => setDraft(d => ({ ...d, question_text: e.target.value }))}
          className={inputCls}
          rows={3}
        />
      ) : (
        <p className="text-sm font-medium text-[#1A1A1A] leading-snug">{q.question_text}</p>
      )}

      {/* Options */}
      {q.options && (
        <div className="mt-3 grid grid-cols-1 gap-1.5">
          {q.options.map(opt => (
            <div
              key={opt.label}
              className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-2 ${
                opt.label?.toUpperCase() === q.correct_answer?.toUpperCase()
                  ? 'bg-[#ECFDF5] text-[#059669] font-semibold'
                  : 'bg-[#FAFAFA] text-[#6B6B6B]'
              }`}
            >
              <span className="font-bold w-4">{opt.label}</span>
              <span>{opt.text}</span>
              {opt.label?.toUpperCase() === q.correct_answer?.toUpperCase() && (
                <span className="ml-auto">✓</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Explanation */}
      {editing ? (
        <div className="mt-2">
          <label className="text-xs text-[#A0A0A0] font-medium">Explanation</label>
          <textarea
            value={draft.explanation}
            onChange={e => setDraft(d => ({ ...d, explanation: e.target.value }))}
            className={`${inputCls} mt-1`}
            rows={2}
          />
        </div>
      ) : q.explanation ? (
        <p className="mt-2 text-xs text-[#6B6B6B] italic leading-relaxed">{q.explanation}</p>
      ) : null}

      {/* Actions */}
      <div className="mt-3 flex items-center gap-2 flex-wrap">
        <button
          onClick={toggleApprove}
          disabled={saving}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
            approved
              ? 'bg-[#059669] text-white hover:bg-[#047857]'
              : 'bg-[#F5F5F5] text-[#6B6B6B] hover:bg-[#E5E5E5]'
          }`}
        >
          {saving ? '…' : approved ? 'Approved' : 'Approve'}
        </button>

        {editing ? (
          <>
            <button
              onClick={saveEdit}
              disabled={saving}
              className="px-3 py-1.5 text-xs font-medium bg-[#003087] text-white rounded-lg hover:bg-[#002070] transition"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              onClick={() => setEditing(false)}
              className="px-3 py-1.5 text-xs text-[#6B6B6B] rounded-lg hover:bg-[#F5F5F5] transition"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="px-3 py-1.5 text-xs text-[#6B6B6B] rounded-lg hover:bg-[#F5F5F5] transition"
          >
            Edit
          </button>
        )}

        <button
          onClick={handleDelete}
          className="ml-auto px-3 py-1.5 text-xs text-[#DC2626] hover:bg-[#FFF5F5] rounded-lg transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default function QuestionDrawer({ session, onClose, onSessionUpdate }) {
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unlocking, setUnlocking] = useState(false);

  useEffect(() => {
    if (!session) return;
    setLoading(true);
    setQuestions(null);
    api.get(`/sessions/${session.id}/questions`)
      .then(r => setQuestions(r.data))
      .finally(() => setLoading(false));
  }, [session?.id]);

  function handleUpdate(updated) {
    setQuestions(qs => qs.map(q => q.id === updated.id ? updated : q));
  }

  function handleDelete(id) {
    setQuestions(qs => qs.filter(q => q.id !== id));
  }

  async function handleApproveAll() {
    const unapproved = (questions || []).filter(q => !q.approved);
    for (const q of unapproved) {
      const { data } = await api.patch(`/questions/${q.id}`, { approved: true });
      setQuestions(qs => qs.map(x => x.id === data.id ? data : x));
    }
  }

  async function handleUnlock() {
    if (!confirm(`Unlock "${session.title}" for all participants? This cannot be undone.`)) return;
    setUnlocking(true);
    try {
      const { data } = await api.patch(`/sessions/${session.id}/unlock`);
      onSessionUpdate(data);
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Could not unlock session');
    } finally {
      setUnlocking(false);
    }
  }

  const approvedCount = (questions || []).filter(q => q.approved).length;
  const total = (questions || []).length;

  return (
    <AnimatePresence>
      {session && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/25 z-40"
            onClick={onClose}
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed inset-y-0 right-0 w-full max-w-xl bg-white z-50 flex flex-col"
            style={{ boxShadow: '-4px 0 24px rgba(0,0,0,0.08)' }}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#E5E5E5] flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold text-[#1A1A1A] truncate">{session.title}</h2>
                <p className="text-sm text-[#A0A0A0] mt-0.5">
                  {loading ? 'Loading…' : `${approvedCount} of ${total} approved`}
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-[#A0A0A0] hover:text-[#1A1A1A] text-xl leading-none transition"
              >
                ×
              </button>
            </div>

            {/* Bulk actions */}
            {!loading && questions && (
              <div className="px-5 py-3 border-b border-[#E5E5E5] flex items-center gap-3 flex-wrap">
                <button
                  onClick={handleApproveAll}
                  className="px-4 py-2 text-sm font-medium bg-[#059669] hover:bg-[#047857] text-white rounded-lg transition"
                >
                  Approve all
                </button>
                {(session.status === 'ready' || session.status === 'unlocked') && (
                  <button
                    onClick={handleUnlock}
                    disabled={approvedCount === 0 || unlocking || session.status === 'unlocked'}
                    className="px-4 py-2 text-sm font-medium bg-[#003087] hover:bg-[#002070] disabled:opacity-40 text-white rounded-lg transition"
                  >
                    {session.status === 'unlocked' ? 'Already unlocked' : unlocking ? 'Unlocking…' : 'Unlock for participants'}
                  </button>
                )}
                <span className="text-xs text-[#A0A0A0] ml-auto">
                  {approvedCount}/{total} approved
                </span>
              </div>
            )}

            {/* Questions list */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {loading ? (
                <div className="flex items-center justify-center h-40">
                  <div className="w-7 h-7 border-2 border-[#003087] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : questions?.length === 0 ? (
                <p className="text-[#A0A0A0] text-sm text-center py-10">No questions generated yet.</p>
              ) : (
                (questions || []).map(q => (
                  <QuestionItem
                    key={q.id}
                    q={q}
                    onUpdate={handleUpdate}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
