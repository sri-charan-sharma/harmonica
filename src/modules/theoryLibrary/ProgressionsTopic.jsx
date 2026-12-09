import React, { useState } from 'react';
import { Play, Square, BookmarkPlus, Trash2 } from 'lucide-react';
import PianoKeyboard from '../../components/PianoKeyboard';
import StaffNotation from '../../components/StaffNotation';
import ActivityTabs from '../../components/ActivityTabs';
import {
  PROGRESSIONS,
  findChordTypeById,
  buildChordMidi,
  voiceLeadChord,
  midiToPitchClass,
} from '../../engine/musicTheory';
import { audioEngine } from '../../engine/audioEngine';
import {
  loadAppState,
  saveCustomProgression,
  deleteCustomProgression,
} from '../../utils/storage';

const DIATONIC_PALETTE = [
  { offset: 0, chordId: 'maj7', roman: 'Imaj7' },
  { offset: 2, chordId: 'min7', roman: 'ii7' },
  { offset: 4, chordId: 'min7', roman: 'iii7' },
  { offset: 5, chordId: 'maj7', roman: 'IVmaj7' },
  { offset: 7, chordId: 'dom7', roman: 'V7' },
  { offset: 9, chordId: 'min7', roman: 'vi7' },
  { offset: 11, chordId: 'm7b5', roman: 'viiø7' },
];

export default function ProgressionsTopic({
  rootPc,
  preferFlat,
  activityProgress = {},
  onCompleteActivity,
}) {
  const [activity, setActivity] = useState('learn');
  const [progId, setProgId] = useState(PROGRESSIONS[0].id);
  const [bpm, setBpm] = useState(92);
  const [smoothVoiceLead, setSmoothVoiceLead] = useState(true);
  const [activeChordIdx, setActiveChordIdx] = useState(-1);

  const [customSlots, setCustomSlots] = useState([
    DIATONIC_PALETTE[0],
    DIATONIC_PALETTE[5],
    DIATONIC_PALETTE[1],
    DIATONIC_PALETTE[4],
  ]);
  const [savedList, setSavedList] = useState(() => loadAppState().savedProgressions);

  const rootMidi = 60 + rootPc;
  const rootName = midiToPitchClass(rootMidi, preferFlat);
  const activeProg = PROGRESSIONS.find((p) => p.id === progId) || PROGRESSIONS[0];

  const stepsToRender = activity === 'use' ? customSlots : activeProg.steps;

  const chordsMidi = stepsToRender.map((step) => {
    const def = findChordTypeById(step.chordId);
    const raw = buildChordMidi(rootMidi + step.offset, def.intervals);
    return smoothVoiceLead ? voiceLeadChord(raw, rootMidi + 5) : raw;
  });

  const currentHighlighted =
    activeChordIdx >= 0 && chordsMidi[activeChordIdx]
      ? chordsMidi[activeChordIdx].map((m, i) => ({
          midi: m,
          role: i === 0 ? 'root' : 'guide',
          label: midiToPitchClass(m, preferFlat),
        }))
      : chordsMidi[0].map((m, i) => ({
          midi: m,
          role: i === 0 ? 'root' : 'guide',
          label: midiToPitchClass(m, preferFlat),
        }));

  const stepMs = Math.round((60 / bpm) * 2 * 1000); // 2 beats per chord

  const playProg = () => {
    if (activity === 'learn') onCompleteActivity?.('learn');
    if (activity === 'manipulate') onCompleteActivity?.('manipulate');
    if (activity === 'use') onCompleteActivity?.('use');
    audioEngine.playProgression(chordsMidi, {
      stepMs,
      onChordIndex: (idx) => setActiveChordIdx(idx),
      onDone: () => setActiveChordIdx(-1),
    });
  };

  const stopProg = () => {
    audioEngine.stop();
    setActiveChordIdx(-1);
  };

  const handleSaveCustom = () => {
    onCompleteActivity?.('use');
    const label = `${rootName}: ${customSlots.map((s) => s.roman).join(' – ')}`;
    const next = saveCustomProgression({
      id: Date.now().toString(),
      label,
      rootPc,
      slots: customSlots,
    });
    setSavedList(next);
  };

  const handleDeleteSaved = (id) => {
    setSavedList(deleteCustomProgression(id));
  };

  return (
    <div className="topic-container">
      <ActivityTabs activeTab={activity} onChange={setActivity} progress={activityProgress} />

      <div className="workbench-grid">
        <div className="workbench-visuals">
          <div className="now-playing-bar">
            <div>
              <span className="badge badge-primary">Key of {rootName}</span>
              <h3>
                {activity === 'use'
                  ? `Custom: ${customSlots.map((s) => s.roman).join(' – ')}`
                  : activeProg.name}
              </h3>
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={stopProg}>
                <Square size={14} /> Stop
              </button>
              <button type="button" className="btn btn-primary" onClick={playProg}>
                <Play size={15} /> Play Progression
              </button>
            </div>
          </div>

          <div className="progression-strip">
            {stepsToRender.map((step, idx) => {
              const def = findChordTypeById(step.chordId);
              const chordRootName = midiToPitchClass(rootMidi + step.offset, preferFlat);
              return (
                <button
                  key={`${step.roman}-${idx}`}
                  type="button"
                  className={`prog-card ${activeChordIdx === idx ? 'is-playing' : ''}`}
                  onClick={() => {
                    setActiveChordIdx(idx);
                    audioEngine.playChord(chordsMidi[idx], { duration: '2n' });
                  }}
                >
                  <span className="prog-roman">{step.roman}</span>
                  <strong>{chordRootName}{def.symbol}</strong>
                  {step.role && <span className="prog-role">{step.role}</span>}
                </button>
              );
            })}
          </div>

          <PianoKeyboard
            startMidi={48}
            endMidi={76}
            highlightedNotes={currentHighlighted}
            preferFlat={preferFlat}
          />

          <StaffNotation
            mode="progression"
            notes={chordsMidi}
            preferFlat={preferFlat}
            activeIndex={activeChordIdx}
            caption={`${bpm} BPM • ${smoothVoiceLead ? 'Voice-led voicings' : 'Root position'}`}
          />
        </div>

        <div className="workbench-panel">
          {activity === 'learn' && (
            <div className="panel-card">
              <h4>Why {activeProg.name} works</h4>
              <p className="lead-text">{activeProg.why}</p>
              <div className="stack-list">
                {PROGRESSIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`action-card ${progId === p.id ? 'is-selected' : ''}`}
                    onClick={() => {
                      setProgId(p.id);
                      onCompleteActivity?.('learn');
                    }}
                  >
                    <div>
                      <strong>{p.name}</strong>
                      <span>{p.roman.join(' → ')}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activity === 'manipulate' && (
            <div className="panel-card">
              <h4>Tempo & Voice Leading</h4>
              <p className="hint-text">
                Adjust the tempo or toggle smooth voice leading to hear how the same progression breathes
                differently. Change the global Key at the top to transpose instantly!
              </p>
              <label className="slider-control">
                <span>Tempo: <strong>{bpm} BPM</strong></span>
                <input
                  type="range"
                  min={60}
                  max={140}
                  value={bpm}
                  onChange={(e) => {
                    setBpm(Number(e.target.value));
                    onCompleteActivity?.('manipulate');
                  }}
                />
              </label>
              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={smoothVoiceLead}
                  onChange={(e) => {
                    setSmoothVoiceLead(e.target.checked);
                    onCompleteActivity?.('manipulate');
                  }}
                />
                <span>Smooth Voice Leading (keep chord tones close together)</span>
              </label>
            </div>
          )}

          {activity === 'use' && (
            <div className="panel-card">
              <h4>Progression Sketchbook (Saved Locally)</h4>
              <p className="hint-text">
                Customize each of the 4 slots using diatonic chords in <strong>{rootName} Major</strong>, play it,
                and save it to your browser.
              </p>

              <div className="slot-editors">
                {customSlots.map((slot, idx) => (
                  <label key={idx} className="slot-select">
                    <span>Bar {idx + 1}</span>
                    <select
                      value={slot.roman}
                      onChange={(e) => {
                        const chosen = DIATONIC_PALETTE.find((d) => d.roman === e.target.value);
                        if (!chosen) return;
                        setCustomSlots((prev) => prev.map((item, i) => (i === idx ? chosen : item)));
                      }}
                    >
                      {DIATONIC_PALETTE.map((d) => (
                        <option key={d.roman} value={d.roman}>
                          {d.roman} ({midiToPitchClass(rootMidi + d.offset, preferFlat)}{findChordTypeById(d.chordId).symbol})
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>

              <button type="button" className="btn btn-primary" onClick={handleSaveCustom}>
                <BookmarkPlus size={15} /> Save to Sketchbook
              </button>

              {savedList.length > 0 && (
                <div className="saved-list">
                  <div className="group-label">Saved Progressions</div>
                  {savedList.map((item) => (
                    <div key={item.id} className="saved-item">
                      <button
                        type="button"
                        className="saved-load-btn"
                        onClick={() => setCustomSlots(item.slots)}
                      >
                        {item.label}
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Delete saved progression"
                        onClick={() => handleDeleteSaved(item.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

