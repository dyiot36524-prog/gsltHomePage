import Image from 'next/image';
import { Noto_Sans_KR } from 'next/font/google';
import type { ComponentType, CSSProperties } from 'react';
import Reveal from '@/components/Reveal';
import { NoBreak } from '@/lib/nobreak';
import type { SpaceSlide } from '@/lib/space-solutions/types';
import { HTML_SLIDES } from '@/components/space/html-slides';
import SlideFit from '@/components/space/SlideFit';

/** 제안서 Figma 장표 글꼴(94장 모두 Noto Sans KR 400·500·700) — 장표 본문만 이 글꼴로 그려 글 폭·줄바꿈을 장표와 맞춘다.
 *  빌드 때 받아 우리 도메인에서 낸다(외부 요청 없음). 한글은 글자 범위별 조각이라 쓰인 글자 조각만 받는다. */
const slideFont = Noto_Sans_KR({ subsets: ['latin'], preload: false, fallback: ['Pretendard', 'system-ui', 'sans-serif'] });

/** 장표 그림의 기준 가로(px) — 이보다 좁은 그림(장표 일부만 자른 것)은 같은 비율로 좁게 세워 글자 크기를 맞춘다. */
const FULL = 1800;

/**
 * 제안서 장표를 차례로 세운다 — 머리글은 글(검색·화면 읽기), 본문은 제안서 인포그래픽 그림.
 * 휴대폰에서는 그림을 줄이면 글자가 읽히지 않아 가로 820px로 두고 옆으로 밀어 보게 한다. 누르면 원본 크기로 열린다.
 * HTML로 다시 그린 장표(HTML_SLIDES)가 있으면 그림 대신 그것을 같은 틀에 세운다 — 글이 그대로 보여 화면 읽기용 글(text)은 쓰지 않는다.
 */
export default function Slides({ slides }: { slides: readonly SpaceSlide[] }) {
  return (
    <ol className="space-y-20 md:space-y-28">
      {slides.map((x, i) => (
        <Reveal as="li" key={x.src}>
          <p className="flex items-baseline gap-3 text-sm font-semibold">
            <span className="tabular-nums" style={{ color: 'var(--ink)' }}>{String(i + 1).padStart(2, '0')}</span>
            {x.eyebrow ? <span className="text-slate-500">{x.eyebrow}</span> : null}
          </p>
          <h3 className="mt-2 text-2xl md:text-3xl font-bold tracking-[-0.03em] text-slate-900 break-keep text-balance">
            <NoBreak>{x.title}</NoBreak>
          </h3>
          {x.sub ? (
            <p className="mt-3 max-w-[64ch] text-base md:text-lg leading-relaxed text-slate-600 break-keep">
              <NoBreak>{x.sub}</NoBreak>
            </p>
          ) : null}
          {HTML_SLIDES[x.fig] ? (
            <HtmlSlide fig={x.fig} ratio={x.width / FULL} Body={HTML_SLIDES[x.fig]!} />
          ) : (
            <figure className="mt-6 md:mt-8">
              <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:overflow-visible md:px-0 md:pb-0">
                <a
                  href={x.src}
                  target="_blank"
                  rel="noopener"
                  style={{ '--w': x.width / FULL } as CSSProperties}
                  className="block min-w-[calc(820px*var(--w))] overflow-hidden rounded-2xl md:rounded-3xl border border-slate-900/[0.07] bg-white shadow-[0_12px_32px_-12px_rgb(15_23_42/0.16)] transition-shadow duration-300 ease-out hover:shadow-[0_22px_44px_-18px_rgb(15_23_42/0.26)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gslt-700 md:w-[calc(100%*var(--w))] md:min-w-0"
                >
                  <Image
                    src={x.src}
                    alt={`${x.title} 그림`}
                    width={x.width}
                    height={x.height}
                    sizes={`(min-width: 1152px) ${Math.round(1088 * (x.width / FULL))}px, (min-width: 768px) ${Math.round(94 * (x.width / FULL))}vw, ${Math.round(820 * (x.width / FULL))}px`}
                    className="block h-auto w-full"
                  />
                  <span className="sr-only">원본 크기로 보기(새 창)</span>
                </a>
              </div>
              <figcaption className="sr-only">{x.text}</figcaption>
              <p aria-hidden="true" className="mt-2 text-xs text-slate-500 md:hidden">
                옆으로 밀어 보기 · 누르면 크게 보기
              </p>
            </figure>
          )}
        </Reveal>
      ))}
    </ol>
  );
}

/** ratio: 장표 일부만 잘라 쓴 좁은 장표는 그림 때처럼 같은 비율로 좁게 세운다 */
function HtmlSlide({ fig, ratio, Body }: { fig: string; ratio: number; Body: ComponentType }) {
  return (
    <div
      data-fig={fig}
      style={ratio < 1 ? ({ '--w': ratio } as CSSProperties) : undefined}
      className={`mt-6 rounded-2xl md:rounded-3xl border border-slate-900/[0.07] bg-white p-4 shadow-[0_12px_32px_-12px_rgb(15_23_42/0.16)] sm:p-6 md:mt-8 lg:p-8 ${ratio < 1 ? 'md:w-[calc(100%*var(--w))]' : ''}`}
    >
      {/* Figma 장표 본문 1142px(1280 중 좌우 69px 여백) — 캡쳐는 x 40~1240(1200px)을 1.5배로 뽑아 좁은 장표는 1200·ratio에서 여백 29·2를 뺀다.
          처음 zoom 값은 틀 1088px(1152px↑ 화면)의 안쪽 폭(틀 − 여백 64 − 테두리 2) 기준 */}
      <SlideFit className={slideFont.className} dw={Math.round(1200 * ratio - 58)} k={(1088 * ratio - 66) / Math.round(1200 * ratio - 58)}>
        <Body />
      </SlideFit>
    </div>
  );
}
