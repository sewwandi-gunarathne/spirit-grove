"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameState } from "@/hooks/useGameState";
import { useSanctuary } from "@/hooks/useSanctuary";
import SanctuaryCanvas from "@/components/sanctuary/SanctuaryCanvas";
import BuildingSpot from "@/components/sanctuary/BuildingSpot";
import SpiritVisitor from "@/components/sanctuary/SpiritVisitor";
import DecorationShop from "@/components/sanctuary/DecorationShop";
import { Decoration } from "@/types/sanctuary";

const COLS = 4,
  ROWS = 3;
const CELL = 106,
  GAP = 12,
  PAD = 12;

export default function SanctuaryPage() {
  const {
    gameState,
    isLoading,
    addSanctuaryDecoration,
    purchaseDecoration,
    upgradeSanctuary,
  } = useGameState();
  const { unlockedDecorations, canUpgrade, nextLevelCost } =
    useSanctuary(gameState);

  const [showShop, setShowShop] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [gridScale, setGridScale] = useState(1);

  const sanctuary = gameState.sanctuary;
  const helped = gameState.spirits.filter((s) => s.isHelped);
  const filled = sanctuary.decorations.length;
  const totalCells = COLS * ROWS;

  const gridW = COLS * CELL + (COLS - 1) * GAP + PAD * 2;

  useEffect(() => {
    const update = () => {
      setGridScale(Math.min(1, (window.innerWidth - 24) / gridW));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [gridW]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-sm" style={{ color: "#C9B6E6" }}>
          Loading sanctuary…
        </div>
      </div>
    );
  }

  return (
    <div className="sg-game-scene relative overflow-hidden">
      <SanctuaryCanvas level={sanctuary.level}>
        {/* ── FARM GRID ── */}
        <div
          style={{
            position: "absolute",
            top: 100,
            left: "50%",
            width: gridW,
            transform: `translateX(-50%) scale(${gridScale})`,
            transformOrigin: "top center",
          }}
        >
          {/* Grid label row */}
          <div className="flex items-center justify-between mb-2 px-1">
            <span
              className="text-xs font-semibold"
              style={{ color: "rgba(108,158,255,0.55)" }}
            >
              🌿 Sanctuary Garden
            </span>
            <div className="flex items-center gap-2">
              <div
                className="h-1.5 w-24 rounded-full overflow-hidden"
                style={{ background: "rgba(76,42,122,0.35)" }}
              >
                <motion.div
                  animate={{ width: `${(filled / totalCells) * 100}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full rounded-full"
                  style={{
                    background: "linear-gradient(90deg, #8B6BB0, #6C9EFF)",
                  }}
                />
              </div>
              <span
                className="text-[10px]"
                style={{ color: "rgba(165,142,201,0.5)" }}
              >
                {filled}/{totalCells}
              </span>
            </div>
          </div>

          {/* Grid backdrop */}
          <motion.div
            animate={{
              boxShadow: [
                "0 0 24px rgba(108,158,255,0.06)",
                "0 0 40px rgba(108,158,255,0.14)",
                "0 0 24px rgba(108,158,255,0.06)",
              ],
            }}
            transition={{ duration: 4, repeat: Infinity }}
            style={{
              background: "rgba(6,3,18,0.6)",
              border: "1px solid rgba(108,158,255,0.14)",
              borderRadius: "1.5rem",
              backdropFilter: "blur(10px)",
              padding: PAD,
              display: "grid",
              gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`,
              gridTemplateRows: `repeat(${ROWS}, ${CELL}px)`,
              gap: GAP,
            }}
          >
            {Array.from({ length: totalCells }).map((_, i) => {
              const col = i % COLS;
              const row = Math.floor(i / COLS);
              const dec = sanctuary.decorations.find(
                (d) => d.position.x === col && d.position.y === row,
              );
              return (
                <BuildingSpot
                  key={i}
                  index={i}
                  decoration={dec}
                  onPlace={(d) => {
                    addSanctuaryDecoration({
                      ...d,
                      position: { x: col, y: row },
                    });
                    setSelected(null);
                  }}
                  isSelected={selected === i}
                  onSelect={() => setSelected(selected === i ? null : i)}
                />
              );
            })}
          </motion.div>
        </div>

        {/* Spirit visitors */}
        {sanctuary.spiritVisitors.slice(0, 6).map((id, i) => {
          const spirit = gameState.spirits.find((s) => s.id === id);
          if (!spirit) return null;
          return (
            <SpiritVisitor
              key={id}
              spirit={spirit}
              position={{ x: (i % 3) * 2 + 1, y: Math.floor(i / 3) + 4 }}
            />
          );
        })}
      </SanctuaryCanvas>

      {/* ── TOP HUD ── */}
      <motion.div
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 180 }}
        className="fixed top-20 left-0 right-0 z-20 flex items-center justify-center gap-1.5 sm:gap-2.5 px-2 sm:px-4 py-2.5 flex-wrap"
      >
        {/* Level */}
        <div
          className="flex items-center gap-2 px-3.5 py-2 rounded-2xl"
          style={{
            background: "rgba(6,3,18,0.85)",
            border: "1px solid rgba(139,107,176,0.28)",
            backdropFilter: "blur(14px)",
            boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
          }}
        >
          <span className="text-base">🏡</span>
          <div>
            <div
              className="text-[10px]"
              style={{ color: "rgba(165,142,201,0.55)" }}
            >
              Sanctuary
            </div>
            <div
              className="text-sm font-bold leading-none"
              style={{ color: "#C9B6E6" }}
            >
              Level {sanctuary.level}
            </div>
          </div>
        </div>

        {/* Charm */}
        <div
          className="flex items-center gap-2 px-3.5 py-2 rounded-2xl"
          style={{
            background: "rgba(6,3,18,0.85)",
            border: "1px solid rgba(253,230,138,0.28)",
            backdropFilter: "blur(14px)",
            boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
          }}
        >
          <motion.span
            animate={{ scale: [1, 1.2, 1], rotate: [0, 12, 0] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="text-base"
          >
            ✨
          </motion.span>
          <div>
            <div
              className="text-[10px]"
              style={{ color: "rgba(253,230,138,0.55)" }}
            >
              Charm
            </div>
            <div
              className="text-sm font-bold leading-none"
              style={{ color: "#FDE68A" }}
            >
              {sanctuary.charm}
            </div>
          </div>
        </div>

        {/* Shop button */}
        <motion.button
          whileHover={{
            scale: 1.06,
            boxShadow: "0 0 32px rgba(108,158,255,0.55)",
          }}
          whileTap={{ scale: 0.93 }}
          onClick={() => setShowShop(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #4C2A7A, #6C9EFF)",
            color: "#fff",
            boxShadow: "0 0 18px rgba(108,158,255,0.32)",
          }}
        >
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ x: ["-100%", "100%"] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)",
            }}
          />
          <motion.span
            animate={{ rotate: [0, -12, 12, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            🛒
          </motion.span>
          Decoration Shop
        </motion.button>
      </motion.div>

      {/* ── UPGRADE BUTTON ── */}
      <AnimatePresence>
        {canUpgrade && (
          <motion.button
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85 }}
            whileHover={{
              scale: 1.06,
              boxShadow: "0 0 44px rgba(253,230,138,0.65)",
            }}
            whileTap={{ scale: 0.94 }}
            onClick={() => upgradeSanctuary()}
            className="fixed bottom-20 left-1/2 z-20 flex items-center gap-2.5 px-8 py-3.5 rounded-2xl font-bold relative overflow-hidden"
            style={{
              transform: "translateX(-50%)",
              background: "linear-gradient(135deg, #FDE68A, #F59E0B)",
              color: "#1a0800",
              boxShadow: "0 0 30px rgba(253,230,138,0.45)",
              fontSize: "0.95rem",
            }}
          >
            <motion.div
              className="absolute inset-0 pointer-events-none"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)",
              }}
            />
            <motion.span
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              ⬆️
            </motion.span>
            Upgrade Sanctuary
            <span className="text-sm font-normal opacity-70">
              ({nextLevelCost} ✨)
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── BOTTOM HUD ── */}
      <motion.div
        initial={{ y: 80 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.3, type: "spring", damping: 20 }}
        className="fixed bottom-0 left-0 right-0 z-20"
        style={{
          background: "rgba(4,2,12,0.93)",
          backdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(108,158,255,0.1)",
        }}
      >
        <div
          className="h-0.5"
          style={{
            background:
              "linear-gradient(90deg, #6C9EFF22, #A78BFA44, #6C9EFF22)",
          }}
        />
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Spirit stack */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center">
              {helped.slice(0, 3).map((s, i) => (
                <motion.div
                  key={s.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.08, type: "spring" }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-base"
                  style={{
                    marginLeft: i > 0 ? -8 : 0,
                    zIndex: 3 - i,
                    background: "rgba(26,12,56,0.8)",
                    border: "2px solid rgba(108,158,255,0.25)",
                    boxShadow: "0 0 8px rgba(108,158,255,0.2)",
                  }}
                >
                  👻
                </motion.div>
              ))}
            </div>
            <div>
              <div
                className="text-xs font-semibold"
                style={{ color: "#C9B6E6" }}
              >
                {helped.length === 0
                  ? "No spirits yet"
                  : `${helped.length} spirit${helped.length !== 1 ? "s" : ""} at peace`}
              </div>
              <motion.div
                animate={{ opacity: [0.4, 0.9, 0.4] }}
                transition={{ duration: 3.5, repeat: Infinity }}
                className="text-[10px]"
                style={{ color: "rgba(165,142,201,0.5)" }}
              >
                Click empty plots to place decorations
              </motion.div>
            </div>
          </div>

          {/* Charm rate badge */}
          <div
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
            style={{
              background: "rgba(253,230,138,0.07)",
              border: "1px solid rgba(253,230,138,0.15)",
            }}
          >
            <span className="text-sm">✨</span>
            <div>
              <div
                className="text-[10px]"
                style={{ color: "rgba(253,230,138,0.5)" }}
              >
                Total charm
              </div>
              <div className="text-xs font-bold" style={{ color: "#FDE68A" }}>
                {sanctuary.charm}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── SHOP MODAL ── */}
      <AnimatePresence>
        {showShop && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: "rgba(3,1,12,0.93)",
              backdropFilter: "blur(8px)",
            }}
            onClick={() => setShowShop(false)}
          >
            <DecorationShop
              unlockedDecorations={unlockedDecorations}
              currentCharm={sanctuary.charm}
              onPurchase={(dec, cost) => {
                purchaseDecoration(dec, cost);
                setShowShop(false);
              }}
              onClose={() => setShowShop(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
