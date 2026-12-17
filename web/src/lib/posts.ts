import { PRESS_SEED, PRESS_POSTS } from './press-seed';
/**
 * Firestore 조회 (서버 전용).
 *
 * 클라이언트 SDK 대신 REST를 쓴다. 서버 컴포넌트에서 그대로 돌고, 발행 글은
 * 보안 규칙상 익명 읽기가 허용돼 있어 인증이 필요 없다. 이 덕분에 목록·상세가
 * 서버에서 완성된 HTML로 나가고, 기존의 seo-sync 정적 스냅샷 우회가 필요 없어진다.
 */

import 'server-only';
import { DEFAULT_LOCALE, HTML_LANG, type Locale } from '@/i18n/config';

// about-videos.ts도 같은 값과 decode()를 쓴다. 복사본을 늘리지 않으려고 내보낸다.
export const PROJECT_ID = 'gslthomepage';
// 공개용 웹 API 키. 실제 권한은 Firestore 보안 규칙이 통제한다 (비밀이 아님).
export const API_KEY = 'AIzaSyCjnuHSGhy97XOtoVC1fSwnGInLwVs1wok';

export type Category = 'news' | 'portfolio' | 'downloads';

export const CATEGORY_LABEL: Record<Category, string> = {
  news: '뉴스',
  portfolio: '포트폴리오',
  downloads: '자료실',
};

export type Attachment = { name: string; url: string; size?: number };
export type Mirror = { label: string; url: string };

export type Post = {
  id: string;
  category: Category;
  /** 없으면 'article'. 'press'는 우리가 본문을 소유하지 않는 외부 기사. */
  type?: 'article' | 'press';
  title: string;
  excerpt?: string;
  body?: string;
  thumbnail?: string;
  tags?: string[];
  attachments?: Attachment[];
  published?: boolean;
  pinned?: boolean;
  views?: number;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  /* press 전용 */
  sourceUrl?: string;
  outlet?: string;
  reporter?: string;
  publishedAt?: string;
  mirrors?: Mirror[];
};

/* ── Firestore 값 디코딩 ── */
export type FsValue = Record<string, unknown>;

export function decode(v: FsValue | null | undefined): unknown {
  if (v == null) return null;
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.timestampValue !== undefined) return new Date(v.timestampValue as string);
  if (v.nullValue !== undefined) return null;
  if (v.arrayValue) {
    const a = v.arrayValue as { values?: FsValue[] };
    return (a.values || []).map(decode);
  }
  if (v.mapValue) {
    const m = v.mapValue as { fields?: Record<string, FsValue> };
    return Object.fromEntries(Object.entries(m.fields || {}).map(([k, x]) => [k, decode(x)]));
  }
  return null;
}

const ENDPOINT =
  `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}` +
  `/databases/(default)/documents:runQuery?key=${API_KEY}`;

/**
 * Firestore 응답과 그것을 읽는 페이지의 캐시 수명 — **하루.** 반영은 시간이 아니라 저장이 시킨다.
 *
 * 2026-10-23 사이트가 멈췄다. Vercel Hobby의 Fast Origin Transfer(함수가 CDN으로 넘기는 데이터,
 * 월 10GB)를 넘겨 프로젝트가 일시 정지됐다(FAIR_USE_LIMITS_EXCEEDED). 원인이 이 값이었다 — 60초였다.
 * Header가 메뉴 설정을 여기서 읽으므로 **모든 페이지**가 1분짜리 ISR이 됐고, 수집기가 쉬지 않고
 * 들르는 사이트라 페이지마다 1분에 한 번씩 HTML과 RSC를 새로 만들어 CDN으로 다시 보냈다.
 *
 * 이제 관리자 화면이 저장할 때마다 사이트 전체 캐시를 비운다(/api/revalidate, /api/indexnow →
 * revalidatePath('/', 'layout')). 그래서 저장 직후 몇 초 안에 반영되고, 이 값은 그 호출이 빠졌을 때의
 * 안전망일 뿐이다 — 늦어도 하루 안에는 스스로 따라잡는다. about-videos.ts도 같은 값을 쓴다.
 */
export const REVALIDATE = 86400;

/**
 * 언론보도 본문·썸네일이 비어 있으면 코드 쪽 기본값으로 채운다.
 *
 * **Firestore 값이 있으면 손대지 않는다.** 관리자에서 본문을 채우거나 고치는 순간부터
 * 이 함수는 아무 일도 하지 않고, DB가 다시 유일한 원본이 된다. 코드 값은 그때까지의
 * 빈 지면을 막는 바닥일 뿐이다 — 자세한 사정은 press-seed.ts에 적었다.
 */
/** 사이트 글에는 줄표(—)를 쓰지 않는다. 관리자 글·상담 자료·AI 번역에 섞여 와도 화면에는 쌍점으로 낸다. */
export const undashText = (s: string) => s.replace(/[ \t]*—+[ \t]*/g, ': ');

export function undash(p: Post): Post {
  const q = { ...p };
  for (const k of ['title', 'excerpt', 'body'] as const) {
    const v = q[k];
    if (typeof v === 'string') q[k] = undashText(v);
  }
  return q;
}

function withPressSeed(p: Post): Post {
  const key = String(p.sourceUrl || '').trim();
  if (!key) return p;
  const seed = PRESS_SEED[key];
  if (!seed) return p;
  const out = { ...p };
  if (!String(p.body || '').trim()) out.body = seed.body;
  if (!String(p.thumbnail || '').trim()) out.thumbnail = seed.thumbnail;
  return out;
}

/**
 * 코드에만 있는 언론보도(PRESS_POSTS)를 목록에 더한다.
 *
 * DB에 같은 원문 주소나 같은 제목의 글이 있으면 더하지 않는다 — 관리자가 올린 쪽이 원본이다.
 * 제목까지 보는 이유는, 관리자가 포털 사본이 아닌 언론사 원문 주소로 올릴 수도 있기 때문이다.
 */
function withCodePosts(posts: Post[], category?: Category): Post[] {
  const urls = new Set(posts.map((p) => String(p.sourceUrl || '').trim()).filter(Boolean));
  const titles = new Set(posts.map((p) => String(p.title || '').trim()));
  const extra = PRESS_POSTS.filter(
    (p) =>
      (!category || p.category === category) &&
      !urls.has(String(p.sourceUrl)) &&
      !titles.has(p.title),
  );
  return [...posts, ...extra];
}

async function runQuery(body: unknown): Promise<Post[]> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) {
    throw new Error(`Firestore query failed: ${res.status} ${await res.text()}`);
  }
  const rows = (await res.json()) as Array<{ document?: { name: string; fields?: Record<string, FsValue> } }>;
  return rows
    .filter((r) => r.document)
    .map((r) => {
      const doc = r.document!;
      const fields = Object.fromEntries(
        Object.entries(doc.fields || {}).map(([k, v]) => [k, decode(v)]),
      );
      return undash(withPressSeed({ id: doc.name.split('/').pop()!, ...fields } as Post));
    });
}

/**
 * 상단 메뉴 노출 설정. 관리자 페이지의 '메뉴 설정' 탭이 settings/menus 문서에 쓴다.
 *
 * 이관하면서 이 연결이 빠져 있었다 — 관리자에서 끄고 켜도 사이트는 그대로였다.
 * 보안 규칙상 settings는 누구나 읽을 수 있으므로 인증 없이 서버에서 그대로 읽는다.
 *
 * 문서가 없을 때의 기본값에서 포트폴리오만 꺼 둔다. 올릴 시공사례가 아직 없어서
 * 빈 목록으로 안내하느니 메뉴에서 빼는 편이 낫다. 관리자에서 켜면 그 값이 이긴다.
 */
export type MenuKey = 'news' | 'downloads' | 'portfolio';

const MENU_FALLBACK: Record<MenuKey, boolean> = {
  news: true,
  downloads: true,
  portfolio: false,
};

export async function getMenuVisibility(): Promise<Record<MenuKey, boolean>> {
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}` +
        `/databases/(default)/documents/settings/menus?key=${API_KEY}`,
      { next: { revalidate: REVALIDATE } },
    );
    // 문서가 아직 없으면 404다. 오류가 아니라 '아직 설정한 적 없음'이므로 기본값을 쓴다.
    if (!res.ok) return MENU_FALLBACK;
    const doc = (await res.json()) as { fields?: Record<string, FsValue> };
    const out = { ...MENU_FALLBACK };
    for (const key of Object.keys(out) as MenuKey[]) {
      const raw = doc.fields?.[key];
      if (raw && 'booleanValue' in raw) out[key] = raw.booleanValue !== false;
    }
    return out;
  } catch {
    // 설정을 못 읽었다고 메뉴가 통째로 사라지면 안 된다. 기본값으로 계속 간다.
    return MENU_FALLBACK;
  }
}

/**
 * 관리자에서 끈 분류인가.
 *
 * '숨김'은 메뉴에서만 빼는 게 아니라 공개를 접는 것이다. 관리자에 그 설정을 넣을 때의
 * 요청도 "상단 메뉴, 게시물을 보일지 말지"였는데 처음엔 메뉴 쪽만 연결해서, 끈 분류의
 * 목록·상세 주소가 그대로 200으로 열리고 RSS에도 남아 있었다. 링크 하나만 알면 닿았다.
 *
 * 목록·상세·sitemap·RSS가 모두 이 함수 하나를 보게 해서, 한 군데만 막히고 다른 데로
 * 새는 상황을 만들지 않는다. 관리자에서 다시 켜면 그대로 돌아온다.
 */
export async function isHiddenCategory(category: Category): Promise<boolean> {
  const menus = await getMenuVisibility();
  return menus[category] === false;
}

export function isPress(p: Post): boolean {
  return p.type === 'press' && /^https?:\/\//i.test(String(p.sourceUrl || ''));
}

/** 정렬 기준 시각. press는 기사 발행일이라야 자사 글과 시간순이 섞이지 않는다. */
export function postTime(p: Post): number {
  if (isPress(p) && p.publishedAt) {
    const t = Date.parse(`${String(p.publishedAt).slice(0, 10)}T00:00:00+09:00`);
    if (!Number.isNaN(t)) return t;
  }
  return p.createdAt instanceof Date ? p.createdAt.getTime() : 0;
}

/** 카드에 찍을 날짜. press는 기사 발행일, 그 외는 등록일. */
export function postDateLabel(p: Post): string {
  if (isPress(p) && p.publishedAt) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(p.publishedAt));
    if (m) return `${m[1]}. ${m[2]}. ${m[3]}`;
  }
  return formatDate(p.createdAt);
}

/**
 * 서울 날짜로 적는다. 서버(Vercel)는 UTC라 getDate()를 쓰면 한국 시각 0~9시에 쓴 글이 하루 전
 * 날짜로 찍혔다. 사이트의 날짜는 모두 한국 날짜다.
 */
const SEOUL_DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function formatDate(d?: Date | null): string {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '';
  const [y, m, day] = SEOUL_DATE.format(d).split('-');
  return `${y}. ${m}. ${day}`;
}

/**
 * 그 언어로 쓴 카드 날짜 — 'October 7, 2026' · '2026年10月7日'. 한국어는 postDateLabel 그대로다.
 * 날짜는 이미 서울 날짜로 정해진 값(postDateLabel)에서 읽는다. 여기서 시간대를 다시 따지면
 * 서버(UTC)에서 하루가 밀린다.
 */
export function postDateText(p: Post, locale: Locale): string {
  const label = postDateLabel(p);
  if (locale === DEFAULT_LOCALE) return label;
  const m = /^(\d{4})\. (\d{2})\. (\d{2})$/.exec(label);
  if (!m) return label;
  return new Intl.DateTimeFormat(HTML_LANG[locale], {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

/**
 * 본문이 있는 글인가. 자료실 항목은 제목과 파일만 있는 경우가 많다 — 그런 지면은
 * 검색엔진에 따로 수집해 달라고 할 만한 내용이 없어 sitemap·RSS에서 빼고 noindex로 둔다.
 * 관리자에서 본문(요약)을 쓰면 그 순간부터 다시 포함된다.
 */
export function hasBody(p: Post): boolean {
  return Boolean(String(p.body || '').trim());
}

/** http(s)만 통과. javascript: 등 스킴 주입 차단. */
export function safeHttpUrl(u?: string): string {
  const s = String(u || '').trim();
  return /^https?:\/\//i.test(s) ? s : '';
}

/**
 * 이미지 경로 정규화.
 *
 * 기존 글의 썸네일은 'img/bizmoa1.JPG'처럼 선행 슬래시가 없다. 예전 정적 사이트는
 * 문서 루트에서 서빙돼 그대로 풀렸지만, /news/<id> 같은 중첩 라우트에서는
 * /news/img/... 로 잘못 풀리고 next/image는 아예 거부한다.
 * 관리자가 새로 올리는 이미지는 Cloudinary 절대 URL이라 그건 그대로 둔다.
 */
export function mediaUrl(u?: string): string {
  const s = String(u || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return ''; // javascript:, data: 등 차단
  return '/' + s.replace(/^\.?\//, '');
}

/**
 * 카드 목적지. 언론보도도 우리 지면으로 보낸다.
 *
 * 예전에는 곧장 원문으로 보냈는데, 그러면 그 기사들로 들어오는 내부 링크가 하나도 없어
 * 우리 지면이 검색에 잡히지 않는다. 지면에는 원문 보기 버튼이 크게 있어 한 번 더 누르면
 * 원문에 닿는다 — 대신 방문자가 먼저 이 회사의 맥락을 본다.
 */
export function postHref(p: Post): string {
  return `/news/${p.id}`;
}

export function postMirrors(p: Post): Mirror[] {
  if (!isPress(p) || !Array.isArray(p.mirrors)) return [];
  return p.mirrors
    .map((m) => ({ label: String(m?.label || '').trim(), url: safeHttpUrl(m?.url) }))
    .filter((m) => m.label && m.url);
}

/**
 * 카테고리별 발행 글. 최신순.
 *
 * 뉴스는 회사의 일지라 **날짜 내림차순만** 따른다. '상단 고정'을 우선하면 4월 글이 9월 글
 * 위에 서서 일지가 뒤섞였다. 고정은 자료실·포트폴리오에서만 순서를 바꾼다.
 * 상세 페이지의 이전·다음 글도 이 순서를 쓰므로 목록과 어긋나지 않는다.
 */
export async function getPosts(category: Category): Promise<Post[]> {
  const posts = await runQuery({
    structuredQuery: {
      from: [{ collectionId: 'posts' }],
      where: {
        compositeFilter: {
          op: 'AND',
          filters: [
            { fieldFilter: { field: { fieldPath: 'category' }, op: 'EQUAL', value: { stringValue: category } } },
            { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } },
          ],
        },
      },
    },
  });
  const pinFirst = category !== 'news';
  return withCodePosts(posts, category).sort(
    (a, b) =>
      (pinFirst ? Number(b.pinned === true) - Number(a.pinned === true) : 0) || postTime(b) - postTime(a),
  );
}

/** 모든 발행 글 (sitemap 등에서 사용) */
export async function getAllPosts(): Promise<Post[]> {
  const posts = await runQuery({
    structuredQuery: {
      from: [{ collectionId: 'posts' }],
      where: {
        fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } },
      },
    },
  });
  return withCodePosts(posts).sort((a, b) => postTime(b) - postTime(a));
}

/** 상세용 단건. 없거나 비공개면 null. */
export async function getPost(id: string): Promise<Post | null> {
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/posts/${encodeURIComponent(id)}?key=${API_KEY}`,
    { next: { revalidate: REVALIDATE } },
  );
  // DB에 없으면 코드에만 있는 보도인지 본다.
  const codePost = () => PRESS_POSTS.find((p) => p.id === id) ?? null;
  // 없는 글(404)과 비공개 글(403 — 규칙이 익명 읽기를 막는다)만 '없음'으로 본다.
  // 429·5xx 같은 일시 장애까지 '없음'으로 돌리면 멀쩡한 글이 404로 나가고, 검색엔진은
  // 404를 "삭제됨"으로 읽어 색인에서 뺀다(네이버 HTTP 규약 가이드: 서버 오류는 5xx).
  // 던지면 Next가 5xx를 내고, ISR은 직전에 만든 페이지를 계속 보여 준다.
  if (res.status === 404 || res.status === 403) return codePost();
  if (!res.ok) {
    const fallback = codePost();
    if (fallback) return fallback;
    throw new Error(`Firestore get failed: ${res.status}`);
  }
  const doc = (await res.json()) as { name?: string; fields?: Record<string, FsValue> };
  if (!doc.name) return codePost();
  const fields = Object.fromEntries(
    Object.entries(doc.fields || {}).map(([k, v]) => [k, decode(v)]),
  );
  const post = undash(withPressSeed({ id, ...fields } as Post));
  return post.published === false ? null : post;
}
