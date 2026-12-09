import React, { useState } from 'react';
import { Play, Volume2, ArrowUpDown } from 'lucide-react';
import PianoKeyboard from '../../components/PianoKeyboard';
import StaffNotation from '../../components/StaffNotation';
import ActivityTabs from '../../components/ActivityTabs';
import {
  findChordTypeById,
  buildChordMidi,
  applyInversion,
  getInversionLabel,
  getSlashChordSymbol,
  voiceLeadChord,
  midiToPitchClass,
} from '../../engine/musicTheory';
import { audioEngine } from '../../engine/audioEngine';

const INVERSION_CHORDS = ['maj', 'min', 'maj7', 'min7', 'dom7'];

export default function InversionsTopic({
  rootPc,
  preferFlat,
  activityProgress = {},
  onCompleteActivity,
}) {
  const [activity, setActivity] = useState('learn');
  const [chordId, setChordId] = useState('maj7');
  const [inversion, setInversion] = useState(0);
  const [useSmoothVoiceLeading, setUseSmoothVoiceLeading] = useState(true);

  const rootMidi = 60 + rootPc;
  const chordDef = findChordTypeById(chordId);
  const baseMidis = buildChordMidi(rootMidi, chordDef.intervals);
  const maxInversion = baseMidis.length - 1;
  const safeInv = Math.min(inversion, maxInversion);
  const invertedMidis = applyInversion(baseMidis, safeInv);

  const bassMidi = invertedMidis[0];
  const slashSymbol = getSlashChordSymbol(rootMidi, chordDef.symbol, bassMidi, preferFlat);

  const highlighted = invertedMidis.map((midi, idx) => ({
    midi,
    role: idx === 0 ? 'bass' : midi % 12 === rootMidi % 12 ? 'root' : 'guide',
    label: idx === 0 ? 'Bass' : midiToPitchClass(midi, preferFlat),
  }));

  const handleSetInversion = (inv) => {
    setInversion(inv);
    onCompleteActivity?.('manipulate');
    const nextMidis = applyInversion(baseMidis, inv);
    audioEngine.playChord(nextMidis, { arpeggiate: true, strumMs: 70, duration: '2n' });
  };

  const playVoiceLeadingDemo = (smooth) => {
    onCompleteActivity?.('use');
    const rawProg = [
      buildChordMidi(rootMidi, [0, 4, 7]),       // I
      buildChordMidi(rootMidi + 7, [0, 4, 7]),   // V
      buildChordMidi(rootMidi + 9, [0, 3, 7]),   // vi
      buildChordMidi(rootMidi + 5, [0, 4, 7]),   // IV
    ];
    const prog = smooth ? rawProg.map((c) => voiceLeadChord(c, rootMidi + 4)) : rawProg;
    audioEngine.playProgression(prog, { stepMs: 950 });
  };

  return (
    <div className="topic-container">
      <ActivityTabs activeTab={activity} onChange={setActivity} progress={activityProgress} />

      <div className="workbench-grid">
        <div className="workbench-visuals">
          <div className="now-playing-bar">
            <div>
              <span className="badge badge-primary">{getInversionLabel(safeInv)}</span>
              <h3>
                {slashSymbol}{' '}
                <span className="muted">
                  (Bass: {midiToPitchClass(bassMidi, preferFlat)})
                </span>
              </h3>
            </div>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (activity === 'learn') onCompleteActivity?.('learn');
                  if (activity === 'manipulate') onCompleteActivity?.('manipulate');
                  audioEngine.playChord(invertedMidis, { arpeggiate: true, duration: '2n' });
                }}
              >
                <Play size={15} /> Arpeggiate
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (activity === 'learn') onCompleteActivity?.('learn');
                  if (activity === 'manipulate') onCompleteActivity?.('manipulate');
                  audioEngine.playChord(invertedMidis, { arpeggiate: false, duration: '2n' });
                }}
              >
                <Volume2 size={15} /> Play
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
            notes={invertedMidis}
            preferFlat={preferFlat}
            caption={`${getInversionLabel(safeInv)} • Lowest note determines the inversion`}
          />
        </div>

        <div className="workbench-panel">
          {activity === 'learn' && (
            <div className="panel-card">
              <h4>Why Inversions Matter</h4>
              <p className="lead-text">
                An inversion keeps the <strong>same chord notes</strong> but moves a different note to the bottom.
                Root position sounds grounded; 1st inversion sounds lighter and lyrical; 2nd inversion feels
                suspended and dramatic.
              </p>
              <div className="group-label">Chord Type</div>
              <div className="pill-grid">
                {INVERSION_CHORDS.map((id) => {
                  const def = findChordTypeById(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`pill ${chordId === id ? 'is-selected' : ''}`}
                      onClick={() => {
                        setChordId(id);
                        setInversion(0);
                        onCompleteActivity?.('learn');
                      }}
                    >
                      <span className="pill-code">{midiToPitchClass(rootMidi, preferFlat)}{def.symbol}</span>
                      <span>{def.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activity === 'manipulate' && (
            <div className="panel-card">
              <h4><ArrowUpDown size={16} /> Rotate the Bass Note</h4>
              <p className="hint-text">
                Step through inversions to watch the lowest note (coral) climb up the keyboard and staff while
                keeping the chord identity intact.
              </p>
              <div className="stack-list">
                {Array.from({ length: baseMidis.length }, (_, idx) => {
                  const preview = applyInversion(baseMidis, idx);
                  const sym = getSlashChordSymbol(rootMidi, chordDef.symbol, preview[0], preferFlat);
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`action-card ${safeInv === idx ? 'is-selected' : ''}`}
                      onClick={() => handleSetInversion(idx)}
                    >
                      <div>
                        <strong>{getInversionLabel(idx)} — {sym}</strong>
                        <span>Bass: {midiToPitchClass(preview[0], preferFlat)}</span>
                      </div>
                      <Play size={15} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activity === 'use' && (
            <div className="panel-card">
              <h4>Voice-Leading Lab (I – V – vi – IV)</h4>
              <p className="hint-text">
                Real pianists and arrangers use inversions so hands don’t jump wildly between chords. Compare
                root-position jumps vs. smooth inverted voice leading.
              </p>
              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={useSmoothVoiceLeading}
                  onChange={(e) => setUseSmoothVoiceLeading(e.target.checked)}
                />
                <span>Smooth Voice Leading (invert chords to minimize note movement)</span>
              </label>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => playVoiceLeadingDemo(useSmoothVoiceLeading)}
                >
                  <Play size={15} /> Play {useSmoothVoiceLeading ? 'Smooth Inversions' : 'Root Position Jumps'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => playVoiceLeadingDemo(!useSmoothVoiceLeading)}
                >
                  Compare {!useSmoothVoiceLeading ? 'Smooth' : 'Root Jumps'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

