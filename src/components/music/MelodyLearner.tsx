"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Melody } from "@/types";
import { useMusicSystem } from "@/hooks/useMusicSystem";
import PianoInterface from "./PianoInterface";

interface MelodyLearnerProps {
  melody: Melody;
  onLearn: () => void;
  onClose: () => void;
}

export default function MelodyLearner({
  melody,
  onLearn,
  onClose,
}: MelodyLearnerProps) {
  const [showPiano, setShowPiano] = useState(false);
  const { playMelody } = useMusicSystem();

  const playExample = async () => {
    await playMelody(melody, 0.8);
  };

  const handleComplete = () => {
    onLearn();
    onClose();
  };

  return (
    <motion.div
      initial={{ scale: 0.92, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="rounded-3xl p-5 sm:p-6 max-w-md w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, rgba(18,8,40,0.99) 0%, rgba(8,4,20,0.99) 100%)",
        border: "1.5px solid rgba(108,158,255,0.3)",
        boxShadow: "0 0 50px rgba(108,158,255,0.15)",
      }}
    >
      <div
        className="h-1 -mx-5 sm:-mx-6 -mt-5 sm:-mt-6 mb-5"
        style={{
          background: "linear-gradient(90deg, #6C9EFF, #A78BFA, #6C9EFF)",
        }}
      />

      <div className="flex justify-between items-start mb-4 gap-3">
        <div>
          <h2 className="text-xl font-bold" style={{ color: "#C9B6E6" }}>
            Learn {melody.name}
          </h2>
          <p className="text-xs mt-1" style={{ color: "rgba(165,142,201,0.6)" }}>
            Listen, practice, then mark it learned
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
          style={{
            background: "rgba(108,158,255,0.12)",
            color: "#6C9EFF",
            border: "1px solid rgba(108,158,255,0.25)",
          }}
        >
          ✕
        </button>
      </div>

      {!showPiano ? (
        <div className="space-y-3">
          <div
            className="rounded-xl p-4"
            style={{
              background: "rgba(76,42,122,0.3)",
              border: "1px solid rgba(108,158,255,0.18)",
            }}
          >
            <p
              className="text-xs mb-3"
              style={{ color: "rgba(165,142,201,0.7)" }}
            >
              Notes in this melody
            </p>
            <div className="flex flex-wrap gap-1.5 justify-center">
              {melody.notes.map((note, i) => (
                <div
                  key={i}
                  className="min-w-10 h-10 px-2 rounded-lg flex items-center justify-center"
                  style={{
                    background: "rgba(108,158,255,0.15)",
                    border: "1px solid rgba(108,158,255,0.3)",
                  }}
                >
                  <span
                    className="font-mono text-sm"
                    style={{ color: "#6C9EFF" }}
                  >
                    {note.note}
                    {note.octave}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={playExample}
            className="w-full py-3 rounded-xl font-semibold text-sm"
            style={{
              background: "rgba(108,158,255,0.18)",
              color: "#6C9EFF",
              border: "1px solid rgba(108,158,255,0.35)",
            }}
          >
            Listen to melody
          </button>

          <button
            type="button"
            onClick={() => setShowPiano(true)}
            className="w-full py-3 rounded-xl font-semibold text-sm text-white"
            style={{
              background: "linear-gradient(135deg, #4C2A7A, #6C9EFF)",
            }}
          >
            Practice on piano
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <PianoInterface showLabels />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={playExample}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
              style={{
                background: "rgba(108,158,255,0.15)",
                color: "#6C9EFF",
              }}
            >
              Hear again
            </button>
            <button
              type="button"
              onClick={handleComplete}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{
                background: "linear-gradient(135deg, #059669, #34D399)",
              }}
            >
              I learned it
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
