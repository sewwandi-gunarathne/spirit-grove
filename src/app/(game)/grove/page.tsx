"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameState } from "@/hooks/useGameState";
import { useAmbientSound } from "@/hooks/useAmbientSound";
import GroveCanvas from "@/components/grove/GroveCanvas";
import SpiritSpot from "@/components/grove/SpiritSpot";
import PianoInterface from "@/components/music/PianoInterface";
import MelodyMemoryGame from "@/components/music/MelodyMemoryGame";
import RelationshipMilestones from "@/components/spirit/RelationshipMilestones";
import DayNightCycle from "@/components/grove/DayNightCycle";
import WeatherEffect from "@/components/grove/WeatherEffect";
import TutorialOverlay from "@/components/game/TutorialOverlay";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import StoryFragmentCard from "@/components/spirit/StoryFragment";
import MemoryScenePlayback from "@/components/spirit/MemoryScenePlayback";
import MelodyLearner from "@/components/music/MelodyLearner";
import { SPIRITS } from "@/constants/spirits";
import { SPIRIT_MELODIES } from "@/constants/melodies";
import { TimeOfDay, Weather } from "@/types";

/** Percent coordinates — works on phone and desktop */
const POSITIONS: Record<string, { x: number; y: number }> = {
  "lighthouse-keeper": { x: 20, y: 55 },
  "forest-child": { x: 50, y: 34 },
  "old-sailor": { x: 78, y: 64 },
};

const SPIRIT_COLORS: Record<string, string> = {
  "lighthouse-keeper": "#38BDF8",
  "forest-child": "#4ADE80",
  "old-sailor": "#FBBF24",
};

const WEATHER_OPTIONS: { id: Weather; icon: string; label: string }[] = [
  { id: "clear", icon: "☀️", label: "Clear" },
  { id: "rain", icon: "🌧️", label: "Rain" },
  { id: "fog", icon: "🌫️", label: "Fog" },
  { id: "storm", icon: "⛈️", label: "Storm" },
  { id: "fullMoon", icon: "🌕", label: "Moon" },
];

const TIME_OPTIONS: { id: TimeOfDay; icon: string; label: string }[] = [
  { id: "dawn", icon: "🌅", label: "Dawn" },
  { id: "day", icon: "☀️", label: "Day" },
  { id: "dusk", icon: "🌆", label: "Dusk" },
  { id: "night", icon: "🌙", label: "Night" },
];

export default function GrovePage() {
  const {
    gameState,
    isLoading,
    updateSpirit,
    helpSpirit,
    completeMemoryScene,
    unlockMelody,
    setWeather,
    setTimeOfDay,
    dismissTutorial,
    saveNow,
  } = useGameState();

  const [ambientOn, setAmbientOn] = useState(true);
  useAmbientSound(
    gameState.world.timeOfDay,
    gameState.world.weather,
    ambientOn,
  );

  const [showPiano, setShowPiano] = useState(false);
  const [melodyGameSpirit, setMelodyGameSpirit] = useState<string | null>(null);
  const [storySpirit, setStorySpirit] = useState<string | null>(null);
  const [memorySpirit, setMemorySpirit] = useState<string | null>(null);
  const [learnMelodyId, setLearnMelodyId] = useState<string | null>(null);
  const [showMilestones, setShowMilestones] = useState(false);
  const [milestoneSpirit, setMilestoneSpirit] = useState<string | null>(null);
  const [showWorldControls, setShowWorldControls] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "p" && !(e.target instanceof HTMLInputElement)) {
        setShowPiano((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const helped = gameState.spirits.filter((s) => s.isHelped).length;
  const total = gameState.spirits.length;
  const weatherMeta =
    WEATHER_OPTIONS.find((w) => w.id === gameState.world.weather) ??
    WEATHER_OPTIONS[0];

  const currentStorySpirit = storySpirit
    ? gameState.spirits.find((s) => s.id === storySpirit)
    : null;
  const currentMilestoneSpirit = milestoneSpirit
    ? gameState.spirits.find((s) => s.id === milestoneSpirit)
    : null;
  const melodySpirit = melodyGameSpirit
    ? SPIRITS.find((s) => s.id === melodyGameSpirit)
    : null;
  const memorySpiritData = memorySpirit
    ? gameState.spirits.find((s) => s.id === memorySpirit)
    : null;
  const learnMelody = learnMelodyId ? SPIRIT_MELODIES[learnMelodyId] : null;

  const allFragmentsUnlocked = (spiritId: string) => {
    const s = gameState.spirits.find((x) => x.id === spiritId);
    return !!s && s.storyFragments.every((f) => f.isUnlocked);
  };

  const canPlayMemory = (spiritId: string) => {
    const s = gameState.spirits.find((x) => x.id === spiritId);
    if (!s?.memoryScene) return false;
    if (!allFragmentsUnlocked(spiritId)) return false;
    return !(gameState.playedMemoryScenes ?? []).includes(s.memoryScene.id);
  };

  const handleReveal = (id: string) => {
    const s = gameState.spirits.find((x) => x.id === id);
    if (s && !s.isCollected) updateSpirit(id, { isCollected: true });
  };

  const handleSummon = (id: string) => {
    setMelodyGameSpirit(id);
  };

  const handleMelodySuccess = (spiritId: string) => {
    setMelodyGameSpirit(null);
    helpSpirit(spiritId);
    const melody = SPIRIT_MELODIES[spiritId];
    if (melody) unlockMelody(melody);
    setStorySpirit(spiritId);
    saveNow();
  };

  const closeStory = () => {
    const id = storySpirit;
    setStorySpirit(null);
    if (id && canPlayMemory(id)) {
      setMemorySpirit(id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="sg-game-scene relative overflow-hidden">
      <DayNightCycle timeOfDay={gameState.world.timeOfDay} />
      <WeatherEffect weather={gameState.world.weather} />

      <AnimatePresence>
        {!gameState.hasSeenTutorial && (
          <TutorialOverlay onDismiss={dismissTutorial} />
        )}
      </AnimatePresence>

      <GroveCanvas
        timeOfDay={gameState.world.timeOfDay}
        weather={gameState.world.weather}
        spirits={gameState.spirits}
      >
        {SPIRITS.map((spirit) => {
          const gs = gameState.spirits.find((s) => s.id === spirit.id)!;
          const pos = POSITIONS[spirit.id];
          return (
            <SpiritSpot
              key={spirit.id}
              spirit={gs}
              position={pos}
              isRevealed={gs.isCollected}
              timeOfDay={gameState.world.timeOfDay}
              weather={gameState.world.weather}
              onReveal={() => handleReveal(spirit.id)}
              onSummon={() => handleSummon(spirit.id)}
              onViewStory={() => setStorySpirit(spirit.id)}
            />
          );
        })}
      </GroveCanvas>

      {/* ── TOP-RIGHT HUD ── */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 180 }}
        className="fixed top-20 right-2 sm:right-3 z-30 flex flex-col gap-2 w-[10.5rem] sm:w-48 max-h-[calc(100vh-11rem)] overflow-y-auto"
      >
        <div
          className="rounded-2xl p-3 flex items-center gap-3"
          style={{
            background: "rgba(8,4,22,0.8)",
            border: "1px solid rgba(108,158,255,0.18)",
            backdropFilter: "blur(14px)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
          }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
            style={{
              background: "rgba(108,158,255,0.12)",
              border: "1px solid rgba(108,158,255,0.25)",
            }}
          >
            👻
          </div>
          <div className="flex-1 min-w-0">
            <div
              className="text-[11px]"
              style={{ color: "rgba(165,142,201,0.6)" }}
            >
              Spirits
            </div>
            <div className="text-base font-bold" style={{ color: "#C9B6E6" }}>
              {helped}{" "}
              <span style={{ color: "rgba(165,142,201,0.4)" }}>/ {total}</span>
            </div>
            <div
              className="mt-1 h-1 w-full rounded-full overflow-hidden"
              style={{ background: "rgba(76,42,122,0.4)" }}
            >
              <motion.div
                animate={{ width: `${(helped / total) * 100}%` }}
                className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg,#8B6BB0,#6C9EFF)" }}
              />
            </div>
          </div>
        </div>

        {/* Weather / time controls */}
        <button
          type="button"
          onClick={() => setShowWorldControls((v) => !v)}
          className="rounded-2xl p-3 flex items-center gap-3 text-left w-full"
          style={{
            background: "rgba(8,4,22,0.8)",
            border: "1px solid rgba(139,107,176,0.18)",
            backdropFilter: "blur(14px)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
          }}
        >
          <motion.span
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="text-2xl flex-shrink-0"
          >
            {weatherMeta.icon}
          </motion.span>
          <div className="min-w-0">
            <div
              className="text-[11px]"
              style={{ color: "rgba(165,142,201,0.6)" }}
            >
              World
            </div>
            <div className="text-sm font-semibold" style={{ color: "#C9B6E6" }}>
              {weatherMeta.label}
            </div>
            <div
              className="text-[10px] capitalize"
              style={{ color: "rgba(165,142,201,0.5)" }}
            >
              {gameState.world.timeOfDay} · tap to change
            </div>
          </div>
        </button>

        <AnimatePresence>
          {showWorldControls && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl p-2.5 overflow-hidden"
              style={{
                background: "rgba(8,4,22,0.92)",
                border: "1px solid rgba(108,158,255,0.2)",
              }}
            >
              <div
                className="text-[10px] mb-1.5 px-1"
                style={{ color: "rgba(165,142,201,0.55)" }}
              >
                Time of day
              </div>
              <div className="grid grid-cols-4 gap-1 mb-2">
                {TIME_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTimeOfDay(t.id)}
                    title={t.label}
                    className="rounded-lg py-1.5 text-sm"
                    style={{
                      background:
                        gameState.world.timeOfDay === t.id
                          ? "rgba(108,158,255,0.25)"
                          : "rgba(26,12,56,0.5)",
                      border:
                        gameState.world.timeOfDay === t.id
                          ? "1px solid rgba(108,158,255,0.5)"
                          : "1px solid transparent",
                    }}
                  >
                    {t.icon}
                  </button>
                ))}
              </div>
              <div
                className="text-[10px] mb-1.5 px-1"
                style={{ color: "rgba(165,142,201,0.55)" }}
              >
                Weather
              </div>
              <div className="grid grid-cols-5 gap-1">
                {WEATHER_OPTIONS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWeather(w.id)}
                    title={w.label}
                    className="rounded-lg py-1.5 text-sm"
                    style={{
                      background:
                        gameState.world.weather === w.id
                          ? "rgba(108,158,255,0.25)"
                          : "rgba(26,12,56,0.5)",
                      border:
                        gameState.world.weather === w.id
                          ? "1px solid rgba(108,158,255,0.5)"
                          : "1px solid transparent",
                    }}
                  >
                    {w.icon}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setAmbientOn(!ambientOn)}
          className="rounded-2xl p-2.5 flex items-center gap-2 text-xs font-semibold"
          style={{
            background: ambientOn
              ? "rgba(108,158,255,0.12)"
              : "rgba(26,12,56,0.5)",
            border: `1px solid ${ambientOn ? "rgba(108,158,255,0.3)" : "rgba(139,107,176,0.18)"}`,
          }}
        >
          <span>{ambientOn ? "🔊" : "🔇"}</span>
          <span
            style={{ color: ambientOn ? "#6C9EFF" : "rgba(165,142,201,0.5)" }}
          >
            {ambientOn ? "Music On" : "Music Off"}
          </span>
        </motion.button>

        {helped > 0 && (
          <div className="flex flex-col gap-1">
            {gameState.spirits
              .filter((s) => s.isHelped)
              .map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setMilestoneSpirit(s.id);
                    setShowMilestones(true);
                  }}
                  className="rounded-xl p-2 flex items-center gap-2 text-xs"
                  style={{
                    background: "rgba(26,12,56,0.6)",
                    border: `1px solid ${SPIRIT_COLORS[s.id] ?? "#8B6BB0"}28`,
                  }}
                >
                  <span>👻</span>
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-semibold truncate"
                      style={{ color: SPIRIT_COLORS[s.id] ?? "#C9B6E6" }}
                    >
                      {s.name}
                    </div>
                    <div style={{ color: "rgba(165,142,201,0.5)" }}>
                      {s.relationshipLevel}% bond
                    </div>
                  </div>
                  <span style={{ color: "rgba(108,158,255,0.5)" }}>›</span>
                </motion.button>
              ))}
          </div>
        )}
      </motion.div>

      {/* ── BOTTOM HUD ── */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.3, type: "spring", damping: 20 }}
        className="fixed bottom-0 left-0 right-0 z-20"
        style={{
          background: "rgba(5,2,15,0.92)",
          backdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(108,158,255,0.12)",
        }}
      >
        <div
          className="h-0.5"
          style={{
            background: "linear-gradient(90deg,#6C9EFF22,#A78BFA55,#6C9EFF22)",
          }}
        />
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex">
              {[...Array(Math.min(helped, 3))].map((_, i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.08, type: "spring" }}
                  style={{ fontSize: "1.1rem", marginLeft: i > 0 ? -6 : 0 }}
                >
                  👻
                </motion.span>
              ))}
            </div>
            <span
              className="text-xs font-semibold truncate"
              style={{ color: "rgba(201,182,230,0.8)" }}
            >
              {helped === 0
                ? "Find spirits in the grove"
                : `${helped} spirit${helped !== 1 ? "s" : ""} at peace`}
            </span>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setShowPiano(!showPiano)}
            className="relative flex items-center gap-2.5 px-5 sm:px-6 py-3 rounded-2xl font-bold text-sm overflow-hidden"
            style={{
              background: showPiano
                ? "linear-gradient(135deg,#6C9EFF,#A78BFA)"
                : "linear-gradient(135deg,#4C2A7A,#6C9EFF)",
              color: "#fff",
              boxShadow: showPiano
                ? "0 0 28px rgba(108,158,255,0.6)"
                : "0 0 18px rgba(108,158,255,0.35)",
              minWidth: 150,
              justifyContent: "center",
            }}
          >
            <span className="text-base">🎹</span>
            {showPiano ? "Close Piano" : "Spirit Piano"}
          </motion.button>

          <div
            className="hidden sm:flex items-center gap-1.5 text-[11px]"
            style={{ color: "rgba(165,142,201,0.45)" }}
          >
            <kbd
              className="px-1.5 py-0.5 rounded text-[10px]"
              style={{
                background: "rgba(76,42,122,0.5)",
                border: "1px solid rgba(108,158,255,0.2)",
                color: "#A78BFA",
              }}
            >
              P
            </kbd>
            <span>Piano</span>
          </div>
        </div>
      </motion.div>

      {/* ── PIANO PANEL ── */}
      <AnimatePresence>
        {showPiano && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 260 }}
            className="fixed bottom-[68px] left-3 right-3 z-30 rounded-3xl overflow-hidden max-w-xl mx-auto"
            style={{
              background:
                "linear-gradient(170deg,rgba(14,7,35,0.99) 0%,rgba(7,4,18,0.99) 100%)",
              border: "1.5px solid rgba(108,158,255,0.28)",
              backdropFilter: "blur(24px)",
              boxShadow:
                "0 -8px 40px rgba(108,158,255,0.12),0 0 80px rgba(0,0,0,0.6)",
            }}
          >
            <div
              className="h-1"
              style={{
                background:
                  "linear-gradient(90deg,#6C9EFF,#A78BFA,#F472B6,#FBBF24,#4ADE80,#6C9EFF)",
              }}
            />
            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3
                    className="font-bold text-base"
                    style={{ color: "#6C9EFF" }}
                  >
                    🎹 Spirit Piano
                  </h3>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: "rgba(165,142,201,0.55)" }}
                  >
                    Free play — click a spirit orb to start the melody challenge
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.15, rotate: 90 }}
                  whileTap={{ scale: 0.85 }}
                  onClick={() => setShowPiano(false)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold"
                  style={{
                    background: "rgba(108,158,255,0.12)",
                    color: "#6C9EFF",
                    border: "1px solid rgba(108,158,255,0.25)",
                  }}
                >
                  ✕
                </motion.button>
              </div>
              <PianoInterface showLabels />
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  {
                    id: "lighthouse-keeper",
                    name: "Elara",
                    notes: "G·E·C·D·E",
                    color: "#38BDF8",
                    emoji: "⚓",
                    hint: "dusk + fog/storm",
                  },
                  {
                    id: "forest-child",
                    name: "Lily",
                    notes: "C·A·G·E·C",
                    color: "#4ADE80",
                    emoji: "🌸",
                    hint: "dawn/day + clear",
                  },
                  {
                    id: "old-sailor",
                    name: "Marcus",
                    notes: "F·F·G·A·G·F·D",
                    color: "#FBBF24",
                    emoji: "🌊",
                    hint: "night/dawn + fog",
                  },
                ].map((s) => (
                  <motion.button
                    key={s.name}
                    type="button"
                    whileHover={{ y: -3 }}
                    onClick={() => setLearnMelodyId(s.id)}
                    className="rounded-xl p-2.5 text-center"
                    style={{
                      background: `${s.color}0e`,
                      border: `1px solid ${s.color}28`,
                    }}
                  >
                    <div className="text-lg mb-1">{s.emoji}</div>
                    <div
                      className="text-[11px] font-bold"
                      style={{ color: s.color }}
                    >
                      {s.name}
                    </div>
                    <div
                      className="text-[9px] font-mono mt-0.5"
                      style={{ color: "rgba(201,182,230,0.5)" }}
                    >
                      {s.notes}
                    </div>
                    <div
                      className="text-[9px] mt-1 px-1.5 py-0.5 rounded-full inline-block"
                      style={{ background: `${s.color}15`, color: s.color }}
                    >
                      Practice
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MELODY MEMORY GAME ── */}
      <AnimatePresence>
        {melodyGameSpirit && melodySpirit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: "rgba(3,1,12,0.93)",
              backdropFilter: "blur(8px)",
            }}
          >
            <MelodyMemoryGame
              spiritId={melodyGameSpirit}
              spiritName={
                gameState.spirits.find((s) => s.id === melodyGameSpirit)
                  ?.name ?? "Spirit"
              }
              melody={melodySpirit.melody}
              accentColor={SPIRIT_COLORS[melodyGameSpirit] ?? "#8B6BB0"}
              onSuccess={() => handleMelodySuccess(melodyGameSpirit)}
              onClose={() => setMelodyGameSpirit(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── STORY DIALOG ── */}
      <AnimatePresence>
        {storySpirit && currentStorySpirit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: "rgba(3,1,12,0.92)",
              backdropFilter: "blur(8px)",
            }}
            onClick={() => setStorySpirit(null)}
          >
            <motion.div
              initial={{ scale: 0.82, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", damping: 18 }}
              className="rounded-3xl overflow-hidden max-w-md w-full"
              style={{
                background:
                  "linear-gradient(160deg,rgba(18,8,40,0.99) 0%,rgba(8,4,20,0.99) 100%)",
                border: `1.5px solid ${SPIRIT_COLORS[currentStorySpirit.id] ?? "#8B6BB0"}35`,
                boxShadow: `0 0 60px ${SPIRIT_COLORS[currentStorySpirit.id] ?? "#8B6BB0"}20`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="h-1.5"
                style={{
                  background: `linear-gradient(90deg,transparent,${SPIRIT_COLORS[currentStorySpirit.id] ?? "#8B6BB0"},transparent)`,
                }}
              />
              <div className="p-6">
                <div className="text-center mb-5">
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-5xl mb-3"
                    style={{
                      background: `radial-gradient(circle,${SPIRIT_COLORS[currentStorySpirit.id] ?? "#8B6BB0"}25,rgba(18,8,40,0.8))`,
                      border: `2px solid ${SPIRIT_COLORS[currentStorySpirit.id] ?? "#8B6BB0"}45`,
                    }}
                  >
                    👻
                  </motion.div>
                  <h2
                    className="text-xl font-bold"
                    style={{
                      color: SPIRIT_COLORS[currentStorySpirit.id] ?? "#C9B6E6",
                    }}
                  >
                    {currentStorySpirit.name}
                  </h2>
                  <p
                    className="text-xs mt-1 capitalize"
                    style={{ color: "rgba(165,142,201,0.6)" }}
                  >
                    {currentStorySpirit.personality} ·{" "}
                    {currentStorySpirit.relationshipLevel}% bond
                  </p>
                </div>

                <div className="space-y-2 mb-5">
                  {currentStorySpirit.storyFragments.map((f, fi) => (
                    <StoryFragmentCard key={f.id} fragment={f} index={fi} />
                  ))}
                </div>

                <p
                  className="text-xs text-center mb-4"
                  style={{ color: "rgba(165,142,201,0.55)" }}
                >
                  Replay their melody to deepen the bond. They visit your
                  Sanctuary.
                </p>

                <RelationshipMilestones
                  spirit={currentStorySpirit}
                  accentColor={
                    SPIRIT_COLORS[currentStorySpirit.id] ?? "#8B6BB0"
                  }
                />

                <div className="flex flex-col gap-2 mt-5">
                  {currentStorySpirit.memoryScene &&
                    (gameState.playedMemoryScenes ?? []).includes(
                      currentStorySpirit.memoryScene.id,
                    ) && (
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          setStorySpirit(null);
                          setMemorySpirit(currentStorySpirit.id);
                        }}
                        className="w-full py-3 rounded-2xl font-bold text-sm"
                        style={{
                          background: "rgba(167,139,250,0.12)",
                          color: "#C4B5FD",
                          border: "1px solid rgba(167,139,250,0.35)",
                        }}
                      >
                        ✨ Relive memory scene
                      </motion.button>
                    )}
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setStorySpirit(null);
                      setMelodyGameSpirit(currentStorySpirit.id);
                    }}
                    className="w-full py-3 rounded-2xl font-bold text-sm"
                    style={{
                      background: "rgba(108,158,255,0.12)",
                      color: "#6C9EFF",
                      border: "1px solid rgba(108,158,255,0.3)",
                    }}
                  >
                    🎹 Play melody again (+bond)
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={closeStory}
                    className="w-full py-3.5 rounded-2xl font-bold text-sm relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg,${SPIRIT_COLORS[currentStorySpirit.id] ?? "#8B6BB0"},${SPIRIT_COLORS[currentStorySpirit.id] ?? "#6C9EFF"})`,
                      color: "#0D0820",
                    }}
                  >
                    {canPlayMemory(currentStorySpirit.id)
                      ? "Witness their memory ✦"
                      : "Continue ✦"}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MILESTONES MODAL ── */}
      <AnimatePresence>
        {showMilestones && currentMilestoneSpirit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: "rgba(3,1,12,0.92)",
              backdropFilter: "blur(8px)",
            }}
            onClick={() => setShowMilestones(false)}
          >
            <motion.div
              initial={{ scale: 0.88, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", damping: 18 }}
              className="rounded-3xl overflow-hidden max-w-sm w-full"
              style={{
                background:
                  "linear-gradient(160deg,rgba(18,8,40,0.99) 0%,rgba(8,4,20,0.99) 100%)",
                border: `1.5px solid ${SPIRIT_COLORS[currentMilestoneSpirit.id] ?? "#8B6BB0"}35`,
                backdropFilter: "blur(20px)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="h-1.5"
                style={{
                  background: `linear-gradient(90deg,transparent,${SPIRIT_COLORS[currentMilestoneSpirit.id] ?? "#8B6BB0"},transparent)`,
                }}
              />
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3
                    className="font-bold"
                    style={{
                      color:
                        SPIRIT_COLORS[currentMilestoneSpirit.id] ?? "#C9B6E6",
                    }}
                  >
                    {currentMilestoneSpirit.name}&apos;s Bond
                  </h3>
                  <motion.button
                    whileHover={{ scale: 1.15, rotate: 90 }}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => setShowMilestones(false)}
                    className="w-7 h-7 rounded-xl flex items-center justify-center text-xs"
                    style={{
                      background: "rgba(108,158,255,0.1)",
                      color: "#6C9EFF",
                      border: "1px solid rgba(108,158,255,0.2)",
                    }}
                  >
                    ✕
                  </motion.button>
                </div>
                <RelationshipMilestones
                  spirit={currentMilestoneSpirit}
                  accentColor={
                    SPIRIT_COLORS[currentMilestoneSpirit.id] ?? "#8B6BB0"
                  }
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MEMORY SCENE ── */}
      <AnimatePresence>
        {memorySpirit &&
          memorySpiritData?.memoryScene && (
            <MemoryScenePlayback
              spirit={memorySpiritData}
              scene={memorySpiritData.memoryScene}
              accentColor={SPIRIT_COLORS[memorySpirit] ?? "#8B6BB0"}
              onComplete={() => {
                completeMemoryScene(memorySpirit);
                setMemorySpirit(null);
                saveNow();
              }}
            />
          )}
      </AnimatePresence>

      {/* ── MELODY LEARNER ── */}
      <AnimatePresence>
        {learnMelody && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: "rgba(3,1,12,0.93)",
              backdropFilter: "blur(8px)",
            }}
          >
            <MelodyLearner
              melody={learnMelody}
              onLearn={() => unlockMelody(learnMelody)}
              onClose={() => setLearnMelodyId(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
