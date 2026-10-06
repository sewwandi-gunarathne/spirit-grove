export const WEATHER_EFFECTS = {
  clear: {
    name: "Clear Sky",
    icon: "☀️",
    description: "Spirits are active and playful",
    growthBonus: 1.2,
  },
  rain: {
    name: "Gentle Rain",
    icon: "🌧️",
    description: "Water spirits emerge",
    growthBonus: 1.1,
  },
  fog: {
    name: "Mysterious Fog",
    icon: "🌫️",
    description: "Hidden spirits reveal themselves",
    growthBonus: 1.0,
  },
  storm: {
    name: "Thunderstorm",
    icon: "⛈️",
    description: "Brave spirits only",
    growthBonus: 0.8,
  },
  fullMoon: {
    name: "Full Moon",
    icon: "🌕",
    description: "Rare spirits appear",
    growthBonus: 1.5,
  },
};

export const TIME_PERIODS = {
  dawn: {
    name: "Dawn",
    icon: "🌅",
    hours: [5, 8],
    description: "Gentle spirits appear",
  },
  day: {
    name: "Day",
    icon: "☀️",
    hours: [8, 18],
    description: "Playful spirits roam",
  },
  dusk: {
    name: "Dusk",
    icon: "🌇",
    hours: [18, 21],
    description: "Mysterious spirits emerge",
  },
  night: {
    name: "Night",
    icon: "🌙",
    hours: [21, 5],
    description: "Rare spirits awaken",
  },
};
