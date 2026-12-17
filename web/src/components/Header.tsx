import Link from 'next/link';
import Image from 'next/image';
import { NAV, type NavKey } from '@/lib/site';
import { getMenuVisibility, type MenuKey } from '@/lib/posts';
import SolutionsMenu from '@/components/SolutionsMenu';
import LanguageMenu from '@/components/LanguageMenu';
import { fmt, localePath } from '@/i18n/config';
import { getLocale } from '@/i18n/server';
import { common, solutionsFor } from '@/i18n/messages/common';
import { SPACE_LABEL } from '@/lib/space-names';

/** 3D 스마트빌딩(/showcase) 탭 — 한국어판만 있어 공간별 IoT 솔루션처럼 한국어에서만 그린다. */
const SHOWCASE_LABEL = '3D 스마트빌딩';

/**
 * overlay: 히어로 영상 위에 겹쳐 뜨는 모드. 배경을 지우고 흰 글씨로 바꾸며,
 * 아래 스페이서도 내지 않는다 — 영상이 화면 맨 위부터 차야 하기 때문이다.
 *
 * 배경을 지운 채로 두는 건 히어로 무대가 붙어 있는 동안뿐이다. 무대가 풀리면 Hero가 문서에
 * .hero-ended를 걸고, 그때부터 헤더는 히어로 바닥과 같은 어두운 유리(#0c101a 80% + 흐림)를 깐다.
 * 예전에는 끝까지 투명해서 구축 분야 판과 푸터의 글자가 헤더 글자와 그대로 겹쳐 읽혔다
 * (320x568 맨 아래에서 푸터의 '법적 고지'·'서비스 약관'이 메뉴 줄 밑에 깔렸다. 데스크톱도 같다).
 * 다른 페이지의 흰 헤더(overlay 아님)는 이 신호와 상관이 없다.
 *
 * 글자와 링크는 지금 언어를 따른다(i18n/server.ts getLocale). 링크는 localePath가 '/en/…'으로 바꾼다.
 */
export default async function Header({
  active = '' as NavKey,
  overlay = false,
  koOnly = false,
}: {
  active?: NavKey;
  overlay?: boolean;
  /** 한국어판만 있는 페이지 — 언어 고르기가 다른 언어의 같은 주소(404) 대신 그 언어의 홈으로 간다. */
  koOnly?: boolean;
}) {
  // 관리자가 끈 메뉴는 내지 않는다. menu 키가 없는 항목(홈·회사소개)은 항상 보인다.
  const [menus, locale] = await Promise.all([getMenuVisibility(), getLocale()]);
  const t = common[locale];
  const solutions = solutionsFor(locale);
  const nav = NAV.filter((n) => !('menu' in n) || menus[(n as { menu: MenuKey }).menu]).map((n) => ({
    key: n.key,
    href: localePath(locale, n.href),
    label: t.nav[n.key],
  }));

  const linkCls = (key: string) =>
    overlay
      ? active === key
        ? 'text-white'
        : 'text-white/70 hover:text-white transition-colors'
      // 14px 볼드는 작은 글자라 4.5:1이 필요하다. gslt-600은 흰 바탕 3.66:1로
      // DESIGN.md가 '아이콘과 굵은 큰 글자 전용'으로 못박은 값이라 글자에는 gslt-700을 쓴다.
      : active === key
        ? 'text-gslt-700'
        : 'text-slate-600 hover:text-gslt-700 transition-colors';

  return (
    <header>
      {/* overlay의 in-[.hero-ended]: 히어로가 끝난 뒤의 모습. 흰 헤더(흰색 65% 유리 + 아래 헤어라인)를
          어두운 면으로 옮긴 것이라 글자색·로고는 그대로 두고 바탕만 깐다 — 높이도 자리도 바뀌지 않는다.
          흐림은 nav가 아니라 그 뒤 ::before 층에 건다. nav에 backdrop-filter를 걸면 nav가 '배경 뿌리'가 되어,
          그 안의 유리 드롭다운(솔루션·언어 메뉴)이 페이지를 못 흐리고 흰 84% 판으로만 보였다(어두운 히어로 위에선
          히어로 글자가 메뉴를 뚫고 읽혔다).
          헤어라인을 border가 아니라 바깥 그림자로 긋는 건 헤더 높이(lg 미만 105px)를 1px도 늘리지 않기
          위해서다. 히어로의 위 여백(pt-28)이 그 높이에 맞춰져 있다. 그라디언트는 걷지 않는다 —
          background-image는 전환되지 않아 걷는 순간 한 번 밝아진다. 어두운 면 위에서는 거의 보이지 않는다. */}
      <nav
        className={
          overlay
            ? 'fixed top-0 left-0 w-full z-50 bg-gradient-to-b from-black/45 to-transparent transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none in-[.hero-ended]:bg-[#0c101a]/80 in-[.hero-ended]:shadow-[0_1px_0_rgb(255_255_255/0.1)] before:absolute before:inset-0 before:-z-10 in-[.hero-ended]:before:backdrop-blur-2xl in-[.hero-ended]:before:backdrop-saturate-150'
            : 'liquid fixed top-0 left-0 w-full z-50 bg-white/65 in-[.lg-on]:bg-white/60 shadow-[0_0.5px_0_rgb(15_23_42/0.1)] before:absolute before:inset-0 before:-z-10 before:[--lg:inherit] before:[-webkit-backdrop-filter:blur(40px)_saturate(200%)] before:[backdrop-filter:var(--lg,)_blur(40px)_saturate(200%)] in-[.lg-on]:before:[backdrop-filter:var(--lg,)_blur(12px)_saturate(200%)]'
        }
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between h-16 relative">
          <Link href={localePath(locale, '/')} className="flex items-center h-8 z-10" aria-label={fmt(t.header.homeAria, { name: t.site.name })}>
            <Image
              src={overlay ? '/img/gslt-logo-white.png' : '/img/gslt-logo-color.png'}
              alt={t.site.name} width={120} height={32}
              priority className="h-full w-auto object-contain"
              style={{ width: 'auto', height: '100%' }}
            />
          </Link>

          {/* 중앙 네비는 lg(1024px)부터. md(768px)에서는 라벨 5개 + 로고 + CTA가 폭에 들어가지
              않아 '포트폴리/오'처럼 어절 중간이 꺾였다. whitespace-nowrap은 그 안전장치다. */}
          <div className={`absolute left-1/2 -translate-x-1/2 hidden lg:flex items-center gap-9 text-sm font-bold whitespace-nowrap ${overlay ? 'text-white/80' : 'text-slate-600'}`}>
            <SolutionsMenu
              overlay={overlay}
              locale={locale}
              solutions={solutions}
              t={{ ...t.solutions, label: t.nav.solutions, newWindow: t.header.newWindow }}
              sceneNames={t.scenes}
            />
            {locale === 'ko' ? <Link href="/showcase" className={linkCls('showcase')}>{SHOWCASE_LABEL}</Link> : null}
            {nav.map((n) => (
              <Link key={n.key} href={n.href} className={linkCls(n.key)}>{n.label}</Link>
            ))}
          </div>

          {/* 언어 고르기와 도입 문의. 문의 단추는 휴대폰에서도 보인다 — 아래 가로 스크롤 줄에는 문의가 없어서,
              이게 숨으면 휴대폰에서는 도입 문의로 가는 길이 없었다. 로고 맞은편 자리라 폭은 충분하다. */}
          <div className="flex items-center gap-1 sm:gap-2 z-10">
            <LanguageMenu overlay={overlay} label={t.header.language} koOnly={koOnly} />
            <Link href={localePath(locale, '/contact')}
              className="flex items-center gap-2 bg-gslt-500 hover:bg-gslt-400 text-slate-900 px-4 py-2 lg:px-5 lg:py-2.5 rounded-full text-sm font-semibold whitespace-nowrap hover:scale-[1.02] active:scale-[0.98] transition-all duration-500">
              {t.nav.contact}
            </Link>
          </div>
        </div>

        {/* 배경은 nav 한 겹(bg-white/90)만 쓴다. 이 줄에 bg-white/95를 한 겹 더 깔았더니 어두운
            구역 위에서 윗줄은 비쳐 회색, 아랫줄은 흰색으로 색이 갈려 두 줄 사이에 경계가 보였다. */}
        <div className={overlay ? 'lg:hidden border-t border-white/10' : 'lg:hidden border-t border-slate-900/[0.06]'}>
          {/* 세로 여백을 줄이 아니라 링크에 준다. 줄 높이(40px)는 그대로지만 각 링크의
              탭 영역이 20px → 40px가 된다. 손가락으로 누르는 유일한 내비게이션이다.
              간격도 24px로 벌려 WCAG 2.2 2.5.8의 간격 예외를 실제로 만족시킨다. */}
          <div className={`flex items-center gap-6 px-4 text-sm font-bold overflow-x-auto whitespace-nowrap ${overlay ? 'text-white/80' : 'text-slate-600'}`}>
            {/* 시옷은 솔루션 패널과 같이 제품 사이트를 새 창으로 연다(site.ts SIOT_HOME). */}
            {solutions.map((s) =>
              'site' in s ? (
                <a key={s.href} href={s.site} target="_blank" rel="noopener noreferrer"
                  className={`py-2.5 transition-colors shrink-0 ${overlay ? 'hover:text-white' : 'hover:text-gslt-700'}`}>
                  {s.name}
                  <span className="sr-only">{t.header.newWindow}</span>
                </a>
              ) : (
                <Link key={s.href} href={localePath(locale, s.href)}
                  className={`py-2.5 transition-colors shrink-0 ${overlay ? 'hover:text-white' : 'hover:text-gslt-700'}`}>
                  {s.name}
                </Link>
              ),
            )}
            {/* 공간별 IoT 솔루션 18종은 이 줄에 다 들어가지 않아 모아 보기(/solutions)로 보낸다. 한국어판만 있다. */}
            {locale === 'ko' ? (
              <Link href="/solutions"
                className={`py-2.5 transition-colors shrink-0 ${overlay ? 'hover:text-white' : 'hover:text-gslt-700'}`}>
                {SPACE_LABEL}
              </Link>
            ) : null}
            {locale === 'ko' ? (
              <Link href="/showcase" className={`${linkCls('showcase')} py-2.5 shrink-0`}>{SHOWCASE_LABEL}</Link>
            ) : null}
            {/* 솔루션과 메뉴 사이 세로 막대. 배경이 nav 한 겹(bg-white/90)이 된 뒤로 어두운 구역 위에서는
                바탕이 #e6e6e6 안팎까지 내려와 slate-200(#e2e8f0)이 바탕에 묻혀 사라졌다. 한 단계 진한
                slate-300이면 흰 바탕에서도 어두운 구역 위에서도 막대로 읽힌다. */}
            <span className={`w-px h-4 shrink-0 ${overlay ? 'bg-white/20' : 'bg-slate-300'}`} aria-hidden="true" />
            {nav.map((n) => (
              <Link key={n.key} href={n.href} className={`${linkCls(n.key)} py-2.5 shrink-0`}>{n.label}</Link>
            ))}
          </div>
        </div>
      </nav>
      {/* 고정 헤더 높이만큼 본문을 밀어준다 (2단 가로 스크롤 줄이 붙는 lg 미만은 더 높다).
          overlay 모드는 영상 위에 겹쳐야 하므로 스페이서를 내지 않는다. */}
      {overlay ? null : <div className="h-[6.5rem] lg:h-16" aria-hidden="true" />}
    </header>
  );
}
