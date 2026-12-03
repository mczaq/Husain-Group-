// ===========================================================================
// Membuat skala warna penuh (50–950) dari satu warna dasar, lalu merangkainya
// menjadi override CSS variable Tailwind (--color-brand-*, --color-accent-*).
// Override ini di-inject per-request sehingga tema bisa diubah tanpa build ulang.
// ===========================================================================
import { DEFAULT_BRAND, DEFAULT_ACCENT, type ThemeColors } from "./content";

type RGB = { r: number; g: number; b: number };

const WHITE: RGB = { r: 255, g: 255, b: 255 };
const BLACK: RGB = { r: 0, g: 0, b: 0 };

function hexToRgb(hex: string): RGB | null {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function toHex(v: number): string {
  return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
}

function rgbToHex({ r, g, b }: RGB): string {
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** Campur warna a → b dengan rasio t (0..1). */
function mix(a: RGB, b: RGB, t: number): RGB {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

// Posisi tiap step relatif ke warna dasar (ditambatkan pada "600").
// Negatif = lebih terang (campur putih), positif = lebih gelap (campur hitam).
const BRAND_STEPS: Record<string, number> = {
  "50": -0.95,
  "100": -0.9,
  "200": -0.76,
  "300": -0.6,
  "400": -0.36,
  "500": -0.16,
  "600": 0,
  "700": 0.14,
  "800": 0.28,
  "900": 0.42,
  "950": 0.58,
};

const ACCENT_STEPS: Record<string, number> = {
  "400": -0.22,
  "500": 0,
  "600": 0.18,
};

function buildScale(baseHex: string, fallback: string, steps: Record<string, number>): Record<string, string> {
  const base = hexToRgb(baseHex) ?? hexToRgb(fallback)!;
  const out: Record<string, string> = {};
  for (const [key, t] of Object.entries(steps)) {
    if (t === 0) {
      out[key] = rgbToHex(base);
    } else {
      out[key] = rgbToHex(mix(base, t < 0 ? WHITE : BLACK, Math.abs(t)));
    }
  }
  return out;
}

/** CSS `:root{}` berisi override variabel warna (tanpa cascade layer → menang atas @theme). */
export function themeCss(theme: ThemeColors): string {
  const brand = buildScale(theme.brand, DEFAULT_BRAND, BRAND_STEPS);
  const accent = buildScale(theme.accent, DEFAULT_ACCENT, ACCENT_STEPS);
  const decls = [
    ...Object.entries(brand).map(([k, v]) => `--color-brand-${k}:${v};`),
    ...Object.entries(accent).map(([k, v]) => `--color-accent-${k}:${v};`),
  ].join("");
  return `:root{${decls}}`;
}
