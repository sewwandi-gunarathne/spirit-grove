"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Decoration } from "@/types/sanctuary";
interface DecorationShopProps {
  unlockedDecorations: Decoration[];
  currentCharm: number;
  onPurchase: (decoration: Decoration, cost: number) => void;
  onClose: () => void;
}

type Category = "all" | "nature" | "structure" | "music";

const SHOP_ITEMS: (Decoration & {
  cost: number;
  description: string;
  category: Category;
  rarity: "common" | "rare" | "epic";
})[] = [
  {
    id: "bench",
    name: "Cozy Bench",
    type: "bench",
    cost: 25,
    description: "A warm resting spot for wandering spirits.",
    charm: 5,
    category: "structure",
    rarity: "common",
    position: { x: 0, y: 0 },
    unlockedAt: 1,
  },
  {
    id: "wind-chimes",
    name: "Wind Chimes",
    type: "musicPavilion",
    cost: 30,
    description: "Gentle music drifts on the evening breeze.",
    charm: 6,
    category: "music",
    rarity: "common",
    position: { x: 0, y: 0 },
    unlockedAt: 1,
  },
  {
    id: "flower-bed",
    name: "Flower Bed",
    type: "flower",
    cost: 20,
    description: "Colorful blooms that attract gentle spirits.",
    charm: 3,
    category: "nature",
    rarity: "common",
    position: { x: 0, y: 0 },
    unlockedAt: 1,
  },
  {
    id: "fire-pit",
    name: "Cozy Fire Pit",
    type: "bench",
    cost: 40,
    description: "Warm gatherings on cool nights.",
    charm: 8,
    category: "structure",
    rarity: "common",
    position: { x: 0, y: 0 },
    unlockedAt: 1,
  },
  {
    id: "cherry-tree",
    name: "Cherry Tree",
    type: "tree",
    cost: 60,
    description: "Blooms with delicate pink petals each season.",
    charm: 12,
    category: "nature",
    rarity: "rare",
    position: { x: 0, y: 0 },
    unlockedAt: 2,
  },
  {
    id: "small-pond",
    name: "Peaceful Pond",
    type: "pond",
    cost: 50,
    description: "Water spirits love to rest beside still water.",
    charm: 10,
    category: "nature",
    rarity: "rare",
    position: { x: 0, y: 0 },
    unlockedAt: 2,
  },
  {
    id: "music-pavilion",
    name: "Music Pavilion",
    type: "musicPavilion",
    cost: 80,
    description: "A stage where spirits gather to hear melodies.",
    charm: 15,
    category: "music",
    rarity: "rare",
    position: { x: 0, y: 0 },
    unlockedAt: 3,
  },
  {
    id: "spirit-statue",
    name: "Spirit Statue",
    type: "statue",
    cost: 100,
    description: "An eternal tribute that calls rare spirits.",
    charm: 20,
    category: "structure",
    rarity: "epic",
    position: { x: 0, y: 0 },
    unlockedAt: 4,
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

const RARITY_STYLES: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  common: {
    label: "Common",
    color: "rgba(165,142,201,0.8)",
    bg: "rgba(165,142,201,0.1)",
  },
  rare: { label: "Rare", color: "#6C9EFF", bg: "rgba(108,158,255,0.12)" },
  epic: { label: "Epic", color: "#A78BFA", bg: "rgba(167,139,250,0.15)" },
};

const CATEGORIES: { id: Category; label: string; icon: string }[] = [
  { id: "all", label: "All", icon: "✦" },
  { id: "nature", label: "Nature", icon: "🌿" },
  { id: "structure", label: "Structure", icon: "🏛️" },
  { id: "music", label: "Music", icon: "🎵" },
];

export default function DecorationShop({
  unlockedDecorations,
  currentCharm,
  onPurchase,
  onClose,
}: DecorationShopProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [category, setCategory] = useState<Category>("all");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justBought, setJustBought] = useState<string | null>(null);

  const filtered = SHOP_ITEMS.filter(
    (i) => category === "all" || i.category === category,
  );
  const selectedItem = SHOP_ITEMS.find((i) => i.id === selected);

  const handleBuy = () => {
    if (!selectedItem) return;
    if (currentCharm < selectedItem.cost) {
      setErrorMsg(`Need ${selectedItem.cost} ✨ — you have ${currentCharm} ✨`);
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }
    onPurchase(selectedItem, selectedItem.cost);
    setJustBought(selectedItem.id);
    setTimeout(() => setJustBought(null), 2000);
    setSelected(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.88, y: 30 }}
      transition={{ type: "spring", damping: 18 }}
      className="rounded-3xl overflow-hidden max-w-2xl w-full flex flex-col shadow-2xl"
      style={{
        maxHeight: "88vh",
        background:
          "linear-gradient(160deg,rgba(12,6,28,0.99) 0%,rgba(6,3,16,0.99) 100%)",
        border: "1.5px solid rgba(108,158,255,0.25)",
        backdropFilter: "blur(24px)",
        boxShadow: "0 0 60px rgba(108,158,255,0.1),0 40px 80px rgba(0,0,0,0.7)",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Rainbow top bar */}
      <div
        className="h-1.5 flex-shrink-0"
        style={{
          background:
            "linear-gradient(90deg,#6C9EFF,#A78BFA,#F472B6,#FDE68A,#4ADE80,#6C9EFF)",
        }}
      />

      {/* Header */}
      <div
        className="flex items-center justify-between px-6 pt-5 pb-4 flex-shrink-0"
        style={{ borderBottom: "1px solid rgba(108,158,255,0.1)" }}
      >
        <div>
          <h2 className="text-xl font-bold" style={{ color: "#C9B6E6" }}>
            🏪 Decoration Shop
          </h2>
          <p
            className="text-xs mt-0.5"
            style={{ color: "rgba(165,142,201,0.55)" }}
          >
            Beautify your sanctuary to attract more spirits
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
            style={{
              background: "rgba(253,230,138,0.1)",
              border: "1px solid rgba(253,230,138,0.28)",
            }}
          >
            <motion.span
              animate={{ scale: [1, 1.2, 1], rotate: [0, 12, 0] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            >
              ✨
            </motion.span>
            <span className="text-sm font-bold" style={{ color: "#FDE68A" }}>
              {currentCharm}
            </span>
            <span
              className="text-xs"
              style={{ color: "rgba(253,230,138,0.5)" }}
            >
              charm
            </span>
          </div>
          <motion.button
            whileHover={{ scale: 1.15, rotate: 90 }}
            whileTap={{ scale: 0.85 }}
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm"
            style={{
              background: "rgba(108,158,255,0.1)",
              color: "#6C9EFF",
              border: "1px solid rgba(108,158,255,0.25)",
            }}
          >
            ✕
          </motion.button>
        </div>
      </div>

      {/* Category tabs */}
      <div
        className="flex gap-2 px-6 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid rgba(108,158,255,0.08)" }}
      >
        {CATEGORIES.map((cat) => (
          <motion.button
            key={cat.id}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setCategory(cat.id);
              setSelected(null);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold"
            style={{
              background:
                category === cat.id
                  ? "rgba(108,158,255,0.18)"
                  : "rgba(26,12,56,0.5)",
              border: `1px solid ${category === cat.id ? "rgba(108,158,255,0.4)" : "rgba(139,107,176,0.2)"}`,
              color: category === cat.id ? "#6C9EFF" : "rgba(165,142,201,0.6)",
            }}
          >
            <span>{cat.icon}</span>
            {cat.label}
          </motion.button>
        ))}
      </div>

      {/* Item grid */}
      <div className="overflow-y-auto flex-1 px-6 py-4">
        <div className="grid grid-cols-2 gap-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((item, i) => {
              const m = META[item.type];
              const canAfford = currentCharm >= item.cost;
              const isOn = selected === item.id;
              const rarity = RARITY_STYLES[item.rarity];
              const wasBought = justBought === item.id;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ delay: i * 0.04 }}
                  whileHover={canAfford ? { scale: 1.03, y: -2 } : {}}
                  onClick={() =>
                    canAfford && setSelected(isOn ? null : item.id)
                  }
                  className="relative overflow-hidden rounded-2xl p-4 transition-all"
                  style={{
                    cursor: canAfford ? "pointer" : "not-allowed",
                    background: isOn ? m.bg : "rgba(18,8,40,0.6)",
                    border: isOn
                      ? `2px solid ${m.color}60`
                      : canAfford
                        ? `1px solid ${m.color}20`
                        : "1px solid rgba(139,107,176,0.1)",
                    boxShadow: isOn ? `0 0 22px ${m.glow}` : "none",
                    opacity: canAfford ? 1 : 0.45,
                  }}
                >
                  {/* Shimmer when selected */}
                  {isOn && (
                    <motion.div
                      className="absolute inset-0 pointer-events-none"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      style={{
                        background: `linear-gradient(90deg,transparent,${m.color}18,transparent)`,
                      }}
                    />
                  )}

                  {/* Just-bought flash */}
                  {wasBought && (
                    <motion.div
                      initial={{ opacity: 0.8 }}
                      animate={{ opacity: 0 }}
                      transition={{ duration: 1 }}
                      className="absolute inset-0 rounded-2xl pointer-events-none"
                      style={{ background: "rgba(74,222,128,0.25)" }}
                    />
                  )}

                  {/* Top row: icon + rarity + checkmark */}
                  <div className="flex items-start justify-between mb-2">
                    <motion.span
                      animate={
                        isOn ? { y: [0, -3, 0], scale: [1, 1.1, 1] } : {}
                      }
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-3xl"
                    >
                      {m.icon}
                    </motion.span>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold"
                        style={{ background: rarity.bg, color: rarity.color }}
                      >
                        {rarity.label}
                      </span>
                      {isOn && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold"
                          style={{ background: m.color, color: "#0D0820" }}
                        >
                          ✓
                        </motion.div>
                      )}
                    </div>
                  </div>

                  {/* Name + description */}
                  <h3
                    className="text-sm font-bold mb-1"
                    style={{ color: isOn ? m.color : "#C9B6E6" }}
                  >
                    {item.name}
                  </h3>
                  <p
                    className="text-[10px] leading-relaxed mb-2.5"
                    style={{ color: "rgba(165,142,201,0.55)" }}
                  >
                    {item.description}
                  </p>

                  {/* Cost + charm row */}
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[11px] font-bold"
                      style={{ color: m.color }}
                    >
                      +{item.charm} ✨
                    </span>
                    <span
                      className="text-[11px] font-bold"
                      style={{ color: canAfford ? "#4ADE80" : "#F87171" }}
                    >
                      {item.cost} charm
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div
            className="text-center py-10"
            style={{ color: "rgba(165,142,201,0.4)" }}
          >
            <div className="text-4xl mb-2">🔍</div>
            <p className="text-sm">No items in this category yet</p>
          </div>
        )}
      </div>

      {/* Error message */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mx-6 mb-3 p-3 rounded-xl text-center text-sm flex-shrink-0"
            style={{
              background: "rgba(248,113,113,0.1)",
              border: "1px solid rgba(248,113,113,0.3)",
              color: "#FCA5A5",
            }}
          >
            {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Purchase footer */}
      <AnimatePresence>
        {selected && selectedItem && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="flex-shrink-0 px-6 pb-5 pt-3"
            style={{ borderTop: "1px solid rgba(108,158,255,0.1)" }}
          >
            {/* Preview row */}
            <div
              className="flex items-center gap-3 mb-3 p-3 rounded-xl"
              style={{
                background: `${META[selectedItem.type].color}0a`,
                border: `1px solid ${META[selectedItem.type].color}20`,
              }}
            >
              <span className="text-2xl">{META[selectedItem.type].icon}</span>
              <div className="flex-1">
                <div
                  className="text-sm font-bold"
                  style={{ color: META[selectedItem.type].color }}
                >
                  {selectedItem.name}
                </div>
                <div
                  className="text-[10px]"
                  style={{ color: "rgba(165,142,201,0.55)" }}
                >
                  +{selectedItem.charm} charm · {selectedItem.cost} charm cost
                </div>
              </div>
              <div
                className="text-right text-xs"
                style={{ color: "rgba(165,142,201,0.6)" }}
              >
                After:{" "}
                <span style={{ color: "#FDE68A", fontWeight: 700 }}>
                  {currentCharm - selectedItem.cost}
                </span>{" "}
                ✨
              </div>
            </div>

            <div className="flex gap-3">
              <motion.button
                whileHover={{
                  scale: 1.03,
                  boxShadow: "0 0 28px rgba(74,222,128,0.5)",
                }}
                whileTap={{ scale: 0.97 }}
                onClick={handleBuy}
                className="flex-1 py-3.5 rounded-2xl font-bold text-sm relative overflow-hidden"
                style={{
                  background: "linear-gradient(135deg,#4ADE80,#059669)",
                  color: "#0D0820",
                  boxShadow: "0 0 16px rgba(74,222,128,0.3)",
                }}
              >
                <motion.div
                  className="absolute inset-0 pointer-events-none"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  style={{
                    background:
                      "linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)",
                  }}
                />
                ✓ Purchase — {selectedItem.cost} charm
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSelected(null)}
                className="px-5 py-3.5 rounded-2xl font-semibold text-sm"
                style={{
                  background: "rgba(76,42,122,0.5)",
                  color: "#C9B6E6",
                  border: "1px solid rgba(139,107,176,0.3)",
                }}
              >
                Cancel
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
