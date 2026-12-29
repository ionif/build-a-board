import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { generateTextData, generateTextSpecs } from './specFormatter';
import type { SnowboardSpecs } from './snowboardGeometry';

const specs: SnowboardSpecs = {
  length: 1.58,
  waistWidth: 0.256,
  noseWidth: 0.301,
  tailWidth: 0.295,
  profileType: 'rocker',
  camberHeight: 0.006,
  noseShape: 'rounded',
  tailShape: 'swallowtail',
  thickness: 0.0055,
  stanceWidth: 0.5588,
  stanceOffset: -0.02,
  sidecutType: 'progressive',
  sidecutRadius: 7.9,
};

const topFile = new File([new Uint8Array(3 * 1024 * 1024)], 'sunset.psd');

describe('spec sheet text', () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-28T12:00:00Z'));
  });
  afterAll(() => vi.useRealTimers());

  it('formats the email inquiry body', () => {
    const text = generateTextSpecs({
      name: 'Sam Rider',
      email: 'sam@rider.co',
      message: 'Stiffer flex please',
      specs,
      topGraphicFile: topFile,
      bottomGraphicFile: null,
    });
    expect(text).toMatchSnapshot();
  });

  it('formats the downloadable spec sheet', () => {
    const text = generateTextData({
      name: '',
      email: '',
      specs,
      topGraphicFile: null,
      bottomGraphicFile: topFile,
    });
    expect(text).toMatchSnapshot();
  });
});
