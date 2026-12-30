import { describe, expect, it } from 'vitest';
import { generateOutlineDxf } from './dxf';
import { DEFAULT_SPECS } from './specs';
import type { SnowboardSpecs } from '../types';

/** Reads the DXF back as (code, value) pairs and pulls out the polyline vertices and circles. */
function parse(dxf: string) {
  const lines = dxf.trimEnd().split('\n');
  const pairs: [number, string][] = [];
  for (let i = 0; i < lines.length; i += 2) pairs.push([Number(lines[i]), lines[i + 1]]);
  const entities: { type: string; values: Map<number, string> }[] = [];
  for (const [code, value] of pairs) {
    if (code === 0) entities.push({ type: value, values: new Map() });
    else entities.at(-1)?.values.set(code, value);
  }
  const num = (e: { values: Map<number, string> }, code: number) => Number(e.values.get(code));
  return {
    pairs,
    polyline: entities.find((e) => e.type === 'POLYLINE'),
    vertices: entities.filter((e) => e.type === 'VERTEX').map((e) => ({ x: num(e, 10), y: num(e, 20) })),
    circles: entities.filter((e) => e.type === 'CIRCLE').map((e) => ({ x: num(e, 10), y: num(e, 20), r: num(e, 40), layer: e.values.get(8) })),
  };
}

const extent = (values: number[]) => Math.max(...values) - Math.min(...values);

describe('generateOutlineDxf', () => {
  const dxf = parse(generateOutlineDxf(DEFAULT_SPECS));

  it('is a well-formed list of code/value pairs ending in EOF', () => {
    expect(dxf.pairs.every(([code]) => Number.isInteger(code))).toBe(true);
    expect(dxf.pairs.at(-1)).toEqual([0, 'EOF']);
  });

  it('draws one closed polyline the size of the board, in millimetres', () => {
    expect(dxf.polyline?.values.get(70)).toBe('1');
    expect(extent(dxf.vertices.map((v) => v.x))).toBeCloseTo(DEFAULT_SPECS.length * 1000, 3);
    expect(extent(dxf.vertices.map((v) => v.y))).toBeCloseTo(DEFAULT_SPECS.noseWidth * 1000, 0);
  });

  it('is symmetric about the centre line and has no repeated points', () => {
    const ys = dxf.vertices.map((v) => v.y);
    expect(Math.max(...ys)).toBeCloseTo(-Math.min(...ys), 6);
    for (let i = 1; i < dxf.vertices.length; i++) {
      const a = dxf.vertices[i - 1], b = dxf.vertices[i];
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0);
    }
  });

  it('marks all 24 binding inserts on their own layer', () => {
    expect(dxf.circles).toHaveLength(24);
    expect(dxf.circles.every((c) => c.layer === 'INSERTS' && c.r === 3)).toBe(true);
  });

  it('cuts the swallowtail notch into the outline', () => {
    const swallow: SnowboardSpecs = { ...DEFAULT_SPECS, tailShape: 'swallowtail' };
    const { vertices } = parse(generateOutlineDxf(swallow));
    const tail = -swallow.length * 500;
    // On the centre line, the outline sits well inside the tail tip: that's the notch.
    const onCentre = vertices.filter((v) => Math.abs(v.y) < 1e-6);
    expect(Math.min(...onCentre.map((v) => v.x))).toBeGreaterThan(tail + 20);
  });
});
