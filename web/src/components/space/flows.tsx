import type { CSSProperties } from 'react';
import Live from './Live';
import Glyph from './glyphs';
import css from './space.module.css';
import { NoBreak } from '@/lib/nobreak';
import type { SpaceItem, SpaceSolutionPage } from '@/lib/space-solutions';

/**
 * 대표 그림 1 — 해결 방식. 내용의 모양대로 세 가지로 그린다.
 * - 레일: 차례가 있는 흐름(예약 → 입실 → …). 불빛이 지나가며 단계가 켜진다.
 * - 고리: 끝이 다시 처음이 되는 흐름(flow.loop). 불빛이 돌며 단계가 차례로 켜진다.
 * - 모이는 판: 여러 영역이 한 곳으로 모이는 구성(flow.hub). 신호가 가운데로 흘러든다.
 */

const v = (o: Record<string, string | number>) => o as CSSProperties;

export function Rail({ s }: { s: SpaceSolutionPage }) {
  return <RailList items={s.flow.items} />;
}

/** 차례 레일 — 해결 방식과 기능 묶음(viz 'steps')이 함께 쓴다 */
export function RailList({ items }: { items: readonly SpaceItem[] }) {
  // 꼬리표가 모두 짧으면(시각 · 단계 번호) 크게, 하나라도 길면 모두 작은 머리글로 — 한 줄에서 크기가 섞이지 않게
  const big = items.every((x) => !x.meta || [...x.meta].length <= 6);
  return (
    <Live as="ol" className={css.rail} style={v({ '--n': items.length })}>
      {items.map((x, i) => (
        <li key={`${x.fig}-${i}`} className={css.railStep} style={v({ '--i': i })}>
          <span className={css.railDot} aria-hidden="true" />
          {x.meta ? (
            <p
              className={big ? 'text-4xl md:text-5xl font-bold tabular-nums tracking-[-0.035em]' : 'text-sm font-semibold break-keep'}
              style={{ color: 'var(--ink)' }}
            >
              {x.meta}
            </p>
          ) : null}
          <p className="mt-2 text-xl font-semibold text-slate-900 break-keep">
            <NoBreak>{x.title}</NoBreak>
          </p>
          {x.body ? (
            <p className="mt-2 text-[15px] text-slate-600 leading-relaxed break-keep">
              <NoBreak>{x.body}</NoBreak>
            </p>
          ) : null}
        </li>
      ))}
    </Live>
  );
}

export function Cycle({ s }: { s: SpaceSolutionPage }) {
  const items = s.flow.items;
  const at = (i: number) => {
    const a = ((-90 + (i * 360) / items.length) * Math.PI) / 180;
    return { left: `${50 + 37.5 * Math.cos(a)}%`, top: `${50 + 37.5 * Math.sin(a)}%` };
  };
  return (
    <Live className={`${css.cycle} grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14`}>
      <div className="relative mx-auto aspect-square w-full max-w-[420px]" aria-hidden="true">
        <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
          <circle cx="200" cy="200" r="150" fill="none" stroke="#e2e8f0" strokeWidth="2" />
          <g className={css.orbit}>
            <path d="M103.6 85.1 A150 150 0 0 1 200 50" fill="none" strokeWidth="4" strokeLinecap="round" style={{ stroke: 'var(--dot)' }} strokeOpacity="0.35" />
            <circle cx="200" cy="50" r="7" style={{ fill: 'var(--dot)' }} />
          </g>
        </svg>
        {items.map((x, i) => (
          <span
            key={`${x.fig}-${i}`}
            className={`${css.node} absolute grid h-[4.25rem] w-[4.25rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-center text-[12px] font-bold leading-tight sm:h-20 sm:w-20 sm:text-sm break-keep`}
            style={v({ ...at(i), '--i': i })}
          >
            {x.title}
          </span>
        ))}
        <span className="absolute inset-0 grid place-content-center gap-2 text-center">
          <span className="text-base font-bold text-slate-900 sm:text-lg">시옷 인텔리전스</span>
          {s.dev ? (
            <span className="mx-auto rounded-full bg-slate-900/[0.07] px-2.5 py-0.5 text-xs font-semibold text-slate-700">개발 중</span>
          ) : null}
        </span>
      </div>
      {/* 해결 방식 유리 판 안에 서므로 판을 또 겹치지 않고 가는 괘선으로만 나눈다 */}
      <ol className="divide-y divide-slate-900/[0.07]">
        {items.map((x, i) => (
          <li key={`${x.fig}-${i}`} className={`${css.cycleItem} rounded-xl px-4 py-4`} style={v({ '--i': i })}>
            <p className="flex items-baseline gap-3">
              <span className="w-5 shrink-0 text-sm font-semibold tabular-nums text-slate-600">{i + 1}</span>
              <span className="text-lg font-semibold text-slate-900 break-keep">{x.title}</span>
              {x.meta ? (
                <span className="rounded-full border px-2 py-0.5 text-xs font-semibold" style={{ color: 'var(--ink)', borderColor: 'var(--dot)' }}>
                  {x.meta}
                </span>
              ) : null}
            </p>
            {x.body ? (
              <p className="mt-1 pl-8 text-[15px] text-slate-600 leading-relaxed break-keep">
                <NoBreak>{x.body}</NoBreak>
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </Live>
  );
}

const HUB_PLACE = [
  'lg:col-start-1 lg:row-start-1',
  'lg:col-start-3 lg:row-start-1',
  'lg:col-start-1 lg:row-start-2',
  'lg:col-start-3 lg:row-start-2',
];

export function Hub({ s }: { s: SpaceSolutionPage }) {
  const items = s.flow.items.slice(0, 4);
  return (
    <Live className={`${css.hub} grid gap-6 lg:grid-cols-[minmax(0,1fr)_13rem_minmax(0,1fr)] lg:items-center lg:gap-x-14 lg:gap-y-6`}>
      <div className="flex justify-center lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className={`${css.hubCore} w-full max-w-[13rem] rounded-[1.5rem] bg-slate-900 px-5 py-7 text-center text-white`}>
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl" style={{ background: 'var(--glow)', color: '#0f172a' }}>
            <Glyph name="home" className="h-6 w-6" />
          </span>
          <p className="mt-4 text-lg font-bold leading-snug break-keep">
            <NoBreak>{s.flow.hub ?? ''}</NoBreak>
          </p>
        </div>
      </div>
      <ul className={`${css.hubList} grid gap-4 lg:contents`}>
        {items.map((x, i) => (
          <li
            key={`${x.fig}-${i}`}
            className={`${css.spoke} ${i % 2 ? css.spokeR : css.spokeL} ${HUB_PLACE[i]} rounded-2xl bg-white/60 p-5`}
            style={v({ '--i': i })}
          >
            <p className="flex items-center gap-3">
              {x.icon ? (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: 'color-mix(in srgb, var(--dot) 12%, #fff)', color: 'var(--ink)' }}>
                  <Glyph name={x.icon} className="h-5 w-5" />
                </span>
              ) : null}
              <span className="text-lg font-semibold text-slate-900 break-keep">{x.title}</span>
            </p>
            {x.body ? (
              <p className="mt-3 text-[15px] text-slate-600 leading-relaxed break-keep">
                <NoBreak>{x.body}</NoBreak>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </Live>
  );
}

export default function Flow({ s }: { s: SpaceSolutionPage }) {
  if (s.flow.hub) return <Hub s={s} />;
  if (s.flow.loop) return <Cycle s={s} />;
  return <Rail s={s} />;
}
