import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { BoardSide } from '../../types';
import type { InsertHole, GeometryBufferData, SnowboardGeometryResult } from '../../utils/snowboardGeometry';
import type { GraphicTexture } from './useGraphicTexture';

interface SnowboardModelProps {
  geometry: SnowboardGeometryResult;
  insertHoles: InsertHole[];
  topTexture: GraphicTexture | null;
  bottomTexture: GraphicTexture | null;
  /** Which face points at the camera. 'bottom' flips the board over. */
  side: BoardSide;
  onMount?: () => void;
}

/** Turns raw mesh arrays into a BufferGeometry, disposing the previous one when they change. */
function useBufferGeometry({ positions, uvs, indices }: GeometryBufferData) {
  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geom.setIndex(new THREE.BufferAttribute(indices, 1));
    geom.computeVertexNormals();
    geom.computeBoundingBox();
    geom.computeBoundingSphere();
    return geom;
  }, [positions, uvs, indices]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

export const SnowboardModel = memo(function SnowboardModel({ geometry, insertHoles, topTexture, bottomTexture, side, onMount }: SnowboardModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const topGeometry = useBufferGeometry(geometry.top);
  const bottomGeometry = useBufferGeometry(geometry.bottom);
  const sidewallGeometry = useBufferGeometry(geometry.sidewall);

  useEffect(() => {
    onMount?.();
  }, [onMount]);

  // The camera moves around the boards; the boards stay flat on the floor. The only
  // board motion is flipping the base side up, eased a little each frame.
  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const targetX = side === 'bottom' ? Math.PI : 0;
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetX, 0.1);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, 0, 0.1);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, 0, 0.1);
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={topGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          key={topTexture?.uuid ?? 'plain'}
          map={topTexture}
          color={topTexture ? '#ffffff' : '#e0e0e0'}
          roughness={0.25}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh geometry={bottomGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          key={bottomTexture?.uuid ?? 'plain'}
          map={bottomTexture}
          color={bottomTexture ? '#ffffff' : '#151515'}
          roughness={0.15}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh geometry={sidewallGeometry} castShadow>
        <meshStandardMaterial color="#0f0f11" roughness={0.4} metalness={0.1} side={THREE.DoubleSide} />
      </mesh>

      {/* Insert holes are on the top sheet, so hide them when looking at the base. */}
      {side !== 'bottom' &&
        insertHoles.map((hole) => (
          <mesh key={hole.id} position={[hole.x, hole.y, hole.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.002, 0.0042, 16]} />
            <meshStandardMaterial color="#c3c7cc" roughness={0.15} metalness={0.9} />
          </mesh>
        ))}
    </group>
  );
});
