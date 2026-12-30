import { describe, expect, it } from 'vitest';
import { DEFAULT_SPECS, MIN_TIP_FLARE, SPEC_FIELDS, applySpecChange, isWithinRange, parseSpecInput } from './specs';
import { sidecutRadiusFromWidths } from './snowboardGeometry';

const range = (min: number, max: number, steps = 12) =>
  Array.from({ length: steps + 1 }, (_, i) => min + (i / steps) * (max - min));

describe('default board', () => {
  it('shows the sidecut radius its widths really have', () => {
    const { length, waistWidth, noseWidth, sidecutRadius } = DEFAULT_SPECS;
    expect(sidecutRadius).toBe(sidecutRadiusFromWidths(length, waistWidth, noseWidth));
  });
});

describe('tip width limits', () => {
  it('allows 26 to 34 cm', () => {
    for (const field of [SPEC_FIELDS.noseWidth, SPEC_FIELDS.tailWidth]) {
      expect(field.min).toBe(0.26);
      expect(field.max).toBe(0.34);
    }
  });

  it('keeps narrowed tips wider than the waist', () => {
    const wide = applySpecChange(DEFAULT_SPECS, 'waistWidth', 0.27);
    expect(applySpecChange(wide, 'noseWidth', 0.26).noseWidth).toBeCloseTo(0.28, 12);
    expect(applySpecChange(wide, 'tailWidth', 0.26).tailWidth).toBeCloseTo(0.28, 12);
  });

  it('pushes narrow tips out when the waist is widened', () => {
    const narrow = applySpecChange(applySpecChange(DEFAULT_SPECS, 'noseWidth', 0.26), 'tailWidth', 0.265);
    const next = applySpecChange(narrow, 'waistWidth', 0.27);
    expect(next.noseWidth).toBeCloseTo(0.27 + MIN_TIP_FLARE, 12);
    expect(next.tailWidth).toBeCloseTo(0.27 + MIN_TIP_FLARE, 12);
  });

  it('keeps tips in range, and the radius true to them, for every length, waist and radius', () => {
    const { length, waistWidth, sidecutRadius, noseWidth } = SPEC_FIELDS;
    for (const l of range(length.min, length.max)) {
      for (const w of range(waistWidth.min, waistWidth.max)) {
        for (const r of range(sidecutRadius.min, sidecutRadius.max)) {
          const next = applySpecChange({ ...DEFAULT_SPECS, length: l, waistWidth: w }, 'sidecutRadius', r);
          expect(next.noseWidth).toBeGreaterThanOrEqual(noseWidth.min);
          expect(next.noseWidth).toBeLessThanOrEqual(noseWidth.max);
          expect(next.noseWidth - w).toBeGreaterThanOrEqual(MIN_TIP_FLARE - 1e-12);
          expect(next.tailWidth).toBe(next.noseWidth);
          expect(next.sidecutRadius).toBeCloseTo(sidecutRadiusFromWidths(l, w, next.noseWidth), 6);
        }
      }
    }
  });
});

describe('typing in a number box', () => {
  it('follows only values within range', () => {
    const { noseWidth, waistWidth } = SPEC_FIELDS;
    expect(['2', '26', '30.5', '34'].map((t) => isWithinRange(noseWidth, t))).toEqual([false, true, true, true]);
    expect(['', 'abc', '255', '27.1'].some((t) => isWithinRange(waistWidth, t))).toBe(false);
  });

  it('clamps the final value', () => {
    expect(parseSpecInput(SPEC_FIELDS.noseWidth, '99')).toBe(0.34);
    expect(parseSpecInput(SPEC_FIELDS.noseWidth, '')).toBe(0.26);
  });
});
