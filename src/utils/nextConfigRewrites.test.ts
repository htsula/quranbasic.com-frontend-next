import { createRequire } from 'module';

import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);

type Rewrite = { source: string; destination: string };

// Next bundles path-to-regexp, which is what it uses to match rewrite sources
const { pathToRegexp } = require('next/dist/compiled/path-to-regexp');

const nextConfig = require('../../next.config.js');

describe('next.config.js rewrites', () => {
  it('never rewrite to /404 or to a path that is rewritten again', async () => {
    const { beforeFiles, afterFiles, fallback } = await nextConfig.rewrites();
    const rewrites: Rewrite[] = [...beforeFiles, ...afterFiles, ...fallback];
    const sources: RegExp[] = rewrites.map(({ source }) => pathToRegexp(source));

    expect(rewrites.length).toBeGreaterThan(0);
    rewrites.forEach(({ destination }) => {
      expect(destination).not.toBe('/404');
      sources.forEach((source) => expect(destination).not.toMatch(source));
    });
  });

  it('matches scanner URLs, so the source check above is meaningful', async () => {
    const { afterFiles } = await nextConfig.rewrites();
    const sources: RegExp[] = afterFiles.map(({ source }: Rewrite) => pathToRegexp(source));
    const isRewritten = (url: string) => sources.some((source) => source.test(url));

    expect(isRewritten('/index.php')).toBe(true);
    expect(isRewritten('/wp-admin/setup')).toBe(true);
    expect(isRewritten('/2/255')).toBe(false);
  });
});
