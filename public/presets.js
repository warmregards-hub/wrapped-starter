export const geometries = ['Signal waves', 'Arcs', 'Corners', 'Ribbon', 'Rings', 'Liquid', 'Sweep', 'Tide', 'Glow', 'Swirl'];
export const presets = {
  'Signal waves': { shape: 0, bands: .50, reach: .50, warp: .30, blur: .95, grain: .35, colors: ['#1d1d1d', '#4434b0', '#5d82e4', '#8fd8c6', '#5e9c34', '#447e24'] },
  'Lime arcs': { shape: 1, bands: .60, reach: .50, warp: .30, blur: .85, grain: .35, colors: ['#1f1f1f', '#3e3a6d', '#4c4a97', '#a0a0f4', '#7fa83a', '#ccec74'] },
  'Spectrum corners': { shape: 2, bands: .55, reach: .55, warp: .60, blur: .85, grain: .40, colors: ['#222121', '#643837', '#b16254', '#14d66b', '#48a2dc', '#a4def8'] },
  'Coral arcs': { shape: 6, bands: .35, reach: .55, warp: .30, blur: .40, grain: .35, colors: ['#1f1f1f', '#3b2a29', '#714945', '#cc5c4c', '#f4948c', '#52a280'] },
  'Lavender corners': { shape: 2, bands: .45, reach: .60, warp: .50, blur: .85, grain: .40, colors: ['#1f1f1f', '#232239', '#3e3a6d', '#4c4a97', '#7293ab', '#a0a0f4'] },
  'Neon ribbon': { shape: 3, bands: .50, reach: .65, warp: .60, blur: .85, angle: 11, grain: .50, colors: ['#222121', '#643837', '#b16254', '#14d66b', '#48a2dc', '#a4def8'] },
  'Ice rings': { shape: 4, bands: .70, reach: .85, warp: .40, blur: .70, grain: .50, colors: ['#141414', '#b16254', '#14d66b', '#48a2dc', '#a0a0f4', '#cff6fc'] },
  'Rose liquid': { shape: 5, bands: .55, reach: .50, warp: .70, blur: .85, grain: .50, speed: .20, colors: ['#302020', '#cc5c4c', '#f8715f', '#d387b0', '#989cfb', '#cff6fc'] },
  'Signal arcs': { shape: 6, bands: .50, reach: .50, warp: .35, blur: .75, grain: .35, colors: ['#161618', '#3a2f9e', '#7f8be6', '#638149', '#a8c8a8', '#cdf1f2'] },
  'Coral sweep': { shape: 6, bands: .55, reach: .50, warp: .20, blur: .75, grain: .30, angle: 32, colors: ['#1f1f1f', '#5e7a2e', '#f07264', '#9c9cf8', '#62d3d3', '#e2fbf6'] },
  'Ember tide': { shape: 7, bands: .40, reach: .45, warp: .60, blur: .90, grain: .40, colors: ['#1d1d21', '#e2501e', '#f2913a', '#2f6fe0', '#74c9f2', '#eef7ff'] },
  'Neon swirl': { shape: 9, bands: .90, reach: .25, warp: .80, blur: .85, grain: .45, speed: .20, colors: ['#121012', '#8e2c2c', '#e0503c', '#22c86a', '#3c7eea', '#7fe3ee'] },
  'Mint silk': { shape: 5, bands: 1, reach: .55, warp: .25, blur: .65, grain: .15, speed: .20, angle: -48, colors: ['#16c291', '#26c998', '#9ce9d2', '#f2cde9', '#9ce9d2', '#26c998'] },
  'Iridescent swirl': { shape: 9, bands: .95, reach: 1, warp: .95, blur: .80, grain: .55, angle: -27, colors: ['#1c1214', '#c24a3a', '#22cf6e', '#3c8cf0', '#86a8f6', '#d2d6ff'] },
  'Party glow': { shape: 8, bands: .50, reach: .55, warp: .60, blur: .95, grain: .50, speed: .20, colors: ['#141320', '#3e3a8c', '#f4948c', '#78d8f0', '#a0a0f4', '#dcd8ff'] },
  'Album crate': { shape: 8, bands: .55, reach: .75, warp: .60, blur: .95, grain: .50, speed: .20, angle: 154, colors: ['#1c1a3a', '#3a35b0', '#6f6af0', '#3fbf7a', '#c9e46a', '#f2b54a'] },
  'Prism liquid': { shape: 5, bands: .85, reach: .70, warp: .80, blur: .80, grain: .50, speed: .20, angle: 82, colors: ['#262521', '#6a782e', '#f8715f', '#989cfb', '#cff6fc', '#67cfd6'] },
  'Neon rings': { shape: 4, bands: .55, reach: .70, warp: .50, blur: .85, grain: .50, angle: -22, colors: ['#222121', '#643837', '#b16254', '#14d66b', '#48a2dc', '#a4def8'] },
  'Olive corners': { shape: 2, bands: .40, reach: .60, warp: .60, blur: .95, grain: .40, colors: ['#1f1f1f', '#222f1e', '#42452d', '#5a5a3a', '#c7797c', '#ccec74'] }
};
export const controlRanges = {
  bands: ['Bands', 0, 1, .01], reach: ['Reach', 0, 1, .01],
  warp: ['Warp', 0, 1, .01], blur: ['Softness', 0, 1, .01],
  angle: ['Angle', -180, 180, 1], grain: ['Grain', 0, 1, .01],
  speed: ['Motion', 0, 1, .01], response: ['Beat response', 0, 1, .01], glow: ['Glow', 0, 1, .01]
};

export function createLook(preset) {
  const source = presets[preset];
  return { angle: 0, speed: .50, response: .44, glow: .46, ...source, colors: [...source.colors], preset };
}
