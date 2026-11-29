export const FOOD_HOTSPOTS = {
  rim: { name: 'Rolled rim', description: 'Two fine beads catch the light along the edge of the brass thali.' },
  bowl: { name: 'Katori', description: 'The rounded serving bowls have a polished lip and a gently brushed copper finish.' },
  foot: { name: 'Raised foot', description: 'A low turned foot lifts the platter slightly above the table.' },
} as const;

export const LIGHTS = {
  golden: { name: 'Golden', color: '#ffe3b7', fill: '#ebd6be', intensity: 2.5 },
  candle: { name: 'Candlelight', color: '#ffc18a', fill: '#c99475', intensity: 1.7 },
  daylight: { name: 'Daylight', color: '#fff6ea', fill: '#d6e5f1', intensity: 2.8 },
} as const;

export type LightMode = keyof typeof LIGHTS;
export type Hotspot = keyof typeof FOOD_HOTSPOTS;
