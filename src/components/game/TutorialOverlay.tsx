"use client";

import { motion } from "framer-motion";

interface TutorialOverlayProps {
  onDismiss: () => void;
}

const STEPS = [
  {
    icon: "✨",
    title: "Find the glowing orbs",
    text: "Click mysterious lights in the grove to reveal lost spirits.",
  },
  {
    icon: "🌤️",
    title: "Match time & weather",
    text: "Use the HUD controls to set dusk, fog, or dawn so each spirit will appear.",
  },
  {
    icon: "🎹",
    title: "Play their melody",
    text: "Listen, then repeat the notes in the memory game to help them find peace.",
  },
  {
    icon: "🏡",
    title: "Visit the Sanctuary",
    text: "Helped spirits visit your garden. Place decorations and grow their home.",
  },
];

export default function TutorialOverlay({ onDismiss }: TutorialOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style={{
        background: "rgba(3,1,12,0.92)",
        backdropFilter: "blur(10px)",
      }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 18 }}
        className="w-full max-w-lg rounded-3xl overflow-hidden"
        style={{
          background:
            "linear-gradient(160deg, rgba(18,8,40,0.99) 0%, rgba(8,4,20,0.99) 100%)",
          border: "1.5px solid rgba(108,158,255,0.3)",
          boxShadow: "0 0 60px rgba(108,158,255,0.15)",
        }}
      >
        <div
          className="h-1.5"
          style={{
            background:
              "linear-gradient(90deg, transparent, #6C9EFF, #A78BFA, transparent)",
          }}
        />
        <div className="p-6 sm:p-8">
          <p
            className="text-xs font-semibold uppercase tracking-wider mb-2"
            style={{ color: "#6C9EFF" }}
          >
            Welcome
          </p>
          <h2
            className="text-2xl font-bold mb-2"
            style={{ color: "#C9B6E6" }}
          >
            How to play Spirit Grove
          </h2>
          <p
            className="text-sm mb-6"
            style={{ color: "rgba(201,182,230,0.7)" }}
          >
            A short cozy loop — discover spirits, learn their songs, and give
            them a peaceful home.
          </p>

          <div className="space-y-3 mb-7">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 * i }}
                className="flex gap-3 rounded-2xl p-3"
                style={{
                  background: "rgba(76,42,122,0.25)",
                  border: "1px solid rgba(108,158,255,0.15)",
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{
                    background: "rgba(108,158,255,0.12)",
                    border: "1px solid rgba(108,158,255,0.25)",
                  }}
                >
                  {step.icon}
                </div>
                <div>
                  <div
                    className="text-sm font-semibold"
                    style={{ color: "#C9B6E6" }}
                  >
                    {i + 1}. {step.title}
                  </div>
                  <p
                    className="text-xs mt-0.5 leading-relaxed"
                    style={{ color: "rgba(165,142,201,0.75)" }}
                  >
                    {step.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onDismiss}
            className="w-full py-3.5 rounded-2xl font-bold text-sm"
            style={{
              background: "linear-gradient(135deg, #8B6BB0, #6C9EFF)",
              color: "#fff",
              boxShadow: "0 0 24px rgba(108,158,255,0.4)",
            }}
          >
            Begin exploring ✦
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
