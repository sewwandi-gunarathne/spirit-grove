"use client";

import { motion } from "framer-motion";
import { MemoryScene, Spirit } from "@/types";

interface MemoryScenePlaybackProps {
  spirit: Spirit;
  scene: MemoryScene;
  accentColor: string;
  onComplete: () => void;
}

const SCENE_VISUALS: Record<
  MemoryScene["animationType"],
  { emoji: string; glow: string; backdrop: string }
> = {
  lighthouse: {
    emoji: "🗼",
    glow: "rgba(56,189,248,0.35)",
    backdrop:
      "radial-gradient(ellipse at 50% 30%, rgba(56,189,248,0.2), transparent 55%), linear-gradient(180deg, #0a1628 0%, #1a0a2e 100%)",
  },
  garden: {
    emoji: "🌸",
    glow: "rgba(74,222,128,0.35)",
    backdrop:
      "radial-gradient(ellipse at 50% 40%, rgba(74,222,128,0.18), transparent 55%), linear-gradient(180deg, #0a1f14 0%, #1a0a2e 100%)",
  },
  music: {
    emoji: "🎵",
    glow: "rgba(167,139,250,0.35)",
    backdrop:
      "radial-gradient(ellipse at 50% 35%, rgba(167,139,250,0.2), transparent 55%), linear-gradient(180deg, #12082a 0%, #1a0a2e 100%)",
  },
  reunion: {
    emoji: "🤝",
    glow: "rgba(251,191,36,0.35)",
    backdrop:
      "radial-gradient(ellipse at 50% 35%, rgba(251,191,36,0.18), transparent 55%), linear-gradient(180deg, #1a1208 0%, #1a0a2e 100%)",
  },
};

export default function MemoryScenePlayback({
  spirit,
  scene,
  accentColor,
  onComplete,
}: MemoryScenePlaybackProps) {
  const visual = SCENE_VISUALS[scene.animationType] ?? SCENE_VISUALS.music;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      style={{ background: "rgba(2,1,10,0.96)", backdropFilter: "blur(12px)" }}
    >
      <motion.div
        initial={{ scale: 0.88, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 18 }}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl"
        style={{
          background: visual.backdrop,
          border: `1.5px solid ${accentColor}45`,
          boxShadow: `0 0 80px ${visual.glow}`,
        }}
      >
        <div
          className="h-1.5"
          style={{
            background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
          }}
        />

        <div className="relative px-6 py-8 sm:px-8 text-center">
          {[...Array(12)].map((_, i) => (
            <motion.span
              key={i}
              className="absolute text-sm pointer-events-none"
              style={{
                left: `${8 + ((i * 7.3) % 84)}%`,
                top: `${10 + ((i * 11) % 70)}%`,
                color: accentColor,
                opacity: 0.25,
              }}
              animate={{ y: [0, -14, 0], opacity: [0.15, 0.45, 0.15] }}
              transition={{
                duration: 2.5 + (i % 3),
                repeat: Infinity,
                delay: i * 0.15,
              }}
            >
              ✦
            </motion.span>
          ))}

          <p
            className="text-xs font-semibold uppercase tracking-widest mb-3"
            style={{ color: accentColor }}
          >
            Memory restored
          </p>

          <motion.div
            animate={{ y: [0, -10, 0], scale: [1, 1.06, 1] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-3xl text-5xl"
            style={{
              background: `radial-gradient(circle, ${accentColor}30, rgba(8,4,20,0.85))`,
              border: `2px solid ${accentColor}50`,
              boxShadow: `0 0 40px ${visual.glow}`,
            }}
          >
            {visual.emoji}
          </motion.div>

          <h2
            className="text-2xl font-bold mb-2"
            style={{ color: "#F5F0FF" }}
          >
            {scene.title}
          </h2>
          <p
            className="text-sm mb-1"
            style={{ color: "rgba(201,182,230,0.7)" }}
          >
            {spirit.name}&apos;s memory
          </p>

          <p
            className="mx-auto mt-5 max-w-sm text-sm leading-relaxed"
            style={{ color: "rgba(201,182,230,0.9)" }}
          >
            {scene.description}
          </p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6 rounded-2xl px-4 py-3"
            style={{
              background: `${accentColor}12`,
              border: `1px solid ${accentColor}30`,
            }}
          >
            <p className="text-xs font-semibold mb-1" style={{ color: accentColor }}>
              The grove changes
            </p>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "rgba(201,182,230,0.85)" }}
            >
              {scene.worldChange.effect}
            </p>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onComplete}
            className="mt-7 w-full rounded-2xl py-3.5 text-sm font-bold"
            style={{
              background: `linear-gradient(135deg, ${accentColor}, ${accentColor}99)`,
              color: "#0D0820",
              boxShadow: `0 0 28px ${visual.glow}`,
            }}
          >
            Hold this memory ✦
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
