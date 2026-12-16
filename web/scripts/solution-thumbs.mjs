/**
 * 공간별 IoT 솔루션 목록(/solutions) 카드의 미리보기 그림을 만든다.
 *
 * 각 상세 페이지 첫 화면의 장면(HeroScene)에서 그림 부분만 찍는다(아래 자막 줄 제외). 그래서 카드를 누르면
 * 같은 그림이 첫 화면에 그대로 나온다. 예전에는 제안서 장표 그림의 위쪽을 잘라 썼다. 그러다 보니 장표가 없는
 * 솔루션은 빈 판이 됐고, 가로로 긴 장표는 깨져 보였다. 모션 최소화로 찍어 장면의 대표 정지 화면을 남긴다.
 * 장면을 고치면 다시 돌린다.
 *
 *   (dev 서버를 띄운 뒤) node scripts/solution-thumbs.mjs [baseUrl]
 *
 * 결과: 저장소 루트 img/solutions/thumbs/<slug>.webp(git add 해야 배포에 실린다)와 web/public/img 사본.
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.argv[2] || 'http://localhost:3100';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, '../../img/solutions/thumbs');
const PUB = path.resolve(here, '../public/img/solutions/thumbs');
mkdirSync(OUT, { recursive: true });
mkdirSync(PUB, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
const page = await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

await page.goto(`${BASE}/solutions`, { waitUntil: 'networkidle2' });
const slugs = await page.$$eval('main ul > li > a[href^="/solutions/"]', (as) => as.map((a) => a.getAttribute('href').split('/').pop()));
if (slugs.length === 0) throw new Error('/solutions 에서 카드를 찾지 못했습니다');

for (const slug of slugs) {
  await page.goto(`${BASE}/solutions/${slug}`, { waitUntil: 'networkidle2' });
  // 판의 둥근 모서리·테두리를 걷어 그림이 카드 바탕(#0c0e15)에 이어지게 한다
  await page.addStyleTag({ content: '[class*="stage"]{border-radius:0!important;border:0!important;box-shadow:none!important}' });
  const art = await page.evaluateHandle(
    () => document.querySelector('main section .grid > :nth-child(2) [class*="stage"]')?.firstElementChild ?? null,
  );
  const el = art.asElement();
  if (!el) throw new Error(`${slug}: 첫 화면 장면을 찾지 못했습니다`);
  const file = path.join(OUT, `${slug}.webp`);
  await el.screenshot({ path: file, type: 'webp', quality: 82 });
  copyFileSync(file, path.join(PUB, `${slug}.webp`));
  console.log(`✓ ${slug}`);
}

await browser.close();
console.log(`${slugs.length}개 → ${OUT}`);
