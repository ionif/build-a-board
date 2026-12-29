export interface SnowboardSpecs {
  length: number; // in meters (e.g. 1.55)
  waistWidth: number; // in meters (e.g. 0.25)
  noseWidth: number; // in meters (e.g. 0.30)
  tailWidth: number; // in meters (e.g. 0.30)
  profileType: 'camber' | 'rocker' | 'flat';
  camberHeight: number; // in meters (e.g. 0.008)
  noseShape: 'rounded' | 'blunt' | 'pintail';
  tailShape: 'rounded' | 'blunt' | 'pintail' | 'swallowtail';
  thickness: number; // in meters (e.g. 0.006)
  stanceWidth: number; // in meters (e.g. 0.54)
  stanceOffset: number; // in meters (e.g. 0.0)
  sidecutType: 'radial' | 'progressive' | 'linear';
  sidecutRadius: number; // in meters (e.g. 7.88)
}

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

// Helper to calculate the shape factor at the tips
function getTipFactor(t: number, shape: 'rounded' | 'blunt' | 'pintail' | 'swallowtail'): number {
  const nt = Math.max(0, Math.min(1, t));
  if (shape === 'rounded') {
    // Perfect circular/elliptical profile curve
    return Math.sqrt(Math.max(0, 1 - nt * nt));
  } else if (shape === 'blunt') {
    // Corrected Blunt: Symmetrical square (flat end) with rounded shoulders (ends at 55% width)
    return Math.max(0.55, 1.0 - 0.45 * Math.pow(nt, 4.0));
  } else if (shape === 'swallowtail') {
    // Swallowtail outer taper: stays wide for double points
    return Math.max(0.70, 1.0 - 0.30 * nt * nt);
  } else {
    // Pintail: Pointed tail curve (old blunt behavior: flat shoulders but tapering to a point)
    return Math.max(0, 1.0 - Math.pow(nt, 3.2));
  }
}

// Calculate the half width of the board at any position X along its length
export function getHalfWidth(
  x: number,
  specs: SnowboardSpecs
): number {
  const { length, waistWidth, noseWidth, tailWidth, noseShape, tailShape, stanceOffset, sidecutType } = specs;
  const halfLen = length / 2;
  const tipStart = halfLen * 0.81; // 81% of the length is effective sidecut

  // Shifted reference coordinates
  const localX = x - stanceOffset;
  const tipStart_front = tipStart + stanceOffset;
  const tipStart_back = -tipStart + stanceOffset;

  if (x > tipStart_front) {
    // Nose section
    const t = (x - tipStart_front) / (halfLen - tipStart_front);
    const baseHalfWidthAtTipStart = getBaseHalfWidth(tipStart, length, waistWidth, noseWidth, tailWidth, sidecutType);
    return baseHalfWidthAtTipStart * getTipFactor(t, noseShape);
  } else if (x < tipStart_back) {
    // Tail section
    const t = (tipStart_back - x) / (tipStart_back - (-halfLen));
    const baseHalfWidthAtTipStart = getBaseHalfWidth(-tipStart, length, waistWidth, noseWidth, tailWidth, sidecutType);
    return baseHalfWidthAtTipStart * getTipFactor(t, tailShape);
  } else {
    // Sidecut section centered at stanceOffset
    return getBaseHalfWidth(localX, length, waistWidth, noseWidth, tailWidth, sidecutType);
  }
}

// Base sidecut profile width (interpolation based on sidecutType between waist and tips)
function getBaseHalfWidth(
  x: number,
  length: number,
  waistWidth: number,
  noseWidth: number,
  tailWidth: number,
  sidecutType: 'radial' | 'progressive' | 'linear' = 'radial'
): number {
  const halfLen = length / 2;
  const waistHalf = waistWidth / 2;
  
  if (x >= 0) {
    // Nose side sidecut
    const t = x / halfLen;
    const noseHalf = noseWidth / 2;
    if (sidecutType === 'linear') {
      return waistHalf + (noseHalf - waistHalf) * t;
    } else if (sidecutType === 'progressive') {
      return waistHalf + (noseHalf - waistHalf) * t * t * t;
    } else {
      // Radial sidecut (quadratic curve starting flat at center and widening to nose)
      return waistHalf + (noseHalf - waistHalf) * t * t;
    }
  } else {
    // Tail side sidecut
    const t = -x / halfLen;
    const tailHalf = tailWidth / 2;
    if (sidecutType === 'linear') {
      return waistHalf + (tailHalf - waistHalf) * t;
    } else if (sidecutType === 'progressive') {
      return waistHalf + (tailHalf - waistHalf) * t * t * t;
    } else {
      // Radial sidecut (quadratic curve starting flat at center and widening to tail)
      return waistHalf + (tailHalf - waistHalf) * t * t;
    }
  }
}

// Calculate profile height (y) at position X
export function getProfileHeight(x: number, specs: SnowboardSpecs): number {
  const { length, profileType, camberHeight, stanceOffset } = specs;
  const halfLen = length / 2;
  const tipStart = halfLen * 0.81;
  const kickHeight = 0.055; // 5.5cm tip kick height

  // Shifted reference coordinates
  const localX = x - stanceOffset;
  const tipStart_front = tipStart + stanceOffset;
  const tipStart_back = -tipStart + stanceOffset;

  let y: number;

  if (x >= tipStart_back && x <= tipStart_front) {
    if (profileType === 'camber') {
      // Raised center, drops to 0 at contact points
      y = camberHeight * Math.cos((Math.PI * localX) / (2 * tipStart));
    } else if (profileType === 'rocker') {
      // Early rise, lowest in center
      const t = Math.abs(localX) / tipStart;
      y = camberHeight * (t * t - 1); // Negative offset curve
    } else {
      // Flat
      y = 0;
    }
  } else {
    // Tip / Tail kick curve starting at contact point
    // Under all profile types (camber, rocker, flat), the inner curve successfully 
    // transitions to exactly 0 height at the contact points (x = tipStart_front or tipStart_back).
    // Therefore, the outer kick curve always starts at 0 and rises quadratically
    // to the kickHeight (0.055m) at the tips, maintaining flawless mathematical continuity.
    if (x > tipStart_front) {
      const t = (x - tipStart_front) / (halfLen - tipStart_front);
      y = kickHeight * t * t;
    } else {
      const t = (tipStart_back - x) / (tipStart_back - (-halfLen));
      y = kickHeight * t * t;
    }
  }

  return y;
}

// Generate the 3D coordinates for all 24 insert holes (2 packs * 2x6 pattern).
// Depends only on specs, so callers rendering multiple boards for the same specs
// (e.g. combined top/bottom view) should compute this once and share the result.
export function generateInsertHoles(specs: SnowboardSpecs): InsertHole[] {
  const { stanceWidth, stanceOffset, thickness } = specs;
  const frontCenter = stanceOffset + stanceWidth / 2;
  const backCenter = stanceOffset - stanceWidth / 2;

  const rowOffsets = [-0.10, -0.06, -0.02, 0.02, 0.06, 0.10];
  const colOffsets = [-0.02, 0.02];

  const holes: InsertHole[] = [];

  // Front pack (12 holes) and Back pack (12 holes)
  [frontCenter, backCenter].forEach((packCenter, packIdx) => {
    rowOffsets.forEach((rowOffset) => {
      colOffsets.forEach((colOffset) => {
        const x = packCenter + rowOffset;
        const z = colOffset;
        const yProfile = getProfileHeight(x, specs);
        const y = yProfile + thickness / 2 + 0.0003;

        holes.push({
          x,
          y,
          z,
          id: `insert-${packIdx === 0 ? 'front' : 'back'}-${rowOffset}-${colOffset}`,
        });
      });
    });
  });

  return holes;
}

// Helper function to create a swallowtail V-notch cut-out by adjusting vertex Z positions
function adjustZForNotch(x: number, z: number, v: number, specs: SnowboardSpecs, Nz: number): number {
  const halfLen = specs.length / 2;
  const tipStart = halfLen * 0.81;

  // Tail Swallowtail
  if (x < specs.stanceOffset && specs.tailShape === 'swallowtail') {
    const tipStart_back = -tipStart + specs.stanceOffset;
    if (x < tipStart_back) {
      const t = (tipStart_back - x) / (tipStart_back - (-halfLen));
      if (t > 0.4) {
        const t_notch = (t - 0.4) / 0.6;
        const halfWidth = getHalfWidth(x, specs);
        const notchHalfWidth = halfWidth * 1.0 * t_notch;
        
        // Redistribute vertices smoothly to prevent overlapping triangles and texture squashing
        const sign = v >= 0 ? 1 : -1;
        // |v| runs from half a grid step (the column nearest the centre line) up to 0.5.
        // Normalise so the innermost column lands exactly on the notch edge (0) and the
        // outer column on the board edge (1), leaving no gap along the notch.
        const vMin = 0.5 / (Nz - 1);
        const normV = Math.max(0, Math.min(1, (Math.abs(v) - vMin) / (0.5 - vMin)));
        return sign * (notchHalfWidth + normV * (halfWidth - notchHalfWidth));
      }
    }
  }

  return z;
}

// Helper to determine if a grid face (i, j) falls inside the swallowtail notch
function isFaceInNotch(i: number, j: number, Nx: number, Nz: number, specs: SnowboardSpecs): boolean {
  if (specs.tailShape !== 'swallowtail') return false;

  const halfLen = specs.length / 2;
  const tipStart = halfLen * 0.81;
  const tipStart_back = -tipStart + specs.stanceOffset;

  const angle_i = Math.PI - (i / (Nx - 1)) * Math.PI;
  const x_i = Math.cos(angle_i) * halfLen;

  const angle_next = Math.PI - ((i + 1) / (Nx - 1)) * Math.PI;
  const x_next = Math.cos(angle_next) * halfLen;

  const inNotchRow = (x: number) => {
    if (x >= specs.stanceOffset) return false;
    if (x >= tipStart_back) return false;
    const t = (tipStart_back - x) / (tipStart_back - (-halfLen));
    return t > 0.4;
  };

  if (inNotchRow(x_i) || inNotchRow(x_next)) {
    if (j === Math.floor(Nz / 2) - 1) {
      return true;
    }
  }

  return false;
}

// Main function to generate procedural vertex arrays for Three.js BufferGeometry
export function generateSnowboardGeometry(specs: SnowboardSpecs, flatten: boolean = false): SnowboardGeometryResult {
  const Nx = 120; // High segment resolution along length for buttery curves
  const Nz = 16;  // Segments along width
  const { thickness } = specs;
  const maxWidth = Math.max(specs.noseWidth, specs.tailWidth);

  // --- 1. TOP SHEET GEOMETRY ---
  const topPositions: number[] = [];
  const topUvs: number[] = [];
  const topIndices: number[] = [];

  for (let i = 0; i < Nx; i++) {
    // Cosine (Chebyshev) node spacing to concentrate high vertex density precisely 
    // at the nose and tail tip curvature transitions while keeping the waist efficient.
    const angle = Math.PI - (i / (Nx - 1)) * Math.PI;
    const x = Math.cos(angle) * (specs.length / 2);
    
    // Linear UV mapping to ensure the graphic stretches perfectly and evenly with zero distortion
    const u = (x / specs.length) + 0.5;
    
    const halfWidth = getHalfWidth(x, specs);
    // Force height profile to 0 when flatten is true (locks board completely 2D-flat)
    const y_profile = flatten ? 0 : getProfileHeight(x, specs);

    for (let j = 0; j < Nz; j++) {
      const halfNz = Math.floor(Nz / 2);
      const v = j < halfNz 
        ? -0.5 * (1 - j / (halfNz - 1))
        : 0.5 * ((j - halfNz) / (halfNz - 1));
      let z = v * 2 * halfWidth;
      
      const v_orig = j / (Nz - 1) - 0.5;
      z = adjustZForNotch(x, z, v_orig, specs, Nz);
      const y = y_profile + thickness / 2;

      topPositions.push(x, y, z);
      // Planar projection mapping on width (Z-axis) to avoid narrowing/squeezing distortion at the tips
      topUvs.push(u, (z / maxWidth) + 0.5);
    }
  }

  for (let i = 0; i < Nx - 1; i++) {
    for (let j = 0; j < Nz - 1; j++) {
      if (isFaceInNotch(i, j, Nx, Nz, specs)) continue;

      const a = i * Nz + j;
      const b = i * Nz + (j + 1);
      const c = (i + 1) * Nz + j;
      const d = (i + 1) * Nz + (j + 1);

      topIndices.push(a, b, d);
      topIndices.push(a, d, c);
    }
  }

  // --- 2. BOTTOM SHEET GEOMETRY ---
  const botPositions: number[] = [];
  const botUvs: number[] = [];
  const botIndices: number[] = [];

  for (let i = 0; i < Nx; i++) {
    const angle = Math.PI - (i / (Nx - 1)) * Math.PI;
    const x = Math.cos(angle) * (specs.length / 2);
    const u = (x / specs.length) + 0.5;
    
    const halfWidth = getHalfWidth(x, specs);
    const y_profile = flatten ? 0 : getProfileHeight(x, specs);

    for (let j = 0; j < Nz; j++) {
      const halfNz = Math.floor(Nz / 2);
      const v = j < halfNz 
        ? -0.5 * (1 - j / (halfNz - 1))
        : 0.5 * ((j - halfNz) / (halfNz - 1));
      let z = v * 2 * halfWidth;
      
      const v_orig = j / (Nz - 1) - 0.5;
      z = adjustZForNotch(x, z, v_orig, specs, Nz);
      const y = y_profile - thickness / 2;

      botPositions.push(x, y, z);
      // Planar projection mapping on width (Z-axis) to avoid narrowing/squeezing distortion at the tips
      botUvs.push(1 - u, (z / maxWidth) + 0.5);
    }
  }

  for (let i = 0; i < Nx - 1; i++) {
    for (let j = 0; j < Nz - 1; j++) {
      if (isFaceInNotch(i, j, Nx, Nz, specs)) continue;

      const a = i * Nz + j;
      const b = i * Nz + (j + 1);
      const c = (i + 1) * Nz + j;
      const d = (i + 1) * Nz + (j + 1);

      botIndices.push(a, d, b);
      botIndices.push(a, c, d);
    }
  }

  // --- 3. SIDEWALL GEOMETRY ---
  const sidePositions: number[] = [];
  const sideUvs: number[] = [];
  const sideIndices: number[] = [];

  // Create a perfectly watertight closed perimeter loop of 2D coordinates (x, z)
  // mapping the outer boundary of our snowboard.
  const perimeterPoints: { x: number; z: number; y_profile: number }[] = [];

  const halfLen = specs.length / 2;
  const tipStart = halfLen * 0.81;

  if (specs.tailShape === 'swallowtail') {
    // 1. Right outer edge (from tail tip to nose tip)
    for (let i = 0; i < Nx; i++) {
      const angle = Math.PI - (i / (Nx - 1)) * Math.PI;
      const x = Math.cos(angle) * halfLen;
      const halfWidth = getHalfWidth(x, specs);
      const y_profile = flatten ? 0 : getProfileHeight(x, specs);
      perimeterPoints.push({ x, z: halfWidth, y_profile });
    }

    // 2. Left outer edge (from nose tip back to tail tip)
    for (let i = Nx - 1; i >= 0; i--) {
      const angle = Math.PI - (i / (Nx - 1)) * Math.PI;
      const x = Math.cos(angle) * halfLen;
      const halfWidth = getHalfWidth(x, specs);
      const y_profile = flatten ? 0 : getProfileHeight(x, specs);
      perimeterPoints.push({ x, z: -halfWidth, y_profile });
    }

    // 3. Inner Notch left side (from left tail tip to center of notch)
    const tipStart_back = -tipStart + specs.stanceOffset;
    const x_notch_start = tipStart_back - 0.4 * (tipStart_back + halfLen);
    const notchSteps = 20;

    for (let j = 0; j <= notchSteps; j++) {
      const u_notch = j / notchSteps;
      const x = -halfLen + u_notch * (x_notch_start - (-halfLen));
      const halfWidth = getHalfWidth(x, specs);
      const t = (tipStart_back - x) / (tipStart_back - (-halfLen));
      const t_notch = (t - 0.4) / 0.6;
      const notchHalfWidth = halfWidth * 1.0 * t_notch;
      const y_profile = flatten ? 0 : getProfileHeight(x, specs);
      perimeterPoints.push({ x, z: -notchHalfWidth, y_profile });
    }

    // 4. Inner Notch right side (from center of notch back to right tail tip)
    for (let j = notchSteps; j >= 0; j--) {
      const u_notch = j / notchSteps;
      const x = -halfLen + u_notch * (x_notch_start - (-halfLen));
      const halfWidth = getHalfWidth(x, specs);
      const t = (tipStart_back - x) / (tipStart_back - (-halfLen));
      const t_notch = (t - 0.4) / 0.6;
      const notchHalfWidth = halfWidth * 1.0 * t_notch;
      const y_profile = flatten ? 0 : getProfileHeight(x, specs);
      perimeterPoints.push({ x, z: notchHalfWidth, y_profile });
    }
  } else {
    // Standard closed loop (no swallowtail)
    // Right-hand side (positive z), from tail to nose
    for (let i = 0; i < Nx; i++) {
      const angle = Math.PI - (i / (Nx - 1)) * Math.PI;
      const x = Math.cos(angle) * halfLen;
      const halfWidth = getHalfWidth(x, specs);
      const y_profile = flatten ? 0 : getProfileHeight(x, specs);
      perimeterPoints.push({ x, z: halfWidth, y_profile });
    }

    // Left-hand side (negative z), sweeping from nose back to tail
    for (let i = Nx - 1; i >= 0; i--) {
      const angle = Math.PI - (i / (Nx - 1)) * Math.PI;
      const x = Math.cos(angle) * halfLen;
      const halfWidth = getHalfWidth(x, specs);
      const y_profile = flatten ? 0 : getProfileHeight(x, specs);
      perimeterPoints.push({ x, z: -halfWidth, y_profile });
    }
  }

  // Extrude the perimeter points in Y (thickness) to connect Top and Bottom vertices atom-for-atom
  const Np = perimeterPoints.length; // Exactly 2 * Nx
  for (let p = 0; p < Np; p++) {
    const pt = perimeterPoints[p];
    const y_top = pt.y_profile + thickness / 2;
    const y_bot = pt.y_profile - thickness / 2;

    // Top perimeter vertex
    sidePositions.push(pt.x, y_top, pt.z);
    sideUvs.push(p / (Np - 1), 1);

    // Bottom perimeter vertex
    sidePositions.push(pt.x, y_bot, pt.z);
    sideUvs.push(p / (Np - 1), 0);
  }

  // Generate triangles wrapping around the loop to make the sidewall airtight
  for (let p = 0; p < Np; p++) {
    const t1 = 2 * p;
    const b1 = 2 * p + 1;
    
    const next_p = (p + 1) % Np; // Seamless wrap-around index
    const t2 = 2 * next_p;
    const b2 = 2 * next_p + 1;

    sideIndices.push(t1, b2, b1);
    sideIndices.push(t1, t2, b2);
  }

  return {
    top: {
      positions: new Float32Array(topPositions),
      uvs: new Float32Array(topUvs),
      indices: new Uint32Array(topIndices),
    },
    bottom: {
      positions: new Float32Array(botPositions),
      uvs: new Float32Array(botUvs),
      indices: new Uint32Array(botIndices),
    },
    sidewall: {
      positions: new Float32Array(sidePositions),
      uvs: new Float32Array(sideUvs),
      indices: new Uint32Array(sideIndices),
    }
  };
}
