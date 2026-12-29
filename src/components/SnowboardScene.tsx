import { Component, Suspense, useState, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment } from '@react-three/drei';
import { SnowboardModel } from './SnowboardModel';
import { CameraRig } from './CameraRig';
import { generateSnowboardGeometry, generateInsertHoles } from '../utils/snowboardGeometry';
import type { SnowboardSpecs } from '../utils/snowboardGeometry';
import type { ParsedGraphic } from '../utils/psdParser';
import { useGraphicTexture } from '../hooks/useGraphicTexture';

/**
 * The studio environment map is fetched from a CDN at runtime. If that request fails
 * (offline, CDN outage, blocked host) drei throws, which would unmount the whole app
 * and leave a blank page. This boundary drops just the reflections instead.
 */
class OptionalBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('Studio lighting failed to load; continuing without reflections.', error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface SnowboardSceneProps {
  specs: SnowboardSpecs;
  topGraphic: ParsedGraphic | null;
  bottomGraphic: ParsedGraphic | null;
  viewSide: 'top' | 'bottom' | 'combined';
  boardOrientation: 'horizontal' | 'vertical' | 'side' | 'orthogonal';
}

export function SnowboardScene({
  specs,
  topGraphic,
  bottomGraphic,
  viewSide,
  boardOrientation,
}: SnowboardSceneProps) {
  const [isLoading, setIsLoading] = useState(true);

  const handleModelLoad = useCallback(() => {
    setIsLoading(false);
  }, []);

  // Geometry and insert holes depend only on `specs`, and textures only on the graphics -
  // compute them once here and share the result across both board instances in combined
  // view, instead of each SnowboardModel independently regenerating identical data.
  const boardGeometry = useMemo(() => generateSnowboardGeometry(specs, false), [specs]);
  const insertHoles = useMemo(() => generateInsertHoles(specs), [specs]);
  const topTexture = useGraphicTexture(topGraphic);
  const bottomTexture = useGraphicTexture(bottomGraphic);

  // Symmetrical Z-axis shift (25cm gutter) which is mathematically unified across all views.
  // When the camera rotates its roll axis, this Z-shift automatically maps to the screen horizontal/vertical
  // axes flawlessly, guaranteeing perfect side-by-side parallel alignment without any manual coordinate swaps!
  const shift = 0.25;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {isLoading && (
        <div className="viewer-loading-overlay" style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#1a1c1e',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100,
          color: 'var(--text-color)',
          fontFamily: 'inherit'
        }}>
          <div className="spinner" style={{ width: '40px', height: '40px', marginBottom: '12px' }} />
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>Assembling 3D Snowboard...</span>
        </div>
      )}
      <Canvas
        shadows
        camera={{ position: [0, 0.8, 1.8], fov: 45 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }} // preserveDrawingBuffer enables canvas screenshot taking later if needed!
      >
        <color attach="background" args={['#1a1c1e']} />
        
        {/* Ambient light for general visibility */}
        <ambientLight intensity={0.5} />

        {/* Key Light (creates the shadows and bright highlights) */}
        <directionalLight
          castShadow
          position={[2.5, 4, 3]}
          intensity={1.2}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0001}
        />

        {/* Back Light (highlights edges and silhouette) */}
        <directionalLight position={[-2.5, 3, -2.5]} intensity={0.6} />

        {/* Fill Light (fills in shadows) */}
        <directionalLight position={[0, -2, 2]} intensity={0.2} />

        {/* Camera animation/orbit-control ownership lives here, once per scene, regardless
            of how many SnowboardModel board instances are rendered (e.g. combined view). */}
        <CameraRig boardOrientation={boardOrientation} />

        {/* Studio Environment Map for realistic metallic/glossy reflections, isolated so a
            failed download can't take the boards down with it. */}
        <OptionalBoundary>
          <Suspense fallback={null}>
            <Environment preset="studio" blur={0.8} />
          </Suspense>
        </OptionalBoundary>

        <Suspense fallback={null}>

          {/* Render either combined side-by-side boards or a single focus board */}
          {viewSide === 'combined' ? (
            <>
              {/* Top Sheet Board (Left) */}
              <group position={[0, 0.05, -shift]}>
                <SnowboardModel
                  geometry={boardGeometry}
                  insertHoles={insertHoles}
                  topTexture={topTexture}
                  bottomTexture={bottomTexture}
                  viewSide="top"
                  onLoad={handleModelLoad}
                />
              </group>
              {/* Base Graphic Board (Right) */}
              <group position={[0, 0.05, shift]}>
                <SnowboardModel
                  geometry={boardGeometry}
                  insertHoles={insertHoles}
                  topTexture={topTexture}
                  bottomTexture={bottomTexture}
                  viewSide="bottom"
                />
              </group>
            </>
          ) : (
            /* Single focus board centered */
            <group position={[0, 0.05, 0]}>
              <SnowboardModel
                geometry={boardGeometry}
                insertHoles={insertHoles}
                topTexture={topTexture}
                bottomTexture={bottomTexture}
                viewSide={viewSide}
                onLoad={handleModelLoad}
              />
            </group>
          )}

          {/* Realistic ground contact shadow */}
          <ContactShadows
            position={[0, -0.32, 0]}
            opacity={0.45}
            scale={2.4}
            blur={1.8}
            far={1.2}
          />
        </Suspense>

        {/* User Orbit Controls for rotating, panning, zooming */}
        {/* Enable 3D Orbit Rotations ONLY in Angle View to lock flat 2D presentations.
            NOTE: `enabled` is intentionally NOT bound to boardOrientation here - CameraRig
            owns that every frame instead. Binding it reactively caused a one-frame race:
            clicking a orientation button flips this prop on the same commit, and drei's
            OrbitControls runs its own controls.update() (which ends in a hard lookAt()) at
            useFrame priority -1 - BEFORE CameraRig's transition-guard (priority 0) gets a
            chance to keep it disabled - snapping the camera to the stale target for one frame. */}
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.05}
          minDistance={0.8}
          maxDistance={3.2}
          maxPolarAngle={Math.PI / 2 + 0.1} // Prevent going below the floor grid too much
        />
      </Canvas>
    </div>
  );
}
