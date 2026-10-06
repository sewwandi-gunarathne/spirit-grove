"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Decoration } from "@/types/sanctuary";

interface BuildingSpotProps {
  index: number;
  decoration?: Decoration;
  onPlace: (decoration: Decoration) => void;
  isSelected: boolean;
  onSelect: () => void;
}

const QUICK_DECS: (Decoration & { description: string })[] = [
  {
    id: "bench",
    name: "Cozy Bench",
    description: "A place for spirits to rest",
    type: "bench",
    position: { x: 0, y: 0 },
    unlockedAt: 1,
    charm: 5,
  },
  {
    id: "flower-bed",
    name: "Flower Bed",
    description: "Blooms attract gentle spirits",
    type: "flower",
    position: { x: 0, y: 0 },
    unlockedAt: 1,
    charm: 3,
  },
  {
    id: "small-pond",
    name: "Peaceful Pond",
    description: "Water spirits love this",
    type: "pond",
    position: { x: 0, y: 0 },
    unlockedAt: 2,
    charm: 10,
  },
  {
    id: "music-pavilion",
    name: "Music Pavilion",
    description: "Play melodies here",
    type: "musicPavilion",
    position: { x: 0, y: 0 },
    unlockedAt: 3,
    charm: 15,
  },
  {
    id: "spirit-statue",
    name: "Spirit Statue",
    description: "A tribute to your friends",
    type: "statue",
    position: { x: 0, y: 0 },
    unlockedAt: 4,
    charm: 20,
  },
];

const META: Record<
  string,
  { icon: string; color: string; glow: string; bg: string }
> = {
  bench: {
    icon: "🪵",
    color: "#C4B5FD",
    glow: "rgba(196,181,253,0.4)",
    bg: "rgba(196,181,253,0.08)",
  },
  flower: {
    icon: "🌸",
    color: "#F472B6",
    glow: "rgba(244,114,182,0.4)",
    bg: "rgba(244,114,182,0.08)",
  },
  pond: {
    icon: "💧",
    color: "#6C9EFF",
    glow: "rgba(108,158,255,0.4)",
    bg: "rgba(108,158,255,0.08)",
  },
  musicPavilion: {
    icon: "🎵",
    color: "#FDE68A",
    glow: "rgba(253,230,138,0.4)",
    bg: "rgba(253,230,138,0.08)",
  },
  statue: {
    icon: "🗿",
    color: "#A78BFA",
    glow: "rgba(167,139,250,0.4)",
    bg: "rgba(167,139,250,0.08)",
  },
  tree: {
    icon: "🌲",
    color: "#4ADE80",
    glow: "rgba(74,222,128,0.4)",
    bg: "rgba(74,222,128,0.08)",
  },
};

export default function BuildingSpot({
  index,
  decoration,
  onPlace,
  isSelected,
  onSelect,
}: BuildingSpotProps) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const meta = decoration ? META[decoration.type] : null;

  return (
    <div className="relative w-full h-full">
      {/* ── Cell ── */}
      <motion.button
        onClick={onSelect}
        whileHover={{ scale: 1.06, y: -2 }}
        whileTap={{ scale: 0.93 }}
        className="w-full h-full rounded-2xl flex flex-col items-center justify-center relative overflow-hidden"
        style={{
          cursor: "pointer",
          ...(decoration && meta
            ? {
                background: meta.bg,
                border: `1.5px solid ${meta.color}50`,
                boxShadow: `0 0 20px ${meta.glow}, inset 0 1px 0 ${meta.color}18`,
              }
            : isSelected
              ? {
                  background: "rgba(108,158,255,0.13)",
                  border: "2px solid #6C9EFF",
                  boxShadow:
                    "0 0 22px rgba(108,158,255,0.4), inset 0 0 20px rgba(108,158,255,0.06)",
                }
              : {
                  background: "rgba(26,12,56,0.45)",
                  border: "1.5px dashed rgba(139,107,176,0.38)",
                }),
        }}
      >
        {/* Shimmer on filled cells */}
        {decoration && meta && (
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            animate={{ x: ["-100%", "100%"] }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "linear",
              repeatDelay: 2,
            }}
            style={{
              background: `linear-gradient(90deg, transparent, ${meta.color}15, transparent)`,
            }}
          />
        )}

        {/* Pulse ring on empty selected */}
        {isSelected && !decoration && (
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{
              border: "2px solid rgba(108,158,255,0.6)",
              boxShadow: "inset 0 0 20px rgba(108,158,255,0.1)",
            }}
          />
        )}

        {decoration && meta ? (
          <>
            <motion.span
              className="text-3xl mb-1"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              {meta.icon}
            </motion.span>
            <span
              className="text-[11px] font-bold leading-tight text-center px-1 truncate w-full text-center"
              style={{ color: meta.color }}
            >
              {decoration.name}
            </span>
            <span
              className="text-[9px] mt-0.5"
              style={{ color: "rgba(165,142,201,0.55)" }}
            >
              +{decoration.charm} ✨
            </span>
          </>
        ) : (
          <>
            <motion.span
              className="text-2xl mb-0.5"
              animate={
                isSelected
                  ? { scale: [1, 1.2, 1], rotate: [0, 15, -15, 0] }
                  : { opacity: [0.3, 0.6, 0.3] }
              }
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                color: isSelected ? "#6C9EFF" : "rgba(139,107,176,0.4)",
              }}
            >
              {isSelected ? "✦" : "＋"}
            </motion.span>
            <span
              className="text-[10px]"
              style={{
                color: isSelected
                  ? "rgba(108,158,255,0.7)"
                  : "rgba(108,158,255,0.3)",
              }}
            >
              {col + 1},{row + 1}
            </span>
          </>
        )}
      </motion.button>

      {/* ── Decoration picker popup ── */}
      <AnimatePresence>
        {isSelected && !decoration && (
          <motion.div
            initial={{ opacity: 0, x: -12, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -12, scale: 0.9 }}
            transition={{ type: "spring", damping: 18, stiffness: 260 }}
            className="absolute z-50 w-56 rounded-2xl overflow-hidden shadow-2xl"
            style={{
              left: "calc(100% + 12px)",
              top: 0,
              background:
                "linear-gradient(160deg, rgba(18,8,40,0.99) 0%, rgba(10,5,25,0.99) 100%)",
              border: "1.5px solid rgba(108,158,255,0.3)",
              backdropFilter: "blur(20px)",
              boxShadow:
                "0 0 40px rgba(108,158,255,0.15), 0 20px 40px rgba(0,0,0,0.6)",
            }}
          >
            {/* Top bar */}
            <div
              className="h-1"
              style={{
                background: "linear-gradient(90deg, #6C9EFF, #A78BFA, #F472B6)",
              }}
            />

            <div className="p-3">
              <p
                className="text-xs font-bold mb-2 pb-2"
                style={{
                  color: "#6C9EFF",
                  borderBottom: "1px solid rgba(108,158,255,0.15)",
                }}
              >
                ✦ Place a Decoration
              </p>

              <div className="space-y-1">
                {QUICK_DECS.map((dec, di) => {
                  const dm = META[dec.type];
                  return (
                    <motion.button
                      key={dec.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: di * 0.05 }}
                      whileHover={{ x: 4, background: `${dm.color}12` }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlace({ ...dec, position: { x: col, y: row } });
                      }}
                      className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-xl text-left transition-colors"
                      style={{ color: "#C9B6E6" }}
                    >
                      <span className="text-xl flex-shrink-0">{dm.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold truncate">
                          {dec.name}
                        </div>
                        <div
                          className="text-[10px]"
                          style={{ color: "rgba(165,142,201,0.55)" }}
                        >
                          {dec.description}
                        </div>
                      </div>
                      <span
                        className="text-[10px] font-bold flex-shrink-0"
                        style={{ color: dm.color }}
                      >
                        +{dec.charm}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
