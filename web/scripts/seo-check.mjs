/**
 * 검색 노출 회귀 검사.
 *
 * 규칙을 문서에 적어 두면 다음 페이지에서 또 어긋난다. 실제로 그렇게 됐다 —
 * 제목이 77자, 설명이 224자까지 늘어나 검색 결과에서 잘리고 있었고,
 * llms.txt는 구 사이트 주소를 안내해 **링크 다섯 개가 전부 404**였다.
 * 둘 다 화면만 봐서는 알 수 없는 종류라, 사람이 눈으로 볼 것을 기대하면 안 된다.
 *
 * **배포본 URL로 돌린다.** 빌드 산출물이 아니라 실제로 나가는 HTML을 본다.
 *
 *   SEO_DELAY=250 node scripts/seo-check.mjs https://www.gslt.kr
 */

import { readFileSync } from 'node:fs';
import LIMITS from '../src/lib/seo-limits.json' with { type: 'json' };

const BASE = (process.argv[2] || 'https://www.gslt.kr').replace(/\/$/, '');

// 외국어 판이 생겨 운영에 보내는 요청이 200건을 넘는다. 몰아서 보내면 Vercel 방화벽이 이 IP에 잠시 403을 낸다
// (2026-11 실측). SEO_DELAY=밀리초 를 주면 요청마다 그만큼 쉰다 — 운영을 볼 때는 250 정도를 준다.
const DELAY = Number(process.env.SEO_DELAY || 0);
if (DELAY) {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (...args) => {
    await new Promise((r) => setTimeout(r, DELAY));
    return realFetch(...args);
  };
}

// 상한은 src/lib/seo.ts와 같은 파일에서 읽는다. 두 곳에 숫자를 따로 적으면 한쪽만 고쳐진다.
const { TITLE_MAX, DESC_MIN, DESC_MAX } = LIMITS; // 제목 30자 = 한글 기준 구글 표시 폭

// 네이버에서 이 회사를 찾는 말. 홈 제목에 이 말이 없어서, 제목이 이 말 그대로인 같은 회사
// 가구 쇼핑몰(gslf.kr)이 상호 검색 1위를 가져갔다(2026-09). 누가 제목을 다듬다 빠뜨리면
// 조용히 같은 일이 되풀이되므로 실패로 막는다.
const BRAND_QUERY = '지에스엘티';

const ROUTES = [
  '/', '/about', '/siot', '/bizmoa', '/morak',
  '/news', '/downloads', '/faq', '/contact', '/support',
  '/solutions/smart-office', '/solutions/smart-home', '/solutions/smart-building',
  '/solutions/unmanned-automation', '/solutions/ai-building-bms', '/solutions/ai-office',
  '/siot/meeting-room', '/siot/lounge', '/siot/restroom',
];
// 한국어판만 있는 페이지(공간별 IoT 솔루션, src/lib/space-solutions.ts). 한국어 검사는 같이 받고,
// 외국어 판 검사 대신 '다른 언어 판을 알리지 않는가 · 외국어 주소는 404인가'를 본다. 페이지를 늘리면 여기도 늘린다.
// 한국어 전용 공간별 솔루션 쪽 — 이름표(space-names.ts)가 18종의 원본이다
const KO_ONLY = [...readFileSync(new URL('../src/lib/space-names.ts', import.meta.url), 'utf8').matchAll(/^  '([a-z0-9-]+)': \{ name:/gm)].map((m) => `/solutions/${m[1]}`);
ROUTES.push(...KO_ONLY);

let fail = 0;
const bad = (msg) => { fail++; console.log(`  ✗ ${msg}`); };
const ok = (msg) => console.log(`  ✓ ${msg}`);

async function text(url) {
  const res = await fetch(url, { redirect: 'follow' });
  return { status: res.status, type: res.headers.get('content-type') || '', body: await res.text() };
}

function pick(html, re) {
  const m = re.exec(html);
  return m ? m[1] : '';
}

/** React가 속성·<title>에 넣는 이스케이프를 푼다. 보도 제목의 따옴표가 &#x27;로 나온다. */
function unescapeHtml(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/** 제목 틀 ' | 지에스엘티'. 공유 그림 속 제목은 틀을 뺀 값이다(lib/og.ts). */
const TITLE_SUFFIX = ` | ${BRAND_QUERY}`;

/* ── 1. 페이지별 핵심 태그 ── */
console.log('\n══ 핵심 태그 ══');
const seenDesc = new Map();
/** 페이지 HTML. 공유 이미지 검사(6)가 다시 받지 않고 쓴다. */
const pages = new Map();
for (const route of ROUTES) {
  const { status, body } = await text(BASE + route);
  if (status !== 200) { bad(`${route} HTTP ${status}`); continue; }
  pages.set(route, body);

  const title = pick(body, /<title>([^<]*)<\/title>/);
  const desc = pick(body, /<meta name="description" content="([^"]*)"/);
  const canonical = pick(body, /<link rel="canonical" href="([^"]*)"/);

  const notes = [];
  if (!title) notes.push('제목 없음');
  else if (title.length > TITLE_MAX) notes.push(`제목 ${title.length}자(>${TITLE_MAX})`);
  if (!desc) notes.push('설명 없음');
  else if (desc.length > DESC_MAX) notes.push(`설명 ${desc.length}자(>${DESC_MAX})`);
  else if (desc.length < DESC_MIN) notes.push(`설명 ${desc.length}자(<${DESC_MIN})`);
  if (!canonical) notes.push('canonical 없음');
  if (title && !title.includes(BRAND_QUERY)) notes.push(`제목에 '${BRAND_QUERY}' 없음`);
  if (route === '/' && title && !title.startsWith(BRAND_QUERY)) notes.push(`홈 제목이 '${BRAND_QUERY}'로 시작하지 않음`);
  // 큰 제목은 한 페이지에 하나, 그림에는 설명 글(꾸밈 그림은 alt="") — SEO 점검 보고서의 페이지 기본 요소·이미지 항목
  const h1 = (body.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) notes.push(`h1 ${h1}개`);
  const noAlt = [...body.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\salt=/.test(m[0])).length;
  if (noAlt) notes.push(`alt 없는 그림 ${noAlt}개`);

  // 설명이 페이지마다 같으면 검색엔진이 어느 쪽을 보여줄지 정하지 못한다.
  if (desc) {
    const prev = seenDesc.get(desc);
    if (prev) notes.push(`설명이 ${prev}와 동일`);
    else seenDesc.set(desc, route);
  }

  if (notes.length) bad(`${route} — ${notes.join(' · ')}`);
  else ok(`${route}  제목 ${title.length}자 · 설명 ${desc.length}자`);
}

/* ── 2. canonical이 sitemap과 같은 주소를 가리키는가 ── */
console.log('\n══ canonical ↔ sitemap ══');
{
  const { body } = await text(`${BASE}/sitemap.xml`);
  const locs = new Set([...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  for (const route of ROUTES) {
    const { body: html } = await text(BASE + route);
    const canonical = pick(html, /<link rel="canonical" href="([^"]*)"/);
    if (!canonical) continue;
    if (!locs.has(canonical)) bad(`${route} canonical(${canonical})이 sitemap에 없다`);
  }
  if (!fail) ok(`sitemap ${locs.size}건과 canonical이 일치`);
}

/* ── 3. llms.txt의 링크가 살아 있는가 ──
   이번 사고가 정확히 이 검사가 없어서 생겼다. 파일이 200이라고 내용이 맞는 것은 아니다. */
console.log('\n══ llms.txt ══');
{
  const { status, body } = await text(`${BASE}/llms.txt`);
  if (status !== 200) bad(`llms.txt HTTP ${status}`);
  else {
    const urls = [...body.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map((m) => m[1]);
    const own = urls.filter((u) => u.startsWith(BASE));
    let dead = 0;
    for (const u of own) {
      const res = await fetch(u, { method: 'GET', redirect: 'follow' });
      if (res.status !== 200) { bad(`llms.txt 링크 ${res.status} — ${u}`); dead++; }
    }
    if (!dead) ok(`자사 링크 ${own.length}건 전부 200 (외부 ${urls.length - own.length}건은 검사 제외)`);

    for (const word of ['테스트', '안녕하세요']) {
      if (body.includes(word)) bad(`llms.txt에 '${word}'가 남아 있다`);
    }
    // .html은 **자사 주소에서만** 문제다. 구 사이트 흔적을 잡으려는 검사인데,
    // 언론사 원문 주소에도 흔히 들어 있어(forbeskorea.co.kr/…/articleView.html)
    // 구분하지 않으면 정상을 결함으로 잡는다.
    const ownHtml = own.filter((u) => u.includes('.html'));
    if (ownHtml.length) bad(`llms.txt의 자사 링크에 .html이 남아 있다 — ${ownHtml.join(', ')}`);
    if (!body.includes('2026 소비자 선정 최고의 브랜드 대상')) {
      bad('llms.txt의 수상명이 실제와 다르다');
    }
  }
}

/* ── 4. 구조화 데이터 ── */
console.log('\n══ 구조화 데이터 ══');
{
  const need = {
    '/': ['Organization', 'WebSite', 'Service', 'LocalBusiness'],
    '/about': ['BreadcrumbList'],
    '/siot': ['SoftwareApplication', 'BreadcrumbList'],
    '/faq': ['FAQPage', 'BreadcrumbList'],
    '/news': ['BreadcrumbList'],
    '/contact': ['BreadcrumbList'],
    '/solutions/smart-office': ['Service', 'FAQPage', 'BreadcrumbList'],
    '/solutions/ai-building-bms': ['Service', 'FAQPage', 'BreadcrumbList'],
  };
  for (const [route, types] of Object.entries(need)) {
    const { body } = await text(BASE + route);
    const blocks = [...body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    let parsed = 0;
    const found = new Set();
    for (const b of blocks) {
      try {
        const d = JSON.parse(b[1]);
        parsed++;
        JSON.stringify(d).replace(/"@type":"([^"]+)"/g, (_, t) => found.add(t));
      } catch (e) {
        bad(`${route} JSON-LD 파싱 실패: ${e.message}`);
      }
    }
    const missing = types.filter((t) => !found.has(t));
    if (missing.length) bad(`${route} — ${missing.join(', ')} 없음`);
    else ok(`${route}  블록 ${parsed}개 · ${types.join(', ')}`);
  }
}

/* ── 5. 부속 파일 ── */
console.log('\n══ 부속 파일 ══');
for (const [path, wantType] of [
  ['/robots.txt', 'text/plain'],
  ['/sitemap.xml', 'xml'],
  ['/rss.xml', 'rss'],
  ['/manifest.webmanifest', 'json'],
  ['/img/og-image.png', 'image/png'],
]) {
  const res = await fetch(BASE + path, { redirect: 'follow' });
  if (res.status !== 200) bad(`${path} HTTP ${res.status}`);
  else if (!(res.headers.get('content-type') || '').includes(wantType)) {
    bad(`${path} content-type이 ${res.headers.get('content-type')}`);
  } else ok(`${path}`);
}

/* ── 6. 공유 이미지(og:image) ──
   카톡에 링크를 올리면 뜨는 그림. 페이지마다 제목이 들어간 그림(/og/<경로>)을 쓰고, 사진이 더 나은
   페이지(회사소개 등)만 사진을 쓴다. 그림 주소가 죽어도 페이지는 멀쩡히 열려서 화면만 봐서는 모른다.

   /og 그림은 응답의 x-og-title(그림에 찍은 제목)이 페이지 <title>에서 틀을 뺀 값과 같아야 한다.
   제목은 lib/og.ts가 페이지와 따로 들고 있어, 페이지 제목만 고치면 그림에 예전 제목이 남는다.
   홈은 그림에 제목 없이 로고만 그려 대조하지 않는다(x-og-title은 지문 대조에만 쓴다).

   그림 주소의 h(제목 지문)는 응답의 x-og-hash와 같아야 한다. 다르면 제목을 고쳐도 주소가 그대로라
   카카오가 예전 썸네일을 계속 내고, 라우트도 그 주소를 1년 캐시하지 않는다(짧은 캐시로 매번 그린다). */
console.log('\n══ 공유 이미지 ══');
{
  // 약관·처리방침도 본다. 1(핵심 태그)의 검사 대상이 아니어서 제목·설명 길이 규칙은 걸지 않는다.
  // 그래도 링크는 카톡에 올라가므로 그림은 다른 페이지와 같은 기준으로 확인한다.
  for (const route of ['/legal/privacy', '/legal/terms']) {
    const { status, body } = await text(BASE + route);
    if (status === 200) pages.set(route, body);
    else bad(`${route} HTTP ${status}`);
  }

  // 뉴스 글도 몇 건 본다. 대표 사진이 없는 글이 제목 그림으로 가는지 여기서만 확인된다.
  const { body: rss } = await text(`${BASE}/rss.xml`);
  const posts = [...rss.matchAll(/<link>https?:\/\/[^<]*?(\/news\/[^<]+)<\/link>/g)].map((m) => m[1]).slice(0, 3);
  for (const route of posts) {
    const { status, body } = await text(BASE + route);
    if (status === 200) pages.set(route, body);
    else bad(`${route} HTTP ${status}`);
  }

  for (const [route, html] of pages) {
    const content = unescapeHtml(pick(html, /<meta property="og:image" content="([^"]*)"/));
    if (!content) { bad(`${route} og:image 없음`); continue; }
    const alt = pick(html, /<meta property="og:image:alt" content="([^"]*)"/);
    // og:image는 metadataBase(정본 주소)로 나간다. 미리보기·로컬 배포를 검사할 때도 그 배포의
    // 그림을 받아야 하므로 자사 주소는 BASE로 바꿔 받는다. 외부(Cloudinary) 사진은 그대로.
    const u = new URL(content);
    const own = /(^|\.)gslt\.kr$/.test(u.hostname);
    const target = own ? BASE + u.pathname + u.search : content;
    const res = await fetch(target, { redirect: 'follow' });
    const type = res.headers.get('content-type') || '';
    await res.arrayBuffer();

    const notes = [];
    if (res.status !== 200) notes.push(`HTTP ${res.status}`);
    else if (!type.startsWith('image/')) notes.push(`content-type이 ${type}`);
    if (!alt) notes.push('og:image:alt 없음');

    if (own && u.pathname.startsWith('/og')) {
      const width = pick(html, /<meta property="og:image:width" content="([^"]*)"/);
      const height = pick(html, /<meta property="og:image:height" content="([^"]*)"/);
      if (width !== '1200' || height !== '630') notes.push(`크기 ${width || '?'}×${height || '?'}(1200×630이어야)`);
      const drawn = decodeURIComponent(res.headers.get('x-og-title') || '');
      // 그림을 못 그리면 라우트가 예전 고정 그림으로 넘긴다(307). 200 PNG라도 제목이 없다.
      if (!drawn) notes.push('그림에 제목 없음(x-og-title 없음 — 기본 그림이 나갔다)');
      else if (route !== '/') {
        const title = unescapeHtml(pick(html, /<title>([^<]*)<\/title>/));
        const want = title.endsWith(TITLE_SUFFIX) ? title.slice(0, -TITLE_SUFFIX.length) : title;
        if (drawn !== want) notes.push(`그림 제목 '${drawn}' ≠ 페이지 제목 '${want}'`);
      }
      if (drawn) {
        const h = u.searchParams.get('h');
        const served = res.headers.get('x-og-hash');
        if (!h) notes.push('주소에 h(제목 지문) 없음 — 제목을 고쳐도 카톡이 예전 그림을 낸다');
        else if (h !== served) notes.push(`주소의 h=${h} ≠ 그림 제목의 지문 ${served || '(x-og-hash 없음)'}`);
        // 같은 주소는 CDN이 한 번 그린 것을 계속 낸다. 짧으면 요청마다 함수가 그린다.
        if (!/max-age=31536000/.test(res.headers.get('cache-control') || '')) {
          notes.push(`cache-control이 ${res.headers.get('cache-control')}`);
        }
      }
    }

    if (notes.length) bad(`${route} og:image ${u.pathname}${u.search} — ${notes.join(' · ')}`);
    else ok(`${route}  ${u.pathname}${u.search}`);
  }
}

/* ── 7. 외국어 판(/en · /zh · /ja) ──
   한국어 페이지마다 같은 경로의 영어·중국어·일본어 판이 있다(2026-11). 판마다 본다:
   200 · <html lang> · 제목 틀(' | GSLT', 홈은 'GSLT') · 설명 · canonical이 자기 주소이고 sitemap에 있는가 ·
   hreflang 네 언어 + x-default · 화면 글자에 한글이 남지 않았는가(번역 누락).
   한국어 판도 hreflang을 갖는지 본다. 글자 수 상한은 한글 기준이라 외국어에는 걸지 않는다. */
console.log('\n══ 외국어 판 ══');
{
  const LANGS = { en: 'en', zh: 'zh-CN', ja: 'ja' };
  const { body: sitemapXml } = await text(`${BASE}/sitemap.xml`);
  const locs = new Set([...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  const own = (u) => u.replace(/^https:\/\/www\.gslt\.kr/, BASE);
  const ogSeen = new Map();

  /** 화면에 보이는 글자의 한글 — 스크립트·스타일·주석·언어 고르기의 '한국어'는 뺀다. */
  function hangulLeak(html) {
    const body = html.slice(html.indexOf('<body'));
    const textOnly = body
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<style[\s\S]*?<\/style>/g, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/한국어/g, ' ');
    const attrs = [...body.matchAll(/(?:aria-label|alt|title|placeholder)="([^"]*[가-힣][^"]*)"/g)].map((m) => m[1]);
    const words = textOnly.match(/[가-힣][가-힣\s·.,()]{0,24}/g) ?? [];
    return [...words.map((w) => w.trim()), ...attrs].filter(Boolean);
  }

  const hreflangOf = (html) =>
    Object.fromEntries([...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));

  for (const route of ROUTES) {
    const koHtml = pages.get(route);
    if (KO_ONLY.includes(route)) {
      if (koHtml && Object.keys(hreflangOf(koHtml)).length) bad(`${route} (ko 전용) hreflang이 있다`);
      for (const l of Object.keys(LANGS)) {
        const { status } = await text(`${BASE}/${l}${route}`);
        if (status !== 404) bad(`/${l}${route} HTTP ${status} — 한국어 전용 페이지는 외국어 판이 없어야 한다`);
      }
      continue;
    }
    if (koHtml) {
      const alt = hreflangOf(koHtml);
      const missing = ['ko', 'en', 'zh-CN', 'ja', 'x-default'].filter((k) => !alt[k]);
      if (missing.length) bad(`${route} (ko) hreflang 없음: ${missing.join(', ')}`);
    }
    for (const [l, htmlLang] of Object.entries(LANGS)) {
      const path = route === '/' ? `/${l}` : `/${l}${route}`;
      const { status, body } = await text(BASE + path);
      if (status !== 200) { bad(`${path} HTTP ${status}`); continue; }
      const notes = [];
      // 배포본은 <html>에 data-dpl-id가 lang 앞에 붙는다.
      if (pick(body, /<html[^>]*\slang="([^"]*)"/) !== htmlLang) notes.push(`<html lang> ≠ ${htmlLang}`);
      const title = unescapeHtml(pick(body, /<title>([^<]*)<\/title>/));
      if (route === '/' ? title !== 'GSLT' : !title.endsWith(' | GSLT')) notes.push(`제목 '${title}'`);
      if (/[가-힣]/.test(title)) notes.push('제목에 한글');
      const desc = unescapeHtml(pick(body, /<meta name="description" content="([^"]*)"/));
      if (!desc) notes.push('설명 없음');
      else if (/[가-힣]/.test(desc)) notes.push('설명에 한글');
      const canonical = pick(body, /<link rel="canonical" href="([^"]*)"/);
      const want = `https://www.gslt.kr${path}`;
      if (canonical !== want) notes.push(`canonical ${canonical || '없음'} ≠ ${want}`);
      else if (!locs.has(canonical)) notes.push('canonical이 sitemap에 없다');
      const alt = hreflangOf(body);
      const missing = ['ko', 'en', 'zh-CN', 'ja', 'x-default'].filter((k) => !alt[k]);
      if (missing.length) notes.push(`hreflang 없음: ${missing.join(', ')}`);
      const og = unescapeHtml(pick(body, /<meta property="og:image" content="([^"]*)"/));
      if (!og) notes.push('og:image 없음');
      else {
        // 외국어 판은 거의 모두 같은 로고 그림이다 — 주소마다 한 번만 받는다(같은 그림을 수십 번 받으면 방화벽이 403을 낸다).
        if (!ogSeen.has(og)) {
          const res = await fetch(own(og), { redirect: 'follow' });
          await res.arrayBuffer();
          ogSeen.set(og, res.status === 200 && (res.headers.get('content-type') || '').startsWith('image/') ? '' : `og:image ${res.status}`);
        }
        if (ogSeen.get(og)) notes.push(ogSeen.get(og));
      }
      const leak = hangulLeak(body);
      if (leak.length) notes.push(`한글 남음 ${leak.length}곳: ${leak.slice(0, 4).map((w) => `'${w}'`).join(', ')}`);
      if (notes.length) bad(`${path} — ${notes.join(' · ')}`);
      else ok(`${path}  ${title}`);
    }
  }
}

console.log(fail === 0 ? '\n✓ 전부 통과' : `\n✗ 문제 ${fail}건`);
process.exit(fail === 0 ? 0 : 1);
