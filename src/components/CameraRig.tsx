import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface CameraRigProps {
  boardOrientation: 'horizontal' | 'vertical' | 'side' | 'orthogonal';
}

/**
 * Owns all camera position/rotation animation for the viewer. This runs once
 * per scene (mounted a single time in SnowboardScene) regardless of how many
 * SnowboardModel instances are on screen (e.g. the combined top/bottom view),
 * since the camera and OrbitControls are a single shared resource - animating
 * them from every board instance would just repeat the same work per frame.
 */
export function CameraRig({ boardOrientation }: CameraRigProps) {
  const isTransitioningRef = useRef(false);

  // Reusable scratch objects, created once, mutated in place every frame
  // instead of allocating new Vector3/Euler/Quaternion instances per frame.
  const targetCamPos = useRef(new THREE.Vector3()).current;
  const targetCamRot = useRef(new THREE.Euler(0, 0, 0, 'YXZ')).current;
  const targetQuat = useRef(new THREE.Quaternion()).current;
  const scratchPos = useRef(new THREE.Vector3()).current;
  const scratchQuat = useRef(new THREE.Quaternion()).current;

  // Trigger smooth transition whenever orientation changes
  useEffect(() => {
    isTransitioningRef.current = true;
  }, [boardOrientation]);

  useFrame((state) => {
    // --- CAMERA POSITION & ROTATION TARGETS (ONLY FOR FLAT VIEWS) ---
    // We rotate and position the camera directly (leaving the boards static flat on the floor!)
    // as requested by the user: "rotate the camera not the snowboards".
    if (boardOrientation === 'orthogonal') {
      targetCamPos.set(0, 0.8, 1.8);
      targetCamRot.set(-Math.atan2(0.8, 1.8), 0, 0, 'YXZ');
    } else if (boardOrientation === 'vertical') {
      // EXACT vertical target camera coordinates requested by the user:
      // x pos: 0, z pos: 0, y pos: 1.97, x rot: -90 deg (-Math.PI/2), y rot: 0, z rot: -90 deg (-Math.PI/2)
      targetCamPos.set(0, 1.97, 0);
      targetCamRot.set(-Math.PI / 2, 0, -Math.PI / 2, 'YXZ');
    } else if (boardOrientation === 'side') {
      // Perfectly side-on: camera at side looking along Z axis (length of board along X)
      targetCamPos.set(0, 0.05, 1.6);
      targetCamRot.set(0, 0, 0, 'YXZ');
    } else {
      // Perfectly horizontal: camera directly above, looking straight down with 0 roll
      targetCamPos.set(0, 1.97, 0);
      targetCamRot.set(-Math.PI / 2, 0, 0, 'YXZ');
    }

    // Smoothly animate between views during active transitions or flat-view locks
    if (boardOrientation !== 'orthogonal' || isTransitioningRef.current) {
      // OrbitControls keeps accumulating rotational/pan "momentum" (sphericalDelta/panOffset)
      // whenever the user drags to orbit the default 3D view, and that momentum only decays
      // inside its own update() - which we deliberately never call while disabled below. If the
      // user drags the view and then immediately switches to a flat view, that momentum freezes
      // completely (instead of decaying to zero like it normally would), then gets unleashed all
      // at once the moment we hand control back at the end of the "return to 3D angle" transition
      // - the camera keeps spinning/drifting on its own residual momentum for the next second.
      // That's the "rotates properly, then abruptly snaps" bug. Fix: keep calling update() every
      // frame while disabled so the momentum decays away well before we ever hand control back -
      // but update() also repositions/reorients the camera from OrbitControls' own (stale) target,
      // so we snapshot and restore our own position/quaternion around the call to stop that from
      // fighting the lerp/slerp below (the decay is a side effect on OrbitControls' internal state;
      // it doesn't need its camera-repositioning side effect to actually take visual effect).
      if (state.controls) {
        scratchPos.copy(state.camera.position);
        scratchQuat.copy(state.camera.quaternion);
        // @ts-expect-error - update is not typed on custom OrbitControls
        state.controls.update();
        state.camera.position.copy(scratchPos);
        state.camera.quaternion.copy(scratchQuat);
      }

      state.camera.rotation.order = 'YXZ';

      // Smoothly slide position (0.08 interpolation factor for ultra-premium liquid slide)
      state.camera.position.lerp(targetCamPos, 0.08);

      // Smoothly slerp rotation using Quaternions
      targetQuat.setFromEuler(targetCamRot);
      state.camera.quaternion.slerp(targetQuat, 0.08);

      // Disable OrbitControls during active transition to prevent interaction fighting
      if (state.controls) {
        // @ts-expect-error - enabled is not typed on useThree controls
        state.controls.enabled = false;
      }

      // Check if we are very close to target in orthogonal view to complete transition and return control.
      // Require BOTH position and rotation to have converged - handing control back to OrbitControls
      // (which snaps via object.lookAt() on its very next update) while the camera is still visibly
      // mid-rotation would show as an abrupt extra snap on top of our smooth slerp.
      const rotationSettled = state.camera.quaternion.angleTo(targetQuat) < 0.01;
      if (boardOrientation === 'orthogonal' && rotationSettled && state.camera.position.distanceTo(targetCamPos) < 0.015) {
        isTransitioningRef.current = false;
        if (state.controls) {
          // @ts-expect-error - target is not typed on custom OrbitControls
          state.controls.target.set(0, 0.05, 0);
          // @ts-expect-error - enabled is not typed on custom OrbitControls
          state.controls.enabled = true;
          // @ts-expect-error - update is not typed on custom OrbitControls
          state.controls.update();
        }
      }
    } else {
      // Keep orbit controls active in standard orthogonal mode
      if (state.controls) {
        // @ts-expect-error - enabled is not typed on custom OrbitControls
        state.controls.enabled = true;
      }
    }
  });

  return null;
}
