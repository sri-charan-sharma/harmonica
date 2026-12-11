import React, { useEffect, useRef } from 'react';
import { Renderer, Stave, StaveNote, Voice, Formatter, Accidental } from 'vexflow';
import { midiToVexKey, getAccidentalFromVexKey } from '../engine/musicTheory';

// In-memory SVG cache so switching tabs/chords never re-computes VexFlow layout
const SVG_CACHE = new Map();
const MAX_CACHE_ENTRIES = 150;

/**
 * Live VexFlow staff renderer.
 * mode: 'chord' | 'sequence' | 'progression'
 * notes:
 *   - for 'chord': number[] (array of MIDI pitches)
 *   - for 'sequence': number[] (array of MIDI pitches rendered left-to-right)
 *   - for 'progression': number[][] (array of chords, each an array of MIDI pitches)
 */
export default function StaffNotation({
  mode = 'chord',
  notes = [],
  preferFlat = false,
  activeIndex = -1,
  caption = '',
}) {
  const containerRef = useRef(null);

  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const noteColor = isLight ? '#000000' : '#ffffff';
  const activeColor = isLight ? '#525252' : '#d4d4d4';
  const staveStroke = isLight ? '#a3a3a3' : '#525252';
  const clefFill = isLight ? '#404040' : '#a3a3a3';

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const cacheKey = `${isLight ? 'L' : 'D'}|${mode}|${preferFlat}|${activeIndex}|${JSON.stringify(notes)}`;
    const cachedSvg = SVG_CACHE.get(cacheKey);
    if (cachedSvg) {
      el.innerHTML = cachedSvg;
      return;
    }

    el.innerHTML = '';

    const isProgression = mode === 'progression';

    const width = 560;
    const height = 148;

    try {
      const renderer = new Renderer(el, Renderer.Backends.SVG);
      renderer.resize(width, height);
      const context = renderer.getContext();
      context.setFont('Arial', 10);

      // Determine clef based on lowest note
      const flatMidis = isProgression ? notes.flat() : notes;
      const minMidi = flatMidis.length ? Math.min(...flatMidis) : 60;
      const clef = minMidi < 53 ? 'bass' : 'treble';

      const stave = new Stave(12, 18, width - 24);
      stave.addClef(clef);
      stave.setContext(context).draw();

      if (!flatMidis.length) return;

      const buildStaveNote = (midiArray, duration = 'w', isHighlighted = false) => {
        const sorted = [...midiArray].sort((a, b) => a - b);
        const keys = sorted.map((m) => midiToVexKey(m, preferFlat));
        const staveNote = new StaveNote({
          clef,
          keys,
          duration,
        });

        keys.forEach((k, idx) => {
          const acc = getAccidentalFromVexKey(k);
          if (acc) {
            staveNote.addModifier(new Accidental(acc), idx);
          }
        });

        if (isHighlighted) {
          staveNote.setStyle({ fillStyle: activeColor, strokeStyle: activeColor });
        } else {
          staveNote.setStyle({ fillStyle: noteColor, strokeStyle: noteColor });
        }

        return staveNote;
      };

      let staveNotes = [];
      let numBeats = 4;

      if (mode === 'chord') {
        staveNotes = [buildStaveNote(notes, 'w', false)];
        numBeats = 4;
      } else if (mode === 'sequence') {
        staveNotes = notes.map((m, idx) => buildStaveNote([m], 'q', idx === activeIndex));
        numBeats = notes.length;
      } else if (mode === 'progression') {
        staveNotes = notes.map((chordMidis, idx) =>
          buildStaveNote(chordMidis, 'h', idx === activeIndex)
        );
        numBeats = notes.length * 2;
      }

      if (!staveNotes.length) return;

      const voice = new Voice({ num_beats: numBeats, beat_value: 4 });
      voice.setStrict(false);
      voice.addTickables(staveNotes);

      new Formatter().joinVoices([voice]).format([voice], width - 88);
      voice.draw(context, stave);

      // Tint stave lines & clef to match dark theme
      const svg = el.querySelector('svg');
      if (svg) {
        if (!svg.getAttribute('viewBox')) {
          svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
        }
        svg.removeAttribute('width');
        svg.removeAttribute('height');
        svg.querySelectorAll('.vf-stave path, .vf-clef path').forEach((node) => {
          node.setAttribute('stroke', staveStroke);
          node.setAttribute('fill', clefFill);
        });
        if (SVG_CACHE.size >= MAX_CACHE_ENTRIES) {
          const oldestKey = SVG_CACHE.keys().next().value;
          SVG_CACHE.delete(oldestKey);
        }
        SVG_CACHE.set(cacheKey, el.innerHTML);
      }
    } catch {
      // Fallback if an unusual chord cannot be formatted
    }
  }, [isLight, mode, notes, preferFlat, activeIndex, noteColor, activeColor, staveStroke, clefFill]);

  return (
    <div className="staff-card">
      <div className="staff-svg-host" ref={containerRef} />
      {caption && <div className="staff-caption">{caption}</div>}
    </div>
  );
}

