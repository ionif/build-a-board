import type { BoardOrientation, BoardSide, SnowboardSpecs, ViewSide } from '../types';
import type { ParsedGraphic } from '../utils/psdParser';

/** An uploaded graphic for one side of the board. */
export interface GraphicSlot {
  graphic: ParsedGraphic | null;
  /** The original file, attached to the spec pack. */
  file: File | null;
  loading: boolean;
  error: string | null;
}

export interface InquiryForm {
  name: string;
  email: string;
  message: string;
}

export interface AppState {
  specs: SnowboardSpecs;
  graphics: Record<BoardSide, GraphicSlot>;
  viewSide: ViewSide;
  orientation: BoardOrientation;
  isInquiryOpen: boolean;
  inquiry: InquiryForm;
  isSending: boolean;
  sendStatus: 'idle' | 'success' | 'error';
  sendError: string;
  /** Whether the design pack went with the last sent inquiry. */
  packAttached: boolean;
}

/** One `SET_SPEC` action per spec key, so `value` is typed to match `key`. */
type SetSpecAction = {
  [K in keyof SnowboardSpecs]: { type: 'SET_SPEC'; key: K; value: SnowboardSpecs[K] };
}[keyof SnowboardSpecs];

export type AppAction =
  | SetSpecAction
  | { type: 'GRAPHIC_LOADING'; side: BoardSide }
  | { type: 'GRAPHIC_LOADED'; side: BoardSide; graphic: ParsedGraphic; file: File }
  | { type: 'GRAPHIC_FAILED'; side: BoardSide; error: string }
  | { type: 'GRAPHIC_REMOVED'; side: BoardSide }
  | { type: 'SET_VIEW_SIDE'; viewSide: ViewSide }
  | { type: 'SET_ORIENTATION'; orientation: BoardOrientation }
  | { type: 'SET_INQUIRY_OPEN'; open: boolean }
  | { type: 'SET_INQUIRY_FIELD'; field: keyof InquiryForm; value: string }
  | { type: 'SEND_STARTED' }
  | { type: 'SEND_SUCCEEDED'; packAttached: boolean }
  | { type: 'SEND_FAILED'; error: string };
