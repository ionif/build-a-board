import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { getHalfWidth, getProfileHeight } from '../utils/snowboardGeometry';
import type { SnowboardSpecs } from '../utils/snowboardGeometry';

interface SnowboardSchematicsProps {
  specs: SnowboardSpecs;
}

export function SnowboardSchematics({ specs }: SnowboardSchematicsProps) {
  const { length, waistWidth, noseWidth, tailWidth, profileType, camberHeight, thickness, noseShape } = specs;

  // Horizontal dimension configurations
  const svgWidth = 365;
  const paddingX = 32;
  const boardRenderWidth = svgWidth - 2 * paddingX; // 301px representing full length
  const scaleX = boardRenderWidth / length;

  // --- TOP VIEW (OUTLINE) PATHS ---
  const { topOutlinePath, topCenterY, nosePx, waistPx, tailPx, noseHwPx, waistHwPx, tailHwPx } = useMemo(() => {
    const centerY = 58;
    
    // We scale width with the same horizontal scaleX so it maintains a realistic 1:1 proportion,
    // but we can slightly boost it if it is too narrow. A 1:1 proportion is amazing for blueprints!
    const scaleZ = scaleX;

    const steps = 120;
    const topPoints: string[] = [];
    const bottomPoints: string[] = [];
    const notchPoints: string[] = [];

    // 1. Generate top edge points (from nose tip at length/2 to tail tip at -length/2)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (length / 2) - t * length;
      const hw = getHalfWidth(x, specs);
      const px = 180 + x * scaleX;
      const py = centerY - hw * scaleZ;
      topPoints.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }

    // Swallowtail notch points
    if (specs.tailShape === 'swallowtail') {
      const halfLen = length / 2;
      const tipStart = halfLen * 0.81;
      const tipStart_back = -tipStart + specs.stanceOffset;
      const x_notch_start = tipStart_back - 0.4 * (tipStart_back + halfLen);

      // Inward notch curve (from tail tip -halfLen to x_notch_start)
      const notchSteps = 20;
      for (let i = 0; i <= notchSteps; i++) {
        const u_notch = i / notchSteps;
        const x = -halfLen + u_notch * (x_notch_start - (-halfLen));
        const hw = getHalfWidth(x, specs);
        const t = (tipStart_back - x) / (tipStart_back - (-halfLen));
        const t_notch = (t - 0.4) / 0.6;
        const notchHalfWidth = hw * 1.0 * t_notch;
        
        const px = 180 + x * scaleX;
        const py = centerY - notchHalfWidth * scaleZ;
        notchPoints.push(`${px.toFixed(1)},${py.toFixed(1)}`);
      }

      // Outward notch curve (from x_notch_start back to tail tip -halfLen)
      for (let i = notchSteps; i >= 0; i--) {
        const u_notch = i / notchSteps;
        const x = -halfLen + u_notch * (x_notch_start - (-halfLen));
        const hw = getHalfWidth(x, specs);
        const t = (tipStart_back - x) / (tipStart_back - (-halfLen));
        const t_notch = (t - 0.4) / 0.6;
        const notchHalfWidth = hw * 1.0 * t_notch;
        
        const px = 180 + x * scaleX;
        const py = centerY + notchHalfWidth * scaleZ;
        notchPoints.push(`${px.toFixed(1)},${py.toFixed(1)}`);
      }
    }

    // 2. Generate bottom edge points (from tail tip at -length/2 back to nose tip at length/2)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (-length / 2) + t * length;
      const hw = getHalfWidth(x, specs);
      const px = 180 + x * scaleX;
      const py = centerY + hw * scaleZ;
      bottomPoints.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }

    const outlineD = specs.tailShape === 'swallowtail'
      ? `M ${topPoints.join(' L ')} L ${notchPoints.join(' L ')} L ${bottomPoints.join(' L ')} Z`
      : `M ${topPoints.join(' L ')} L ${bottomPoints.join(' L ')} Z`;

    // Calculate critical pixel positions for markings
    const noseX = (length / 2) * 0.81;
    const tailX = -(length / 2) * 0.81;

    return {
      topOutlinePath: outlineD,
      topCenterY: centerY,
      topScaleWidth: scaleZ,
      nosePx: 180 + noseX * scaleX,
      waistPx: 180,
      tailPx: 180 + tailX * scaleX,
      noseHwPx: getHalfWidth(noseX, specs) * scaleZ,
      waistHwPx: (waistWidth / 2) * scaleZ,
      tailHwPx: getHalfWidth(tailX, specs) * scaleZ,
    };
  }, [specs, scaleX, length, waistWidth]);

  // --- SIDE CAMBER VIEW PATHS ---
  const { sideProfilePath, sideCenterY, camberCtrUndersidePx } = useMemo(() => {
    const centerY = 42;
    // We use an exaggerated height scale so camber (e.g. 8mm) and kick heights (e.g. 5.5cm) are clearly visible!
    const scaleY = 480; 

    const steps = 120;
    const upperPoints: string[] = [];
    const lowerPoints: string[] = [];

    // 1. Generate upper edge points (from tail tip at -length/2 to nose tip at length/2)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (-length / 2) + t * length;
      const yProfile = getProfileHeight(x, specs);
      const yUpper = yProfile + thickness / 2;
      const px = 180 + x * scaleX;
      const py = centerY - yUpper * scaleY;
      upperPoints.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }

    // 2. Generate lower edge points (from nose tip at length/2 back to tail tip at -length/2)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (length / 2) - t * length;
      const yProfile = getProfileHeight(x, specs);
      const yLower = yProfile - thickness / 2;
      const px = 180 + x * scaleX;
      const py = centerY - yLower * scaleY;
      lowerPoints.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }

    const profileD = `M ${upperPoints.join(' L ')} L ${lowerPoints.join(' L ')} Z`;

    const ctrYProfile = getProfileHeight(0, specs);
    const ctrYUnderside = ctrYProfile - thickness / 2;
    const ctrUndersidePx = centerY - ctrYUnderside * scaleY;

    return {
      sideProfilePath: profileD,
      sideCenterY: centerY,
      sideScaleY: scaleY,
      camberCtrUndersidePx: ctrUndersidePx,
    };
  }, [specs, length, thickness, scaleX]);

  // Calculate length tick-mark bounds in SVG coords
  const tailTipPx = 180 - (length / 2) * scaleX;
  const noseTipPx = 180 + (length / 2) * scaleX;

  return (
    <div className="schematics-wrapper">
      {/* Top View Schematic Card */}
      <div className="schematic-card">
        <div className="schematic-card-header">
          <span className="schematic-card-title">Top Profile View (Symmetrical Outline)</span>
          <span className="schematic-card-subtitle">Showing sidecut and tip shaping</span>
        </div>

        <div className="schematic-svg-container">
          <svg width="100%" height="100%" viewBox={`0 0 ${svgWidth} 128`}>
            {/* Dark background grid lines for a technical blueprint feel */}
            <pattern id="grid" width="15" height="15" patternUnits="userSpaceOnUse">
              <path d="M 15 0 L 0 0 0 15" fill="none" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="1" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#grid)" rx="6" />

            {/* Horizontal symmetrical axis */}
            <line
              x1="12"
              y1={topCenterY}
              x2={svgWidth - 12}
              y2={topCenterY}
              stroke="rgba(156, 163, 175, 0.15)"
              strokeWidth="1.2"
              strokeDasharray="4,4"
            />

            {/* Vertical midline reference */}
            <line
              x1="180"
              y1="10"
              x2="180"
              y2={topCenterY + 45}
              stroke="rgba(156, 163, 175, 0.12)"
              strokeWidth="1.2"
              strokeDasharray="3,3"
            />

            {/* Snowboard Outline Path */}
            <path
              d={topOutlinePath}
              fill="rgba(36, 74, 115, 0.15)"
              stroke="var(--accent-color)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* --- 2X6 BINDING INSERT PATTERNS --- */}
            {(() => {
              const frontCenter = specs.stanceOffset + specs.stanceWidth / 2;
              const backCenter = specs.stanceOffset - specs.stanceWidth / 2;
              const rowOffsets = [-0.10, -0.06, -0.02, 0.02, 0.06, 0.10];
              const colOffsets = [-0.02, 0.02];
              const circles: ReactNode[] = [];

              [frontCenter, backCenter].forEach((packCenter, packIdx) => {
                rowOffsets.forEach((rowOffset) => {
                  colOffsets.forEach((colOffset) => {
                    const x = packCenter + rowOffset;
                    const z = colOffset;
                    const px = 180 + x * scaleX;
                    const py = topCenterY + z * scaleX; // scaleZ = scaleX

                    circles.push(
                      <circle
                        key={`svg-insert-${packIdx}-${rowOffset}-${colOffset}`}
                        cx={px}
                        cy={py}
                        r="1.1"
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.4)"
                        strokeWidth="0.7"
                      />
                    );
                  });
                });
              });

              return circles;
            })()}

            {/* --- CAD DIMENSION LINES & BADGES --- */}

            {/* Nose Width Dimensions */}
            <g className="cad-dimension">
              <line
                x1={nosePx}
                y1={topCenterY - noseHwPx}
                x2={nosePx}
                y2={topCenterY + noseHwPx}
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
              {/* Ticks */}
              <line x1={nosePx - 4} y1={topCenterY - noseHwPx} x2={nosePx + 4} y2={topCenterY - noseHwPx} stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1.2" />
              <line x1={nosePx - 4} y1={topCenterY + noseHwPx} x2={nosePx + 4} y2={topCenterY + noseHwPx} stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1.2" />
              {/* Value Badge */}
              <rect
                x={nosePx - 26}
                y={topCenterY - noseHwPx - 14}
                width="52"
                height="11"
                rx="3"
                fill="var(--bg-tertiary)"
                stroke="var(--border-color)"
                strokeWidth="0.8"
              />
              <text
                x={nosePx}
                y={topCenterY - noseHwPx - 5}
                fontFamily="var(--font-mono)"
                fontSize="7.8px"
                fontWeight="700"
                fill="var(--text-main)"
                textAnchor="middle"
              >
                N: {(noseWidth * 100).toFixed(1)}
              </text>
            </g>

            {/* Waist Width Dimensions */}
            <g className="cad-dimension">
              <line
                x1={waistPx}
                y1={topCenterY - waistHwPx}
                x2={waistPx}
                y2={topCenterY + waistHwPx}
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
              {/* Ticks */}
              <line x1={waistPx - 4} y1={topCenterY - waistHwPx} x2={waistPx + 4} y2={topCenterY - waistHwPx} stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1.2" />
              <line x1={waistPx - 4} y1={topCenterY + waistHwPx} x2={waistPx + 4} y2={topCenterY + waistHwPx} stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1.2" />
              {/* Value Badge */}
              <rect
                x={waistPx - 26}
                y={topCenterY - 6}
                width="52"
                height="12"
                rx="3"
                fill="var(--bg-tertiary)"
                stroke="var(--accent-color)"
                strokeWidth="1"
              />
              <text
                x={waistPx}
                y={topCenterY + 2.5}
                fontFamily="var(--font-mono)"
                fontSize="8px"
                fontWeight="800"
                fill="var(--text-main)"
                textAnchor="middle"
              >
                W: {(waistWidth * 100).toFixed(1)}
              </text>
            </g>

            {/* Tail Width Dimensions */}
            <g className="cad-dimension">
              <line
                x1={tailPx}
                y1={topCenterY - tailHwPx}
                x2={tailPx}
                y2={topCenterY + tailHwPx}
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
              {/* Ticks */}
              <line x1={tailPx - 4} y1={topCenterY - tailHwPx} x2={tailPx + 4} y2={topCenterY - tailHwPx} stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1.2" />
              <line x1={tailPx - 4} y1={topCenterY + tailHwPx} x2={tailPx + 4} y2={topCenterY + tailHwPx} stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1.2" />
              {/* Value Badge */}
              <rect
                x={tailPx - 26}
                y={topCenterY - tailHwPx - 14}
                width="52"
                height="11"
                rx="3"
                fill="var(--bg-tertiary)"
                stroke="var(--border-color)"
                strokeWidth="0.8"
              />
              <text
                x={tailPx}
                y={topCenterY - tailHwPx - 5}
                fontFamily="var(--font-mono)"
                fontSize="7.8px"
                fontWeight="700"
                fill="var(--text-main)"
                textAnchor="middle"
              >
                T: {(tailWidth * 100).toFixed(1)}
              </text>
            </g>

            {/* Length Dimension Line at the bottom */}
            <g className="cad-dimension-horizontal">
              <line
                x1={tailTipPx}
                y1="114"
                x2={noseTipPx}
                y2="114"
                stroke="rgba(255, 255, 255, 0.35)"
                strokeWidth="1.2"
              />
              {/* End Ticks */}
              <line x1={tailTipPx} y1="110" x2={tailTipPx} y2="118" stroke="rgba(255, 255, 255, 0.5)" strokeWidth="1.5" />
              <line x1={noseTipPx} y1="110" x2={noseTipPx} y2="118" stroke="rgba(255, 255, 255, 0.5)" strokeWidth="1.5" />
              
              {/* Center value background sheet */}
              <rect
                x="142"
                y="108"
                width="76"
                height="12"
                rx="3"
                fill="var(--bg-secondary)"
                stroke="rgba(255, 255, 255, 0.15)"
                strokeWidth="0.8"
              />
              <text
                x="180"
                y="117.5"
                fontFamily="var(--font-sans)"
                fontSize="8.5px"
                fontWeight="700"
                fill="var(--text-main)"
                textAnchor="middle"
              >
                Length: {(length * 100).toFixed(0)} cm
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Side Camber Profile View Schematic Card */}
      <div className="schematic-card" style={{ marginTop: '12px' }}>
        <div className="schematic-card-header">
          <span className="schematic-card-title">Side Camber View (Vertical Profile)</span>
          <span className="schematic-card-subtitle">Exaggerated vertical curve for readability</span>
        </div>

        <div className="schematic-svg-container">
          <svg width="100%" height="100%" viewBox={`0 0 ${svgWidth} 84`}>
            {/* Background grid */}
            <rect width="100%" height="100%" fill="url(#grid)" rx="6" />

            {/* Flat Ground/Floor Reference Line */}
            <line
              x1="12"
              y1={sideCenterY}
              x2={svgWidth - 12}
              y2={sideCenterY}
              stroke="rgba(255, 255, 255, 0.15)"
              strokeWidth="1"
              strokeDasharray="4,4"
            />
            
            {/* Ground label */}
            <text
              x="20"
              y={sideCenterY - 4}
              fontFamily="var(--font-mono)"
              fontSize="7px"
              fontWeight="600"
              fill="rgba(156, 163, 175, 0.3)"
            >
              GROUND REF
            </text>

            {/* Snowboard Camber Profile Path */}
            <path
              d={sideProfilePath}
              fill="rgba(36, 74, 115, 0.2)"
              stroke="#60a5fa"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Camber / Rocker Height dimension marking */}
            {profileType !== 'flat' && (
              <g className="cad-dimension">
                <line
                  x1="180"
                  y1={sideCenterY}
                  x2="180"
                  y2={camberCtrUndersidePx}
                  stroke="rgba(96, 165, 250, 0.5)"
                  strokeWidth="1.2"
                  strokeDasharray="1,1"
                />
                <circle cx="180" cy={sideCenterY} r="2" fill="rgba(255, 255, 255, 0.6)" />
                <circle cx="180" cy={camberCtrUndersidePx} r="2" fill="#60a5fa" />
              </g>
            )}

            {/* Profile Label Overlay */}
            <g className="profile-label">
              <rect
                x="120"
                y="63"
                width="120"
                height="14"
                rx="4"
                fill="var(--bg-tertiary)"
                stroke="var(--border-color)"
                strokeWidth="1"
              />
              <text
                x="180"
                y="73"
                fontFamily="var(--font-sans)"
                fontSize="8.5px"
                fontWeight="700"
                fill="var(--text-main)"
                textAnchor="middle"
              >
                {profileType.toUpperCase()}: {profileType === 'flat' ? '0.0' : (camberHeight * 1000).toFixed(1)} mm
              </text>
            </g>

            {/* Thickness Label on Side */}
            <text
              x={svgWidth - 20}
              y="20"
              fontFamily="var(--font-mono)"
              fontSize="7.5px"
              fontWeight="600"
              fill="var(--text-muted)"
              textAnchor="end"
            >
              Thickness: {(thickness * 1000).toFixed(1)} mm
            </text>

            <text
              x="20"
              y="20"
              fontFamily="var(--font-mono)"
              fontSize="7.5px"
              fontWeight="600"
              fill="var(--text-muted)"
            >
              Nose Shape: {noseShape.toUpperCase()}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
