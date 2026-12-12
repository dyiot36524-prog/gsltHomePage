import Image from 'next/image';
import type { CSSProperties } from 'react';
import Reveal from '@/components/Reveal';
import { NoBreak } from '@/lib/nobreak';
import type { SpaceSlide } from '@/lib/space-solutions/types';

/** 장표 그림의 기준 가로(px) — 이보다 좁은 그림(장표 일부만 자른 것)은 같은 비율로 좁게 세워 글자 크기를 맞춘다. */
const FULL = 1800;

/**
 * 제안서 장표를 차례로 세운다 — 머리글은 글(검색·화면 읽기), 본문은 제안서 인포그래픽 그림.
 * 휴대폰에서는 그림을 줄이면 글자가 읽히지 않아 가로 820px로 두고 옆으로 밀어 보게 한다. 누르면 원본 크기로 열린다.
 */
export default function Slides({ slides }: { slides: readonly SpaceSlide[] }) {
  return (
    <ol className="space-y-20 md:space-y-28">
      {slides.map((x, i) => (
        <Reveal as="li" key={x.src}>
          <p className="flex items-baseline gap-3 text-sm font-bold">
            <span className="tabular-nums" style={{ color: 'var(--ink)' }}>{String(i + 1).padStart(2, '0')}</span>
            {x.eyebrow ? <span className="text-slate-500">{x.eyebrow}</span> : null}
          </p>
          <h3 className="mt-2 text-2xl md:text-3xl font-black tracking-tight text-slate-900 break-keep text-balance">
            <NoBreak>{x.title}</NoBreak>
          </h3>
          {x.sub ? (
            <p className="mt-3 max-w-[64ch] text-base md:text-lg leading-relaxed text-slate-600 break-keep">
              <NoBreak>{x.sub}</NoBreak>
            </p>
          ) : null}
          <figure className="mt-6 md:mt-8">
            <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:overflow-visible md:px-0 md:pb-0">
              <a
                href={x.src}
                target="_blank"
                rel="noopener"
                style={{ '--w': x.width / FULL } as CSSProperties}
                className="block min-w-[calc(820px*var(--w))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_-40px_rgba(15,23,42,.45)] transition-shadow hover:shadow-[0_28px_70px_-36px_rgba(15,23,42,.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gslt-700 md:w-[calc(100%*var(--w))] md:min-w-0"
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
        </Reveal>
      ))}
    </ol>
  );
}
