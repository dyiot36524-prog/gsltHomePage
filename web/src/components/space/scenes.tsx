import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import Live from './Live';
import Glyph from './glyphs';
import SharedHero, { Converge, Frame } from './heroes';
import css from './space.module.css';
import { NoBreak } from '@/lib/nobreak';
import type { SpaceSolutionPage } from '@/lib/space-solutions';

/**
 * 첫 화면의 움직이는 장면 — 솔루션마다 한 장. 이 솔루션이 '무엇을 하는가'를 한 바퀴 도는 그림으로 보여준다.
 * 그림 속 글자는 모두 아래 본문에 같은 문장으로 있으므로 장면 전체를 aria-hidden으로 둔다.
 * 전용 장면이 없는 솔루션은 데이터의 hero로 heroes.tsx의 공용 장면을 고르고, 그것도 없으면 대표 화면(screen.image)을 같은 판에 올린다.
 */

const v = (o: Record<string, string | number>) => o as CSSProperties;

/* ── 스마트회의실: 예약 → 입실 → 발표 → 퇴실을 위에서 내려다본 회의실로 ── */

const LAMPS = [
  [150, 70],
  [250, 70],
  [150, 200],
  [250, 200],
] as const;
const CHAIRS = [
  [140, 80, 30, 12],
  [185, 80, 30, 12],
  [230, 80, 30, 12],
  [140, 178, 30, 12],
  [185, 178, 30, 12],
  [230, 178, 30, 12],
] as const;

function MeetingRoom({ s }: { s: SpaceSolutionPage }) {
  const steps = s.flow.items;
  const devices = [
    { name: '문 열림', w: '1' },
    { name: '조명', w: '12' },
    { name: '냉난방', w: '12' },
    { name: '발표 화면', w: '2' },
  ];
  return (
    <Frame caption={s.flow.note}>
      <Live className={`${css.stage} ${css.room}`}>
        <svg viewBox="0 0 400 270" className="block h-auto w-full">
          <defs>
            <radialGradient id="mr-lamp">
              <stop offset="0" stopColor="#fde68a" stopOpacity="0.5" />
              <stop offset="0.5" stopColor="#fde68a" stopOpacity="0.13" />
              <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="mr-screen">
              <stop offset="0" style={{ stopColor: 'var(--glow)' }} stopOpacity="0.55" />
              <stop offset="1" style={{ stopColor: 'var(--glow)' }} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="14" y="14" width="372" height="242" rx="8" fill="#11141d" stroke="rgba(255,255,255,.18)" strokeWidth="2" />
          {/* 창과 커튼(왼쪽 벽) */}
          <line x1="14" y1="60" x2="14" y2="210" stroke="rgba(147,197,253,.55)" strokeWidth="3" />
          <rect className={css.curtain} x="17" y="60" width="11" height="150" rx="2" fill="#3a4152" />
          {/* 조명 불빛 */}
          {LAMPS.map(([x, y]) => (
            <circle key={`g${x}${y}`} className={css.lamp} cx={x} cy={y} r="74" fill="url(#mr-lamp)" />
          ))}
          {/* 발표 화면(위 벽) */}
          <ellipse className={css.screenOn} cx="200" cy="36" rx="125" ry="58" fill="url(#mr-screen)" />
          <rect x="140" y="17" width="120" height="7" rx="2" fill="#2b3142" />
          <rect className={css.screenOn} x="140" y="17" width="120" height="7" rx="2" style={{ fill: 'var(--glow)' }} />
          {/* 탁자 · 의자 · 앉은 사람 */}
          <rect x="120" y="98" width="160" height="74" rx="12" fill="#1a1f2c" stroke="rgba(255,255,255,.14)" />
          {CHAIRS.map(([x, y, w, h]) => (
            <rect key={`c${x}${y}`} x={x} y={y} width={w} height={h} rx="4" fill="#232938" />
          ))}
          {CHAIRS.slice(0, 5).map(([x, y, w, h]) => (
            <circle key={`p${x}${y}`} className={css.seated} cx={x + w / 2} cy={y + h / 2} r="5" style={{ fill: 'var(--glow)' }} />
          ))}
          {LAMPS.map(([x, y]) => (
            <circle key={`l${x}${y}`} cx={x} cy={y} r="4" fill="#2b3142" stroke="rgba(255,255,255,.3)" />
          ))}
          {/* 냉난방기(오른쪽 벽)와 바람 */}
          <rect x="362" y="100" width="12" height="70" rx="3" fill="#2b3142" />
          <g className={css.air} fill="none" stroke="rgba(186,230,253,.55)" strokeWidth="1.5" strokeLinecap="round">
            <path d="M354 112 q-14 6 -28 0 t-28 0" />
            <path d="M354 135 q-14 6 -28 0 t-28 0" />
            <path d="M354 158 q-14 6 -28 0 t-28 0" />
          </g>
          {/* 문(아래 벽) — 입실 때 열렸다 닫힌다 */}
          <rect x="57" y="252" width="46" height="8" fill="#0c0e15" />
          <line className={css.door} x1="56" y1="256" x2="104" y2="256" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
          <circle cx="116" cy="247" r="3.5" fill="#ef4444" />
          <circle className={css.lockOn} cx="116" cy="247" r="3.5" style={{ fill: 'var(--glow)' }} />
          {/* 콘센트 */}
          <rect x="300" y="250" width="16" height="8" rx="2" fill="#2b3142" />
          <circle className={css.seated} cx="308" cy="254" r="2.2" style={{ fill: 'var(--glow)' }} />
        </svg>

        <div className="grid gap-4 border-t border-white/10 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className={css.hud}>
            {steps.map((x, i) => (
              <div key={`${x.fig}-${i}`} className={css.slot} style={v({ '--i': i })} data-static={i === 1 ? '' : undefined}>
                <p className="flex items-baseline gap-3">
                  <span className="text-3xl font-black tabular-nums tracking-tight text-white">{x.meta}</span>
                  <span className="text-lg font-black" style={{ color: 'var(--glow)' }}>{x.title}</span>
                </p>
                <p className="mt-1 text-sm text-white/65 break-keep">
                  <NoBreak>{x.body ?? ''}</NoBreak>
                </p>
              </div>
            ))}
          </div>
          <ul className="grid grid-cols-4 gap-1.5 sm:grid-cols-2">
            {devices.map((d) => (
              <li key={d.name} className="relative rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-bold text-white/35">
                <span className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
                  {d.name}
                </span>
                <span
                  className={`${css.onLayer} absolute inset-0 flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-white`}
                  data-w={d.w}
                  data-static={d.w !== '2' ? '' : undefined}
                  style={{ background: 'color-mix(in srgb, var(--glow) 20%, transparent)' }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--glow)' }} />
                  {d.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Live>
    </Frame>
  );
}

/* ── 공동주택: 흩어진 창구 다섯 곳의 선이 입주민 앱 하나로 모인다(heroes.tsx의 converge) ── */

function Apartment({ s }: { s: SpaceSolutionPage }) {
  const [before, after] = (s.outcomes?.items[0]?.title ?? '창구 5곳 → 앱 하나').split(' → ');
  return <Converge s={s} target="아파트모아" short={['커뮤니티', '관리사무소', '우리 집', '출입']} caption={[before, after]} />;
}

/* ── AI 코파일럿: 말로 묻고 → 파형이 서고 → 빌딩의 그 층이 켜지며 답한다 ── */

const FLOORS = [5, 4, 3, 2, 1];
const floorY = (f: number) => 20 + (5 - f) * 42;
/** 장면마다 빌딩에서 켜질 자리: 조회·제어 3층, 자동화 1층, 보고 전체 */
const FOCUS: readonly (number | 'all')[] = [3, 3, 1, 'all'];

function Copilot({ s }: { s: SpaceSolutionPage }) {
  const talks = s.features[0]?.items ?? [];
  return (
    <Frame caption={s.features[0]?.note}>
      <Live className={`${css.stage} ${css.ai}`}>
        <div className="grid grid-cols-[38%_minmax(0,1fr)] items-end gap-3 px-4 pt-5 sm:gap-5 sm:px-6 sm:pt-6">
          <svg viewBox="0 0 150 250" className="block h-auto w-full">
            <rect x="30" y="12" width="110" height="8" rx="2" fill="#2b3142" />
            {FLOORS.map((f) => (
              <g key={f}>
                <rect x="30" y={floorY(f)} width="110" height="42" fill="#161a26" stroke="rgba(255,255,255,.12)" />
                <text x="8" y={floorY(f) + 26} fontSize="10" fontWeight="700" fill="rgba(255,255,255,.4)">
                  {f}F
                </text>
                {[0, 1, 2, 3, 4].map((j) => (
                  <rect
                    key={j}
                    x={38 + j * 20}
                    y={floorY(f) + 12}
                    width="12"
                    height="18"
                    rx="1.5"
                    fill={(f + j) % 3 === 0 ? '#2b3142' : '#fde68a'}
                    fillOpacity={(f + j) % 3 === 0 ? 1 : 0.7}
                  />
                ))}
              </g>
            ))}
            <rect x="22" y="230" width="126" height="3" rx="1.5" fill="rgba(255,255,255,.25)" />
            {/* 장면별로 켜지는 자리. 제어(2번째)는 3층 창이 꺼진다 */}
            {talks.map((x, i) => {
              const f = FOCUS[i] ?? 'all';
              const y = f === 'all' ? floorY(5) : floorY(f);
              const h = f === 'all' ? 42 * 5 : 42;
              return (
                <g key={`${x.fig}-${i}`} className={css.hl} style={v({ '--i': i })} data-static={i === 0 ? '' : undefined}>
                  {i === 1
                    ? [0, 1, 2, 3, 4].map((j) => (
                        <rect key={j} x={38 + j * 20} y={floorY(3) + 12} width="12" height="18" rx="1.5" fill="#2b3142" />
                      ))
                    : null}
                  <rect
                    x="27"
                    y={y - 3}
                    width="116"
                    height={h + 6}
                    rx="3"
                    fill="none"
                    strokeWidth="2.5"
                    style={{ stroke: 'var(--glow)' }}
                  />
                  <rect x="27" y={y - 3} width="116" height={h + 6} rx="3" style={{ fill: 'var(--glow)' }} fillOpacity="0.12" />
                </g>
              );
            })}
          </svg>

          <div className="flex min-w-0 flex-col gap-3 pb-1">
            <div className="flex items-center gap-3">
              <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-950" style={{ background: 'var(--glow)' }}>
                <span className={css.ring} />
                <span className={css.ring} />
                <Glyph name="mic" className="relative h-5 w-5" />
              </span>
              <span className={css.wave}>
                {Array.from({ length: 14 }, (_, i) => (
                  <i key={i} style={v({ '--i': i })} />
                ))}
              </span>
            </div>
            <div className={`${css.hud} justify-items-end`}>
              {talks.map((x, i) => (
                <p
                  key={`${x.fig}-${i}`}
                  className={`${css.q} max-w-full rounded-2xl rounded-br-sm bg-white/12 px-3 py-2 text-[12px] font-bold leading-snug text-white sm:px-3.5 sm:text-sm break-keep`}
                  style={v({ '--i': i })}
                  data-static={i === 0 ? '' : undefined}
                >
                  <NoBreak>{x.meta ?? ''}</NoBreak>
                </p>
              ))}
            </div>
            <div className={css.hud}>
              {talks.map((x, i) => (
                <p
                  key={`${x.fig}-${i}`}
                  className={`${css.a} rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-[12px] leading-snug text-slate-800 sm:px-3.5 sm:text-sm break-keep`}
                  style={v({ '--i': i })}
                  data-static={i === 0 ? '' : undefined}
                >
                  <span className="mb-0.5 block text-[10px] font-black" style={{ color: 'var(--ink)' }}>
                    시옷 인텔리전스
                  </span>
                  <NoBreak>{x.body ?? ''}</NoBreak>
                </p>
              ))}
            </div>
          </div>
        </div>
        <ul className="mt-5 flex gap-5 border-t border-white/10 px-5 py-3.5 text-sm font-black text-white sm:px-6">
          {talks.map((x, i) => (
            <li key={`${x.fig}-${i}`} className={css.tab} style={v({ '--i': i })} data-static={i === 0 ? '' : undefined}>
              {x.title}
            </li>
          ))}
        </ul>
      </Live>
    </Frame>
  );
}

/** 장면이 없는 솔루션 — 대표 화면을 같은 판에 올린다 */
function ScreenFallback({ s }: { s: SpaceSolutionPage }) {
  const image = s.screen?.image;
  if (!image) return null;
  return (
    <Frame caption={s.screen?.note}>
      <div className={`${css.stage} flex justify-center p-6`}>
        <Image
          src={image.src}
          alt=""
          width={image.width}
          height={image.height}
          sizes="(min-width: 1024px) 560px, 100vw"
          className={image.phone ? 'h-auto w-full max-w-[220px]' : 'h-auto w-full'}
          priority
        />
      </div>
    </Frame>
  );
}

const SCENES: Record<string, (p: { s: SpaceSolutionPage }) => ReactNode> = {
  'smart-meeting-room': MeetingRoom,
  'apartment-smart-home': Apartment,
  'ai-copilot-building': Copilot,
};

export default function HeroScene({ s }: { s: SpaceSolutionPage }) {
  const Scene = SCENES[s.slug] ?? (s.hero ? SharedHero : ScreenFallback);
  return <Scene s={s} />;
}
