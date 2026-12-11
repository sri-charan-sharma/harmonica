export function formatTimeSec(sec) {
  const safe = Number.isFinite(sec) && sec >= 0 ? sec : 0;
  const mins = Math.floor(safe / 60);
  const rem = safe - mins * 60;
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 10);
  return `${mins}:${String(whole).padStart(2, '0')}.${tenths}`;
}

export function clampToPassage(timeSec, startTime, endTime) {
  const start = Number.isFinite(startTime) && startTime >= 0 ? startTime : 0;
  const hasEnd = Number.isFinite(endTime) && endTime > start;
  if (timeSec < start) return start;
  if (hasEnd && timeSec > endTime) return endTime;
  return timeSec;
}

/**
 * Single-source-of-truth chord lookup using current playback time.
 * Never assumes equal durations; returns -1 if no verified chord range matches.
 */
export function getActiveChordIndexAtTime(chords = [], currentTime = 0) {
  if (!Array.isArray(chords) || !chords.length || !Number.isFinite(currentTime)) {
    return -1;
  }
  return chords.findIndex((ch) => {
    const start = Number(ch.startTime);
    const end = Number(ch.endTime);
    return (
      Number.isFinite(start) &&
      Number.isFinite(end) &&
      end > start &&
      currentTime >= start &&
      currentTime < end
    );
  });
}
