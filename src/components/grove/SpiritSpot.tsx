"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TimeOfDay, Weather } from "@/types";
import { Spirit } from "@/types/spirit";
import { useMusicSystem } from "@/hooks/useMusicSystem";

interface SpiritSpotProps {
  spirit: Spirit;
  /** Percent of grove viewport (0–100) */
  position: { x: number; y: number };
  isRevealed: boolean;
  timeOfDay: TimeOfDay;
  weather: Weather;
  onReveal: () => void;
  onSummon: () => void;
  onViewStory?: () => void;
}

const SPIRIT_META: Record<
  string,
  { accent: string; glow: string; emoji: string; label: string }
> = {
  "lighthouse-keeper": {
    accent: "#38BDF8",
    glow: "rgba(56,189,248,0.5)",
    emoji: "⚓",
    label: "Ocean Spirit",
  },
  "forest-child": {
    accent: "#4ADE80",
    glow: "rgba(74,222,128,0.5)",
    emoji: "🌸",
    label: "Forest Spirit",
  },
  "old-sailor": {
    accent: "#FBBF24",
    glow: "rgba(251,191,36,0.5)",
    emoji: "🌊",
    label: "Sea Spirit",
  },
};
const DEFAULT_META = {
  accent: "#8B6BB0",
  glow: "rgba(139,107,176,0.5)",
  emoji: "✨",
  label: "Spirit",
};

export default function SpiritSpot({
  spirit,
  position,
  isRevealed,
  timeOfDay,
  weather,
  onReveal,
  onSummon,
  onViewStory,
}: SpiritSpotProps) {
  const [isPlayingMelody, setIsPlayingMelody] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const { playNote } = useMusicSystem();

  const meta = SPIRIT_META[spirit.id] ?? DEFAULT_META;
  const isRightTime = spirit.favoriteTime.includes(timeOfDay);
  const isRightWeather =
    !spirit.favoriteWeather || spirit.favoriteWeather.includes(weather);
  const canSummon = isRightTime && isRightWeather;

  useEffect(() => {
    if (isRevealed && canSummon && !spirit.isHelped) {
      setShowHint(true);
      const t = setTimeout(() => setShowHint(false), 7000);
      return () => clearTimeout(t);
    }
  }, [isRevealed, canSummon, spirit.isHelped]);

  const handlePlayMelody = async () => {
    if (!spirit.melody) return;
    setIsPlayingMelody(true);
    for (const note of spirit.melody) {
      const noteName = note.slice(0, -1);
      const octave = parseInt(note.slice(-1));
      await new Promise<void>((res) => {
        playNote(noteName, octave, 0.5);
        setTimeout(res, 520);
      });
    }
    setIsPlayingMelody(false);
    onSummon();
  };

  const spotStyle = {
    left: `${position.x}%`,
    top: `${position.y}%`,
    transform: "translate(-50%, -50%)",
  } as const;

  /* ── UNREVEALED STAR ── */
  if (!isRevealed) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.3 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 12 }}
        className="absolute group"
        style={{ ...spotStyle, cursor: "pointer" }}
        onClick={onReveal}
        title="Something stirs here… click to investigate"
      >
        {[1.8, 2.6, 3.4].map((s, ri) => (
          <motion.div
            key={ri}
            className="absolute inset-0 rounded-full"
            animate={{ scale: [1, s, 1], opacity: [0.5, 0, 0.5] }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              delay: ri * 0.6,
              ease: "easeOut",
            }}
            style={{
              background: `radial-gradient(circle, rgba(108,158,255,0.35), transparent)`,
            }}
          />
        ))}

        <motion.div
          whileHover={{ scale: 1.25 }}
          whileTap={{ scale: 0.9 }}
          className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center"
          style={{
            background:
              "radial-gradient(circle at 35% 35%, rgba(196,181,253,0.6), rgba(45,27,78,0.7))",
            border: "2px solid rgba(108,158,255,0.6)",
            boxShadow:
              "0 0 24px rgba(108,158,255,0.5), inset 0 1px 0 rgba(255,255,255,0.15)",
          }}
        >
          <motion.span
            className="text-xl sm:text-2xl"
            animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.15, 0.9, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            ✨
          </motion.span>
        </motion.div>

        <div
          className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1.5 rounded-full
                     text-xs font-semibold pointer-events-none opacity-0 group-hover:opacity-100 transition-all"
          style={{
            background: "rgba(13,8,32,0.95)",
            border: "1px solid rgba(108,158,255,0.4)",
            color: "#6C9EFF",
            boxShadow: "0 0 14px rgba(108,158,255,0.25)",
          }}
        >
          ✨ Something stirs here…
        </div>
      </motion.div>
    );
  }

  /* ── REVEALED BUT NOT YET HELPED ── */
  if (!spirit.isHelped) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ type: "spring", damping: 16, stiffness: 200 }}
          className="absolute z-20"
          style={{
            left: `${position.x}%`,
            top: `${position.y}%`,
            transform: "translate(-50%, -55%)",
            width: "min(18rem, calc(100vw - 2rem))",
          }}
        >
          <div
            className="rounded-3xl overflow-hidden shadow-2xl"
            style={{
              background:
                "linear-gradient(160deg, rgba(26,12,56,0.97) 0%, rgba(13,8,32,0.97) 100%)",
              border: `1.5px solid ${meta.accent}40`,
              backdropFilter: "blur(20px)",
              boxShadow: `0 0 40px ${meta.glow}, 0 20px 40px rgba(0,0,0,0.5)`,
            }}
          >
            <div
              className="h-1.5 w-full"
              style={{
                background: `linear-gradient(90deg, transparent, ${meta.accent}, transparent)`,
              }}
            />

            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-3 sm:gap-4 mb-4">
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl flex-shrink-0"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${meta.glow}, rgba(26,12,56,0.8))`,
                    border: `2px solid ${meta.accent}55`,
                    boxShadow: `0 0 20px ${meta.glow}`,
                  }}
                >
                  👻
                  <span className="absolute -bottom-1 -right-1 text-sm sm:text-base">
                    {meta.emoji}
                  </span>
                </motion.div>

                <div className="min-w-0">
                  <h3
                    className="font-bold text-sm sm:text-base truncate"
                    style={{ color: meta.accent }}
                  >
                    {spirit.name}
                  </h3>
                  <p
                    className="text-xs"
                    style={{ color: "rgba(165,142,201,0.7)" }}
                  >
                    {meta.label} · {spirit.personality}
                  </p>
                </div>
              </div>

              {(!isRightTime ||
                (spirit.favoriteWeather && !isRightWeather)) && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {!isRightTime && (
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-medium"
                      style={{
                        background: "rgba(251,146,60,0.15)",
                        color: "#FBA14A",
                        border: "1px solid rgba(251,146,60,0.3)",
                      }}
                    >
                      ⏰ Appears at {spirit.favoriteTime.join(", ")}
                    </span>
                  )}
                  {spirit.favoriteWeather && !isRightWeather && (
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-medium"
                      style={{
                        background: "rgba(96,165,250,0.15)",
                        color: "#60A5FA",
                        border: "1px solid rgba(96,165,250,0.3)",
                      }}
                    >
                      🌤️ Prefers {spirit.favoriteWeather.join(", ")}
                    </span>
                  )}
                </div>
              )}

              <AnimatePresence>
                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-3 px-3 py-2.5 rounded-xl text-sm text-center overflow-hidden"
                    style={{
                      background: `${meta.accent}12`,
                      border: `1px solid ${meta.accent}28`,
                      color: "rgba(201,182,230,0.9)",
                    }}
                  >
                    🎵 Play my melody to summon me…
                  </motion.div>
                )}
              </AnimatePresence>

              {canSummon ? (
                <motion.button
                  whileHover={{
                    scale: 1.04,
                    boxShadow: `0 0 28px ${meta.glow}`,
                  }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handlePlayMelody}
                  disabled={isPlayingMelody}
                  className="w-full py-3 rounded-2xl font-bold text-sm relative overflow-hidden"
                  style={{
                    background: isPlayingMelody
                      ? "rgba(76,42,122,0.5)"
                      : `linear-gradient(135deg, ${meta.accent}EE, ${meta.accent}99)`,
                    color: "#0D0820",
                    boxShadow: isPlayingMelody
                      ? "none"
                      : `0 0 20px ${meta.glow}`,
                    cursor: isPlayingMelody ? "not-allowed" : "pointer",
                  }}
                >
                  {isPlayingMelody ? "🎵 Playing melody…" : "🎹 Play My Melody"}
                </motion.button>
              ) : (
                <div
                  className="w-full py-3 rounded-2xl text-center text-sm"
                  style={{
                    background: "rgba(45,27,78,0.5)",
                    color: "rgba(165,142,201,0.5)",
                    border: "1px solid rgba(139,107,176,0.2)",
                  }}
                >
                  {!isRightTime
                    ? "⏰ Match time in World controls"
                    : "🌤️ Match weather in World controls"}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  /* ── HELPED & RESTING ── */
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", damping: 12 }}
      className="absolute cursor-pointer"
      style={spotStyle}
      onClick={onViewStory}
      title="View their story"
    >
      {[1.6, 2.3].map((s, ri) => (
        <motion.div
          key={ri}
          className="absolute inset-0 rounded-full"
          animate={{ scale: [1, s, 1], opacity: [0.4, 0, 0.4] }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: ri * 1,
            ease: "easeOut",
          }}
          style={{
            background: `radial-gradient(circle, ${meta.glow}, transparent)`,
          }}
        />
      ))}

      <motion.div
        animate={{ y: [0, -9, 0], rotate: [0, 2, -2, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center"
        style={{
          background: `radial-gradient(circle at 30% 30%, ${meta.glow}, rgba(26,12,56,0.8))`,
          border: `2px solid ${meta.accent}55`,
          boxShadow: `0 0 22px ${meta.glow}`,
        }}
      >
        <span className="text-xl sm:text-2xl">👻</span>
        <span className="absolute -bottom-1 -right-1 text-sm">
          {meta.emoji}
        </span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-semibold"
        style={{
          background: "rgba(13,8,32,0.9)",
          border: `1px solid ${meta.accent}35`,
          color: meta.accent,
          boxShadow: `0 0 10px ${meta.glow}`,
        }}
      >
        {spirit.name} rests here ✦
      </motion.div>
    </motion.div>
  );
}
