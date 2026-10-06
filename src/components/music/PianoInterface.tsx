"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMusicSystem } from "@/hooks/useMusicSystem";
import { MusicalNote } from "@/types/music";

const WHITE_COUNT = 8;

const PIANO_KEYS = [
  { note: "C", octave: 4, key: "a", color: "white", pos: 0 },
  { note: "D", octave: 4, key: "s", color: "white", pos: 1 },
  { note: "E", octave: 4, key: "d", color: "white", pos: 2 },
  { note: "F", octave: 4, key: "f", color: "white", pos: 3 },
  { note: "G", octave: 4, key: "g", color: "white", pos: 4 },
  { note: "A", octave: 4, key: "h", color: "white", pos: 5 },
  { note: "B", octave: 4, key: "j", color: "white", pos: 6 },
  { note: "C", octave: 5, key: "k", color: "white", pos: 7 },
  { note: "C#", octave: 4, key: "w", color: "black", pos: 0.6 },
  { note: "D#", octave: 4, key: "e", color: "black", pos: 1.6 },
  { note: "F#", octave: 4, key: "t", color: "black", pos: 3.6 },
  { note: "G#", octave: 4, key: "y", color: "black", pos: 4.6 },
  { note: "A#", octave: 4, key: "u", color: "black", pos: 5.6 },
] as const;

interface PianoInterfaceProps {
  onNotePlayed?: (note: MusicalNote) => void;
  showLabels?: boolean;
  waveform?: "sine" | "triangle" | "square" | "sawtooth";
}

type RippleItem = { id: number; note: string; x: number };

export default function PianoInterface({
  onNotePlayed,
  showLabels = false,
  waveform = "sine",
}: PianoInterfaceProps) {
  const {
    playNote,
    isPlaying,
    currentMelody,
    lastPlayedNotes,
    isAudioReady,
    resumeAudio,
  } = useMusicSystem();
  const [active, setActive] = useState<Set<string>>(new Set());
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const rippleId = useRef(0);

  const flash = useCallback((id: string, noteLabel: string) => {
    setActive((p) => new Set(p).add(id));
    setTimeout(
      () =>
        setActive((p) => {
          const n = new Set(p);
          n.delete(id);
          return n;
        }),
      160,
    );

    const rid = ++rippleId.current;
    setRipples((p) => [...p, { id: rid, note: noteLabel, x: 0 }]);
    setTimeout(() => setRipples((p) => p.filter((r) => r.id !== rid)), 900);
  }, []);

  const handlePress = useCallback(
    (k: (typeof PIANO_KEYS)[number]) => {
      if (!isAudioReady) {
        resumeAudio();
        return;
      }
      playNote(k.note, k.octave, 0.55, waveform);
      flash(`${k.note}${k.octave}`, k.note);
      onNotePlayed?.({
        note: k.note as any,
        octave: k.octave,
        frequency: 0,
        duration: 0.55,
      });
    },
    [playNote, onNotePlayed, isAudioReady, resumeAudio, waveform, flash],
  );

  useEffect(() => {
    const map: Record<string, (typeof PIANO_KEYS)[number]> = {};
    PIANO_KEYS.forEach((k) => {
      map[k.key] = k;
    });
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = map[e.key.toLowerCase()];
      if (k) handlePress(k);
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [handlePress]);

  /* ── Audio not ready ── */
  if (!isAudioReady) {
    return (
      <motion.div
        whileHover={{ scale: 1.01 }}
        onClick={resumeAudio}
        className="flex items-center justify-center rounded-2xl cursor-pointer"
        style={{
          height: 200,
          background:
            "linear-gradient(160deg, rgba(18,8,40,0.95), rgba(8,4,20,0.95))",
          border: "1px solid rgba(108,158,255,0.2)",
        }}
      >
        <div className="text-center">
          <motion.div
            animate={{ scale: [1, 1.18, 1], rotate: [0, 8, -8, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            className="text-5xl mb-3"
          >
            🎵
          </motion.div>
          <p className="font-semibold text-sm" style={{ color: "#6C9EFF" }}>
            Click to enable audio
          </p>
          <p
            className="text-xs mt-1"
            style={{ color: "rgba(165,142,201,0.55)" }}
          >
            Browser requires a click first
          </p>
        </div>
      </motion.div>
    );
  }

  const whites = PIANO_KEYS.filter((k) => k.color === "white");
  const blacks = PIANO_KEYS.filter((k) => k.color === "black");

  return (
    <div className="w-full select-none" style={{ userSelect: "none" }}>
      {/* Now-playing indicator */}
      <AnimatePresence>
        {currentMelody && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-center gap-2 mb-3"
          >
            <div className="flex gap-0.5">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-0.5 rounded-full"
                  animate={{ height: [6, 14, 6] }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    delay: i * 0.15,
                  }}
                  style={{ background: "#6C9EFF" }}
                />
              ))}
            </div>
            <span
              className="text-xs font-semibold"
              style={{ color: "#6C9EFF" }}
            >
              {currentMelody.name}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Piano body ── */}
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{
          height: 210,
          background:
            "linear-gradient(180deg, #0d0620 0%, #180a38 35%, #0a0418 100%)",
          border: "2px solid rgba(108,158,255,0.22)",
          boxShadow:
            "0 0 40px rgba(108,158,255,0.08), inset 0 1px 0 rgba(255,255,255,0.04)",
        }}
      >
        {/* Piano top rail with wood-like look */}
        <div
          className="absolute top-0 left-0 right-0 h-4 z-20"
          style={{
            background: "linear-gradient(180deg, #0a0318, #140930)",
            borderBottom: "1px solid rgba(108,158,255,0.1)",
          }}
        >
          {/* Volume slider decorative dots */}
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute top-1/2 -translate-y-1/2 w-1 h-1 rounded-full"
              style={{
                left: `${15 + i * 14}%`,
                background: `rgba(108,158,255,${0.15 + i * 0.05})`,
              }}
            />
          ))}
        </div>

        {/* White keys */}
        <div className="absolute inset-0 flex pt-4">
          {whites.map((key) => {
            const id = `${key.note}${key.octave}`;
            const isOn = active.has(id);
            const wasPlayed =
              !isOn &&
              lastPlayedNotes[lastPlayedNotes.length - 1]?.note === key.note;

            return (
              <motion.button
                key={id}
                data-key={key.key}
                onMouseDown={() => handlePress(key)}
                className="relative flex-1 border-r transition-colors duration-75"
                style={{
                  background: isOn
                    ? "linear-gradient(180deg, #a78bfa, #818cf8)"
                    : wasPlayed
                      ? "linear-gradient(180deg, #ddd8ff, #ede9fe)"
                      : "linear-gradient(180deg, #f5f0ff, #e8e2f8)",
                  borderColor: "rgba(120,90,180,0.25)",
                  borderRadius: "0 0 10px 10px",
                  boxShadow: isOn
                    ? "inset 0 -2px 8px rgba(108,80,200,0.4), 0 0 14px rgba(167,139,250,0.5)"
                    : "inset 0 -6px 10px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.6)",
                  transform: isOn ? "translateY(3px)" : "translateY(0)",
                  cursor: "pointer",
                }}
              >
                {/* Reflection streak */}
                {!isOn && (
                  <div
                    className="absolute top-4 left-1/2 -translate-x-1/2 w-1 rounded-full opacity-40"
                    style={{
                      height: "30%",
                      background: "rgba(255,255,255,0.6)",
                    }}
                  />
                )}
                {/* Pressed ripple */}
                {isOn && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0.8 }}
                    animate={{ scale: 2.5, opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: "rgba(167,139,250,0.4)",
                      transformOrigin: "center",
                    }}
                  />
                )}
                {/* Note label */}
                {showLabels && (
                  <div
                    className="absolute bottom-3 left-0 right-0 text-center text-[10px] font-bold"
                    style={{
                      color: isOn
                        ? "rgba(255,255,255,0.9)"
                        : "rgba(100,70,160,0.55)",
                    }}
                  >
                    {key.key.toUpperCase()}
                  </div>
                )}
                <div
                  className="absolute bottom-1 left-0 right-0 text-center text-[8px]"
                  style={{
                    color: isOn
                      ? "rgba(255,255,255,0.7)"
                      : "rgba(100,70,160,0.4)",
                  }}
                >
                  {key.note}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Black keys */}
        <div className="absolute inset-0 pt-4 pointer-events-none">
          {blacks.map((key) => {
            const id = `${key.note}${key.octave}`;
            const isOn = active.has(id);

            return (
              <motion.button
                key={id}
                data-key={key.key}
                onMouseDown={() => handlePress(key)}
                className="absolute pointer-events-auto"
                style={{
                  left: `calc(${(key.pos / WHITE_COUNT) * 100}% - 5%)`,
                  top: 16,
                  width: "10%",
                  height: "58%",
                  background: isOn
                    ? "linear-gradient(180deg, #6C9EFF, #A78BFA)"
                    : "linear-gradient(180deg, #1c0a3a, #0e0520)",
                  borderRadius: "0 0 8px 8px",
                  border: isOn
                    ? "1px solid rgba(108,158,255,0.9)"
                    : "1px solid rgba(80,50,140,0.5)",
                  boxShadow: isOn
                    ? "0 0 18px rgba(108,158,255,0.7), inset 0 -2px 6px rgba(0,0,0,0.2)"
                    : "3px 5px 10px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)",
                  transform: isOn ? "translateY(3px)" : "translateY(0)",
                  cursor: "pointer",
                  zIndex: 10,
                  transition: "transform 80ms, box-shadow 80ms",
                }}
              >
                {/* Gloss streak */}
                {!isOn && (
                  <div
                    className="absolute top-2 left-1/2 -translate-x-1/2 w-0.5 opacity-25 rounded-full"
                    style={{
                      height: "28%",
                      background: "rgba(180,150,255,0.8)",
                    }}
                  />
                )}
                {showLabels && (
                  <div
                    className="absolute bottom-2 left-0 right-0 text-center text-[8px] font-mono"
                    style={{ color: isOn ? "#fff" : "rgba(165,142,201,0.45)" }}
                  >
                    {key.key.toUpperCase()}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Note hit ripple (floating note names) */}
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 1, y: 0, scale: 0.8 }}
              animate={{ opacity: 0, y: -30, scale: 1.2 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
              className="absolute bottom-12 left-1/2 -translate-x-1/2 text-sm font-bold pointer-events-none"
              style={{
                color: "#A78BFA",
                textShadow: "0 0 12px rgba(167,139,250,0.8)",
              }}
            >
              {r.note}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Keyboard hint */}
      <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
        <span
          className="text-[11px]"
          style={{ color: "rgba(165,142,201,0.45)" }}
        >
          ⌨️
        </span>
        <div className="flex gap-1">
          {["A", "S", "D", "F", "G", "H", "J", "K"].map((k) => (
            <kbd
              key={k}
              className="px-1.5 py-0.5 rounded text-[10px] font-mono"
              style={{
                background: "rgba(60,35,100,0.6)",
                border: "1px solid rgba(108,158,255,0.22)",
                color: "#A78BFA",
              }}
            >
              {k}
            </kbd>
          ))}
        </div>
        <span
          className="text-[10px]"
          style={{ color: "rgba(165,142,201,0.3)" }}
        >
          |
        </span>
        <div className="flex gap-1">
          {["W", "E", "T", "Y", "U"].map((k) => (
            <kbd
              key={k}
              className="px-1.5 py-0.5 rounded text-[10px] font-mono"
              style={{
                background: "rgba(20,10,40,0.8)",
                border: "1px solid rgba(108,158,255,0.18)",
                color: "#6C9EFF",
              }}
            >
              {k}
            </kbd>
          ))}
        </div>
      </div>
    </div>
  );
}
