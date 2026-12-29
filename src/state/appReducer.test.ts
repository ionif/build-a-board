import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer';
import type { AppAction } from './types';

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

describe('unchanged specs', () => {
  it('returns the same state when a spec is set to its current value', () => {
    const next = appReducer(initialState, { type: 'SET_SPEC', key: 'thickness', value: initialState.specs.thickness });
    expect(next).toBe(initialState);
  });
});

describe('graphics', () => {
  it('tracks loading, success and removal per side', () => {
    const graphic = { element: {} as HTMLCanvasElement, width: 4000, height: 800, aspectRatio: 5, url: 'blob:x' };
    const file = new File(['x'], 'art.png');
    let state = appReducer(initialState, { type: 'GRAPHIC_LOADING', side: 'top' });
    expect(state.graphics.top.loading).toBe(true);
    state = appReducer(state, { type: 'GRAPHIC_LOADED', side: 'top', graphic, file });
    expect(state.graphics.top.loading).toBe(false);
    expect(state.graphics.top.graphic).toBe(graphic);
    expect(state.graphics.bottom.graphic).toBeNull();
    state = appReducer(state, { type: 'GRAPHIC_REMOVED', side: 'top' });
    expect(state.graphics.top.graphic).toBeNull();
    expect(state.graphics.top.file).toBeNull();
  });

  it('keeps an upload error until the next attempt', () => {
    let state = appReducer(initialState, { type: 'GRAPHIC_FAILED', side: 'bottom', error: 'Bad file' });
    expect(state.graphics.bottom.error).toBe('Bad file');
    state = appReducer(state, { type: 'GRAPHIC_LOADING', side: 'bottom' });
    expect(state.graphics.bottom.error).toBeNull();
  });
});

describe('inquiry', () => {
  it('clears the form after a successful send', () => {
    let state = appReducer(initialState, { type: 'SET_INQUIRY_FIELD', field: 'name', value: 'Sam' });
    state = appReducer(state, { type: 'SEND_STARTED' });
    expect(state.isSending).toBe(true);
    state = appReducer(state, { type: 'SEND_SUCCEEDED' });
    expect(state.isSending).toBe(false);
    expect(state.sendStatus).toBe('success');
    expect(state.inquiry.name).toBe('');
  });
});
