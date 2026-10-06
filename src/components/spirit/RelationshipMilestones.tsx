"use client";

import { motion } from "framer-motion";
import { Spirit } from "@/types/spirit";

interface MilestoneReward {
  threshold: number;
  icon: string;
  title: string;
  description: string;
  rewardType: "story" | "decoration" | "charm" | "guardian";
}

const MILESTONES: MilestoneReward[] = [
  {
    threshold: 25,
    icon: "📖",
    title: "First Memory",
    description: "Unlock a new story fragment",
    rewardType: "story",
  },
  {
    threshold: 50,
    icon: "🎁",
    title: "Spirit's Gift",
    description: "Receive a rare decoration blueprint",
    rewardType: "decoration",
  },
  {
    threshold: 75,
    icon: "✨",
    title: "Deep Bond",
    description: "+50 charm bonus to sanctuary",
    rewardType: "charm",
  },
  {
    threshold: 100,
    icon: "👑",
    title: "Eternal Guardian",
    description: "Spirit becomes a permanent guardian",
    rewardType: "guardian",
  },
];

interface RelationshipMilestonesProps {
  spirit: Spirit;
  accentColor: string;
}

export default function RelationshipMilestones({
  spirit,
  accentColor,
}: RelationshipMilestonesProps) {
  const level = spirit.relationshipLevel;

  return (
    <div className="w-full">
      {/* Bond bar with milestone ticks */}
      <div className="relative mb-5">
        <div
          className="flex justify-between text-[11px] mb-2"
          style={{ color: "rgba(165,142,201,0.6)" }}
        >
          <span>Bond with {spirit.name}</span>
          <span style={{ color: accentColor, fontWeight: 700 }}>{level}%</span>
        </div>

        <div
          className="relative h-3 rounded-full overflow-visible"
          style={{ background: "rgba(76,42,122,0.4)" }}
        >
          {/* Fill */}
          <motion.div
            animate={{ width: `${level}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute left-0 top-0 h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, ${accentColor}88, ${accentColor})`,
            }}
          />

          {/* Milestone tick marks */}
          {MILESTONES.map((m) => (
            <div
              key={m.threshold}
              className="absolute top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full"
              style={{
                left: `${m.threshold}%`,
                background:
                  level >= m.threshold ? accentColor : "rgba(139,107,176,0.4)",
                boxShadow:
                  level >= m.threshold ? `0 0 6px ${accentColor}` : "none",
              }}
            />
          ))}
        </div>

        {/* Milestone icons below bar */}
        <div className="relative mt-3">
          {MILESTONES.map((m) => {
            const reached = level >= m.threshold;
            return (
              <div
                key={m.threshold}
                className="absolute flex flex-col items-center -translate-x-1/2"
                style={{ left: `${m.threshold}%` }}
              >
                <motion.div
                  animate={
                    reached
                      ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }
                      : {}
                  }
                  transition={{ duration: 0.5 }}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-base"
                  style={{
                    background: reached
                      ? `${accentColor}22`
                      : "rgba(26,12,56,0.7)",
                    border: `1.5px solid ${reached ? accentColor : "rgba(139,107,176,0.25)"}`,
                    boxShadow: reached ? `0 0 10px ${accentColor}50` : "none",
                    filter: reached ? "none" : "grayscale(0.7) opacity(0.5)",
                  }}
                >
                  {m.icon}
                </motion.div>
                <span
                  className="text-[9px] mt-1 whitespace-nowrap"
                  style={{
                    color: reached ? accentColor : "rgba(165,142,201,0.4)",
                  }}
                >
                  {m.threshold}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Milestone cards */}
      <div className="mt-10 space-y-2">
        {MILESTONES.map((m, mi) => {
          const reached = level >= m.threshold;
          const isNext =
            !reached && (mi === 0 || level >= MILESTONES[mi - 1].threshold);

          return (
            <motion.div
              key={m.threshold}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: mi * 0.08 }}
              className="flex items-center gap-3 p-3 rounded-xl"
              style={{
                background: reached
                  ? `${accentColor}10`
                  : isNext
                    ? "rgba(108,158,255,0.06)"
                    : "rgba(26,12,56,0.4)",
                border: reached
                  ? `1px solid ${accentColor}35`
                  : isNext
                    ? "1px solid rgba(108,158,255,0.18)"
                    : "1px solid rgba(139,107,176,0.1)",
              }}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                style={{
                  background: reached
                    ? `${accentColor}20`
                    : "rgba(26,12,56,0.6)",
                  border: `1px solid ${reached ? accentColor + "40" : "rgba(139,107,176,0.2)"}`,
                  filter: reached ? "none" : "grayscale(0.6) opacity(0.5)",
                }}
              >
                {m.icon}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs font-bold"
                    style={{
                      color: reached
                        ? accentColor
                        : isNext
                          ? "#C9B6E6"
                          : "rgba(165,142,201,0.4)",
                    }}
                  >
                    {m.title}
                  </span>
                  {reached && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                      style={{
                        background: `${accentColor}20`,
                        color: accentColor,
                      }}
                    >
                      Unlocked!
                    </motion.span>
                  )}
                  {isNext && !reached && (
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full"
                      style={{
                        background: "rgba(108,158,255,0.12)",
                        color: "#6C9EFF",
                      }}
                    >
                      Next
                    </span>
                  )}
                </div>
                <p
                  className="text-[10px] mt-0.5"
                  style={{ color: "rgba(165,142,201,0.55)" }}
                >
                  {m.description}
                </p>
              </div>

              <div className="text-right flex-shrink-0">
                <span
                  className="text-[11px] font-bold"
                  style={{ color: `${accentColor}${reached ? "ff" : "44"}` }}
                >
                  {m.threshold}%
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Next milestone hint */}
      {level < 100 && (
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="mt-4 text-center text-[11px]"
          style={{ color: "rgba(165,142,201,0.5)" }}
        >
          {(() => {
            const next = MILESTONES.find((m) => level < m.threshold);
            if (!next) return null;
            return `${next.threshold - level}% more to unlock "${next.title}"`;
          })()}
        </motion.div>
      )}
    </div>
  );
}
