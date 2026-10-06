import { Melody } from "@/types";
import { getFrequency } from "@/lib/audio/noteFrequencies";

export const MELODIES: Melody[] = [
  {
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
  {
    id: "child-theme",
    name: "Forest Child Melody",
    notes: [
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 1 },
      { note: "A", octave: 4, frequency: getFrequency("A", 4), duration: 1 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 1 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 1 },
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 2 },
    ],
    spiritId: "forest-child",
    isLearned: false,
    effect: { type: "summon", value: "forest-child" },
  },
  {
    id: "sailor-theme",
    name: "Sailor's Song",
    notes: [
      { note: "F", octave: 4, frequency: getFrequency("F", 4), duration: 1 },
      { note: "F", octave: 4, frequency: getFrequency("F", 4), duration: 1 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 1 },
      { note: "A", octave: 4, frequency: getFrequency("A", 4), duration: 1 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 1 },
      { note: "F", octave: 4, frequency: getFrequency("F", 4), duration: 1 },
      { note: "D", octave: 4, frequency: getFrequency("D", 4), duration: 2 },
    ],
    spiritId: "old-sailor",
    isLearned: false,
    effect: { type: "summon", value: "old-sailor" },
  },
  {
    id: "calm-rain",
    name: "Calm the Rain",
    notes: [
      { note: "C", octave: 4, frequency: getFrequency("C", 4), duration: 2 },
      { note: "G", octave: 4, frequency: getFrequency("G", 4), duration: 2 },
      { note: "C", octave: 5, frequency: getFrequency("C", 5), duration: 2 },
    ],
    isLearned: false,
    effect: { type: "weather", value: "clear" },
  },
  {
    id: "full-moon",
    name: "Full Moon Call",
    notes: [
      { note: "A", octave: 3, frequency: getFrequency("A", 3), duration: 3 },
      { note: "E", octave: 4, frequency: getFrequency("E", 4), duration: 3 },
      { note: "A", octave: 4, frequency: getFrequency("A", 4), duration: 3 },
    ],
    isLearned: false,
    effect: { type: "transform", value: "fullMoon" },
  },
];

export const SPIRIT_MELODIES: { [key: string]: Melody } = {
  "lighthouse-keeper": MELODIES[0],
  "forest-child": MELODIES[1],
  "old-sailor": MELODIES[2],
};
