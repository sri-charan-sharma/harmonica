import React, { useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import PianoKeyboard from '../../components/PianoKeyboard';
import StaffNotation from '../../components/StaffNotation';
import ActivityTabs from '../../components/ActivityTabs';
import {
  CHORD_TYPES,
  findChordTypeById,
  buildChordMidi,
  midiToPitchClass,
} from '../../engine/musicTheory';
import { audioEngine } from '../../engine/audioEngine';

export default function TriadsSeventhsTopic({
  rootPc,
  preferFlat,
  activityProgress = {},
  onCompleteActivity,
}) {
  const [activity, setActivity] = useState('learn');
  const [chordId, setChordId] = useState('maj7');
  const [customThird, setCustomThird] = useState(4); // 2, 3, 4, 5
  const [customFifth, setCustomFifth] = useState(7); // 6, 7, 8
  const [customSeventh, setCustomSeventh] = useState(11); // null, 9, 10, 11

  const rootMidi = 60 + rootPc;
  const rootName = midiToPitchClass(rootMidi, preferFlat);
  const presetChord = findChordTypeById(chordId);

  const activeIntervals =
    activity === 'manipulate'
      ? [0, customThird, customFifth, ...(customSeventh !== null ? [customSeventh] : [])]
      : presetChord.intervals;

  const activeMidis = buildChordMidi(rootMidi, activeIntervals);

  const roleForInterval = (semi, idx) => {
    if (idx === 0) return 'root';
    if (semi <= 5) return 'guide';
    if (semi <= 8) return 'fifth';
    return 'seventh';
  };

  const labelForInterval = (semi) => {
    const map = { 0: '1', 2: '2', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: '#5', 9: 'bb7', 10: 'b7', 11: '7' };
    return map[semi] || String(semi);
  };

  const highlighted = activeMidis.map((midi, idx) => ({
    midi,
    role: roleForInterval(activeIntervals[idx], idx),
    label: labelForInterval(activeIntervals[idx]),
  }));

  const playCurrent = (arpeggiate = false) => {
    if (activity === 'learn') onCompleteActivity?.('learn');
    if (activity === 'manipulate') onCompleteActivity?.('manipulate');
    audioEngine.playChord(activeMidis, { arpeggiate, strumMs: 90, duration: '2n' });
  };

  const selectPreset = (id) => {
    setChordId(id);
    onCompleteActivity?.('learn');
    const found = findChordTypeById(id);
    audioEngine.playChord(buildChordMidi(rootMidi, found.intervals), { arpeggiate: true, duration: '2n' });
  };

  const playResolutionPair = (type) => {
    onCompleteActivity?.('use');
    const V7 = buildChordMidi(rootMidi + 7, [0, 4, 7, 10]);
    const Imaj7 = buildChordMidi(rootMidi, [0, 4, 7, 11]);
    const Im7 = buildChordMidi(rootMidi, [0, 3, 7, 10]);
    const IV = buildChordMidi(rootMidi + 5, [0, 4, 7, 11]);
    if (type === 'v7-imaj7') audioEngine.playProgression([V7, Imaj7], { stepMs: 950 });
    if (type === 'v7-im7') audioEngine.playProgression([V7, Im7], { stepMs: 950 });
    if (type === 'iv-i') audioEngine.playProgression([IV, Imaj7], { stepMs: 950 });
  };

  return (
    <div className="topic-container">
      <ActivityTabs activeTab={activity} onChange={setActivity} progress={activityProgress} />

      <div className="workbench-grid">
        <div className="workbench-visuals">
          <div className="now-playing-bar">
            <div>
              <span className="badge badge-primary">
                {activeIntervals.length === 3 ? 'Triad' : '7th Chord'}
              </span>
              <h3>
                {activity === 'manipulate'
                  ? `${rootName} Custom (${activeIntervals.map(labelForInterval).join('–')})`
                  : `${rootName}${presetChord.symbol} — ${presetChord.name}`}
              </h3>
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={() => playCurrent(true)}>
                <Play size={15} /> Arpeggiate
              </button>
              <button type="button" className="btn btn-primary" onClick={() => playCurrent(false)}>
                <Volume2 size={15} /> Block Chord
              </button>
            </div>
          </div>

          <PianoKeyboard
            startMidi={48}
            endMidi={76}
            highlightedNotes={highlighted}
            preferFlat={preferFlat}
          />

          <StaffNotation
            mode="chord"
            notes={activeMidis}
            preferFlat={preferFlat}
            caption={
              activity === 'manipulate'
                ? `Formula: ${activeIntervals.map(labelForInterval).join(' • ')}`
                : `${presetChord.mood}`
            }
          />
        </div>

        <div className="workbench-panel">
          {activity === 'learn' && (
            <div className="panel-card">
              <h4>Why {presetChord.name} sounds like this</h4>
              <p className="lead-text">{presetChord.why}</p>

              <div className="group-label">Triads (3 notes)</div>
              <div className="pill-grid">
                {CHORD_TYPES.triads.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`pill ${chordId === c.id ? 'is-selected' : ''}`}
                    onClick={() => selectPreset(c.id)}
                  >
                    <span className="pill-code">{rootName}{c.symbol}</span>
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>

              <div className="group-label">Seventh Chords (4 notes)</div>
              <div className="pill-grid">
                {CHORD_TYPES.sevenths.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`pill ${chordId === c.id ? 'is-selected' : ''}`}
                    onClick={() => selectPreset(c.id)}
                  >
                    <span className="pill-code">{rootName}{c.symbol}</span>
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activity === 'manipulate' && (
            <div className="panel-card">
              <h4>Morph Chord Voices Live</h4>
              <p className="hint-text">
                Change the 3rd, 5th, or 7th independently to hear how each voice transforms the chord’s identity.
              </p>

              <div className="builder-group">
                <span className="group-label">3rd / Suspension</span>
                <div className="btn-row">
                  {[
                    { val: 2, label: 'sus2 (2)' },
                    { val: 3, label: 'Minor (b3)' },
                    { val: 4, label: 'Major (3)' },
                    { val: 5, label: 'sus4 (4)' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      className={`pill ${customThird === opt.val ? 'is-selected' : ''}`}
                      onClick={() => {
                        setCustomThird(opt.val);
                        onCompleteActivity?.('manipulate');
                        const next = [0, opt.val, customFifth, ...(customSeventh !== null ? [customSeventh] : [])];
                        audioEngine.playChord(buildChordMidi(rootMidi, next), { duration: '2n' });
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="builder-group">
                <span className="group-label">5th</span>
                <div className="btn-row">
                  {[
                    { val: 6, label: 'b5 (Dim)' },
                    { val: 7, label: 'Perfect 5' },
                    { val: 8, label: '#5 (Aug)' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      className={`pill ${customFifth === opt.val ? 'is-selected' : ''}`}
                      onClick={() => {
                        setCustomFifth(opt.val);
                        onCompleteActivity?.('manipulate');
                        const next = [0, customThird, opt.val, ...(customSeventh !== null ? [customSeventh] : [])];
                        audioEngine.playChord(buildChordMidi(rootMidi, next), { duration: '2n' });
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="builder-group">
                <span className="group-label">7th Layer</span>
                <div className="btn-row">
                  {[
                    { val: null, label: 'None (Triad)' },
                    { val: 9, label: 'bb7 (Dim7)' },
                    { val: 10, label: 'b7 (Dom/Min7)' },
                    { val: 11, label: 'Maj7' },
                  ].map((opt) => (
                    <button
                      key={String(opt.val)}
                      type="button"
                      className={`pill ${customSeventh === opt.val ? 'is-selected' : ''}`}
                      onClick={() => {
                        setCustomSeventh(opt.val);
                        onCompleteActivity?.('manipulate');
                        const next = [0, customThird, customFifth, ...(opt.val !== null ? [opt.val] : [])];
                        audioEngine.playChord(buildChordMidi(rootMidi, next), { duration: '2n' });
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activity === 'use' && (
            <div className="panel-card">
              <h4>Hear 7th Chords in Motion</h4>
              <p className="hint-text">
                Chords don’t live in isolation. Hear how <strong>V7</strong> pulls into <strong>Imaj7</strong> vs.{' '}
                <strong>Im7</strong>, or how <strong>IVmaj7 → Imaj7</strong> feels softer.
              </p>
              <div className="stack-list">
                <button type="button" className="action-card" onClick={() => playResolutionPair('v7-imaj7')}>
                  <div>
                    <strong>V7 → Imaj7 (Authentic Resolution)</strong>
                    <span>Tritone in V7 resolves cleanly into bright Imaj7</span>
                  </div>
                  <Play size={16} />
                </button>
                <button type="button" className="action-card" onClick={() => playResolutionPair('v7-im7')}>
                  <div>
                    <strong>V7 → Im7 (Minor Resolution)</strong>
                    <span>Same V7 tension, darker emotional landing</span>
                  </div>
                  <Play size={16} />
                </button>
                <button type="button" className="action-card" onClick={() => playResolutionPair('iv-i')}>
                  <div>
                    <strong>IVmaj7 → Imaj7 (Plagal Amen)</strong>
                    <span>Warm, gentle release without tritone urgency</span>
                  </div>
                  <Play size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

