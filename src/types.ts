export type ProfileType = 'camber' | 'rocker' | 'flat';
export type NoseShape = 'rounded' | 'blunt' | 'pintail';
export type TailShape = NoseShape | 'swallowtail';
export type TipShape = TailShape;
export type SidecutType = 'radial' | 'progressive' | 'linear';

/** A board's shape. Every length is in meters. */
export interface SnowboardSpecs {
  length: number;
  waistWidth: number;
  noseWidth: number;
  tailWidth: number;
  profileType: ProfileType;
  /** Camber rise (or rocker dip) in the middle of the board. */
  camberHeight: number;
  noseShape: NoseShape;
  tailShape: TailShape;
  /** Core thickness. */
  thickness: number;
  /** Distance between the centers of the two insert packs. */
  stanceWidth: number;
  /** Stance center relative to the board center; negative is a setback toward the tail. */
  stanceOffset: number;
  sidecutType: SidecutType;
  sidecutRadius: number;
}

export type BoardSide = 'top' | 'bottom';
export type ViewSide = BoardSide | 'combined';
export type BoardOrientation = 'orthogonal' | 'horizontal' | 'vertical' | 'side';
