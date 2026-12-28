import type { CombinationPalette, DreamlightScene, SegmentColor } from "./types";

/** Convert HS ([0..360], [0..100]) + brightness (0..100) to RGB [0..255, 0..255, 0..255]. */
export function hsToRgb(h: number, s: number, v = 100): [number, number, number] {
  const hue = (((h % 360) + 360) % 360) / 60;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const val = Math.max(0, Math.min(100, v)) / 100;

  const c = val * sat;
  const x = c * (1 - Math.abs((hue % 2) - 1));
  const m = val - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 1) [r, g, b] = [c, x, 0];
  else if (hue < 2) [r, g, b] = [x, c, 0];
  else if (hue < 3) [r, g, b] = [0, c, x];
  else if (hue < 4) [r, g, b] = [0, x, c];
  else if (hue < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

/** Convert RGB [0..255] to HS ([0..360], [0..100]). */
export function rgbToHs(r: number, g: number, b: number): [number, number] {
  const rn = Math.max(0, Math.min(255, r)) / 255;
  const gn = Math.max(0, Math.min(255, g)) / 255;
  const bn = Math.max(0, Math.min(255, b)) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : (d / max) * 100;
  return [Math.round(h) % 360, Math.round(s)];
}

/** Convert HS + optional alpha to CSS rgb()/rgba() string (full visual brightness for swatches). */
export function hsToCss(h: number, s: number, v = 100, alpha?: number): string {
  const [r, g, b] = hsToRgb(h, s, v);
  if (alpha !== undefined) {
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
  }
  return `rgb(${r}, ${g}, ${b})`;
}

/** Apply an alpha value (0..1) cleanly to any CSS rgb()/rgba()/#rrggbb color string. */
export function withAlpha(cssColor: string, alpha: number): string {
  const a = Math.max(0, Math.min(1, alpha));
  const rgbMatch = cssColor.match(
    /rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/i
  );
  if (rgbMatch) {
    return `rgba(${Math.round(Number(rgbMatch[1]))}, ${Math.round(Number(rgbMatch[2]))}, ${Math.round(Number(rgbMatch[3]))}, ${a.toFixed(3)})`;
  }
  const hexMatch = cssColor.trim().match(/^#([0-9a-f]{6})$/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
  }
  return cssColor;
}

/** Convert Kelvin (2000..7000) to approximate CSS color for warm/cool preview. */
export function kelvinToCss(kelvin: number): string {
  const temp = Math.max(1000, Math.min(40000, kelvin)) / 100;
  let r: number;
  let g: number;
  let b: number;
  if (temp <= 66) {
    r = 255;
    g = Math.max(0, Math.min(255, 99.4708 * Math.log(temp) - 161.1196));
    b = temp <= 19 ? 0 : Math.max(0, Math.min(255, 138.5177 * Math.log(temp - 10) - 305.0448));
  } else {
    r = Math.max(0, Math.min(255, 329.6987 * Math.pow(temp - 60, -0.1332)));
    g = Math.max(0, Math.min(255, 288.1222 * Math.pow(temp - 60, -0.0755)));
    b = 255;
  }
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
}

/**
 * Exact 12 x 5 Smart-Life Color Card matrix (5 rows pastel -> vivid, 12 hue columns).
 * Mirrors Screenshot 1: Red, Orange, Yellow, Lime, Green, Mint, Cyan, Sky, Blue, Violet, Magenta, Rose.
 */
export const COLOR_CARD_HUES: readonly number[] = [
  0, 28, 56, 92, 122, 158, 182, 208, 240, 272, 304, 336,
];
export const COLOR_CARD_SATURATIONS: readonly number[] = [20, 40, 62, 82, 100];

export const COLOR_CARD_GRID: Array<Array<[number, number]>> = COLOR_CARD_SATURATIONS.map(
  (sat) => COLOR_CARD_HUES.map((hue) => [hue, sat] as [number, number])
);

/**
 * 22 Smart-Life multi-color Combination palettes (2 to 5 colors) mirroring Screenshot 4.
 */
export const COMBINATION_PALETTES: readonly CombinationPalette[] = [
  { id: "rose_blush", name: "Rose Blush", colors: [[340, 45], [344, 72], [346, 95], [332, 65]] },
  { id: "lavender_sky", name: "Lavender Sky", colors: [[275, 48], [218, 42]] },
  { id: "primary_pop", name: "Primary Pop", colors: [[222, 95], [278, 92], [342, 96], [56, 92]] },
  { id: "retro_sunset", name: "Retro Sunset", colors: [[14, 88], [40, 82], [68, 65], [192, 82]] },
  { id: "arctic_ice", name: "Arctic Ice", colors: [[196, 32], [194, 72], [196, 94], [198, 58]] },
  { id: "spring_leaf", name: "Spring Leaf", colors: [[92, 62], [86, 48], [84, 38], [96, 72]] },
  { id: "citrus_grove", name: "Citrus Grove", colors: [[102, 78], [72, 82], [38, 95], [28, 96]] },
  { id: "tropical_fire", name: "Tropical Fire", colors: [[16, 92], [36, 96], [116, 78], [24, 96]] },
  { id: "neon_arcade", name: "Neon Arcade", colors: [[262, 88], [220, 95], [292, 90], [62, 65]] },
  { id: "royal_violet", name: "Royal Violet", colors: [[268, 54], [264, 78], [258, 90], [272, 68]] },
  { id: "golden_sand", name: "Golden Sand", colors: [[38, 86], [36, 62], [34, 48], [40, 74]] },
  { id: "cyber_flame", name: "Cyber Flame", colors: [[26, 95], [192, 94], [268, 92], [10, 95]] },
  { id: "ocean_dream", name: "Ocean Dream", colors: [[126, 42], [188, 65], [196, 92], [264, 74]] },
  { id: "berry_sunburst", name: "Berry Sunburst", colors: [[288, 86], [344, 94], [18, 96], [54, 92]] },
  { id: "amethyst_fade", name: "Amethyst Fade", colors: [[262, 86], [268, 68], [274, 48], [256, 78]] },
  { id: "crimson_ember", name: "Crimson Ember", colors: [[4, 94], [10, 86], [356, 96], [16, 82], [0, 90]] },
  { id: "sunset_azure", name: "Sunset Azure", colors: [[216, 92], [202, 68], [38, 72], [34, 94], [26, 96]] },
  { id: "pastel_prism", name: "Pastel Prism", colors: [[274, 48], [58, 62], [104, 52], [192, 68], [252, 54]] },
  { id: "vivid_horizon", name: "Vivid Horizon", colors: [[235, 86], [275, 82], [6, 94], [42, 90], [198, 86]] },
  { id: "meadow_fresh", name: "Meadow Fresh", colors: [[92, 68], [82, 54], [100, 48], [110, 62], [76, 44]] },
  { id: "coastal_breeze", name: "Coastal Breeze", colors: [[196, 72], [248, 64], [38, 82], [24, 92], [184, 58]] },
  { id: "ruby_bloom", name: "Ruby Bloom", colors: [[352, 92], [346, 68], [340, 46], [356, 84], [336, 58]] },
];

/**
 * Local fallback catalog matching tuya_lamp_local's DREAMLIGHT_PRESETS so the UI works immediately
 * even before backend v2.2 get_scenes is queried.
 */
export const FALLBACK_DREAMLIGHT_PRESETS: readonly DreamlightScene[] = [
  {
    id: "iceland_blue",
    name: "Iceland blue",
    category: "scenery",
    scene_id: 21,
    animation: "flowing",
    speed: 82,
    flags: 0xe0,
    brightness: 100,
    colors: [[193, 97], [180, 48], [181, 82], [196, 99]],
  },
  {
    id: "glacier_express",
    name: "Glacier express",
    category: "scenery",
    scene_id: 22,
    animation: "flowing",
    speed: 75,
    flags: 0xe0,
    brightness: 100,
    colors: [[198, 90], [160, 88], [142, 92], [178, 80], [202, 94]],
  },
  {
    id: "sea_of_clouds",
    name: "Sea of clouds",
    category: "scenery",
    scene_id: 23,
    animation: "flowing",
    speed: 65,
    flags: 0xe0,
    brightness: 100,
    colors: [[212, 82], [282, 76], [48, 86], [28, 92], [216, 78]],
  },
  {
    id: "fireworks_at_sea",
    name: "Fireworks at sea",
    category: "scenery",
    scene_id: 24,
    animation: "fireworks",
    speed: 80,
    flags: 0xe0,
    brightness: 100,
    colors: [[220, 95], [330, 92], [45, 98], [185, 90]],
  },
  {
    id: "sunset_glow",
    name: "Sunset",
    category: "scenery",
    scene_id: 25,
    animation: "flowing",
    speed: 55,
    flags: 0xe0,
    brightness: 100,
    colors: [[12, 96], [28, 92], [42, 88], [338, 80], [275, 72]],
  },
  {
    id: "forest_breeze",
    name: "Forest",
    category: "scenery",
    scene_id: 26,
    animation: "breathe",
    speed: 50,
    flags: 0xe0,
    brightness: 95,
    colors: [[128, 90], [96, 82], [156, 76], [72, 65]],
  },
  {
    id: "northern_aurora",
    name: "Aurora",
    category: "scenery",
    scene_id: 27,
    animation: "flowing",
    speed: 68,
    flags: 0xe0,
    brightness: 100,
    colors: [[152, 95], [182, 92], [268, 88], [295, 80]],
  },
  {
    id: "life_gaming",
    name: "Gaming",
    category: "life",
    scene_id: 31,
    animation: "flowing",
    speed: 78,
    flags: 0xe0,
    brightness: 100,
    colors: [[272, 96], [235, 95], [190, 95], [312, 92]],
  },
  {
    id: "life_movie",
    name: "Movie",
    category: "life",
    scene_id: 32,
    animation: "breathe",
    speed: 35,
    flags: 0x60,
    brightness: 65,
    colors: [[232, 78], [255, 72], [210, 68]],
  },
  {
    id: "life_reading",
    name: "Reading",
    category: "life",
    scene_id: 33,
    animation: "static",
    speed: 50,
    flags: 0x60,
    brightness: 90,
    colors: [[34, 38], [38, 28], [32, 42]],
  },
  {
    id: "life_working",
    name: "Working",
    category: "life",
    scene_id: 34,
    animation: "static",
    speed: 50,
    flags: 0x60,
    brightness: 100,
    colors: [[205, 18], [210, 12], [198, 20]],
  },
  {
    id: "life_night",
    name: "Night",
    category: "life",
    scene_id: 35,
    animation: "breathe",
    speed: 25,
    flags: 0x60,
    brightness: 35,
    colors: [[24, 88], [18, 92], [32, 82]],
  },
  {
    id: "festival_party",
    name: "Party",
    category: "festival",
    scene_id: 41,
    animation: "rainbow",
    speed: 90,
    flags: 0xe0,
    brightness: 100,
    colors: [[0, 100], [55, 100], [120, 100], [195, 100], [280, 100], [325, 100]],
  },
  {
    id: "festival_christmas",
    name: "Christmas",
    category: "festival",
    scene_id: 42,
    animation: "chase",
    speed: 65,
    flags: 0xe0,
    brightness: 100,
    colors: [[0, 98], [125, 96], [42, 88], [0, 98]],
  },
  {
    id: "festival_halloween",
    name: "Halloween",
    category: "festival",
    scene_id: 43,
    animation: "twinkle",
    speed: 72,
    flags: 0xe0,
    brightness: 100,
    colors: [[24, 100], [278, 96], [12, 98], [290, 90]],
  },
  {
    id: "festival_new_year",
    name: "New Year",
    category: "festival",
    scene_id: 44,
    animation: "fireworks",
    speed: 85,
    flags: 0xe0,
    brightness: 100,
    colors: [[45, 95], [350, 95], [200, 95], [285, 95]],
  },
  {
    id: "mood_cyberpunk",
    name: "Cyberpunk",
    category: "mood",
    scene_id: 51,
    animation: "flowing",
    speed: 75,
    flags: 0xe0,
    brightness: 100,
    colors: [[315, 98], [186, 98], [268, 95], [335, 92]],
  },
  {
    id: "mood_romance",
    name: "Romance",
    category: "mood",
    scene_id: 52,
    animation: "breathe",
    speed: 45,
    flags: 0xe0,
    brightness: 85,
    colors: [[335, 86], [300, 74], [352, 82], [280, 68]],
  },
  {
    id: "mood_relax",
    name: "Relax",
    category: "mood",
    scene_id: 53,
    animation: "fade",
    speed: 40,
    flags: 0xe0,
    brightness: 80,
    colors: [[198, 72], [225, 68], [172, 60], [248, 62]],
  },
  {
    id: "mood_warm_cozy",
    name: "Warm Cozy",
    category: "mood",
    scene_id: 54,
    animation: "flowing",
    speed: 38,
    flags: 0x60,
    brightness: 85,
    colors: [[24, 82], [32, 72], [16, 88], [38, 64]],
  },
];

export const ANIMATION_OPTIONS: ReadonlyArray<{ id: string; label: string }> = [
  { id: "flowing", label: "Verlauf / Welle" },
  { id: "static", label: "Statisch" },
  { id: "breathe", label: "Atmen" },
  { id: "rainbow", label: "Regenbogen" },
  { id: "chase", label: "Lauflicht" },
  { id: "twinkle", label: "Funkeln" },
  { id: "meteor", label: "Meteor" },
  { id: "fireworks", label: "Feuerwerk" },
  { id: "fade", label: "Sanfter Wechsel" },
  { id: "jump", label: "Sprung" },
  { id: "marquee", label: "Laufschrift" },
  { id: "falling", label: "Regen" },
];

export const MUSIC_MODES: ReadonlyArray<{ id: string; label: string; icon: string }> = [
  { id: "rock", label: "Rock", icon: "mdi:guitar-electric" },
  { id: "jazz", label: "Jazz", icon: "mdi:saxophone" },
  { id: "classic", label: "Klassik", icon: "mdi:violin" },
  { id: "rolling", label: "Rolling", icon: "mdi:waveform" },
  { id: "energy", label: "Energie", icon: "mdi:lightning-bolt" },
  { id: "spectrum", label: "Spektrum", icon: "mdi:equalizer" },
];

/** Interpolate N preview colors (default 20) smoothly across a palette for the wavy dot preview. */
export function interpolateWaveDots(
  colors: ReadonlyArray<[number, number]>,
  dotCount = 20
): string[] {
  if (!colors || colors.length === 0) {
    return Array.from({ length: dotCount }, () => "rgb(120, 140, 255)");
  }
  if (colors.length === 1) {
    const css = hsToCss(colors[0][0], colors[0][1], 100);
    return Array.from({ length: dotCount }, () => css);
  }
  const rgbs = colors.map(([h, s]) => hsToRgb(h, s, 100));
  const dots: string[] = [];
  for (let i = 0; i < dotCount; i++) {
    const t = dotCount === 1 ? 0 : (i / (dotCount - 1)) * (rgbs.length - 1);
    const lo = Math.floor(t);
    const hi = Math.min(rgbs.length - 1, lo + 1);
    const frac = t - lo;
    const r = Math.round(rgbs[lo][0] + (rgbs[hi][0] - rgbs[lo][0]) * frac);
    const g = Math.round(rgbs[lo][1] + (rgbs[hi][1] - rgbs[lo][1]) * frac);
    const b = Math.round(rgbs[lo][2] + (rgbs[hi][2] - rgbs[lo][2]) * frac);
    dots.push(`rgb(${r}, ${g}, ${b})`);
  }
  return dots;
}

/** Distribute a palette across N segments matching backend build_combination_segments. */
export function distributePaletteToSegments(
  colors: ReadonlyArray<[number, number]>,
  brightnessPct: number,
  segmentCount = 20
): SegmentColor[] {
  if (!colors.length) {
    return Array.from({ length: segmentCount }, () => [0, 0, brightnessPct]);
  }
  const v = Math.max(1, Math.min(100, Math.round(brightnessPct)));
  return Array.from({ length: segmentCount }, (_, idx) => {
    const pIdx = Math.min(colors.length - 1, Math.floor((idx * colors.length) / segmentCount));
    const [h, s] = colors[pIdx];
    return [Math.round(h) % 360, Math.round(s), v];
  });
}

/** Build a CSS conic-gradient string for a Combination pie-chart circle. */
export function paletteConicGradient(colors: ReadonlyArray<[number, number]>): string {
  if (!colors.length) return "rgb(120,120,120)";
  const step = 360 / colors.length;
  const stops = colors.map(([h, s], i) => {
    const css = hsToCss(h, s, 100);
    const start = (i * step).toFixed(1);
    const end = ((i + 1) * step).toFixed(1);
    return `${css} ${start}deg ${end}deg`;
  });
  return `conic-gradient(from -90deg, ${stops.join(", ")})`;
}
