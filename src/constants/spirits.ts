import { Spirit, MemoryScene } from "@/types";

const lighthouseMemory: MemoryScene = {
  id: "lighthouse-memory",
  title: "The Light That Never Went Out",
  description:
    "For 40 years, Elara watched over the ships. One stormy night, she saw a light flicker and die.",
  worldChange: {
    type: "addStructure",
    element: "lighthouse",
    effect: "The bay now glows with a warm, welcoming light.",
  },
  animationType: "lighthouse",
  musicTheme: "lighthouse-theme",
};

const forestChildMemory: MemoryScene = {
  id: "forest-child-memory",
  title: "The Forgotten Garden",
  description: "Lily loved flowers. She planted seeds everywhere she went.",
  worldChange: {
    type: "addNature",
    element: "flower-field",
    effect: "The forest clearing bursts with wildflowers.",
  },
  animationType: "garden",
  musicTheme: "child-theme",
};

const sailorMemory: MemoryScene = {
  id: "sailor-memory",
  title: "The Way Home",
  description:
    "Lost in endless fog, Marcus followed a distant melody until shore appeared beneath his feet.",
  worldChange: {
    type: "addLight",
    element: "harbor-lanterns",
    effect: "Warm lanterns light a path along the misty shore.",
  },
  animationType: "reunion",
  musicTheme: "sailor-theme",
};

export const SPIRITS: Spirit[] = [
  {
    id: "lighthouse-keeper",
    name: "Elara",
    personality: "melancholy",
    storyFragments: [
      {
        id: "frag-1",
        text: "I watched the ships for 40 years...",
        unlockedAt: 0,
        isUnlocked: false,
      },
      {
        id: "frag-2",
        text: "One stormy night, I saw a light go out...",
        unlockedAt: 20,
        memoryHint: "A storm approaches",
        isUnlocked: false,
      },
      {
        id: "frag-3",
        text: "I couldn't save them...",
        unlockedAt: 50,
        memoryHint: "The bell tower waits",
        isUnlocked: false,
      },
      {
        id: "frag-4",
        text: "The bell tower needs to ring again...",
        unlockedAt: 80,
        memoryHint: "Music can light the way",
        isUnlocked: false,
      },
    ],
    favoriteTime: ["dusk", "night"],
    favoriteWeather: ["storm", "fog"],
    melody: ["G4", "E4", "C4", "D4", "E4"],
    needs: {
      type: "song",
      requirement: "Play the melody at dusk",
      completed: false,
    },
    isCollected: false,
    isHelped: false,
    relationshipLevel: 0,
    memoryScene: lighthouseMemory,
    connections: ["old-sailor"],
  },
  {
    id: "forest-child",
    name: "Lily",
    personality: "playful",
    storyFragments: [
      {
        id: "frag-1",
        text: "I loved to run through the forest...",
        unlockedAt: 0,
        isUnlocked: false,
      },
      {
        id: "frag-2",
        text: "Everywhere I went, I planted seeds...",
        unlockedAt: 15,
        memoryHint: "Seeds wait in the soil",
        isUnlocked: false,
      },
      {
        id: "frag-3",
        text: "I wanted to make the world beautiful...",
        unlockedAt: 40,
        memoryHint: "Flowers bloom where joy lived",
        isUnlocked: false,
      },
      {
        id: "frag-4",
        text: "But I never saw them grow...",
        unlockedAt: 70,
        memoryHint: "The garden needs music",
        isUnlocked: false,
      },
    ],
    favoriteTime: ["dawn", "day"],
    favoriteWeather: ["clear"],
    melody: ["C4", "A4", "G4", "E4", "C4"],
    needs: {
      type: "gift",
      requirement: "Plant flowers in the forest",
      completed: false,
    },
    isCollected: false,
    isHelped: false,
    relationshipLevel: 0,
    memoryScene: forestChildMemory,
  },
  {
    id: "old-sailor",
    name: "Captain Marcus",
    personality: "mysterious",
    storyFragments: [
      {
        id: "frag-1",
        text: "I've sailed every sea...",
        unlockedAt: 0,
        isUnlocked: false,
      },
      {
        id: "frag-2",
        text: "But one voyage, I never returned...",
        unlockedAt: 25,
        memoryHint: "His ship waits in the mist",
        isUnlocked: false,
      },
      {
        id: "frag-3",
        text: "I lost my way home...",
        unlockedAt: 55,
        memoryHint: "A song can guide lost souls",
        isUnlocked: false,
      },
      {
        id: "frag-4",
        text: "The lighthouse keeper's light was my guide...",
        unlockedAt: 85,
        memoryHint: "Two spirits, one melody",
        isUnlocked: false,
      },
    ],
    favoriteTime: ["night", "dawn"],
    favoriteWeather: ["fog"],
    melody: ["F4", "F4", "G4", "A4", "G4", "F4", "D4"],
    needs: {
      type: "companion",
      requirement: "Reunite with the Lighthouse Keeper",
      completed: false,
    },
    isCollected: false,
    isHelped: false,
    relationshipLevel: 0,
    memoryScene: sailorMemory,
    connections: ["lighthouse-keeper"],
  },
];
