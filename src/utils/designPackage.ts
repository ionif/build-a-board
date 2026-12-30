import JSZip from 'jszip';
import type { SnowboardSpecs } from '../types';
import { generateOutlineDxf } from './dxf';

interface DesignPackageInput {
  specs: SnowboardSpecs;
  /** The spec sheet text, saved as specs.txt. */
  specSheet: string;
  topGraphicFile: File | null;
  bottomGraphicFile: File | null;
}

/** File name for a design pack, e.g. "snowboard-design-155cm.zip". */
export function designFileName(specs: SnowboardSpecs, extension: 'zip' | 'txt' = 'zip'): string {
  return `snowboard-design-${(specs.length * 100).toFixed(0)}cm.${extension}`;
}

/** Zips the spec sheet, a DXF of the outline and the original artwork files. */
export async function buildDesignPackage({ specs, specSheet, topGraphicFile, bottomGraphicFile }: DesignPackageInput): Promise<File> {
  const zip = new JSZip();
  zip.file('specs.txt', specSheet);
  zip.file('board-outline.dxf', generateOutlineDxf(specs));
  if (topGraphicFile) zip.file(`top-graphic-${topGraphicFile.name}`, topGraphicFile);
  if (bottomGraphicFile) zip.file(`base-graphic-${bottomGraphicFile.name}`, bottomGraphicFile);

  const blob = await zip.generateAsync({ type: 'blob' });
  return new File([blob], designFileName(specs), { type: 'application/zip' });
}

/** Saves a file through the browser's download prompt. */
export function downloadFile(file: Blob, fileName: string): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
