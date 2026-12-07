import { useCallback, useEffect, useRef, useState } from 'react';

export type LabSoundKind = 'step' | 'snap' | 'discover' | 'warn';

/**
 * Formats numbers using Vietnamese comma decimals and returns "–" for non-finite values.
 * Guarantees NaN / Infinity never appear anywhere in simulation readouts or tables.
 */
export function fmtVi(x: number, decimals = 0): string {
  if (!Number.isFinite(x)) return '–';
  if (decimals <= 0) {
    return Math.round(x).toLocaleString('vi-VN');
  }
  const fixed = x.toFixed(decimals);
  const [intPart, fracPart] = fixed.split('.');
  const groupedInt = Number(intPart).toLocaleString('vi-VN');
  return `${groupedInt},${fracPart}`;
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  return sharedAudioCtx;
}

export function playLabSound(kind: LabSoundKind, muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'discover') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.23);
    } else if (kind === 'warn') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(185, now + 0.14);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (kind === 'snap') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.06);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.09);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(480, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.11);
    }
  } catch {
    // Audio playback is optional
  }
}

export interface SimulationPlaybackState {
  step: number;
  isPlaying: boolean;
  speed: number;
  reducedMotion: boolean;
  togglePlay: () => void;
  nextStep: () => void;
  prevStep: () => void;
  setStep: (step: number) => void;
  setSpeed: (speed: number) => void;
  resetPlayback: () => void;
}

/**
 * Fixed-step accumulator playback controller using requestAnimationFrame.
 * Clamps frameDt <= 0.05s and automatically pauses when the browser tab becomes hidden.
 */
export function useSimulationPlayback(
  maxStep: number,
  instanceKey: string,
  muted: boolean
): SimulationPlaybackState {
  const [step, setStepState] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  // Pause automatically when browser tab is hidden (STEM Skill Section 6)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisChange = () => {
      if (document.hidden) setIsPlaying(false);
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  useEffect(() => {
    setStepState(0);
    setIsPlaying(false);
  }, [instanceKey]);

  useEffect(() => {
    if (!isPlaying || maxStep <= 0) return;
    let rafId = 0;
    let lastTs = performance.now();
    let acc = 0;
    const stepDurationSec = Math.max(0.35, 1.3 / Math.max(0.25, speed));

    const tick = (ts: number) => {
      const frameDt = Math.min(Math.max(0, (ts - lastTs) / 1000), 0.05);
      lastTs = ts;
      acc += frameDt;

      if (acc >= stepDurationSec) {
        acc -= stepDurationSec;
        let finished = false;
        setStepState((prev) => {
          if (prev >= maxStep) {
            finished = true;
            return prev;
          }
          playLabSound('step', mutedRef.current);
          const next = prev + 1;
          if (next >= maxStep) finished = true;
          return next;
        });
        if (finished) {
          setIsPlaying(false);
          return;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, maxStep, speed]);

  const togglePlay = useCallback(() => {
    if (maxStep <= 0) return;
    setIsPlaying((playing) => {
      if (!playing && step >= maxStep) {
        setStepState(0);
      }
      return !playing;
    });
  }, [maxStep, step]);

  const nextStep = useCallback(() => {
    setIsPlaying(false);
    setStepState((prev) => {
      const next = Math.min(maxStep, prev + 1);
      if (next !== prev) playLabSound('step', mutedRef.current);
      return next;
    });
  }, [maxStep]);

  const prevStep = useCallback(() => {
    setIsPlaying(false);
    setStepState((prev) => {
      const next = Math.max(0, prev - 1);
      if (next !== prev) playLabSound('snap', mutedRef.current);
      return next;
    });
  }, []);

  const resetPlayback = useCallback(() => {
    setIsPlaying(false);
    setStepState(0);
  }, []);

  return {
    step,
    isPlaying,
    speed,
    reducedMotion,
    togglePlay,
    nextStep,
    prevStep,
    setStep: setStepState,
    setSpeed,
    resetPlayback,
  };
}
