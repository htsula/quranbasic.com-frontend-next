import { describe, expect, it } from 'vitest';

import { isCacheableProxyRequest } from './proxyCache';

describe('isCacheableProxyRequest', () => {
  it.each(['GET', 'HEAD'])('caches %s content requests', (method) => {
    expect(isCacheableProxyRequest(method, '/api/proxy/content/api/qdc/chapters?language=en')).toBe(
      true,
    );
  });

  it.each([
    ['POST', '/api/proxy/content/api/qdc/chapters'],
    ['GET', '/api/proxy/search/v1/search?query=light'],
    ['GET', '/api/proxy/auth/users/profile'],
    ['GET', '/api/proxy/quran-reflect/v1/posts'],
    ['GET', '/api/proxy/auth/users?next=/api/proxy/content/'],
    ['GET', undefined],
    [undefined, '/api/proxy/content/api/qdc/chapters'],
  ])('does not cache %s %s', (method, url) => {
    expect(isCacheableProxyRequest(method, url)).toBe(false);
  });
});
