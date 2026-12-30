import type { SnowboardSpecs } from '../types';
import type { AppAction, AppState, GraphicSlot } from './types';
import { DEFAULT_SPECS, applySpecChange } from '../utils/specs';

function sameSpecs(a: SnowboardSpecs, b: SnowboardSpecs): boolean {
  return (Object.keys(a) as (keyof SnowboardSpecs)[]).every((key) => a[key] === b[key]);
}

const emptySlot: GraphicSlot = { graphic: null, file: null, loading: false, error: null };

export const initialState: AppState = {
  specs: DEFAULT_SPECS,
  graphics: { top: emptySlot, bottom: emptySlot },
  viewSide: 'combined',
  orientation: 'orthogonal',
  isInquiryOpen: false,
  inquiry: { name: '', email: '', message: '' },
  isSending: false,
  sendStatus: 'idle',
  sendError: '',
  packAttached: true,
};

function updateSlot(state: AppState, side: keyof AppState['graphics'], changes: Partial<GraphicSlot>): AppState {
  return { ...state, graphics: { ...state.graphics, [side]: { ...state.graphics[side], ...changes } } };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SPEC': {
      const specs = applySpecChange(state.specs, action.key, action.value);
      // Keep the old object when nothing changed (e.g. leaving a number box), so the
      // board isn't rebuilt for nothing.
      return sameSpecs(specs, state.specs) ? state : { ...state, specs };
    }

    case 'GRAPHIC_LOADING':
      return updateSlot(state, action.side, { loading: true, error: null });
    case 'GRAPHIC_LOADED':
      return updateSlot(state, action.side, { loading: false, graphic: action.graphic, file: action.file });
    case 'GRAPHIC_FAILED':
      return updateSlot(state, action.side, { loading: false, error: action.error });
    case 'GRAPHIC_REMOVED':
      return updateSlot(state, action.side, { graphic: null, file: null, error: null });

    case 'SET_VIEW_SIDE':
      return { ...state, viewSide: action.viewSide };
    case 'SET_ORIENTATION':
      return { ...state, orientation: action.orientation };

    case 'SET_INQUIRY_OPEN':
      return { ...state, isInquiryOpen: action.open };
    case 'SET_INQUIRY_FIELD':
      return { ...state, inquiry: { ...state.inquiry, [action.field]: action.value } };
    case 'SEND_STARTED':
      return { ...state, isSending: true };
    case 'SEND_SUCCEEDED':
      return { ...state, isSending: false, sendStatus: 'success', packAttached: action.packAttached, inquiry: { name: '', email: '', message: '' } };
    case 'SEND_FAILED':
      return { ...state, isSending: false, sendStatus: 'error', sendError: action.error };
  }
}
