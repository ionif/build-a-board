import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer';
import type { AppAction } from '../types/appTypes';

const apply = (...actions: AppAction[]) => actions.reduce(appReducer, initialState);

describe('sidecut coupling', () => {
  it('recalculates the sidecut radius when length or widths change', () => {
    const { specs } = apply(
      { type: 'SET_SPEC', key: 'length', value: 1.62 },
      { type: 'SET_SPEC', key: 'waistWidth', value: 0.263 },
    );
    const contact = 0.405 * 1.62;
    expect(specs.sidecutRadius).toBeCloseTo((contact * contact) / (0.3 - 0.263), 9);
    expect(specs).toMatchSnapshot();
  });

  it('recalculates nose and tail width when the sidecut radius changes', () => {
    const { specs } = apply({ type: 'SET_SPEC', key: 'sidecutRadius', value: 9 });
    const contact = 0.405 * initialState.specs.length;
    const expected = initialState.specs.waistWidth + (contact * contact) / 9;
    expect(specs.noseWidth).toBeCloseTo(expected, 12);
    expect(specs.tailWidth).toBeCloseTo(expected, 12);
  });

  it('treats an almost straight edge as a 50 m radius', () => {
    const { specs } = apply({ type: 'SET_SPEC', key: 'noseWidth', value: 0.2505 });
    expect(specs.sidecutRadius).toBe(50);
  });

  it('leaves the radius alone for unrelated specs', () => {
    const { specs } = apply({ type: 'SET_SPEC', key: 'thickness', value: 0.007 });
    expect(specs.sidecutRadius).toBe(initialState.specs.sidecutRadius);
    expect(specs.thickness).toBe(0.007);
  });
});

describe('graphics', () => {
  it('tracks loading, success and removal per side', () => {
    const graphic = { element: {} as HTMLCanvasElement, width: 4000, height: 800, aspectRatio: 5, url: 'blob:x' };
    const file = new File(['x'], 'art.png');
    let state = appReducer(initialState, { type: 'START_GRAPHIC_UPLOAD', target: 'top' });
    expect(state.loadingTop).toBe(true);
    state = appReducer(state, { type: 'SET_GRAPHIC_SUCCESS', target: 'top', graphic, file });
    expect(state.loadingTop).toBe(false);
    expect(state.topGraphic).toBe(graphic);
    expect(state.bottomGraphic).toBeNull();
    state = appReducer(state, { type: 'REMOVE_GRAPHIC', target: 'top' });
    expect(state.topGraphic).toBeNull();
    expect(state.topGraphicFile).toBeNull();
  });
});
