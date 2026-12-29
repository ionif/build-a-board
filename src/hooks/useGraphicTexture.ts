import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ParsedGraphic } from '../utils/psdParser';

// ParsedGraphic.element can be a canvas (PSD) or an image (PNG/JPG), so the texture's
// source generic must cover both - the default THREE.CanvasTexture<HTMLCanvasElement>
// is too narrow.
export type GraphicTexture = THREE.CanvasTexture<HTMLCanvasElement | HTMLImageElement>;

/**
 * Wraps a parsed graphic (top or bottom sheet) into a CanvasTexture, creating
 * a fresh instance whenever the source graphic changes and disposing the old
 * one. Callers that render the same graphic on multiple meshes (e.g. the
 * combined top/bottom view) should call this once and share the resulting
 * texture rather than constructing one CanvasTexture per mesh.
 */
export function useGraphicTexture(graphic: ParsedGraphic | null): GraphicTexture | null {
  const texture = useMemo(() => {
    if (!graphic) return null;
    const tex = new THREE.CanvasTexture(graphic.element);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
  }, [graphic]);

  // Clean up the texture whenever it's replaced or the component unmounts
  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}
