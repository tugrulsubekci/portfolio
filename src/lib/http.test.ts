import { describe, expect, it } from 'vitest';
import { clientIp, isSameOrigin, rateLimitKey, readJson } from './http';

const request = (headers: Record<string, string>, body?: string) =>
  new Request('https://tugrulsubekci.com/api/x', { method: 'POST', headers, body });

describe('isSameOrigin', () => {
  it('matches the origin against the host', () => {
    expect(isSameOrigin(request({ host: 'tugrulsubekci.com', origin: 'https://tugrulsubekci.com' }))).toBe(true);
    expect(isSameOrigin(request({ host: 'tugrulsubekci.com', origin: 'https://evil.example' }))).toBe(false);
    expect(isSameOrigin(request({ host: 'tugrulsubekci.com' }))).toBe(false);
    expect(isSameOrigin(request({ host: 'tugrulsubekci.com', origin: 'not a url' }))).toBe(false);
  });
});

describe('clientIp', () => {
  it('prefers x-real-ip, then the first x-forwarded-for hop', () => {
    expect(clientIp(request({ 'x-real-ip': '1.1.1.1', 'x-forwarded-for': '2.2.2.2' }))).toBe('1.1.1.1');
    expect(clientIp(request({ 'x-forwarded-for': '2.2.2.2, 3.3.3.3' }))).toBe('2.2.2.2');
    expect(clientIp(request({}))).toBe('unknown');
  });
});

describe('rateLimitKey', () => {
  it('changes with the day and the salt', () => {
    const day1 = new Date('2026-11-17T23:59:00Z');
    const day2 = new Date('2026-11-18T00:01:00Z');
    expect(rateLimitKey('1.2.3.4', 's', day1)).toBe(rateLimitKey('1.2.3.4', 's', new Date('2026-11-17T00:00:00Z')));
    expect(rateLimitKey('1.2.3.4', 's', day1)).not.toBe(rateLimitKey('1.2.3.4', 's', day2));
    expect(rateLimitKey('1.2.3.4', 's', day1)).not.toBe(rateLimitKey('1.2.3.4', 't', day1));
  });
});

describe('readJson', () => {
  it('parses a small JSON body', async () => {
    expect(await readJson(request({}, '{"a":1}'), 100)).toEqual({ json: { a: 1 } });
  });

  it('rejects a body that is too large or not JSON', async () => {
    expect(await readJson(request({ 'content-length': '500' }, '{}'), 100)).toEqual({ status: 413 });
    expect(await readJson(request({}, 'x'.repeat(101)), 100)).toEqual({ status: 413 });
    expect(await readJson(request({}, '{nope'), 100)).toEqual({ status: 400 });
  });
});
