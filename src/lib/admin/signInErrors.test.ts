import { describe, expect, it } from 'vitest';
import { NOT_THE_OWNER, signInErrorMessage } from './signInErrors';

describe('signInErrorMessage', () => {
  it('says nothing without an error', () => {
    expect(signInErrorMessage(undefined)).toBeNull();
    expect(signInErrorMessage('')).toBeNull();
  });

  it('tells a refused account that the attempt was logged', () => {
    expect(signInErrorMessage(NOT_THE_OWNER)).toMatch(/logged/);
  });

  it('gives any other code a generic message', () => {
    expect(signInErrorMessage('state_mismatch')).toBe('That sign-in didn’t work. Try again.');
  });
});
