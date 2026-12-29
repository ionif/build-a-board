import type { AppState, AppAction } from '../types/appTypes';
import type { SnowboardSpecs } from '../utils/snowboardGeometry';

export const initialSpecs: SnowboardSpecs = {
  length: 1.55, // 155 cm
  waistWidth: 0.25, // 25 cm
  noseWidth: 0.30, // 30 cm
  tailWidth: 0.30, // 30 cm
  profileType: 'camber',
  camberHeight: 0.008, // 8 mm
  noseShape: 'rounded',
  tailShape: 'rounded',
  thickness: 0.006, // 6 mm
  stanceWidth: 0.5334, // 21.0 in (21 * 0.0254 = 0.5334 m)
  stanceOffset: 0.0, // 0 cm (centered)
  sidecutType: 'radial',
  sidecutRadius: 7.5, // 7.5 m
};

export const initialState: AppState = {
  specs: initialSpecs,
  topGraphic: null,
  topGraphicFile: null,
  bottomGraphic: null,
  bottomGraphicFile: null,
  loadingTop: false,
  loadingBottom: false,
  parseErrorTop: null,
  parseErrorBottom: null,
  viewSide: 'combined',
  boardOrientation: 'orthogonal',
  isModalOpen: false,
  name: '',
  email: '',
  message: '',
  isSubmitting: false,
  submitStatus: 'idle',
  submitError: '',
  tempInputs: {
    length: '155.0',
    waistWidth: '25.0',
    noseWidth: '30.0',
    tailWidth: '30.0',
    thickness: '6.0',
    camberHeight: '8.0',
    stanceWidth: '21.0',
    stanceOffset: '0.0',
    sidecutRadius: '7.50',
  },
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SPEC': {
      const nextSpecs = {
        ...state.specs,
        [action.key]: action.value,
      };

      // Bidirectional state synchronization between sidecutRadius and dimensions
      if (action.key === 'sidecutRadius') {
        const R = Number(action.value);
        const x_contact = 0.405 * nextSpecs.length;
        const computedNoseHalf = nextSpecs.waistWidth / 2 + (x_contact * x_contact) / (2 * R);
        nextSpecs.noseWidth = computedNoseHalf * 2;
        nextSpecs.tailWidth = computedNoseHalf * 2;
      } else if (action.key === 'length' || action.key === 'waistWidth' || action.key === 'noseWidth' || action.key === 'tailWidth') {
        const x_contact = 0.405 * nextSpecs.length;
        const diff = nextSpecs.noseWidth - nextSpecs.waistWidth;
        if (diff > 0.001) {
          nextSpecs.sidecutRadius = (x_contact * x_contact) / diff;
        } else {
          nextSpecs.sidecutRadius = 50.0; // essentially flat sidecut
        }
      }

      // Keep temporary inputs synchronized with global specs ONLY when the user is not actively typing
      // in that specific input. Shifting this into the reducer solves react-hooks/set-state-in-effect!
      const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
      const nextTempInputs = { ...state.tempInputs };

      for (const k of Object.keys(nextSpecs) as Array<keyof SnowboardSpecs>) {
        const activeId = activeEl ? activeEl.id : '';
        const isCurrentInputFocused = activeId === `input-${k}`;
        if (!isCurrentInputFocused) {
          const val = nextSpecs[k];
          if (typeof val === 'number') {
            let f = 100;
            if (k === 'camberHeight' || k === 'thickness') {
              f = 1000;
            } else if (k === 'stanceWidth') {
              f = 1 / 0.0254;
            } else if (k === 'sidecutRadius') {
              f = 1;
            }
            nextTempInputs[k as keyof AppState['tempInputs']] = (val * f).toFixed(k === 'sidecutRadius' ? 2 : 1);
          } else if (typeof val === 'string') {
            nextTempInputs[k as keyof AppState['tempInputs']] = val;
          }
        }
      }

      return {
        ...state,
        specs: nextSpecs,
        tempInputs: nextTempInputs,
      };
    }
    case 'SET_SPECS':
      return {
        ...state,
        specs: { ...state.specs, ...action.specs },
      };
    case 'SET_TEMP_INPUT':
      return {
        ...state,
        tempInputs: {
          ...state.tempInputs,
          [action.key]: action.value,
        },
      };
    case 'START_GRAPHIC_UPLOAD':
      if (action.target === 'top') {
        return { ...state, loadingTop: true, parseErrorTop: null };
      } else {
        return { ...state, loadingBottom: true, parseErrorBottom: null };
      }
    case 'SET_GRAPHIC_SUCCESS':
      if (action.target === 'top') {
        return { ...state, loadingTop: false, topGraphic: action.graphic, topGraphicFile: action.file };
      } else {
        return { ...state, loadingBottom: false, bottomGraphic: action.graphic, bottomGraphicFile: action.file };
      }
    case 'SET_GRAPHIC_ERROR':
      if (action.target === 'top') {
        return { ...state, loadingTop: false, parseErrorTop: action.error };
      } else {
        return { ...state, loadingBottom: false, parseErrorBottom: action.error };
      }
    case 'REMOVE_GRAPHIC':
      if (action.target === 'top') {
        return { ...state, topGraphic: null, topGraphicFile: null, parseErrorTop: null };
      } else {
        return { ...state, bottomGraphic: null, bottomGraphicFile: null, parseErrorBottom: null };
      }
    case 'SET_VIEW_SIDE':
      return { ...state, viewSide: action.side };
    case 'SET_BOARD_ORIENTATION':
      return { ...state, boardOrientation: action.orientation };
    case 'SET_MODAL_OPEN':
      return { ...state, isModalOpen: action.open };
    case 'SET_FORM_FIELD':
      return { ...state, [action.key]: action.value };
    case 'SET_SUBMITTING':
      return { ...state, isSubmitting: action.submitting };
    case 'SET_SUBMIT_SUCCESS':
      return { ...state, isSubmitting: false, submitStatus: 'success', name: '', email: '', message: '' };
    case 'SET_SUBMIT_ERROR':
      return { ...state, isSubmitting: false, submitStatus: 'error', submitError: action.error };
    default:
      return state;
  }
}
