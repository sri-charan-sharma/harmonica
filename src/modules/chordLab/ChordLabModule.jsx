import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { FEEDBACK_TRANSITION } from '../../utils/motionSystem';
import {
  Play,
  Volume2,
  ArrowLeftRight,
  BookmarkPlus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import PianoKeyboard from '../../components/PianoKeyboard';
import StaffNotation from '../../components/StaffNotation';
import AudioChordAnalyzer from '../../components/AudioChordAnalyzer';
import YouTubeSongSearch from '../../components/YouTubeSongSearch';
import {
  ROOT_OPTIONS,
  applyInversion,
  applyVoicingStyle,
  getInversionLabel,
  identifyChord,
  describeChordChange,
  midiToNoteName,
  midiToPitchClass,
} from '../../engine/musicTheory';
import { audioEngine } from '../../engine/audioEngine';
import { loadAppState, saveLabChord, deleteLabChord } from '../../utils/storage';

const QUALITIES = [
  { id: 'maj', label: 'Major', intervals: [0, 4, 7] },
  { id: 'min', label: 'Minor', intervals: [0, 3, 7] },
  { id: 'dim', label: 'Dim', intervals: [0, 3, 6] },
  { id: 'aug', label: 'Aug', intervals: [0, 4, 8] },
  { id: 'sus2', label: 'Sus2', intervals: [0, 2, 7] },
  { id: 'sus4', label: 'Sus4', intervals: [0, 5, 7] },
  { id: 'maj7', label: 'Maj7', intervals: [0, 4, 7, 11] },
  { id: 'min7', label: 'm7', intervals: [0, 3, 7, 10] },
  { id: 'dom7', label: '7 (Dom)', intervals: [0, 4, 7, 10] },
  { id: 'm7b5', label: 'm7b5', intervals: [0, 3, 6, 10] },
  { id: 'dim7', label: 'dim7', intervals: [0, 3, 6, 9] },
  { id: 'mmaj7', label: 'm(maj7)', intervals: [0, 3, 7, 11] },
];

const EXTENSIONS = [
  { id: 'b9', label: 'b9', semitones: 13 },
  { id: '9', label: '9', semitones: 14 },
  { id: '#9', label: '#9', semitones: 15 },
  { id: '11', label: '11', semitones: 17 },
  { id: '#11', label: '#11', semitones: 18 },
  { id: 'b13', label: 'b13', semitones: 20 },
  { id: '13', label: '13', semitones: 21 },
];

const VOICING_STYLES = [
  { id: 'close', label: 'Close' },
  { id: 'drop2', label: 'Drop 2' },
  { id: 'open', label: 'Open Spread' },
];

function buildNotesFromControls(rootPc, qualityId, extIds, inversion, voicingStyle) {
  const baseRoot = 60 + rootPc; // C4..B4
  const q = QUALITIES.find((item) => item.id === qualityId) || QUALITIES[6];
  const extSemis = extIds
    .map((id) => EXTENSIONS.find((e) => e.id === id)?.semitones)
    .filter((v) => typeof v === 'number');
  const raw = [...q.intervals, ...extSemis].map((semi) => baseRoot + semi);
  const inverted = applyInversion(raw, inversion);
  return applyVoicingStyle(inverted, voicingStyle);
}

export default function ChordLabModule() {
  const [rootPc, setRootPc] = useState(0); // C
  const [qualityId, setQualityId] = useState('maj7');
  const [activeExts, setActiveExts] = useState([]);
  const [inversion, setInversion] = useState(0);
  const [voicingStyle, setVoicingStyle] = useState('close');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [trackAudioByVideoId, setTrackAudioByVideoId] = useState({});
  const [previewUnavailableIds, setPreviewUnavailableIds] = useState({});
  const [isAnalyzingTrack, setIsAnalyzingTrack] = useState(false);
  const analyzerRef = useRef(null);

  const [midiNotes, setMidiNotes] = useState(() =>
    buildNotesFromControls(0, 'maj7', [], 0, 'close')
  );
  const [prevSnapshot, setPrevSnapshot] = useState(null);
  const [changeInsight, setChangeInsight] = useState(null);
  const [savedChords, setSavedChords] = useState(() => loadAppState().savedChords || []);

  const selectedRoot = ROOT_OPTIONS.find((r) => r.pc === rootPc) || ROOT_OPTIONS[0];
  const preferFlat = selectedRoot.preferFlat;

  const chordInfo = identifyChord(midiNotes, rootPc, preferFlat);

  const commitNotes = (nextMidis, nextRootPc = rootPc, nextPreferFlat = preferFlat, autoPlay = true) => {
    const clean = [...nextMidis].sort((a, b) => a - b);
    const prevInfo = identifyChord(midiNotes, rootPc, preferFlat);
    const nextInfo = identifyChord(clean, nextRootPc, nextPreferFlat);

    setPrevSnapshot({ midis: midiNotes, info: prevInfo });
    setChangeInsight(describeChordChange(midiNotes, clean, prevInfo, nextInfo, nextPreferFlat));
    setMidiNotes(clean);

    if (autoPlay && clean.length) {
      audioEngine.playChord(clean, { arpeggiate: true, strumMs: 65, duration: '2n' });
    }
  };

  const handleRebuild = ({
    nextRootPc = rootPc,
    nextQuality = qualityId,
    nextExts = activeExts,
    nextInv = inversion,
    nextStyle = voicingStyle,
    autoPlay = true,
  }) => {
    const opt = ROOT_OPTIONS.find((r) => r.pc === nextRootPc) || ROOT_OPTIONS[0];
    const nextMidis = buildNotesFromControls(
      nextRootPc,
      nextQuality,
      nextExts,
      nextInv,
      nextStyle
    );
    setRootPc(nextRootPc);
    setQualityId(nextQuality);
    setActiveExts(nextExts);
    setInversion(nextInv);
    setVoicingStyle(nextStyle);
    commitNotes(nextMidis, nextRootPc, opt.preferFlat, autoPlay);
  };

  const toggleExtension = (extId) => {
    const nextExts = activeExts.includes(extId)
      ? activeExts.filter((id) => id !== extId)
      : [...activeExts, extId];
    handleRebuild({ nextExts });
  };

  const nudgeSingleNote = (index, delta) => {
    const target = midiNotes[index] + delta;
    if (target < 48 || target > 76) return;
    if (midiNotes.includes(target)) return;
    const next = midiNotes.map((m, i) => (i === index ? target : m));
    // Auto-switch to flat spelling if nudging down
    const useFlat = delta < 0 ? true : preferFlat;
    commitNotes(next, rootPc, useFlat, true);
  };

  const handlePianoToggle = (midi) => {
    const exists = midiNotes.includes(midi);
    const next = exists
      ? midiNotes.filter((m) => m !== midi)
      : [...midiNotes, midi];
    commitNotes(next, rootPc, preferFlat, false);
  };

  const comparePrevious = () => {
    if (!prevSnapshot?.midis?.length) return;
    audioEngine.playProgression([prevSnapshot.midis, midiNotes], { stepMs: 900 });
  };

  const handleSaveChord = () => {
    const next = saveLabChord({
      id: Date.now().toString(),
      symbol: chordInfo.symbol,
      name: chordInfo.name,
      midis: midiNotes,
      rootPc,
    });
    setSavedChords(next);
  };

  const getRoleForNote = (midi, idx) => {
    const rel = (((midi % 12) - rootPc) + 12) % 12;
    if (idx === 0 && rel !== 0) return 'bass';
    if (rel === 0) return 'root';
    if (rel === 2 || rel === 3 || rel === 4 || rel === 5) return 'guide';
    if (rel === 6 || rel === 7 || rel === 8) return 'fifth';
    if (rel === 9 || rel === 10 || rel === 11) return 'seventh';
    return 'extension';
  };

  const highlighted = midiNotes.map((midi, idx) => ({
    midi,
    role: getRoleForNote(midi, idx),
    label: midiToPitchClass(midi, preferFlat),
  }));

  return (
    <div className="chord-lab-page">
      {/* Centerpiece Hero Bar */}
      <section className="now-playing-bar lab-hero-bar">
        <div className="lab-hero-identity">
          <div className="lab-hero-badges">
            <span className="badge badge-primary">Chord Lab</span>
            <span className="badge">{getInversionLabel(inversion)} • {voicingStyle}</span>
          </div>
          <div className="lab-chord-title-row">
            <h2 className="lab-chord-symbol">{chordInfo.symbol}</h2>
            <div className="lab-chord-meta">
              <strong>{chordInfo.name}</strong>
              <span>{chordInfo.character}</span>
            </div>
          </div>
        </div>

        <div className="btn-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => audioEngine.playChord(midiNotes, { arpeggiate: true, strumMs: 75, duration: '2n' })}
          >
            <Play size={15} /> Arpeggiate
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => audioEngine.playChord(midiNotes, { arpeggiate: false, duration: '2n' })}
          >
            <Volume2 size={15} /> Play Chord
          </button>
        </div>
      </section>

      {/* Fixed-height Change Insight Bar (never shifts layout) */}
      <div className={`lab-diff-banner ${changeInsight ? 'has-change' : ''}`}>
        <motion.div
          key={changeInsight ? changeInsight.headline : 'live-inspector'}
          className="lab-diff-text"
          {...FEEDBACK_TRANSITION}
        >
          <span className="lab-diff-tag">
            <Sparkles size={13} />{' '}
            {changeInsight ? changeInsight.headline : 'Live Chord Inspector'}
          </span>
          <p>
            {changeInsight
              ? changeInsight.detail
              : 'Nudge any note below, toggle keys on the piano, or switch qualities to see and hear how the chord transforms.'}
          </p>
        </motion.div>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={!prevSnapshot}
          onClick={comparePrevious}
        >
          <ArrowLeftRight size={14} />{' '}
          {prevSnapshot ? `Compare ${prevSnapshot.info.symbol} → ${chordInfo.symbol}` : 'Compare A / B'}
        </button>
      </div>

      {/* Full-Width Interactive Piano */}
      <PianoKeyboard
        startMidi={48}
        endMidi={76}
        highlightedNotes={highlighted}
        preferFlat={preferFlat}
        onKeyClick={handlePianoToggle}
      />

      {/* Per-Note Nudge Chips (e.g. B -> Bb in one click) */}
      <div className="lab-note-chips-bar">
        <span className="group-label">Active Notes (nudge any note ±1 semitone or click piano keys):</span>
        <div className="lab-note-chips">
          {midiNotes.map((midi, idx) => (
            <div key={midi} className="note-nudge-chip">
              <button
                type="button"
                className="nudge-btn"
                onClick={() => nudgeSingleNote(idx, -1)}
                title="Lower by 1 half-step"
                aria-label={`Lower ${midiToNoteName(midi, preferFlat)}`}
              >
                <ChevronDown size={14} />
              </button>
              <span className="nudge-note-name">{midiToNoteName(midi, preferFlat)}</span>
              <button
                type="button"
                className="nudge-btn"
                onClick={() => nudgeSingleNote(idx, 1)}
                title="Raise by 1 half-step"
                aria-label={`Raise ${midiToNoteName(midi, preferFlat)}`}
              >
                <ChevronUp size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Audio-to-Chords AI Analyzer (Local SheetSage2 FastAPI Backend) */}
      <AudioChordAnalyzer
        ref={analyzerRef}
        onAnalyzingChange={setIsAnalyzingTrack}
        onPreviewNotFound={(video) => {
          if (video?.id) {
            setPreviewUnavailableIds((prev) => ({ ...prev, [video.id]: true }));
          }
        }}
        onSelectChord={({ rootPc: nextRootPc, qualityId: nextQuality, extIds: nextExts, playAudio = true }) =>
          handleRebuild({
            nextRootPc,
            nextQuality,
            nextExts,
            nextInv: 0,
            nextStyle: 'close',
            autoPlay: playAudio,
          })
        }
      />

      {/* YouTube Song Reference Search */}
      <YouTubeSongSearch
        selectedVideo={selectedVideo}
        linkedAudioFile={selectedVideo ? trackAudioByVideoId[selectedVideo.id] || null : null}
        isAnalyzing={isAnalyzingTrack}
        previewUnavailable={Boolean(selectedVideo && previewUnavailableIds[selectedVideo.id])}
        onSelectVideo={setSelectedVideo}
        onClearVideo={() => setSelectedVideo(null)}
        onAttachAudio={(videoId, file) =>
          setTrackAudioByVideoId((prev) => ({ ...prev, [videoId]: file }))
        }
        onAnalyseTrack={(video, file) =>
          file
            ? analyzerRef.current?.analyzeForVideo(file, video)
            : analyzerRef.current?.analyzeTrackAutomatically(video)
        }
      />

      {/* Lower Split: Staff + Voicing on Left, Root/Quality/Extensions on Right */}
      <div className="lab-lower-grid">
        <div className="lab-left-col">
          <StaffNotation
            mode="chord"
            notes={midiNotes}
            preferFlat={preferFlat}
            caption={`${chordInfo.symbol} • ${midiNotes.map((m) => midiToNoteName(m, preferFlat)).join(' – ')}`}
          />

          <div className="panel-card">
            <div className="builder-group">
              <span className="group-label">Inversion</span>
              <div className="pill-grid">
                {[0, 1, 2, 3].map((invIdx) => (
                  <button
                    key={invIdx}
                    type="button"
                    disabled={invIdx >= midiNotes.length}
                    className={`pill ${inversion === invIdx ? 'is-selected' : ''}`}
                    onClick={() => handleRebuild({ nextInv: invIdx })}
                  >
                    {getInversionLabel(invIdx)}
                  </button>
                ))}
              </div>
            </div>

            <div className="builder-group">
              <span className="group-label">Voicing Spread</span>
              <div className="pill-grid">
                {VOICING_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`pill ${voicingStyle === st.id ? 'is-selected' : ''}`}
                    onClick={() => handleRebuild({ nextStyle: st.id })}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lab-right-col">
          <div className="panel-card">
            <div className="builder-group">
              <span className="group-label">1. Root Note</span>
              <div className="pill-grid">
                {ROOT_OPTIONS.map((opt) => (
                  <button
                    key={opt.pc}
                    type="button"
                    className={`pill ${rootPc === opt.pc ? 'is-selected' : ''}`}
                    onClick={() => handleRebuild({ nextRootPc: opt.pc })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="builder-group">
              <span className="group-label">2. Chord Quality</span>
              <div className="pill-grid">
                {QUALITIES.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    className={`pill ${qualityId === q.id ? 'is-selected' : ''}`}
                    onClick={() => handleRebuild({ nextQuality: q.id })}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="builder-group">
              <span className="group-label">3. Color Extensions</span>
              <div className="pill-grid">
                {EXTENSIONS.map((ext) => (
                  <button
                    key={ext.id}
                    type="button"
                    className={`pill ${activeExts.includes(ext.id) ? 'is-selected' : ''}`}
                    onClick={() => toggleExtension(ext.id)}
                  >
                    + {ext.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lab-save-row">
              <button type="button" className="btn btn-primary" onClick={handleSaveChord}>
                <BookmarkPlus size={15} /> Save {chordInfo.symbol}
              </button>
            </div>

            {savedChords.length > 0 && (
              <div className="saved-list">
                <div className="group-label">Saved Voicings</div>
                {savedChords.map((item) => (
                  <div key={item.id} className="saved-item">
                    <button
                      type="button"
                      className="saved-load-btn"
                      onClick={() => commitNotes(item.midis, item.rootPc, preferFlat, true)}
                    >
                      <strong>{item.symbol}</strong> — {item.name}
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Delete saved chord"
                      onClick={() => setSavedChords(deleteLabChord(item.id))}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

