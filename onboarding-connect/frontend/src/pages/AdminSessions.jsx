import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import QuestionDrawer from '../components/QuestionDrawer';

const STATUS_CONFIG = {
  draft:      { label: 'Draft',       color: 'bg-[#F5F5F5] text-[#6B6B6B]' },
  processing: { label: 'Processing…', color: 'bg-[#EEF2FF] text-[#003087] animate-pulse' },
  ready:      { label: 'Ready',       color: 'bg-[#FFFBEB] text-[#D97706]' },
  unlocked:   { label: 'Live',        color: 'bg-[#ECFDF5] text-[#059669]' },
  closed:     { label: 'Closed',      color: 'bg-[#F5F5F5] text-[#A0A0A0]' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.draft;
  return (
    <span className={`inline-flex px-2.5 py-0.5 text-xs font-medium rounded-full ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}

function CreateSessionModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ title: '', presenter_name: '', session_date: '' });
  const [saving, setSaving] = useState(false);
  const set = f => e => setForm(x => ({ ...x, [f]: e.target.value }));
  const inputCls = 'w-full px-4 py-3 border border-[#E5E5E5] rounded-lg text-[#1A1A1A] text-sm placeholder:text-[#A0A0A0] focus:outline-none focus:border-[#003087] focus:ring-2 focus:ring-[#003087]/10 transition';

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/sessions', form);
      onCreate(data);
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create session');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center px-4">
      <div className="bg-white border border-[#E5E5E5] rounded-xl w-full max-w-md p-6"
        style={{ boxShadow: '0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.05)' }}
      >
        <h2 className="text-base font-semibold text-[#1A1A1A] mb-5">New Session</h2>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#2D2D2D] mb-1.5">Session title</label>
            <input
              required value={form.title} onChange={set('title')}
              className={inputCls}
              placeholder="e.g. Safety & Leadership at Hindalco"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#2D2D2D] mb-1.5">Presenter name</label>
            <input
              value={form.presenter_name} onChange={set('presenter_name')}
              className={inputCls}
              placeholder="e.g. VP Operations"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#2D2D2D] mb-1.5">Session date</label>
            <input
              type="date" value={form.session_date} onChange={set('session_date')}
              className={inputCls}
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button
              type="button" onClick={onClose}
              className="flex-1 py-2.5 border border-[#E5E5E5] rounded-lg text-[#6B6B6B] text-sm hover:bg-[#FAFAFA] transition"
            >
              Cancel
            </button>
            <button
              type="submit" disabled={saving}
              className="flex-1 py-2.5 bg-[#003087] hover:bg-[#002070] disabled:opacity-50 text-white font-medium rounded-lg text-sm transition"
            >
              {saving ? 'Creating…' : 'Create session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SessionRow({ session, onUpload, onReview, onUnlock, onClose: onCloseSession, uploading, onAnalytics }) {
  const fileRef = useRef();

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (file) onUpload(session.id, file);
    e.target.value = '';
  }

  const canUpload = ['draft', 'ready'].includes(session.status);
  const canReview = ['ready', 'unlocked', 'closed'].includes(session.status);
  const canUnlock = session.status === 'ready';
  const canClose  = session.status === 'unlocked';
  const isProcessing = session.status === 'processing' || uploading;

  return (
    <div className="bg-white rounded-xl border border-[#E5E5E5] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-medium text-[#1A1A1A] text-sm leading-tight">{session.title}</h3>
            <StatusBadge status={uploading ? 'processing' : session.status} />
          </div>
          <p className="text-xs text-[#A0A0A0] mt-1">
            {session.presenter_name && <span>{session.presenter_name} · </span>}
            {session.session_date
              ? new Date(session.session_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
              : 'No date set'}
          </p>
          {session.session_summary && (
            <p className="text-xs text-[#6B6B6B] mt-1 line-clamp-2">{session.session_summary}</p>
          )}
        </div>
      </div>

      {/* Action row */}
      <div className="mt-3 flex items-center gap-2 flex-wrap">
        {canUpload && (
          <>
            <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={handleFileChange} />
            <button
              onClick={() => fileRef.current.click()}
              disabled={isProcessing}
              className="px-3 py-1.5 text-xs font-medium bg-[#EEF2FF] text-[#003087] hover:bg-[#E0E7FF] disabled:opacity-50 rounded-lg transition flex items-center gap-1.5"
            >
              {isProcessing ? (
                <><span className="w-3 h-3 border-2 border-[#003087] border-t-transparent rounded-full animate-spin" /> Processing…</>
              ) : 'Upload PDF'}
            </button>
          </>
        )}

        {canReview && (
          <button
            onClick={() => onReview(session)}
            className="px-3 py-1.5 text-xs font-medium bg-[#FFFBEB] text-[#D97706] hover:bg-[#FEF3C7] rounded-lg transition"
          >
            Review questions
          </button>
        )}

        {canUnlock && (
          <button
            onClick={() => onUnlock(session)}
            className="px-3 py-1.5 text-xs font-medium bg-[#003087] hover:bg-[#002070] text-white rounded-lg transition"
          >
            Unlock now
          </button>
        )}

        {canClose && (
          <button
            onClick={() => onCloseSession(session.id)}
            className="px-3 py-1.5 text-xs font-medium text-[#6B6B6B] hover:bg-[#F5F5F5] rounded-lg transition"
          >
            Close session
          </button>
        )}

        {session.status === 'unlocked' && (
          <span className="text-xs text-[#059669] font-medium">Live for participants</span>
        )}

        {['unlocked', 'closed'].includes(session.status) && (
          <button
            onClick={() => onAnalytics(session.id)}
            className="ml-auto px-3 py-1.5 text-xs font-medium text-[#6B6B6B] hover:bg-[#F5F5F5] rounded-lg transition"
          >
            Analytics
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminSessions() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [reviewSession, setReviewSession] = useState(null);
  const [uploadingIds, setUploadingIds] = useState(new Set());
  const [toast, setToast] = useState('');

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }

  useEffect(() => {
    api.get('/sessions')
      .then(r => setSessions(r.data))
      .finally(() => setLoading(false));
  }, []);

  function handleCreate(session) {
    setSessions(s => [session, ...s]);
  }

  async function handleUpload(sessionId, file) {
    setUploadingIds(s => new Set(s).add(sessionId));
    const formData = new FormData();
    formData.append('pdf', file);
    try {
      const { data } = await api.post(`/sessions/${sessionId}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSessions(ss => ss.map(s => s.id === sessionId
        ? { ...s, status: 'ready', session_summary: data.session_summary }
        : s
      ));
      showToast(`${data.count} questions generated — review them before unlocking.`);
    } catch (err) {
      alert(err.response?.data?.error || 'Upload failed');
      setSessions(ss => ss.map(s => s.id === sessionId ? { ...s, status: 'draft' } : s));
    } finally {
      setUploadingIds(s => { const n = new Set(s); n.delete(sessionId); return n; });
    }
  }

  async function handleUnlockFromRow(session) {
    if (!confirm(`Unlock "${session.title}" for all participants?`)) return;
    try {
      const { data } = await api.patch(`/sessions/${session.id}/unlock`);
      setSessions(ss => ss.map(s => s.id === data.id ? data : s));
      showToast('Session is now live for participants.');
    } catch (err) {
      alert(err.response?.data?.error || 'Could not unlock');
    }
  }

  async function handleClose(sessionId) {
    if (!confirm('Close this session? Participants will no longer be able to start it.')) return;
    try {
      const { data } = await api.patch(`/sessions/${sessionId}/close`);
      setSessions(ss => ss.map(s => s.id === data.id ? data : s));
    } catch (err) {
      alert(err.response?.data?.error || 'Could not close');
    }
  }

  function handleSessionUpdate(updated) {
    setSessions(ss => ss.map(s => s.id === updated.id ? updated : s));
  }

  return (
    <div className="px-4 md:px-8 py-6">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-[#1A1A1A]">Sessions</h1>
          <p className="text-sm text-[#A0A0A0] mt-0.5">{sessions.length} total</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 bg-[#003087] hover:bg-[#002070] text-white text-sm font-medium rounded-lg transition"
          style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
        >
          New session
        </button>
      </div>

      {/* Session list */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white rounded-xl border border-[#E5E5E5] p-4 animate-pulse">
              <div className="h-4 bg-[#F5F5F5] rounded w-1/2 mb-2" />
              <div className="h-3 bg-[#F5F5F5] rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-[#E5E5E5] p-12 text-center">
          <p className="text-[#1A1A1A] font-medium">No sessions yet</p>
          <p className="text-[#6B6B6B] text-sm mt-1">Create your first session to get started.</p>
          <button
            onClick={() => setShowCreate(true)}
            className="mt-4 px-5 py-2 bg-[#003087] text-white rounded-lg text-sm font-medium hover:bg-[#002070] transition"
          >
            New session
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map(s => (
            <SessionRow
              key={s.id}
              session={s}
              onUpload={handleUpload}
              onReview={setReviewSession}
              onUnlock={handleUnlockFromRow}
              onClose={handleClose}
              uploading={uploadingIds.has(s.id)}
              onAnalytics={id => navigate(`/admin/analytics/${id}`)}
            />
          ))}
        </div>
      )}

      {showCreate && (
        <CreateSessionModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />
      )}

      <QuestionDrawer
        session={reviewSession}
        onClose={() => setReviewSession(null)}
        onSessionUpdate={handleSessionUpdate}
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1A1A1A] text-white text-sm px-5 py-3 rounded-xl z-50 max-w-sm text-center"
          style={{ boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
