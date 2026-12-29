// @vitest-environment node
import { createRequire } from 'module';

import { afterAll, describe, expect, it, vi } from 'vitest';

describe('next-sitemap config', () => {
  afterAll(() => {
    vi.unstubAllEnvs();
  });

  it('never generates robots.txt, so public/robots.txt is not overwritten in production', () => {
    vi.stubEnv('NEXT_PUBLIC_VERCEL_ENV', 'production');
    const config = createRequire(import.meta.url)('../../next-sitemap.js');

    expect(config.generateRobotsTxt).toBe(false);
  });
});
