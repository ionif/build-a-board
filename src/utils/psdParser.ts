import { readPsd } from 'ag-psd';

export interface ParsedGraphic {
  /** Image data for the texture, always landscape (long side horizontal). */
  element: HTMLCanvasElement | HTMLImageElement;
  width: number;
  height: number;
  /** width / height, after rotation. */
  aspectRatio: number;
  /** URL of the original upload, for the sidebar thumbnail. */
  url: string;
}

/** Below this aspect ratio a graphic gets visibly stretched along the board. */
const MIN_BOARD_ASPECT = 3.5;

async function readPsdFile(file: File) {
  const psd = readPsd(await file.arrayBuffer());
  if (!psd.canvas) {
    throw new Error('This PSD file does not contain a pre-rendered composite image. Please save the PSD with "Maximize Compatibility" enabled in Photoshop.');
  }
  return { element: psd.canvas, width: psd.width, height: psd.height, url: psd.canvas.toDataURL('image/png') };
}

function readImageFile(file: File) {
  return new Promise<{ element: HTMLImageElement; width: number; height: number; url: string }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ element: img, width: img.naturalWidth, height: img.naturalHeight, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image. Ensure it is a valid PNG, JPG, or WEBP.'));
    };
    img.src = url;
  });
}

/** Draws the image onto a new canvas turned 90 degrees clockwise. */
function rotateClockwise(source: CanvasImageSource, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = height;
  canvas.height = width;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(source, -width / 2, -height / 2);
  }
  return canvas;
}

/**
 * Loads an uploaded PSD, PNG or JPG. The board's texture runs along its length, so
 * portrait artwork is rotated to landscape.
 */
export async function processGraphicUpload(file: File): Promise<ParsedGraphic> {
  const loaded = file.name.toLowerCase().endsWith('.psd') ? await readPsdFile(file) : await readImageFile(file);
  let { element, width, height } = loaded;

  if (width < height) {
    element = rotateClockwise(element, width, height);
    [width, height] = [height, width];
  }

  return { element, width, height, aspectRatio: width / height, url: loaded.url };
}

/** Checks that a graphic is long and narrow enough to wrap the board without stretching. */
export function validateSnowboardAspect(graphic: ParsedGraphic): { isValid: boolean; message: string } {
  const aspect = graphic.aspectRatio.toFixed(2);
  if (graphic.aspectRatio < MIN_BOARD_ASPECT) {
    return {
      isValid: false,
      message: `Your graphic aspect ratio is ${aspect}:1 (too square). For a perfect snowboard fit without distortion, upload a long graphic with an aspect ratio of 4.5:1 or higher (e.g., 4500px wide by 1000px tall).`,
    };
  }
  return {
    isValid: true,
    message: `Excellent! Graphic aspect ratio is ${aspect}:1, which perfectly spans the snowboard length.`,
  };
}
