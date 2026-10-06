"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { synthEngine } from "@/lib/audio/synthEngine";
import { getFrequency } from "@/lib/audio/noteFrequencies";

/* ── Note definition ── */
interface MelodyNote {
  note: string;
  octave: number;
  label: string; // keyboard key label
  key: string; // keyboard shortcut
}

/* ── Props ── */
interface MelodyMemoryGameProps {
  spiritId: string;
  spiritName: string;
  melody: string[]; // e.g. ["G4","E4","C4"]
  accentColor: string;
  onSuccess: () => void;
  onClose: () => void;
}

/* ── Piano key map (same as PianoInterface) ── */
const KEY_MAP: MelodyNote[] = [
  { note: "C", octave: 4, label: "A", key: "a" },
  { note: "D", octave: 4, label: "S", key: "s" },
  { note: "E", octave: 4, label: "D", key: "d" },
  { note: "F", octave: 4, label: "F", key: "f" },
  { note: "G", octave: 4, label: "G", key: "g" },
  { note: "A", octave: 4, label: "H", key: "h" },
  { note: "B", octave: 4, label: "J", key: "j" },
  { note: "C", octave: 5, label: "K", key: "k" },
];

type Phase = "idle" | "watching" | "playing" | "success" | "fail";

/* ── Parse spirit melody string (e.g. "G4") → {note,octave} ── */
function parseMelodyNote(s: string): { note: string; octave: number } {
  // handle sharps like "C#4"
  if (s.includes("#")) {
    return { note: s.slice(0, 2), octave: parseInt(s.slice(2)) };
  }
  return { note: s.slice(0, -1), octave: parseInt(s.slice(-1)) };
}

export default function MelodyMemoryGame({
  spiritId,
  spiritName,
  melody,
  accentColor,
  onSuccess,
  onClose,
}: MelodyMemoryGameProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [playerInput, setPlayerInput] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [showResult, setShowResult] = useState<"correct" | "wrong" | null>(
    null,
  );
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [highlightedIdx, setHighlightedIdx] = useState<number>(-1);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  /* ── Play a single note with visual flash ── */
  const playNote = useCallback(
    (note: string, octave: number, noteId: string, duration = 0.6) => {
      const freq = getFrequency(note, octave);
      synthEngine.playNote(freq, duration, {
        waveform: "sine",
        volume: 0.35,
        attack: 0.05,
        decay: 0.1,
        sustain: 0.7,
        release: 0.2,
        reverb: true,
      });
      setActiveKey(noteId);
      setTimeout(() => {
        if (mountedRef.current) setActiveKey(null);
      }, duration * 800);
    },
    [],
  );

  /* ── Demonstrate the melody (watching phase) ── */
  const demonstrateMelody = useCallback(async () => {
    if (!mountedRef.current) return;
    setPhase("watching");
    setPlayerInput([]);
    setCurrentStep(0);
    setHighlightedIdx(-1);

    await new Promise<void>((res) => setTimeout(res, 600));

    for (let i = 0; i < melody.length; i++) {
      if (!mountedRef.current) return;
      const parsed = parseMelodyNote(melody[i]);
      const noteId = `${parsed.note}${parsed.octave}`;
      setHighlightedIdx(i);
      playNote(parsed.note, parsed.octave, noteId, 0.55);
      await new Promise<void>((res) => setTimeout(res, 750));
    }

    if (!mountedRef.current) return;
    setHighlightedIdx(-1);
    await new Promise<void>((res) => setTimeout(res, 400));
    setPhase("playing");
  }, [melody, playNote]);

  /* ── Handle player pressing a key ── */
  const handleKeyPress = useCallback(
    (keyDef: MelodyNote) => {
      if (phase !== "playing") return;

      const noteId = `${keyDef.note}${keyDef.octave}`;
      playNote(keyDef.note, keyDef.octave, noteId, 0.5);

      const expected = parseMelodyNote(melody[playerInput.length]);
      const correct =
        expected.note === keyDef.note && expected.octave === keyDef.octave;

      const newInput = [...playerInput, noteId];
      setPlayerInput(newInput);
      setCurrentStep(newInput.length);

      if (!correct) {
        /* Wrong note */
        setShowResult("wrong");
        setPhase("fail");
        setAttempts((a) => a + 1);
        // Play error sound
        synthEngine.playNote(getFrequency("A", 2), 0.4, {
          waveform: "sawtooth",
          volume: 0.2,
          attack: 0.02,
          decay: 0.1,
          sustain: 0.3,
          release: 0.3,
        });
        setTimeout(() => {
          if (!mountedRef.current) return;
          setShowResult(null);
          setPhase("idle");
          setPlayerInput([]);
          setCurrentStep(0);
        }, 2000);
        return;
      }

      if (newInput.length === melody.length) {
        /* Full melody correct! */
        setShowResult("correct");
        setPhase("success");
        setScore((s) => s + 1);
        // Victory arpeggio
        [0, 300, 600, 900].forEach((delay, i) => {
          setTimeout(() => {
            const vic = ["C", "E", "G", "C"][i];
            const oct = i === 3 ? 5 : 4;
            synthEngine.playNote(getFrequency(vic, oct), 0.6, {
              waveform: "sine",
              volume: 0.3,
              attack: 0.05,
              decay: 0.1,
              sustain: 0.7,
              release: 0.3,
              reverb: true,
            });
          }, delay);
        });
        setTimeout(() => {
          if (!mountedRef.current) return;
          setShowResult(null);
          onSuccess();
        }, 2200);
      }
    },
    [phase, playerInput, melody, playNote, onSuccess],
  );

  /* ── Keyboard support ── */
  useEffect(() => {
    const map: Record<string, MelodyNote> = {};
    KEY_MAP.forEach((k) => {
      map[k.key] = k;
    });
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = map[e.key.toLowerCase()];
      if (k) handleKeyPress(k);
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [handleKeyPress]);

  /* ── Note display squares (the melody sequence) ── */
  const MelodySequence = () => (
    <div className="flex items-center justify-center gap-2 flex-wrap">
      {melody.map((noteStr, idx) => {
        const parsed = parseMelodyNote(noteStr);
        const isPlayed = idx < playerInput.length;
        const isCurrent = idx === highlightedIdx;
        const isNext = phase === "playing" && idx === playerInput.length;

        return (
          <motion.div
            key={idx}
            animate={
              isCurrent
                ? { scale: 1.3, boxShadow: `0 0 20px ${accentColor}` }
                : isPlayed
                  ? { scale: 1, opacity: 0.9 }
                  : { scale: 1 }
            }
            className="w-11 h-11 rounded-xl flex flex-col items-center justify-center relative"
            style={{
              background: isCurrent
                ? accentColor
                : isPlayed
                  ? `${accentColor}55`
                  : isNext
                    ? "rgba(108,158,255,0.15)"
                    : "rgba(26,12,56,0.6)",
              border: isNext
                ? "2px solid rgba(108,158,255,0.6)"
                : `1.5px solid ${accentColor}${isCurrent ? "ff" : isPlayed ? "66" : "22"}`,
            }}
          >
            <span
              className="text-xs font-bold"
              style={{ color: isCurrent ? "#0D0820" : accentColor }}
            >
              {parsed.note}
            </span>
            <span
              className="text-[9px]"
              style={{
                color: isCurrent ? "#0D082099" : "rgba(165,142,201,0.5)",
              }}
            >
              {idx + 1}
            </span>
            {/* Arrow under the "next" note */}
            {isNext && (
              <motion.div
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="absolute -bottom-4 text-xs"
                style={{ color: "#6C9EFF" }}
              >
                ▲
              </motion.div>
            )}
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.88, y: 30 }}
      transition={{ type: "spring", damping: 18 }}
      className="rounded-3xl overflow-hidden w-full max-w-lg mx-auto"
      style={{
        background:
          "linear-gradient(160deg, rgba(14,7,35,0.99) 0%, rgba(6,3,16,0.99) 100%)",
        border: `1.5px solid ${accentColor}35`,
        backdropFilter: "blur(24px)",
        boxShadow: `0 0 60px ${accentColor}18, 0 30px 60px rgba(0,0,0,0.7)`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top colour stripe */}
      <div
        className="h-1.5"
        style={{
          background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
        }}
      />

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold" style={{ color: accentColor }}>
              🎵 Learn {spiritName}'s Melody
            </h2>
            <p
              className="text-xs mt-1"
              style={{ color: "rgba(165,142,201,0.6)" }}
            >
              Watch the sequence, then repeat it on the piano
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Score */}
            <div className="text-center">
              <div
                className="text-xs"
                style={{ color: "rgba(165,142,201,0.5)" }}
              >
                Score
              </div>
              <div className="text-base font-bold" style={{ color: "#FDE68A" }}>
                {score}
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.15, rotate: 90 }}
              whileTap={{ scale: 0.85 }}
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-sm"
              style={{
                background: "rgba(108,158,255,0.1)",
                color: "#6C9EFF",
                border: "1px solid rgba(108,158,255,0.2)",
              }}
            >
              ✕
            </motion.button>
          </div>
        </div>

        {/* Progress bar (how many notes played correctly) */}
        <div className="mb-5">
          <div
            className="flex justify-between text-[10px] mb-1.5"
            style={{ color: "rgba(165,142,201,0.5)" }}
          >
            <span>Progress</span>
            <span>
              {currentStep} / {melody.length} notes
            </span>
          </div>
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ background: "rgba(76,42,122,0.35)" }}
          >
            <motion.div
              animate={{ width: `${(currentStep / melody.length) * 100}%` }}
              transition={{ type: "spring", stiffness: 120 }}
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${accentColor}88, ${accentColor})`,
              }}
            />
          </div>
        </div>

        {/* Melody sequence display */}
        <div
          className="mb-6 pb-6"
          style={{ borderBottom: "1px solid rgba(108,158,255,0.1)" }}
        >
          <MelodySequence />
        </div>

        {/* Phase: idle → show play/watch buttons */}
        {phase === "idle" && (
          <div className="space-y-3">
            <motion.button
              whileHover={{
                scale: 1.03,
                boxShadow: `0 0 28px ${accentColor}55`,
              }}
              whileTap={{ scale: 0.97 }}
              onClick={demonstrateMelody}
              className="w-full py-3.5 rounded-2xl font-bold text-sm relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${accentColor}cc, ${accentColor}88)`,
                color: "#0D0820",
              }}
            >
              <motion.div
                className="absolute inset-0 pointer-events-none"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                style={{
                  background:
                    "linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)",
                }}
              />
              {attempts === 0 ? "▶ Watch the Melody" : "↺ Watch Again"}
            </motion.button>

            {attempts > 0 && (
              <motion.button
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setPhase("playing");
                  setPlayerInput([]);
                  setCurrentStep(0);
                }}
                className="w-full py-3 rounded-2xl font-semibold text-sm"
                style={{
                  background: "rgba(76,42,122,0.5)",
                  color: "#C9B6E6",
                  border: "1px solid rgba(139,107,176,0.3)",
                }}
              >
                🎹 Try Without Watching
              </motion.button>
            )}

            {attempts > 0 && (
              <p
                className="text-[11px] text-center"
                style={{ color: "rgba(165,142,201,0.45)" }}
              >
                Attempt #{attempts + 1} · Keep trying, you'll get it!
              </p>
            )}
          </div>
        )}

        {/* Phase: watching → show animated indicator */}
        {phase === "watching" && (
          <div className="text-center py-3">
            <div className="flex items-center justify-center gap-2 mb-2">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-1.5 h-6 rounded-full"
                  animate={{ scaleY: [0.3, 1, 0.3] }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                  style={{ background: accentColor }}
                />
              ))}
            </div>
            <p className="text-sm font-semibold" style={{ color: accentColor }}>
              Watch carefully…
            </p>
            <p
              className="text-xs mt-1"
              style={{ color: "rgba(165,142,201,0.5)" }}
            >
              Remember the sequence
            </p>
          </div>
        )}

        {/* Phase: playing → show piano keys */}
        {phase === "playing" && (
          <div>
            <p
              className="text-xs text-center mb-4 font-semibold"
              style={{ color: accentColor }}
            >
              🎹 Your turn! Press the notes in order
            </p>

            {/* Mini piano buttons */}
            <div className="grid grid-cols-8 gap-1.5">
              {KEY_MAP.map((k) => {
                const noteId = `${k.note}${k.octave}`;
                const isOn = activeKey === noteId;
                const isInMelody = melody.some((m) => {
                  const p = parseMelodyNote(m);
                  return p.note === k.note && p.octave === k.octave;
                });

                return (
                  <motion.button
                    key={noteId}
                    whileHover={{ scale: 1.06, y: -2 }}
                    whileTap={{ scale: 0.92, y: 2 }}
                    onClick={() => handleKeyPress(k)}
                    className="flex flex-col items-center justify-end pb-2 pt-3 rounded-xl relative overflow-hidden"
                    style={{
                      height: 80,
                      background: isOn
                        ? `linear-gradient(180deg, ${accentColor}, ${accentColor}88)`
                        : isInMelody
                          ? "linear-gradient(180deg, #f0eaff, #ddd4f8)"
                          : "linear-gradient(180deg, #e8e0f5, #ccc4e0)",
                      border: isOn
                        ? `2px solid ${accentColor}`
                        : isInMelody
                          ? "1.5px solid rgba(139,107,176,0.6)"
                          : "1.5px solid rgba(120,100,160,0.3)",
                      boxShadow: isOn
                        ? `0 0 16px ${accentColor}88, inset 0 -2px 6px rgba(0,0,0,0.15)`
                        : "inset 0 -4px 8px rgba(0,0,0,0.12)",
                      transform: isOn ? "translateY(2px)" : "translateY(0)",
                      cursor: "pointer",
                      transition: "transform 70ms, box-shadow 70ms",
                    }}
                  >
                    {isOn && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0.8 }}
                        animate={{ scale: 2, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 rounded-xl"
                        style={{ background: `${accentColor}55` }}
                      />
                    )}
                    <span
                      className="text-[10px] font-bold"
                      style={{
                        color: isOn ? "#0D0820" : "rgba(80,50,150,0.6)",
                      }}
                    >
                      {k.label}
                    </span>
                    <span
                      className="text-[9px]"
                      style={{
                        color: isOn ? "#0D082099" : "rgba(80,50,150,0.4)",
                      }}
                    >
                      {k.note}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <p
              className="text-[10px] text-center mt-3"
              style={{ color: "rgba(165,142,201,0.4)" }}
            >
              Use keyboard keys A S D F G H J K
            </p>
          </div>
        )}

        {/* Result overlay */}
        <AnimatePresence>
          {showResult === "correct" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              className="absolute inset-0 flex items-center justify-center rounded-3xl"
              style={{
                background: "rgba(4,74,30,0.92)",
                backdropFilter: "blur(8px)",
              }}
            >
              <div className="text-center">
                <motion.div
                  animate={{ scale: [1, 1.3, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.6, repeat: 2 }}
                  className="text-6xl mb-3"
                >
                  🎉
                </motion.div>
                <p className="text-2xl font-bold" style={{ color: "#4ADE80" }}>
                  Perfect!
                </p>
                <p
                  className="text-sm mt-1"
                  style={{ color: "rgba(167,243,208,0.8)" }}
                >
                  {spiritName} hears your melody…
                </p>
              </div>
            </motion.div>
          )}
          {showResult === "wrong" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center rounded-3xl"
              style={{
                background: "rgba(74,4,30,0.88)",
                backdropFilter: "blur(8px)",
              }}
            >
              <div className="text-center">
                <motion.div
                  animate={{ rotate: [0, 15, -15, 15, -15, 0] }}
                  transition={{ duration: 0.4 }}
                  className="text-5xl mb-3"
                >
                  ❌
                </motion.div>
                <p className="text-xl font-bold" style={{ color: "#F87171" }}>
                  Wrong note!
                </p>
                <p
                  className="text-sm mt-1"
                  style={{ color: "rgba(252,165,165,0.7)" }}
                >
                  Try again…
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
