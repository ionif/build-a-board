import { describe, expect, it } from 'vitest';
import {
  contactPointDistance,
  generateInsertHoles,
  generateSnowboardGeometry,
  getHalfWidth,
  getProfileHeight,
  sidecutRadiusFromWidths,
} from './snowboardGeometry';
import { DEFAULT_SPECS } from './specs';
import type { SnowboardSpecs } from '../types';

const base: SnowboardSpecs = {
  length: 1.55,
  waistWidth: 0.25,
  noseWidth: 0.3,
  tailWidth: 0.3,
  profileType: 'camber',
  camberHeight: 0.008,
  noseShape: 'rounded',
  tailShape: 'rounded',
  thickness: 0.006,
  stanceWidth: 0.5334,
  stanceOffset: 0,
  sidecutType: 'radial',
  sidecutRadius: 7.5,
};

const contactPoint = (specs: SnowboardSpecs) => (specs.length / 2) * 0.81;

describe('outline', () => {
  it('is waist-wide in the middle and tip-wide at the contact points', () => {
    expect(getHalfWidth(0, base) * 2).toBeCloseTo(base.waistWidth, 9);
    expect(getHalfWidth(contactPoint(base), base) * 2).toBeLessThanOrEqual(base.noseWidth);
    expect(getHalfWidth(contactPoint(base), base) * 2).toBeGreaterThan(base.waistWidth);
  });

  it('narrows to a point at the end of a pintail', () => {
    const pintail = { ...base, noseShape: 'pintail' as const };
    expect(getHalfWidth(pintail.length / 2, pintail)).toBeCloseTo(0, 9);
  });

  it('is symmetric for a twin', () => {
    for (const x of [0.1, 0.3, 0.6, 0.75]) {
      expect(getHalfWidth(x, base)).toBeCloseTo(getHalfWidth(-x, base), 12);
    }
  });
});

describe('profile', () => {
  it('rises in the middle for camber and sinks for rocker', () => {
    expect(getProfileHeight(0, base)).toBeCloseTo(base.camberHeight, 12);
    expect(getProfileHeight(0, { ...base, profileType: 'rocker' })).toBeCloseTo(-base.camberHeight, 12);
    expect(getProfileHeight(0, { ...base, profileType: 'flat' })).toBe(0);
  });

  it('touches the ground at the contact points and kicks up at the tips', () => {
    expect(getProfileHeight(contactPoint(base), base)).toBeCloseTo(0, 9);
    expect(getProfileHeight(base.length / 2, base)).toBeCloseTo(0.055, 9);
  });
});

describe('mesh', () => {
  it('builds matching top, base and sidewall meshes', () => {
    const { top, bottom, sidewall } = generateSnowboardGeometry(base);
    expect(top.positions.length).toBe(bottom.positions.length);
    expect(top.indices.length).toBe(bottom.indices.length);
    expect(sidewall.positions.length).toBeGreaterThan(0);
    const xs = top.positions.filter((_, i) => i % 3 === 0);
    expect(Math.min(...xs)).toBeCloseTo(-base.length / 2, 6);
    expect(Math.max(...xs)).toBeCloseTo(base.length / 2, 6);
  });

  it('cuts the swallowtail notch out of the sheets', () => {
    const rounded = generateSnowboardGeometry(base);
    const swallow = generateSnowboardGeometry({ ...base, tailShape: 'swallowtail' });
    expect(swallow.top.indices.length).toBeLessThan(rounded.top.indices.length);
  });
});

describe('inserts', () => {
  it('places two 2x6 packs around the stance', () => {
    const holes = generateInsertHoles({ ...base, stanceOffset: -0.02 });
    expect(holes).toHaveLength(24);
    const xs = holes.map((h) => h.x);
    const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
    expect(mid).toBeCloseTo(-0.02, 9);
    expect(new Set(holes.map((h) => h.id)).size).toBe(24);
  });
});

describe('sidecut reaches the set widths', () => {
  const contact = contactPointDistance(DEFAULT_SPECS.length);

  it.each(['radial', 'progressive', 'linear'] as const)('%s: full nose and tail width at the contact points', (sidecutType) => {
    const specs = { ...DEFAULT_SPECS, sidecutType, noseWidth: 0.31, tailWidth: 0.295 };
    expect(getHalfWidth(contact, specs) * 2).toBeCloseTo(0.31, 12);
    expect(getHalfWidth(-contact, specs) * 2).toBeCloseTo(0.295, 12);
    expect(getHalfWidth(0, specs) * 2).toBeCloseTo(specs.waistWidth, 12);
  });

  it('radial: the edge is a circle with the sidecut radius the controls show', () => {
    const specs = { ...DEFAULT_SPECS, sidecutRadius: sidecutRadiusFromWidths(DEFAULT_SPECS.length, DEFAULT_SPECS.waistWidth, DEFAULT_SPECS.noseWidth) };
    const r = specs.sidecutRadius;
    const centreY = specs.waistWidth / 2 + r; // centre of the circle, straight out from the waist
    for (let i = 0; i <= 20; i++) {
      const x = (i / 20) * contact;
      expect(Math.hypot(x, centreY - getHalfWidth(x, specs))).toBeCloseTo(r, 9);
    }
  });
});

it('treats an almost straight edge as a 50 m radius', () => {
  expect(sidecutRadiusFromWidths(1.55, 0.25, 0.2505)).toBe(50);
});

it.each([
  ['top', 1],
  ['bottom', -1],
] as const)('shows the %s graphic the right way round from outside the board', (side, outward) => {
  const { positions, uvs, indices } = generateSnowboardGeometry(DEFAULT_SPECS, true)[side];
  const x = (i: number) => positions[i * 3];
  const z = (i: number) => positions[i * 3 + 2];
  const u = (i: number) => uvs[i * 2];
  const v = (i: number) => uvs[i * 2 + 1];
  // Compare every triangle on screen with its piece of the graphic: opposite areas would mean mirrored.
  // Seen from above, z points down the screen; seen from below, it points up.
  let mirrored = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3);
    const screenArea = -outward * ((x(b) - x(a)) * (z(c) - z(a)) - (x(c) - x(a)) * (z(b) - z(a)));
    const graphicArea = (u(b) - u(a)) * (v(c) - v(a)) - (u(c) - u(a)) * (v(b) - v(a));
    if (screenArea * graphicArea < -1e-12) mirrored++;
  }
  expect(mirrored).toBe(0);
  expect(u(indices[indices.length - 1])).toBeGreaterThan(0.9); // right edge of the graphic at the nose (+x)
});
