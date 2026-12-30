import type { SnowboardSpecs } from '../types';

interface SpecSheetInput {
  name: string;
  email: string;
  specs: SnowboardSpecs;
  topGraphicFile: File | null;
  bottomGraphicFile: File | null;
}

const cm = (meters: number, decimals = 1) => `${(meters * 100).toFixed(decimals)} cm`;
const mm = (meters: number) => `${(meters * 1000).toFixed(1)} mm`;
const inches = (meters: number) => `${(meters / 0.0254).toFixed(1)} in`;
const megabytes = (file: File) => `${(file.size / 1024 / 1024).toFixed(2)} MB`;

/** Body of the inquiry email sent to the shop. */
export function generateTextSpecs({
  name,
  email,
  message,
  specs: s,
  topGraphicFile: top,
  bottomGraphicFile: bottom,
}: SpecSheetInput & { message: string }): string {
  const graphic = (file: File | null, fallback: string) =>
    file ? `YES [File: ${file.name}, Size: ${megabytes(file)}]` : `NO [${fallback}]`;

  return `✨ NEW CUSTOM SNOWBOARD CONFIGURATION INQUIRY ✨

--- CUSTOMER INFORMATION ---
Name: ${name}
Email: ${email}
Personal Message:
"${message || 'No custom notes provided.'}"

--- PHYSICAL CONFIGURATION ---
Length: ${cm(s.length, 0)}
Waist Width: ${cm(s.waistWidth)}
Nose Width: ${cm(s.noseWidth)}
Tail Width: ${cm(s.tailWidth)}
Sidecut Depth (Nose Side): ${((s.noseWidth - s.waistWidth) * 50).toFixed(1)} mm
Sidecut Type: ${(s.sidecutType || 'radial').toUpperCase()}
Sidecut Radius: ${s.sidecutRadius.toFixed(2)} m
Profile Type: ${s.profileType.toUpperCase()}
Camber/Rocker Height: ${mm(s.camberHeight)}
Nose Shape: ${s.noseShape.toUpperCase()}
Tail Shape: ${s.tailShape.toUpperCase()}
Board Thickness: ${mm(s.thickness)}
Stance Width: ${inches(s.stanceWidth)}
Stance Offset (Setback): ${cm(s.stanceOffset)}

--- GRAPHICS PROFILE ---
Top Sheet Graphic: ${graphic(top, 'Using default base gray')}
Bottom Sheet Graphic: ${graphic(bottom, 'Using default charcoal')}

=====================================================
The customer has attached their custom design package ZIP. 
Please unzip it to retrieve their high-resolution graphic source files (PSD/PNG), the 1:1 DXF outline and physical specification sheet!
=====================================================`;
}

/** The specs.txt sheet included in the downloadable design pack. */
export function generateTextData({
  name,
  email,
  specs: s,
  topGraphicFile: top,
  bottomGraphicFile: bottom,
}: SpecSheetInput): string {
  const artwork = (file: File | null, fallback: string) =>
    file ? `UPLOADED [File Name: ${file.name}, Size: ${megabytes(file)}]` : fallback;

  return `=====================================================
          CUSTOM SNOWBOARD SPECIFICATION SHEET
=====================================================
Generated on: ${new Date().toLocaleDateString()}

--- CLIENT DETAILS ---
Name: ${name || 'N/A'}
Contact Email: ${email || 'N/A'}

--- BOARD DIMENSIONS ---
Total Length: ${cm(s.length, 0)}
Waist Width: ${cm(s.waistWidth)}
Nose Width: ${cm(s.noseWidth)}
Tail Width: ${cm(s.tailWidth)}
Camber Profile: ${s.profileType.toUpperCase()}
Profile Height: ${mm(s.camberHeight)}
Nose Taper Shape: ${s.noseShape.toUpperCase()}
Tail Taper Shape: ${s.tailShape.toUpperCase()}
Thickness: ${mm(s.thickness)}
Sidecut Type: ${(s.sidecutType || 'radial').toUpperCase()}
Sidecut Radius: ${s.sidecutRadius.toFixed(2)} m
Stance Width: ${inches(s.stanceWidth)}
Stance Offset (Setback): ${cm(s.stanceOffset)}

--- GRAPHIC ARTWORK DETAILS ---
Top Sheet Artwork: ${artwork(top, 'DEFAULT MATTE SHEET')}

Bottom Sheet Artwork: ${artwork(bottom, 'DEFAULT BASE MATTE')}

=====================================================
HOW TO COMPLETE YOUR ORDER:
1. Hit "Send Design to Shop" in the app to email these specifications to the builder.
2. Keep your high-resolution original Photoshop (.psd) or PNG files ready.
3. The store builder will contact you to collect the design packages.
=====================================================`;
}
