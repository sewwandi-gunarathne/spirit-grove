"use client";

import { useEffect, useRef, useCallback } from "react";
import { synthEngine } from "@/lib/audio/synthEngine";
import { getFrequency } from "@/lib/audio/noteFrequencies";

type TimeOfDay = "dawn" | "day" | "dusk" | "night";
type Weather = "clear" | "rain" | "fog" | "storm" | "fullMoon";

/* ── Chord progressions per time of day ── */
const AMBIENT_CHORDS: Record<TimeOfDay, number[][]> = {
  dawn: [
    [getFrequency("C", 3), getFrequency("E", 3), getFrequency("G", 3)],
    [getFrequency("D", 3), getFrequency("F", 3), getFrequency("A", 3)],
    [getFrequency("E", 3), getFrequency("G", 3), getFrequency("B", 3)],
    [getFrequency("C", 3), getFrequency("E", 3), getFrequency("G", 3)],
  ],
  day: [
    [getFrequency("G", 3), getFrequency("B", 3), getFrequency("D", 4)],
    [getFrequency("A", 3), getFrequency("C", 4), getFrequency("E", 4)],
    [getFrequency("F", 3), getFrequency("A", 3), getFrequency("C", 4)],
    [getFrequency("G", 3), getFrequency("B", 3), getFrequency("D", 4)],
  ],
  dusk: [
    [getFrequency("A", 2), getFrequency("C", 3), getFrequency("E", 3)],
    [getFrequency("G", 2), getFrequency("B", 2), getFrequency("D", 3)],
    [getFrequency("F", 2), getFrequency("A", 2), getFrequency("C", 3)],
    [getFrequency("E", 2), getFrequency("G", 2), getFrequency("B", 2)],
  ],
  night: [
    [getFrequency("D", 2), getFrequency("F", 2), getFrequency("A", 2)],
    [getFrequency("C", 2), getFrequency("E", 2), getFrequency("G", 2)],
    [getFrequency("B", 1), getFrequency("D", 2), getFrequency("F", 2)],
    [getFrequency("A", 1), getFrequency("C", 2), getFrequency("E", 2)],
  ],
};

/* ── Melodic top lines ── */
const MELODY_LINES: Record<
  TimeOfDay,
  Array<{ note: string; oct: number; dur: number }>
> = {
  dawn: [
    { note: "C", oct: 5, dur: 2 },
    { note: "E", oct: 5, dur: 2 },
    { note: "G", oct: 5, dur: 3 },
    { note: "F", oct: 5, dur: 2 },
    { note: "E", oct: 5, dur: 3 },
    { note: "D", oct: 5, dur: 2 },
  ],
  day: [
    { note: "G", oct: 5, dur: 1.5 },
    { note: "A", oct: 5, dur: 1.5 },
    { note: "B", oct: 5, dur: 2 },
    { note: "A", oct: 5, dur: 1.5 },
    { note: "G", oct: 5, dur: 2 },
  ],
  dusk: [
    { note: "A", oct: 4, dur: 3 },
    { note: "G", oct: 4, dur: 2 },
    { note: "E", oct: 4, dur: 3 },
    { note: "F", oct: 4, dur: 2 },
    { note: "E", oct: 4, dur: 4 },
  ],
  night: [
    { note: "D", oct: 4, dur: 4 },
    { note: "C", oct: 4, dur: 3 },
    { note: "A", oct: 3, dur: 4 },
    { note: "B", oct: 3, dur: 3 },
    { note: "A", oct: 3, dur: 5 },
  ],
};

/* ── Weather modifiers ── */
const WEATHER_VOLUME: Record<Weather, number> = {
  clear: 0.18,
  rain: 0.22,
  fog: 0.15,
  storm: 0.25,
  fullMoon: 0.2,
};

export function useAmbientSound(
  timeOfDay: TimeOfDay,
  weather: Weather,
  enabled: boolean = true,
) {
  const chordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const melodyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chordIdxRef = useRef(0);
  const melodyIdxRef = useRef(0);
  const mountedRef = useRef(true);

  const clearTimers = useCallback(() => {
    if (chordTimerRef.current) clearTimeout(chordTimerRef.current);
    if (melodyTimerRef.current) clearTimeout(melodyTimerRef.current);
  }, []);

  /* ── Play one ambient chord then schedule next ── */
  const scheduleChord = useCallback(() => {
    if (!mountedRef.current || !enabled) return;
    const chords = AMBIENT_CHORDS[timeOfDay];
    const chord = chords[chordIdxRef.current % chords.length];
    const vol = WEATHER_VOLUME[weather] * 0.6;

    chord.forEach((freq, i) => {
      synthEngine.playNote(freq, 6, {
        waveform: "sine",
        volume: vol * (i === 0 ? 1 : 0.7),
        attack: 1.5,
        decay: 0.5,
        sustain: 0.7,
        release: 2,
        reverb: true,
      });
    });

    chordIdxRef.current++;
    chordTimerRef.current = setTimeout(scheduleChord, 7000);
  }, [timeOfDay, weather, enabled]);

  /* ── Play one melody note then schedule next ── */
  const scheduleMelody = useCallback(() => {
    if (!mountedRef.current || !enabled) return;
    const line = MELODY_LINES[timeOfDay];
    const note = line[melodyIdxRef.current % line.length];
    const vol = WEATHER_VOLUME[weather] * 0.4;

    synthEngine.playNote(getFrequency(note.note, note.oct), note.dur, {
      waveform: timeOfDay === "night" ? "triangle" : "sine",
      volume: vol,
      attack: 0.3,
      decay: 0.2,
      sustain: 0.6,
      release: 1.5,
      reverb: true,
    });

    melodyIdxRef.current++;
    melodyTimerRef.current = setTimeout(scheduleMelody, note.dur * 1000 + 800);
  }, [timeOfDay, weather, enabled]);

  useEffect(() => {
    mountedRef.current = true;
    if (!enabled) return;

    /* Small initial delay so audio context is ready */
    const startTimer = setTimeout(() => {
      scheduleChord();
      /* Offset melody by 2s so it doesn't clash with chord attack */
      melodyTimerRef.current = setTimeout(scheduleMelody, 2000);
    }, 1200);

    return () => {
      mountedRef.current = false;
      clearTimeout(startTimer);
      clearTimers();
    };
  }, [timeOfDay, weather, enabled, scheduleChord, scheduleMelody, clearTimers]);

  return { clearTimers };
}
