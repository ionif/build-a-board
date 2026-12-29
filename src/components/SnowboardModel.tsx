import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { SnowboardGeometryResult, InsertHole } from '../utils/snowboardGeometry';
import type { GraphicTexture } from '../hooks/useGraphicTexture';

interface SnowboardModelProps {
  // Precomputed geometry/insert-hole data, shared across all board instances that
  // render the same specs (e.g. the combined top/bottom view) instead of each
  // instance regenerating it independently.
  geometry: SnowboardGeometryResult;
  insertHoles: InsertHole[];
  topTexture: GraphicTexture | null;
  bottomTexture: GraphicTexture | null;
  viewSide: 'top' | 'bottom' | 'combined';
  onLoad?: () => void;
}

export function SnowboardModel({
  geometry,
  insertHoles,
  topTexture,
  bottomTexture,
  viewSide,
  onLoad,
}: SnowboardModelProps) {
  const groupRef = useRef<THREE.Group>(null);

  const topGeomRef = useRef<THREE.BufferGeometry>(null);
  const botGeomRef = useRef<THREE.BufferGeometry>(null);
  const sideGeomRef = useRef<THREE.BufferGeometry>(null);

  const topMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const botMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useEffect(() => {
    if (onLoad) {
      onLoad();
    }
  }, [onLoad]);

  const { top, bottom, sidewall } = geometry;

  // Imperatively set and update geometry attributes whenever the shared geometry data changes
  useEffect(() => {
    if (topGeomRef.current) {
      const geom = topGeomRef.current;
      geom.setAttribute('position', new THREE.BufferAttribute(top.positions, 3));
      geom.setAttribute('uv', new THREE.BufferAttribute(top.uvs, 2));
      geom.setIndex(new THREE.BufferAttribute(top.indices, 1));
      geom.computeVertexNormals();
      geom.computeBoundingBox();
      geom.computeBoundingSphere();
      geom.attributes.position.needsUpdate = true;
      geom.attributes.uv.needsUpdate = true;
    }
  }, [top]);

  useEffect(() => {
    if (botGeomRef.current) {
      const geom = botGeomRef.current;
      geom.setAttribute('position', new THREE.BufferAttribute(bottom.positions, 3));
      geom.setAttribute('uv', new THREE.BufferAttribute(bottom.uvs, 2));
      geom.setIndex(new THREE.BufferAttribute(bottom.indices, 1));
      geom.computeVertexNormals();
      geom.computeBoundingBox();
      geom.computeBoundingSphere();
      geom.attributes.position.needsUpdate = true;
      geom.attributes.uv.needsUpdate = true;
    }
  }, [bottom]);

  useEffect(() => {
    if (sideGeomRef.current) {
      const geom = sideGeomRef.current;
      geom.setAttribute('position', new THREE.BufferAttribute(sidewall.positions, 3));
      geom.setAttribute('uv', new THREE.BufferAttribute(sidewall.uvs, 2));
      geom.setIndex(new THREE.BufferAttribute(sidewall.indices, 1));
      geom.computeVertexNormals();
      geom.computeBoundingBox();
      geom.computeBoundingSphere();
      geom.attributes.position.needsUpdate = true;
      geom.attributes.uv.needsUpdate = true;
    }
  }, [sidewall]);

  // Force material re-compilation when texture updates
  useEffect(() => {
    if (topMatRef.current) {
      topMatRef.current.needsUpdate = true;
    }
  }, [topTexture]);

  useEffect(() => {
    if (botMatRef.current) {
      botMatRef.current.needsUpdate = true;
    }
  }, [bottomTexture]);

  // --- LOCAL MODEL ROTATION ---
  // Under camera-relative navigation, the boards ALWAYS remain flat on the floor (X-Z plane).
  // We only flip the bottom-mesh board over by 180 deg around X so its base graphic is facing upwards (+Y)
  // and fully visible to the camera looking down! (Camera positioning itself is handled once,
  // scene-wide, by <CameraRig> - it doesn't depend on which board instance this is.)
  useFrame(() => {
    if (!groupRef.current) return;

    const targetX = viewSide === 'bottom' ? Math.PI : 0;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.1);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, 0, 0.1);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, 0, 0.1);
  });

  return (
    <group ref={groupRef}>
      {/* 1. TOP SHEET */}
      <mesh castShadow receiveShadow>
        <bufferGeometry ref={topGeomRef} />
        <meshStandardMaterial
          ref={topMatRef}
          map={topTexture}
          color={topTexture ? '#ffffff' : '#e0e0e0'}
          roughness={0.25}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 2. BOTTOM SHEET */}
      <mesh castShadow receiveShadow>
        <bufferGeometry ref={botGeomRef} />
        <meshStandardMaterial
          ref={botMatRef}
          map={bottomTexture}
          color={bottomTexture ? '#ffffff' : '#151515'}
          roughness={0.15}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 3. SIDEWALLS */}
      <mesh castShadow>
        <bufferGeometry ref={sideGeomRef} />
        <meshStandardMaterial
          color="#0f0f11"
          roughness={0.4}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 4. BINDING INSERT HOLES */}
      {viewSide !== 'bottom' && insertHoles.map((hole) => (
        <mesh key={hole.id} position={[hole.x, hole.y, hole.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.002, 0.0042, 16]} />
          <meshStandardMaterial color="#c3c7cc" roughness={0.15} metalness={0.9} />
        </mesh>
      ))}
    </group>
  );
}
