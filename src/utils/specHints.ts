import type { SidecutType } from '../types';

export interface Hint {
  label: string;
  description: string;
}

/** Plain-language explanation of each sidecut type. */
export const SIDECUT_TYPE_HINTS: Record<SidecutType, Hint> = {
  radial: {
    label: 'Radial — Single Radius',
    description:
      'A classic constant-radius arc, matching the number set below throughout the whole turn. Predictable and easy to read — the traditional choice for all-around carving.',
  },
  progressive: {
    label: 'Progressive — Blended Radius',
    description:
      'Tighter curve near the feet for quick, easy turn initiation, opening into a longer radius toward the tips for a smooth, stable finish. The go-to shape on most modern all-mountain boards.',
  },
  linear: {
    label: 'Linear — Straight Taper',
    description:
      'A constant, straight-line taper from waist to tip/tail instead of a curved arc. Feels drawn-out and directional rather than "hooky" — common on directional pow/splitboards built for float and stability over tight carving.',
  },
};

/** How a sidecut radius rides, by the largest radius (m) each description covers. */
const SIDECUT_RADIUS_HINTS: { upTo: number; hint: Hint }[] = [
  {
    upTo: 7.0,
    hint: {
      label: 'Playful & Quick',
      description: 'Snappy edge-to-edge — ideal for short-radius turns, moguls, and tight tree runs. Less stable at high speed.',
    },
  },
  {
    upTo: 7.6,
    hint: {
      label: 'All-Mountain',
      description: 'A do-it-all middle ground — comfortable making medium-size turns on groomers and mixed terrain.',
    },
  },
  {
    upTo: 8.8,
    hint: {
      label: 'Carve-Oriented',
      description: 'Favors longer, drawn-out arcs — great for confident carving and cruising at moderate-to-high speed.',
    },
  },
  {
    upTo: Infinity,
    hint: {
      label: 'Stable & Fast',
      description: 'Holds a long, straight-ish edge — best for big sweeping turns and high-speed straightlining. Harder to turn quickly.',
    },
  },
];

export function sidecutRadiusHint(radius: number): Hint {
  return SIDECUT_RADIUS_HINTS.find((band) => radius <= band.upTo)!.hint;
}
