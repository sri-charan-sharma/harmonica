import React, { useState } from 'react';
import { Play, Volume2, Layers } from 'lucide-react';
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

export default function ExtendedChordsTopic({
  rootPc,
  preferFlat,
  activityProgress = {},
  onCompleteActivity,
}) {
  const [activity, setActivity] = useState('learn');
  const [chordId, setChordId] = useState('maj9');
  const [baseQuality, setBaseQuality] = useState('maj7'); // maj7 | min7 | dom7
  const [add9, setAdd9] = useState(true);
  const [add11, setAdd11] = useState(false);
  const [add13, setAdd13] = useState(false);
  const [openVoicing, setOpenVoicing] = useState(false);

  const rootMidi = 48 + rootPc; // Start at C3–B3 so 9th/11th/13th fit comfortably on keyboard!
  const rootName = midiToPitchClass(rootMidi, preferFlat);
  const preset = findChordTypeById(chordId);

  const buildManipulatedIntervals = () => {
    const baseMap = {
      maj7: [0, 4, 7, 11],
      min7: [0, 3, 7, 10],
      dom7: [0, 4, 7, 10],
    };
    const list = [...baseMap[baseQuality]];
    if (add9) list.push(14);
    if (add11) list.push(17);
    if (add13) list.push(21);
    return list;
  };

  const rawIntervals = activity === 'manipulate' ? buildManipulatedIntervals() : preset.intervals;

  // Open voicing drops root down or spreads 5th/7th cleanly
  const activeMidis = buildChordMidi(rootMidi, rawIntervals).map((m, idx) => {
    if (!openVoicing) return m;
    // Spread upper extensions & keep bass clear
    if (idx === 2) return m + 12; // lift 5th up an octave
    return m;
  }).sort((a, b) => a - b);

  const labelForInterval = (semi) => {
    const map = { 0: '1', 3: 'b3', 4: '3', 7: '5', 10: 'b7', 11: '7', 14: '9', 17: '11', 21: '13' };
    return map[semi] || String(semi);
  };

  const roleForInterval = (semi) => {
    if (semi === 0) return 'root';
    if (semi <= 4) return 'guide';
    if (semi === 7) return 'fifth';
    if (semi <= 11) return 'seventh';
    return 'extension';
  };

  const highlighted = buildChordMidi(rootMidi, rawIntervals).map((origMidi, idx) => {
    const actualMidi = openVoicing && idx === 2 ? origMidi + 12 : origMidi;
    const semi = rawIntervals[idx];
    return {
      midi: actualMidi,
      role: roleForInterval(semi),
      label: labelForInterval(semi),
    };
  });

  const playCurrent = (arpeggiate = true) => {
    if (activity === 'learn') onCompleteActivity?.('learn');
    if (activity === 'manipulate') onCompleteActivity?.('manipulate');
    audioEngine.playChord(activeMidis, { arpeggiate, strumMs: 75, duration: '2n.' });
  };

  const playComparison = (extended) => {
    onCompleteActivity?.('use');
    const ii = buildChordMidi(rootMidi + 2, extended ? [0, 3, 7, 10, 14] : [0, 3, 7]);
    const V = buildChordMidi(rootMidi + 7, extended ? [0, 4, 7, 10, 14, 21] : [0, 4, 7]);
    const I = buildChordMidi(rootMidi, extended ? [0, 4, 7, 11, 14] : [0, 4, 7]);
    audioEngine.playProgression([ii, V, I], { stepMs: 1050 });
  };

  return (
    <div className="topic-container">
      <ActivityTabs activeTab={activity} onChange={setActivity} progress={activityProgress} />

      <div className="workbench-grid">
        <div className="workbench-visuals">
          <div className="now-playing-bar">
            <div>
              <span className="badge badge-primary">Extended Harmony</span>
              <h3>
                {activity === 'manipulate'
                  ? `${rootName} (${rawIntervals.map(labelForInterval).join('–')})`
                  : `${rootName}${preset.symbol} — ${preset.name}`}
              </h3>
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={() => playCurrent(true)}>
                <Play size={15} /> Strum
              </button>
              <button type="button" className="btn btn-primary" onClick={() => playCurrent(false)}>
                <Volume2 size={15} /> Block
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
                ? `${openVoicing ? 'Open Voicing' : 'Close Voicing'} • Tones: ${rawIntervals.map(labelForInterval).join(', ')}`
                : preset.mood
            }
          />
        </div>

        <div className="workbench-panel">
          {activity === 'learn' && (
            <div className="panel-card">
              <h4>Why {preset.name} sounds {preset.mood.split(',')[0].toLowerCase()}</h4>
              <p className="lead-text">{preset.why}</p>
              <p className="hint-text">
                Extended chords stack thirds past the 7th: <strong>9th</strong> (= 2nd an octave up),{' '}
                <strong>11th</strong> (= 4th up), and <strong>13th</strong> (= 6th up).
              </p>
              <div className="pill-grid">
                {CHORD_TYPES.extended.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`pill ${chordId === c.id ? 'is-selected' : ''}`}
                    onClick={() => {
                      setChordId(c.id);
                      onCompleteActivity?.('learn');
                      audioEngine.playChord(buildChordMidi(rootMidi, c.intervals), {
                        arpeggiate: true,
                        strumMs: 75,
                        duration: '2n.',
                      });
                    }}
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
              <h4><Layers size={16} /> Stack Extensions & Voicing</h4>
              <p className="hint-text">
                Start with a 7th chord, layer 9th/11th/13th colors, and toggle <strong>Open Voicing</strong> to hear
                how spacing changes clarity.
              </p>

              <div className="builder-group">
                <span className="group-label">Base 7th Chord</span>
                <div className="btn-row">
                  {[
                    { id: 'maj7', label: `${rootName}maj7` },
                    { id: 'min7', label: `${rootName}m7` },
                    { id: 'dom7', label: `${rootName}7` },
                  ].map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className={`pill ${baseQuality === b.id ? 'is-selected' : ''}`}
                      onClick={() => {
                        setBaseQuality(b.id);
                        onCompleteActivity?.('manipulate');
                      }}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="builder-group">
                <span className="group-label">Color Extensions</span>
                <div className="btn-row">
                  <button
                    type="button"
                    className={`pill ${add9 ? 'is-selected' : ''}`}
                    onClick={() => {
                      setAdd9((v) => !v);
                      onCompleteActivity?.('manipulate');
                    }}
                  >
                    + 9th
                  </button>
                  <button
                    type="button"
                    className={`pill ${add11 ? 'is-selected' : ''}`}
                    onClick={() => {
                      setAdd11((v) => !v);
                      onCompleteActivity?.('manipulate');
                    }}
                  >
                    + 11th
                  </button>
                  <button
                    type="button"
                    className={`pill ${add13 ? 'is-selected' : ''}`}
                    onClick={() => {
                      setAdd13((v) => !v);
                      onCompleteActivity?.('manipulate');
                    }}
                  >
                    + 13th
                  </button>
                </div>
              </div>

              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={openVoicing}
                  onChange={(e) => {
                    setOpenVoicing(e.target.checked);
                    onCompleteActivity?.('manipulate');
                  }}
                />
                <span>Open Voicing (spread 5th up an octave for breathing room)</span>
              </label>
            </div>
          )}

          {activity === 'use' && (
            <div className="panel-card">
              <h4>Triads vs. Extended Turnaround</h4>
              <p className="hint-text">
                Hear the exact same <strong>ii – V – I</strong> progression in {rootName}, first as plain triads,
                then dressed with 9ths and 13ths.
              </p>
              <div className="stack-list">
                <button type="button" className="action-card" onClick={() => playComparison(false)}>
                  <div>
                    <strong>Plain Triads: ii – V – I</strong>
                    <span>Clean, direct, traditional pop/classical feel</span>
                  </div>
                  <Play size={16} />
                </button>
                <button type="button" className="action-card" onClick={() => playComparison(true)}>
                  <div>
                    <strong>Extended Jazz: ii9 – V13 – Imaj9</strong>
                    <span>Same harmonic gravity, lush neo-soul & jazz color</span>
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

