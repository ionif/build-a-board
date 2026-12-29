import { describe, expect, it } from 'vitest';
import { validateEmailAddress } from './emailValidator';

describe('validateEmailAddress', () => {
  it.each(['sam@rider.co', 'First.Last+boards@mail.example-shop.com'])('accepts %s', (email) => {
    expect(validateEmailAddress(email).isValid).toBe(true);
  });

  it.each(['not-an-email', 'test@test.com', 'a@b.co', 'someone@mailinator.com', 'x@example.com'])('rejects %s', (email) => {
    expect(validateEmailAddress(email).isValid).toBe(false);
  });
});
