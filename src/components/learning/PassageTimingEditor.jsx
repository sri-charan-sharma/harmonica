import React, { useState } from 'react';
import { Check, Crosshair, Play, Save } from 'lucide-react';
import { formatTimeSec, saveSongPassageTiming } from '../../services/songPassageService';

export default function PassageTimingEditor({
  passage,
  currentTime,
  onPreviewPassage,
  onSaved,
}) {
  const [draft, setDraft] = useState(() => ({
    ...passage,
    chords: (passage.chords || []).map((c) => ({ ...c })),
  }));
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const updateField = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setStatusMsg('');
  };

  const updateChord = (idx, patch) => {
    setDraft((prev) => ({
      ...prev,
      chords: prev.chords.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    }));
    setStatusMsg('');
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setStatusMsg('');
    const res = await saveSongPassageTiming(draft);
    setSaving(false);
    if (!res.ok) {
      setStatusMsg(res.error || 'Failed to save timings.');
      return;
    }
    setStatusMsg('Saved to Supabase.');
    onSaved?.(draft);
  };

  const nowSec = Number((currentTime || 0).toFixed(2));

  return (
    <div className="admin-timing-editor">
      <div className="admin-editor-head">
        <div>
          <span className="badge badge-primary">Admin Timing Editor</span>
          <span className="admin-now-readout">Player: {formatTimeSec(nowSec)} ({nowSec}s)</span>
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn-secondary" onClick={() => onPreviewPassage?.(draft)}>
            <Play size={13} /> Preview Passage
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
            <Save size={13} /> {saving ? 'Saving...' : 'Save Timings'}
          </button>
        </div>
      </div>

      <div className="admin-bounds-grid">
        <label className="admin-field">
          <span>Passage Start (sec)</span>
          <div className="admin-input-row">
            <input
              type="number"
              step="0.1"
              min="0"
              value={draft.startTime}
              onChange={(e) => updateField('startTime', Number(e.target.value))}
            />
            <button
              type="button"
              className="btn btn-secondary"
              title="Capture current playback time"
              onClick={() => updateField('startTime', nowSec)}
            >
              <Crosshair size={13} /> Now
            </button>
          </div>
        </label>

        <label className="admin-field">
          <span>Passage End (sec)</span>
          <div className="admin-input-row">
            <input
              type="number"
              step="0.1"
              min="0"
              value={draft.endTime}
              onChange={(e) => updateField('endTime', Number(e.target.value))}
            />
            <button
              type="button"
              className="btn btn-secondary"
              title="Capture current playback time"
              onClick={() => updateField('endTime', nowSec)}
            >
              <Crosshair size={13} /> Now
            </button>
          </div>
        </label>

        <label className="admin-field">
          <span>Verification Status</span>
          <select
            value={draft.verificationStatus}
            onChange={(e) => updateField('verificationStatus', e.target.value)}
          >
            <option value="UNVERIFIED">UNVERIFIED</option>
            <option value="PARTIALLY_VERIFIED">PARTIALLY_VERIFIED</option>
            <option value="VERIFIED">VERIFIED</option>
          </select>
        </label>
      </div>

      <div className="admin-chords-table">
        <span className="group-label">Per-Chord Timing Boundaries (seconds)</span>
        {draft.chords.map((ch, idx) => (
          <div key={ch.id || idx} className="admin-chord-row">
            <input
              type="text"
              aria-label={`Chord ${idx + 1} label`}
              value={ch.label}
              onChange={(e) => updateChord(idx, { label: e.target.value })}
            />
            <div className="admin-input-row">
              <input
                type="number"
                step="0.1"
                min="0"
                aria-label={`${ch.label} start time`}
                value={ch.startTime}
                onChange={(e) => updateChord(idx, { startTime: Number(e.target.value) })}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => updateChord(idx, { startTime: nowSec })}
              >
                Start=Now
              </button>
            </div>
            <div className="admin-input-row">
              <input
                type="number"
                step="0.1"
                min="0"
                aria-label={`${ch.label} end time`}
                value={ch.endTime}
                onChange={(e) => updateChord(idx, { endTime: Number(e.target.value) })}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => updateChord(idx, { endTime: nowSec })}
              >
                End=Now
              </button>
            </div>
            <button
              type="button"
              className={`btn ${ch.verified ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => updateChord(idx, { verified: !ch.verified })}
            >
              <Check size={12} /> {ch.verified ? 'Verified' : 'Unverified'}
            </button>
          </div>
        ))}
      </div>

      {statusMsg && <p className="admin-status-msg">{statusMsg}</p>}
    </div>
  );
}
