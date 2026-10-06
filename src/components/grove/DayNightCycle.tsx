"use client";

import { motion, AnimatePresence } from "framer-motion";
import { TimeOfDay } from "@/types";

interface DayNightCycleProps {
  timeOfDay: TimeOfDay;
}

const TIME_CONFIG = {
  night: {
    overlay: "rgba(10, 5, 40, 0.55)",
    badge: {
      bg: "rgba(108,158,255,0.18)",
      border: "rgba(108,158,255,0.4)",
      color: "#6C9EFF",
    },
    icon: "🌙",
    label: "Night — spirits emerge",
    orb1: "rgba(108,158,255,0.18)",
    orb2: "rgba(139,107,176,0.14)",
  },
  dusk: {
    overlay: "rgba(80, 20, 60, 0.3)",
    badge: {
      bg: "rgba(251,146,60,0.18)",
      border: "rgba(251,146,60,0.4)",
      color: "#FBA14A",
    },
    icon: "🌅",
    label: "Dusk — mystical spirits appear",
    orb1: "rgba(251,146,60,0.12)",
    orb2: "rgba(196,78,120,0.1)",
  },
  dawn: {
    overlay: "rgba(60, 30, 10, 0.18)",
    badge: {
      bg: "rgba(253,230,138,0.18)",
      border: "rgba(253,230,138,0.4)",
      color: "#FDE68A",
    },
    icon: "🌄",
    label: "Dawn — gentle spirits stir",
    orb1: "rgba(253,230,138,0.12)",
    orb2: "rgba(251,146,60,0.1)",
  },
  day: {
    overlay: "rgba(0,0,0,0)",
    badge: {
      bg: "rgba(167,243,208,0.15)",
      border: "rgba(74,222,128,0.4)",
      color: "#4ADE80",
    },
    icon: "☀️",
    label: "Daytime — playful spirits roam",
    orb1: "rgba(74,222,128,0.1)",
    orb2: "rgba(167,243,208,0.08)",
  },
};

export default function DayNightCycle({ timeOfDay }: DayNightCycleProps) {
  const cfg = TIME_CONFIG[timeOfDay];

  return (
    <>
      {/* Colour overlay */}
      <motion.div
        key={timeOfDay + "-overlay"}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2.5 }}
        className="fixed inset-0 pointer-events-none"
        style={{ background: cfg.overlay }}
      />

      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute rounded-full blur-3xl"
          style={{
            top: "15%",
            left: "10%",
            width: 280,
            height: 280,
            background: cfg.orb1,
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5,
          }}
          className="absolute rounded-full blur-3xl"
          style={{
            bottom: "20%",
            right: "12%",
            width: 340,
            height: 340,
            background: cfg.orb2,
          }}
        />
      </div>

      {/* Fireflies at night */}
      {timeOfDay === "night" && (
        <div className="fixed inset-0 pointer-events-none">
          {[...Array(28)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: 6 + (i % 3) * 2,
                height: 6 + (i % 3) * 2,
                left: `${(i * 3.7) % 95}%`,
                top: `${30 + ((i * 2.3) % 55)}%`,
                background:
                  i % 3 === 0 ? "#C4B5FD" : i % 3 === 1 ? "#6C9EFF" : "#FDE68A",
                boxShadow:
                  i % 3 === 0
                    ? "0 0 10px #C4B5FD, 0 0 20px rgba(196,181,253,0.5)"
                    : i % 3 === 1
                      ? "0 0 10px #6C9EFF, 0 0 20px rgba(108,158,255,0.5)"
                      : "0 0 10px #FDE68A, 0 0 20px rgba(253,230,138,0.5)",
              }}
              animate={{
                x: [0, (i % 2 === 0 ? 30 : -30) + (i % 5) * 8, 0],
                y: [0, -20 - (i % 4) * 10, 0],
                opacity: [0.2, 0.9, 0.2],
                scale: [0.8, 1.3, 0.8],
              }}
              transition={{
                duration: 3 + (i % 4),
                repeat: Infinity,
                repeatType: "reverse",
                delay: i * 0.18,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      )}

      {/* Falling petals at dawn */}
      {timeOfDay === "dawn" && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          {[...Array(14)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-lg"
              style={{ left: `${(i * 7.2) % 95}%`, top: "-5%" }}
              animate={{
                y: ["0vh", "105vh"],
                x: [0, i % 2 === 0 ? 40 : -40],
                rotate: [0, 360],
              }}
              transition={{
                duration: 8 + i,
                repeat: Infinity,
                delay: i * 0.6,
                ease: "linear",
              }}
            >
              🌸
            </motion.div>
          ))}
        </div>
      )}

      {/* Time-of-day badge */}
      <motion.div
        key={timeOfDay}
        initial={{ y: -50, opacity: 0, scale: 0.8 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 16, stiffness: 200, delay: 0.1 }}
        className="fixed z-30 flex items-center gap-2 px-4 py-2 rounded-full"
        style={{
          top: "72px",
          left: "50%",
          transform: "translateX(-50%)",
          background: cfg.badge.bg,
          border: `1px solid ${cfg.badge.border}`,
          backdropFilter: "blur(14px)",
          boxShadow: `0 0 18px ${cfg.badge.border}`,
          color: cfg.badge.color,
          fontWeight: 600,
          fontSize: "0.85rem",
          whiteSpace: "nowrap",
        }}
      >
        <motion.span
          animate={{ rotate: [0, 15, -15, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          {cfg.icon}
        </motion.span>
        {cfg.label}
      </motion.div>
    </>
  );
}
