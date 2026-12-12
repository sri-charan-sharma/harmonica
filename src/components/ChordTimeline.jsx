import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Play, Pause, RotateCcw, Clock, AlertCircle } from 'lucide-react';

function formatTime(sec) {
  if (typeof sec !== 'number' || Number.isNaN(sec)) return '0.0s';
  if (sec >= 60) {
    const mins = Math.floor(sec / 60);
    const rem = (sec % 60).toFixed(1).padStart(4, '0');
    return `${mins}:${rem}`;
  }
  return `${sec.toFixed(1)}s`;
}

export default function ChordTimeline({
  chords = [],
  durationSeconds = 0,
  audioSrc = '',
  activeChordIdx = null,
  onSelectChord,
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioError, setAudioError] = useState('');

  const audioRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const trackWrapRef = useRef(null);
  const rafRef = useRef(null);
  const lastSyncedIdxRef = useRef(null);

  const timedChords = useMemo(
    () =>
      chords
        .map((item, idx) => ({
          idx,
          label: typeof item === 'string' ? item : item?.label,
          start: typeof item?.start === 'number' ? item.start : null,
          end: typeof item?.end === 'number' ? item.end : null,
        }))
        .filter((c) => c.label),
    [chords]
  );

  const hasTimestamps =
    timedChords.length > 0 &&
    timedChords.every((c) => c.start !== null && c.end !== null && c.end > c.start);

  const timelineEnd = useMemo(() => {
    if (!hasTimestamps) return 0;
    const maxChordEnd = Math.max(...timedChords.map((c) => c.end));
    return Math.max(durationSeconds || 0, maxChordEnd, 0.1);
  }, [hasTimestamps, timedChords, durationSeconds]);

  const syncChordForTime = useCallback(
    (timeSec, playAudio = false) => {
      if (!hasTimestamps) return;
      const active = timedChords.find((c) => timeSec >= c.start && timeSec < c.end);
      if (active && lastSyncedIdxRef.current !== active.idx) {
        lastSyncedIdxRef.current = active.idx;
        onSelectChord?.(active.label, active.idx, { playAudio });
      }
    },
    [hasTimestamps, timedChords, onSelectChord]
  );

  const keepPlayheadVisible = useCallback(
    (timeSec) => {
      const container = scrollContainerRef.current;
      const track = trackWrapRef.current;
      if (!container || !track || timelineEnd <= 0) return;
      const trackWidth = track.clientWidth;
      const playheadPx = (timeSec / timelineEnd) * trackWidth;
      const viewLeft = container.scrollLeft;
      const viewWidth = container.clientWidth;
      const margin = Math.min(96, viewWidth * 0.2);

      if (playheadPx > viewLeft + viewWidth - margin) {
        container.scrollLeft = Math.max(0, playheadPx - viewWidth * 0.3);
      } else if (playheadPx < viewLeft + margin * 0.5) {
        container.scrollLeft = Math.max(0, playheadPx - margin);
      }
    },
    [timelineEnd]
  );

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return undefined;
    }

    const step = () => {
      const audio = audioRef.current;
      if (!audio) return;
      const t = audio.currentTime || 0;
      setCurrentTime(t);
      syncChordForTime(t, false);
      keepPlayheadVisible(t);
      if (!audio.paused && !audio.ended) {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, syncChordForTime, keepPlayheadVisible]);

  // Reset playback state cleanly if the audio source changes
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    lastSyncedIdxRef.current = null;
  }, [audioSrc]);

  const handleTogglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !audioSrc) {
      setAudioError('No authorised audio source is available for playback.');
      return;
    }
    setAudioError('');
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    try {
      await audio.play();
      setIsPlaying(true);
      syncChordForTime(audio.currentTime || 0, false);
    } catch (err) {
      setIsPlaying(false);
      setAudioError(err?.message || 'Unable to play this audio source in the browser.');
    }
  };

  const handleRestart = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
    }
    lastSyncedIdxRef.current = null;
    setCurrentTime(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = 0;
    }
    if (isPlaying) {
      syncChordForTime(0, false);
    }
  };

  const handleChordBlockClick = (chord) => {
    const audio = audioRef.current;
    if (audio && audioSrc) {
      audio.currentTime = chord.start;
      setCurrentTime(chord.start);
      keepPlayheadVisible(chord.start);
    }
    lastSyncedIdxRef.current = chord.idx;
    onSelectChord?.(chord.label, chord.idx, { playAudio: !isPlaying });
  };

  if (!timedChords.length) return null;

  if (!hasTimestamps) {
    return (
      <div className="pill-grid">
        {timedChords.map((c) => (
          <button
            key={`${c.label}-${c.idx}`}
            type="button"
            className={`pill ${activeChordIdx === c.idx ? 'is-selected' : ''}`}
            onClick={() => onSelectChord?.(c.label, c.idx, { playAudio: true })}
          >
            {c.label}
          </button>
        ))}
      </div>
    );
  }

  const rulerTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    pct: ratio * 100,
    label: formatTime(timelineEnd * ratio),
  }));

  const minTrackWidthPx = Math.max(640, timedChords.length * 78);
  const showPlayhead = isPlaying || currentTime > 0;

  return (
    <div className="chord-timeline">
      <audio
        ref={audioRef}
        src={audioSrc || undefined}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => {
          setIsPlaying(false);
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime || 0);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
          lastSyncedIdxRef.current = null;
        }}
        onTimeUpdate={() => {
          if (!isPlaying && audioRef.current) {
            setCurrentTime(audioRef.current.currentTime || 0);
          }
        }}
        onError={() => {
          setIsPlaying(false);
          setAudioError('Could not load the audio stream for playback.');
        }}
      />

      <div className="chord-timeline-toolbar">
        <span className="chord-timeline-summary">
          <Clock size={13} />
          <span>
            {timedChords.length} chord events • {formatTime(currentTime)} / {formatTime(timelineEnd)}
          </span>
        </span>
        <div className="chord-timeline-controls">
          {currentTime > 0 && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleRestart}
              title="Restart from 0.0s"
            >
              <RotateCcw size={13} /> Restart
            </button>
          )}
          <button
            type="button"
            className={`btn ${isPlaying ? 'btn-primary' : 'btn-secondary'}`}
            disabled={!audioSrc}
            onClick={handleTogglePlay}
          >
            {isPlaying ? (
              <>
                <Pause size={13} /> Pause Timeline
              </>
            ) : (
              <>
                <Play size={13} /> {currentTime > 0 ? 'Resume Timeline' : 'Play Timeline'}
              </>
            )}
          </button>
        </div>
      </div>

      {audioError && (
        <div className="audio-ai-error" role="alert">
          <AlertCircle size={15} />
          <span>{audioError}</span>
        </div>
      )}

      <div ref={scrollContainerRef} className="chord-timeline-scroll">
        <div
          ref={trackWrapRef}
          className="chord-timeline-track-wrap"
          style={{ minWidth: `${minTrackWidthPx}px` }}
        >
          {/* Time Ruler */}
          <div className="chord-timeline-ruler" aria-hidden="true">
            {rulerTicks.map((tick) => (
              <span
                key={tick.pct}
                className="chord-timeline-tick"
                style={{ left: `${tick.pct}%` }}
              >
                {tick.label}
              </span>
            ))}
          </div>

          {/* Proportional Chord Blocks */}
          <div className="chord-timeline-lane" role="list" aria-label="Time-aligned chord progression">
            {timedChords.map((chord) => {
              const leftPct = (chord.start / timelineEnd) * 100;
              const widthPct = ((chord.end - chord.start) / timelineEnd) * 100;
              const isInPlaybackWindow =
                showPlayhead && currentTime >= chord.start && currentTime < chord.end;
              const isSelected = activeChordIdx === chord.idx;

              return (
                <button
                  key={`${chord.label}-${chord.idx}`}
                  type="button"
                  role="listitem"
                  style={{
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                  }}
                  className={`chord-timeline-block ${isSelected ? 'is-selected' : ''} ${
                    isInPlaybackWindow ? 'is-playing' : ''
                  }`}
                  title={`${chord.label} (${formatTime(chord.start)} – ${formatTime(chord.end)})`}
                  onClick={() => handleChordBlockClick(chord)}
                >
                  <strong className="chord-timeline-label">{chord.label}</strong>
                  <span className="chord-timeline-range">
                    {chord.start.toFixed(1)}s–{chord.end.toFixed(1)}s
                  </span>
                </button>
              );
            })}

            {/* Moving Vertical Playhead driven by audio.currentTime */}
            {showPlayhead && (
              <div
                className="chord-timeline-playhead"
                style={{ left: `${Math.min(100, (currentTime / timelineEnd) * 100)}%` }}
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
