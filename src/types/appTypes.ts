import type { SnowboardSpecs } from '../utils/snowboardGeometry';
import type { ParsedGraphic } from '../utils/psdParser';

export interface AppState {
  specs: SnowboardSpecs;
  topGraphic: ParsedGraphic | null;
  topGraphicFile: File | null;
  bottomGraphic: ParsedGraphic | null;
  bottomGraphicFile: File | null;
  loadingTop: boolean;
  loadingBottom: boolean;
  parseErrorTop: string | null;
  parseErrorBottom: string | null;
  viewSide: 'top' | 'bottom' | 'combined';
  boardOrientation: 'horizontal' | 'vertical' | 'side' | 'orthogonal';
  isModalOpen: boolean;
  name: string;
  email: string;
  message: string;
  isSubmitting: boolean;
  submitStatus: 'idle' | 'success' | 'error';
  submitError: string;
  tempInputs: {
    length: string;
    waistWidth: string;
    noseWidth: string;
    tailWidth: string;
    thickness: string;
    camberHeight: string;
    stanceWidth: string;
    stanceOffset: string;
    sidecutRadius: string;
  };
}

export type AppAction =
  | { type: 'SET_SPEC'; key: keyof SnowboardSpecs; value: SnowboardSpecs[keyof SnowboardSpecs] }
  | { type: 'SET_SPECS'; specs: Partial<SnowboardSpecs> }
  | { type: 'SET_TEMP_INPUT'; key: keyof AppState['tempInputs']; value: string }
  | { type: 'START_GRAPHIC_UPLOAD'; target: 'top' | 'bottom' }
  | { type: 'SET_GRAPHIC_SUCCESS'; target: 'top' | 'bottom'; graphic: ParsedGraphic; file: File }
  | { type: 'SET_GRAPHIC_ERROR'; target: 'top' | 'bottom'; error: string }
  | { type: 'REMOVE_GRAPHIC'; target: 'top' | 'bottom' }
  | { type: 'SET_VIEW_SIDE'; side: 'top' | 'bottom' | 'combined' }
  | { type: 'SET_BOARD_ORIENTATION'; orientation: 'horizontal' | 'vertical' | 'side' | 'orthogonal' }
  | { type: 'SET_MODAL_OPEN'; open: boolean }
  | { type: 'SET_FORM_FIELD'; key: 'name' | 'email' | 'message'; value: string }
  | { type: 'SET_SUBMITTING'; submitting: boolean }
  | { type: 'SET_SUBMIT_SUCCESS' }
  | { type: 'SET_SUBMIT_ERROR'; error: string };
