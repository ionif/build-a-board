import type { SnowboardSpecs } from './snowboardGeometry';

interface SpecFormatterParams {
  name: string;
  email: string;
  message: string;
  specs: SnowboardSpecs;
  topGraphicFile: File | null;
  bottomGraphicFile: File | null;
}

export function generateTextSpecs({
  name,
  email,
  message,
  specs,
  topGraphicFile,
  bottomGraphicFile,
}: SpecFormatterParams): string {
  return `✨ NEW CUSTOM SNOWBOARD CONFIGURATION INQUIRY ✨

--- CUSTOMER INFORMATION ---
Name: ${name}
Email: ${email}
Personal Message:
"${message || 'No custom notes provided.'}"

--- PHYSICAL CONFIGURATION ---
Length: ${(specs.length * 100).toFixed(0)} cm
Waist Width: ${(specs.waistWidth * 100).toFixed(1)} cm
Nose Width: ${(specs.noseWidth * 100).toFixed(1)} cm
Tail Width: ${(specs.tailWidth * 100).toFixed(1)} cm
Sidecut Depth (Nose Side): ${((specs.noseWidth - specs.waistWidth) * 50).toFixed(1)} mm
Sidecut Type: ${(specs.sidecutType || 'radial').toUpperCase()}
Sidecut Radius: ${specs.sidecutRadius.toFixed(2)} m
Profile Type: ${specs.profileType.toUpperCase()}
Camber/Rocker Height: ${(specs.camberHeight * 1000).toFixed(1)} mm
Nose Shape: ${specs.noseShape.toUpperCase()}
Tail Shape: ${specs.tailShape.toUpperCase()}
Board Thickness: ${(specs.thickness * 1000).toFixed(1)} mm
Stance Width: ${(specs.stanceWidth / 0.0254).toFixed(1)} in
Stance Offset (Setback): ${(specs.stanceOffset * 100).toFixed(1)} cm

--- GRAPHICS PROFILE ---
Top Sheet Graphic: ${topGraphicFile ? `YES [File: ${topGraphicFile.name}, Size: ${(topGraphicFile.size / 1024 / 1024).toFixed(2)} MB]` : 'NO [Using default base gray]'}
Bottom Sheet Graphic: ${bottomGraphicFile ? `YES [File: ${bottomGraphicFile.name}, Size: ${(bottomGraphicFile.size / 1024 / 1024).toFixed(2)} MB]` : 'NO [Using default charcoal]'}

=====================================================
The customer has attached their custom design package ZIP. 
Please unzip it to retrieve their high-resolution graphic source files (PSD/PNG) and physical specification sheet!
=====================================================`;
}

interface TextDataParams {
  name: string;
  email: string;
  specs: SnowboardSpecs;
  topGraphicFile: File | null;
  bottomGraphicFile: File | null;
}

export function generateTextData({
  name,
  email,
  specs,
  topGraphicFile,
  bottomGraphicFile,
}: TextDataParams): string {
  return `=====================================================
          CUSTOM SNOWBOARD SPECIFICATION SHEET
=====================================================
Generated on: ${new Date().toLocaleDateString()}

--- CLIENT DETAILS ---
Name: ${name || 'N/A'}
Contact Email: ${email || 'N/A'}

--- BOARD DIMENSIONS ---
Total Length: ${(specs.length * 100).toFixed(0)} cm
Waist Width: ${(specs.waistWidth * 100).toFixed(1)} cm
Nose Width: ${(specs.noseWidth * 100).toFixed(1)} cm
Tail Width: ${(specs.tailWidth * 100).toFixed(1)} cm
Camber Profile: ${specs.profileType.toUpperCase()}
Profile Height: ${(specs.camberHeight * 1000).toFixed(1)} mm
Nose Taper Shape: ${specs.noseShape.toUpperCase()}
Tail Taper Shape: ${specs.tailShape.toUpperCase()}
Thickness: ${(specs.thickness * 1000).toFixed(1)} mm
Sidecut Type: ${(specs.sidecutType || 'radial').toUpperCase()}
Sidecut Radius: ${specs.sidecutRadius.toFixed(2)} m
Stance Width: ${(specs.stanceWidth / 0.0254).toFixed(1)} in
Stance Offset (Setback): ${(specs.stanceOffset * 100).toFixed(1)} cm

--- GRAPHIC ARTWORK DETAILS ---
Top Sheet Artwork: ${topGraphicFile ? `UPLOADED [File Name: ${topGraphicFile.name}, Size: ${(topGraphicFile.size / 1024 / 1024).toFixed(2)} MB]` : 'DEFAULT MATTE SHEET'}

Bottom Sheet Artwork: ${bottomGraphicFile ? `UPLOADED [File Name: ${bottomGraphicFile.name}, Size: ${(bottomGraphicFile.size / 1024 / 1024).toFixed(2)} MB]` : 'DEFAULT BASE MATTE'}

=====================================================
HOW TO COMPLETE YOUR ORDER:
1. Hit "Send Design to Shop" in the app to email these specifications to the builder.
2. Keep your high-resolution original Photoshop (.psd) or PNG files ready.
3. The store builder will contact you to collect the design packages.
=====================================================`;
}
