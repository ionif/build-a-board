import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as designPackage from './designPackage';
import { sendInquiry } from './inquiry';
import { DEFAULT_SPECS } from './specs';

const form = { name: 'Sam', email: 'sam@gmail.com', message: '' };
const input = { form, specs: DEFAULT_SPECS, topGraphicFile: null, bottomGraphicFile: null };

const ok = () => Response.json({ success: true });
const refused = () => Response.json({ success: false, message: 'Pro feature' }, { status: 403 });

describe('sendInquiry', () => {
  const fetchMock = vi.fn();
  const sent = (call: number) => fetchMock.mock.calls[call][1].body as FormData;

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('attaches the design pack', async () => {
    fetchMock.mockResolvedValueOnce(ok());
    expect(await sendInquiry(input)).toEqual({ packAttached: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((sent(0).get('attachment') as File).name).toBe('snowboard-design-155cm.zip');
  });

  it.each([
    ['refused', () => Promise.resolve(refused())],
    ['blocked by the browser', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('sends the specs without the pack when the attachment is %s', async (_name, firstAnswer) => {
    fetchMock.mockImplementationOnce(firstAnswer).mockResolvedValueOnce(ok());
    expect(await sendInquiry(input)).toEqual({ packAttached: false });
    expect(sent(1).get('attachment')).toBeNull();
    expect(sent(1).get('message')).toContain('could not be attached');
    expect(sent(1).get('message')).toContain('Length: 155 cm');
  });

  it('does not try to attach a pack over 5 MB', async () => {
    fetchMock.mockResolvedValueOnce(ok());
    const bigPack = new File([new Uint8Array(6 * 1024 * 1024)], 'design.zip');
    vi.spyOn(designPackage, 'buildDesignPackage').mockResolvedValueOnce(bigPack);
    expect(await sendInquiry(input)).toEqual({ packAttached: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sent(0).get('attachment')).toBeNull();
  });

  it('reports an error when the email cannot be sent at all', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(refused()));
    await expect(sendInquiry(input)).rejects.toThrow('Pro feature');
  });
});
