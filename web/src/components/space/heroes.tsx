import type { CSSProperties, ReactNode } from 'react';
import Live from './Live';
import Glyph from './glyphs';
import { ArrowRight } from '@/components/Icon';
import css from './space.module.css';
import { NoBreak } from '@/lib/nobreak';
import type { SpaceItem, SpaceSolutionPage } from '@/lib/space-solutions';

/**
 * 여러 솔루션이 나눠 쓰는 첫 화면 장면 — 데이터의 hero(kind)로 고른다(lib/space-solutions/types.ts).
 * 장면 아래 자막은 모두 해결 방식의 단계(flow.items)를 차례로 돌린다. 그림 속 글자는 본문에 같은 말이
 * 있으므로 장면 전체를 aria-hidden으로 둔다(Frame).
 */

const v = (o: Record<string, string | number>) => o as CSSProperties;
/** 칸 수는 CSS가 2~6만 안다 */
const clampN = (n: number) => Math.min(6, Math.max(2, n));

export function Frame({ children, caption }: { children: ReactNode; caption?: string }) {
  return (
    <figure>
      <div aria-hidden="true">{children}</div>
      {caption ? (
        <figcaption className="mt-3 text-xs text-white/55 break-keep">
          ※ <NoBreak>{caption}</NoBreak>
        </figcaption>
      ) : null}
    </figure>
  );
}

/** 장면 아래 자막 — 단계가 차례로 바뀐다. 정지 화면은 첫 단계 */
function StepHud({ items }: { items: readonly SpaceItem[] }) {
  return (
    <div className={`${css.hud} border-t border-white/10 px-5 py-4`} data-n={clampN(items.length)}>
      {items.map((x, i) => (
        <div key={`${x.fig}-${i}`} className={css.turn} style={v({ '--i': i })} data-static={i === 0 ? '' : undefined}>
          <p className="flex items-baseline gap-3">
            <span className="text-sm font-black tabular-nums text-white/40">{String(i + 1).padStart(2, '0')}</span>
            <span className="text-xl font-black text-white">{x.title}</span>
            {x.meta ? (
              <span className="text-sm font-bold" style={{ color: 'var(--glow)' }}>
                {x.meta}
              </span>
            ) : null}
          </p>
          {x.body ? (
            <p className="mt-1 text-sm text-white/65 break-keep">
              <NoBreak>{x.body}</NoBreak>
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function Chip({ x, className = '' }: { x: SpaceItem; className?: string }) {
  return (
    <span
      className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#161a26] px-2 py-1 text-[10px] font-bold text-white/85 sm:px-2.5 sm:py-1.5 sm:text-xs ${className}`}
    >
      {x.icon ? <Glyph name={x.icon} className="h-3.5 w-3.5 shrink-0 text-white/60" /> : null}
      {x.title}
    </span>
  );
}

/* ── signal: 감지 → 가운데 → 동작. 왼쪽 신호는 쉬지 않고 흐르고, 오른쪽 동작은 하나씩 켜진다 ── */

const rows = (k: number) => Array.from({ length: k }, (_, i) => ((i + 1) / (k + 1)) * 300);

function Signal({ s, inputs, core, outputs }: { s: SpaceSolutionPage; inputs: readonly SpaceItem[]; core: string; outputs: readonly SpaceItem[] }) {
  const iy = rows(inputs.length);
  const oy = rows(outputs.length);
  return (
    <Frame caption={s.flow.note}>
      <Live className={css.stage}>
        <div className="relative aspect-[4/3]">
          <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full">
            <defs>
              <radialGradient id="sg-core">
                <stop offset="0" style={{ stopColor: 'var(--glow)' }} stopOpacity="0.4" />
                <stop offset="1" style={{ stopColor: 'var(--glow)' }} stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="200" cy="150" r="96" fill="url(#sg-core)" />
            {iy.map((y, i) => {
              const d = `M70 ${y} C 140 ${y}, 140 150, 166 150`;
              return (
                <g key={`i${y}`}>
                  <path d={d} pathLength={100} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="1.5" />
                  <path className={css.drip} d={d} pathLength={100} fill="none" strokeWidth="3" strokeLinecap="round" style={v({ '--i': i, stroke: 'var(--glow)' })} />
                </g>
              );
            })}
            <g data-n={clampN(outputs.length)}>
              {oy.map((y, i) => {
                const d = `M234 150 C 262 150, 262 ${y}, 330 ${y}`;
                return (
                  <g key={`o${y}`}>
                    <path d={d} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="1.5" />
                    <path className={css.win} d={d} fill="none" strokeWidth="2.5" style={v({ '--i': i, stroke: 'var(--glow)' })} data-static={i === 0 ? '' : undefined} />
                  </g>
                );
              })}
            </g>
          </svg>

          {inputs.map((x, i) => (
            <div key={`${x.fig}-${i}`} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: '17.5%', top: `${(iy[i] / 300) * 100}%` }}>
              <Chip x={x} />
            </div>
          ))}

          <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: '50%', top: '50%' }}>
            <span
              className={`${css.core} grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full px-2 text-center text-[11px] font-black leading-tight text-slate-950 sm:h-24 sm:w-24 sm:text-sm`}
              style={{ background: 'var(--glow)' }}
            >
              <NoBreak>{core}</NoBreak>
            </span>
          </div>

          <div data-n={clampN(outputs.length)}>
            {outputs.map((x, i) => (
              <div key={`${x.fig}-${i}`} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: '82.5%', top: `${(oy[i] / 300) * 100}%` }}>
                <span className="relative block">
                  <Chip x={x} className="text-white/45" />
                  <span
                    className={`${css.win} absolute inset-0 rounded-lg`}
                    style={v({ '--i': i, boxShadow: '0 0 0 1.5px var(--glow), 0 0 22px -4px var(--glow)' })}
                    data-static={i === 0 ? '' : undefined}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>
        <StepHud items={s.flow.items} />
      </Live>
    </Frame>
  );
}

/* ── gate: 출입 수단이 하나씩 켜질 때마다 문이 열리고, 출입 기록이 한 줄씩 쌓인다 ── */

function Gate({ s, methods, gate }: { s: SpaceSolutionPage; methods: readonly SpaceItem[]; gate: string }) {
  const n = clampN(methods.length);
  return (
    <Frame caption={s.flow.note}>
      <Live className={css.stage}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8" data-n={n}>
          <ul className="grid gap-2 justify-self-start">
            {methods.map((x, i) => (
              <li key={`${x.fig}-${i}`} className="relative">
                <Chip x={x} className="text-white/45" />
                <span
                  className={`${css.win} absolute inset-0 rounded-lg`}
                  style={v({ '--i': i, boxShadow: '0 0 0 1.5px var(--glow), 0 0 22px -4px var(--glow)' })}
                  data-static={i === 0 ? '' : undefined}
                />
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-center">
            <svg viewBox="0 0 120 170" className="block h-auto w-24 sm:w-32">
              <rect className={css.gateLamp} x="44" y="4" width="32" height="6" rx="3" style={{ fill: 'var(--glow)' }} />
              <rect x="8" y="18" width="104" height="146" rx="4" fill="#11141d" stroke="rgba(255,255,255,.28)" strokeWidth="2" />
              <g className={css.walker} style={{ transformBox: 'fill-box' }}>
                <circle cx="60" cy="96" r="9" fill="rgba(255,255,255,.75)" />
                <path d="M44 140 q16 -30 32 0" fill="rgba(255,255,255,.75)" />
              </g>
              <rect className={css.leafL} x="12" y="22" width="48" height="138" fill="#232938" stroke="rgba(255,255,255,.14)" />
              <rect className={css.leafR} x="60" y="22" width="48" height="138" fill="#232938" stroke="rgba(255,255,255,.14)" />
              <rect x="52" y="80" width="3" height="18" rx="1.5" fill="rgba(255,255,255,.35)" />
              <rect x="65" y="80" width="3" height="18" rx="1.5" fill="rgba(255,255,255,.35)" />
            </svg>
            <p className="mt-2 text-center text-xs font-black text-white/80 sm:text-sm break-keep">
              <NoBreak>{gate}</NoBreak>
            </p>
          </div>

          <ul className={`${css.toastList} grid gap-1.5 justify-self-end`}>
            {methods.map((x, i) => (
              <li
                key={`${x.fig}-${i}`}
                className={`${css.toast} flex items-center gap-1.5 whitespace-nowrap rounded-md bg-white/[0.06] px-2 py-1 text-[10px] font-bold text-white/75 sm:text-xs`}
                style={v({ '--i': i })}
              >
                <Glyph name="check" className="h-3.5 w-3.5 shrink-0" />
                {x.title}
              </li>
            ))}
          </ul>
        </div>
        <StepHud items={s.flow.items} />
      </Live>
    </Frame>
  );
}

/* ── board: 공간 칸들이 상태를 바꿔 가며 도는 현황판 ── */

const TONES = ['var(--glow)', '#94a3b8', '#a5b4fc', '#f87171'];

function Board({ s, rooms, states }: { s: SpaceSolutionPage; rooms: readonly string[]; states: readonly SpaceItem[] }) {
  const n = clampN(states.length);
  const cols = rooms.length > 8 ? 'grid-cols-4' : 'grid-cols-3';
  return (
    <Frame caption={s.flow.note}>
      <Live className={css.stage}>
        <div className="px-4 pt-5 sm:px-6 sm:pt-6">
          <ul className={`grid gap-1.5 sm:gap-2 ${cols}`} data-n={n}>
            {rooms.map((room, j) => (
              <li key={room} className={`${css.cell} h-16 overflow-hidden rounded-lg border border-white/10 bg-white/[0.04] sm:h-20`}>
                {states.map((st, k) => {
                  const i = (k + j) % states.length;
                  const tone = TONES[k % TONES.length];
                  return (
                    <span
                      key={`${st.fig}-${k}`}
                      className={`${css.win} flex flex-col justify-between p-2 sm:p-2.5`}
                      style={v({ '--i': i, background: `color-mix(in srgb, ${tone} 16%, transparent)`, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${tone} 45%, transparent)` })}
                      data-static={i === 0 ? '' : undefined}
                    >
                      <span className="flex items-center gap-1.5 text-[10px] font-black sm:text-xs" style={{ color: tone }}>
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: tone }} />
                        <span className="truncate">{st.title}</span>
                      </span>
                    </span>
                  );
                })}
                <span className="absolute bottom-1.5 left-2 right-2 truncate text-[10px] font-bold text-white/70 sm:bottom-2 sm:left-2.5 sm:text-xs">{room}</span>
              </li>
            ))}
          </ul>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-bold text-white/60 sm:text-xs">
            {states.map((st, k) => (
              <li key={`${st.fig}-${k}`} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: TONES[k % TONES.length] }} />
                {st.title}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-4">
          <StepHud items={s.flow.items} />
        </div>
      </Live>
    </Frame>
  );
}

/* ── converge: 흩어진 창구의 선이 앱 하나로 모인다 ── */

const CHANNELS = [
  [78, 46],
  [150, 104],
  [74, 160],
  [148, 216],
  [82, 274],
] as const;

/**
 * 창구(problems.items, 최대 5)의 선이 폰 하나로 모이고, 폰 안의 타일(flow.items, 최대 4)이 차례로 켜진다.
 * short가 있으면 타일 아래 짧은 이름(넓은 화면에서만), caption이 있으면 아래 '전 → 후' 한 줄.
 */
export function Converge({
  s,
  target,
  caption,
  short,
}: {
  s: SpaceSolutionPage;
  target: string;
  caption?: readonly [string, string];
  short?: readonly string[];
}) {
  const channels = (s.problems?.items ?? []).slice(0, CHANNELS.length);
  const areas = s.flow.items.slice(0, 4);
  return (
    <Frame caption={caption ? undefined : s.flow.note}>
      <Live className={`${css.stage} ${css.apt}`}>
        <div className="relative aspect-[5/4]">
          <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
            <defs>
              <radialGradient id="cv-glow">
                <stop offset="0" style={{ stopColor: 'var(--glow)' }} stopOpacity="0.45" />
                <stop offset="1" style={{ stopColor: 'var(--glow)' }} stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse className={css.phoneGlow} cx="320" cy="160" rx="120" ry="150" fill="url(#cv-glow)" />
            {channels.map((c, i) => {
              const [x, y] = CHANNELS[i];
              const d = `M${x + 54} ${y} C ${x + 118} ${y}, 214 160, 266 160`;
              return (
                <g key={`${c.fig}-${i}`}>
                  <path className={css.wire} d={d} pathLength={100} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1.5" />
                  <path className={css.pulse} d={d} pathLength={100} fill="none" strokeWidth="3" strokeLinecap="round" style={v({ '--i': i, stroke: 'var(--glow)' })} />
                </g>
              );
            })}
            <rect x="268" y="34" width="104" height="252" rx="18" fill="#121726" stroke="rgba(255,255,255,.24)" strokeWidth="2" />
            <rect x="304" y="42" width="32" height="5" rx="2.5" fill="rgba(255,255,255,.18)" />
          </svg>

          {channels.map((c, i) => (
            <div
              key={`${c.fig}-${i}`}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(CHANNELS[i][0] / 400) * 100}%`, top: `${(CHANNELS[i][1] / 320) * 100}%` }}
            >
              <span
                className={`${css.aptChip} flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.07] px-2 py-1 text-[10px] font-bold text-white/85 sm:px-2.5 sm:py-1.5 sm:text-xs`}
                style={v({ '--i': i })}
              >
                {c.icon ? <Glyph name={c.icon} className="h-3.5 w-3.5 shrink-0 text-white/60" /> : null}
                {c.title}
              </span>
            </div>
          ))}

          {/* 폰 화면 — 타일이 차례로 켜진다 */}
          <div className="absolute flex flex-col" style={{ left: '69.5%', top: '17%', width: '21%', height: '66%' }}>
            <p className="text-center text-[8px] font-bold text-white/60 sm:text-[10px]">{target}</p>
            <ul className="mt-1.5 grid flex-1 grid-cols-2 content-start gap-1 sm:mt-2.5 sm:gap-1.5">
              {areas.map((x, i) => (
                <li
                  key={`${x.fig}-${i}`}
                  className={`${css.aptTile} flex flex-col items-center gap-0.5 rounded-md py-1.5 sm:rounded-lg sm:py-2`}
                  style={v({ '--i': i, background: 'color-mix(in srgb, var(--glow) 22%, transparent)' })}
                >
                  {x.icon ? <Glyph name={x.icon} className="h-3.5 w-3.5 sm:h-5 sm:w-5" /> : null}
                  {short?.[i] ? <span className="hidden text-[9px] font-bold leading-none text-white/85 sm:block">{short[i]}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {caption ? (
          <p className="flex items-baseline gap-3 border-t border-white/10 px-5 py-4 text-2xl font-black tracking-tight text-white sm:text-3xl">
            <span className={css.capA}>{caption[0]}</span>
            <ArrowRight className="h-6 w-6 shrink-0 self-center text-white/35" />
            <span className={css.capB} style={{ color: 'var(--glow)' }}>
              {caption[1]}
            </span>
          </p>
        ) : (
          <StepHud items={s.flow.items} />
        )}
      </Live>
    </Frame>
  );
}

/** 데이터의 hero로 고른 장면. 없으면 null */
export default function SharedHero({ s }: { s: SpaceSolutionPage }) {
  const h = s.hero;
  if (!h) return null;
  switch (h.kind) {
    case 'signal':
      return <Signal s={s} inputs={h.inputs} core={h.core} outputs={h.outputs} />;
    case 'gate':
      return <Gate s={s} methods={h.methods} gate={h.gate} />;
    case 'board':
      return <Board s={s} rooms={h.rooms} states={h.states} />;
    case 'converge':
      return <Converge s={s} target={h.target} caption={h.caption} />;
  }
}
