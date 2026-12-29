/**
 * Checks whether an email address is valid, permanent, and not obviously fake or placeholder.
 * Protects forms from garbage data and automated temporary email spam.
 * 
 * @param email The raw email address string to validate.
 * @returns { isValid: boolean; message?: string }
 */
export function validateEmailAddress(email: string): { isValid: boolean; message?: string } {
  const trimmed = email.trim().toLowerCase();

  // 1. Basic format regex check (Standard RFC 5322 compatible regex check)
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return { 
      isValid: false, 
      message: 'Please enter a valid email address structure (e.g. user@domain.com).' 
    };
  }

  // 2. Obviously fake/placeholder patterns (detects asdf, foo@bar, test@test.com, abc@abc.com, etc.)
  const fakePatterns = [
    /^(test|fake|placeholder|asdf|qwerty|foo|bar|user|admin|mail|dummy|temp|junk|anonymous|noone|nobody|testemail|testing)@/i,
    /^[a-z]@/i, // single letter local parts (e.g., a@example.com)
    /^(abc|xyz|123|123456)@/i,
    /@(test|fake|example|dummy|asdf|qwerty|localhost|domain|placeholder)\./i,
    /@(?:[a-zA-Z0-9-]+\.)*example\.(?:com|org|net)$/i, // RFC 2606 reserved domains
  ];

  if (fakePatterns.some((pattern) => pattern.test(trimmed))) {
    return {
      isValid: false,
      message: 'Please enter a genuine, permanent email address. Placeholder or test emails (e.g. test@test.com) are not accepted.',
    };
  }

  // 3. Disposable/Temporary email domain blacklist (detects popular burner mailboxes)
  const disposableDomains = new Set([
    'mailinator.com',
    'yopmail.com',
    'tempmail.com',
    'temp-mail.org',
    '10minutemail.com',
    'trashmail.com',
    'sharklasers.com',
    'guerrillamail.com',
    'dispostable.com',
    'getairmail.com',
    'maildrop.cc',
    'mintemail.com',
    'fakeinbox.com',
    'burnermail.io',
    'getnada.com',
    'throwawaymail.com',
    'boun.cr',
    'tempmailaddress.com',
    'crazymailing.com',
  ]);

  const domain = trimmed.split('@')[1];
  if (disposableDomains.has(domain)) {
    return {
      isValid: false,
      message: 'Temporary or disposable burner email addresses are not allowed. Please enter a valid, permanent email address.',
    };
  }

  return { isValid: true };
}
