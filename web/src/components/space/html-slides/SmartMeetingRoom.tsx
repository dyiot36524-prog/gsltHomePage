import Image from 'next/image';
import type { ReactNode } from 'react';
import { BODY, Bleed, Chip, INK, MUTED, Note, SwipeHint, TEAL, Txt, slideAssets, torso } from './kit';

/**
 * 스마트회의실 제안서 장표(Figma PART 04-02) 6장을 그림 대신 HTML로 다시 그린 것.
 * 좌표·색·글자 크기는 장표(1280×720) 값 그대로 — 카드·목록·띠는 화면 폭에 맞춰 흐르고,
 * 평면도·시계 같은 그림은 SVG(viewBox = 장표 좌표)로 그려 같은 비율로 줄어든다.
 * 그림 조각(아이콘·기기 사진·앱 화면)은 img/solutions/slides/smart-meeting-room/ui/ — 화면 속 실명·고객사 코드는 가상으로 바꿔 두었다.
 * 사진·화면 그림은 표시 크기의 2배 안팎으로 미리 줄인 webp라 변환 없이(unoptimized) 그대로 낸다.
 */

const { src, Pic } = slideAssets('smart-meeting-room/ui');

/* ══ 02 이용 흐름 ══════════════════════════════ */

type RoomState = 'idle' | 'in' | 'present';

const CHAIRS: [number, number, number, number][] = [
  ...[79.89, 103.33, 126.76, 150.2].flatMap((x) => [[x, 50.07, 13.848, 8.522], [x, 109.72, 13.848, 8.522]] as [number, number, number, number][]),
  [55.39, 77.23, 8.522, 13.848],
  [181.09, 77.23, 8.522, 13.848],
];

/** 회의실 평면 — 같은 방을 단계마다 불·사람·커튼·화면만 바꿔 그린다 */
function Room({ state, badge }: { state: RoomState; badge: { x: number; y: number; icon: string; dark?: boolean } }) {
  const on = state !== 'idle';
  const present = state === 'present';
  return (
    <svg viewBox="0 0 245 177" overflow="visible" className="block h-auto w-full" aria-hidden="true">
      {present ? (
        <defs>
          <linearGradient id="mr-screen-glow">
            <stop offset="0" stopColor="#3cc6d8" stopOpacity={0} />
            <stop offset="1" stopColor="#3cc6d8" stopOpacity={0.38} />
          </linearGradient>
        </defs>
      ) : null}
      <rect x={10.65} y={8.52} width={223.696} height={154.457} rx={6.391} fill={on ? '#fff4df' : '#f3f6f7'} />
      {on ? <Pic n="light-glow" x={47.93} y={41.54} w={149.131} h={85.217} /> : null}
      <rect x={69.64} y={62.18} width={105.723} height={43.94} rx={9.19} fill="#eadcc6" stroke="#d8c3a2" strokeWidth={0.799} />
      {CHAIRS.map(([x, y, w, h]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={3.196} fill="#b9c4ca" />)}
      {on ? <Pic n="people" x={80.96} y={48.47} w={82.022} h={71.366} /> : null}
      <rect x={30.36} y={21.83} width={22.37} height={22.37} rx={3.73} fill="#fff" stroke="#9aa7ae" strokeWidth={1.065} />
      <rect x={35.55} y={27.03} width={11.984} height={11.984} rx={1.73} fill="none" stroke="#c4ced3" strokeWidth={0.799} />
      {on ? (
        <g fill="#5cc8d7">
          <rect x={21.3} y={27.7} width={4.261} height={10.652} rx={2.13} />
          <rect x={57.52} y={27.7} width={4.261} height={10.652} rx={2.13} />
          <rect x={36.22} y={47.93} width={10.652} height={3.728} rx={1.864} />
          <rect x={36.22} y={14.38} width={10.652} height={3.728} rx={1.864} />
        </g>
      ) : null}
      <Pic n="lights-off" x={85.75} y={79.36} w={73.501} h={9.587} />
      {on ? <Pic n="lights-on" x={85.75} y={79.36} w={73.501} h={9.587} /> : null}
      <Pic n="presence-sensor" x={196} y={24.5} w={8.522} />
      <Pic n="sensor-dot" x={198.93} y={27.43} w={2.663} />
      <rect x={226.36} y={52.2} width={3.728} height={66.043} rx={1.065} fill="#1b232b" />
      {present ? (
        <>
          <rect x={189.61} y={47.93} width={40.478} height={74.565} fill="url(#mr-screen-glow)" />
          <rect x={226.36} y={52.2} width={3.728} height={66.043} rx={1.065} fill="#3cc6d8" />
        </>
      ) : null}
      <rect x={12.248} y={10.118} width={220.5} height={151.261} rx={4.793} fill="none" stroke="#33414b" strokeWidth={3.196} />
      <rect x={79.89} y={6.92} width={117.174} height={4.793} rx={1.598} fill="#9fd6e0" />
      <rect x={79.89} y={11.72} width={12.783} height={4.793} rx={1.065} fill="#d8c7ae" />
      <rect x={184.28} y={11.72} width={12.783} height={4.793} rx={1.065} fill="#d8c7ae" />
      {present ? <rect x={79.89} y={11.72} width={117.174} height={4.793} rx={1.065} fill="#cdb894" /> : null}
      <rect x={14.38} y={119.3} width={4.793} height={12.783} rx={1.065} fill="#1b232b" />
      <Pic n="panel-led" x={15.85} y={122.1} w={1.864} />
      <rect x={33.02} y={158.72} width={35.152} height={5.326} fill="#fff" />
      <Pic n="door-swing" x={35.152} y={126.76} w={35.152} />
      <rect x={32.49} y={126.76} width={2.663} height={35.152} rx={0.533} fill="#33414b" />
      <rect x={75.63} y={165.64} width={19.174} height={11.185} rx={1.598} fill="#1b232b" />
      <rect x={76.7} y={166.71} width={17.043} height={9.054} rx={1.065} fill={on ? '#f5a21c' : '#22a06b'} />
      <Pic n={badge.dark ? 'action-badge-dark' : 'action-badge'} x={badge.x - 10} y={badge.y - 6} w={66} />
      <Pic n={badge.icon} x={badge.x + 11} y={badge.y + 11} w={24} />
    </svg>
  );
}

const FLOW: { title: string; time: string; bg: string; room: RoomState; badge: { x: number; y: number; icon: string; dark?: boolean }; lines: [string, string]; chips: string[] }[] = [
  { title: '예약', time: '13:00', bg: '#f2f6f7', room: 'idle', badge: { x: 190, y: 20, icon: 'icon-calendar' }, lines: ['앱에서 빈 회의실', '골라 예약'], chips: ['유저 앱'] },
  { title: '입실', time: '14:00', bg: '#fff8ec', room: 'in', badge: { x: 28, y: 120, icon: 'icon-qr' }, lines: ['QR 찍으면 문 열림', '조명 · 냉난방 ON'], chips: ['출입 제어기', '조명', '냉난방'] },
  { title: '발표', time: '14:05', bg: '#fff8ec', room: 'present', badge: { x: 190, y: 62, icon: 'icon-present' }, lines: ['버튼 하나로 발표 모드', '커튼 · 조명 · 화면'], chips: ['장면 패널', '커튼 모터', '화면'] },
  { title: '퇴실', time: '15:00', bg: '#f2f6f7', room: 'idle', badge: { x: 104, y: 62, icon: 'icon-power', dark: true }, lines: ['퇴실하면 자동으로', '조명 · 냉난방 · 콘센트 OFF'], chips: ['퇴실 자동화'] },
];

export function FlowSlide() {
  return (
    <div>
      <ol className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-4">
        {FLOW.map((f, i) => (
          <li key={f.title} className="relative flex flex-col rounded-2xl p-4 lg:h-[404px] lg:pb-7" style={{ background: f.bg }}>
            <div className="flex items-center gap-2">
              <span className="grid size-[30px] shrink-0 place-items-center rounded-full text-[15px] font-bold text-white" style={{ background: TEAL }}>
                {i + 1}
              </span>
              <h4 className="-mt-px self-start text-[21px] leading-[25px] font-bold" style={{ color: INK }}>{f.title}</h4>
              <span className="mt-[5px] ml-auto self-start text-[13px] leading-4 font-bold tabular-nums" style={{ color: MUTED }}>{f.time}</span>
            </div>
            <div className="relative -mx-1 mt-3.5">
              <Room state={f.room} badge={f.badge} />
              {i < FLOW.length - 1 ? (
                <span aria-hidden="true" className="pointer-events-none absolute top-1/2 -right-[38px] z-10 hidden size-[30px] -translate-y-1/2 lg:block">
                  <Bleed src={src('arrow-bg')} size={30} inset={[0.2, 0.2667, 0.3333, 0.2667]} />
                  <Image src={src('arrow')} alt="" width={18} height={18} className="absolute top-1.5 left-1.5" />
                </span>
              ) : null}
            </div>
            <p className="mt-[15px] text-[17px] leading-[1.4] font-bold break-keep" style={{ color: INK }}>
              {f.lines[0]}
              <br />
              {f.lines[1]}
            </p>
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-8 [&>li]:leading-[14px]">
              {f.chips.map((c) => <Chip key={c}>{c}</Chip>)}
            </ul>
          </li>
        ))}
      </ol>
      <p className="mt-[22px] flex min-h-[70px] flex-wrap items-center justify-center gap-x-2.5 gap-y-2 rounded-2xl px-6 py-4 text-center text-[17px] font-bold break-keep text-white sm:text-xl" style={{ background: TEAL }}>
        <span>사람은 예약만,</span>
        <span className="inline-flex items-center gap-[5px] rounded-full bg-white px-3 py-1.5">
          <Image src={src('siot')} alt="SIOT" width={63} height={16} className="h-4 w-auto" />
          <span className="text-[15px] leading-[18px]" style={{ color: INK }}>(시옷)</span>
        </span>
        <span>이 문 · 조명 · 냉난방 · 화면을 예약 시간에 맞춰 움직입니다</span>
      </p>
      <Note className="lg:mt-[34px]">※ 시각은 예시, 자동화 내용은 현장 설정에 따라 다름</Note>
    </div>
  );
}

/* ══ 03 제어 권한 ══════════════════════════════ */

const TICKS: [number, number][] = [
  [326.5, 283.31], [369.69, 326.5], [369.69, 444.5], [326.5, 487.69],
  [208.5, 487.69], [165.31, 444.5], [165.31, 326.5], [208.5, 283.31],
];

function Clock() {
  return (
    <svg
      viewBox="54 180 456 432"
      overflow="visible"
      className="mx-auto block h-auto w-full max-w-[456px] lg:mt-[38px] lg:-ml-[15px] lg:w-[456px] lg:max-w-none"
      role="img"
      aria-label="시계 그림: 내 예약 14:00부터 15:00 사이에만 잠금이 풀리고, 그 앞뒤 시간에는 잠겨 있음"
    >
      <Pic n="clock-face" x={54} y={180} w={432} />
      <Pic n="wedge" x={270} y={315.5} w={145} h={72.5} />
      <Pic n="ring" x={90} y={208} w={360} />
      <Pic n="arc" x={397.84} y={298} w={52.16} h={90} />
      {TICKS.map(([x, y]) => <Pic key={`${x}-${y}`} n="tick" x={x} y={y} w={5} />)}
      <Txt x={270} y={260} s={17} c="#93a1a7" a="middle">12</Txt>
      <Txt x={387.5} y={378} s={17} c="#93a1a7" a="middle">3</Txt>
      <Txt x={270} y={496} s={17} c="#93a1a7" a="middle">6</Txt>
      <Txt x={152} y={378} s={17} c="#93a1a7" a="middle">9</Txt>
      <Pic n="lock-badge" x={314.36} y={215.05} w={60} />
      <Pic n="lock-icon" x={334.36} y={232.05} w={20} />
      <Pic n="unlock-badge" x={395.22} y={315.61} w={66} />
      <Pic n="unlock-icon" x={416.72} y={334.11} w={23} />
      <Pic n="lock-badge" x={372.52} y={457.28} w={60} />
      <Pic n="lock-icon" x={392.52} y={474.28} w={20} />
      <Txt x={431.37} y={274} s={15} c="#b86200">14:00</Txt>
      <Txt x={459.46} y={383.2} s={15} c="#b86200">15:00</Txt>
      <Txt x={270} y={358} s={14} c="#f5a21c" a="middle">내 예약</Txt>
      <Txt x={270} y={380} s={26} c={INK} a="middle">14:00 – 15:00</Txt>
    </svg>
  );
}

function Phone({ pill, label, screen, alt, badge, on }: { pill: string; label: string; screen: string; alt: string; badge: [string, string]; on?: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <span className={`rounded-full px-3 py-[5px] text-sm leading-[17px] font-bold ${on ? 'bg-[#fff1dc] text-[#9a5200]' : 'bg-[#eef1f3]'}`} style={on ? undefined : { color: BODY }}>
        {pill}
      </span>
      <div className="relative mt-[13px] aspect-[160/336.8] w-[86%] max-w-[160px] sm:w-full rounded-[25.6px] bg-[#0e1519] drop-shadow-[0_9.6px_11.2px_rgba(13,51,64,0.18)]">
        <div className="absolute inset-[1.66%_3%] overflow-hidden rounded-[20.8px]">
          <Image src={src(screen)} alt={alt} fill unoptimized className="object-cover" />
        </div>
        <Image src={src('iphone-frame')} alt="" width={163} height={337} className="absolute top-0 -left-[0.83%] h-full w-[101.66%] max-w-none" />
        <span className="absolute -top-[3.56%] left-[80%] aspect-square w-[32.5%]">
          <Bleed src={src(badge[0])} size={52} inset={[0.1346, 0.1923, 0.25, 0.1923]} />
          <Image src={src(badge[1])} alt="" width={26} height={26} className="absolute top-1/4 left-1/4 size-1/2" />
        </span>
      </div>
      <p className={`mt-[21px] text-center text-[17px] leading-[23px] font-bold sm:text-[19px] ${on ? 'text-[#b86200]' : ''}`} style={on ? undefined : { color: BODY }}>
        {label}
      </p>
    </div>
  );
}

const WHO = [
  { name: '예약자', state: '제어 가능', ok: true, circle: 'who-circle', icon: 'who-icon' },
  { name: '다른 사람', state: '제어 불가', ok: false, circle: 'who-circle-gray', icon: 'who-icon' },
  { name: '자율석 예약자', state: '내 자리 기기만', ok: true, circle: 'who-circle-cyan', icon: 'who-icon-seat' },
];

export function ControlSlide() {
  return (
    <div>
      <div className="grid items-center gap-x-[18px] gap-y-10 lg:grid-cols-[441px_683px] lg:items-start">
        <Clock />
        <div>
          <div className="grid gap-x-[57px] gap-y-10 md:grid-cols-[360fr_266fr]">
            <div className="grid grid-cols-2 gap-x-6 sm:gap-x-10">
              <Phone pill="예약 시간 전" label="기기 잠김" screen="phone-locked.webp" alt="예약 시간 전 앱 화면 예시: 기기 제어가 잠겨 있음" badge={['phone-badge', 'phone-badge-icon']} />
              <Phone pill="예약 시간 중" label="내 폰 = 리모컨" screen="phone-remote.webp" alt="예약 시간 중 앱 화면 예시: 조명·냉난방·콘센트·도어락을 폰으로 제어" badge={['phone-badge-on', 'phone-badge-icon-on']} on />
            </div>
            <div>
              <p className="text-sm leading-[17px] font-bold lg:mt-1" style={{ color: MUTED }}>누가 제어할 수 있나</p>
              <ul className="mt-[9px] space-y-3.5">
                {WHO.map((w) => (
                  <li key={w.name} className="flex min-h-[86px] items-center gap-3.5 rounded-[14px] bg-[#f2f6f7] px-4 py-3">
                    <span className="relative size-12 shrink-0">
                      <Image src={src(w.circle)} alt="" width={48} height={48} />
                      <Image src={src(w.icon)} alt="" width={24} height={24} className="absolute top-3 left-3" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg leading-[22px] font-bold" style={{ color: INK }}>{w.name}</span>
                      <span className={`mt-1.5 block text-sm leading-[17px] font-bold ${w.ok ? 'text-[#1a8456]' : 'text-[#cc3338]'}`}>{w.state}</span>
                    </span>
                    <span className="relative size-[26px] shrink-0">
                      <Image src={src(w.ok ? 'mark-ok' : 'mark-no')} alt="" width={26} height={26} />
                      <Image src={src(w.ok ? 'mark-ok-icon' : 'mark-no-icon')} alt="" width={16} height={16} className="absolute top-[5px] left-[5px]" />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-9 flex min-h-[58px] items-center gap-3 rounded-[14px] px-[22px] py-3 text-[17px] font-bold text-balance break-keep text-white sm:text-[19px] lg:mt-[33px]" style={{ background: TEAL }}>
            <Image src={src('icon-power')} alt="" width={24} height={24} className="shrink-0" />
            {/* Figma 글 상자는 띠 가운데보다 4.5px 위 */}
            <span className="lg:-mt-[10px]">예약이 끝나면 권한 자동 해제 · 기기 OFF</span>
          </p>
        </div>
      </div>
      <Note className="lg:mt-4">※ 시각은 예시, 화면은 실제 앱 화면 예시</Note>
    </div>
  );
}

/* ══ 04 예약 현황판 · 명판 · 좌석 지도 ════════════ */

/** 그림 속 작은 태블릿(34×22) — 화면은 안쪽 4.24%·2.69% */
function MiniTablet({ x, y, screen }: { x: number; y: number; screen?: string }) {
  const sx = x + 0.915;
  const sy = y + 0.931;
  return (
    <g>
      <rect x={x} y={y} width={34} height={21.969} rx={1.569} fill="#1b232b" />
      {screen ? (
        <image href={src(screen)} x={sx} y={sy} width={32.17} height={20.107} preserveAspectRatio="xMidYMid slice" />
      ) : (
        <g fontWeight={700} fill="#fff">
          <rect x={sx} y={sy} width={32.17} height={20.107} fill="#191f28" />
          <text x={sx + 2.8} y={sy + 6.2} fontSize={3.2} dominantBaseline="central">11-1</text>
          <text x={sx + 2.8} y={sy + 9.9} fontSize={3.2} dominantBaseline="central">대회의실</text>
          <text x={sx + 2.8} y={sy + 13.2} fontSize={1.05} fontWeight={500} fill="#a1a5ad" dominantBaseline="central">MEETING ROOM · 11F</text>
        </g>
      )}
    </g>
  );
}

const SPOTS = [
  { k: 'A', label: '명판', x: 118, y: 46, bx: 152, by: 36 },
  { k: 'B', label: '예약 현황판', x: 262, y: 62, bx: 296, by: 52 },
  { k: 'C', label: '좌석 지도', x: 764, y: 54, bx: 798, by: 44 },
];

function Scene() {
  return (
    <svg
      viewBox="0 0 1142 196"
      className="block h-auto w-full"
      role="img"
      aria-label="설치 위치 개념도: 회의실 문 옆 벽에 명판(A), 유리벽 앞에 예약 현황판(B), 자율석 입구 거치대에 좌석 지도(C)"
    >
      <rect y={164} width={1142} height={32} fill="#d9e2e7" />
      <rect x={182.5} y={26.5} width={61} height={135} rx={1.5} fill="#d3ecf1" stroke="#5b6872" strokeWidth={5} />
      <rect x={234} y={86} width={4} height={26} rx={2} fill="#5b6872" />
      <rect x={330.75} y={24.75} width={328.5} height={138.5} fill="#d3ecf1" fillOpacity={0.9} stroke="#9fc9d3" strokeWidth={1.5} />
      {[412, 494, 576].map((x) => <rect key={x} x={x} y={24} width={3} height={140} fill="#9fc9d3" />)}
      <rect x={390} y={112} width={220} height={8} rx={2} fill="#b9c7cd" />
      {[400, 450, 500, 550].map((x) => <rect key={x} x={x} y={120} width={6} height={44} fill="#b9c7cd" />)}
      {[410, 470, 530].map((x) => (
        <g key={x}>
          <Pic n="head" x={x} y={80} w={16} />
          <path d={torso(x - 3, 96, 22, 18, 8, 2)} fill="#9fb2ba" />
        </g>
      ))}
      <Txt x={338} y={30} s={11} c="#6b8a94" w={400}>회의실</Txt>
      <MiniTablet x={124} y={52} />
      <MiniTablet x={268} y={68} screen="screen-board.webp" />
      <rect x={700} width={10} height={164} fill="#dbe4e8" />
      {[880, 1010].map((x) => (
        <g key={x}>
          <rect x={x} y={118} width={120} height={6} rx={2} fill="#c9d3d8" />
          <rect x={x + 6} y={124} width={4} height={40} fill="#c9d3d8" />
          <rect x={x + 110} y={124} width={4} height={40} fill="#c9d3d8" />
          <rect x={x + 42} y={86} width={36} height={24} rx={3} fill="#33414b" />
          <rect x={x + 57} y={110} width={6} height={8} fill="#33414b" />
        </g>
      ))}
      <path d={torso(1030, 92, 26, 36, 10, 3)} fill="#f5a21c" />
      <Pic n="head-person" x={1034} y={72} w={18} />
      <rect x={785} y={81.97} width={4} height={82.03} fill="#8a979d" />
      <rect x={771} y={160} width={32} height={4} rx={2} fill="#8a979d" />
      <MiniTablet x={770} y={60} screen="screen-seats.webp" />
      {SPOTS.map((p) => (
        <g key={p.k}>
          <rect x={p.x + 1} y={p.y + 1} width={44} height={31.969} rx={7} fill="none" stroke={TEAL} strokeWidth={2} strokeDasharray="4 3" />
          <Pic n="badge-small" x={p.bx - 5} y={p.by - 3} w={30} />
          <Txt x={p.bx + 10} cy={p.by + 10} s={11} c="#fff" a="middle">{p.k}</Txt>
          <Txt x={p.x + 23} y={p.y - 22} s={12} c={TEAL} a="middle">{p.label}</Txt>
        </g>
      ))}
      <rect x={16} y={12} width={96} height={26.8} rx={13.4} fill={TEAL} />
      <Txt x={64} cy={25.4} s={13} c="#fff" a="middle">회의실 문 앞</Txt>
      <rect x={900} y={12} width={92} height={26.8} rx={13.4} fill="#16b4c6" />
      <Txt x={946} cy={25.4} s={13} c="#fff" a="middle">자율석 입구</Txt>
    </svg>
  );
}

function Tablet({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto aspect-[300/193.846] w-[88.8%] max-w-[300px] overflow-hidden rounded-[13.846px] bg-[#1b232b] shadow-[0_6.923px_16.154px_rgba(13,51,64,0.16)]">
      <div className="absolute inset-[4.24%_2.69%] overflow-hidden rounded-[4.615px] bg-[#1f2329]">{children}</div>
      <Image src={src('camera-lg')} alt="" width={3} height={3} className="absolute top-[49.26%] left-[0.87%] h-auto w-[0.96%]" />
    </div>
  );
}

/** 명판 화면 — 글자만 있는 화면이라 그림 대신 글로 */
function Nameplate() {
  return (
    <div className="@container absolute inset-0 bg-[#191f28] font-sans">
      <div className="absolute top-[13.55cqw] left-[8.7cqw] leading-[1.09] font-bold tracking-[-0.1em] text-white">
        <p className="text-[10cqw]">11-1</p>
        <p className="text-[10cqw]">대회의실</p>
        <p className="mt-[4.3cqw] text-[3.2cqw] font-medium tracking-normal text-[#a1a5ad]">MEETING ROOM · 11F</p>
      </div>
    </div>
  );
}

const BOARDS: { k: string; title: string; desc: string; chips: [string, string?][]; screen?: string; alt?: string }[] = [
  { k: 'A', title: '명판', desc: '문 옆 벽 태블릿 · 회의실 이름과 층을 크게 표시', chips: [['관리자 웹에서 문구 수정'], ['바로 반영']] },
  {
    k: 'B', title: '예약 현황판', desc: '문 옆 태블릿 · 지금 상태 · 오늘 예약 · QR 입실',
    chips: [['사용 중', 'dot-busy'], ['입실 대기', 'dot-wait'], ['비어 있음', 'dot-free'], ['점검 중', 'dot-check']],
    screen: 'screen-board.webp', alt: '예약 현황판 화면 예시: 지금 사용 중, 오늘의 시간표, QR 체크인 코드',
  },
  {
    k: 'C', title: '좌석 지도', desc: '자율석 입구 태블릿 · 빈 좌석과 좌석별 사용 현황',
    chips: [['빈 좌석 수'], ['사용 중 · 빈자리'], ['입구 QR 체크인']],
    screen: 'screen-seats.webp', alt: '좌석 지도 화면 예시: 지금 비어 있는 좌석 수와 좌석 배치도',
  },
];

export function BoardSlide() {
  return (
    <div>
      <div className="relative">
        <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:overflow-visible sm:px-0 sm:pb-0">
          <div className="min-w-[720px] overflow-hidden rounded-2xl bg-[#eaf1f4] sm:min-w-0">
            <Scene />
          </div>
        </div>
        <SwipeHint />
        <svg viewBox="0 0 1142 212" overflow="visible" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 hidden h-auto w-full lg:block">
          <Pic n="zoom0" x={140.4} y={81.37} w={45.2} h={131.231} />
          <Pic n="zoom1" x={284.4} y={97.37} w={287.2} h={115.231} />
          <Pic n="zoom2" x={786.4} y={89.37} w={171.2} h={123.231} />
        </svg>
        <ul className="mt-4 grid gap-4 md:grid-cols-3 lg:mt-[1.401%]">
          {BOARDS.map((b) => (
            <li key={b.k} className="flex flex-col rounded-2xl bg-[#f2f6f7] p-4 lg:h-[314px] lg:pb-2.5">
              <div className="flex items-center gap-2">
                <span className="relative grid size-[26px] shrink-0 place-items-center">
                  <Bleed src={src('badge')} size={26} inset={[0.1154, 0.1923, 0.2692, 0.1923]} />
                  <span className="relative text-[14.3px] font-bold text-white">{b.k}</span>
                </span>
                <h4 className="text-xl leading-6 font-bold" style={{ color: INK }}>{b.title}</h4>
              </div>
              <p className="mt-2.5 text-[13.5px] leading-4 break-keep" style={{ color: BODY }}>{b.desc}</p>
              <ul className="mt-2.5 flex flex-wrap gap-1.5 [&>li]:leading-[14px]">
                {b.chips.map(([t, dot]) => <Chip key={t} dot={dot && src(dot)} strong>{t}</Chip>)}
              </ul>
              <div className="mt-auto pt-2.5">
                <Tablet>
                  {b.screen ? <Image src={src(b.screen)} alt={b.alt ?? ''} fill unoptimized className="object-cover" /> : <Nameplate />}
                </Tablet>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <Note className="lg:mt-3">※ 위 그림은 설치 위치 개념도, 아래는 실제 제품 화면 예시</Note>
    </div>
  );
}

/* ══ 05 관리자 웹 ══════════════════════════════ */

const TILES = [
  { icon: 'icon-calendar', title: '예약 관리', lines: ['등록 · 30분 연장', '강제 취소'] },
  { icon: 'tile-sliders', title: '원격 제어', lines: ['문 열기 · 입실 · 퇴실', '발표 모드 버튼'] },
  { icon: 'tile-user', title: '권한 규칙', lines: ['부서 · 직급별 예약', '운영 시간 · 최대 사용'] },
  { icon: 'tile-chart', title: '이용 통계', lines: ['회의실별 가동률', '시간대별 이용 · 엑셀'] },
];

export function AdminSlide() {
  return (
    <div>
      <div className="grid items-start gap-x-[41.5px] gap-y-6 lg:grid-cols-[740px_382.5px]">
        <div className="overflow-hidden rounded-[10px] border border-[#dce5e8] bg-white shadow-[0_8px_24px_rgba(13,51,64,0.1)]">
          <div className="relative h-[29px] bg-[#f1f4f6]" aria-hidden="true">
            {['dot-red', 'dot-yellow', 'dot-green'].map((d, i) => (
              <Image key={d} src={src(d)} alt="" width={10} height={10} className="absolute top-[9px]" style={{ left: 14 + i * 16 }} />
            ))}
            <span className="absolute inset-x-[30%] top-1.5 h-4 rounded-[7px] bg-white" />
          </div>
          <Image
            src={src('admin-screen.webp')}
            alt="관리자 웹 회의실 예약 보드 화면 예시: 회의실별 오늘 시간표와 예약 현황"
            width={1475}
            height={835}
            unoptimized
            className="block h-auto w-full"
          />
        </div>
        <ul className="grid grid-cols-2 gap-x-[13px] gap-y-5 md:grid-cols-4 lg:grid-cols-[184.8px_184.8px] lg:gap-x-[12.9px] lg:gap-y-[19.5px]">
          {TILES.map((t) => (
            <li key={t.title} className="rounded-2xl bg-[#f2f6f7] px-4 pt-5 pb-5 lg:h-[214.3px]">
              <span className="relative ml-0.5 block size-[50px]">
                <Image src={src('tile-circle')} alt="" width={50} height={50} />
                <Image src={src(t.icon)} alt="" width={24} height={24} className="absolute top-[13px] left-[13px]" />
              </span>
              <h4 className="mt-[35px] text-xl font-bold" style={{ color: INK }}>{t.title}</h4>
              <p className="mt-2.5 text-sm leading-[1.5] break-keep" style={{ color: BODY }}>
                {t.lines[0]}
                <br />
                {t.lines[1]}
              </p>
            </li>
          ))}
        </ul>
      </div>
      <Note className="lg:mt-[82px]">※ 예약 보드 그림은 실제 화면을 단순화한 예시</Note>
    </div>
  );
}

/* ══ 06 장비 배치예상도 ═════════════════════════ */

const PLAN_CHAIRS: [number, number][] = [
  ...[196, 246, 296, 346, 396].flatMap((x) => [[x, 95], [x, 219]] as [number, number][]),
  [155, 157],
  [437, 157],
];
const DOWNLIGHTS: [number, number][] = [[195, 65], [405, 65], [195, 257], [405, 257], [250, 161], [350, 161]];
const MARKS: [number, number, number][] = [
  [1, 130, 328], [2, 54, 230], [3, 336, 182], [4, 212, 54], [5, 496, 48],
  [6, 530, 118], [7, 136, 62], [8, 316, 140], [9, 54, 115], [10, 174, 328],
];

function Plan() {
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:overflow-visible sm:px-0 sm:pb-0">
      <div className="relative aspect-[627/425] min-w-[560px] overflow-hidden sm:min-w-0">
        <svg
          viewBox="0 0 627 425"
          className="absolute inset-0 block size-full"
          role="img"
          aria-label="회의실 평면도 예시: 1 출입 제어기와 10 예약 현황판은 문 앞 복도, 2 장면 패널은 문 옆, 3 큐브 클릭커와 8 재실 감지 센서는 테이블, 4 다운라이트는 천장, 5 커튼 모터는 창가, 6 IR 리모컨은 화면 옆, 7 냉난방 게이트웨이는 에어컨 옆, 9 CO₂ 감지기는 벽"
        >
          <rect x={33} y={33} width={561} height={268} fill="#f7f9fa" />
          <rect x={33} y={301} width={561} height={90} fill="#eef2f4" />
          <Txt x={548} y={366} s={11} c="#93a1a7" w={400}>복도</Txt>
          <Txt x={48} y={48} s={11} c="#93a1a7" w={400}>회의실</Txt>
          <Pic n="radar-glow" x={180} y={41} w={250} />
          <rect x={180.4} y={118.4} width={249.2} height={95.2} rx={15.6} fill="#e7ecee" stroke="#d3dbde" strokeWidth={0.8} />
          {PLAN_CHAIRS.map(([x, y]) => <Pic key={`${x}-${y}`} n="chair" x={x} y={y} w={18} />)}
          <Pic n="radar-ring-1.png" x={175} y={36} w={260} />
          <Pic n="radar-ring-2.png" x={205} y={66} w={200} />
          <Pic n="radar-ring-3.png" x={243} y={104} w={124} />
          <Pic n="radar-sensor" x={299.5} y={160.5} w={11} />
          <rect x={578} y={96} width={7} height={124} rx={2} fill="#2b353a" />
          <Txt x={552} y={226} s={10} c="#93a1a7" w={400}>화면</Txt>
          <rect x={84.5} y={64.5} width={43} height={43} rx={4.5} fill="#fff" stroke="#8a979d" />
          <rect x={94.5} y={74.5} width={23} height={23} rx={2.5} fill="none" stroke="#c4ced3" />
          <Pic n="airflow-top" x={89.96} y={38} w={32.08} h={10.48} />
          <Pic n="airflow-bottom" x={89.96} y={123.52} w={32.08} h={10.48} />
          {DOWNLIGHTS.map(([x, y]) => <Pic key={`${x}-${y}`} n="downlight" x={x} y={y} w={10} />)}
          <rect x={150.4} y={30.4} width={329.2} height={9.2} fill="#bfe6ee" stroke="#7fbfcb" strokeWidth={0.8} />
          <rect x={150} y={42} width={330} height={5} rx={2} fill="#e9dcc6" />
          <rect x={478} y={40} width={14} height={10} rx={2} fill={TEAL} />
          <Pic n="ir-spot" x={534} y={152} w={12} />
          <Pic n="ir-wave.png" x={557.65} y={139.61} w={8.351} h={36.77} />
          <g fill="#2b353a">
            <rect x={33} y={33} width={561} height={5} />
            <rect x={33} y={33} width={5} height={268} />
            <rect x={589} y={33} width={5} height={268} />
            <rect x={33} y={296} width={27} height={5} />
          </g>
          <rect x={130.4} y={296.4} width={463.2} height={4.2} fill="#bfe6ee" stroke="#7fbfcb" strokeWidth={0.8} />
          <rect x={128} y={293} width={4} height={11} fill="#2b353a" />
          <Pic n="door-swing-plan.png" x={60} y={226} w={70} />
          <rect x={58} y={226} width={4} height={70} rx={1} fill="#2b353a" />
          <rect x={38} y={232} width={7} height={14} rx={2} fill={TEAL} />
          <rect x={38} y={118} width={7} height={13} rx={2} fill="#111a1f" />
          <rect x={136} y={304} width={8} height={14} rx={2} fill={TEAL} />
          <rect x={168} y={304} width={30} height={10} rx={2} fill="#2b353a" />
          <rect x={170} y={306} width={26} height={6} rx={1} fill="#f5a21c" />
          <rect x={320} y={186} width={12} height={12} rx={3} fill={TEAL} />
          {MARKS.map(([n, x, y]) => (
            <g key={n}>
              <Pic n={n > 7 ? 'marker-dark' : 'marker'} x={x} y={y} w={20} />
              <Txt x={x + 10} cy={y + 10} s={n === 10 ? 8.5 : 9.5} c="#fff" a="middle">{n}</Txt>
            </g>
          ))}
        </svg>
      </div>
      <SwipeHint />
    </div>
  );
}

type Device = [name: string, model: string, cover?: boolean];
const CONTROL: Device[] = [
  ['출입 제어기', 'A08 · 문 옆 QR 리더'],
  ['장면 패널', 'LS220-M6'],
  ['큐브 클릭커', 'LS151 · 테이블 위'],
  ['다운라이트', 'HDL5507 · 디밍', true],
  ['커튼 모터', 'BSM500DS'],
  ['IR 리모컨', 'LS136 · 화면 · 프로젝터'],
  ['냉난방 게이트웨이', 'LS175 · 실외기 단위'],
];
const SENSE: Device[] = [
  ['재실 감지 센서', 'MSA201 Z · 레이더'],
  ['CO₂ 감지기', 'LS182WH'],
  ['예약 현황판', '문 앞 태블릿', true],
];

function Devices({ title, color, items, start }: { title: string; color: string; items: Device[]; start: number }) {
  return (
    <div>
      <h4 className="border-b-2 pb-2 text-[19px] leading-[23px] font-bold" style={{ color, borderColor: color }}>{title}</h4>
      <ol className="mt-[9px] space-y-2.5">
        {items.map(([name, model, cover], i) => {
          const n = start + i;
          return (
            <li key={name} className="flex items-center">
              <span className="grid size-[30px] shrink-0 place-items-center rounded-full text-[15px] font-bold text-white" style={{ background: color }}>{n}</span>
              <span className="relative ml-1.5 h-[42px] w-[54px] shrink-0">
                <span className={`absolute inset-[3px] overflow-hidden ${cover ? 'rounded-[5px]' : ''}`}>
                  <Image src={src(`dev-${String(n).padStart(2, '0')}.webp`)} alt="" fill unoptimized className={cover ? 'object-cover' : 'object-contain'} />
                </span>
              </span>
              <span className="mt-px ml-2.5 min-w-0 self-start">
                <span className="block text-[17px] leading-5 whitespace-nowrap" style={{ color: INK }}>{name}</span>
                <span className="mt-[5px] block text-xs leading-[14px]" style={{ color: MUTED }}>{model}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function DeviceSlide() {
  return (
    <div className="grid items-start gap-x-[29px] gap-y-8 lg:grid-cols-[627px_486px]">
      <Plan />
      <div>
        <div className="grid gap-x-[19px] gap-y-8 sm:grid-cols-2">
          <Devices title="제어" color={TEAL} items={CONTROL} start={1} />
          <div>
            <Devices title="감지 · 표시" color={INK} items={SENSE} start={8} />
            <div className="mt-[22px] rounded-xl bg-[#f2f6f7] pt-3.5 pr-3 pb-5 pl-4">
              <span className="block w-fit rounded-full border bg-white px-[9px] py-0.5 text-xs leading-[14px] font-bold" style={{ color: TEAL, borderColor: TEAL }}>옵션</span>
              <p className="mt-2.5 text-[13px] leading-[1.55] break-keep lg:whitespace-nowrap" style={{ color: BODY }}>
                임원 회의실: SUBLIME Max 통합 패널
                <br />
                빈 회의실: UV-C 살균 (재실 감지 연동)
              </p>
            </div>
          </div>
        </div>
        <p className="mt-[18px] text-sm break-keep" style={{ color: BODY }}>※ 배치는 예시, 구성 · 수량은 회의실 규모와 기존 설비 실사 후 확정</p>
      </div>
    </div>
  );
}

/* ══ 07 효과(도입 전후) ══════════════════════════ */

const BEFORE = ['메신저 · 엑셀로 주고받는 회의실 예약', '문 앞에서 알 수 없는 사용 여부', '누구나 만질 수 있는 회의실 기기', '회의 끝난 뒤 켜진 채 남는 장비'];
const AFTER = ['앱에서 빈 회의실 확인 · 바로 예약', '문 앞 현황판으로 상태 확인 · QR 입실', '예약한 사람만, 예약 시간에만 기기 제어', '퇴실과 함께 조명 · 냉난방 · 콘센트 끄기'];
const TAGS = ['# 예약 = 제어권', '# QR 입실', '# 퇴실 자동화'];

function Compare({ after }: { after?: boolean }) {
  const items = after ? AFTER : BEFORE;
  return (
    <section className={`rounded-xl px-6 pt-[18px] pb-6 lg:min-h-[330px] ${after ? 'border-[1.5px] border-[#0e96a6] bg-[#e4f5f7]' : 'border border-[#e2e9eb] bg-white'}`}>
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <span className={`mt-1 inline-flex h-[26px] items-center rounded-[13px] px-3 text-xs font-bold ${after ? 'text-white' : 'bg-[#edf1f2]'}`} style={after ? { background: TEAL } : { color: MUTED }}>
          {after ? '도입 후' : '도입 전'}
        </span>
        <h4 className="-mt-px text-[19px] leading-[23px] font-bold" style={{ color: after ? INK : BODY }}>
          {after ? '시스템이 준비하는 회의실' : '사람이 준비하는 회의실'}
        </h4>
      </div>
      <ul className="mt-[23px] space-y-[31px]">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-3 text-[14.5px] leading-[17px] break-keep" style={{ color: after ? INK : BODY }}>
            <Image src={src(after ? 'dot-teal' : 'dot-hollow')} alt="" width={11} height={11} className="mt-1.5 shrink-0" />
            {t}
          </li>
        ))}
      </ul>
      {after ? (
        <ul className="mt-[44px] flex flex-wrap gap-2.5">
          {TAGS.map((t) => (
            <li key={t} className="inline-flex h-[30px] items-center rounded-[15px] border border-[#0e96a6] bg-white px-3 text-[12.5px] font-bold" style={{ color: TEAL }}>{t}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

export function EffectSlide() {
  return (
    <div className="grid gap-4 lg:grid-cols-[520fr_103px_519fr] lg:gap-0">
      <Compare />
      <span aria-hidden="true" className="relative grid size-10 rotate-90 place-items-center self-center justify-self-center lg:rotate-0">
        <Image src={src('arrow-circle')} alt="" width={40} height={40} className="absolute inset-0" />
        <span className="relative text-lg font-bold text-[#0e96a6]">→</span>
      </span>
      <Compare after />
    </div>
  );
}
