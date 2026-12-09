import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion } from 'motion/react';
import { PANEL_TRANSITION } from '../../utils/motionSystem';
import {
  Play,
  Pause,
  Square,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  BookmarkPlus,
  Volume2,
  Undo2,
  Redo2,
} from 'lucide-react';
import {
  ROOT_OPTIONS,
  isBlackKey,
  findChordTypeById,
  buildChordMidi,
  voiceLeadChord,
  identifyChord,
  midiToNoteName,
  midiToPitchClass,
} from '../../engine/musicTheory';
import { audioEngine } from '../../engine/audioEngine';
import {
  loadAppState,
  saveCustomProgression,
  deleteCustomProgression,
} from '../../utils/storage';

const ROLL_HIGH_MIDI = 76; // E5
const ROLL_LOW_MIDI = 48;  // C3
const PITCH_ROWS = Array.from(
  { length: ROLL_HIGH_MIDI - ROLL_LOW_MIDI + 1 },
  (_, i) => ROLL_HIGH_MIDI - i
);

const DIATONIC_CHORDS = [
  { offset: 0, chordId: 'maj7', roman: 'Imaj7' },
  { offset: 2, chordId: 'min7', roman: 'ii7' },
  { offset: 4, chordId: 'min7', roman: 'iii7' },
  { offset: 5, chordId: 'maj7', roman: 'IVmaj7' },
  { offset: 7, chordId: 'dom7', roman: 'V7' },
  { offset: 9, chordId: 'min7', roman: 'vi7' },
  { offset: 11, chordId: 'm7b5', roman: 'viiø7' },
];

const METER_PRESETS = [
  { id: '4/4', label: '4/4', beats: 4 },
  { id: '3/4', label: '3/4', beats: 3 },
  { id: '5/4', label: '5/4', beats: 5 },
  { id: '6/8', label: '6/8', beats: 6 },
  { id: 'custom', label: 'Custom', beats: 7 },
];

const QUANTIZE_OPTIONS = [
  { id: '1/2', label: '1/2', factor: 0.5 },
  { id: '1/4', label: '1/4', factor: 1 },
  { id: '1/8', label: '1/8', factor: 2 },
  { id: '1/16', label: '1/16', factor: 4 },
  { id: '1/32', label: '1/32', factor: 8 },
  { id: '1/64', label: '1/64', factor: 16 },
  { id: '1/128', label: '1/128', factor: 32 },
];

const INITIAL_BARS = [
  { id: 'b1', offset: 2, chordId: 'min7', roman: 'ii7', customEvents: null },
  { id: 'b2', offset: 7, chordId: 'dom7', roman: 'V7', customEvents: null },
  { id: 'b3', offset: 0, chordId: 'maj7', roman: 'Imaj7', customEvents: null },
  { id: 'b4', offset: 9, chordId: 'min7', roman: 'vi7', customEvents: null },
];

function computeBarMidis(bar, rootMidi, smoothVoiceLead, prevCenterMidi = 64) {
  const def = findChordTypeById(bar.chordId);
  const raw = buildChordMidi(rootMidi + bar.offset, def.intervals);
  const clamped = raw.map((m) => {
    let n = m;
    while (n > ROLL_HIGH_MIDI) n -= 12;
    while (n < ROLL_LOW_MIDI) n += 12;
    return n;
  });
  return smoothVoiceLead ? voiceLeadChord(clamped, prevCenterMidi) : clamped.sort((a, b) => a - b);
}

export default function ProgressionStudioModule({ isActive = true }) {
  const [rootPc, setRootPc] = useState(0); // C
  const [bpm, setBpm] = useState(96);
  const [meterId, setMeterId] = useState('4/4');
  const [customBeats, setCustomBeats] = useState(7);
  const [quantizeId, setQuantizeId] = useState('1/8');
  const [metronomeOn, setMetronomeOn] = useState(true);
  const [smoothVoiceLead, setSmoothVoiceLead] = useState(true);

  const [bars, setBars] = useState(INITIAL_BARS);
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [marquee, setMarquee] = useState(null); // { startX, startY, currX, currY }
  const [resizingNote, setResizingNote] = useState(null); // { barIdx, eventId, edge, origStart, origSpan, laneLeft, laneWidth, liveStart, liveSpan }

  const [savedProgs, setSavedProgs] = useState(() => loadAppState().savedProgressions || []);

  // Transport state: 'stopped' | 'playing' | 'paused'
  const [transportState, setTransportState] = useState('stopped');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [activeBeat, setActiveBeat] = useState(-1);
  const [isDraggingPlayhead, setIsDraggingPlayhead] = useState(false);

  const rafRef = useRef(null);
  const rollGridRef = useRef(null);
  const lastFrameRef = useRef(0);
  const elapsedRef = useRef(0);
  const lastTriggeredStepRef = useRef(-1);
  const lastTriggeredBeatRef = useRef(-1);
  const dragMovedRef = useRef(false);

  const beatsPerBar =
    meterId === 'custom'
      ? Math.max(2, Math.min(12, Number(customBeats) || 4))
      : METER_PRESETS.find((m) => m.id === meterId)?.beats || 4;

  const quantizeOpt = QUANTIZE_OPTIONS.find((q) => q.id === quantizeId) || QUANTIZE_OPTIONS[2];
  const stepsPerBar = Math.max(1, Math.round(beatsPerBar * quantizeOpt.factor));

  const selectedRoot = ROOT_OPTIONS.find((r) => r.pc === rootPc) || ROOT_OPTIONS[0];
  const preferFlat = selectedRoot.preferFlat;
  const rootMidi = 60 + rootPc;
  const rootName = midiToPitchClass(rootMidi, preferFlat);

  // Compute quantized note events per bar ({ id, midi, startRatio, spanRatio })
  const resolvedBars = useMemo(() => {
    const out = [];
    let runningCenter = rootMidi + 4;
    for (const bar of bars) {
      let events;
      if (bar.customEvents) {
        events = bar.customEvents;
      } else {
        const midis = computeBarMidis(bar, rootMidi, smoothVoiceLead, runningCenter);
        events = midis.map((m) => ({
          id: `${bar.id}-${m}-0`,
          midi: m,
          startRatio: 0,
          spanRatio: 1,
        }));
      }

      const uniqueMidis = Array.from(new Set(events.map((ev) => ev.midi)));
      if (uniqueMidis.length) {
        const avg = uniqueMidis.reduce((s, m) => s + m, 0) / uniqueMidis.length;
        runningCenter = Math.round(avg);
      }
      const chordInfo = identifyChord(uniqueMidis, (rootPc + bar.offset) % 12, preferFlat);
      out.push({
        ...bar,
        midis: uniqueMidis,
        events,
        symbol: chordInfo.symbol,
      });
    }
    return out;
  }, [bars, rootMidi, rootPc, preferFlat, smoothVoiceLead]);

  const commitBars = useCallback(
    (nextBars) => {
      setPast((p) => [...p.slice(-39), bars]);
      setFuture([]);
      setBars(nextBars);
    },
    [bars]
  );

  const handleUndo = useCallback(() => {
    if (!past.length) return;
    const prev = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [bars, ...f]);
    setBars(prev);
    setSelectedIds([]);
  }, [past, bars]);

  const handleRedo = useCallback(() => {
    if (!future.length) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p, bars]);
    setBars(next);
    setSelectedIds([]);
  }, [future, bars]);

  const handleDeleteSelected = useCallback(() => {
    if (!selectedIds.length) return;
    const selSet = new Set(selectedIds);
    const nextBars = resolvedBars.map((bar) => {
      const remaining = bar.events.filter((ev) => !selSet.has(ev.id));
      if (remaining.length === bar.events.length) {
        return { id: bar.id, offset: bar.offset, chordId: bar.chordId, roman: bar.roman, customEvents: bar.customEvents };
      }
      return {
        id: bar.id,
        offset: bar.offset,
        chordId: bar.chordId,
        roman: bar.roman,
        customEvents: remaining,
      };
    });
    commitBars(nextBars);
    setSelectedIds([]);
  }, [selectedIds, resolvedBars, commitBars]);

  // Keyboard shortcuts: Delete/Backspace, Ctrl+Z, Ctrl+Y (or Ctrl+Shift+Z)
  useEffect(() => {
    if (!isActive) return undefined;

    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      const isMod = e.ctrlKey || e.metaKey;
      if (isMod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (isMod && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleDeleteSelected();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, handleUndo, handleRedo, handleDeleteSelected, selectedIds.length]);

  const beatMs = 60000 / bpm;
  const barMs = beatMs * beatsPerBar;
  const totalMs = Math.max(1, resolvedBars.length * barMs);
  const stepMs = barMs / stepsPerBar;
  const progressRatio = Math.min(1, Math.max(0, elapsedMs / totalMs));
  const playingBarIdx =
    transportState === 'stopped' ? -1 : Math.min(resolvedBars.length - 1, Math.floor(elapsedMs / barMs));

  useEffect(() => {
    if (transportState !== 'playing') {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return undefined;
    }

    lastFrameRef.current = performance.now();

    const step = (now) => {
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;
      const nextElapsed = elapsedRef.current + delta;

      if (nextElapsed >= totalMs) {
        elapsedRef.current = 0;
        lastTriggeredStepRef.current = -1;
        lastTriggeredBeatRef.current = -1;
        setElapsedMs(0);
        setActiveBeat(-1);
        setTransportState('stopped');
        audioEngine.stop();
        return;
      }

      elapsedRef.current = nextElapsed;
      setElapsedMs(nextElapsed);

      const globalStepIdx = Math.floor(nextElapsed / stepMs);
      if (globalStepIdx !== lastTriggeredStepRef.current) {
        lastTriggeredStepRef.current = globalStepIdx;
        const barIdx = Math.floor(globalStepIdx / stepsPerBar);
        const stepInBar = globalStepIdx % stepsPerBar;
        const bar = resolvedBars[barIdx];
        if (bar) {
          const stepStart = stepInBar / stepsPerBar;
          const stepEnd = (stepInBar + 1) / stepsPerBar;
          const startingHere = bar.events.filter(
            (ev) => ev.startRatio >= stepStart - 0.0001 && ev.startRatio < stepEnd - 0.0001
          );
          startingHere.forEach((ev) => {
            const durSec = Math.max(0.08, (ev.spanRatio * barMs) / 1000 * 0.92);
            audioEngine.playNote(ev.midi, durSec);
          });
        }
      }

      const globalBeatIdx = Math.floor(nextElapsed / beatMs);
      if (globalBeatIdx !== lastTriggeredBeatRef.current) {
        lastTriggeredBeatRef.current = globalBeatIdx;
        const beatInBar = globalBeatIdx % beatsPerBar;
        setActiveBeat(beatInBar);
        if (metronomeOn && audioEngine.clickSynth) {
          audioEngine.clickSynth.triggerAttackRelease(beatInBar === 0 ? 'C6' : 'G5', '64n');
        }
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [transportState, totalMs, barMs, beatMs, stepMs, stepsPerBar, beatsPerBar, metronomeOn, resolvedBars]);

  const scrubToClientX = (clientX) => {
    const gridEl = rollGridRef.current;
    if (!gridEl) return;
    const rect = gridEl.getBoundingClientRect();
    const timelineLeft = rect.left + 74;
    const timelineWidth = Math.max(1, rect.width - 74);
    const ratio = Math.min(1, Math.max(0, (clientX - timelineLeft) / timelineWidth));
    const nextElapsed = ratio * totalMs;

    elapsedRef.current = nextElapsed;
    setElapsedMs(nextElapsed);
    lastTriggeredStepRef.current = Math.floor(nextElapsed / stepMs) - 1;
    lastTriggeredBeatRef.current = Math.floor(nextElapsed / beatMs) - 1;
    if (transportState === 'stopped' && ratio > 0) {
      setTransportState('paused');
    }
  };

  useEffect(() => {
    if (!isDraggingPlayhead) return undefined;
    const handleMove = (e) => scrubToClientX(e.clientX);
    const handleUp = () => setIsDraggingPlayhead(false);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  });

  // Marquee drag selection on the piano roll grid
  useEffect(() => {
    if (!marquee) return undefined;

    const handleMove = (e) => {
      const gridEl = rollGridRef.current;
      if (!gridEl) return;
      const rect = gridEl.getBoundingClientRect();
      const currX = e.clientX - rect.left;
      const currY = e.clientY - rect.top;
      if (Math.hypot(currX - marquee.startX, currY - marquee.startY) > 4) {
        dragMovedRef.current = true;
      }
      setMarquee((prev) => (prev ? { ...prev, currX, currY } : null));

      const minX = Math.min(marquee.startX, currX) + rect.left;
      const maxX = Math.max(marquee.startX, currX) + rect.left;
      const minY = Math.min(marquee.startY, currY) + rect.top;
      const maxY = Math.max(marquee.startY, currY) + rect.top;

      const hits = [];
      gridEl.querySelectorAll('[data-event-id]').forEach((node) => {
        const b = node.getBoundingClientRect();
        if (b.right >= minX && b.left <= maxX && b.bottom >= minY && b.top <= maxY) {
          hits.push(node.getAttribute('data-event-id'));
        }
      });
      setSelectedIds(hits);
    };

    const handleUp = () => {
      setMarquee(null);
      setTimeout(() => {
        dragMovedRef.current = false;
      }, 0);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [marquee]);

  // Note edge resizing (quantized to current grid)
  useEffect(() => {
    if (!resizingNote) return undefined;

    const minSpan = 1 / stepsPerBar;

    const handleMove = (e) => {
      const ratio = Math.min(
        1,
        Math.max(0, (e.clientX - resizingNote.laneLeft) / Math.max(1, resizingNote.laneWidth))
      );
      const snapped = Math.round(ratio * stepsPerBar) / stepsPerBar;

      if (resizingNote.edge === 'right') {
        const nextSpan = Math.max(
          minSpan,
          Math.min(1 - resizingNote.origStart, snapped - resizingNote.origStart)
        );
        setResizingNote((prev) => (prev ? { ...prev, liveSpan: nextSpan } : null));
      } else {
        const origEnd = resizingNote.origStart + resizingNote.origSpan;
        const nextStart = Math.max(0, Math.min(origEnd - minSpan, snapped));
        const nextSpan = origEnd - nextStart;
        setResizingNote((prev) =>
          prev ? { ...prev, liveStart: nextStart, liveSpan: nextSpan } : null
        );
      }
    };

    const handleUp = () => {
      const targetBar = resolvedBars[resizingNote.barIdx];
      if (targetBar) {
        const nextEvents = targetBar.events.map((ev) =>
          ev.id === resizingNote.eventId
            ? { ...ev, startRatio: resizingNote.liveStart, spanRatio: resizingNote.liveSpan }
            : ev
        );
        const nextBars = bars.map((b, i) =>
          i === resizingNote.barIdx ? { ...b, customEvents: nextEvents } : b
        );
        commitBars(nextBars);
      }
      setResizingNote(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [resizingNote, stepsPerBar, resolvedBars, bars, commitBars]);

  const handlePlayPause = async () => {
    await audioEngine.ensureReady();
    if (transportState === 'playing') {
      setTransportState('paused');
      if (audioEngine.synth) audioEngine.synth.releaseAll();
      return;
    }
    if (transportState === 'stopped') {
      elapsedRef.current = 0;
      lastTriggeredStepRef.current = -1;
      lastTriggeredBeatRef.current = -1;
      setElapsedMs(0);
    }
    setTransportState('playing');
  };

  const handleStop = () => {
    audioEngine.stop();
    elapsedRef.current = 0;
    lastTriggeredStepRef.current = -1;
    lastTriggeredBeatRef.current = -1;
    setElapsedMs(0);
    setActiveBeat(-1);
    setTransportState('stopped');
  };

  const handleAddChord = (template) => {
    if (bars.length >= 8) return;
    const nextBar = {
      id: `bar-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      offset: template.offset,
      chordId: template.chordId,
      roman: template.roman,
      customEvents: null,
    };
    const nextMidis = computeBarMidis(nextBar, rootMidi, smoothVoiceLead, 64);
    audioEngine.playChord(nextMidis, { arpeggiate: true, duration: '2n' });
    commitBars([...bars, nextBar]);
  };

  const handleMoveBar = (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= bars.length) return;
    const copy = [...bars];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    commitBars(copy);
  };

  const handleRemoveBar = (idx) => {
    if (bars.length <= 1) return;
    commitBars(bars.filter((_, i) => i !== idx));
  };

  const findHitEvent = (barIdx, midi, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatio = Math.min(0.9999, Math.max(0, (e.clientX - rect.left) / rect.width));
    const stepIdx = Math.floor(clickRatio * stepsPerBar);
    const startRatio = stepIdx / stepsPerBar;
    const currentEvents = resolvedBars[barIdx].events;
    const hit = currentEvents.find(
      (ev) =>
        ev.midi === midi &&
        startRatio >= ev.startRatio - 0.0001 &&
        startRatio < ev.startRatio + ev.spanRatio - 0.0001
    );
    return { hit, startRatio, currentEvents };
  };

  // Single-click: select note if clicked, otherwise clear selection (never inserts on single-click)
  const handleClickQuantizedLane = (barIdx, midi, e) => {
    if (dragMovedRef.current) return;
    const { hit } = findHitEvent(barIdx, midi, e);
    if (hit) {
      audioEngine.playNote(midi, '8n');
      if (e.shiftKey) {
        setSelectedIds((prev) =>
          prev.includes(hit.id) ? prev.filter((id) => id !== hit.id) : [...prev, hit.id]
        );
      } else {
        setSelectedIds([hit.id]);
      }
    } else {
      setSelectedIds([]);
    }
  };

  // Double-click: insert a quantized note at the clicked subdivision
  const handleDoubleClickQuantizedLane = (barIdx, midi, e) => {
    const { hit, startRatio, currentEvents } = findHitEvent(barIdx, midi, e);
    if (hit) return;

    const spanRatio = 1 / stepsPerBar;
    const newId = `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    audioEngine.playNote(midi, Math.max(0.1, (spanRatio * barMs) / 1000));
    const nextEvents = [
      ...currentEvents,
      { id: newId, midi, startRatio, spanRatio },
    ];
    const nextBars = bars.map((b, i) => (i === barIdx ? { ...b, customEvents: nextEvents } : b));
    commitBars(nextBars);
    setSelectedIds([newId]);
  };

  const handleToggleVoiceLead = (checked) => {
    setSmoothVoiceLead(checked);
    commitBars(bars.map((b) => ({ ...b, customEvents: null })));
  };

  const handleSaveProgression = () => {
    const label = `${rootName} (${beatsPerBar}/4): ${resolvedBars.map((b) => b.roman).join(' – ')}`;
    const next = saveCustomProgression({
      id: Date.now().toString(),
      label,
      rootPc,
      slots: bars.map((b) => ({ offset: b.offset, chordId: b.chordId, roman: b.roman })),
    });
    setSavedProgs(next);
  };

  const handleLoadSaved = (item) => {
    handleStop();
    setRootPc(item.rootPc ?? 0);
    commitBars(
      item.slots.map((s, idx) => ({
        id: `loaded-${idx}-${Date.now()}`,
        offset: s.offset,
        chordId: s.chordId,
        roman: s.roman,
        customEvents: null,
      }))
    );
  };

  const barMinWidth = stepsPerBar >= 32 ? 320 : stepsPerBar >= 16 ? 230 : 165;
  const currentSeconds = (elapsedMs / 1000).toFixed(1);
  const totalSeconds = (totalMs / 1000).toFixed(1);

  const marqueeBoxStyle = marquee
    ? {
        left: `${Math.min(marquee.startX, marquee.currX)}px`,
        top: `${Math.min(marquee.startY, marquee.currY)}px`,
        width: `${Math.abs(marquee.currX - marquee.startX)}px`,
        height: `${Math.abs(marquee.currY - marquee.startY)}px`,
      }
    : null;

  return (
    <motion.div className="studio-page" {...PANEL_TRANSITION}>
      {/* Transport & Key Bar */}
      <section className="now-playing-bar studio-transport">
        <div className="studio-title-group">
          <div className="studio-badge-row">
            <span className="badge badge-primary">Progression Studio</span>
            <span className="studio-timer-readout">
              {currentSeconds}s / {totalSeconds}s
            </span>
          </div>
          <h3>
            {rootName} Major • {resolvedBars.map((b) => b.roman).join(' – ')}
          </h3>
        </div>

        <div className="studio-controls-row">
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={!past.length}
              onClick={handleUndo}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={!future.length}
              onClick={handleRedo}
              title="Redo (Ctrl+Y)"
            >
              <Redo2 size={14} />
            </button>
            {selectedIds.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleDeleteSelected}
                title="Delete selected notes (Del)"
              >
                <Trash2 size={14} /> Delete ({selectedIds.length})
              </button>
            )}
          </div>

          <label className="root-selector">
            <span>Key</span>
            <select value={rootPc} onChange={(e) => setRootPc(Number(e.target.value))}>
              {ROOT_OPTIONS.map((opt) => (
                <option key={opt.pc} value={opt.pc}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="root-selector">
            <span>Meter</span>
            <select value={meterId} onChange={(e) => setMeterId(e.target.value)}>
              {METER_PRESETS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            {meterId === 'custom' && (
              <input
                type="number"
                min={2}
                max={12}
                className="custom-meter-input"
                value={customBeats}
                onChange={(e) => setCustomBeats(Number(e.target.value))}
                aria-label="Custom beats per bar"
              />
            )}
          </label>

          <label className="root-selector">
            <span>Grid</span>
            <select value={quantizeId} onChange={(e) => setQuantizeId(e.target.value)}>
              {QUANTIZE_OPTIONS.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.label}
                </option>
              ))}
            </select>
          </label>

          <label className="studio-bpm-control">
            <span>{bpm} BPM</span>
            <input
              type="range"
              min={60}
              max={140}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
            />
          </label>

          <button
            type="button"
            className={`btn btn-secondary metronome-btn ${metronomeOn ? 'is-on' : ''}`}
            onClick={() => setMetronomeOn((v) => !v)}
            title="Toggle BPM metronome click"
          >
            <span className={`metronome-dot ${activeBeat === 0 ? 'is-accent' : activeBeat > 0 ? 'is-tick' : ''}`} />
            <Volume2 size={14} />
            <span>Metronome {metronomeOn ? 'On' : 'Off'}</span>
          </button>

          <label className="toggle-row studio-vl-toggle">
            <input
              type="checkbox"
              checked={smoothVoiceLead}
              onChange={(e) => handleToggleVoiceLead(e.target.checked)}
            />
            <span><Sparkles size={13} /> Smooth Voice Leading</span>
          </label>

          <div className="btn-row">
            <button type="button" className="btn btn-secondary" onClick={handleStop}>
              <Square size={14} /> Stop
            </button>
            <button type="button" className="btn btn-primary" onClick={handlePlayPause}>
              {transportState === 'playing' ? (
                <>
                  <Pause size={15} /> Pause
                </>
              ) : (
                <>
                  <Play size={15} /> {transportState === 'paused' ? 'Resume' : 'Play'}
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Cubase-style Piano Roll with Marquee Drag-Select & Draggable Playhead */}
      <section className="piano-roll-shell" aria-label="Piano Roll Timeline">
        <div className="piano-roll-scroll">
          <div
            ref={rollGridRef}
            className="piano-roll-grid"
            style={{
              '--bar-count': resolvedBars.length,
              '--bar-min-width': `${barMinWidth}px`,
              '--sub-count': stepsPerBar,
              '--beat-count': beatsPerBar,
            }}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              if (
                e.target.closest('.roll-playhead') ||
                e.target.closest('.roll-bar-header') ||
                e.target.closest('.roll-piano-key') ||
                e.target.closest('.roll-resize-handle')
              ) {
                return;
              }
              const rect = rollGridRef.current.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              dragMovedRef.current = false;
              setMarquee({ startX: x, startY: y, currX: x, currY: y });
            }}
          >
            {marqueeBoxStyle && <div className="roll-marquee-box" style={marqueeBoxStyle} />}

            {/* Draggable Playhead / Timer Bar */}
            <div
              className={`roll-playhead ${isDraggingPlayhead ? 'is-dragging' : ''}`}
              style={{ left: `calc(74px + (100% - 74px) * ${progressRatio})` }}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDraggingPlayhead(true);
                scrubToClientX(e.clientX);
              }}
              role="slider"
              aria-label="Timeline playhead"
              aria-valuemin={0}
              aria-valuemax={Math.round(totalMs)}
              aria-valuenow={Math.round(elapsedMs)}
              tabIndex={0}
              title="Drag to scrub timeline"
            >
              <span className="roll-playhead-cap" />
            </div>

            {/* Top-left corner + Bar Headers */}
            <div className="roll-corner">
              <span>{beatsPerBar}/4 • {quantizeId}</span>
            </div>
            {resolvedBars.map((bar, idx) => (
              <div
                key={bar.id}
                className={`roll-bar-header ${playingBarIdx === idx ? 'is-playing' : ''}`}
              >
                <div className="roll-bar-top">
                  <span className="roll-bar-num">Bar {idx + 1}</span>
                  <div className="roll-bar-actions">
                    <button
                      type="button"
                      className="roll-icon-btn"
                      disabled={idx === 0}
                      onClick={() => handleMoveBar(idx, -1)}
                      title="Move chord left"
                      aria-label="Move chord left"
                    >
                      <ArrowLeft size={12} />
                    </button>
                    <button
                      type="button"
                      className="roll-icon-btn"
                      disabled={idx === resolvedBars.length - 1}
                      onClick={() => handleMoveBar(idx, 1)}
                      title="Move chord right"
                      aria-label="Move chord right"
                    >
                      <ArrowRight size={12} />
                    </button>
                    <button
                      type="button"
                      className="roll-icon-btn is-danger"
                      disabled={resolvedBars.length <= 1}
                      onClick={() => handleRemoveBar(idx)}
                      title="Remove bar"
                      aria-label="Remove bar"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  className="roll-bar-chord-btn"
                  onClick={() => audioEngine.playChord(bar.midis, { duration: '2n' })}
                >
                  <span className="roll-roman">{bar.roman}</span>
                  <strong>{bar.symbol}</strong>
                </button>
              </div>
            ))}

            {/* Pitch Rows (Vertical Piano Rail + Quantized Note Lanes) */}
            {PITCH_ROWS.map((midi) => {
              const black = isBlackKey(midi);
              const noteLabel = midiToNoteName(midi, preferFlat);
              const isC = midi % 12 === 0;

              return (
                <React.Fragment key={midi}>
                  <button
                    type="button"
                    className={`roll-piano-key ${black ? 'is-black' : 'is-white'} ${
                      isC ? 'is-c-note' : ''
                    }`}
                    onClick={() => audioEngine.playNote(midi, '8n')}
                    title={`Audition ${noteLabel}`}
                  >
                    <span>{isC || midi === ROLL_HIGH_MIDI ? noteLabel : ''}</span>
                  </button>

                  {resolvedBars.map((bar, barIdx) => {
                    const laneEvents = bar.events.filter((ev) => ev.midi === midi);
                    const isBarPlaying = playingBarIdx === barIdx;
                    return (
                      <div
                        key={`${bar.id}-${midi}`}
                        role="button"
                        tabIndex={0}
                        className={`roll-cell is-quantized ${black ? 'is-black-lane' : 'is-white-lane'} ${
                          isC ? 'is-c-lane' : ''
                        } ${isBarPlaying ? 'is-bar-playing' : ''}`}
                        onClick={(e) => handleClickQuantizedLane(barIdx, midi, e)}
                        onDoubleClick={(e) => handleDoubleClickQuantizedLane(barIdx, midi, e)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleClickQuantizedLane(barIdx, midi, e);
                          }
                        }}
                        aria-label={`Double-click to insert or click to select ${noteLabel} in Bar ${barIdx + 1}`}
                      >
                        {laneEvents.map((ev) => {
                          const isSelected = selectedIds.includes(ev.id);
                          const isResizing = resizingNote?.eventId === ev.id;
                          const displayStart = isResizing ? resizingNote.liveStart : ev.startRatio;
                          const displaySpan = isResizing ? resizingNote.liveSpan : ev.spanRatio;

                          const startResize = (edge, e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const laneRect = e.currentTarget.closest('.roll-cell').getBoundingClientRect();
                            setResizingNote({
                              barIdx,
                              eventId: ev.id,
                              edge,
                              origStart: ev.startRatio,
                              origSpan: ev.spanRatio,
                              laneLeft: laneRect.left,
                              laneWidth: laneRect.width,
                              liveStart: ev.startRatio,
                              liveSpan: ev.spanRatio,
                            });
                          };

                          return (
                            <span
                              key={ev.id}
                              data-event-id={ev.id}
                              className={`roll-note-block is-positioned ${isBarPlaying ? 'is-playing' : ''} ${
                                isSelected ? 'is-selected' : ''
                              }`}
                              style={{
                                left: `calc(${displayStart * 100}% + 1px)`,
                                width: `calc(${displaySpan * 100}% - 2px)`,
                              }}
                            >
                              <span
                                className="roll-resize-handle is-left"
                                onPointerDown={(e) => startResize('left', e)}
                                title="Drag left edge to resize"
                              />
                              <span className="roll-note-label">
                                {displaySpan >= 0.12 ? noteLabel : ''}
                              </span>
                              <span
                                className="roll-resize-handle is-right"
                                onPointerDown={(e) => startResize('right', e)}
                                title="Drag right edge to resize"
                              />
                            </span>
                          );
                        })}
                      </div>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Bar: Add Chords + Saved Progressions */}
      <div className="studio-bottom-grid">
        <div className="panel-card">
          <div className="section-head-row">
            <span className="group-label">Add Chord to Timeline ({bars.length}/8 bars)</span>
            <button type="button" className="btn btn-primary" onClick={handleSaveProgression}>
              <BookmarkPlus size={14} /> Save Progression
            </button>
          </div>
          <div className="pill-grid">
            {DIATONIC_CHORDS.map((item) => {
              const def = findChordTypeById(item.chordId);
              const chordRoot = midiToPitchClass(rootMidi + item.offset, preferFlat);
              return (
                <button
                  key={item.roman}
                  type="button"
                  disabled={bars.length >= 8}
                  className="pill"
                  onClick={() => handleAddChord(item)}
                >
                  <Plus size={13} />
                  <span className="pill-code">{item.roman}</span>
                  <span>{chordRoot}{def.symbol}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="panel-card">
          <span className="group-label">Saved Progressions</span>
          {savedProgs.length === 0 ? (
            <p className="hint-text">Save a progression above to recall it anytime.</p>
          ) : (
            <div className="saved-list">
              {savedProgs.map((item) => (
                <div key={item.id} className="saved-item">
                  <button
                    type="button"
                    className="saved-load-btn"
                    onClick={() => handleLoadSaved(item)}
                  >
                    {item.label}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Delete saved progression"
                    onClick={() => setSavedProgs(deleteCustomProgression(item.id))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
