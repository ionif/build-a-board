import { Suspense, useCallback, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import type { RootState } from '@react-three/fiber';
import styled from 'styled-components';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { Spinner } from '../../styles/Spinner';
import type { BoardOrientation, BoardSide, SnowboardSpecs, ViewSide } from '../../types';
import type { ParsedGraphic } from '../../utils/psdParser';
import { generateInsertHoles, generateSnowboardGeometry } from '../../utils/snowboardGeometry';
import { CameraRig } from './CameraRig';
import { OptionalBoundary } from './OptionalBoundary';
import { SnowboardModel } from './SnowboardModel';
import { useGraphicTexture } from './useGraphicTexture';

/** Gap from the centre line to each board in the side-by-side "combined" view (metres). */
const COMBINED_OFFSET = 0.25;
/** Boards float slightly above the origin so the contact shadow sits under them. */
const BOARD_LIFT = 0.05;

// The parts of the scene that never change are built once here, so re-rendering the
// scene (on every spec change) leaves them untouched.

const CAMERA = { position: [0, 0.8, 1.8] as [number, number, number], fov: 45 };
const GL_OPTIONS = { antialias: true, preserveDrawingBuffer: true };

// Neutral tone mapping and fairly low light keep uploaded artwork close to its real colors;
// the default filmic curve washes bright colors out.
const applyNeutralToneMapping = ({ gl }: RootState) => {
  gl.toneMapping = THREE.NeutralToneMapping;
};

const LIGHTS = (
  <>
    <color attach="background" args={['#1a1c1e']} />
    <ambientLight intensity={0.2} />
    {/* Key light: casts the shadows and main highlights. */}
    <directionalLight
      castShadow
      position={[2.5, 4, 3]}
      intensity={0.9}
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-bias={-0.0001}
    />
    {/* Back light for the silhouette, and a weak fill from below. */}
    <directionalLight position={[-2.5, 3, -2.5]} intensity={0.35} />
    <directionalLight position={[0, -2, 2]} intensity={0.2} />
  </>
);

const STUDIO_REFLECTIONS = (
  <OptionalBoundary>
    <Suspense fallback={null}>
      <Environment preset="studio" blur={0.8} environmentIntensity={0.45} />
    </Suspense>
  </OptionalBoundary>
);

const GROUND_SHADOW = <ContactShadows position={[0, -0.32, 0]} opacity={0.45} scale={2.4} blur={1.8} far={1.2} />;

// `enabled` is deliberately not set here: CameraRig toggles it every frame. Binding it to
// the orientation lets drei's own update() run one frame early and snap the camera to a
// stale target.
const ORBIT_CONTROLS = (
  <OrbitControls makeDefault enableDamping dampingFactor={0.05} minDistance={0.8} maxDistance={3.2} maxPolarAngle={Math.PI / 2 + 0.1} />
);

interface SnowboardSceneProps {
  specs: SnowboardSpecs;
  topGraphic: ParsedGraphic | null;
  bottomGraphic: ParsedGraphic | null;
  viewSide: ViewSide;
  orientation: BoardOrientation;
}

export function SnowboardScene({ specs, topGraphic, bottomGraphic, viewSide, orientation }: SnowboardSceneProps) {
  const [isLoading, setIsLoading] = useState(true);
  const hideLoading = useCallback(() => setIsLoading(false), []);

  // Computed once and shared by both boards in the combined view.
  const geometry = useMemo(() => generateSnowboardGeometry(specs), [specs]);
  const insertHoles = useMemo(() => generateInsertHoles(specs), [specs]);
  const topTexture = useGraphicTexture(topGraphic);
  const bottomTexture = useGraphicTexture(bottomGraphic);

  // In the combined view the top sheet sits on one side and the flipped base on the other.
  // The single board keeps one key so switching top <-> bottom animates the flip.
  const boards: { key: string; side: BoardSide; z: number }[] =
    viewSide === 'combined'
      ? [
          { key: 'top', side: 'top', z: -COMBINED_OFFSET },
          { key: 'bottom', side: 'bottom', z: COMBINED_OFFSET },
        ]
      : [{ key: 'single', side: viewSide, z: 0 }];

  return (
    <CanvasWrapper>
      {isLoading && (
        <LoadingOverlay>
          <LoadingSpinner />
          <span>Assembling 3D Snowboard...</span>
        </LoadingOverlay>
      )}
      <Canvas shadows camera={CAMERA} gl={GL_OPTIONS} onCreated={applyNeutralToneMapping}>
        {LIGHTS}

        <CameraRig orientation={orientation} boardLength={specs.length} />

        {STUDIO_REFLECTIONS}

        <Suspense fallback={null}>
          {boards.map(({ key, side, z }) => (
            <group key={key} position={[0, BOARD_LIFT, z]}>
              <SnowboardModel
                geometry={geometry}
                insertHoles={insertHoles}
                topTexture={topTexture}
                bottomTexture={bottomTexture}
                side={side}
                onMount={hideLoading}
              />
            </group>
          ))}
          {GROUND_SHADOW}
        </Suspense>

        {ORBIT_CONTROLS}
      </Canvas>
    </CanvasWrapper>
  );
}

const CanvasWrapper = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
`;

const LoadingOverlay = styled.div`
  position: absolute;
  inset: 0;
  background-color: #1a1c1e;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 100;

  span {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-muted);
  }
`;

const LoadingSpinner = styled(Spinner)`
  width: 40px;
  height: 40px;
  margin-bottom: 12px;
`;
