import type { SnowboardSpecs } from '../types';
import type { InquiryForm } from '../state/types';
import { buildDesignPackage } from './designPackage';
import { validateEmailAddress } from './emailValidator';
import { generateTextSpecs } from './specFormatter';

/** Inquiries are emailed through Web3Forms. See README.md for setting the key. */
const WEB3FORMS_ACCESS_KEY: string = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '';
const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
/** Web3Forms' own limit; bigger requests are refused outright. */
const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

export const isNameValid = (name: string) => name.trim().length >= 2;

/** Returns the first problem with the form, or null if it can be sent. */
export function validateInquiry({ name, email }: InquiryForm): string | null {
  if (!name.trim() || !email.trim()) return 'Name and Email are required fields.';
  if (!isNameValid(name)) return 'Please enter a valid name (at least 2 characters).';

  const emailCheck = validateEmailAddress(email);
  if (!emailCheck.isValid) return emailCheck.message || 'Please enter a valid email address.';

  if (!WEB3FORMS_ACCESS_KEY) {
    return 'Email inquiries are not set up yet (missing VITE_WEB3FORMS_ACCESS_KEY). You can still download the spec pack.';
  }
  return null;
}

interface InquiryInput {
  form: InquiryForm;
  specs: SnowboardSpecs;
  topGraphicFile: File | null;
  bottomGraphicFile: File | null;
}

export interface SentInquiry {
  /** Whether the design pack went with the email. If not, the shop has to ask for the art. */
  packAttached: boolean;
}

/**
 * Emails the specs to the shop, with the design pack attached if Web3Forms accepts it
 * (attachments need its paid plan). Otherwise the specs still go out, with a note to
 * collect the pack from the customer. Throws if the email itself can't be sent.
 */
export async function sendInquiry({ form, specs, topGraphicFile, bottomGraphicFile }: InquiryInput): Promise<SentInquiry> {
  const { name, email } = form;
  const specSheet = generateTextSpecs({ ...form, specs, topGraphicFile, bottomGraphicFile });

  const submit = async (message: string, attachment?: File) => {
    const body = new FormData();
    body.append('access_key', WEB3FORMS_ACCESS_KEY);
    body.append('subject', `❄️ New Snowboard Design Inquiry: ${name} (${(specs.length * 100).toFixed(0)}cm)`);
    body.append('from_name', name);
    body.append('email', email);
    body.append('message', message);
    if (attachment) body.append('attachment', attachment);
    await postToWeb3Forms(body);
  };

  const designPackage = await buildDesignPackage({ specs, specSheet, topGraphicFile, bottomGraphicFile });
  if (designPackage.size <= MAX_ATTACHMENT_BYTES) {
    try {
      await submit(specSheet, designPackage);
      return { packAttached: true };
    } catch (err) {
      console.warn('Sending with the design pack attached failed; retrying without it.', err);
    }
  }

  await submit(withoutAttachmentNote(specSheet));
  return { packAttached: false };
}

function withoutAttachmentNote(specSheet: string): string {
  return specSheet.replace(
    /The customer has attached[\s\S]*?specification sheet!/,
    'The design package ZIP could not be attached. Reply to the customer to collect it: they can download it from the designer.',
  );
}

async function postToWeb3Forms(body: FormData): Promise<void> {
  let response: Response;
  try {
    response = await fetch(WEB3FORMS_URL, { method: 'POST', body });
  } catch {
    // Browsers report rejected or oversized requests as a bare network error.
    throw new Error("Couldn't reach the email service. Check your connection and try again.");
  }

  const result = await response.json().catch(() => ({ success: false }));
  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Web3Forms API failed to process the inquiry.');
  }
}
