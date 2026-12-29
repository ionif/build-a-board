import { memo } from 'react';
import styled from 'styled-components';
import { mobile } from '../../styles/media';
import type { SnowboardSpecs } from '../../types';
import {
  contactPointDistance,
  generateInsertHoles,
  getHalfWidth,
  getProfileHeight,
  swallowtailNotchEdge,
} from '../../utils/snowboardGeometry';

// Drawing coordinates. Both views share the horizontal scale; the top view keeps true
// proportions, and the side view exaggerates height so a few millimetres of camber show.
const SVG_WIDTH = 365;
const PADDING_X = 32;
const CENTER_X = 180;
const TOP_VIEW_HEIGHT = 128;
const TOP_CENTER_Y = 58;
const SIDE_VIEW_HEIGHT = 84;
const SIDE_GROUND_Y = 42;
const SIDE_HEIGHT_SCALE = 480;
const OUTLINE_STEPS = 120;

const MUTED_LINE = 'rgba(255, 255, 255, 0.2)';
const TICK_LINE = 'rgba(255, 255, 255, 0.4)';

/** Points evenly spaced along the board from `fromX` to `-fromX`. */
function sweep(fromX: number, toPoint: (x: number) => [number, number]): string[] {
  const points: string[] = [];
  for (let i = 0; i <= OUTLINE_STEPS; i++) {
    const x = fromX - (i / OUTLINE_STEPS) * (2 * fromX);
    const [px, py] = toPoint(x);
    points.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return points;
}

const closedPath = (...runs: string[][]) => `M ${runs.map((run) => run.join(' L ')).join(' L ')} Z`;

/** Live top and side blueprints of the board, shown in the inquiry form. Redrawn only when the specs change. */
export const Schematics = memo(function Schematics({ specs }: { specs: SnowboardSpecs }) {
  const { length, waistWidth, noseWidth, tailWidth, profileType, camberHeight, thickness, noseShape } = specs;
  const halfLength = length / 2;
  const scale = (SVG_WIDTH - 2 * PADDING_X) / length;
  const toPx = (x: number) => CENTER_X + x * scale;

  // Top view outline: along one edge from nose to tail, round the swallowtail notch if
  // there is one, then back along the other edge.
  const upperEdge = sweep(halfLength, (x) => [toPx(x), TOP_CENTER_Y - getHalfWidth(x, specs) * scale]);
  const lowerEdge = sweep(-halfLength, (x) => [toPx(x), TOP_CENTER_Y + getHalfWidth(x, specs) * scale]);
  const runs = [upperEdge];
  if (specs.tailShape === 'swallowtail') {
    const notch = swallowtailNotchEdge(specs);
    const toPoint = (p: { x: number; halfWidth: number }, sign: number) =>
      `${toPx(p.x).toFixed(1)},${(TOP_CENTER_Y + sign * p.halfWidth * scale).toFixed(1)}`;
    runs.push([...notch.map((p) => toPoint(p, -1)), ...[...notch].reverse().map((p) => toPoint(p, 1))]);
  }
  runs.push(lowerEdge);
  const outlinePath = closedPath(...runs);

  // Side view: the top surface from tail to nose, then the base back again.
  const sideY = (y: number) => SIDE_GROUND_Y - y * SIDE_HEIGHT_SCALE;
  const topSurface = sweep(-halfLength, (x) => [toPx(x), sideY(getProfileHeight(x, specs) + thickness / 2)]);
  const baseSurface = sweep(halfLength, (x) => [toPx(x), sideY(getProfileHeight(x, specs) - thickness / 2)]);
  const profilePath = closedPath(topSurface, baseSurface);
  const baseCenterY = sideY(getProfileHeight(0, specs) - thickness / 2);

  const contact = contactPointDistance(length);
  const tailTipPx = CENTER_X - halfLength * scale;
  const noseTipPx = CENTER_X + halfLength * scale;

  return (
    <Wrapper>
      <Card>
        <CardHeader>
          <CardTitle>Top Profile View (Symmetrical Outline)</CardTitle>
          <CardSubtitle>Showing sidecut and tip shaping</CardSubtitle>
        </CardHeader>

        <Drawing>
          <svg width="100%" height="100%" viewBox={`0 0 ${SVG_WIDTH} ${TOP_VIEW_HEIGHT}`}>
            <pattern id="grid" width="15" height="15" patternUnits="userSpaceOnUse">
              <path d="M 15 0 L 0 0 0 15" fill="none" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="1" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#grid)" rx="6" />

            {/* Center line and waist line */}
            <line x1="12" y1={TOP_CENTER_Y} x2={SVG_WIDTH - 12} y2={TOP_CENTER_Y} stroke="rgba(156, 163, 175, 0.15)" strokeWidth="1.2" strokeDasharray="4,4" />
            <line x1={CENTER_X} y1="10" x2={CENTER_X} y2={TOP_CENTER_Y + 45} stroke="rgba(156, 163, 175, 0.12)" strokeWidth="1.2" strokeDasharray="3,3" />

            <path d={outlinePath} fill="rgba(36, 74, 115, 0.15)" stroke="var(--accent-color)" strokeWidth="1.6" strokeLinejoin="round" />

            {generateInsertHoles(specs).map((hole) => (
              <circle
                key={hole.id}
                cx={toPx(hole.x)}
                cy={TOP_CENTER_Y + hole.z * scale}
                r="1.1"
                fill="none"
                stroke="rgba(255, 255, 255, 0.4)"
                strokeWidth="0.7"
              />
            ))}

            <WidthMarker x={toPx(contact)} halfWidth={getHalfWidth(contact, specs) * scale} label={`N: ${(noseWidth * 100).toFixed(1)}`} />
            <WidthMarker x={CENTER_X} halfWidth={(waistWidth / 2) * scale} label={`W: ${(waistWidth * 100).toFixed(1)}`} isWaist />
            <WidthMarker x={toPx(-contact)} halfWidth={getHalfWidth(-contact, specs) * scale} label={`T: ${(tailWidth * 100).toFixed(1)}`} />

            {/* Overall length */}
            <g>
              <line x1={tailTipPx} y1="114" x2={noseTipPx} y2="114" stroke="rgba(255, 255, 255, 0.35)" strokeWidth="1.2" />
              <line x1={tailTipPx} y1="110" x2={tailTipPx} y2="118" stroke="rgba(255, 255, 255, 0.5)" strokeWidth="1.5" />
              <line x1={noseTipPx} y1="110" x2={noseTipPx} y2="118" stroke="rgba(255, 255, 255, 0.5)" strokeWidth="1.5" />
              <rect x="142" y="108" width="76" height="12" rx="3" fill="var(--bg-secondary)" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="0.8" />
              <text x={CENTER_X} y="117.5" fontFamily="var(--font-sans)" fontSize="8.5px" fontWeight="700" fill="var(--text-main)" textAnchor="middle">
                Length: {(length * 100).toFixed(0)} cm
              </text>
            </g>
          </svg>
        </Drawing>
      </Card>

      <SideViewCard>
        <CardHeader>
          <CardTitle>Side Camber View (Vertical Profile)</CardTitle>
          <CardSubtitle>Exaggerated vertical curve for readability</CardSubtitle>
        </CardHeader>

        <Drawing>
          <svg width="100%" height="100%" viewBox={`0 0 ${SVG_WIDTH} ${SIDE_VIEW_HEIGHT}`}>
            <rect width="100%" height="100%" fill="url(#grid)" rx="6" />

            <line x1="12" y1={SIDE_GROUND_Y} x2={SVG_WIDTH - 12} y2={SIDE_GROUND_Y} stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1" strokeDasharray="4,4" />
            <text x="20" y={SIDE_GROUND_Y - 4} fontFamily="var(--font-mono)" fontSize="7px" fontWeight="600" fill="rgba(156, 163, 175, 0.3)">
              GROUND REF
            </text>

            <path d={profilePath} fill="rgba(36, 74, 115, 0.2)" stroke="#60a5fa" strokeWidth="1.6" strokeLinejoin="round" />

            {/* Camber rise (or rocker dip) at the middle of the board */}
            {profileType !== 'flat' && (
              <g>
                <line x1={CENTER_X} y1={SIDE_GROUND_Y} x2={CENTER_X} y2={baseCenterY} stroke="rgba(96, 165, 250, 0.5)" strokeWidth="1.2" strokeDasharray="1,1" />
                <circle cx={CENTER_X} cy={SIDE_GROUND_Y} r="2" fill="rgba(255, 255, 255, 0.6)" />
                <circle cx={CENTER_X} cy={baseCenterY} r="2" fill="#60a5fa" />
              </g>
            )}

            <g>
              <rect x="120" y="63" width="120" height="14" rx="4" fill="var(--bg-tertiary)" stroke="var(--border-color)" strokeWidth="1" />
              <text x={CENTER_X} y="73" fontFamily="var(--font-sans)" fontSize="8.5px" fontWeight="700" fill="var(--text-main)" textAnchor="middle">
                {profileType.toUpperCase()}: {profileType === 'flat' ? '0.0' : (camberHeight * 1000).toFixed(1)} mm
              </text>
            </g>

            <text x={SVG_WIDTH - 20} y="20" fontFamily="var(--font-mono)" fontSize="7.5px" fontWeight="600" fill="var(--text-muted)" textAnchor="end">
              Thickness: {(thickness * 1000).toFixed(1)} mm
            </text>
            <text x="20" y="20" fontFamily="var(--font-mono)" fontSize="7.5px" fontWeight="600" fill="var(--text-muted)">
              Nose Shape: {noseShape.toUpperCase()}
            </text>
          </svg>
        </Drawing>
      </SideViewCard>
    </Wrapper>
  );
});

interface WidthMarkerProps {
  x: number;
  halfWidth: number;
  label: string;
  /** The waist label sits on the center line with an accent border; the tip labels sit above the board. */
  isWaist?: boolean;
}

/** A dashed line across the board with end ticks and a value badge. */
function WidthMarker({ x, halfWidth, label, isWaist = false }: WidthMarkerProps) {
  const top = TOP_CENTER_Y - halfWidth;
  const bottom = TOP_CENTER_Y + halfWidth;

  return (
    <g>
      <line x1={x} y1={top} x2={x} y2={bottom} stroke={MUTED_LINE} strokeWidth="1" strokeDasharray="2,2" />
      <line x1={x - 4} y1={top} x2={x + 4} y2={top} stroke={TICK_LINE} strokeWidth="1.2" />
      <line x1={x - 4} y1={bottom} x2={x + 4} y2={bottom} stroke={TICK_LINE} strokeWidth="1.2" />
      {isWaist ? (
        <>
          <rect x={x - 26} y={TOP_CENTER_Y - 6} width="52" height="12" rx="3" fill="var(--bg-tertiary)" stroke="var(--accent-color)" strokeWidth="1" />
          <text x={x} y={TOP_CENTER_Y + 2.5} fontFamily="var(--font-mono)" fontSize="8px" fontWeight="800" fill="var(--text-main)" textAnchor="middle">
            {label}
          </text>
        </>
      ) : (
        <>
          <rect x={x - 26} y={top - 14} width="52" height="11" rx="3" fill="var(--bg-tertiary)" stroke="var(--border-color)" strokeWidth="0.8" />
          <text x={x} y={top - 5} fontFamily="var(--font-mono)" fontSize="7.8px" fontWeight="700" fill="var(--text-main)" textAnchor="middle">
            {label}
          </text>
        </>
      )}
    </g>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
`;

const Card = styled.div`
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 14px;
  box-shadow: inset 0 1px 3px rgba(255, 255, 255, 0.02);
  transition: all 0.2s ease;

  ${mobile} {
    padding: 10px;
  }
`;

const SideViewCard = styled(Card)`
  margin-top: 12px;
`;

const CardHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 10px;

  ${mobile} {
    margin-bottom: 6px;
  }
`;

const CardTitle = styled.span`
  font-size: 12px;
  font-weight: 700;
  color: var(--text-main);
  letter-spacing: 0.3px;

  ${mobile} {
    font-size: 11px;
  }
`;

const CardSubtitle = styled.span`
  font-size: 10px;
  color: var(--text-muted);

  ${mobile} {
    font-size: 9px;
  }
`;

const Drawing = styled.div`
  width: 100%;
  aspect-ratio: auto;
  background-color: #0b0c0e;
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-radius: 6px;
  overflow: hidden;
  display: flex;
`;
