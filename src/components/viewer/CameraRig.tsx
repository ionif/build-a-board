import { memo, useEffect, useRef } from 'react';
import type { ComponentRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { OrbitControls } from '@react-three/drei';
import type { BoardOrientation } from '../../types';

interface CameraView {
  position: [number, number, number];
  /** Euler rotation in YXZ order. */
  rotation: [number, number, number];
  /** Which way the board's length runs on screen. */
  lengthRuns: 'across' | 'up';
  /** How much closer to the camera the nearest board is than the middle of the scene (meters). */
  nearest: number;
}

const CAMERA_VIEWS: Record<BoardOrientation, CameraView> = {
  // Default 3D angle; the user can orbit from here.
  orthogonal: { position: [0, 0.8, 1.8], rotation: [-Math.atan2(0.8, 1.8), 0, 0], lengthRuns: 'across', nearest: 0.25 },
  // Straight down, board running left to right.
  horizontal: { position: [0, 1.97, 0], rotation: [-Math.PI / 2, 0, 0], lengthRuns: 'across', nearest: 0.05 },
  // Straight down, rolled 90 degrees so the board runs top to bottom.
  vertical: { position: [0, 1.97, 0], rotation: [-Math.PI / 2, 0, -Math.PI / 2], lengthRuns: 'up', nearest: 0.05 },
  // Level with the board, looking at its edge to show the camber.
  side: { position: [0, 0.05, 1.6], rotation: [0, 0, 0], lengthRuns: 'across', nearest: 0.25 },
};

const EASING = 0.08;
/** Middle of the scene: what the 3D view orbits around. */
const ORBIT_TARGET = new THREE.Vector3(0, 0.05, 0);
/** Most of the frame a board may span, so its tips don't touch the edges. */
const MAX_FILL = 0.92;

/** How far to back away from the view's usual position (1 = not at all) so the whole board fits, e.g. on phones. */
function backOff(view: CameraView, boardLength: number, camera: THREE.PerspectiveCamera, aspect: number): number {
  const halfFrame = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * (view.lengthRuns === 'across' ? aspect : 1);
  const needed = boardLength / 2 / (MAX_FILL * halfFrame) + view.nearest;
  return Math.max(1, needed / ORBIT_TARGET.distanceTo(new THREE.Vector3(...view.position)));
}

interface CameraRigProps {
  orientation: BoardOrientation;
  /** In meters. */
  boardLength: number;
}

/**
 * Moves the camera to the selected view and decides when the user may orbit.
 *
 * Flat views are locked; the 3D view hands control back to OrbitControls once the
 * camera has settled. Mounted once per scene, however many boards are shown.
 */
export const CameraRig = memo(function CameraRig({ orientation, boardLength }: CameraRigProps) {
  const isTransitioning = useRef(false);

  // Scratch objects, reused every frame.
  const target = useRef({
    position: new THREE.Vector3(),
    rotation: new THREE.Euler(0, 0, 0, 'YXZ'),
    quaternion: new THREE.Quaternion(),
    savedPosition: new THREE.Vector3(),
    savedQuaternion: new THREE.Quaternion(),
  }).current;

  useEffect(() => {
    isTransitioning.current = true;
  }, [orientation]);

  useFrame(({ camera, size, controls: rawControls }) => {
    const controls = rawControls as ComponentRef<typeof OrbitControls> | null;
    const view = CAMERA_VIEWS[orientation];

    if (orientation === 'orthogonal' && !isTransitioning.current) {
      if (controls) controls.enabled = true;
      return;
    }

    const distance = backOff(view, boardLength, camera as THREE.PerspectiveCamera, size.width / Math.max(1, size.height));
    target.position.set(...view.position).sub(ORBIT_TARGET).multiplyScalar(distance).add(ORBIT_TARGET);
    target.rotation.set(...view.rotation, 'YXZ');

    if (controls) {
      // OrbitControls only decays its drag momentum inside update(). Keep calling it
      // while it is disabled so leftover momentum is gone by the time we hand control
      // back, but undo the camera move update() makes so it doesn't fight our easing.
      target.savedPosition.copy(camera.position);
      target.savedQuaternion.copy(camera.quaternion);
      controls.update();
      camera.position.copy(target.savedPosition);
      camera.quaternion.copy(target.savedQuaternion);
      controls.enabled = false;
    }

    camera.rotation.order = 'YXZ';
    camera.position.lerp(target.position, EASING);
    target.quaternion.setFromEuler(target.rotation);
    camera.quaternion.slerp(target.quaternion, EASING);

    // Back in the 3D view: return control only once both position and rotation have
    // settled, or OrbitControls' lookAt() would snap the last bit of the turn.
    const settled =
      camera.quaternion.angleTo(target.quaternion) < 0.01 && camera.position.distanceTo(target.position) < 0.015;
    if (orientation === 'orthogonal' && settled) {
      isTransitioning.current = false;
      if (controls) {
        controls.target.copy(ORBIT_TARGET);
        controls.enabled = true;
        controls.update();
      }
    }
  });

  return null;
});
