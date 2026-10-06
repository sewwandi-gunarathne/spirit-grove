"use client";

import { useState, useCallback, useEffect } from "react";
import { MusicalNote, Melody } from "@/types";
import { synthEngine } from "@/lib/audio/synthEngine";
import { getFrequency } from "@/lib/audio/noteFrequencies";
import { SPIRIT_MELODIES } from "@/constants/melodies";

export const useMusicSystem = () => {
  const [lastPlayedNotes, setLastPlayedNotes] = useState<MusicalNote[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMelody, setCurrentMelody] = useState<Melody | null>(null);
  const [isAudioReady, setIsAudioReady] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.5);

  useEffect(() => {
    const initAudio = async () => {
      await synthEngine.init();
      synthEngine.setMasterVolume(masterVolume);
      setIsAudioReady(true);
    };
    initAudio();
  }, []);

  const playNote = useCallback(
    (
      note: string,
      octave: number,
      duration: number = 0.5,
      waveform: "sine" | "triangle" | "square" | "sawtooth" = "sine",
    ) => {
      if (!isAudioReady) return;

      const frequency = getFrequency(note, octave);
      synthEngine.playNote(frequency, duration, {
        waveform,
        volume: 0.3,
        attack: 0.05,
        decay: 0.1,
        sustain: 0.7,
        release: 0.1,
        reverb: true,
      });

      const musicalNote: MusicalNote = {
        note: note as any,
        octave,
        frequency,
        duration,
      };

      setLastPlayedNotes((prev) => [...prev.slice(-10), musicalNote]);
    },
    [isAudioReady],
  );

  const playMelody = useCallback(
    async (melody: Melody, speed: number = 1) => {
      if (!isAudioReady) return;

      setIsPlaying(true);
      setCurrentMelody(melody);

      for (const note of melody.notes) {
        await new Promise((resolve) => {
          synthEngine.playNote(note.frequency, note.duration / speed, {
            waveform: "sine",
            volume: 0.3,
            attack: 0.05,
            decay: 0.1,
            sustain: 0.7,
            release: 0.1,
            reverb: true,
          });
          setTimeout(resolve, (note.duration / speed) * 1000);
        });
      }

      setIsPlaying(false);
    },
    [isAudioReady],
  );

  const checkSpiritSummon = useCallback(
    (playedNotes: MusicalNote[]): string | null => {
      const playedSequence = playedNotes.map((n) => `${n.note}${n.octave}`);

      for (const [spiritId, melody] of Object.entries(SPIRIT_MELODIES)) {
        const melodySequence = melody.notes.map((n) => `${n.note}${n.octave}`);
        const playedLast = playedSequence.slice(-melodySequence.length);

        if (JSON.stringify(playedLast) === JSON.stringify(melodySequence)) {
          return spiritId;
        }
      }
      return null;
    },
    [],
  );

  const playChord = useCallback(
    (notes: string[], octave: number, duration: number = 2) => {
      if (!isAudioReady) return;
      const frequencies = notes.map((note) => getFrequency(note, octave));
      synthEngine.playChord(frequencies, duration);
    },
    [isAudioReady],
  );

  const setVolume = useCallback((volume: number) => {
    setMasterVolume(volume);
    synthEngine.setMasterVolume(volume);
  }, []);

  const resumeAudio = useCallback(async () => {
    await synthEngine.resume();
  }, []);

  return {
    playNote,
    playMelody,
    playChord,
    checkSpiritSummon,
    setVolume,
    resumeAudio,
    isPlaying,
    currentMelody,
    lastPlayedNotes,
    isAudioReady,
    masterVolume,
  };
};
