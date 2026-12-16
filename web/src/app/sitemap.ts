import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
import { FIELDS } from '@/lib/fields';
import { SCENES } from '@/lib/scenes';
import { SPACE_SOLUTIONS } from '@/lib/space-solutions';
import { getAllPosts, getMenuVisibility, hasBody, isPress, postTime } from '@/lib/posts';
import { LOCALES } from '@/i18n/config';
import { languageAlternates, localeUrl } from '@/lib/seo';

/**
 * sitemap.xml — 검색엔진에 어떤 주소가 있는지 알려준다.
 *
 * 구 사이트에는 수동으로 관리하는 sitemap.xml이 있었는데 이관하며 빠졌고, 그동안
 * 새로 만든 /contact·/support·/legal/* 과 올린 글들이 목록에 아예 없었다.
 * 이제 Firestore를 읽어 실제 발행된 글까지 자동으로 채운다 — 글을 올리면 사람이
 * 손대지 않아도 다음 재생성 때 목록에 들어간다.
 *
 * 언론보도도 넣는다. 예전에는 상세가 원문으로 바로 넘어가 색인할 것이 없었지만, 이제
 * 제목·우리가 쓴 요약·매체·일자·원문 링크를 담은 우리 지면이 있다. 이 회사를 다룬
 * 보도가 검색에서 우리 주소로 잡히려면 이 주소들이 목록에 있어야 한다.
 *
 * 관리자에서 끈 분류는 목록도 개별 글도 넣지 않는다. 처음엔 '숨김은 메뉴에서만 빼는 것'
 * 으로 보고 개별 글을 남겼는데, 그러면 끈 글이 계속 색인되어 검색결과로 닿는다.
 * 숨김은 공개를 접는 것이고, 사이트는 그 글에 404를 낸다 — 목록에 넣으면 거짓말이 된다.
 *
 * 영어·중국어·일본어 판(/en · /zh · /ja)도 같은 목록으로 낸다. 주소마다 네 언어 판을 서로 알린다
 * (xhtml:link hreflang) — 페이지 머리의 hreflang과 같은 값이다(lib/seo.ts languageAlternates).
 */
// 하루. 관리자 저장 때 /api/revalidate·/api/indexnow가 전체 캐시를 비우므로 바뀐 내용은 그때 바로 따라온다.
// 짧게 두면 크롤러 방문마다 다시 만들어 Vercel 전송량이 쌓인다(2026-10-23 사이트 정지 — posts.ts REVALIDATE 참고).
export const revalidate = 86400;

type Entry = MetadataRoute.Sitemap[number];

/**
 * 한국어 항목 하나를 네 언어 항목으로 늘린다. 한국어 주소는 지금까지 낸 그대로다(홈은 슬래시 없이).
 * 경로는 항목의 url에서 SITE.url을 뗀 한국어 기준 경로다.
 */
function withLocales(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  return entries.flatMap((e) => {
    const path = e.url.slice(SITE.url.length) || '/';
    const alternates = { languages: languageAlternates(path) };
    return LOCALES.map((l): Entry => ({
      ...e,
      url: l === 'ko' ? e.url : localeUrl(l, path),
      alternates,
    }));
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE.url;

  // 공간별 IoT 솔루션 · 3D 스마트빌딩 — 한국어판만 있어 네 언어로 늘리지 않는다(다른 언어 판 표시도 없다).
  const koOnly: MetadataRoute.Sitemap = [
    { url: `${base}/solutions`, changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: `${base}/showcase`, changeFrequency: 'monthly' as const, priority: 0.7 },
    ...SPACE_SOLUTIONS.map((s) => ({
      url: `${base}/solutions/${s.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];

  const fixed: MetadataRoute.Sitemap = [
    // 홈은 슬래시 없이 낸다. next.config의 trailingSlash: false 때문에 Next가
    // canonical을 슬래시 없는 주소로 정규화하는데, sitemap만 슬래시를 붙이면
    // 같은 페이지를 두 주소로 신고하는 셈이 된다. 정규화하는 쪽에 맞춘다.
    { url: base, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/siot`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/bizmoa`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/morak`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/contact`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/faq`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/support`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${base}/legal/terms`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/legal/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    // 구축 분야 랜딩. 검색어 하나에 한 장이라 솔루션 페이지 바로 아래 비중을 준다.
    ...FIELDS.map((f) => ({
      url: `${base}/solutions/${f.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    // 시옷 활용 장면(회의실·휴게공간·화장실). 장면마다 검색어가 달라 한 장씩이다.
    ...SCENES.map((s) => ({
      url: `${base}/siot/${s.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];

  try {
    const [posts, menus] = await Promise.all([getAllPosts(), getMenuVisibility()]);

    const lists: MetadataRoute.Sitemap = (
      [
        ['news', `${base}/news`, 0.8],
        ['downloads', `${base}/downloads`, 0.6],
        ['portfolio', `${base}/portfolio`, 0.7],
      ] as const
    )
      .filter(([key]) => menus[key])
      .map(([, url, priority]) => ({ url, changeFrequency: 'weekly' as const, priority }));

    // 본문 없이 파일만 있는 자료실 항목은 넣지 않는다(posts.ts hasBody). 제목·파일명뿐인
    // 지면은 수집해 달라고 할 내용이 없고, 그 페이지는 noindex로 나간다.
    // lastmod는 '수정한 날'이다(네이버 사이트맵 가이드). 수정 기록이 없으면 게시일을 쓴다.
    const details: MetadataRoute.Sitemap = posts
      .filter((p) => menus[p.category] !== false && hasBody(p))
      .map((p) => ({
        url: `${base}/news/${p.id}`,
        lastModified:
          p.updatedAt instanceof Date && !Number.isNaN(p.updatedAt.getTime())
            ? p.updatedAt
            : new Date(postTime(p)),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }));

    return [...withLocales([...fixed, ...lists, ...details]), ...koOnly];
  } catch {
    // Firestore를 못 읽어도 sitemap 자체가 없어지면 안 된다. 고정 목록만이라도 낸다.
    return [...withLocales(fixed), ...koOnly];
  }
}
