"use client";

import { motion } from "framer-motion";
import { StoryFragment as StoryFragmentType } from "@/types/spirit";

interface StoryFragmentProps {
  fragment: StoryFragmentType;
  index: number;
  onUnlock?: () => void;
}

export default function StoryFragment({ fragment, index }: StoryFragmentProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      className="p-4 rounded-xl transition-all"
      style={
        fragment.isUnlocked
          ? {
              background: "rgba(76,42,122,0.35)",
              border: "1px solid rgba(108,158,255,0.22)",
            }
          : {
              background: "rgba(26,26,46,0.4)",
              border: "1px solid rgba(139,107,176,0.1)",
              opacity: 0.55,
            }
      }
    >
      <div className="flex items-start gap-3">
        <div className="text-xl mt-0.5">
          {fragment.isUnlocked ? "📖" : "🔒"}
        </div>
        <div className="flex-1">
          <p
            className="text-sm leading-relaxed"
            style={{ color: "rgba(201,182,230,0.9)" }}
          >
            {fragment.isUnlocked ? fragment.text : "???"}
          </p>
          {fragment.isUnlocked && fragment.memoryHint && (
            <p
              className="text-xs mt-2"
              style={{ color: "#6C9EFF", opacity: 0.8 }}
            >
              💭 {fragment.memoryHint}
            </p>
          )}
          {!fragment.isUnlocked && (
            <p
              className="text-xs mt-1"
              style={{ color: "rgba(108,158,255,0.4)" }}
            >
              Need {fragment.unlockedAt} bond to unlock
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
