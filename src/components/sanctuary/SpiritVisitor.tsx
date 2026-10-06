"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Spirit } from "@/types/spirit";
import SpiritDialogue from "@/components/spirit/SpiritDialogue";

interface SpiritVisitorProps {
  spirit: Spirit;
  position: { x: number; y: number };
}

const SPIRIT_COLORS: Record<string, string> = {
  "lighthouse-keeper": "#38BDF8",
  "forest-child": "#4ADE80",
  "old-sailor": "#FBBF24",
};

export default function SpiritVisitor({
  spirit,
  position,
}: SpiritVisitorProps) {
  const [showDialogue, setShowDialogue] = useState(false);
  const accent = SPIRIT_COLORS[spirit.id] ?? "#8B6BB0";

  return (
    <>
      <motion.div
        className="absolute cursor-pointer z-10"
        style={{ left: position.x * 80 + 50, top: position.y * 80 + 100 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        onClick={() => setShowDialogue(true)}
      >
        <div className="relative">
          <motion.div
            className="absolute inset-0 rounded-full blur-lg"
            style={{
              background: `radial-gradient(circle, ${accent}50, transparent)`,
            }}
            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          <div
            className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-xl"
            style={{
              background: `radial-gradient(circle, ${accent}28, rgba(26,26,46,0.9))`,
              border: `2px solid ${accent}55`,
              boxShadow: `0 0 20px ${accent}44`,
            }}
          >
            <span className="text-2xl sm:text-3xl">👻</span>
          </div>

          <motion.div
            className="absolute -top-2 -right-2 text-base"
            animate={{ y: [0, -5, 0], rotate: [0, 15, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            ✨
          </motion.div>
        </div>

        <div
          className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full text-xs font-semibold"
          style={{
            background: "rgba(26,26,46,0.85)",
            border: `1px solid ${accent}33`,
            color: accent,
          }}
        >
          {spirit.name}
        </div>
      </motion.div>

      <AnimatePresence>
        {showDialogue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: "rgba(3,1,12,0.9)",
              backdropFilter: "blur(8px)",
            }}
            onClick={() => setShowDialogue(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <SpiritDialogue
                spirit={spirit}
                onClose={() => setShowDialogue(false)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
