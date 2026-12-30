import type { SnowboardSpecs } from '../types';
import { boardOutline, generateInsertHoles } from './snowboardGeometry';

/** Evenly spaced points per edge, refined until no segment strays more than 0.01 mm from the curve. */
const OUTLINE_STEPS = 400;
const OUTLINE_TOLERANCE = 0.00001;
/** Insert holes are marked with circles the size of an M6 bolt; set the real drill size in CAM. */
const INSERT_MARK_DIAMETER_MM = 6;

const mm = (meters: number) => (meters * 1000).toFixed(3);

/** DXF is a list of (group code, value) pairs, one per line. */
const pairs = (...items: (string | number)[]) => items.join('\n');

/**
 * The board outline as a 1:1 DXF in millimetres, for CNC routers, laser cutters and CAD.
 *
 * - Layer OUTLINE: one closed polyline, nose pointing to +X, centred on the origin.
 * - Layer INSERTS: a circle at each binding insert.
 *
 * Written as AutoCAD R12 (the most widely readable flavour of DXF).
 */
export function generateOutlineDxf(specs: SnowboardSpecs): string {
  const outline = boardOutline(specs, OUTLINE_STEPS, OUTLINE_TOLERANCE).filter(
    // Drop repeats (the tip of each edge meets the next), which CAM tools flag as zero-length segments.
    (p, i, all) => i === 0 || Math.hypot(p.x - all[i - 1].x, p.y - all[i - 1].y) > 1e-7,
  );

  const vertices = outline.map((p) => pairs(0, 'VERTEX', 8, 'OUTLINE', 10, mm(p.x), 20, mm(p.y), 30, 0));
  const inserts = generateInsertHoles(specs).map((hole) =>
    pairs(0, 'CIRCLE', 8, 'INSERTS', 10, mm(hole.x), 20, mm(-hole.z), 30, 0, 40, (INSERT_MARK_DIAMETER_MM / 2).toFixed(3)),
  );

  return [
    pairs(0, 'SECTION', 2, 'HEADER'),
    pairs(9, '$ACADVER', 1, 'AC1009'),
    pairs(9, '$INSUNITS', 70, 4), // millimetres
    pairs(0, 'ENDSEC'),

    pairs(0, 'SECTION', 2, 'TABLES'),
    pairs(0, 'TABLE', 2, 'LTYPE', 70, 1),
    pairs(0, 'LTYPE', 2, 'CONTINUOUS', 70, 0, 3, 'Solid line', 72, 65, 73, 0, 40, '0.0'),
    pairs(0, 'ENDTAB'),
    pairs(0, 'TABLE', 2, 'LAYER', 70, 2),
    pairs(0, 'LAYER', 2, 'OUTLINE', 70, 0, 62, 7, 6, 'CONTINUOUS'),
    pairs(0, 'LAYER', 2, 'INSERTS', 70, 0, 62, 1, 6, 'CONTINUOUS'),
    pairs(0, 'ENDTAB'),
    pairs(0, 'ENDSEC'),

    pairs(0, 'SECTION', 2, 'ENTITIES'),
    pairs(0, 'POLYLINE', 8, 'OUTLINE', 66, 1, 10, 0, 20, 0, 30, 0, 70, 1), // 70=1: closed
    ...vertices,
    pairs(0, 'SEQEND', 8, 'OUTLINE'),
    ...inserts,
    pairs(0, 'ENDSEC'),
    pairs(0, 'EOF'),
  ].join('\n') + '\n';
}
