import assert from 'node:assert/strict';
import { chromium, devices } from '@playwright/test';

const [before, after] = process.argv.slice(2);
assert.ok(before && after, 'Usage: node tests/docs/typography-navigation-performance.mjs <before-url> <after-url>');
const repetitions = Number(process.env.DOCS_PERF_REPETITIONS ?? 5);
assert.ok(Number.isInteger(repetitions) && repetitions > 0, 'DOCS_PERF_REPETITIONS must be a positive integer');
const profiles = [
  { name: 'unthrottled', cpu: 1, slow: false },
  { name: 'cpu4', cpu: 4, slow: false },
  { name: 'slow-network', cpu: 1, slow: true },
  { name: 'cpu4-slow-network', cpu: 4, slow: true },
];
const routes = [
  { name: 'button-desktop', from: 'button' },
  { name: 'chip-desktop', from: 'chip' },
  { name: 'modal-desktop', from: 'modal' },
  { name: 'button-mobile', from: 'button', mobile: true },
  { name: 'typography-direct' },
];
const typographyPath = '/foundation/typography';
const browser = await chromium.launch();

async function measure(url, profile, route) {
  const context = await browser.newContext(route.mobile ? devices['Pixel 7'] : { viewport: { width: 1440, height: 1000 } });
  try {
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    if (profile.cpu > 1) await session.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
    if (profile.slow) {
      await session.send('Network.enable');
      await session.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 150,
        downloadThroughput: 200_000,
        uploadThroughput: 93_750,
      });
    }
    if (!route.from) {
      await page.goto(new URL(typographyPath, url).href, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      return await page.evaluate(() => ({
        firstContentfulPaintMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
        fontRequests: performance.getEntriesByType('resource').filter(entry => /\.woff2?(?:\?|$)/.test(entry.name)).map(entry => ({
          path: new URL(entry.name).pathname,
          bytes: entry.encodedBodySize,
        })),
      }));
    }

    const documentRequests = [];
    page.on('request', request => {
      if (new URL(request.url()).pathname === typographyPath) {
        documentRequests.push({
          prefetch: Boolean(request.headers()['next-router-prefetch']),
          segment: request.headers()['next-router-segment-prefetch'] ?? null,
        });
      }
    });
    await page.goto(new URL('/components/' + route.from, url).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const sidebar = route.mobile
      ? page.getByRole('dialog', { name: '모바일 문서 메뉴' })
      : page.getByRole('complementary', { name: '문서 탐색' });
    if (route.mobile) {
      await page.getByRole('button', { name: '메뉴 열기' }).tap();
      await sidebar.getByRole('button', { name: 'Foundation', exact: true }).tap();
    }
    const typography = sidebar.getByRole('button', { name: 'Typography', exact: true });
    await typography.scrollIntoViewIfNeeded();
    // 같은 체류 시간을 주되 포인터를 올리거나 포커스를 옮기지 않아요.
    await page.waitForTimeout(750);
    const requestsBeforeInput = documentRequests.length;
    await typography.evaluate(button => {
      window.__eliTypographyTransition = new Promise(resolve => {
        button.addEventListener('click', () => {
          const start = performance.now();
          const observer = new MutationObserver(() => {
            if (document.querySelector('#docs-main h1')?.textContent?.trim() !== 'Typography') return;
            observer.disconnect();
            const headingMs = performance.now() - start;
            requestAnimationFrame(() => requestAnimationFrame(() => {
              resolve({
                headingMs,
                frameMs: performance.now() - start,
                resources: performance.getEntriesByType('resource')
                  .map(entry => ({
                    path: new URL(entry.name).pathname,
                    startMs: entry.startTime - start,
                    endMs: entry.responseEnd - start,
                    bytes: entry.encodedBodySize,
                  })),
              });
            }));
          });
          observer.observe(document.body, { childList: true, subtree: true, characterData: true });
        }, { capture: true, once: true });
      });
    });
    if (route.mobile) await typography.tap();
    else await typography.click();
    await page.getByRole('heading', { name: 'Typography', level: 1, exact: true }).waitFor();
    const observation = await page.evaluate(() => window.__eliTypographyTransition);
    return { ...observation, requestsBeforeInput, documentRequests };
  } finally {
    await context.close();
  }
}

try {
  const groups = await Promise.all(profiles.map(async profile => {
    const results = [];
    for (const route of routes) {
      for (let run = 0; run < repetitions; run++) {
        // 두 빌드를 교대로 먼저 실행해 브라우저와 호스트 순서 영향을 줄여요.
        const variants = run % 2 ? [['after', after], ['before', before]] : [['before', before], ['after', after]];
        for (const [build, url] of variants) results.push({ build, route: route.name, run, ...await measure(url, profile, route) });
      }
      process.stderr.write(profile.name + ' ' + route.name + '\n');
    }
    return { profile, results };
  }));
  console.log(JSON.stringify({ chromium: browser.version(), repetitions, groups }, null, 2));
} finally {
  await browser.close();
}
