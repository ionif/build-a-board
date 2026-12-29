import type { SnowboardSpecs } from '../types';
import type { InquiryForm } from '../state/types';
import { buildDesignPackage } from './designPackage';
import { validateEmailAddress } from './emailValidator';
import { generateTextSpecs } from './specFormatter';

/** Inquiries are emailed through Web3Forms. See README.md for setting the key. */
const WEB3FORMS_ACCESS_KEY: string = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '';
const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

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

/** Emails the specs to the shop, with the design pack attached. Throws if sending fails. */
export async function sendInquiry({ form, specs, topGraphicFile, bottomGraphicFile }: InquiryInput): Promise<void> {
  const { name, email, message } = form;
  const specSheet = generateTextSpecs({ name, email, message, specs, topGraphicFile, bottomGraphicFile });
  const designPackage = await buildDesignPackage({ specs, specSheet, topGraphicFile, bottomGraphicFile });

  const body = new FormData();
  body.append('access_key', WEB3FORMS_ACCESS_KEY);
  body.append('subject', `❄️ New Snowboard Design Inquiry: ${name} (${(specs.length * 100).toFixed(0)}cm)`);
  body.append('from_name', name);
  body.append('email', email);
  body.append('message', specSheet);
  body.append('attachment', designPackage);

  const response = await fetch(WEB3FORMS_URL, { method: 'POST', body });
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Web3Forms API failed to process the inquiry.');
  }
}
