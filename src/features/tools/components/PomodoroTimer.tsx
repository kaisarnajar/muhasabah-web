'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Maximize2, Minimize2, Minus, Pause, Play, Plus, Volume2, VolumeX } from 'lucide-react';
import { arch, LATTICE, WINDOW_HEIGHT, WINDOW_WIDTH } from '@/components/ui/arch';
import { addFocusSession } from '@/features/tools/actions';
import { useToast } from '@/context/ToastContext';
import { FocusSession } from '@prisma/client';

interface PomodoroTimerProps {
  onSessionComplete?: (newSession: FocusSession) => void;
}

const PRESET_MINUTES = [15, 25, 45, 60];

// Play completion chime tone using Web Audio API
function playCompletionChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Create a pleasant 3-tone harmonic chime (C5 -> E5 -> G5)
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      const startTime = ctx.currentTime + idx * 0.15;
      const duration = 0.6;
      
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.2, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  } catch (e) {
    console.error('Audio playback error:', e);
  }
}

/** A window whose shutter is fully lifted when the time is up. */
function FocusWindow({ progress }: { progress: number }) {
  const opening = arch(8, 12, WINDOW_WIDTH - 16, WINDOW_HEIGHT - 12);
  return (
    <svg className="focus-window" viewBox={`0 0 ${WINDOW_WIDTH} ${WINDOW_HEIGHT}`} aria-hidden="true">
      <defs>
        <linearGradient id="focus-sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#2f8fd0" />
          <stop offset="1" stopColor="#bfe6f2" />
        </linearGradient>
        <clipPath id="focus-opening"><path d={opening} /></clipPath>
      </defs>
      <path d={arch(1, 0, WINDOW_WIDTH - 2, WINDOW_HEIGHT)} fill="var(--c-window-frame)" />
      <g clipPath="url(#focus-opening)">
        <rect width={WINDOW_WIDTH} height={WINDOW_HEIGHT} fill="url(#focus-sky)" />
        <circle cx="50" cy="110" r="13" fill="#fff7dc" />
        <path d={`M0 ${WINDOW_HEIGHT - 44}q30 -24 52 -6t50 -8V${WINDOW_HEIGHT}H0Z`} fill="#2c7d74" />
        <g style={{ transform: `translateY(${-progress * 100}%)`, transition: 'transform 0.5s linear' }}>
          <rect width={WINDOW_WIDTH} height={WINDOW_HEIGHT} fill="var(--c-shutter)" />
          <svg width={WINDOW_WIDTH} height={WINDOW_HEIGHT}><path d={LATTICE} stroke="var(--c-lattice)" strokeWidth="1.8" fill="none" /></svg>
        </g>
        <rect x="8" width="13" height={WINDOW_HEIGHT} fill="#2a0f1a" opacity=".16" />
      </g>
    </svg>
  );
}

export default function PomodoroTimer({ onSessionComplete }: PomodoroTimerProps) {
  const [selectedMinutes, setSelectedMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [label, setLabel] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const { showToast } = useToast();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const targetEndTimeRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleFullScreen = async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      if (containerRef.current && containerRef.current.requestFullscreen) {
        try {
          await containerRef.current.requestFullscreen();
        } catch (err) {
          console.error('Error entering fullscreen:', err);
        }
      }
    } else {
      setIsFullscreen(false);
      if (document.fullscreenElement && document.exitFullscreen) {
        try {
          await document.exitFullscreen();
        } catch (err) {
          console.error('Error exiting fullscreen:', err);
        }
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isNativeFs = Boolean(document.fullscreenElement);
      if (!isNativeFs && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        setIsFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  const totalSeconds = selectedMinutes * 60;

  // Handle setting new timer duration when stopped
  const handleSelectMinutes = (mins: number) => {
    if (isRunning) return;
    const validMins = Math.max(5, Math.min(180, mins));
    setSelectedMinutes(validMins);
    setSecondsLeft(validMins * 60);
    targetEndTimeRef.current = null;
  };

  // Complete session & log to DB
  const handleCompleteSession = useCallback(async (completedDurationMinutes: number) => {
    if (isSaving || completedDurationMinutes <= 0) return;
    setIsSaving(true);
    try {
      if (soundEnabled) {
        playCompletionChime();
      }

      const session = await addFocusSession(completedDurationMinutes, label || null);
      showToast(`${completedDurationMinutes} minutes of focus saved`, 'success');
      
      if (onSessionComplete && session) {
        onSessionComplete(session);
      }

      // Reset timer
      targetEndTimeRef.current = null;
      setIsRunning(false);
      setSecondsLeft(selectedMinutes * 60);
    } catch {
      showToast('The session was not saved. Try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  }, [isSaving, soundEnabled, label, selectedMinutes, showToast, onSessionComplete]);

  // Recalculate remaining time accurately against wall-clock timestamp
  const updateRemainingTime = useCallback(() => {
    if (!targetEndTimeRef.current) return;
    
    const now = Date.now();
    const remainingMs = targetEndTimeRef.current - now;
    const remainingSecs = Math.max(0, Math.ceil(remainingMs / 1000));

    setSecondsLeft(remainingSecs);

    if (remainingSecs <= 0) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      targetEndTimeRef.current = null;
      setIsRunning(false);
      handleCompleteSession(selectedMinutes);
    }
  }, [selectedMinutes, handleCompleteSession]);

  // Timer Tick Interval & Background Tab / Window Visibility Change Sync
  useEffect(() => {
    if (isRunning) {
      if (!targetEndTimeRef.current) {
        targetEndTimeRef.current = Date.now() + (secondsLeft * 1000);
      }

      updateRemainingTime();

      timerRef.current = setInterval(() => {
        updateRemainingTime();
      }, 500);

      const handleVisibilityOrFocusChange = () => {
        updateRemainingTime();
      };

      document.addEventListener('visibilitychange', handleVisibilityOrFocusChange);
      window.addEventListener('focus', handleVisibilityOrFocusChange);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        document.removeEventListener('visibilitychange', handleVisibilityOrFocusChange);
        window.removeEventListener('focus', handleVisibilityOrFocusChange);
      };
    } else {
      targetEndTimeRef.current = null;
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    // secondsLeft only matters when the timer starts: listing it would restart the interval on every tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, updateRemainingTime]);

  const toggleStartPause = () => {
    if (!isRunning) {
      let currentSecs = secondsLeft;
      if (currentSecs <= 0) {
        currentSecs = selectedMinutes * 60;
        setSecondsLeft(currentSecs);
      }
      targetEndTimeRef.current = Date.now() + (currentSecs * 1000);
      setIsRunning(true);
    } else {
      targetEndTimeRef.current = null;
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    targetEndTimeRef.current = null;
    setIsRunning(false);
    setSecondsLeft(selectedMinutes * 60);
  };

  const handleFinishEarly = () => {
    const elapsedSeconds = (selectedMinutes * 60) - secondsLeft;
    const elapsedMinutes = Math.floor(elapsedSeconds / 60);

    if (elapsedMinutes < 1) {
      showToast('Focus for at least a minute first.', 'error');
      return;
    }

    if (confirm(`Save ${elapsedMinutes} ${elapsedMinutes === 1 ? 'minute' : 'minutes'} of focus?`)) {
      handleCompleteSession(elapsedMinutes);
    }
  };

  // Format MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const hasStarted = secondsLeft < totalSeconds;

  return (
    <div ref={containerRef} className={`focus wall ${isFullscreen ? 'full' : ''}`}>
      <FocusWindow progress={progress} />
      <p className="display num clock" role="timer">{formatTime(secondsLeft)}</p>

      {!hasStarted && !isRunning && (
        <div className="controls">
          <button type="button" className="icon-btn" style={{ color: 'inherit' }} onClick={() => handleSelectMinutes(selectedMinutes - 5)} aria-label="5 minutes less">
            <Minus size={20} />
          </button>
          <div className="segments">
            {PRESET_MINUTES.map(mins => (
              <button
                key={mins}
                type="button"
                className={selectedMinutes === mins ? 'active' : ''}
                aria-pressed={selectedMinutes === mins}
                onClick={() => handleSelectMinutes(mins)}
              >
                {mins}
              </button>
            ))}
          </div>
          <button type="button" className="icon-btn" style={{ color: 'inherit' }} onClick={() => handleSelectMinutes(selectedMinutes + 5)} aria-label="5 minutes more">
            <Plus size={20} />
          </button>
        </div>
      )}

      <input
        className="search-input"
        aria-label="What are you working on?"
        placeholder="What are you working on?"
        value={label}
        onChange={e => setLabel(e.target.value)}
        disabled={isRunning}
      />

      <div className="controls">
        <button type="button" className="primary-btn" onClick={toggleStartPause} disabled={isSaving}>
          {isRunning ? <Pause size={18} /> : <Play size={18} />}
          {isRunning ? 'Pause' : hasStarted ? 'Go on' : 'Start'}
        </button>
        {hasStarted && (
          <>
            <button type="button" className="secondary-btn" onClick={handleFinishEarly} disabled={isSaving}>Finish now</button>
            <button type="button" className="secondary-btn" onClick={handleReset} disabled={isSaving}>Start over</button>
          </>
        )}
        <button
          type="button"
          className="icon-btn"
          style={{ color: 'inherit' }}
          onClick={() => setSoundEnabled(!soundEnabled)}
          aria-pressed={soundEnabled}
          aria-label="Sound at the end"
        >
          {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
        <button
          type="button"
          className="icon-btn"
          style={{ color: 'inherit' }}
          onClick={toggleFullScreen}
          aria-label={isFullscreen ? 'Leave full screen' : 'Full screen'}
        >
          {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
        </button>
      </div>
    </div>
  );
}
