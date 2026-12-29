import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ParsedGraphic } from '../../utils/psdParser';

/** A PSD arrives as a canvas and a PNG/JPG as an image, so the texture accepts both. */
export type GraphicTexture = THREE.CanvasTexture<HTMLCanvasElement | HTMLImageElement>;

/**
 * Turns an uploaded graphic into a texture, disposing the old one when it changes.
 * Call once per graphic and share the result between boards.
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

  useEffect(() => () => texture?.dispose(), [texture]);

  return texture;
}
