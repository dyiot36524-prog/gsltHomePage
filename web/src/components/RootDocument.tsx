import Script from 'next/script';
import { Analytics } from '@vercel/analytics/next';
import ScrollTop from '@/components/ScrollTop';
import LiquidGlass from '@/components/LiquidGlass';
import ConversionTracker from '@/components/ConversionTracker';
import { HTML_LANG, type Locale } from '@/i18n/config';
import { common } from '@/i18n/messages/common';

/** 이 사이트 콘텐츠 서피스가 무엇을 하기로 했는지의 계약. 편집할 때마다 먼저 읽는다. */
const DIRECTION_CONTRACT = `<!-- impeccable:af5dbd57
THESIS: 뉴스·시공사례·자료는 회사가 남긴 '기록'이다. 이 회사가 현장에서 실제로 쓰는 기록부의
  문법으로 읽히게 한다. 카테고리 기본값인 3열 카드 그리드를 거부한다.
OWN-WORLD: 흰 지면, 헤어라인 괘선, 좌측에 날짜가 등번호처럼 큰 tabular 숫자로 서는 행 구조.
  구분은 채운 사각 태그. 강조는 gslt 청록 하나. 서체는 Pretendard 단일, 굵기·크기로만 위계.
STORY: 방문자는 "이 회사가 무엇을 해왔는지"를 훑고, 한 건을 골라 읽고, 문의로 간다.
FIRST VIEWPORT: 제목과 총 기록 수 → 괘선 위 열 이름(일자/구분/제목) → 첫 기록 행 3개.
  날짜가 왼쪽 기둥으로 서고 제목이 본문 크기로 이어진다. 필터는 밑줄 텍스트 버튼.
FORM: 시공 기록부(as-built record). 자체 후보 목록 7/7. seed af5dbd57.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md
-->`;

/** 홈 첫 화면 영상의 가벼운 판을 HTML을 읽는 순간부터 받아 둔다 — Hero가 window.__heroLite를 이어 쓴다.
    홈(/, /en, /zh, /ja)에서만, 모션 최소화가 아닐 때만. 주소 고르기는 Hero의 LITE와 같아야 한다. */
const HERO_LITE_BOOT = `(function(){try{if(!/^\\/(en|zh|ja)?\\/?$/.test(location.pathname)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var u=matchMedia('(max-width: 767px)').matches?'/img/hero-v3-lite-640.mp4':'/img/hero-v3-lite-854.mp4';var b=fetch(u,{priority:'high'}).then(function(r){if(!r.ok)throw r.status;return r.blob()});b.catch(function(){});window.__heroLite={url:u,blob:b}}catch(e){}})()`;

/**
 * <html>부터 <body>까지 — 두 루트 레이아웃(app/(ko)/layout 한국어, app/[lang]/layout 영어·중국어·일본어)이 함께 쓴다.
 * 다른 것은 <html lang>과 구조화 데이터(ld)뿐이다.
 */
export default function RootDocument({
  locale,
  ld,
  children,
}: {
  locale: Locale;
  /** jsonLd(...)로 만든 구조화 데이터 문자열. */
  ld: string;
  children: React.ReactNode;
}) {
  return (
    // 아래 인라인 스크립트가 <html>에 js-hero를 붙이므로 서버 렌더 결과와 어긋난다.
    // 의도된 차이라 하이드레이션 경고를 끈다.
    <html lang={HTML_LANG[locale]} suppressHydrationWarning>
      <head>
        {/* Pretendard: 한글 동적 서브셋 — 기존 사이트와 동일한 서체를 유지한다.
            일본어 가나·중국어 간체는 Pretendard에 없어 globals.css가 언어별로 시스템 서체를 뒤에 잇는다. */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard-dynamic-subset.min.css"
        />
        <link rel="preconnect" href="https://firestore.googleapis.com" crossOrigin="" />
        {/* 회사·사이트 구조화 데이터. 검색엔진은 화면 글자만으로 "이 회사가 뭐 하는 곳인지"를
            확신하지 못한다. 회사명·주소·연락처·수상을 기계가 읽는 형식으로 한 번 더 준다.
            next/script가 아니라 <script>를 직접 쓴다 — 크롤러가 HTML을 받는 순간 있어야 한다. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
        <script dangerouslySetInnerHTML={{ __html: HERO_LITE_BOOT }} />
      </head>
      <body className="font-sans antialiased">
        {/* 히어로 텍스트와 스크롤 리빌 요소의 초기 은닉. 마운트 후 숨기면 한 번 번쩍이므로
            페인트 전에 클래스를 건다. JS가 없으면 붙지 않아 내용이 그대로 보인다 —
            이 안전장치가 없으면 스크립트가 죽었을 때 제품 페이지 본문이 통째로 사라진다. */}
        <Script id="js-hero-flag" strategy="beforeInteractive">
          {`document.documentElement.classList.add('js-hero','js-reveal')`}
        </Script>
        {/* React는 JSX 주석을 DOM으로 내보내지 않는다. 방향 계약이 빌드 산출물에 남아
            감사 가능하려면 실제 HTML 주석으로 주입해야 한다. */}
        <div hidden dangerouslySetInnerHTML={{ __html: DIRECTION_CONTRACT }} />
        {children}
        <ScrollTop label={common[locale].scrollTop} />
        <LiquidGlass />
        {/* 방문자 분석. 지금까지 아무 도구도 없어 하루 몇 명이 오는지, 어디서 오는지,
            문의까지 몇 %가 닿는지를 전혀 몰랐다. 쿠키를 쓰지 않고 개인을 식별하지 않아
            별도 동의 배너 없이 쓸 수 있다. Vercel 프로젝트에서 Analytics를 켜야 수집된다. */}
        <Analytics />
        <ConversionTracker />
      </body>
    </html>
  );
}
