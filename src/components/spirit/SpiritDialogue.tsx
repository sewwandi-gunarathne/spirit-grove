// SpiritDialogue.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Spirit } from "@/types/spirit";

interface SpiritDialogueProps {
  spirit: Spirit;
  onClose: () => void;
  onComplete?: () => void;
}

const SPIRIT_COLORS: Record<string, string> = {
  "lighthouse-keeper": "#38BDF8",
  "forest-child": "#4ADE80",
  "old-sailor": "#FBBF24",
};

const DIALOGUES = {
  "lighthouse-keeper": [
    "Welcome, wanderer. I've been watching the sea for so long...",
    "Do you hear it? The waves carry memories of ships long gone.",
    "I couldn't save them that stormy night. The light went out.",
    "But you... you brought light back to my lighthouse. Thank you.",
    "I'll watch over your sanctuary now. Always.",
  ],
  "forest-child": [
    "You found me! I've been hiding in these woods for ages.",
    "I used to plant flowers everywhere I went. Did you see them bloom?",
    "The forest is so much happier now. Thank you for playing with me!",
    "I'll visit your sanctuary. It's so beautiful!",
    "Let's be friends forever! 🌸",
  ],
  "old-sailor": [
    "Ahoy there! You must be the one who's been helping spirits.",
    "I lost my way at sea. The fog... it never lifted.",
    "But then I heard a melody. Your melody. It guided me home.",
    "The lighthouse keeper is waiting for me. We have much to talk about.",
    "Fair winds and following seas, friend. I'll see you at the sanctuary.",
  ],
};

export default function SpiritDialogue({
  spirit,
  onClose,
  onComplete,
}: SpiritDialogueProps) {
  const [index, setIndex] = useState(0);
  const accent = SPIRIT_COLORS[spirit.id] ?? "#8B6BB0";

  const dialogues = DIALOGUES[spirit.id as keyof typeof DIALOGUES] ?? [
    `Hello, I'm ${spirit.name}.`,
    "Thank you for helping me find peace.",
    "I'll visit your sanctuary often.",
    "May your grove always be peaceful. 🌿",
  ];

  const handleNext = () => {
    if (index < dialogues.length - 1) setIndex((i) => i + 1);
    else {
      onComplete?.();
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="sg-panel-dark max-w-md w-full p-7 shadow-2xl rounded-3xl"
      style={{ borderColor: `${accent}28` }}
    >
      {/* Avatar */}
      <div className="text-center mb-5">
        <div
          className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-5xl mb-3"
          style={{
            background: `radial-gradient(circle, ${accent}22, rgba(26,26,46,0.9))`,
            border: `2px solid ${accent}44`,
            boxShadow: `0 0 22px ${accent}33`,
          }}
        >
          👻
        </div>
        <h2 className="text-xl font-bold" style={{ color: accent }}>
          {spirit.name}
        </h2>
        <p
          className="text-xs capitalize mt-0.5"
          style={{ color: "rgba(165,142,201,0.6)" }}
        >
          {spirit.personality}
        </p>
      </div>

      {/* Dialogue */}
      <div
        className="rounded-2xl p-5 mb-6 min-h-[110px] flex items-center justify-center"
        style={{
          background: "rgba(45,27,78,0.6)",
          border: `1px solid ${accent}1E`,
        }}
      >
        <motion.p
          key={index}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center leading-relaxed"
          style={{ color: "rgba(201,182,230,0.92)" }}
        >
          {dialogues[index]}
        </motion.p>
      </div>

      {/* Dot progress + button */}
      <div className="flex justify-between items-center">
        <div className="flex gap-1.5">
          {dialogues.map((_, i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full transition-all duration-300"
              style={{
                background: i <= index ? accent : "rgba(139,107,176,0.25)",
              }}
            />
          ))}
        </div>
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleNext}
          className="px-6 py-2.5 rounded-full font-semibold text-sm"
          style={{
            background: `linear-gradient(135deg, ${accent}CC, ${accent}88)`,
            color: "#0D0820",
            boxShadow: `0 0 16px ${accent}44`,
          }}
        >
          {index < dialogues.length - 1 ? "Next →" : "Farewell ✨"}
        </motion.button>
      </div>
    </motion.div>
  );
}
