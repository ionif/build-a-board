import type { SnowboardSpecs } from '../types';
import { sidecutRadiusFromWidths, tipWidthFromSidecutRadius } from './snowboardGeometry';

const INCH = 0.0254;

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
  sidecutRadius: 7.5,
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
  noseWidth: field('noseWidth', 'Nose Width', 'cm', [0.28, 0.32, 0.005]),
  tailWidth: field('tailWidth', 'Tail Width', 'cm', [0.28, 0.32, 0.005]),
  thickness: field('thickness', 'Core Thickness', 'mm', [0.004, 0.008, 0.0005]),
  sidecutRadius: field('sidecutRadius', 'Sidecut Radius', 'm', [6, 10, 0.01], 0.01),
  camberHeight: field('camberHeight', 'Profile Height', 'mm', [0.003, 0.012, 0.0005]),
  stanceWidth: field('stanceWidth', 'Stance Width', 'in', [0.4318, 0.635, 0.00254]), // 17 to 25 in
  stanceOffset: field('stanceOffset', 'Stance Offset (Setback)', 'cm', [-0.06, 0.06, 0.002]),
};

/** A spec value as shown in its number box, e.g. "155.0". */
export function formatSpec(field: SpecField, meters: number): string {
  return (meters * field.scale).toFixed(field.decimals);
}

/** Parses a number box entry into meters, clamped to the field's range. Empty or invalid input gives the minimum. */
export function parseSpecInput(field: SpecField, text: string): number {
  const value = parseFloat(text);
  if (isNaN(value)) return field.min;
  return Math.max(field.min, Math.min(field.max, value / field.scale));
}

/**
 * Applies one spec change, keeping the sidecut radius and the tip widths consistent:
 * editing the radius reshapes the tips, and editing a length or width recomputes the radius.
 */
export function applySpecChange<K extends keyof SnowboardSpecs>(
  specs: SnowboardSpecs,
  key: K,
  value: SnowboardSpecs[K],
): SnowboardSpecs {
  const next = { ...specs, [key]: value };

  if (key === 'sidecutRadius') {
    const tipWidth = tipWidthFromSidecutRadius(next.length, next.waistWidth, next.sidecutRadius);
    next.noseWidth = tipWidth;
    next.tailWidth = tipWidth;
  } else if (key === 'length' || key === 'waistWidth' || key === 'noseWidth' || key === 'tailWidth') {
    next.sidecutRadius = sidecutRadiusFromWidths(next.length, next.waistWidth, next.noseWidth);
  }

  return next;
}
