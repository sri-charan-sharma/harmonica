import React, { useState, useRef, useMemo, useEffect, forwardRef, useImperativeHandle } from 'react';
import {
  Upload,
  Sparkles,
  Loader2,
  PowerOff,
  ChevronDown,
  ChevronUp,
  Music,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  checkAudioAiHealth,
  predictChordsFromAudio,
  predictChordsFromTrack,
  unloadAudioAiModel,
  parseChordSymbolToLab,
} from '../services/audioChordService';
import ChordTimeline from './ChordTimeline';

const DURATION_OPTIONS = [15, 30, 45, 60];

const AudioChordAnalyzer = forwardRef(function AudioChordAnalyzer(
  { onSelectChord, onAnalyzingChange, onPreviewNotFound },
  ref
) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [linkedVideo, setLinkedVideo] = useState(null);
  const [maxSeconds, setMaxSeconds] = useState(45);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [health, setHealth] = useState(null);
  const [result, setResult] = useState(null);
  const [activeChordIdx, setActiveChordIdx] = useState(null);
  const [showAbc, setShowAbc] = useState(false);
  const fileInputRef = useRef(null);

  const localAudioUrl = useMemo(
    () => (selectedFile ? URL.createObjectURL(selectedFile) : ''),
    [selectedFile]
  );

  useEffect(() => {
    if (!localAudioUrl) return undefined;
    return () => URL.revokeObjectURL(localAudioUrl);
  }, [localAudioUrl]);

  const audioSrc = localAudioUrl || result?.preview_url || '';

  const refreshHealth = async () => {
    try {
      const data = await checkAudioAiHealth();
      setHealth({ online: true, ...data });
    } catch {
      setHealth({ online: false, model_loaded: false });
    }
  };

  const runAnalysis = async (fileToAnalyze) => {
    if (!fileToAnalyze || isAnalyzing) return;
    setIsAnalyzing(true);
    onAnalyzingChange?.(true);
    setError('');
    try {
      const data = await predictChordsFromAudio(fileToAnalyze, maxSeconds);
      setResult(data);
      setActiveChordIdx(null);
      await refreshHealth();
    } catch (err) {
      const msg = err?.message || 'Could not reach the local Python AI backend.';
      setError(
        msg.includes('Failed to fetch')
          ? 'Local Python AI backend is offline. Start uvicorn on port 8000 first.'
          : msg
      );
    } finally {
      setIsAnalyzing(false);
      onAnalyzingChange?.(false);
    }
  };

  const runTrackPreviewAnalysis = async (video) => {
    if (!video?.title || isAnalyzing) return;
    setIsAnalyzing(true);
    onAnalyzingChange?.(true);
    setError('');
    try {
      const data = await predictChordsFromTrack({
        title: video.title,
        channel: video.channel,
        maxSeconds: Math.min(maxSeconds, 30),
      });
      setResult(data);
      setActiveChordIdx(null);
      await refreshHealth();
    } catch (err) {
      if (err?.status === 404) {
        setError(err.message);
        onPreviewNotFound?.(video);
      } else {
        const msg = err?.message || 'Could not reach the local Python AI backend.';
        setError(
          msg.includes('Failed to fetch')
            ? 'Local Python AI backend is offline. Start uvicorn on port 8000 first.'
            : msg
        );
      }
    } finally {
      setIsAnalyzing(false);
      onAnalyzingChange?.(false);
    }
  };

  useImperativeHandle(ref, () => ({
    analyzeForVideo(file, video) {
      if (!file) return;
      setIsOpen(true);
      setSelectedFile(file);
      setLinkedVideo(video || null);
      setError('');
      setResult(null);
      setActiveChordIdx(null);
      refreshHealth();
      runAnalysis(file);
    },
    analyzeTrackAutomatically(video) {
      if (!video) return;
      setIsOpen(true);
      setSelectedFile(null);
      setLinkedVideo(video);
      setError('');
      setResult(null);
      setActiveChordIdx(null);
      refreshHealth();
      runTrackPreviewAnalysis(video);
    },
  }));

  const handleToggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      refreshHealth();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    setLinkedVideo(null);
    setError('');
    setResult(null);
    setActiveChordIdx(null);
  };

  const handleAnalyze = () => runAnalysis(selectedFile);

  const handleUnload = async () => {
    try {
      await unloadAudioAiModel();
      await refreshHealth();
    } catch {
      // ignore if already offline
    }
  };

  const handleChordClick = (symbol, idx, { playAudio = true } = {}) => {
    setActiveChordIdx(idx);
    const parsed = parseChordSymbolToLab(symbol);
    if (!parsed) return;
    onSelectChord?.({ ...parsed, playAudio });
  };

  return (
    <section className="audio-ai-panel panel-card" aria-label="Audio to Chords AI Analyzer">
      <div className="audio-ai-header">
        <button
          type="button"
          className="audio-ai-toggle"
          onClick={handleToggle}
          aria-expanded={isOpen}
        >
          <span className="audio-ai-title-row">
            <Sparkles size={15} />
            <strong>Audio → Chords (SheetSage2 AI)</strong>
            <span className="audio-ai-badge">LOCAL PYTHON</span>
          </span>
          <span className="audio-ai-toggle-right">
            {health && (
              <span className={`audio-ai-status ${health.online ? 'is-online' : 'is-offline'}`}>
                {health.online
                  ? health.model_loaded
                    ? 'AI Ready (Loaded)'
                    : 'Backend Online (Idle)'
                  : 'Backend Offline'}
              </span>
            )}
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </button>
      </div>

      {isOpen && (
        <div className="audio-ai-body">
          {linkedVideo && (
            <div className="audio-ai-linked-banner">
              <span>
                Linked Reference: <strong>{linkedVideo.title}</strong>
                {linkedVideo.channel ? ` — ${linkedVideo.channel}` : ''}
              </span>
            </div>
          )}
          <div className="audio-ai-controls">
            <input
              ref={fileInputRef}
              type="file"
              accept=".wav,.mp3,.flac,.ogg,.m4a,.aac,audio/*"
              onChange={handleFileChange}
              className="audio-ai-file-input"
              aria-label="Upload audio file"
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} />
              {selectedFile ? selectedFile.name : 'Choose Audio (.mp3 / .wav)'}
            </button>

            <div className="audio-ai-duration">
              <span className="group-label">Max Clip:</span>
              {DURATION_OPTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className={`pill ${maxSeconds === sec ? 'is-selected' : ''}`}
                  onClick={() => setMaxSeconds(sec)}
                >
                  {sec}s
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={!selectedFile || isAnalyzing}
              onClick={handleAnalyze}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 size={14} className="spin-icon" /> Analyzing Audio...
                </>
              ) : (
                <>
                  <Music size={14} /> Detect Chords
                </>
              )}
            </button>

            {health?.model_loaded && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleUnload}
                title="Unload model from RAM immediately (also auto-unloads after 5 min idle)"
              >
                <PowerOff size={14} /> Free RAM
              </button>
            )}
          </div>

          {error && (
            <div className="audio-ai-error" role="alert">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className="audio-ai-results">
              <div className="audio-ai-meta-bar">
                <span className="audio-ai-meta-item">
                  <CheckCircle2 size={14} />
                  Key: <strong>{result.key || 'Unknown'}</strong>
                </span>
                {result.meter && (
                  <span className="audio-ai-meta-item">
                    Meter: <strong>{result.meter}</strong>
                  </span>
                )}
                {result.tempo && (
                  <span className="audio-ai-meta-item">
                    Tempo: <strong>{result.tempo}</strong>
                  </span>
                )}
                {result.sections?.length > 0 && (
                  <span className="audio-ai-meta-item">
                    Sections: <strong>{result.sections.join(', ')}</strong>
                  </span>
                )}
                <span className="audio-ai-meta-item">
                  Device: <strong>{result.device}</strong>
                </span>
                {result.preview_source && (
                  <span className="audio-ai-meta-item">
                    Source: <strong>30s {result.preview_source} preview ({result.matched_title})</strong>
                  </span>
                )}
              </div>

              {result.chords?.length > 0 ? (
                <div className="audio-ai-chords-block">
                  <span className="group-label">
                    Chord Timeline ({result.chords.length}) — click any chord block or press Play Timeline:
                  </span>
                  <ChordTimeline
                    chords={result.chords}
                    durationSeconds={result.duration_seconds}
                    audioSrc={audioSrc}
                    activeChordIdx={activeChordIdx}
                    onSelectChord={handleChordClick}
                  />
                </div>
              ) : (
                <p className="audio-ai-empty">
                  No chord symbols were detected in this clip (try a clearer harmonic section or a 30s–45s clip).
                </p>
              )}

              {result.abc && (
                <div className="audio-ai-abc-wrap">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowAbc((prev) => !prev)}
                  >
                    {showAbc ? 'Hide ABC Notation' : 'View ABC Notation'}
                  </button>
                  {showAbc && <pre className="audio-ai-abc-pre">{result.abc}</pre>}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
});

export default AudioChordAnalyzer;
