import React from 'react';
import { isBlackKey, midiToNoteName } from '../engine/musicTheory';
import { audioEngine } from '../engine/audioEngine';

/**
 * Interactive Piano Keyboard component.
 * highlightedNotes: Array of { midi, role?, label? }
 */
export default function PianoKeyboard({
  startMidi = 48, // C3
  endMidi = 76,   // E5
  highlightedNotes = [],
  preferFlat = false,
  onKeyClick,
  compact = false,
}) {
  const highlightMap = new Map();
  highlightedNotes.forEach((item) => {
    if (typeof item === 'number') {
      highlightMap.set(item, { midi: item, role: 'active', label: '' });
    } else {
      highlightMap.set(item.midi, item);
    }
  });

  const whiteKeys = [];
  const blackKeys = [];

  // Build key geometry based on white key index
  let whiteIndex = 0;
  for (let midi = startMidi; midi <= endMidi; midi += 1) {
    if (isBlackKey(midi)) {
      blackKeys.push({
        midi,
        leftWhiteIndex: whiteIndex - 1,
        noteName: midiToNoteName(midi, preferFlat),
      });
    } else {
      whiteKeys.push({
        midi,
        whiteIndex,
        noteName: midiToNoteName(midi, preferFlat),
      });
      whiteIndex += 1;
    }
  }

  const totalWhites = whiteKeys.length;

  const handlePress = (midi) => {
    audioEngine.playNote(midi, '4n');
    if (onKeyClick) onKeyClick(midi);
  };

  return (
    <div className={`piano-wrapper ${compact ? 'piano-compact' : ''}`}>
      <div className="piano-keys" style={{ '--white-count': totalWhites }}>
        {whiteKeys.map((k) => {
          const hit = highlightMap.get(k.midi);
          const roleClass = hit ? `key-active role-${hit.role || 'active'}` : '';
          return (
            <button
              key={k.midi}
              type="button"
              className={`piano-key white-key ${roleClass}`}
              onClick={() => handlePress(k.midi)}
              aria-label={`Play ${k.noteName}`}
              title={k.noteName}
            >
              <span className="key-meta">
                {hit?.label && <span className="key-role-badge">{hit.label}</span>}
                <span className="key-note-label">{k.noteName}</span>
              </span>
            </button>
          );
        })}

        {blackKeys.map((k) => {
          const hit = highlightMap.get(k.midi);
          const roleClass = hit ? `key-active role-${hit.role || 'active'}` : '';
          // Position black key between leftWhiteIndex and leftWhiteIndex + 1
          const leftPercent = ((k.leftWhiteIndex + 0.68) / totalWhites) * 100;
          const widthPercent = (0.64 / totalWhites) * 100;
          return (
            <button
              key={k.midi}
              type="button"
              className={`piano-key black-key ${roleClass}`}
              style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
              onClick={() => handlePress(k.midi)}
              aria-label={`Play ${k.noteName}`}
              title={k.noteName}
            >
              <span className="key-meta">
                {hit?.label && <span className="key-role-badge">{hit.label}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

