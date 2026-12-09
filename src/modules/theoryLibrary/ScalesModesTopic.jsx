import React, { useState } from 'react';
import { Play, ArrowLeftRight } from 'lucide-react';
import PianoKeyboard from '../../components/PianoKeyboard';
import StaffNotation from '../../components/StaffNotation';
import ActivityTabs from '../../components/ActivityTabs';
import {
  SCALES_AND_MODES,
  findChordTypeById,
  buildChordMidi,
  midiToPitchClass,
} from '../../engine/musicTheory';
import { audioEngine } from '../../engine/audioEngine';

export default function ScalesModesTopic({
  rootPc,
  preferFlat,
  activityProgress = {},
  onCompleteActivity,
}) {
  const [activity, setActivity] = useState('learn');
  const [scaleId, setScaleId] = useState('major');
  const [compareScaleId, setCompareScaleId] = useState('lydian');
  const [activeStep, setActiveStep] = useState(-1);
  const [customOffsets, setCustomOffsets] = useState([0, 2, 4, 5, 7, 9, 11]);

  const rootMidi = 60 + rootPc;
  const activeScale = SCALES_AND_MODES.find((s) => s.id === scaleId) || SCALES_AND_MODES[0];
  const compareScale = SCALES_AND_MODES.find((s) => s.id === compareScaleId) || SCALES_AND_MODES[3];

  const activeMidis =
    activity === 'manipulate'
      ? customOffsets.map((off) => rootMidi + off)
      : activeScale.intervals.map((off) => rootMidi + off);

  const highlighted = activeMidis.map((midi, idx) => ({
    midi,
    role: idx === 0 ? 'root' : 'scale',
    label: activity === 'manipulate' ? `+${midi - rootMidi}` : activeScale.degrees[idx],
  }));

  const playScale = (midis = activeMidis) => {
    if (activity === 'learn') onCompleteActivity?.('learn');
    if (activity === 'manipulate') onCompleteActivity?.('manipulate');
    const withOctave = [...midis, rootMidi + 12];
    audioEngine.playSequence(withOctave, {
      stepMs: 280,
      onStep: (idx) => setActiveStep(idx < midis.length ? idx : -1),
      onDone: () => setActiveStep(-1),
    });
  };

  const handleSelectScale = (id) => {
    setScaleId(id);
    if (activity === 'learn') onCompleteActivity?.('learn');
    const found = SCALES_AND_MODES.find((s) => s.id === id);
    if (found) {
      setCustomOffsets(found.intervals);
      playScale(found.intervals.map((off) => rootMidi + off));
    }
  };

  const toggleOffset = (semitone) => {
    if (semitone === 0) return; // keep root
    onCompleteActivity?.('manipulate');
    setCustomOffsets((prev) =>
      prev.includes(semitone)
        ? prev.filter((x) => x !== semitone)
        : [...prev, semitone].sort((a, b) => a - b)
    );
  };

  const playDiatonicChord = (degreeIndex) => {
    onCompleteActivity?.('use');
    const qualityId = activeScale.diatonicQualities[degreeIndex] || 'maj';
    const normalizedId = qualityId === 'm7' ? 'min7' : qualityId === '7' ? 'dom7' : qualityId;
    const chordDef = findChordTypeById(normalizedId);
    const chordRoot = rootMidi + activeScale.intervals[degreeIndex];
    const chordMidis = buildChordMidi(chordRoot, chordDef.intervals);
    audioEngine.playChord(chordMidis, { arpeggiate: true, strumMs: 55, duration: '2n' });
  };

  const rootName = midiToPitchClass(rootMidi, preferFlat);

  return (
    <div className="topic-container">
      <ActivityTabs activeTab={activity} onChange={setActivity} progress={activityProgress} />

      <div className="workbench-grid">
        <div className="workbench-visuals">
          <div className="now-playing-bar">
            <div>
              <span className="badge badge-primary">{activeScale.category}</span>
              <h3>
                {rootName} {activeScale.name}
              </h3>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => playScale()}>
              <Play size={15} /> Play Scale
            </button>
          </div>

          <PianoKeyboard
            startMidi={48}
            endMidi={76}
            highlightedNotes={highlighted}
            preferFlat={preferFlat}
          />

          <StaffNotation
            mode="sequence"
            notes={activeMidis}
            preferFlat={preferFlat}
            activeIndex={activeStep}
            caption={`Degrees: ${activeScale.degrees.join('  •  ')}`}
          />
        </div>

        <div className="workbench-panel">
          {activity === 'learn' && (
            <div className="panel-card">
              <h4>Why {activeScale.name} feels {activeScale.mood.split(',')[0].toLowerCase()}</h4>
              <p className="lead-text">{activeScale.why}</p>
              <div className="stat-row">
                <div className="stat-box">
                  <span className="stat-label">Characteristic Note</span>
                  <strong>{activeScale.characteristic}</strong>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Mood</span>
                  <strong>{activeScale.mood}</strong>
                </div>
              </div>
              <div className="pill-grid">
                {SCALES_AND_MODES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`pill ${scaleId === s.id ? 'is-selected' : ''}`}
                    onClick={() => handleSelectScale(s.id)}
                  >
                    <span>{s.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activity === 'manipulate' && (
            <div className="panel-card">
              <h4>Manipulate Notes & Compare Modes</h4>
              <p className="hint-text">
                Toggle scale tones on/off or compare <strong>{activeScale.name}</strong> against another mode
                from {rootName} to hear how a single note transforms the mood.
              </p>

              <div className="compare-box">
                <div className="compare-row">
                  <select value={scaleId} onChange={(e) => handleSelectScale(e.target.value)}>
                    {SCALES_AND_MODES.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <ArrowLeftRight size={16} />
                  <select value={compareScaleId} onChange={(e) => setCompareScaleId(e.target.value)}>
                    {SCALES_AND_MODES.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="btn-row">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => playScale(activeScale.intervals.map((i) => rootMidi + i))}
                  >
                    <Play size={14} /> Hear {activeScale.name}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => playScale(compareScale.intervals.map((i) => rootMidi + i))}
                  >
                    <Play size={14} /> Hear {compareScale.name}
                  </button>
                </div>
              </div>

              <div className="step-toggle-row">
                {Array.from({ length: 12 }, (_, st) => {
                  const active = customOffsets.includes(st);
                  return (
                    <button
                      key={st}
                      type="button"
                      className={`step-chip ${active ? 'is-on' : ''} ${st === 0 ? 'is-locked' : ''}`}
                      onClick={() => toggleOffset(st)}
                    >
                      {midiToPitchClass(rootMidi + st, preferFlat)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activity === 'use' && (
            <div className="panel-card">
              <h4>Diatonic Chords Inside {rootName} {activeScale.name}</h4>
              <p className="hint-text">
                Every scale generates its own family of chords. Click each degree below to hear how the scale’s
                characteristic notes shape real harmony.
              </p>
              <div className="chord-degree-grid">
                {activeScale.intervals.map((offset, idx) => {
                  const noteName = midiToPitchClass(rootMidi + offset, preferFlat);
                  const quality = activeScale.diatonicQualities[idx] || '';
                  return (
                    <button
                      key={offset}
                      type="button"
                      className="degree-card"
                      onClick={() => playDiatonicChord(idx)}
                    >
                      <span className="degree-num">Degree {activeScale.degrees[idx]}</span>
                      <strong>{noteName}{quality}</strong>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

