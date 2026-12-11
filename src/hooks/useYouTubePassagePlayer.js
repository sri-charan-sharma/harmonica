import { useCallback, useEffect, useRef, useState } from 'react';
import { clampToPassage } from '../services/songPassageService';

let ytApiPromise = null;

function loadYouTubeIframeApi() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    const prevReady = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      } else {
        reject(new Error('YouTube IFrame API failed to initialize.'));
      }
    };

    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => reject(new Error('Unable to load YouTube IFrame API.'));
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

export function useYouTubePassagePlayer({
  containerRef,
  youtubeId,
  startTime = 0,
  endTime = 0,
  allowUnbounded = false,
}) {
  const [playerState, setPlayerState] = useState('loading'); // loading | ready | playing | paused | buffering | completed | error
  const [currentTime, setCurrentTime] = useState(startTime || 0);
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  const playerRef = useRef(null);
  const pollRef = useRef(null);
  const boundsRef = useRef({ startTime, endTime, allowUnbounded });

  useEffect(() => {
    boundsRef.current = { startTime, endTime, allowUnbounded };
  }, [startTime, endTime, allowUnbounded]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    pollRef.current = setInterval(() => {
      const player = playerRef.current;
      if (!player || typeof player.getCurrentTime !== 'function') return;

      const t = player.getCurrentTime();
      const { startTime: s, endTime: e, allowUnbounded: unbounded } = boundsRef.current;
      const hasEnd = Number.isFinite(e) && e > s;

      if (!unbounded) {
        if (t < s - 0.35) {
          player.seekTo(s, true);
          setCurrentTime(s);
          return;
        }
        if (hasEnd && t >= e) {
          stopPolling();
          player.pauseVideo();
          player.seekTo(e, true);
          setCurrentTime(e);
          setPlayerState('completed');
          return;
        }
      }

      setCurrentTime(t);
    }, 75);
  }, [stopPolling]);

  useEffect(() => {
    const host = containerRef.current;
    if (!host || !youtubeId) return undefined;

    let cancelled = false;
    stopPolling();
    setPlayerState('loading');
    setErrorMsg('');
    setCurrentTime(startTime || 0);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !containerRef.current) return;

        // Provide a fresh mount node inside host so YT.Player can replace it cleanly
        host.innerHTML = '';
        const mountNode = document.createElement('div');
        host.appendChild(mountNode);

        const initialStart = Math.max(0, Math.floor(startTime || 0));
        const player = new YT.Player(mountNode, {
          videoId: youtubeId,
          playerVars: {
            start: initialStart,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (cancelled) return;
              if (startTime > 0) {
                player.seekTo(startTime, true);
              }
              setPlayerState('ready');
              setCurrentTime(startTime || 0);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const code = event.data;
              if (code === YT.PlayerState.PLAYING) {
                const { startTime: s, endTime: e, allowUnbounded: unbounded } = boundsRef.current;
                const now = typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : s;
                const hasEnd = Number.isFinite(e) && e > s;
                if (!unbounded && (now < s - 0.35 || (hasEnd && now >= e - 0.08))) {
                  player.seekTo(s, true);
                  setCurrentTime(s);
                }
                setPlayerState('playing');
                startPolling();
              } else if (code === YT.PlayerState.PAUSED) {
                stopPolling();
                if (typeof player.getCurrentTime === 'function') {
                  setCurrentTime(player.getCurrentTime());
                }
                setPlayerState((prev) => (prev === 'completed' ? 'completed' : 'paused'));
              } else if (code === YT.PlayerState.BUFFERING) {
                stopPolling();
                setPlayerState('buffering');
              } else if (code === YT.PlayerState.ENDED) {
                stopPolling();
                setPlayerState('completed');
              }
            },
            onPlaybackRateChange: (event) => {
              if (!cancelled && Number.isFinite(event.data)) {
                setPlaybackRateState(event.data);
              }
            },
            onError: () => {
              if (cancelled) return;
              stopPolling();
              setPlayerState('error');
              setErrorMsg('This YouTube upload disabled embedded playback. Use "Open at Timestamp" to listen on YouTube.');
            },
          },
        });

        playerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) {
          setPlayerState('error');
          setErrorMsg('Could not initialize YouTube player. Check your network or open on YouTube.');
        }
      });

    return () => {
      cancelled = true;
      stopPolling();
      const player = playerRef.current;
      playerRef.current = null;
      if (player) {
        try {
          if (typeof player.stopVideo === 'function') player.stopVideo();
          if (typeof player.destroy === 'function') player.destroy();
        } catch {
          // Ignore teardown errors if DOM node already unmounted
        }
      }
    };
  }, [containerRef, youtubeId, startTime, startPolling, stopPolling]);

  const playPassage = useCallback(() => {
    const player = playerRef.current;
    if (!player || typeof player.playVideo !== 'function') return;
    const { startTime: s, endTime: e, allowUnbounded: unbounded } = boundsRef.current;
    const hasEnd = Number.isFinite(e) && e > s;
    const now = typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : s;
    if (!unbounded && (now < s - 0.25 || (hasEnd && now >= e - 0.1))) {
      player.seekTo(s, true);
      setCurrentTime(s);
    }
    player.playVideo();
  }, []);

  const pausePassage = useCallback(() => {
    const player = playerRef.current;
    if (!player || typeof player.pauseVideo !== 'function') return;
    stopPolling();
    player.pauseVideo();
  }, [stopPolling]);

  const replayPassage = useCallback(() => {
    const player = playerRef.current;
    if (!player || typeof player.seekTo !== 'function') return;
    const { startTime: s } = boundsRef.current;
    player.seekTo(s, true);
    setCurrentTime(s);
    player.playVideo();
  }, []);

  const seekTo = useCallback((targetSec) => {
    const player = playerRef.current;
    const { startTime: s, endTime: e, allowUnbounded: unbounded } = boundsRef.current;
    const next = unbounded ? Math.max(0, targetSec) : clampToPassage(targetSec, s, e);
    setCurrentTime(next);
    if (player && typeof player.seekTo === 'function') {
      player.seekTo(next, true);
    }
  }, []);

  const setPlaybackRate = useCallback((rate) => {
    const player = playerRef.current;
    setPlaybackRateState(rate);
    if (player && typeof player.setPlaybackRate === 'function') {
      player.setPlaybackRate(rate);
    }
  }, []);

  const stopPlayback = useCallback(() => {
    stopPolling();
    const player = playerRef.current;
    if (player && typeof player.pauseVideo === 'function') {
      player.pauseVideo();
    }
  }, [stopPolling]);

  return {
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
  };
}
