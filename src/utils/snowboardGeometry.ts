/**
 * Procedural snowboard geometry.
 *
 * Coordinates: x runs along the board (nose is +x, tail is -x), y is up, z is across.
 * The board is centered on x = 0. Everything is in meters.
 */
import type { SnowboardSpecs, TipShape } from '../types';

/** Share of each half of the board covered by the sidecut; the rest is nose or tail. */
const SIDECUT_SHARE = 0.81;
/** How high the very ends of the nose and tail rise off the ground. */
const TIP_KICK_HEIGHT = 0.055;
/** Where the swallowtail notch begins, as a fraction of the way from contact point to tail end. */
const NOTCH_START = 0.4;
/** Sidecut radius reported for an edge that is effectively straight. */
const STRAIGHT_EDGE_RADIUS = 50;
/** Insert pattern: 6 rows x 2 columns per binding, offsets from the pack center. */
const INSERT_ROWS = [-0.1, -0.06, -0.02, 0.02, 0.06, 0.1];
const INSERT_COLUMNS = [-0.02, 0.02];
/** Inserts sit just above the top sheet so they don't z-fight with it. */
const INSERT_LIFT = 0.0003;

const LENGTH_SEGMENTS = 120;
const WIDTH_SEGMENTS = 16;
const NOTCH_OUTLINE_STEPS = 20;

export interface GeometryBufferData {
  positions: Float32Array;
  uvs: Float32Array;
  indices: Uint32Array;
}

export interface SnowboardGeometryResult {
  top: GeometryBufferData;
  bottom: GeometryBufferData;
  sidewall: GeometryBufferData;
}

export interface InsertHole {
  x: number;
  y: number;
  z: number;
  id: string;
}

// ---------------------------------------------------------------------------
// Sidecut relationships (shared with the spec editor)
// ---------------------------------------------------------------------------

/** Distance from the board center to each contact point, where the sidecut meets the tip. */
export function contactPointDistance(length: number): number {
  return (length / 2) * SIDECUT_SHARE;
}

/** Sidecut radius implied by the waist and tip widths (circle through the edge at waist and contact point). */
export function sidecutRadiusFromWidths(length: number, waistWidth: number, tipWidth: number): number {
  const depth = (tipWidth - waistWidth) / 2;
  return depth > 0.0005 ? arcRadius(contactPointDistance(length), depth) : STRAIGHT_EDGE_RADIUS;
}

/** Inverse of sidecutRadiusFromWidths: the tip width a radial sidecut of `radius` gives. */
export function tipWidthFromSidecutRadius(length: number, waistWidth: number, radius: number): number {
  const contact = contactPointDistance(length);
  const r = Math.max(radius, contact); // a circle smaller than half the edge can't span it
  return waistWidth + 2 * (r - Math.sqrt(r * r - contact * contact));
}

/** Radius of the circle that dips `depth` below its ends over a half-chord of `halfChord`. */
function arcRadius(halfChord: number, depth: number): number {
  return (halfChord * halfChord + depth * depth) / (2 * depth);
}

// ---------------------------------------------------------------------------
// Outline and profile
// ---------------------------------------------------------------------------

/** Where the nose and tail begin, shifted with the stance offset. */
function tipBoundaries(specs: SnowboardSpecs) {
  const halfLength = specs.length / 2;
  const contact = halfLength * SIDECUT_SHARE;
  return {
    halfLength,
    contact,
    noseStart: contact + specs.stanceOffset,
    tailStart: -contact + specs.stanceOffset,
  };
}

/** 0 at the nose's start, 1 at the very end of the nose. */
function noseProgress(x: number, halfLength: number, noseStart: number): number {
  return (x - noseStart) / (halfLength - noseStart);
}

/** 0 at the tail's start, 1 at the very end of the tail. */
function tailProgress(x: number, halfLength: number, tailStart: number): number {
  return (tailStart - x) / (tailStart - -halfLength);
}

/** How much of the full tip width remains at progress t (0 to 1) along a nose or tail. */
function tipWidthFactor(t: number, shape: TipShape): number {
  const p = Math.max(0, Math.min(1, t));
  switch (shape) {
    case 'rounded':
      return Math.sqrt(Math.max(0, 1 - p * p)); // quarter ellipse
    case 'blunt':
      return Math.max(0.55, 1.0 - 0.45 * Math.pow(p, 4.0)); // squared-off end with rounded shoulders
    case 'swallowtail':
      return Math.max(0.7, 1.0 - 0.3 * p * p); // stays wide to leave room for the notch
    case 'pintail':
      return Math.max(0, 1.0 - Math.pow(p, 3.2)); // tapers to a point
  }
}

/**
 * Half-width along the sidecut, from the waist (x = 0) to a contact point (|x| = contact),
 * where it reaches exactly half the nose or tail width.
 *
 * - radial: a circular arc (its radius is what the sidecut radius control shows)
 * - progressive: stays narrow longer, then opens up towards the tips
 * - linear: a straight taper
 */
function sidecutHalfWidth(x: number, specs: SnowboardSpecs): number {
  const contact = contactPointDistance(specs.length);
  const waistHalf = specs.waistWidth / 2;
  const depth = (x >= 0 ? specs.noseWidth : specs.tailWidth) / 2 - waistHalf;
  const t = Math.min(1, Math.abs(x) / contact);

  // A tip no wider than the waist has no curve to speak of: taper straight.
  if (depth <= 0 || specs.sidecutType === 'linear') return waistHalf + depth * t;
  if (specs.sidecutType === 'progressive') return waistHalf + depth * t * t * t;

  const radius = arcRadius(contact, depth);
  const along = t * contact;
  return waistHalf + radius - Math.sqrt(radius * radius - along * along);
}

/** Half the board's width at position x along its length. */
export function getHalfWidth(x: number, specs: SnowboardSpecs): number {
  const { halfLength, noseStart, tailStart } = tipBoundaries(specs);

  if (x > noseStart) {
    const t = noseProgress(x, halfLength, noseStart);
    return (specs.noseWidth / 2) * tipWidthFactor(t, specs.noseShape);
  }
  if (x < tailStart) {
    const t = tailProgress(x, halfLength, tailStart);
    return (specs.tailWidth / 2) * tipWidthFactor(t, specs.tailShape);
  }
  return sidecutHalfWidth(x - specs.stanceOffset, specs);
}

/** Height of the board's center line above the ground at position x. */
export function getProfileHeight(x: number, specs: SnowboardSpecs): number {
  const { halfLength, contact, noseStart, tailStart } = tipBoundaries(specs);

  // Nose and tail kick up from the contact points, where every profile is at height 0.
  if (x > noseStart) {
    const t = noseProgress(x, halfLength, noseStart);
    return TIP_KICK_HEIGHT * t * t;
  }
  if (x < tailStart) {
    const t = tailProgress(x, halfLength, tailStart);
    return TIP_KICK_HEIGHT * t * t;
  }

  const localX = x - specs.stanceOffset;
  switch (specs.profileType) {
    case 'camber':
      return specs.camberHeight * Math.cos((Math.PI * localX) / (2 * contact));
    case 'rocker': {
      const t = Math.abs(localX) / contact;
      return specs.camberHeight * (t * t - 1);
    }
    case 'flat':
      return 0;
  }
}

/** Positions of the 24 binding inserts (two 2x6 packs centered on the stance). */
export function generateInsertHoles(specs: SnowboardSpecs): InsertHole[] {
  const packs = [
    { name: 'front', center: specs.stanceOffset + specs.stanceWidth / 2 },
    { name: 'back', center: specs.stanceOffset - specs.stanceWidth / 2 },
  ];

  return packs.flatMap(({ name, center }) =>
    INSERT_ROWS.flatMap((row) =>
      INSERT_COLUMNS.map((column) => {
        const x = center + row;
        return {
          x,
          y: getProfileHeight(x, specs) + specs.thickness / 2 + INSERT_LIFT,
          z: column,
          id: `insert-${name}-${row}-${column}`,
        };
      }),
    ),
  );
}

// ---------------------------------------------------------------------------
// Swallowtail notch
// ---------------------------------------------------------------------------

/** Half width of the notch opening at x, assuming x lies within the notch. */
function notchHalfWidth(x: number, specs: SnowboardSpecs, halfLength: number, tailStart: number): number {
  const t = tailProgress(x, halfLength, tailStart);
  return getHalfWidth(x, specs) * ((t - NOTCH_START) / (1 - NOTCH_START));
}

function isInNotch(x: number, specs: SnowboardSpecs, halfLength: number, tailStart: number): boolean {
  return (
    specs.tailShape === 'swallowtail' &&
    x < specs.stanceOffset &&
    x < tailStart &&
    tailProgress(x, halfLength, tailStart) > NOTCH_START
  );
}

/**
 * Points along the notch edge, from the tail end to the inside corner of the V.
 * Each point gives x and the notch's half width there. Used for the sidewall and the 2D drawing.
 */
export function swallowtailNotchEdge(specs: SnowboardSpecs, steps = NOTCH_OUTLINE_STEPS) {
  const { halfLength, tailStart } = tipBoundaries(specs);
  const notchCornerX = tailStart - NOTCH_START * (tailStart + halfLength);
  const points: { x: number; halfWidth: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = -halfLength + (i / steps) * (notchCornerX - -halfLength);
    points.push({ x, halfWidth: notchHalfWidth(x, specs, halfLength, tailStart) });
  }
  return points;
}

/**
 * The board seen from above as one closed loop, in meters: x runs along the board
 * (nose at +x), y across it. Goes nose to tail along one edge, round the swallowtail
 * notch if there is one, then back along the other edge. The loop is not explicitly
 * closed, and the tips can repeat a point.
 *
 * Each edge gets `steps` evenly spaced points. With a `tolerance` (meters), extra points
 * are added wherever a straight segment would stray further than that from the curve,
 * which matters near rounded tips, where the edge turns vertical.
 */
export function boardOutline(specs: SnowboardSpecs, steps: number, tolerance?: number): { x: number; y: number }[] {
  const halfLength = specs.length / 2;
  const edge = (fromX: number) => {
    const xs: number[] = [];
    for (let i = 0; i <= steps; i++) xs.push(fromX - (i / steps) * (2 * fromX));
    return tolerance ? refine(xs, (x) => getHalfWidth(x, specs), tolerance) : xs;
  };

  const points = edge(halfLength).map((x) => ({ x, y: getHalfWidth(x, specs) }));
  if (specs.tailShape === 'swallowtail') {
    const notch = swallowtailNotchEdge(specs, tolerance ? 200 : NOTCH_OUTLINE_STEPS);
    for (const p of notch) points.push({ x: p.x, y: p.halfWidth });
    for (const p of [...notch].reverse()) points.push({ x: p.x, y: -p.halfWidth });
  }
  for (const x of edge(-halfLength)) points.push({ x, y: -getHalfWidth(x, specs) });
  return points;
}

/** Bisects intervals of `xs` until f's midpoint is within `tolerance` of the straight chord. */
function refine(xs: number[], f: (x: number) => number, tolerance: number): number[] {
  const out = [xs[0]];
  const split = (a: number, b: number, depth: number) => {
    const mid = (a + b) / 2;
    if (depth < 40 && Math.abs(f(mid) - (f(a) + f(b)) / 2) > tolerance) {
      split(a, mid, depth + 1);
      split(mid, b, depth + 1);
    } else {
      out.push(b);
    }
  };
  for (let i = 1; i < xs.length; i++) split(xs[i - 1], xs[i], 0);
  return out;
}

// ---------------------------------------------------------------------------
// Mesh generation
// ---------------------------------------------------------------------------

/** x of the i-th cross section. Cosine spacing puts more sections near the tips, where the outline curves most. */
function sectionX(i: number, halfLength: number): number {
  const angle = Math.PI - (i / (LENGTH_SEGMENTS - 1)) * Math.PI;
  return Math.cos(angle) * halfLength;
}

/**
 * Builds the top sheet or base as a grid of LENGTH_SEGMENTS x WIDTH_SEGMENTS vertices.
 * The graphic is stretched over the board's full length and widest point.
 */
function buildSheet(specs: SnowboardSpecs, side: 'top' | 'bottom', flatten: boolean): GeometryBufferData {
  const { halfLength, tailStart } = tipBoundaries(specs);
  const maxWidth = Math.max(specs.noseWidth, specs.tailWidth);
  const yOffset = side === 'top' ? specs.thickness / 2 : -specs.thickness / 2;
  const halfColumns = Math.floor(WIDTH_SEGMENTS / 2);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < LENGTH_SEGMENTS; i++) {
    const x = sectionX(i, halfLength);
    const u = x / specs.length + 0.5;
    const halfWidth = getHalfWidth(x, specs);
    const y = (flatten ? 0 : getProfileHeight(x, specs)) + yOffset;
    const inNotch = isInNotch(x, specs, halfLength, tailStart);
    const notchHalf = inNotch ? notchHalfWidth(x, specs, halfLength, tailStart) : 0;

    for (let j = 0; j < WIDTH_SEGMENTS; j++) {
      let z: number;
      if (inNotch) {
        // Spread each half of the row between the notch edge and the board edge.
        const v = j / (WIDTH_SEGMENTS - 1) - 0.5; // -0.5 to 0.5
        const innermost = 0.5 / (WIDTH_SEGMENTS - 1);
        const spread = Math.max(0, Math.min(1, (Math.abs(v) - innermost) / (0.5 - innermost)));
        z = (v >= 0 ? 1 : -1) * (notchHalf + spread * (halfWidth - notchHalf));
      } else {
        // Two halves meeting at the center line, so the notch can later split them apart.
        const v = j < halfColumns ? -0.5 * (1 - j / (halfColumns - 1)) : 0.5 * ((j - halfColumns) / (halfColumns - 1));
        z = v * 2 * halfWidth;
      }
      positions.push(x, y, z);
      // The right edge of the graphic goes to the nose on both sides. Its top edge goes to
      // opposite rails, because the base is seen from below; otherwise lettering reads backwards.
      const acrossBoard = z / maxWidth;
      uvs.push(u, side === 'top' ? 0.5 - acrossBoard : 0.5 + acrossBoard);
    }
  }

  // The faces between the two center columns are left out where the notch is cut.
  const notchColumn = halfColumns - 1;
  for (let i = 0; i < LENGTH_SEGMENTS - 1; i++) {
    const rowCut =
      isInNotch(sectionX(i, halfLength), specs, halfLength, tailStart) ||
      isInNotch(sectionX(i + 1, halfLength), specs, halfLength, tailStart);
    for (let j = 0; j < WIDTH_SEGMENTS - 1; j++) {
      if (rowCut && j === notchColumn) continue;
      const a = i * WIDTH_SEGMENTS + j;
      const b = a + 1;
      const c = a + WIDTH_SEGMENTS;
      const d = c + 1;
      // Opposite winding on the base so both faces point outward.
      if (side === 'top') indices.push(a, b, d, a, d, c);
      else indices.push(a, d, b, a, c, d);
    }
  }

  return { positions: new Float32Array(positions), uvs: new Float32Array(uvs), indices: new Uint32Array(indices) };
}

/** Builds the sidewall by extruding the board's outline by its thickness. */
function buildSidewall(specs: SnowboardSpecs, flatten: boolean): GeometryBufferData {
  const halfLength = specs.length / 2;
  const height = (x: number) => (flatten ? 0 : getProfileHeight(x, specs));
  const outline: { x: number; z: number }[] = [];

  // Right edge from tail to nose, then left edge back to the tail.
  for (let i = 0; i < LENGTH_SEGMENTS; i++) {
    const x = sectionX(i, halfLength);
    outline.push({ x, z: getHalfWidth(x, specs) });
  }
  for (let i = LENGTH_SEGMENTS - 1; i >= 0; i--) {
    const x = sectionX(i, halfLength);
    outline.push({ x, z: -getHalfWidth(x, specs) });
  }
  // Swallowtail: into the notch along its left edge and back out along its right edge.
  if (specs.tailShape === 'swallowtail') {
    const notch = swallowtailNotchEdge(specs);
    for (const p of notch) outline.push({ x: p.x, z: -p.halfWidth });
    for (const p of [...notch].reverse()) outline.push({ x: p.x, z: p.halfWidth });
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  outline.forEach(({ x, z }, p) => {
    const y = height(x);
    positions.push(x, y + specs.thickness / 2, z, x, y - specs.thickness / 2, z);
    uvs.push(p / (outline.length - 1), 1, p / (outline.length - 1), 0);
  });
  for (let p = 0; p < outline.length; p++) {
    const top = 2 * p;
    const bottom = top + 1;
    const nextTop = 2 * ((p + 1) % outline.length); // wrap around to close the loop
    const nextBottom = nextTop + 1;
    indices.push(top, nextBottom, bottom, top, nextTop, nextBottom);
  }

  return { positions: new Float32Array(positions), uvs: new Float32Array(uvs), indices: new Uint32Array(indices) };
}

/** Vertex data for the top sheet, base and sidewall. `flatten` ignores camber/rocker and tip kick. */
export function generateSnowboardGeometry(specs: SnowboardSpecs, flatten = false): SnowboardGeometryResult {
  return {
    top: buildSheet(specs, 'top', flatten),
    bottom: buildSheet(specs, 'bottom', flatten),
    sidewall: buildSidewall(specs, flatten),
  };
}
