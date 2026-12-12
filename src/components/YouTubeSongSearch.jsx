import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Loader2,
  ExternalLink,
  AlertCircle,
  Clock,
  RefreshCw,
  X,
  ChevronDown,
  ChevronUp,
  Video,
  Check,
  Sparkles,
  Upload,
} from 'lucide-react';
import { searchYouTubeSongs } from '../services/youtubeSearchService';

const DEBOUNCE_MS = 400;

export default function YouTubeSongSearch({
  selectedVideo,
  linkedAudioFile,
  isAnalyzing,
  previewUnavailable,
  onSelectVideo,
  onClearVideo,
  onAttachAudio,
  onAnalyseTrack,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [needsAudioPrompt, setNeedsAudioPrompt] = useState(false);
  const abortRef = useRef(null);
  const trackFileInputRef = useRef(null);

  const runSearch = async (searchText) => {
    const clean = searchText.trim();
    if (!clean) {
      setResults([]);
      setHasSearched(false);
      setError('');
      setIsLoading(false);
      return;
    }

    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError('');
    try {
      const data = await searchYouTubeSongs(clean, { maxResults: 6, signal: controller.signal });
      setResults(data.items || []);
      setHasSearched(true);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      const msg = err?.message || 'Could not search YouTube right now.';
      setError(
        msg.includes('Failed to fetch')
          ? 'Local Python backend is offline. Start uvicorn on port 8000 to search YouTube.'
          : msg
      );
      setResults([]);
      setHasSearched(true);
    } finally {
      if (abortRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  // Debounce typing to avoid unnecessary YouTube Data API v3 calls
  useEffect(() => {
    if (!isOpen) return undefined;
    const clean = query.trim();
    if (!clean) return undefined;
    const timer = setTimeout(() => {
      runSearch(clean);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, isOpen]);

  const handleQueryChange = (nextVal) => {
    setQuery(nextVal);
    if (!nextVal.trim()) {
      if (abortRef.current) abortRef.current.abort();
      setResults([]);
      setHasSearched(false);
      setError('');
      setIsLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  const handleSelect = (item) => {
    setNeedsAudioPrompt(false);
    onSelectVideo?.({
      id: item.id,
      title: item.title,
      channel: item.channel,
      url: item.url,
      thumbnail: item.thumbnail,
      duration: item.duration || null,
    });
  };

  const handleAnalyseClick = () => {
    if (!selectedVideo || isAnalyzing) return;
    setNeedsAudioPrompt(false);
    onAnalyseTrack?.(selectedVideo, linkedAudioFile || null);
  };

  const handleTrackFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    e.target.value = '';
    if (!file || !selectedVideo) return;
    setNeedsAudioPrompt(false);
    onAttachAudio?.(selectedVideo.id, file);
    onAnalyseTrack?.(selectedVideo, file);
  };

  return (
    <section className="yt-search-panel panel-card" aria-label="YouTube Song Reference Search">
      <div className="yt-search-header">
        <button
          type="button"
          className="yt-search-toggle"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen || Boolean(selectedVideo)}
        >
          <span className="yt-search-title-row">
            <Video size={16} />
            <strong>Song Reference Search</strong>
            <span className="yt-search-badge">YOUTUBE</span>
          </span>
          <span className="yt-search-toggle-right">
            {selectedVideo && (
              <span className="yt-selected-pill">
                {selectedVideo.title}
              </span>
            )}
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </button>
      </div>

      {/* Always show the currently selected video clearly in Chord Lab */}
      {selectedVideo && (
        <div className="yt-selected-wrap">
          <div className="yt-selected-banner">
            {selectedVideo.thumbnail && (
              <img
                src={selectedVideo.thumbnail}
                alt={selectedVideo.title}
                className="yt-selected-thumb"
              />
            )}
            <div className="yt-selected-info">
              <span className="yt-selected-eyebrow">SELECTED REFERENCE TRACK</span>
              <strong className="yt-selected-title">{selectedVideo.title}</strong>
              <div className="yt-selected-meta">
                <span>{selectedVideo.channel}</span>
                {selectedVideo.duration && (
                  <span className="yt-duration-tag">
                    <Clock size={12} /> {selectedVideo.duration}
                  </span>
                )}
                {linkedAudioFile && (
                  <span className="yt-linked-file-tag">
                    Audio linked: {linkedAudioFile.name}
                  </span>
                )}
              </div>
            </div>
            <div className="yt-selected-actions">
              <input
                ref={trackFileInputRef}
                type="file"
                accept=".wav,.mp3,.flac,.ogg,.m4a,.aac,audio/*"
                onChange={handleTrackFileChange}
                className="audio-ai-file-input"
                aria-label="Upload local audio file for selected track"
              />
              <button
                type="button"
                className="btn btn-primary"
                disabled={isAnalyzing}
                onClick={handleAnalyseClick}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={14} className="spin-icon" /> Analysing...
                  </>
                ) : (
                  <>
                    <Sparkles size={14} /> Analyse Track
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isAnalyzing}
                onClick={() => trackFileInputRef.current?.click()}
              >
                <Upload size={14} /> {linkedAudioFile ? 'Replace Audio' : 'Upload Audio'}
              </button>
              <a
                href={selectedVideo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <ExternalLink size={14} /> Open on YouTube
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsOpen(true)}
              >
                <RefreshCw size={14} /> Change Song
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setNeedsAudioPrompt(false);
                  onClearVideo?.();
                }}
                aria-label="Clear selected video"
                title="Clear selected video"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {(needsAudioPrompt || previewUnavailable) && !linkedAudioFile && (
            <div className="yt-audio-prompt" role="status">
              <span>
                No 30s preview was found on Deezer or iTunes for <strong>{selectedVideo.title}</strong>. Upload a local audio file (.mp3 / .wav) from your device to run SheetSage2 chord analysis.
              </span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => trackFileInputRef.current?.click()}
              >
                <Upload size={14} /> Upload Audio &amp; Analyse
              </button>
            </div>
          )}
        </div>
      )}

      {isOpen && (
        <div className="yt-search-body">
          <form className="yt-search-form" onSubmit={handleSubmit}>
            <div className="yt-input-wrap">
              <Search size={15} className="yt-input-icon" />
              <input
                type="text"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder='Search song & artist (e.g. "Never Catch Me - Flying Lotus")'
                className="yt-search-input"
                aria-label="Search YouTube for a song title and artist"
              />
              {query && (
                <button
                  type="button"
                  className="yt-clear-input-btn"
                  onClick={() => handleQueryChange('')}
                  aria-label="Clear search query"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!query.trim() || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="spin-icon" /> Searching
                </>
              ) : (
                'Search'
              )}
            </button>
          </form>

          {error && (
            <div className="audio-ai-error" role="alert">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          {isLoading && (
            <div className="yt-state-row">
              <Loader2 size={15} className="spin-icon" />
              <span>Searching YouTube...</span>
            </div>
          )}

          {!isLoading && !error && hasSearched && results.length === 0 && (
            <p className="yt-empty-state">
              No matching YouTube videos found for &ldquo;{query.trim()}&rdquo;.
            </p>
          )}

          {!isLoading && results.length > 0 && (
            <div className="yt-results-grid">
              {results.map((item) => {
                const isSelected = selectedVideo?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    className={`yt-result-card ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => handleSelect(item)}
                  >
                    <div className="yt-thumb-wrap">
                      {item.thumbnail && (
                        <img src={item.thumbnail} alt={item.title} className="yt-result-thumb" />
                      )}
                      {isSelected && (
                        <span className="yt-thumb-selected-badge">
                          <Check size={11} /> SELECTED
                        </span>
                      )}
                      {item.duration && (
                        <span className="yt-thumb-duration">{item.duration}</span>
                      )}
                    </div>
                    <div className="yt-result-meta">
                      <strong className="yt-result-title">{item.title}</strong>
                      <span className="yt-result-channel">{item.channel}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="yt-attribution">
            <Video size={13} />
            <span>Search results powered by YouTube Data API v3</span>
          </div>
        </div>
      )}
    </section>
  );
}
