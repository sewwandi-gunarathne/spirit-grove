import { Melody } from "@/types";
import { getFrequency } from "./noteFrequencies";
import { NoteName } from "@/types/music";

// ============================================
// SPIRIT MELODIES
// Each spirit has a unique melody for summoning
// ============================================

export const SPIRIT_MELODIES: Record<string, Melody> = {
  // Lighthouse Keeper - Elara
  // A haunting, descending melody like waves
  "lighthouse-keeper": {
    id: "lighthouse-theme",
    name: "Lighthouse Melody",
    notes: [
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 1 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 1 },
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 1 },
      { note: "D", octave: 4, frequency: getFrequency("D", 4), duration: 1 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 2 },
    ],
    spiritId: "lighthouse-keeper",
    isLearned: false,
    effect: { type: "summon", value: "lighthouse-keeper" },
  },

  // Forest Child - Lily
  // A playful, bouncing melody like a child running
  "forest-child": {
    id: "child-theme",
    name: "Forest Child Melody",
    notes: [
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 0.75 },
      { note: "A", octave: 4, frequency: getFrequency("A", 4), duration: 0.75 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 0.75 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 0.75 },
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 2 },
    ],
    spiritId: "forest-child",
    isLearned: false,
    effect: { type: "summon", value: "forest-child" },
  },

  // Old Sailor - Captain Marcus
  // A sea shanty-like melody with rolling rhythm
  "old-sailor": {
    id: "sailor-theme",
    name: "Sailor's Song",
    notes: [
      { note: "F", octave: 4, frequency: getFrequency("F", 4), duration: 0.5 },
      { note: "F", octave: 4, frequency: getFrequency("F", 4), duration: 0.5 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 0.5 },
      { note: "A", octave: 4, frequency: getFrequency("A", 4), duration: 0.5 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 0.5 },
      { note: "F", octave: 4, frequency: getFrequency("F", 4), duration: 0.5 },
      { note: "D", octave: 4, frequency: getFrequency("D", 4), duration: 2 },
    ],
    spiritId: "old-sailor",
    isLearned: false,
    effect: { type: "summon", value: "old-sailor" },
  },
};

// ============================================
// MAGIC MELODIES
// Special melodies that affect the world
// ============================================

export const MAGIC_MELODIES: Record<string, Melody> = {
  // Calms the rain - changes weather to clear
  "calm-rain": {
    id: "calm-rain",
    name: "Calm the Rain",
    notes: [
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 2 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 2 },
      { note: "C", octave: 5, frequency: getFrequency("C", 5), duration: 3 },
    ],
    isLearned: false,
    effect: { type: "weather", value: "clear" },
  },

  // Summons the full moon
  "full-moon": {
    id: "full-moon",
    name: "Full Moon Call",
    notes: [
      { note: "A", octave: 3, frequency: getFrequency("A", 3), duration: 2 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 2 },
      { note: "A", octave: 4, frequency: getFrequency("A", 4), duration: 4 },
    ],
    isLearned: false,
    effect: { type: "transform", value: "fullMoon" },
  },

  // Brings peace to the grove
  "grove-peace": {
    id: "grove-peace",
    name: "Grove Peace",
    notes: [
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 2 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 2 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 2 },
      { note: "C", octave: 5, frequency: getFrequency("C", 5), duration: 4 },
    ],
    isLearned: false,
    effect: { type: "calm", value: "all" },
  },

  // Awakens sleeping spirits
  "spirit-awakening": {
    id: "spirit-awakening",
    name: "Spirit Awakening",
    notes: [
      { note: "D", octave: 4, frequency: getFrequency("D", 4), duration: 1 },
      { note: "F#", octave: 4, frequency: getFrequency("F#", 4), duration: 1 },
      { note: "A", octave: 4, frequency: getFrequency("A", 4), duration: 1 },
      { note: "D", octave: 5, frequency: getFrequency("D", 5), duration: 3 },
    ],
    isLearned: false,
    effect: { type: "summon", value: "all" },
  },
};

// ============================================
// AMBIENT MELODIES
// Background melodies for different moods
// ============================================

export const AMBIENT_MELODIES: Record<string, Melody> = {
  // Peaceful forest ambiance
  "forest-ambience": {
    id: "forest-ambience",
    name: "Forest Ambience",
    notes: [
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 4 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 4 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 4 },
    ],
    isLearned: true,
    effect: { type: "calm", value: "forest" },
  },

  // Mysterious night melody
  "night-mystery": {
    id: "night-mystery",
    name: "Night Mystery",
    notes: [
      { note: "A", octave: 3, frequency: getFrequency("A", 3), duration: 3 },
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 3 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 3 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 3 },
    ],
    isLearned: true,
    effect: { type: "transform", value: "night" },
  },

  // Celebration melody for completing quests
  celebration: {
    id: "celebration",
    name: "Celebration",
    notes: [
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 0.5 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 0.5 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 0.5 },
      { note: "C", octave: 5, frequency: getFrequency("C", 5), duration: 1 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 0.5 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 0.5 },
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 2 },
    ],
    isLearned: true,
    effect: { type: "calm", value: "celebration" },
  },

  // Sad melody for melancholy spirits
  melancholy: {
    id: "melancholy",
    name: "Melancholy",
    notes: [
      { note: "A", octave: 3, frequency: getFrequency("A", 3), duration: 2 },
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 2 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 2 },
      { note: "A", octave: 3, frequency: getFrequency("A", 3), duration: 4 },
    ],
    isLearned: true,
    effect: { type: "calm", value: "melancholy" },
  },
};

// ============================================
// COMPLETE MELODY COLLECTION
// ============================================

export const ALL_MELODIES: Melody[] = [
  ...Object.values(SPIRIT_MELODIES),
  ...Object.values(MAGIC_MELODIES),
  ...Object.values(AMBIENT_MELODIES),
];

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get a melody by its ID
 */
export const getMelodyById = (id: string): Melody | undefined => {
  return ALL_MELODIES.find((melody) => melody.id === id);
};

/**
 * Get melody for a specific spirit
 */
export const getSpiritMelody = (spiritId: string): Melody | undefined => {
  return SPIRIT_MELODIES[spiritId];
};

/**
 * Get all learned melodies
 */
export const getLearnedMelodies = (melodies: Melody[]): Melody[] => {
  return melodies.filter((melody) => melody.isLearned);
};

/**
 * Check if a melody sequence matches a spirit
 */
export const matchMelodyToSpirit = (
  playedNotes: Array<{ note: string; octave: number }>,
  spiritId: string,
): boolean => {
  const spiritMelody = SPIRIT_MELODIES[spiritId];
  if (!spiritMelody) return false;

  const melodyNotes = spiritMelody.notes.map((n) => `${n.note}${n.octave}`);
  const played = playedNotes.map((n) => `${n.note}${n.octave}`);

  return JSON.stringify(melodyNotes) === JSON.stringify(played);
};

/**
 * Find which spirit matches a played melody
 */
export const findSpiritByMelody = (
  playedNotes: Array<{ note: string; octave: number }>,
): string | null => {
  const played = playedNotes.map((n) => `${n.note}${n.octave}`);

  for (const [spiritId, melody] of Object.entries(SPIRIT_MELODIES)) {
    const melodyNotes = melody.notes.map((n) => `${n.note}${n.octave}`);
    if (JSON.stringify(melodyNotes) === JSON.stringify(played)) {
      return spiritId;
    }
  }

  return null;
};

/**
 * Get melody complexity (number of notes)
 */
export const getMelodyComplexity = (melody: Melody): number => {
  return melody.notes.length;
};

/**
 * Get melody duration in seconds
 */
export const getMelodyDuration = (melody: Melody): number => {
  return melody.notes.reduce((sum, note) => sum + note.duration, 0);
};

/**
 * Create a custom melody from notes
 */
export const createCustomMelody = (
  name: string,
  notes: Array<{ note: NoteName; octave: number; duration: number }>,
): Melody => {
  return {
    id: `custom-${Date.now()}`,
    name,
    notes: notes.map((n) => ({
      ...n,
      frequency: getFrequency(n.note, n.octave),
    })),
    isLearned: true,
    effect: { type: "calm", value: "custom" },
  };
};

// ============================================
// MELODY LIBRARY METADATA
// ============================================

export const MELODY_LIBRARY = {
  totalMelodies: ALL_MELODIES.length,
  spiritMelodies: Object.keys(SPIRIT_MELODIES).length,
  magicMelodies: Object.keys(MAGIC_MELODIES).length,
  ambientMelodies: Object.keys(AMBIENT_MELODIES).length,

  getMelodiesByCategory: (
    category: "spirit" | "magic" | "ambient",
  ): Melody[] => {
    switch (category) {
      case "spirit":
        return Object.values(SPIRIT_MELODIES);
      case "magic":
        return Object.values(MAGIC_MELODIES);
      case "ambient":
        return Object.values(AMBIENT_MELODIES);
      default:
        return [];
    }
  },

  getUnlockedMelodies: (unlockedIds: string[]): Melody[] => {
    return ALL_MELODIES.filter((melody) => unlockedIds.includes(melody.id));
  },
};
