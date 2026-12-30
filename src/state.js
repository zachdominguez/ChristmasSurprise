// Shared game configuration, wardrobe catalog, car catalog, and persistent session state

export const WARDROBE_CATALOG = {
  dresses: [
    {
      id: 'black-sparkly',
      name: 'Black Sparkly Dress',
      swatch: '#1d1f2b',
      accent: '#ffe79e',
      perk: '+15 Shimmer Aura',
      note: 'Catches every twinkling Dallas holiday light!',
      sparkle: true,
    },
    {
      id: 'classic-red',
      name: 'Classic Red Dress',
      swatch: '#c81e36',
      accent: '#ff8da1',
      perk: '+15 Holiday Glam',
      note: 'Timeless Christmas date-night elegance.',
      sparkle: false,
    },
    {
      id: 'emerald-green',
      name: 'Emerald Green Dress',
      swatch: '#147a52',
      accent: '#7bf1c0',
      perk: '+15 Velvet Elegance',
      note: 'Festive, rich, and effortlessly chic.',
      sparkle: false,
    },
  ],
  shoes: [
    {
      id: 'sparkly-heels',
      name: 'Sparkly Heels',
      swatch: '#e8c266',
      perk: '+10 Style',
      note: 'Maximum glam with a sparkling stride!',
      speedMult: 1.0,
      jumpMult: 1.02,
    },
    {
      id: 'chic-boots',
      name: 'Chic Boots',
      swatch: '#3c2a24',
      perk: '+8 Winter Poise',
      note: 'Cozy, bold, and ready for a breezy Dallas night.',
      speedMult: 1.04,
      jumpMult: 1.04,
    },
    {
      id: 'comfy-sneakers',
      name: 'Comfy Sneakers',
      swatch: '#f5f6fa',
      perk: '+5 Sprint Speed',
      note: 'Smart move — you never know how far date night goes!',
      speedMult: 1.08,
      jumpMult: 1.05,
    },
  ],
  accessories: [
    {
      id: 'earrings',
      name: 'Sparkly Earrings',
      swatch: '#e0f2fe',
      perk: '+10 Dazzle',
      note: 'Subtle sparkle for a starry night out.',
    },
    {
      id: 'scarf',
      name: 'Cozy Winter Scarf',
      swatch: '#d92638',
      perk: '+10 Warmth',
      note: 'Snuggly holiday plaid for the December air.',
    },
    {
      id: 'sunglasses',
      name: 'Night-Out Shades',
      swatch: '#18181b',
      perk: '+10 Mystery',
      note: 'Too cool for December traffic.',
    },
    {
      id: 'santa-hat',
      name: 'Festive Santa Hat',
      swatch: '#dc2626',
      perk: '+10 Christmas Cheer',
      note: 'Peak holiday spirit — sleigh all night!',
    },
    {
      id: 'masquerade-mask',
      name: 'Mysterious Masquerade Mask',
      swatch: '#f8fafc',
      perk: 'Feels strangely relevant?',
      note: 'Mysterious Masquerade Mask — feels strangely relevant?',
      triggersOrgan: true,
    },
  ],
};

export const CAR_CATALOG = [
  {
    id: 'prius',
    name: 'Grey Toyota Prius',
    tagline: 'THE UNDISPUTED KING OF DALLAS HIGHWAYS',
    bodyColor: '#8d96a4',
    trimColor: '#c7d0dc',
    windowColor: '#25344d',
    stats: [
      { label: 'Speed', value: 100, display: 'MAX', maxed: true },
      { label: 'Handling', value: 100, display: 'MAX', maxed: true },
      { label: 'Fuel Efficiency', value: 100, display: 'MAX', maxed: true },
    ],
    jokeStat: '⚡ Unstoppable Hybrid Power: 100/100',
    handlingMult: 1.18,
    speedMult: 1.08,
    maxHearts: 4,
    isBest: true,
  },
  {
    id: 'civic',
    name: 'White Honda Civic',
    tagline: 'Clean, dependable, timeless classic',
    bodyColor: '#f1f5f9',
    trimColor: '#cbd5e1',
    windowColor: '#26364d',
    stats: [
      { label: 'Speed', value: 82, display: '82' },
      { label: 'Handling', value: 86, display: '86' },
      { label: 'Style', value: 84, display: '84' },
    ],
    jokeStat: '🔥 VTEC Kicked In: 85/100',
    handlingMult: 1.04,
    speedMult: 1.02,
    maxHearts: 4,
  },
  {
    id: 'uber',
    name: 'Uber',
    tagline: 'Let someone else deal with I-30',
    bodyColor: '#1e2433',
    trimColor: '#475569',
    windowColor: '#334155',
    stats: [
      { label: 'Speed', value: 68, display: '68' },
      { label: 'Handling', value: 72, display: '72' },
      { label: 'Style', value: 70, display: '70' },
    ],
    jokeStat: '⭐ Driver Rating: 4.9★  ·  Small Talk: Unavoidable',
    handlingMult: 0.96,
    speedMult: 0.98,
    maxHearts: 4,
  },
  {
    id: 'cybercar',
    name: 'Tesla Cybercar',
    tagline: 'Straight out of a 1996 PS1 cutscene',
    bodyColor: '#aeb6c2',
    trimColor: '#64748b',
    windowColor: '#1e293b',
    stats: [
      { label: 'Speed', value: 80, display: '80' },
      { label: 'Handling', value: 54, display: '54' },
      { label: 'Style', value: 92, display: '92?' },
    ],
    jokeStat: '📐 Polygon Count: 6  ·  Head-Turn Factor: High',
    handlingMult: 0.86,
    speedMult: 1.0,
    maxHearts: 4,
  },
];

export function createInitialState() {
  return {
    outfit: {
      dress: 'black-sparkly',
      shoes: 'sparkly-heels',
      accessory: 'earrings',
    },
    carId: 'prius',
    score: 0,
    stars: 0,
    notes: 0,
    roses: 0,
    muted: false,
    screenshotMode: false,
  };
}

export const gameState = createInitialState();

export function resetGameState() {
  const keepMuted = gameState.muted;
  Object.assign(gameState, createInitialState(), { muted: keepMuted });
}

export function getSelectedDress() {
  return WARDROBE_CATALOG.dresses.find((d) => d.id === gameState.outfit.dress) || WARDROBE_CATALOG.dresses[0];
}

export function getSelectedShoes() {
  return WARDROBE_CATALOG.shoes.find((s) => s.id === gameState.outfit.shoes) || WARDROBE_CATALOG.shoes[0];
}

export function getSelectedAccessory() {
  return WARDROBE_CATALOG.accessories.find((a) => a.id === gameState.outfit.accessory) || WARDROBE_CATALOG.accessories[0];
}

export function getSelectedCar() {
  return CAR_CATALOG.find((c) => c.id === gameState.carId) || CAR_CATALOG[0];
}
