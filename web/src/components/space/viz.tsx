import type { CSSProperties, ReactNode } from 'react';
import Live from './Live';
import Glyph, { type GlyphName } from './glyphs';
import { RailList } from './flows';
import css from './space.module.css';
import { ArrowRight } from '@/components/Icon';
import { NoBreak } from '@/lib/nobreak';
import type { SpaceGroup, SpaceItem } from '@/lib/space-solutions';

/**
 * 묶음(SpaceGroup) 하나를 그림으로. g.viz가 그림 종류를 고르고, 없으면 아이콘 목록이다.
 * 그림 안의 짧은 글자(‘잠김’, ‘회의실 A’ 같은 화면 예시)는 장식이라 aria-hidden이고,
 * 읽히는 문장은 언제나 묶음의 title·body 그대로다 — 제안서 밖의 주장을 만들지 않는다.
 */

const v = (o: Record<string, string | number>) => o as CSSProperties;
const tint = (pct: number) => `color-mix(in srgb, var(--dot) ${pct}%, #fff)`;

type Tone = 'light' | 'dark' | 'before';

const COLS: Record<number, string> = {
  1: '',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  5: 'sm:grid-cols-3 lg:grid-cols-5',
};

function Title({ x, tone = 'light' }: { x: SpaceItem; tone?: Tone }) {
  return (
    <>
      <p className={`text-lg font-semibold break-keep ${tone === 'dark' ? 'text-white' : 'text-slate-900'}`}>
        <NoBreak>{x.title}</NoBreak>
        {x.meta ? (
          <span className={`ml-2 text-sm font-medium ${tone === 'dark' ? 'text-white/60' : 'text-slate-600'}`}>
            <NoBreak>{x.meta}</NoBreak>
          </span>
        ) : null}
      </p>
      {x.body ? (
        <p className={`mt-1.5 text-[15px] leading-relaxed break-keep ${tone === 'dark' ? 'text-white/65' : 'text-slate-600'}`}>
          <NoBreak>{x.body}</NoBreak>
        </p>
      ) : null}
    </>
  );
}

function IconBox({ name, tone = 'light' }: { name?: GlyphName; tone?: Tone }) {
  if (!name) return null;
  const style: CSSProperties =
    tone === 'dark'
      ? { background: 'rgba(255,255,255,.07)', color: 'var(--glow)' }
      : tone === 'before'
        ? { border: '1.5px dashed #94a3b8', color: '#475569', background: '#fff' }
        : { background: tint(12), color: 'var(--ink)' };
  return (
    <span className={`grid place-items-center rounded-xl ${tone === 'before' ? 'h-14 w-14' : 'h-12 w-12'}`} style={style} aria-hidden="true">
      <Glyph name={name} className={tone === 'before' ? 'h-7 w-7' : 'h-6 w-6'} />
    </span>
  );
}

/** 기본 — 아이콘이 서는 목록. 목록으로 보이므로 계단으로 들어온다. */
export function IconList({ items, tone = 'light' }: { items: readonly SpaceItem[]; tone?: Tone }) {
  // 설명이 짧은 목록(장비 이름 · 한 단어 쓰임새)은 휴대폰에서도 두 줄로 — 한 줄씩이면 화면이 길기만 하다
  const compact = items.length > 3 && items.every((x) => [...(x.body ?? '')].length <= 20);
  // 현장 과제 카드도 글이 길면(해결 꼬리표 + 설명) 휴대폰에선 한 줄에 하나씩
  const shortBefore = items.every((x) => [...`${x.meta ?? ''}${x.body ?? ''}`].length <= 30);
  const grid =
    tone === 'before'
      ? `${shortBefore ? 'grid-cols-2' : 'sm:grid-cols-2'} gap-3`
      : compact
        ? 'grid-cols-2 gap-x-4 gap-y-8'
        : 'gap-x-6 gap-y-8';
  return (
    <Live as="ul" className={`${css.stagger} mt-8 grid ${grid} ${COLS[Math.min(items.length, 5)]}`}>
      {items.map((x, i) => (
        <li key={`${x.fig}-${i}`} className={tone === 'before' ? 'glass rounded-2xl p-4 pb-5 sm:p-5 sm:pb-6' : undefined} style={v({ '--i': i })}>
          <IconBox name={x.icon} tone={tone} />
          <div className="mt-4">
            <Title x={x} tone={tone} />
          </div>
        </li>
      ))}
    </Live>
  );
}

/** 구축 사례·운영 경험 — 굵은 이름이 선다 */
function Refs({ items }: { items: readonly SpaceItem[] }) {
  return (
    <Live as="ul" className={`${css.stagger} mt-6 grid gap-8 md:grid-cols-2`}>
      {items.map((x, i) => (
        <li key={`${x.fig}-${i}`} className="glass rounded-2xl p-6" style={v({ '--i': i })}>
          <div className="flex items-start gap-4">
            {x.icon ? (
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-slate-900 text-white" aria-hidden="true">
                <Glyph name={x.icon} className="h-7 w-7" />
              </span>
            ) : null}
            <div className="min-w-0">
              <p className="text-2xl font-bold tracking-[-0.03em] text-slate-900 break-keep">
                <NoBreak>{x.title}</NoBreak>
              </p>
              {x.body ? (
                <p className="mt-2 text-[15px] text-slate-600 leading-relaxed break-keep">
                  <NoBreak>{x.body}</NoBreak>
                </p>
              ) : null}
            </div>
          </div>
        </li>
      ))}
    </Live>
  );
}

/* ── 권한: 예약자 · 다른 사람 · 자율석 · 예약 종료 ── */

function Chip({ children, on }: { children: ReactNode; on?: boolean }) {
  return (
    <span
      className="px-2 py-0.5 text-xs font-black"
      style={on ? { background: 'var(--dot)', color: '#fff' } : { background: '#e2e8f0', color: '#334155' }}
    >
      {children}
    </span>
  );
}

function PhoneOutline({ muted }: { muted?: boolean }) {
  return (
    <span className={`flex h-24 w-14 flex-col gap-1 rounded-xl border-[3px] bg-white p-1.5 ${muted ? 'border-slate-300' : 'border-slate-900'}`}>
      <span className="h-1 w-5 self-center rounded-full bg-slate-200" />
      <span className="mt-1 h-3 rounded-sm" style={{ background: muted ? '#e2e8f0' : tint(35) }} />
      <span className="h-2 rounded-sm bg-slate-100" />
      <span className="h-2 w-2/3 rounded-sm bg-slate-100" />
    </span>
  );
}

function PermissionArt({ icon }: { icon?: GlyphName }) {
  switch (icon) {
    case 'unlock':
      return (
        <>
          <span className="flex items-center gap-3">
            <PhoneOutline />
            <span className="relative grid h-12 w-12 place-items-center rounded-full bg-white shadow-[0_4px_14px_-6px_rgba(15,23,42,.35)]">
              <Glyph name="lock" className={`${css.swapA} absolute h-6 w-6 text-slate-400`} />
              <Glyph name="unlock" className={`${css.swapB} absolute h-6 w-6 text-[var(--ink)]`} />
            </span>
          </span>
          <Chip on>제어 가능</Chip>
        </>
      );
    case 'lock':
      return (
        <>
          <span className="flex items-center gap-3">
            <PhoneOutline muted />
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white shadow-[0_4px_14px_-6px_rgba(15,23,42,.35)]">
              <Glyph name="lock" className={`${css.shake} h-6 w-6 text-slate-700`} />
            </span>
          </span>
          <Chip>잠김</Chip>
        </>
      );
    case 'seat':
      return (
        <>
          <span className="grid grid-cols-3 gap-2">
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <span
                key={k}
                className={`grid h-8 w-8 place-items-center rounded-md ${k === 4 ? css.mine : ''}`}
                style={k === 4 ? { background: 'var(--dot)', color: '#fff' } : { background: '#e2e8f0', color: '#94a3b8' }}
              >
                <Glyph name="seat" className="h-4 w-4" />
              </span>
            ))}
          </span>
          <Chip on>내 자리만</Chip>
        </>
      );
    case 'power':
      return (
        <>
          <span className="grid h-16 w-16 place-items-center rounded-full bg-white shadow-[0_4px_14px_-6px_rgba(15,23,42,.35)]">
            <Glyph name="power" className={`${css.powerOff} h-8 w-8`} />
          </span>
          <Chip>자동 OFF</Chip>
        </>
      );
    default:
      return <IconBox name={icon} />;
  }
}

function Permission({ items }: { items: readonly SpaceItem[] }) {
  return (
    <Live as="ul" className={`${css.stagger} mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4`}>
      {items.map((x, i) => (
        <li key={`${x.fig}-${i}`} className="border border-slate-200 bg-white" style={v({ '--i': i })}>
          <div className="flex h-36 flex-col sm:h-40 items-center justify-center gap-3 bg-slate-50" aria-hidden="true">
            <PermissionArt icon={x.icon} />
          </div>
          <div className="p-4 sm:p-5">
            <Title x={x} />
          </div>
        </li>
      ))}
    </Live>
  );
}

/* ── 문 옆 태블릿 세 대: 명판 · 예약 현황판 · 좌석 지도 ── */

/** 예약 현황판 상태 — 제안서 문장(889:42166)의 네 상태 그대로 */
const BOARD = [
  { name: '사용 중', dot: '#ef4444' },
  { name: '입실 대기', dot: '#f59e0b' },
  { name: '비어 있음', dot: 'var(--dot)' },
  { name: '점검 중', dot: '#94a3b8' },
];
const SEATS_ON = new Set([1, 2, 6, 9, 13, 16]);
const SEATS_LIVE: Record<number, string> = { 4: '0s', 8: '1.4s', 11: '2.6s', 15: '3.6s' };

function TabletScreen({ k }: { k: number }) {
  if (k === 0) {
    return (
      <div className="flex h-full flex-col justify-center px-5">
        <p className="text-sm font-black" style={{ color: 'var(--ink)' }}>
          3F
        </p>
        <p className="mt-1 text-3xl font-black tracking-tight text-slate-900">회의실 A</p>
        <span className="mt-4 h-1 w-10" style={{ background: 'var(--dot)' }} />
      </div>
    );
  }
  if (k === 1) {
    return (
      <div className="flex h-full flex-col gap-2.5 p-3.5">
        <div className={css.hud}>
          {BOARD.map((b, i) => (
            <p key={b.name} className={`${css.slot} flex items-center gap-2 text-lg font-black text-slate-900`} style={v({ '--i': i })} data-static={i === 2 ? '' : undefined}>
              <span className="h-3 w-3 rounded-full" style={{ background: b.dot }} />
              {b.name}
            </p>
          ))}
        </div>
        <div className="flex flex-1 gap-3">
          <div className="flex flex-1 flex-col justify-center gap-2">
            {[
              ['15%', '30%'],
              ['45%', '25%'],
              ['10%', '50%'],
            ].map(([l, w]) => (
              <span key={l + w} className="relative h-2.5 rounded-sm bg-slate-100">
                <span className="absolute inset-y-0 rounded-sm" style={{ left: l, width: w, background: tint(55) }} />
              </span>
            ))}
          </div>
          <svg viewBox="0 0 7 7" className="h-12 w-12 shrink-0 self-end" shapeRendering="crispEdges">
            {'1110111 1010101 1110111 0001000 1101011 0100101 1110110'.split(' ').flatMap((row, y) =>
              row.split('').map((c, x) => (c === '1' ? <rect key={`${x}${y}`} x={x} y={y} width="1" height="1" fill="#0f172a" /> : null)),
            )}
          </svg>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-3.5">
      <div className="grid grid-cols-6 gap-1.5">
        {Array.from({ length: 18 }, (_, i) =>
          SEATS_LIVE[i] ? (
            <span key={i} className={`${css.seatLive} aspect-square rounded-sm`} style={v({ '--d': SEATS_LIVE[i] })} />
          ) : (
            <span key={i} className="aspect-square rounded-sm" style={{ background: SEATS_ON.has(i) ? 'var(--dot)' : '#e2e8f0' }} />
          ),
        )}
      </div>
      <p className="flex gap-3 text-[11px] font-bold text-slate-500">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-slate-200" />빈 좌석
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm" style={{ background: 'var(--dot)' }} />
          사용 중
        </span>
      </p>
    </div>
  );
}

function Tablets({ items }: { items: readonly SpaceItem[] }) {
  return (
    <Live className={`${css.tablets} mt-6`}>
      <ul className="grid gap-8 md:grid-cols-3">
        {items.map((x, i) => (
          <li key={`${x.fig}-${i}`}>
            <div
              className="aspect-[4/3] overflow-hidden rounded-[1.1rem] border-[7px] border-slate-900 bg-white shadow-[0_18px_40px_-22px_rgba(15,23,42,.55)]"
              aria-hidden="true"
            >
              <TabletScreen k={i} />
            </div>
            <div className="mt-4">
              <Title x={x} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-slate-500 break-keep">※ 태블릿 화면은 예시입니다.</p>
    </Live>
  );
}

/* ── 말 한 마디: 묻는 말과 돌아오는 답을 대화로 ── */

function Quotes({ items }: { items: readonly SpaceItem[] }) {
  return (
    <Live as="ul" className={`${css.stagger} mt-6 grid gap-4 md:grid-cols-2`}>
      {items.map((x, i) => (
        <li key={`${x.fig}-${i}`} className="border border-slate-200 p-5" style={v({ '--i': i })}>
          <p className="flex items-center gap-2 text-sm font-black" style={{ color: 'var(--ink)' }}>
            {x.icon ? <Glyph name={x.icon} className="h-4 w-4" /> : null}
            {x.title}
          </p>
          {x.meta ? (
            <p className="ml-auto mt-3 w-fit max-w-[92%] rounded-2xl rounded-br-sm bg-slate-900 px-4 py-2.5 text-[15px] font-bold text-white break-keep">
              <NoBreak>{x.meta.replace(/[“”]/g, '')}</NoBreak>
            </p>
          ) : null}
          {x.body ? (
            <p className="mt-2 w-fit max-w-[92%] rounded-2xl rounded-bl-sm px-4 py-2.5 text-[15px] text-slate-800 break-keep" style={{ background: tint(10) }}>
              <NoBreak>{x.body}</NoBreak>
            </p>
          ) : null}
        </li>
      ))}
    </Live>
  );
}

/* ── 음성 기능 네 가지: 부르고 · 받아쓰고 · 읽어 주고 · 화면에 짚는다 ── */

function CapArt({ icon }: { icon?: GlyphName }) {
  switch (icon) {
    case 'mic':
      return (
        <span className="relative grid h-12 w-12 place-items-center rounded-full text-slate-950" style={{ background: 'var(--glow)' }}>
          <span className={css.ring} />
          <span className={css.ring} />
          <Glyph name="mic" className="relative h-6 w-6" />
        </span>
      );
    case 'caption':
      return (
        <span className="flex w-36 flex-col gap-2">
          {['100%', '78%', '52%'].map((w, i) => (
            <span key={w} className={`${css.typeLine} h-2 rounded-full bg-white/75`} style={v({ width: w, '--i': i })} />
          ))}
        </span>
      );
    case 'speaker':
      return (
        <svg viewBox="0 0 48 48" className="h-14 w-14" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--glow)' }}>
          <path d="M8 19v10h7l10 8V11l-10 8H8Z" />
          {['M31 19a7 7 0 0 1 0 10', 'M35 15a13 13 0 0 1 0 18', 'M39 11a19 19 0 0 1 0 26'].map((d, i) => (
            <path key={d} d={d} className={css.soundWave} style={v({ '--i': i })} />
          ))}
        </svg>
      );
    case 'target':
      return (
        <span className="grid grid-cols-3 gap-2">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <span key={k} className={`h-7 w-10 rounded-sm bg-white/10 ${k === 4 ? css.focusFrame : ''}`} />
          ))}
        </span>
      );
    default:
      return <IconBox name={icon} tone="dark" />;
  }
}

function Caps({ items }: { items: readonly SpaceItem[] }) {
  return (
    <Live as="ul" className={`${css.stagger} mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}>
      {items.map((x, i) => (
        <li key={`${x.fig}-${i}`} className="border border-slate-200 bg-white" style={v({ '--i': i })}>
          <div className="grid h-36 place-items-center bg-[#0c0e15]" aria-hidden="true">
            <CapArt icon={x.icon} />
          </div>
          <div className="p-5">
            <Title x={x} />
          </div>
        </li>
      ))}
    </Live>
  );
}

/* ── 세대 평면도: 33평형(115㎡) 한 세대에 기기가 놓이는 자리 ── */

/** 방 구성은 제안서 문장(침실 3 · 거실 1 · 욕실 2 · 주방 1 · 발코니) 그대로, 배치는 예시 */
const ROOMS = [
  { n: '침실 2', x: 10, y: 10, w: 110, h: 100 },
  { n: '욕실 1', x: 120, y: 10, w: 60, h: 56 },
  { n: '', x: 120, y: 66, w: 60, h: 44 },
  { n: '주방', x: 180, y: 10, w: 110, h: 100 },
  { n: '침실 3', x: 290, y: 10, w: 100, h: 100 },
  { n: '침실 1', x: 10, y: 110, w: 130, h: 110 },
  { n: '욕실 2', x: 96, y: 110, w: 44, h: 46 },
  { n: '거실', x: 140, y: 110, w: 250, h: 110 },
  { n: '발코니', x: 10, y: 220, w: 380, h: 32 },
];
const SPOTS: readonly [GlyphName, number, number][] = [
  ['lamp', 66, 62],
  ['lamp', 236, 62],
  ['lamp', 342, 62],
  ['lamp', 52, 180],
  ['lamp', 262, 160],
  ['curtain', 80, 220],
  ['curtain', 300, 220],
  ['fan', 104, 92],
  ['fan', 372, 132],
  ['alarm', 158, 46],
  ['alarm', 122, 142],
  ['alarm', 150, 96],
  ['tv', 196, 196],
];

function Floorplan({ items }: { items: readonly SpaceItem[] }) {
  const keys = new Set(items.map((x) => x.icon));
  return (
    <Live className={`${css.plan} mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start`}>
      <div className="relative" aria-hidden="true">
        <svg viewBox="0 0 400 262" className="block h-auto w-full">
          {ROOMS.map((r) => (
            <g key={`${r.x}${r.y}`}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={r.n === '발코니' ? '#f1f5f9' : '#fff'} stroke="#0f172a" strokeWidth="2" />
              {r.n ? (
                <text x={r.x + 8} y={r.y + 17} fontSize="11" fontWeight="700" fill="#64748b">
                  {r.n}
                </text>
              ) : null}
            </g>
          ))}
        </svg>
        {SPOTS.filter(([k]) => keys.has(k)).map(([k, x, y], i) => (
          <span
            key={`${k}${x}${y}`}
            data-k={k}
            className={`${css.spot} absolute grid h-6 w-6 -translate-x-1/2 sm:h-7 sm:w-7 -translate-y-1/2 place-items-center rounded-full text-white shadow-[0_3px_10px_-3px_rgba(15,23,42,.5)]`}
            style={v({ left: `${(x / 400) * 100}%`, top: `${(y / 262) * 100}%`, background: 'var(--dot)', '--i': i })}
          >
            <Glyph name={k} className="h-3.5 w-3.5" />
          </span>
        ))}
      </div>
      <ul className="border-t border-slate-200">
        {items.map((x, i) => (
          <li key={`${x.fig}-${i}`} data-k={x.icon} className="flex gap-4 border-b border-slate-200 py-3.5 transition-colors hover:bg-slate-50">
            {x.icon ? (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white" style={{ background: 'var(--dot)' }} aria-hidden="true">
                <Glyph name={x.icon} className="h-4.5 w-4.5" />
              </span>
            ) : null}
            <div className="min-w-0">
              <Title x={x} />
            </div>
          </li>
        ))}
      </ul>
    </Live>
  );
}

/* ── 세 단계 패키지: 아래 블록 위에 다음 단계가 얹힌다 ── */

/** 블록 이름 — 각 패키지 문장을 줄인 것(본문은 아래 그대로) */
const LAYERS = ['월패드 · 조명·환기 원격 제어', '밝기·색온도 · 커튼 자동 제어', '세대 전체를 하나의 자동화로'];
const LAYER_STYLE: CSSProperties[] = [
  { background: tint(16), color: 'var(--ink)' },
  { background: tint(42), color: '#0f172a' },
  { background: 'var(--dot)', color: '#fff' },
];

function Tiers({ items }: { items: readonly SpaceItem[] }) {
  return (
    <Live className={`${css.tiers} mt-6 grid gap-8 md:grid-cols-3 md:gap-6`}>
      {items.map((x, c) => (
        <div key={`${x.fig}-${c}`}>
          <div className="flex flex-col-reverse gap-1.5 border-b-2 md:h-44 border-slate-900" aria-hidden="true">
            {LAYERS.slice(0, c + 1).map((name, b) => (
              <span key={name} className={`${css.block} flex h-12 items-center px-3 text-xs font-black break-keep`} style={{ ...LAYER_STYLE[b], ...v({ '--c': c, '--b': b }) }}>
                {name}
              </span>
            ))}
          </div>
          <div className="mt-4">
            <Title x={x} />
          </div>
        </div>
      ))}
    </Live>
  );
}

/* ── 큰 숫자 — 제안서에 있는 숫자만, 단서(meta)를 함께 ── */
function Stats({ items }: { items: readonly SpaceItem[] }) {
  return (
    <Live as="ul" className={`${css.stat} mt-6 grid gap-x-8 gap-y-10 ${items.length > 1 ? 'sm:grid-cols-2' : ''} ${items.length > 2 ? 'lg:grid-cols-3' : ''}`}>
      {items.map((x, i) => (
        <li key={`${x.fig}-${i}`} className="glass rounded-2xl p-6 md:p-7" style={v({ '--i': i })}>
          <p className={`${css.figure} text-5xl md:text-6xl font-bold tracking-[-0.035em] tabular-nums`} style={{ color: 'var(--ink)' }}>
            {x.title}
          </p>
          <span aria-hidden="true" className={`${css.statBar} mt-4 block h-1 w-14 rounded-full`} style={{ background: 'var(--dot)' }} />
          {x.body ? (
            <p className="mt-4 text-[15px] font-semibold leading-relaxed text-slate-800 break-keep">
              <NoBreak>{x.body}</NoBreak>
            </p>
          ) : null}
          {x.meta ? (
            <p className="mt-1.5 text-sm text-slate-500 break-keep">
              <NoBreak>{x.meta}</NoBreak>
            </p>
          ) : null}
        </li>
      ))}
    </Live>
  );
}

/* ── 전 → 후: 앞의 방식에 줄이 그어지고 바뀐 방식이 들어온다 ── */
function Compare({ items }: { items: readonly SpaceItem[] }) {
  return (
    <Live as="ul" className={`${css.compare} mt-6 glass-strong rounded-3xl overflow-hidden divide-y divide-slate-900/[0.07]`}>
      {items.map((x, i) => (
        <li
          key={`${x.fig}-${i}`}
          className="grid gap-x-6 gap-y-1.5 px-6 py-5 md:px-8 md:grid-cols-[11rem_minmax(0,1fr)_1.5rem_minmax(0,1fr)] md:items-center"
          style={v({ '--i': i })}
        >
          <p className="font-semibold text-slate-900 break-keep">
            <NoBreak>{x.title}</NoBreak>
          </p>
          <p className="text-[15px] text-slate-500 break-keep">
            {x.meta ? (
              <span className={css.strike}>
                <NoBreak>{x.meta}</NoBreak>
              </span>
            ) : null}
          </p>
          <ArrowRight className="hidden h-5 w-5 text-slate-400 md:block" />
          <p className={`${css.after} text-[15px] font-semibold break-keep`} style={{ color: 'var(--ink)' }}>
            <NoBreak>{x.body ?? ''}</NoBreak>
          </p>
        </li>
      ))}
    </Live>
  );
}

/* ── 폰 알림: 알림이 위에서 하나씩 내려와 쌓인다. 읽히는 글은 왼쪽 목록이다 ── */
function Alerts({ items }: { items: readonly SpaceItem[] }) {
  const n = Math.min(6, Math.max(2, items.length));
  return (
    <Live className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-center lg:gap-14">
      <ul className="border-t border-slate-200">
        {items.map((x, i) => (
          <li key={`${x.fig}-${i}`} className="flex gap-4 border-b border-slate-200 py-4">
            <IconBox name={x.icon} />
            <div className="min-w-0">
              <Title x={x} />
            </div>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="mx-auto w-full max-w-[17rem] rounded-[2.25rem] border-[9px] border-slate-900 bg-[#0c0e15] px-3 pb-6 pt-3 shadow-[0_30px_60px_-30px_rgba(15,23,42,.6)]">
        <span className="mx-auto block h-1.5 w-16 rounded-full bg-white/15" />
        <ul className={`${css.toastList} mt-4 grid min-h-[18rem] content-start gap-2`} data-n={n}>
          {items.slice(0, 6).map((x, i) => (
            <li key={`${x.fig}-${i}`} className={`${css.toast} rounded-xl bg-white/[0.08] px-3 py-2.5`} style={v({ '--i': i })}>
              <p className="flex items-center gap-2 text-[12px] font-black text-white">
                {x.icon ? <Glyph name={x.icon} className="h-3.5 w-3.5 shrink-0" /> : null}
                <span className="truncate">{x.title}</span>
              </p>
              {x.meta ? <p className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--glow)' }}>{x.meta}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </Live>
  );
}

/* ── 현황판: 칸들이 상태를 바꿔 가며 돈다. 읽히는 글은 오른쪽 범례다 ── */
const BOARD_TONES = ['var(--dot)', '#94a3b8', '#6366f1', '#dc2626'];

function Board({ items }: { items: readonly SpaceItem[] }) {
  const n = Math.min(6, Math.max(2, items.length));
  return (
    <Live className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
      <div aria-hidden="true" className="border-2 border-slate-900 bg-white p-3 sm:p-4">
        <ul className="grid grid-cols-4 gap-1.5 sm:gap-2" data-n={n}>
          {Array.from({ length: 12 }, (_, j) => (
            <li key={j} className={`${css.cell} h-14 overflow-hidden bg-slate-100 sm:h-16`}>
              {items.map((st, k) => {
                // 이웃 칸이 한꺼번에 바뀌지 않게 칸마다 출발점을 흩는다 (j*3이면 상태가 3개일 때 모든 칸이 같이 움직였다)
                const i = (k + Math.floor(j * 2.5)) % items.length;
                const tone = BOARD_TONES[k % BOARD_TONES.length];
                return (
                  <span
                    key={`${st.fig}-${k}`}
                    className={`${css.win} flex items-end p-1.5 sm:p-2`}
                    style={v({ '--i': i, background: `color-mix(in srgb, ${tone} 14%, #fff)`, boxShadow: `inset 0 0 0 1.5px ${tone}` })}
                    data-static={i === 0 ? '' : undefined}
                  >
                    <span className="truncate text-[10px] font-black sm:text-[11px]" style={{ color: tone === BOARD_TONES[1] ? '#475569' : tone }}>
                      {st.title}
                    </span>
                  </span>
                );
              })}
            </li>
          ))}
        </ul>
      </div>
      <ul className="border-t border-slate-200">
        {items.map((x, k) => (
          <li key={`${x.fig}-${k}`} className="flex gap-4 border-b border-slate-200 py-4">
            <span aria-hidden="true" className="mt-1.5 h-3 w-3 shrink-0" style={{ background: BOARD_TONES[k % BOARD_TONES.length] }} />
            <div className="min-w-0">
              <Title x={x} />
            </div>
          </li>
        ))}
      </ul>
    </Live>
  );
}

/** 묶음 하나 — 소제목 · 한 줄 · 그림 · 단서 */
export default function VizGroup({ g, tone = 'light', first }: { g: SpaceGroup; tone?: Tone; first?: boolean }) {
  const dark = tone === 'dark';
  let body: ReactNode = null;
  if (g.items.length) {
    switch (g.viz) {
      case 'refs':
        body = <Refs items={g.items} />;
        break;
      case 'permission':
        body = <Permission items={g.items} />;
        break;
      case 'tablets':
        body = <Tablets items={g.items} />;
        break;
      case 'quotes':
        body = <Quotes items={g.items} />;
        break;
      case 'caps':
        body = <Caps items={g.items} />;
        break;
      case 'floorplan':
        body = <Floorplan items={g.items} />;
        break;
      case 'tiers':
        body = <Tiers items={g.items} />;
        break;
      case 'steps':
        body = (
          <div className="mt-8">
            <RailList items={g.items} />
          </div>
        );
        break;
      case 'stats':
        body = <Stats items={g.items} />;
        break;
      case 'compare':
        body = <Compare items={g.items} />;
        break;
      case 'alerts':
        body = <Alerts items={g.items} />;
        break;
      case 'board':
        body = <Board items={g.items} />;
        break;
      default:
        body = <IconList items={g.items} tone={tone} />;
    }
  }
  return (
    <div className={first ? 'mt-8' : 'mt-16'}>
      {g.heading ? (
        <h3 className={`text-xl md:text-2xl font-bold tracking-[-0.025em] break-keep ${dark ? 'text-white' : 'text-slate-900'}`}>
          <NoBreak>{g.heading}</NoBreak>
        </h3>
      ) : null}
      {g.lead ? (
        <p className={`mt-2 max-w-[68ch] text-[15px] md:text-base leading-relaxed break-keep ${dark ? 'text-white/70' : 'text-slate-600'}`}>
          <NoBreak>{g.lead}</NoBreak>
        </p>
      ) : null}
      {body}
      {g.note ? (
        <p className={`mt-5 text-sm break-keep ${dark ? 'text-white/55' : 'text-slate-600'}`}>
          ※ <NoBreak>{g.note}</NoBreak>
        </p>
      ) : null}
    </div>
  );
}
