import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Square,
} from 'lucide-react';
import PianoKeyboard from '../PianoKeyboard';
import StaffNotation from '../StaffNotation';
import PassageTimingEditor from './PassageTimingEditor';
import { audioEngine } from '../../engine/audioEngine';
import { midiToPitchClass } from '../../engine/musicTheory';
import { getSessionUser } from '../../utils/auth';
import { useYouTubePassagePlayer } from '../../hooks/useYouTubePassagePlayer';
import {
  fetchIsAdmin,
  fetchPassagesForLesson,
  formatTimeSec,
  getActiveChordIndexAtTime,
  normalizePassage,
} from '../../services/songPassageService';

const SPEED_OPTIONS = [0.75, 1, 1.25];

export default function RealSongsPanel({
  lessonId,
  songs = [],
  preferFlat = false,
  songsStatus = { completedCount: 0, totalCount: 0, allCompleted: true, bySongId: {} },
  isHydratingProgress = false,
  onSongInteract,
  onProceedToPractice,
}) {
  const [passages, setPassages] = useState(() =>
    songs.map((s) => normalizePassage(s, lessonId))
  );
  const [selectedSongIdx, setSelectedSongIdx] = useState(0);
  const [manualChordIdx, setManualChordIdx] = useState(0);
  const [isPlayingSynthProg, setIsPlayingSynthProg] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminEditor, setShowAdminEditor] = useState(false);
  const [previewBounds, setPreviewBounds] = useState(null);

  const playerHostRef = useRef(null);

  // Load Supabase passage timings (if migrated) & check admin role
  useEffect(() => {
    let active = true;
    const user = getSessionUser();
    fetchPassagesForLesson(lessonId, songs).then((loaded) => {
      if (active) setPassages(loaded);
    });
    if (user?.id) {
      fetchIsAdmin(user.id).then((flag) => {
        if (active) setIsAdmin(flag);
      });
    }
    return () => {
      active = false;
      audioEngine.stop();
    };
  }, [lessonId, songs]);

  const activeSong = passages[selectedSongIdx] || passages[0];
  const effectiveStart = previewBounds ? previewBounds.startTime : activeSong?.startTime || 0;
  const effectiveEnd = previewBounds ? previewBounds.endTime : activeSong?.endTime || 0;
  const effectiveChords = previewBounds ? previewBounds.chords : activeSong?.chords || [];

  const {
    playerState,
    currentTime,
    playbackRate,
    errorMsg,
    playPassage,
    pausePassage,
    replayPassage,
    seekTo,
    setPlaybackRate,
    stopPlayback,
  } = useYouTubePassagePlayer({
    containerRef: playerHostRef,
    youtubeId: activeSong?.youtubeId || '',
    startTime: effectiveStart,
    endTime: effectiveEnd,
    allowUnbounded: showAdminEditor && isAdmin,
  });

  // Single source of truth: when playback time matches a verified chord range, drive active chord from currentTime
  const syncedChordIdx = getActiveChordIndexAtTime(effectiveChords, currentTime);
  const activeChordIdx = syncedChordIdx !== -1 ? syncedChordIdx : manualChordIdx;
  const activeChord = effectiveChords[activeChordIdx] || effectiveChords[0] || { label: '', notes: [] };

  const hasBoundedPassage = Number.isFinite(effectiveEnd) && effectiveEnd > effectiveStart;
  const passageDuration = hasBoundedPassage ? effectiveEnd - effectiveStart : 0;
  const progressPct = hasBoundedPassage
    ? Math.max(0, Math.min(100, ((currentTime - effectiveStart) / passageDuration) * 100))
    : 0;

  // Mark 'song' interaction automatically if the YouTube player enters PLAYING state
  useEffect(() => {
    if (playerState === 'playing' && activeSong?.songId) {
      onSongInteract?.(activeSong.songId, 'song');
    }
  }, [playerState, activeSong?.songId, onSongInteract]);

  const handleSelectSong = (idx) => {
    audioEngine.stop();
    stopPlayback();
    setIsPlayingSynthProg(false);
    setPreviewBounds(null);
    setSelectedSongIdx(idx);
    setManualChordIdx(0);
  };

  const handleChordClick = (idx) => {
    const ch = effectiveChords[idx];
    if (!ch) return;
    setManualChordIdx(idx);
    onSongInteract?.(activeSong.songId, 'chords');

    const hasVerifiedRange = Number.isFinite(ch.endTime) && ch.endTime > ch.startTime;
    if (hasVerifiedRange) {
      seekTo(ch.startTime);
      return;
    }

    audioEngine.stop();
    setIsPlayingSynthProg(false);
    audioEngine.playChord(ch.notes, { arpeggiate: true, strumMs: 55, duration: '2n' });
  };

  const handlePlaySynthProgression = () => {
    if (isPlayingSynthProg) {
      audioEngine.stop();
      setIsPlayingSynthProg(false);
      return;
    }
    if (!effectiveChords.length) return;
    pausePassage();
    setIsPlayingSynthProg(true);
    setManualChordIdx(0);
    onSongInteract?.(activeSong.songId, 'chords');
    audioEngine.playProgression(
      effectiveChords.map((c) => c.notes),
      {
        stepMs: 950,
        onStep: (idx) => setManualChordIdx(idx),
        onDone: () => setIsPlayingSynthProg(false),
      }
    );
  };

  const handleTimelineClick = (e) => {
    if (!hasBoundedPassage) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekTo(effectiveStart + ratio * passageDuration);
  };

  const handlePreviewFromEditor = (draft) => {
    setPreviewBounds(draft);
    seekTo(draft.startTime || 0);
    playPassage();
  };

  const handleSavedTiming = (savedDraft) => {
    setPreviewBounds(null);
    setPassages((prev) =>
      prev.map((item, i) => (i === selectedSongIdx ? normalizePassage(savedDraft, lessonId) : item))
    );
  };

  if (!activeSong) {
    return null;
  }

  const allNotes = effectiveChords.flatMap((c) => c.notes);
  const minMidi = allNotes.length ? Math.min(...allNotes) : 48;
  const maxMidi = allNotes.length ? Math.max(...allNotes) : 72;
  const startMidi = Math.min(48, Math.floor(minMidi / 12) * 12);
  const endMidi = Math.max(72, maxMidi + 2);

  const highlightedNotes = (activeChord.notes || []).map((m, idx) => ({
    midi: m,
    role: idx === 0 ? 'root' : idx === 3 ? 'seventh' : idx >= 4 ? 'extension' : 'guide',
    label: midiToPitchClass(m, preferFlat),
  }));

  const watchUrl = `https://youtu.be/${activeSong.youtubeId}?t=${Math.floor(effectiveStart)}`;
  const activeProgress = songsStatus.bySongId?.[activeSong.songId] || {
    songPlayed: false,
    chordsExplored: false,
    done: false,
  };

  return (
    <div className="real-songs-panel">
      <div className="songs-progress-banner">
        <div className="songs-progress-meta">
          <span className="badge badge-primary">
            {isHydratingProgress
              ? 'Syncing Progress...'
              : `${songsStatus.completedCount} / ${songsStatus.totalCount} Songs Completed`}
          </span>
          <span className="songs-progress-note">
            {isHydratingProgress
              ? 'Loading your saved song and chord progress from your account.'
              : songsStatus.allCompleted
              ? 'All songs & chord progressions explored — Practice & Check is unlocked.'
              : 'Listen to every song and explore its chord progression to unlock Practice & Check.'}
          </span>
        </div>
        {!isHydratingProgress && songsStatus.allCompleted && onProceedToPractice && (
          <button type="button" className="btn btn-primary" onClick={onProceedToPractice}>
            Practice &amp; Check <ArrowRight size={14} />
          </button>
        )}
      </div>

      <div className="song-tabs-strip" role="tablist" aria-label="Mapped Reference Songs">
        {passages.map((item, idx) => {
          const st = songsStatus.bySongId?.[item.songId] || {};
          const stepsDone = (st.songPlayed ? 1 : 0) + (st.chordsExplored ? 1 : 0);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selectedSongIdx === idx}
              className={`song-tab-btn ${selectedSongIdx === idx ? 'is-active' : ''} ${st.done ? 'is-done' : ''}`}
              onClick={() => handleSelectSong(idx)}
            >
              <div className="song-tab-top">
                <strong>{item.song}</strong>
                <span className="song-tab-status">
                  {st.done ? <Check size={12} /> : `${stepsDone}/2`}
                </span>
              </div>
              <span>{item.artist}</span>
            </button>
          );
        })}
      </div>

      <div className="song-player-grid">
        {/* Left: Synchronised YouTube IFrame Player + Transport + Theory Block */}
        <div className="song-left-col">
          <div className="song-embed-card">
            <div className="song-embed-head">
              <div>
                <div className="song-badge-row">
                  <span className="badge badge-primary">{activeSong.timestampLabel}</span>
                  <span className="badge">{activeSong.verificationStatus}</span>
                </div>
                <h4>{activeSong.song} — {activeSong.artist}</h4>
              </div>
              <div className="btn-row">
                {isAdmin && (
                  <button
                    type="button"
                    className={`btn ${showAdminEditor ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setShowAdminEditor((v) => !v)}
                  >
                    <Sliders size={13} /> Timing Editor
                  </button>
                )}
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                  onClick={() => onSongInteract?.(activeSong.songId, 'song')}
                >
                  <ExternalLink size={13} /> Open at Timestamp
                </a>
              </div>
            </div>

            <div className="song-embed-frame">
              <div ref={playerHostRef} className="yt-api-host" />
            </div>

            {errorMsg && <p className="song-player-error">{errorMsg}</p>}

            {/* Passage Boundary Transport */}
            <div className="song-transport-bar">
              <div className="btn-row">
                {playerState === 'playing' ? (
                  <button type="button" className="btn btn-primary" onClick={pausePassage}>
                    <Pause size={13} /> Pause
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      onSongInteract?.(activeSong.songId, 'song');
                      playPassage();
                    }}
                  >
                    <Play size={13} /> {playerState === 'completed' ? 'Play Again' : 'Play Passage'}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    onSongInteract?.(activeSong.songId, 'song');
                    replayPassage();
                  }}
                >
                  <RotateCcw size={13} /> Replay
                </button>
              </div>

              <div className="song-transport-meta">
                <span className="song-time-readout">
                  {formatTimeSec(currentTime)}
                  {hasBoundedPassage ? ` / ${formatTimeSec(effectiveEnd)}` : ' (no end bound)'}
                </span>
                {playerState === 'buffering' && <span className="badge">Buffering…</span>}
                {playerState === 'completed' && <span className="badge badge-primary">Passage End</span>}
              </div>

              <div className="song-speed-group" role="group" aria-label="Playback Speed">
                {SPEED_OPTIONS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    className={`song-speed-btn ${playbackRate === rate ? 'is-active' : ''}`}
                    onClick={() => setPlaybackRate(rate)}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>

            {hasBoundedPassage && (
              <div
                className="song-passage-timeline"
                role="slider"
                aria-label="Passage timeline"
                aria-valuemin={effectiveStart}
                aria-valuemax={effectiveEnd}
                aria-valuenow={Number(currentTime.toFixed(1))}
                tabIndex={0}
                onClick={handleTimelineClick}
              >
                <div className="song-passage-fill" style={{ width: `${progressPct}%` }} />
              </div>
            )}
          </div>

          <div className="song-theory-block">
            <span className="group-label">HOW THIS MODULE WORKS IN THIS SONG</span>
            <h4>{activeSong.theoryTitle}</h4>
            <p>{activeSong.theoryExplanation}</p>
            <div className="song-checklist">
              <span className={activeProgress.songPlayed ? 'is-checked' : ''}>
                <Check size={12} /> Hear song passage
              </span>
              <span className={activeProgress.chordsExplored ? 'is-checked' : ''}>
                <Check size={12} /> Explore chords on piano
              </span>
            </div>
          </div>
        </div>

        {/* Right: Synchronised Chord Progression on Piano + Staff Notation */}
        <div className="song-right-col">
          <div className="now-playing-bar">
            <div>
              <span className="badge">
                {syncedChordIdx !== -1 ? 'Synced to Video' : 'Harmony Breakdown'}
              </span>
              <h3>{activeChord.label || 'Chord Progression'}</h3>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handlePlaySynthProgression}
            >
              {isPlayingSynthProg ? (
                <>
                  <Square size={14} /> Stop Synth
                </>
              ) : (
                <>
                  <Play size={14} /> Play Synth Chords
                </>
              )}
            </button>
          </div>

          <div className="song-progression-steps" aria-label="Chord Progression Steps">
            {effectiveChords.map((ch, idx) => {
              const hasTiming = Number.isFinite(ch.endTime) && ch.endTime > ch.startTime;
              return (
                <button
                  key={`${ch.id || ch.label}-${idx}`}
                  type="button"
                  className={`song-step-btn ${activeChordIdx === idx ? 'is-active' : ''}`}
                  onClick={() => handleChordClick(idx)}
                  title={
                    hasTiming
                      ? `Jump to ${formatTimeSec(ch.startTime)}`
                      : 'Click to hear on Harmonica piano (timing unverified)'
                  }
                >
                  <span className="song-step-idx">
                    {hasTiming ? formatTimeSec(ch.startTime) : `0${idx + 1}`}
                  </span>
                  <strong>{ch.label}</strong>
                </button>
              );
            })}
          </div>

          <PianoKeyboard
            startMidi={startMidi}
            endMidi={endMidi}
            highlightedNotes={highlightedNotes}
            preferFlat={preferFlat}
            onKeyClick={() => onSongInteract?.(activeSong.songId, 'chords')}
          />

          <StaffNotation
            mode="chord"
            notes={activeChord.notes || []}
            preferFlat={preferFlat}
            caption={`${activeSong.song} — ${activeChord.label}`}
          />
        </div>
      </div>

      {isAdmin && showAdminEditor && (
        <PassageTimingEditor
          key={activeSong.id}
          passage={activeSong}
          currentTime={currentTime}
          onPreviewPassage={handlePreviewFromEditor}
          onSaved={handleSavedTiming}
        />
      )}
    </div>
  );
}
