import { describe, expect, it } from 'vitest';
import { isAdminPath } from './PublicOnly';

describe('isAdminPath', () => {
  it('matches /admin and the pages under it, nothing else', () => {
    expect(['/admin', '/admin/', '/admin/chats/abc', '/admin/sign-in'].map(isAdminPath)).toEqual([true, true, true, true]);
    expect(['/', '/administrator', '/blog/admin', null].map(isAdminPath)).toEqual([false, false, false, false]);
  });
});
