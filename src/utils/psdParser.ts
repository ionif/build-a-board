import { readPsd } from 'ag-psd';

export interface ParsedGraphic {
  element: HTMLCanvasElement | HTMLImageElement;
  width: number;
  height: number;
  aspectRatio: number; // width / height
  url: string; // Object URL for easy rendering in UI preview
}

/**
 * Normalizes an uploaded file (PSD, PNG, JPG) into a ParsedGraphic object.
 * Automatically handles rotation if the image is in landscape mode but needs
 * to be aligned along the snowboard's long vertical axis, or vice versa.
 */
export async function processGraphicUpload(file: File): Promise<ParsedGraphic> {
  let element: HTMLCanvasElement | HTMLImageElement;
  let width: number;
  let height: number;
  let objectUrl: string;

  const isPsd = file.name.toLowerCase().endsWith('.psd');

  if (isPsd) {
    // Parse PSD file in browser
    const buffer = await file.arrayBuffer();
    // readPsd decodes the canvas in browser environment
    const psd = readPsd(buffer);
    
    if (!psd.canvas) {
      throw new Error('This PSD file does not contain a pre-rendered composite image. Please save the PSD with "Maximize Compatibility" enabled in Photoshop.');
    }
    
    element = psd.canvas;
    width = psd.width;
    height = psd.height;
    
    // Convert canvas to URL for UI previews
    objectUrl = psd.canvas.toDataURL('image/png');
  } else {
    // Parse standard PNG, JPG, WEBP, etc.
    element = await new Promise<HTMLImageElement>((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load image. Ensure it is a valid PNG, JPG, or WEBP.'));
      };
      img.src = url;
    });
    
    width = (element as HTMLImageElement).naturalWidth;
    height = (element as HTMLImageElement).naturalHeight;
    objectUrl = URL.createObjectURL(file);
  }

  // Calculate original aspect ratio (width / height)
  const originalAspect = width / height;

  // Let's ensure the graphic is mapped vertically for texture generation
  // A snowboard texture should stretch from end to end. Our 3D model stretches along the X axis.
  // This means the long dimension of the texture must be along the U (horizontal) axis.
  // If the user uploaded a vertical image (portrait: width < height), we should rotate it 90 degrees
  // so that the long axis is horizontal (along U) in the final WebGL texture!
  if (originalAspect < 1.0) {
    // It's a portrait image (e.g. 1000w x 5000h).
    // Let's create a horizontal canvas (5000w x 1000h) and rotate the image 90 degrees clockwise.
    const canvas = document.createElement('canvas');
    canvas.width = height; // Swap dimensions
    canvas.height = width;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // Rotate and draw
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2); // 90 degrees
      ctx.drawImage(element, -width / 2, -height / 2);
      
      element = canvas;
      const prevWidth = width;
      width = height;
      height = prevWidth;
    }
  }

  const aspectRatio = width / height;

  return {
    element,
    width,
    height,
    aspectRatio,
    url: objectUrl,
  };
}

/**
 * Validates whether the aspect ratio of the graphic fits a snowboard profile
 * A snowboard aspect ratio is typically around 5:1 to 6:1 (length/width).
 * We expect the graphic's aspect ratio to be at least 4.0 (horizontal mode)
 * after our auto-rotation.
 */
export function validateSnowboardAspect(graphic: ParsedGraphic | null): {
  isValid: boolean;
  message: string;
} {
  if (!graphic) {
    return {
      isValid: false,
      message: 'No graphic file loaded.',
    };
  }

  // Since we auto-rotate portrait images to landscape, aspect ratio will always be >= 1.0
  const aspect = graphic.aspectRatio;

  if (aspect < 3.5) {
    return {
      isValid: false,
      message: `Your graphic aspect ratio is ${aspect.toFixed(2)}:1 (too square). For a perfect snowboard fit without distortion, upload a long graphic with an aspect ratio of 4.5:1 or higher (e.g., 4500px wide by 1000px tall).`,
    };
  }

  return {
    isValid: true,
    message: `Excellent! Graphic aspect ratio is ${aspect.toFixed(2)}:1, which perfectly spans the snowboard length.`,
  };
}

/**
 * Converts a ParsedGraphic element into a highly compressed JPEG Base64 Data URL.
 * It resizes the graphic to a maximum width/height of 1024px and compresses it to 
 * 60% quality. This keeps the Base64 payload extremely compact (~30KB-80KB) while 
 * retaining visual fidelity for email transmission and CAD specs sheets.
 */
export function getGraphicBase64(graphic: ParsedGraphic | null): string {
  if (!graphic) return 'NONE (Using default customizer appearance)';
  const el = graphic.element;

  try {
    const canvas = document.createElement('canvas');
    let srcW = 0;
    let srcH = 0;

    if (el instanceof HTMLCanvasElement) {
      srcW = el.width;
      srcH = el.height;
    } else if (el instanceof HTMLImageElement) {
      srcW = el.naturalWidth || el.width || 0;
      srcH = el.naturalHeight || el.height || 0;
    } else {
      return 'ERROR: Unsupported graphic element type';
    }

    if (srcW === 0 || srcH === 0) {
      return 'ERROR: Zero dimension graphic element';
    }

    // Maximum bounding box for the compressed representation
    const maxBound = 1024;
    let dstW = srcW;
    let dstH = srcH;

    if (srcW > maxBound || srcH > maxBound) {
      if (srcW > srcH) {
        dstW = maxBound;
        dstH = Math.round(srcH * (maxBound / srcW));
      } else {
        dstH = maxBound;
        dstW = Math.round(srcW * (maxBound / srcH));
      }
    }

    canvas.width = dstW;
    canvas.height = dstH;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return 'ERROR: Canvas 2D Context Unavailable';
    }

    ctx.drawImage(el, 0, 0, dstW, dstH);
    // Compress to 60% JPEG quality
    return canvas.toDataURL('image/jpeg', 0.6);
  } catch (err: unknown) {
    console.error('Failed to generate Base64 graphic payload:', err);
    return err instanceof Error ? `ERROR: ${err.message}` : 'ERROR: Conversion failed';
  }
}
