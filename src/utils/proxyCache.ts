const CACHEABLE_METHODS = ['GET', 'HEAD'];
const CACHEABLE_URL_PREFIX = '/api/proxy/content/';

/**
 * Headers for successful content responses. The content is identical for all
 * users, and every new deployment starts with a fresh CDN cache.
 */
export const CACHEABLE_RESPONSE_HEADERS = {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  'Cache-Control': 'public, max-age=604800', // browser: 1 week
  // eslint-disable-next-line @typescript-eslint/naming-convention
  'Vercel-CDN-Cache-Control': 'public, max-age=2592000', // Vercel CDN: 30 days
};

/**
 * Whether the response to a proxy request may be cached and shared between users.
 *
 * @param {string} method
 * @param {string} url the original request url, before the proxy path rewrite.
 * @returns {boolean}
 */
export const isCacheableProxyRequest = (method?: string, url?: string): boolean =>
  CACHEABLE_METHODS.includes(method ?? '') && !!url?.startsWith(CACHEABLE_URL_PREFIX);
