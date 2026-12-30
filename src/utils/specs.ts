import type { SnowboardSpecs } from '../types';
import { sidecutRadiusFromWidths, tipWidthFromSidecutRadius } from './snowboardGeometry';

const INCH = 0.0254;

/** The nose and tail are always at least this much wider than the waist (meters), or the sidecut would curve outwards. */
export const MIN_TIP_FLARE = 0.01;

export const DEFAULT_SPECS: SnowboardSpecs = {
  length: 1.55,
  waistWidth: 0.25,
  noseWidth: 0.3,
  tailWidth: 0.3,
  profileType: 'camber',
  camberHeight: 0.008,
  noseShape: 'rounded',
  tailShape: 'rounded',
  thickness: 0.006,
  stanceWidth: 0.5334, // 21 in
  stanceOffset: 0,
  sidecutType: 'radial',
  sidecutRadius: sidecutRadiusFromWidths(1.55, 0.25, 0.3),
};

/** Specs edited with a slider and a number box. */
export type NumericSpecKey =
  | 'length'
  | 'waistWidth'
  | 'noseWidth'
  | 'tailWidth'
  | 'thickness'
  | 'sidecutRadius'
  | 'camberHeight'
  | 'stanceWidth'
  | 'stanceOffset';

export interface SpecField {
  key: NumericSpecKey;
  label: string;
  unit: 'cm' | 'mm' | 'm' | 'in';
  /** Display units per meter. */
  scale: number;
  /** Decimal places shown in the number box. */
  decimals: number;
  /** Allowed range and slider step, in meters. */
  min: number;
  max: number;
  step: number;
  /** Step of the number box's arrows, in display units. */
  inputStep: number;
}

const field = (
  key: NumericSpecKey,
  label: string,
  unit: SpecField['unit'],
  [min, max, step]: [number, number, number],
  inputStep = 0.1,
): SpecField => {
  const scale = { cm: 100, mm: 1000, m: 1, in: 1 / INCH }[unit];
  return { key, label, unit, scale, decimals: unit === 'm' ? 2 : 1, min, max, step, inputStep };
};

export const SPEC_FIELDS: Record<NumericSpecKey, SpecField> = {
  length: field('length', 'Length', 'cm', [1.35, 2.05, 0.01]),
  waistWidth: field('waistWidth', 'Waist Width', 'cm', [0.23, 0.27, 0.005]),
  noseWidth: field('noseWidth', 'Nose Width', 'cm', [0.26, 0.34, 0.005]),
  tailWidth: field('tailWidth', 'Tail Width', 'cm', [0.26, 0.34, 0.005]),
  thickness: field('thickness', 'Core Thickness', 'mm', [0.004, 0.008, 0.0005]),
  sidecutRadius: field('sidecutRadius', 'Sidecut Radius', 'm', [5, 14, 0.01], 0.01),
  camberHeight: field('camberHeight', 'Profile Height', 'mm', [0.003, 0.012, 0.0005]),
  stanceWidth: field('stanceWidth', 'Stance Width', 'in', [0.4318, 0.635, 0.00254]), // 17 to 25 in
  stanceOffset: field('stanceOffset', 'Stance Offset (Setback)', 'cm', [-0.06, 0.06, 0.002]),
};

/** A spec value as shown in its number box, e.g. "155.0". */
export function formatSpec(field: SpecField, meters: number): string {
  return (meters * field.scale).toFixed(field.decimals);
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Parses a number box entry into meters, clamped to the field's range. Empty or invalid input gives the minimum. */
export function parseSpecInput(field: SpecField, text: string): number {
  const value = parseFloat(text);
  return isNaN(value) ? field.min : clamp(value / field.scale, field.min, field.max);
}

/** Whether a half-typed entry is already a usable value, so the board can follow along while typing. */
export function isWithinRange(field: SpecField, text: string): boolean {
  return Math.abs(parseSpecInput(field, text) - parseFloat(text) / field.scale) < 1e-9;
}

/**
 * Applies one spec change, keeping the sidecut radius and the widths consistent:
 *
 * - Editing the radius reshapes the tips, as far as their width range allows.
 * - Editing a length or width recomputes the radius.
 * - The tips stay at least MIN_TIP_FLARE wider than the waist: widening the waist pushes
 *   them out, and they can't be narrowed past that point.
 */
export function applySpecChange<K extends keyof SnowboardSpecs>(
  specs: SnowboardSpecs,
  key: K,
  value: SnowboardSpecs[K],
): SnowboardSpecs {
  const next = { ...specs, [key]: value };

  if (key === 'sidecutRadius') {
    const { min, max } = SPEC_FIELDS.noseWidth;
    const wanted = tipWidthFromSidecutRadius(next.length, next.waistWidth, next.sidecutRadius);
    const tipWidth = clamp(wanted, Math.max(min, next.waistWidth + MIN_TIP_FLARE), max);
    next.noseWidth = tipWidth;
    next.tailWidth = tipWidth;
    // If the tips hit a limit, show the radius the board really has.
    if (tipWidth !== wanted) next.sidecutRadius = sidecutRadiusFromWidths(next.length, next.waistWidth, tipWidth);
  } else if (key === 'length' || key === 'waistWidth' || key === 'noseWidth' || key === 'tailWidth') {
    next.noseWidth = Math.max(next.noseWidth, next.waistWidth + MIN_TIP_FLARE);
    next.tailWidth = Math.max(next.tailWidth, next.waistWidth + MIN_TIP_FLARE);
    next.sidecutRadius = sidecutRadiusFromWidths(next.length, next.waistWidth, next.noseWidth);
  }

  return next;
}
