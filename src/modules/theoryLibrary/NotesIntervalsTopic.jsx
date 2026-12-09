import React, { useState } from 'react';
import { Play, Volume2, Sparkles, CheckCircle2, XCircle } from 'lucide-react';
import PianoKeyboard from '../../components/PianoKeyboard';
import StaffNotation from '../../components/StaffNotation';
import ActivityTabs from '../../components/ActivityTabs';
import { INTERVALS, midiToNoteName } from '../../engine/musicTheory';
import { audioEngine } from '../../engine/audioEngine';

export default function NotesIntervalsTopic({
  rootPc,
  preferFlat,
  activityProgress = {},
  onCompleteActivity,
}) {
  const [activity, setActivity] = useState('learn');
  const [selectedSemitones, setSelectedSemitones] = useState(4); // Major 3rd default
  const [challengeTarget, setChallengeTarget] = useState(() => INTERVALS[4]);
  const [challengeGuess, setChallengeGuess] = useState(null);
  const [streak, setStreak] = useState(0);

  const rootMidi = 60 + rootPc; // C4..B4
  const targetMidi = rootMidi + selectedSemitones;
  const intervalInfo = INTERVALS.find((i) => i.semitones === selectedSemitones) || INTERVALS[0];

  const highlighted = [
    { midi: rootMidi, role: 'root', label: '1' },
    ...(selectedSemitones > 0
      ? [{ midi: targetMidi, role: intervalInfo.color, label: intervalInfo.short }]
      : []),
  ];

  const playInterval = (harmonic = false) => {
    if (activity === 'learn') onCompleteActivity?.('learn');
    if (activity === 'manipulate') onCompleteActivity?.('manipulate');
    if (harmonic) {
      audioEngine.playChord([rootMidi, targetMidi], { arpeggiate: false, duration: '2n' });
    } else {
      audioEngine.playSequence([rootMidi, targetMidi], { stepMs: 420 });
    }
  };

  const handleKeyboardClick = (midi) => {
    if (activity !== 'manipulate') return;
    const diff = midi - rootMidi;
    if (diff >= 0 && diff <= 12) {
      setSelectedSemitones(diff);
      onCompleteActivity?.('manipulate');
    }
  };

  const startNewChallenge = () => {
    const pool = INTERVALS.filter((i) => i.semitones > 0);
    const next = pool[Math.floor(Math.random() * pool.length)];
    setChallengeTarget(next);
    setChallengeGuess(null);
    audioEngine.playSequence([rootMidi, rootMidi + next.semitones], { stepMs: 420 });
  };

  const handleGuess = (semitones) => {
    setChallengeGuess(semitones);
    if (semitones === challengeTarget.semitones) {
      setStreak((s) => s + 1);
      onCompleteActivity?.('use');
    } else {
      setStreak(0);
    }
  };

  return (
    <div className="topic-container">
      <ActivityTabs activeTab={activity} onChange={setActivity} progress={activityProgress} />

      <div className="workbench-grid">
        <div className="workbench-visuals">
          <div className="now-playing-bar">
            <div>
              <span className="badge badge-primary">{intervalInfo.short}</span>
              <h3>
                {midiToNoteName(rootMidi, preferFlat)} → {midiToNoteName(targetMidi, preferFlat)}{' '}
                <span className="muted">({intervalInfo.name})</span>
              </h3>
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={() => playInterval(false)}>
                <Play size={15} /> Melodic
              </button>
              <button type="button" className="btn btn-primary" onClick={() => playInterval(true)}>
                <Volume2 size={15} /> Harmonic
              </button>
            </div>
          </div>

          <PianoKeyboard
            startMidi={48}
            endMidi={76}
            highlightedNotes={highlighted}
            preferFlat={preferFlat}
            onKeyClick={handleKeyboardClick}
          />

          <StaffNotation
            mode={activity === 'learn' ? 'sequence' : 'chord'}
            notes={selectedSemitones === 0 ? [rootMidi] : [rootMidi, targetMidi]}
            preferFlat={preferFlat}
            caption={`${intervalInfo.semitones} semitones • ${intervalInfo.quality}`}
          />
        </div>

        <div className="workbench-panel">
          {activity === 'learn' && (
            <div className="panel-card">
              <h4>Why {intervalInfo.name} sounds like this</h4>
              <p className="lead-text">{intervalInfo.why}</p>
              <div className="stat-row">
                <div className="stat-box">
                  <span className="stat-label">Distance</span>
                  <strong>{intervalInfo.semitones} semitones</strong>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Character</span>
                  <strong>{intervalInfo.quality}</strong>
                </div>
              </div>
              <p className="hint-text">
                Select any interval below to compare how consonance and tension shift as notes move apart.
              </p>
              <div className="pill-grid">
                {INTERVALS.map((item) => (
                  <button
                    key={item.semitones}
                    type="button"
                    className={`pill ${selectedSemitones === item.semitones ? 'is-selected' : ''}`}
                    onClick={() => {
                      setSelectedSemitones(item.semitones);
                      onCompleteActivity?.('learn');
                      audioEngine.playSequence([rootMidi, rootMidi + item.semitones], { stepMs: 360 });
                    }}
                  >
                    <span className="pill-code">{item.short}</span>
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activity === 'manipulate' && (
            <div className="panel-card">
              <h4>Manipulate the Interval</h4>
              <p className="hint-text">
                Use the slider or <strong>click any key above {midiToNoteName(rootMidi, preferFlat)}</strong> on
                the piano to hear the interval stretch in real time.
              </p>
              <label className="slider-control">
                <span>Semitones from root: <strong>{selectedSemitones}</strong></span>
                <input
                  type="range"
                  min={0}
                  max={12}
                  value={selectedSemitones}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSelectedSemitones(val);
                    onCompleteActivity?.('manipulate');
                    audioEngine.playChord([rootMidi, rootMidi + val], { duration: '4n' });
                  }}
                />
              </label>
              <div className="pill-grid">
                {INTERVALS.map((item) => (
                  <button
                    key={item.semitones}
                    type="button"
                    className={`pill ${selectedSemitones === item.semitones ? 'is-selected' : ''}`}
                    onClick={() => {
                      setSelectedSemitones(item.semitones);
                      onCompleteActivity?.('manipulate');
                      audioEngine.playChord([rootMidi, rootMidi + item.semitones], { duration: '4n' });
                    }}
                  >
                    <span className="pill-code">{item.short}</span>
                    <span>{item.semitones}st</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activity === 'use' && (
            <div className="panel-card">
              <div className="challenge-header">
                <h4><Sparkles size={16} /> Interval Ear Challenge</h4>
                <span className="badge">Streak: {streak}</span>
              </div>
              <p className="hint-text">
                Listen to the interval from <strong>{midiToNoteName(rootMidi, preferFlat)}</strong> and identify it.
              </p>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    audioEngine.playSequence([rootMidi, rootMidi + challengeTarget.semitones], {
                      stepMs: 420,
                    })
                  }
                >
                  <Play size={15} /> Replay Mystery Interval
                </button>
                <button type="button" className="btn btn-secondary" onClick={startNewChallenge}>
                  New Interval
                </button>
              </div>

              {challengeGuess !== null && (
                <div
                  className={`feedback-banner ${
                    challengeGuess === challengeTarget.semitones ? 'is-correct' : 'is-wrong'
                  }`}
                >
                  {challengeGuess === challengeTarget.semitones ? (
                    <>
                      <CheckCircle2 size={16} />
                      <span>
                        Spot on! That was a <strong>{challengeTarget.name}</strong> ({challengeTarget.quality}).
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle size={16} />
                      <span>
                        Not quite — that was a <strong>{challengeTarget.name}</strong> ({challengeTarget.semitones} semitones).
                      </span>
                    </>
                  )}
                </div>
              )}

              <div className="pill-grid">
                {INTERVALS.filter((i) => i.semitones > 0).map((item) => (
                  <button
                    key={item.semitones}
                    type="button"
                    className={`pill ${challengeGuess === item.semitones ? 'is-selected' : ''}`}
                    onClick={() => handleGuess(item.semitones)}
                  >
                    <span className="pill-code">{item.short}</span>
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

