import Image from 'next/image';
import { Fragment, type ComponentType, type ReactNode } from 'react';
import { BODY, INK, MUTED, TEAL, Txt, Wide, slideAssets } from './kit';

/**
 * 호텔 스마트룸 장표 02~11장(Figma PART 04-20)을 그림 대신 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 좌표·색·글자 크기는 장표(1280×720) 값 그대로. 그림 조각은 img/solutions/slides/hotel-smart-room/ui/ —
 * 기기 사진 속 다른 회사 로고 글자는 지워 두었고, 화면 그림은 표시 크기의 2배 안팎으로 줄인 webp라 변환 없이(unoptimized) 낸다.
 */

const { src, Pic } = slideAssets('hotel-smart-room/ui');

const DARK = '#111a1f';

function Ico({ n, s, h = s, className = '' }: { n: string; s: number; h?: number; className?: string }) {
  return <Image src={src(n)} alt="" width={s} height={h} className={`shrink-0 ${className}`} />;
}

/** SVG 그림 속 알약 글씨표 — 높이 24(11px 글 + 위아래 3 + 테두리), icon을 주면 앞에 12px 아이콘 */
function Tag({ x, y, w, h = 24, s = 11, fill, stroke, color, icon, dash, children }: {
  x: number; y: number; w: number; h?: number; s?: number; fill: string; stroke?: string; color: string; icon?: string; dash?: boolean; children: ReactNode;
}) {
  return (
    <g>
      <rect x={x + 0.5} y={y + 0.5} width={w - 1} height={h - 1} rx={(h - 1) / 2} fill={fill} stroke={stroke} strokeDasharray={dash ? '3 2' : undefined} />
      {icon ? <Pic n={icon} x={x + 8} y={y + (h - 12) / 2} w={12} /> : null}
      <Txt x={icon ? x + 25 + (w - 33) / 2 : x + w / 2} cy={y + h / 2} s={s} c={color} a="middle">{children}</Txt>
    </g>
  );
}

/** 이어지는 칸 사이 화살표 — 휴대폰에서 세로로 쌓이면 아래로 */
function StepArrow({ n, s = 18 }: { n: string; s?: number }) {
  return (
    <span aria-hidden="true" className="flex rotate-90 justify-center lg:rotate-0">
      <Ico n={n} s={s} />
    </span>
  );
}

/* ══ 02 감지 · 판단 · 반응 ═════════════════════════ */

const SENSE = [
  { icon: 'icon-chart', title: '감지', sub: '재실 · 창문 · 온습도 · 에너지' },
  { icon: 'icon-bulb', title: '판단', sub: '(시옷)이 상황에 맞게 결정', siot: true },
  { icon: 'icon-zap', title: '반응', sub: '냉난방 · 조명 · 전원 자동, 알림' },
];

function SenseSlide() {
  return (
    <div className="grid items-center gap-3 rounded-2xl bg-[linear-gradient(36.87deg,#0a6873_14.286%,#108f9c_85.714%)] px-4 py-8 sm:px-[27px] lg:-mx-[29px] lg:grid-cols-[329px_78px_329px_77px_329px] lg:gap-0 lg:px-[29px] lg:pt-[125px] lg:pb-[133px]">
      {SENSE.map((c, i) => (
        <Fragment key={c.title}>
          {i > 0 ? (
            <span aria-hidden="true" className="flex rotate-90 justify-center lg:mt-[99.5px] lg:rotate-0 lg:self-start">
              <Ico n="arrow-white" s={40} h={18} />
            </span>
          ) : null}
          <div className="flex flex-col items-center rounded-2xl border border-white/8 bg-[#065b64b8] px-3 pt-8 pb-[37px] text-center">
            <span className="grid size-[88px] place-items-center rounded-full bg-white">
              <Ico n={c.icon} s={34} />
            </span>
            <h4 className="mt-3 text-[40px] leading-[48px] font-bold tracking-[-0.8px] text-white">{c.title}</h4>
            <p className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-[17px] leading-[20px] break-keep text-white/92">
              {c.siot ? <Image src={src('siot-white')} alt="SIOT" width={59} height={15} /> : null}
              {c.sub}
            </p>
          </div>
        </Fragment>
      ))}
    </div>
  );
}

/* ══ 03 호텔 화면 · 투숙객 앱 ═══════════════════════ */

const GUEST = [
  { icon: 'icon-home', a: '쾌적한 ', b: '온·습도', c: '자동 유지' },
  { icon: 'icon-gear', a: '누워서', c: '객실 전체 제어' },
  { icon: 'icon-msg', a: '전화 없는', c: '서비스 요청' },
];

function ScreensSlide() {
  return (
    <div className="grid gap-[23px] lg:grid-cols-[592fr_527fr]">
      <section className="rounded-2xl bg-[#f2f6f7] p-[22px] pt-[21px]">
        <ul className="flex flex-wrap gap-2 text-base leading-[19px] font-bold whitespace-nowrap">
          <li className="rounded-full px-[14px] py-[6px] text-center text-white lg:w-[128px]" style={{ background: TEAL }}>HOTEL · 호텔</li>
          {[['통합 관제', 'lg:w-[93px]'], ['에너지 절감', 'lg:w-[108px]'], ['관리 편의', 'lg:w-[93px]']].map(([t, w]) => (
            <li key={t} className={`rounded-full border border-[#dce5e8] bg-white px-[14px] py-[6px] text-center ${w}`} style={{ color: INK }}>{t}</li>
          ))}
        </ul>
        <Image
          src={src('admin-screen.webp')}
          alt="호텔 관제 웹 화면 예시: 5층 객실별 재실·공실·청소·요청 상태와 실시간 알림"
          width={1098}
          height={672}
          unoptimized
          className="mt-[13px] block h-auto w-full"
        />
      </section>
      <section className="rounded-2xl bg-[#e3f3f6] p-[22px] pt-[21px]">
        <p className="inline-block rounded-full border border-[#dce5e8] bg-white px-[14px] py-[6px] text-center text-base leading-[19px] font-bold whitespace-nowrap lg:w-[144px]" style={{ color: TEAL }}>GUEST · 투숙객</p>
        <div className="mt-3 grid items-center gap-x-4 gap-y-6 sm:grid-cols-[174fr_293fr]">
          <Image
            src={src('guest-app.webp')}
            alt="투숙객 앱 화면 예시: 객실 온도·조명·공기청정기 제어와 룸서비스·수건·청소 요청"
            width={304}
            height={597}
            unoptimized
            className="mx-auto h-auto w-[55%] max-w-[174px] sm:-ml-0.5 sm:w-full"
          />
          <ul className="space-y-[23px] lg:-ml-[2.6px] lg:mt-[73px] lg:self-start">
            {GUEST.map((g) => (
              <li key={g.c} className="flex items-center gap-[14px]">
                <span className="grid size-[38px] shrink-0 place-items-center">
                  <Ico n={g.icon} s={20} />
                </span>
                <p className="text-lg leading-[1.35] tracking-[-0.18px]" style={{ color: INK }}>
                  {g.a}
                  {g.b ? <b>{g.b}</b> : null}
                  <br />
                  <b>{g.c}</b>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

/* ══ 04 장비 배치예상도 ═════════════════════════ */

/** 카드키 그림(구성도 기기 칸 84×66 좌표) — 사진 대신 그린 기기 */
function CardKeyArt({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 84 66" className={className} aria-hidden="true">
      <rect x={27.75} y={14.75} width={28.5} height={44.5} rx={4.25} fill="#fff" stroke="#aebbc0" strokeWidth={1.5} />
      <rect x={35} y={7} width={14} height={27} rx={2} fill="#22b5c9" />
      <circle cx={42} cy={53.5} r={2.5} fill="#7fd7a0" />
    </svg>
  );
}

/** 원격검침(계량기) 그림 — 같은 84×66 좌표 */
function MeterArt({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 84 66" className={className} aria-hidden="true">
      <circle cx={42} cy={31} r={21} fill="#fff" stroke="#9aa7ad" strokeWidth={2} />
      <rect x={28} y={23} width={28} height={10} rx={2} fill="#2b3338" />
      <Txt x={42} cy={28} s={7} c="#fff" a="middle">0123</Txt>
      <Pic n="wireless" x={35} y={36} w={14} h={10} />
      <rect x={39} y={53} width={6} height={9} fill="#9aa7ad" />
    </svg>
  );
}

/** 기기 번호 n의 사진(7 카드키 · 11 원격검침은 그림) — className은 그림 자리(absolute 위치·크기) */
function DevPic({ n, className }: { n: number; className: string }) {
  if (n === 7) return <CardKeyArt className={className} />;
  if (n === 11) return <MeterArt className={className} />;
  return (
    <span className={className}>
      <Image src={src(`dev-${String(n).padStart(2, '0')}.webp`)} alt="" fill unoptimized className="object-contain" />
    </span>
  );
}

const TILE_V = Array.from({ length: 12 }, (_, i) => 48.77 + i * 14.4975);
const TILE_H = Array.from({ length: 10 }, (_, i) => 48.77 + i * 14.4975);
const WALLS: [number, number, number, number][] = [
  [32.95, 32.95, 561.468, 5.272], [32.95, 386.18, 561.468, 5.272], [32.95, 32.95, 5.272, 194.405], [32.95, 276.12, 5.272, 115.325],
  [589.15, 32.95, 5.272, 47.448], [589.15, 350.59, 5.272, 40.858], [209.56, 32.95, 5.272, 152.888], [32.95, 183.2, 92.26, 5.272],
  [171.34, 183.2, 43.494, 5.272], [123.23, 185.84, 5.272, 37.563],
];
const DEVICE_MARKS: [number, number, number, number][] = [
  [216.15, 126.53, 5.931, 36.245], [40.86, 203.63, 6.59, 13.18], [40.86, 286.01, 6.59, 13.18],
  [446.14, 37.56, 13.18, 7.908], [487, 381.56, 13.18, 6.59], [577.28, 86.99, 7.908, 14.498],
];
const PLAN_MARKS: [number, number, number][] = [
  [1, 228.67, 134.44], [2, 522.59, 67.22], [3, 222.74, 283.37], [4, 57.34, 179.91], [5, 483.05, 352.57], [6, 291.28, 329.5],
  [7, 57.34, 283.37], [8, 393.42, 115.98], [9, 550.92, 104.78], [10, 442.19, 56.02], [11, 134.44, 97.53], [12, 183.2, 116.64],
];
const LINE = { fill: '#fff', stroke: '#d3dbde', strokeWidth: 0.8 };

function RoomPlan() {
  return (
    <svg
      viewBox="0 0 627 425"
      className="absolute inset-0 block size-full"
      role="img"
      aria-label="객실 평면도 예시: 1 통합 제어 패널은 침대 옆 벽, 2 냉난방기와 9 문열림센서는 창가, 3 전열교환기는 천장, 4 IoT 스위치와 7 카드키는 입구, 5 스마트 플러그와 6 스팟은 TV 데스크, 8 레이더 재실센서는 침대 위, 10 환경센서는 벽, 11 원격검침과 12 누수 감지는 욕실"
    >
      <rect x={32.95} y={32.95} width={561.468} height={358.496} fill="#f7f9fa" />
      <rect x={35.59} y={35.59} width={176.612} height={150.252} fill="#eef2f4" />
      <g fill="#dfe6e9">
        {TILE_V.map((x) => <rect key={`v${x}`} x={x} y={35.59} width={0.659} height={150.252} />)}
        {TILE_H.map((y) => <rect key={`h${y}`} x={35.59} y={y} width={176.612} height={0.659} />)}
      </g>
      <rect x={43.24} y={42.58} width={66.418} height={67.077} fill="#e9eef0" stroke="#b9c4c9" strokeWidth={0.8} strokeDasharray="3 2" />
      <circle cx={75.784} cy={75.784} r={3.954} fill="none" stroke="#9aa7ad" strokeWidth={0.8} />
      <rect x={126.27} y={42.58} width={78.939} height={27.537} rx={2.6} {...LINE} />
      <ellipse cx={165.411} cy={56.347} rx={19.111} ry={8.897} fill="#e9eef0" stroke="#d3dbde" strokeWidth={0.8} />
      <circle cx={144.327} cy={84.357} r={8.567} fill="#fff" stroke={TEAL} strokeWidth={1.2} />
      <rect x={143.66} y={79.74} width={1.318} height={5.931} fill={TEAL} />
      <rect x={173.72} y={125.61} width={28.196} height={10.403} rx={1.6} {...LINE} />
      <ellipse cx={188.469} cy={154.862} rx={13.839} ry={18.452} {...LINE} />
      <Pic n="leak" x={187.82} y={101.49} w={10.544} h={14.498} />
      <rect x={43.24} y={310.13} width={81.575} height={71.69} rx={2.6} {...LINE} fill="#e7ecee" />
      <rect x={83.7} y={309.73} width={0.659} height={72.49} fill="#d3dbde" />
      <rect x={276.78} y={352.57} width={200.995} height={29.655} rx={4} fill="#e7ecee" />
      <rect x={332.8} y={363.77} width={96.873} height={5.272} rx={2} fill="#2b353a" />
      <Pic n="chair" x={293.26} y={355.2} w={16.475} h={8.2375} />
      <circle cx={380.9} cy={332.14} r={13.18} {...LINE} fill="#e7ecee" />
      <circle cx={482.057} cy={308.087} r={15.487} {...LINE} />
      <rect x={513.1} y={262.02} width={61.805} height={91.46} rx={11.6} {...LINE} fill="#e7ecee" />
      <rect x={521.93} y={272.82} width={44.812} height={71.172} rx={8} fill="#f7f9fa" />
      {[268.88, 469.87].map((x) => (
        <g key={x}>
          <rect x={x} y={42.84} width={26.36} height={29.655} rx={4} fill="#e7ecee" />
          <circle cx={x + 13.17} cy={57.33} r={6.59} {...LINE} />
        </g>
      ))}
      <rect x={298.92} y={42.58} width={163.95} height={197.559} rx={5.6} {...LINE} fill="#f1f4f5" />
      <rect x={298.52} y={42.18} width={164.75} height={9.885} rx={3} fill="#b5c1c6" />
      <rect x={310.39} y={59.31} width={63.923} height={28.996} rx={8} fill="#e7ecee" />
      <rect x={386.84} y={59.31} width={64.582} height={28.996} rx={8} fill="#e7ecee" />
      <rect x={298.52} y={126.53} width={164.75} height={114.007} rx={6} fill="#cdebef" />
      <rect x={298.52} y={126.53} width={164.75} height={4.613} fill="#b4dfe5" />
      <Pic n="radar-glow" x={255.7} y={19.77} w={250.42} />
      <Pic n="radar-ring-1" x={331.08} y={95.15} w={99.65} />
      <Pic n="radar-ring-2" x={294.84} y={58.92} w={172.14} />
      <Pic n="radar-ring-3" x={255.3} y={19.37} w={251.22} />
      <circle cx={380.902} cy={144.982} r={5.272} fill={TEAL} stroke="#fff" strokeWidth={1.5} />
      <rect x={498.05} y={42.68} width={70.172} height={14.157} rx={3.5} fill="#fff" stroke="#8a979d" />
      <Pic n="ac-airflow" x={500.84} y={63.92} w={80} h={34} />
      <rect x={586.91} y={80.8} width={9.085} height={269.39} fill="#bfe6ee" stroke="#7fbfcb" strokeWidth={0.8} />
      <g fill="#2b353a">
        {WALLS.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} />)}
      </g>
      <Pic n="entry-door" x={35.85} y={226.96} w={48.248} h={49.566} />
      <Pic n="closet-door" x={125.47} y={185.44} w={38.363} />
      <g fill={TEAL}>
        {DEVICE_MARKS.map(([x, y, w, h]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={2} />)}
      </g>
      <Pic n="erv" x={215.49} y={241.85} w={34} />
      {PLAN_MARKS.map(([n, x, y]) => (
        <g key={n}>
          <circle cx={x + 9.885} cy={y + 9.885} r={10.685} fill={n > 7 ? DARK : TEAL} stroke="#fff" strokeWidth={1.6} />
          <Txt x={x + 9.885} cy={y + 9.885} s={n > 9 ? 8.5 : 9.5} c="#fff" a="middle">{n}</Txt>
        </g>
      ))}
    </svg>
  );
}

const DEV_CONTROL: [number, string][] = [[1, '통합 제어 패널'], [2, '냉난방기'], [3, '전열교환기'], [4, 'IoT 스위치'], [5, '스마트 플러그'], [6, '스팟 (IR 제어기)'], [7, '카드키']];
const DEV_SENSE: [number, string][] = [[8, '레이더 재실센서'], [9, '문열림센서 (창문)'], [10, '환경센서'], [11, '원격검침'], [12, '누수 감지']];

function DevList({ title, color, dot, items }: { title: string; color: string; dot: string; items: [number, string][] }) {
  return (
    <div>
      <h4 className="border-b-2 pb-2 text-[19px] leading-[23px] font-bold" style={{ color, borderColor: color }}>{title}</h4>
      <ol className="mt-[9px] space-y-2">
        {items.map(([n, name]) => (
          <li key={n} className="flex items-center">
            <span className={`grid size-[30px] shrink-0 place-items-center rounded-full font-bold text-white ${n > 9 ? 'text-[13px]' : 'text-[15px]'}`} style={{ background: dot }}>{n}</span>
            <span className="relative ml-1.5 h-[42px] w-[54px] shrink-0">
              <DevPic n={n} className={n === 7 || n === 11 ? 'absolute top-0 left-[0.27px] h-[42px] w-[53.455px]' : 'absolute top-[3px] left-[3px] h-[36px] w-[48px]'} />
            </span>
            <span className="ml-2.5 min-w-0 text-lg leading-[22px] break-keep lg:whitespace-nowrap" style={{ color: INK }}>{name}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PlanSlide() {
  return (
    <div className="grid grid-cols-1 items-start gap-x-[29px] gap-y-8 lg:grid-cols-[627px_485px] lg:pl-px">
      <Wide minWidth={560}>
        <div className="relative aspect-[627/425]">
          <RoomPlan />
        </div>
      </Wide>
      <div className="lg:flex lg:h-[425px] lg:flex-col">
        <div className="grid gap-x-[18px] gap-y-8 sm:grid-cols-2 lg:grid-cols-[234px_233px]">
          <DevList title="제어" color={TEAL} dot={TEAL} items={DEV_CONTROL} />
          <DevList title="감지 · 계측" color={INK} dot={DARK} items={DEV_SENSE} />
        </div>
        <p className="mt-[21px] text-sm leading-[17px] break-keep lg:mt-auto lg:mb-[4px]" style={{ color: BODY }}>※ 배치는 예시, 실제 객실 도면에 맞춘 설계</p>
      </div>
    </div>
  );
}

/* ══ 05 시스템 구성도 ═══════════════════════════ */

const CLIENTS = [
  { label: '투숙객 앱', sub: '객실 제어 · 서비스 요청', cx: 190, img: 'sys-guest.webp', w: 167, h: 305, alt: '투숙객 앱 화면 예시: 객실 온도·조명 제어' },
  { label: '하우스키핑 앱', sub: '청소 배정 · 완료 처리', cx: 330, img: 'sys-housekeeping.webp', w: 167, h: 305, alt: '하우스키핑 앱 화면 예시: 오늘의 청소 배정과 객실별 진행 상태' },
  { label: '객실 TV · 태블릿', sub: 'QR 접속 · 객실 제어', cx: 920, img: 'sys-tv.webp', w: 266, h: 148, alt: '객실 TV 화면 예시: 환영 문구와 객실 제어 접속 QR 코드' },
  { label: '관리자 웹 (PC)', sub: '전 객실 원격 관제', cx: 1090, img: 'sys-admin.webp', w: 368, h: 236, alt: '관리자 웹 화면 예시: 층별 객실 현황' },
];
const SCHEDULE = ['외출 1시간 → 냉방 25°C · 조명 끄기', '청소 완료 → 5분 뒤 전체 소등', '창문 열림 → 냉방 송풍 전환'];
const NOTE = ['앱 · TV · 웹 한 플랫폼에서', '객실 상태 · 고객 요청', '청소 · 에너지 통합 관리'];
const LINKS: [number, number, number, number][] = [
  [738, 155, 24, 1], [640, 188, 1, 22], [190, 210, 901, 1], [190, 210, 1, 12], [330, 210, 1, 12], [920, 210, 1, 69.52], [1090, 210, 1, 12],
  [640, 276, 1, 26], [640, 407, 1, 13], [157, 420, 967, 1], ...[157, 398.5, 640, 881.5, 1123].map((x) => [x, 420, 1, 12] as [number, number, number, number]),
];

type Dev = [n: number, name: string, sub: string];
const GROUPS: { title: string; items: Dev[] }[] = [
  { title: '냉난방 · 환기', items: [[2, '냉난방기', 'AC 게이트웨이'], [3, '전열교환기', 'RS485 컨버터']] },
  { title: '조명 · 전원', items: [[1, '통합 제어 패널', '네이처 미니 프로'], [4, 'IoT 스위치', '네이쳐 스위치'], [5, '스마트 플러그', 'On/Off · 전력 측정']] },
  { title: '가전 · 출입', items: [[6, '스팟', 'IR 리모컨 · TV·가전'], [7, '카드키', '기존 카드키 연동']] },
  { title: '재실 · 환경 감지', items: [[8, '레이더 재실센서', '잠든 사람까지 감지'], [9, '문열림센서', '창문 개폐'], [10, '환경센서', '온·습도']] },
  { title: '계측 · 안전', items: [[11, '원격검침', '가스·수도 계량기'], [12, '누수 감지', '누수 감지 센서']] },
];
const BUS = '시옷 무선통신 · Zigbee / RS-485 · IR';

/** 데스크톱: 플랫폼 · 앱/TV/웹 · 게이트웨이 · 무선통신 버스까지(장표 y 118~432) */
function SystemTop() {
  return (
    <svg
      viewBox="69 118 1142 314"
      className="hidden h-auto w-full lg:block"
      role="img"
      aria-label="시스템 구성도: (시옷) 통합 관제 플랫폼 아래 투숙객 앱·하우스키핑 앱·객실 TV·관리자 웹이 연결되고, 클라우드(MQTT)로 시옷 IoT 게이트웨이와 이어져 시옷 무선통신·Zigbee / RS-485·IR로 객실 디바이스를 연동"
    >
      <image href={src('sys-guest.webp')} x={148.82} y={216.67} width={83.33} height={152.67} />
      <image href={src('sys-housekeeping.webp')} x={288.82} y={216.67} width={83.33} height={152.67} />
      <image href={src('sys-tv.webp')} x={853.58} y={275.92} width={133.2} height={74.16} />
      <image href={src('sys-admin.webp')} x={998} y={222} width={184} height={118} />
      <rect x={1083} y={340} width={14} height={9} fill="#4d5a60" />
      <rect x={1060} y={349} width={60} height={4} fill="#4d5a60" />
      <image href={src('gateway.webp')} x={604} y={302} width={72} height={72} />
      <g fill={TEAL}>
        {LINKS.map(([x, y, w, h]) => <rect key={`${x}-${y}-${w}`} x={x} y={y} width={w} height={h} />)}
      </g>
      <rect x={542.6} y={122.6} width={194.8} height={64.8} rx={29.4} fill="#fff" stroke="#ff9500" strokeWidth={1.2} />
      <Pic n="siot" x={599.39} y={131.8} w={78.817} h={20} />
      <Txt x={640} y={159.8} s={13} c={INK} a="middle">(시옷) 통합 관제 플랫폼</Txt>
      <rect x={762.5} y={122.5} width={213} height={77} fill="#fff" stroke="#b4d5da" strokeDasharray="3 2" />
      <Txt x={774} y={131} s={12.3} c={INK}>스케줄 · 자동화</Txt>
      {SCHEDULE.map((t, i) => <Txt key={t} x={774} y={150 + i * 14.79} s={10.2} c={BODY} w={400}>{t}</Txt>)}
      {CLIENTS.map((c) => (
        <g key={c.label}>
          <Txt x={c.cx} y={363} s={11.5} c={INK} a="middle">{c.label}</Txt>
          <Txt x={c.cx} y={378.5} s={9.5} c={BODY} w={400} a="middle">{c.sub}</Txt>
        </g>
      ))}
      <rect x={414} y={250} width={2} height={74} fill={TEAL} />
      <Txt x={426} y={248} s={11.5} c={INK}>통합관제 · 운영</Txt>
      {NOTE.map((t, i) => <Txt key={t} x={426} y={270 + i * 15.5} s={10} c={BODY} w={400}>{t}</Txt>)}
      <Pic n="aws" x={614.95} y={221.5} w={50.11} h={30} />
      <Txt x={640} cy={268.6} s={10.2} c={MUTED} a="middle">CLOUD</Txt>
      <rect x={619.5} y={282} width={41} height={12} fill="#fff" />
      <Txt x={640} cy={288} s={10.2} c={TEAL} a="middle">MQTT</Txt>
      <Txt x={640} y={373.5} s={12.3} c={TEAL} a="middle">시옷 IoT 게이트웨이</Txt>
      <Txt x={640} y={390.5} s={9.5} c={BODY} w={400} a="middle">객실 디바이스 연동</Txt>
      <rect x={815} y={414} width={180} height={12} fill="#fff" />
      <Txt x={821} cy={420} s={10.2} c={TEAL}>{BUS}</Txt>
    </svg>
  );
}

/** 휴대폰·태블릿: 같은 내용을 위에서 아래로 */
function SystemTopStacked() {
  return (
    <div className="space-y-5 lg:hidden">
      <div className="flex flex-col items-center">
        <div className="flex h-[66px] w-[196px] flex-col items-center justify-center gap-1 rounded-[30px] border-[1.2px] border-[#ff9500] bg-white">
          <Image src={src('siot')} alt="SIOT" width={79} height={20} />
          <p className="text-[13px] font-bold" style={{ color: INK }}>(시옷) 통합 관제 플랫폼</p>
        </div>
        <span aria-hidden="true" className="h-4 w-px" style={{ background: TEAL }} />
        <Image src={src('aws')} alt="AWS" width={50} height={30} />
        <p className="mt-1 text-[10.2px] font-bold tracking-[0.06em]" style={{ color: MUTED }}>CLOUD · <span style={{ color: TEAL }}>MQTT</span></p>
        <Image src={src('gateway.webp')} alt="" width={72} height={72} unoptimized className="mt-1" />
        <p className="text-[12.3px] font-bold" style={{ color: TEAL }}>시옷 IoT 게이트웨이</p>
        <p className="text-[9.5px]" style={{ color: BODY }}>객실 디바이스 연동</p>
      </div>
      <div className="border border-dashed border-[#b4d5da] px-3 py-2.5">
        <p className="text-[12.3px] font-bold" style={{ color: INK }}>스케줄 · 자동화</p>
        <ul className="mt-1 text-[10.2px] leading-[1.45]" style={{ color: BODY }}>
          {SCHEDULE.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-5">
        {CLIENTS.map((c) => (
          <li key={c.label} className="text-center">
            <Image src={src(c.img)} alt={c.alt} width={c.w} height={c.h} unoptimized className="mx-auto h-[110px] w-auto max-w-full object-contain" />
            <p className="mt-1.5 text-[11.5px] font-bold" style={{ color: INK }}>{c.label}</p>
            <p className="text-[9.5px]" style={{ color: BODY }}>{c.sub}</p>
          </li>
        ))}
      </ul>
      <div className="border-l-2 pl-2.5" style={{ borderColor: TEAL }}>
        <p className="text-[11.5px] font-bold" style={{ color: INK }}>통합관제 · 운영</p>
        <p className="mt-1 text-[10px] leading-[1.55]" style={{ color: BODY }}>{NOTE.join(' ')}</p>
      </div>
      <p className="text-center text-[10.2px] font-bold" style={{ color: TEAL }}>{BUS}</p>
    </div>
  );
}

function SystemSlide() {
  return (
    <div>
      <SystemTop />
      <SystemTopStacked />
      <ul className="mt-3 grid gap-x-[1.7075%] gap-y-5 sm:grid-cols-2 lg:mt-0 lg:grid-cols-[176fr_268fr_176fr_268fr_176fr]">
        {GROUPS.map((g) => (
          <li key={g.title}>
            <h4 className="flex h-[30px] items-center justify-center text-[12.3px] font-bold text-white" style={{ background: TEAL }}>{g.title}</h4>
            <ul className={`mt-2.5 grid gap-x-2 ${g.items.length > 2 ? 'grid-cols-3' : 'grid-cols-2'}`}>
              {g.items.map(([n, name, sub]) => (
                <li key={n} className="text-center">
                  <span className="relative block h-[66px]">
                    <DevPic n={n} className="absolute inset-0 m-auto h-[66px] w-[84px]" />
                    <span className={`absolute top-px left-px grid size-[17px] place-items-center rounded-full border-[1.5px] border-white font-bold text-white ${n > 9 ? 'text-[8px]' : 'text-[9px]'}`} style={{ background: n > 7 ? DARK : TEAL }}>
                      {n}
                    </span>
                  </span>
                  <p className="mt-1 text-[10.2px] font-medium whitespace-nowrap" style={{ color: INK }}>{name}</p>
                  <p className="text-[9px] whitespace-nowrap" style={{ color: BODY }}>{sub}</p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ══ 06 레이더 재실센서 ═════════════════════════ */

const RADAR_POINTS = [
  ['가만히 있거나 잠든 사람도', '재실로 감지'],
  ['카드키를 꽂아 둔 외출도', '공실로 판별'],
  ['공실이면 냉난방을', '기본 온도로 복귀'],
];

function RadarSlide() {
  return (
    <div className="grid items-center gap-x-[44px] gap-y-6 lg:grid-cols-[560fr_538fr]">
      <svg viewBox="0 0 560 397" className="block h-auto w-full rounded-2xl" role="img" aria-label="레이더 재실센서 개념도: 천장의 레이더가 침대에 가만히 잠든 사람까지 재실로 감지">
        <rect width={560} height={397} fill="#eef6f7" />
        <rect width={560} height={26} fill="#ddedf0" />
        <rect y={347} width={560} height={50} fill="#ddedf0" />
        <Pic n="radar-cone" x={0} y={0} w={560} h={397} />
        <rect x={249.1} y={26.36} width={61.946} height={18.452} rx={6} fill={TEAL} />
        <circle cx={280.08} cy={35.59} r={4} fill="#a8e3ea" />
        <rect x={105.44} y={322.25} width={349.27} height={25.042} rx={4} fill="#c8d3d8" />
        <rect x={108.83} y={266.98} width={345.134} height={54.515} rx={8.25} fill="#fff" stroke="#c9d3d6" strokeWidth={1.5} />
        <rect x={93.58} y={235.26} width={15.816} height={112.03} rx={5} fill="#9fb0b7" />
        <rect x={122.51} y={247.73} width={79.198} height={26.478} rx={11.4} fill="#f1f4f5" stroke="#c9d3d6" strokeWidth={1.2} />
        <Pic n="blanket" x={193.09} y={239.88} w={250.42} h={39.54} />
        <ellipse cx={177.598} cy={249.429} rx={21.418} ry={20.759} fill="#ebc8a2" />
        <Pic n="sleeping-face" x={168.68} y={246.47} w={12} h={5} />
        <Txt x={206.93} y={191.11} s={21} c="#2f9baa">Z</Txt>
        <Txt x={219.93} y={196.11} s={16} c="#2f9baa">z</Txt>
        <Txt x={228.93} y={201.11} s={12} c="#2f9baa">z</Txt>
      </svg>
      <ul className="divide-y divide-[#e3eaec] lg:mt-5 lg:self-start">
        {RADAR_POINTS.map(([a, b]) => (
          <li key={a} className="flex items-center gap-4 py-[27px]">
            <span className="grid size-[50px] shrink-0 place-items-center rounded-full" style={{ background: TEAL }}>
              <Ico n="icon-check" s={18} />
            </span>
            <p className="text-[19px] leading-[32px] font-bold tracking-[-0.21px] break-keep sm:text-[21px]">
              <span style={{ color: INK }}>{a}</span>
              <br />
              <span style={{ color: TEAL }}>{b}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ══ 07 카드키 기준 vs 레이더 기준 ═══════════════════ */

/** 장표 위 '같은 상황 · 상황' 띠 — lw는 데스크톱에서 아이콘+이름 칸 폭(Figma 구분선 x − 31) */
function SituationBar({ icon, label, lw, children }: { icon: string; label: string; lw: string; children: ReactNode }) {
  return (
    <p className="flex min-h-9 flex-wrap items-center gap-x-[13px] gap-y-1 rounded-[18px] bg-[#f2f6f7] px-[18px] py-[9px] text-[15px] leading-[18px] break-keep">
      <span className={`flex items-center gap-2 font-bold ${lw}`} style={{ color: TEAL }}>
        <Ico n={icon} s={18} />
        {label}
      </span>
      <span aria-hidden="true" className="h-4 w-px bg-[#c9d6da]" />
      <span style={{ color: INK }}>{children}</span>
    </p>
  );
}

/** 비교 두 칸 사이 동그란 화살표 */
function CompareArrow({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative z-10 grid size-10 rotate-90 place-items-center justify-self-center rounded-full border-[1.5px] bg-white drop-shadow-[0_3px_5px_#0d33401a] lg:rotate-0 ${className}`}
      style={{ borderColor: TEAL }}
    >
      <Ico n="arrow-right" s={20} />
    </span>
  );
}

/** 객실 장면(512×214) — radar면 레이더 기준(절전), 아니면 카드키 기준(낭비) */
function KeycardScene({ radar }: { radar?: boolean }) {
  return (
    <svg
      viewBox="0 0 512 214"
      className="block h-auto w-full rounded-xl"
      role="img"
      aria-label={
        radar
          ? '레이더 기준 장면: 카드키는 꽂혀 있지만 레이더가 사람 없음을 감지해 냉방 25°C, TV와 조명 꺼짐'
          : '카드키 기준 장면: 카드키가 꽂혀 있어 빈 객실인데도 냉방 18°C, TV와 조명 켜짐'
      }
    >
      <rect width={512} height={214} fill={radar ? '#eaf5f7' : '#fbf2e2'} />
      <rect y={176} width={512} height={38} fill={radar ? '#d9ecef' : '#efe2c8'} />
      <rect y={176} width={512} height={1.5} fill={radar ? '#bfdce2' : '#dccbaa'} />
      {radar ? <Pic n="radar-beam" x={0} y={0} w={512} h={214} /> : null}
      <rect x={27} y={51} width={60} height={124} rx={2} fill="#fff" stroke={radar ? '#c3d3d8' : '#cdbfa4'} strokeWidth={2} />
      <circle cx={77.5} cy={113.5} r={3.5} fill={radar ? '#afc0c6' : '#b5a88f'} />
      <rect x={99} y={101} width={18} height={28} rx={3} fill="#fff" stroke={radar ? TEAL : '#b7791f'} strokeWidth={2} />
      <rect x={103} y={88} width={10} height={24} rx={2} fill={radar ? '#22b5c9' : '#d9892b'} />
      <rect x={107.5} y={47} width={1} height={41} fill={radar ? '#8ccfd8' : '#d9b77a'} />
      {radar ? (
        <Tag x={56} y={26} w={104} h={21} fill="#fff" stroke="#bfe3e8" color={TEAL}>카드키 꽂힘 그대로</Tag>
      ) : (
        <Tag x={72} y={26} w={72} h={21} fill="#fff" stroke="#e7d3ae" color="#9a6a12">카드키 꽂힘</Tag>
      )}
      <rect x={167} y={17} width={148} height={34} rx={7} fill="#fff" stroke="#4d5a60" strokeWidth={2} />
      <rect x={178} y={40} width={70} height={2} fill="#c9d3d6" />
      <Txt x={267} y={23} s={17} c={radar ? TEAL : '#2f7fb5'}>{radar ? '25°C' : '18°C'}</Txt>
      {radar ? (
        <Pic n="airflow-soft" x={0} y={0} w={512} h={214} />
      ) : (
        <>
          <Pic n="cold-air-1" x={191.76} y={58.8} w={88.47} h={34.4} />
          <Pic n="cold-air-2" x={215.4} y={65.4} w={75.2} h={21.2} />
        </>
      )}
      <rect x={170} y={150} width={120} height={26} rx={3} fill={radar ? '#cfe3e8' : '#e6d8be'} />
      <rect x={226} y={140} width={8} height={10} fill="#4d5a60" />
      <rect x={184} y={96} width={92} height={46} rx={4} fill="#2b3338" />
      {radar ? (
        <>
          <rect x={188} y={100} width={84} height={38} rx={2} fill="#3a444b" />
          <Pic n="icon-power" x={222} y={111} w={16} />
          <Pic n="lamp-off" x={312} y={60} w={44} h={116} />
        </>
      ) : (
        <>
          <defs>
            <linearGradient id="hs-tv-on">
              <stop offset="0" stopColor="#a7d6f5" />
              <stop offset="1" stopColor="#5c9fd6" />
            </linearGradient>
          </defs>
          <rect x={188} y={100} width={84} height={38} rx={2} fill="url(#hs-tv-on)" />
          <rect x={196} y={110} width={40} height={3} rx={1.5} fill="#fff" fillOpacity={0.8} />
          <rect x={196} y={118} width={28} height={3} rx={1.5} fill="#fff" fillOpacity={0.6} />
          <Txt x={252} y={123.5} s={9} c="#fff">ON</Txt>
          <Pic n="lamp-glow" x={298} y={40} w={72} />
          <Pic n="lamp-on" x={312} y={60} w={44} h={116} />
        </>
      )}
      <rect x={366} y={162} width={140} height={14} rx={3} fill={radar ? '#cfe6eb' : '#e6d8be'} />
      <rect x={374.75} y={128.75} width={130.5} height={32.5} rx={6.25} fill="#fff" stroke={radar ? '#c9d6da' : '#cfc2a8'} strokeWidth={1.5} />
      <rect x={366} y={110} width={10} height={66} rx={3} fill={radar ? '#9fb0b7' : '#b8ab8f'} />
      <rect x={382.5} y={116.5} width={39} height={15} rx={5.5} fill={radar ? '#eef3f5' : '#f3eada'} stroke={radar ? '#c9d6da' : '#cfc2a8'} />
      {radar ? (
        <>
          <rect x={428} y={8} width={40} height={12} rx={4} fill={TEAL} />
          <circle cx={448} cy={14} r={3} fill="#a8e3ea" />
          <Tag x={315} y={5} w={99} h={19} fill={TEAL} color="#fff" icon="icon-radar-white">사람 없음 감지</Tag>
        </>
      ) : (
        <Tag x={412} y={94} w={68} h={21} fill="#fff" stroke="#cdbfa4" color="#8a7f6a" icon="icon-userx-sm" dash>빈 객실</Tag>
      )}
    </svg>
  );
}

type Step = { icon: string; label: string; title: string; sub?: string; hl?: boolean };
const KEYCARD = {
  pill: '기존 · 카드키 기준', box: 'border-[#efe6d3] bg-[#fbf8f2]', ink: '#9a6a12', warn: '#b8441a', arrow: 'arrow-warm',
  steps: [
    { icon: 'icon-key', label: '감지', title: '카드키 꽂힘' },
    { icon: 'icon-userc', label: '판단', title: '재실로 오판', hl: true },
    { icon: 'icon-snow', label: '동작', title: '18°C 냉방 유지', sub: '조명 · TV 켜짐' },
  ] as Step[],
  result: { icon: 'icon-zap-red', text: '빈 객실 종일 냉방 · 조명 · TV, 전력 낭비' },
};
const RADAR = {
  pill: '(시옷) · 레이더 기준', box: 'border-[#d3eaee] bg-[#f2f9fa]', ink: TEAL, warn: TEAL, arrow: 'arrow-teal',
  steps: [
    { icon: 'icon-radar', label: '감지', title: '레이더 · 사람 없음' },
    { icon: 'icon-userx', label: '판단', title: '공실로 판단', hl: true },
    { icon: 'icon-leaf', label: '동작', title: '25°C로 복귀', sub: '조명 · TV 끄기' },
  ] as Step[],
  result: { icon: 'icon-leaf-white', text: '빈 객실 자동 절전, 투숙객 귀가 시 즉시 복귀' },
};

function KeycardPanel({ radar }: { radar?: boolean }) {
  const p = radar ? RADAR : KEYCARD;
  return (
    <section className={`rounded-2xl border p-[19px] pt-[13px] pb-[15px] ${p.box}`}>
      <h4
        className={`inline-flex items-center gap-[5px] rounded-full px-[14px] py-[5px] text-[15px] leading-[18px] font-bold ${radar ? 'text-white' : 'bg-[#f8edd6]'}`}
        style={radar ? { background: TEAL } : { color: p.ink }}
      >
        {radar ? <Image src={src('siot-white')} alt="SIOT" width={47} height={12} /> : null}
        {p.pill}
      </h4>
      <div className="mt-[14px]">
        <Wide minWidth={460}>
          <KeycardScene radar={radar} />
        </Wide>
      </div>
      <ol className="mt-[14px] grid items-center gap-1.5 sm:grid-cols-[150fr_31fr_150fr_31fr_150fr] sm:gap-0">
        {p.steps.map((s, i) => (
          <Fragment key={s.label}>
            {i > 0 ? (
              <li aria-hidden="true" className="flex rotate-90 justify-center sm:rotate-0">
                <Ico n={p.arrow} s={18} />
              </li>
            ) : null}
            <li
              className={`min-h-16 rounded-[10px] border px-[10px] pt-2 pb-[5px] ${s.hl ? (radar ? 'border-[#bfe3e8] bg-[#e3f3f6]' : 'border-[#f2bba6] bg-[#fce7df]') : 'border-[#e3eaec] bg-white'}`}
            >
              <p className="flex items-center gap-[5px] text-[11px] leading-[14px] font-bold" style={{ color: s.hl ? p.warn : p.ink }}>
                <Ico n={s.icon} s={14} />
                {s.label}
              </p>
              <p className={`font-bold break-keep ${s.sub ? 'mt-1 text-[13.5px] leading-4' : 'mt-[10.5px] text-[14.5px] leading-[17px]'}`} style={{ color: s.hl ? p.warn : INK }}>
                {s.title}
              </p>
              {s.sub ? <p className="mt-px text-xs leading-[14px] font-medium" style={{ color: BODY }}>{s.sub}</p> : null}
            </li>
          </Fragment>
        ))}
      </ol>
      <p
        className={`mt-[14px] flex min-h-[42px] items-center gap-2.5 rounded-[10px] px-4 py-2 text-[15px] leading-[18px] font-bold break-keep ${radar ? 'text-white' : 'bg-[#f6e4da]'}`}
        style={radar ? { background: TEAL } : { color: p.warn }}
      >
        <Ico n={p.result.icon} s={18} />
        {p.result.text}
      </p>
    </section>
  );
}

function KeycardSlide() {
  return (
    <div>
      <SituationBar icon="icon-logout" label="같은 상황" lw="lg:w-[93px]">투숙객은 외출, 카드키는 꽂아 둔 채</SituationBar>
      <div className="mt-2.5 grid grid-cols-1 gap-3 lg:grid-cols-[552fr_38fr_552fr] lg:gap-0">
        <KeycardPanel />
        <CompareArrow className="lg:mt-[151px] lg:self-start" />
        <KeycardPanel radar />
      </div>
    </div>
  );
}

/* ══ 08 단계적 절전 흐름도 ═══════════════════════ */

const PHASES: [icon: string, ix: number, label: string][] = [
  ['icon-user-16', 211.5, '재실'], ['icon-userx-16', 347.5, '외출 감지'], ['icon-leaf-16a', 548.5, '1단계 절전'], ['icon-leaf-16b', 778.5, '2단계 절전'], ['icon-home-16', 983, '귀가 · 복귀'],
];
const LEVELS: [y: number, title: string, sub: string][] = [[78.5, '설정 온도', '투숙객이 정한 온도'], [130.5, '기본 온도', '냉방 25°C · 난방 20°C'], [182.5, '송풍 · 정지', '냉난방 최소 운전']];
const TICKS: [x: number, label: string, solid: boolean][] = [[300, '외출', false], [470, '+1시간', true], [710, '+3시간', true], [930, '귀가', false]];

function StepChart() {
  return (
    <svg
      viewBox="0 0 1142 272"
      className="block h-auto w-full"
      role="img"
      aria-label="단계적 절전 그래프: 외출이 감지되면 1시간 뒤 1단계로 기본 온도, 3시간 뒤 2단계로 송풍·정지까지 낮추고, 귀가해 재실이 감지되면 즉시 설정 온도로 복귀"
    >
      <rect width={1142} height={272} rx={16} fill="#f6f9fa" />
      {PHASES.map(([icon, x, label]) => (
        <g key={label}>
          <Pic n={icon} x={x} y={16} w={16} />
          <Txt x={x + 20} cy={24} s={13.5} c={INK}>{label}</Txt>
        </g>
      ))}
      <rect x={170} y={40} width={130} height={20} rx={4} fill="#dceff2" />
      <Txt x={235} cy={50} s={10.5} c={TEAL} w={500} a="middle">재실 감지</Txt>
      <rect x={300} y={40} width={630} height={20} rx={4} fill="#e8ecee" />
      <Pic n="icon-radar-14" x={497.5} y={43} w={14} />
      <Txt x={515.5} cy={50} s={10.5} c="#4d5a60" w={500}>레이더 · 사람 없음 감지 중 {' '}(카드키는 꽂힌 채)</Txt>
      <rect x={930} y={40} width={192} height={20} rx={4} fill="#dceff2" />
      <Txt x={1026} cy={50} s={10.5} c={TEAL} w={500} a="middle">재실 감지 · 즉시 복귀</Txt>
      {LEVELS.map(([y, title, sub]) => (
        <g key={title}>
          <Txt x={157} y={y} s={12.5} c={INK} a="end">{title}</Txt>
          <Txt x={157} y={y + 16.5} s={10} c={BODY} w={400} a="end">{sub}</Txt>
          <rect x={170} y={y + 13.5} width={952} height={1} fill="#d5dee1" />
        </g>
      ))}
      {TICKS.map(([x]) => <line key={x} x1={x} y1={64} x2={x} y2={214} stroke="#b9c6cb" strokeDasharray="3 3" />)}
      <Pic n="step-line" x={0} y={0} w={1142} h={272} />
      <Tag x={442.5} y={108.5} w={57} h={21} s={10.5} fill="#fff" stroke="#bfe3e8" color={TEAL}>↓ 1단계</Tag>
      <Tag x={682.5} y={160.5} w={57} h={21} s={10.5} fill="#fff" stroke="#bfe3e8" color={TEAL}>↓ 2단계</Tag>
      <Tag x={895} y={134.5} w={70} h={19} s={10.5} fill={TEAL} color="#fff">↑ 즉시 복귀</Tag>
      <rect x={170} y={214} width={952} height={1.5} fill="#9aa7ad" />
      {TICKS.map(([x, label, solid]) => (
        <g key={label}>
          <circle cx={x} cy={215} r={solid ? 6.5 : 5.5} fill={solid ? TEAL : '#fff'} stroke={TEAL} strokeWidth={solid ? 1 : 3} />
          <Txt x={x} y={232} s={13} c={TEAL} a="middle">{label}</Txt>
        </g>
      ))}
      <Txt x={1103} y={234} s={10} c={MUTED} w={500}>시간</Txt>
    </svg>
  );
}

/** size = 제목 글자·줄 높이·위 여백, sub = 설명 위 여백·글자(장표 카드 안 y 37~38 · 63) */
const T15 = 'mt-2.5 text-[15px] leading-[18px] tracking-[-0.15px]';
const S15 = 'mt-2 text-[12.5px] leading-[15px]';
const STAGES: { k: string; title: string; sub: string; icon?: string; on?: boolean; warn?: boolean; size: string; subSize: string }[] = [
  { k: '평소', title: '투숙객 설정대로', sub: '온도 · 조명 그대로', size: 'mt-[11px] text-[13.5px] leading-4 tracking-[-0.135px]', subSize: 'mt-[9px] text-xs leading-[14px]' },
  { k: '외출 직후', title: '카드키 꽂고 외출', sub: 'but, 레이더로 공실 확인', icon: 'icon-radar-16', warn: true, size: 'mt-2.5 text-lg leading-[22px] tracking-[-0.18px]', subSize: 'mt-1 text-[12.5px] leading-[15px]' },
  { k: '+1시간 · 1단계', title: '냉방 25°C · 난방 20°C', sub: '조명 · TV 끄기', icon: 'icon-thermo', on: true, size: T15, subSize: S15 },
  { k: '+3시간 · 2단계', title: '송풍 · 정지', sub: '빈 객실 냉난방 최소화', icon: 'icon-wind', on: true, size: T15, subSize: S15 },
  { k: '귀가', title: '즉시 설정 온도 복귀', sub: '앱으로 미리 가동 가능', icon: 'icon-phone', size: T15, subSize: S15 },
];

function StagedSlide() {
  return (
    <div>
      <Wide minWidth={720}>
        <StepChart />
      </Wide>
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-[165px_120px_160px_230px_210px_182px]">
        <p className="col-span-full self-center lg:col-span-1 lg:mt-[40.5px] lg:self-start lg:pr-[9px] lg:text-right">
          <span className="block text-[12.5px] leading-[15px] font-bold" style={{ color: INK }}>자동 동작</span>
          <span className="mt-[2.5px] block text-[10px] leading-3" style={{ color: BODY }}>단계별 처리</span>
        </p>
        {STAGES.map((s) => (
          <section key={s.k} className={`relative min-h-[118px] rounded-xl border px-3 pt-3 pb-3 ${s.on ? 'border-[#bfe3e8] bg-[#e3f3f6]' : 'border-[#e3eaec] bg-white'}`}>
            <h4 className="pr-5 text-[11.5px] leading-[14px] font-bold" style={{ color: s.k === '외출 직후' ? MUTED : TEAL }}>{s.k}</h4>
            {s.icon ? <Ico n={s.icon} s={16} className="absolute top-2.5 right-[14px]" /> : null}
            <p className={`font-bold break-keep ${s.size}`} style={{ color: s.warn ? '#e34c48' : INK }}>{s.title}</p>
            <p className={`break-keep ${s.subSize}`} style={{ color: BODY }}>{s.sub}</p>
          </section>
        ))}
      </div>
      <p className="mt-[21.5px] flex items-center gap-2 text-sm leading-[17px] break-keep" style={{ color: BODY }}>
        <Ico n="icon-gear-16" s={16} />
        시간 · 온도 기준은 모두 호텔 운영 기준에 맞춰 변경 가능
      </p>
    </div>
  );
}

/* ══ 09 설정온도 1℃ ═══════════════════════════ */

const MARKS: [x: number, temp: string, color: string, label: string][] = [[105, '18°C', '#2f7fb5', '과냉방 설정 예'], [430, '23°C', INK, '자동 롤백 하한'], [562, '25°C', TEAL, '외출 시 기본']];

function TempSlide() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-[22px] lg:grid-cols-[412fr_708fr]">
        <section className="rounded-2xl px-6 pt-[31px] pb-[33px] text-white sm:px-[33px] lg:h-[314px]" style={{ background: TEAL }}>
          <h4 className="text-[17px] leading-5 font-bold text-white/88">냉방 설정온도</h4>
          <p className="mt-[10.5px] -ml-0.5 flex items-start gap-3 text-[64px] leading-[77px] font-bold tracking-[-1.28px]">
            1°C
            <Ico n="icon-up" s={52} className="mt-[10.5px]" />
          </p>
          <hr className="mt-[7.5px] border-white/25" />
          <h4 className="mt-[11px] text-[17px] leading-5 font-bold text-white/88">전력 사용량</h4>
          <p className="mt-2.5 -ml-0.5 flex items-center gap-3 text-[50px] leading-[60px] font-bold tracking-[-1px]">
            약 4.7%
            <Ico n="icon-down" s={40} />
          </p>
          <p className="mt-[11px] text-[15px] leading-[18px] text-white/80">출처: 서울신문, 2023</p>
        </section>
        <section className="rounded-2xl bg-[#f2f6f7] px-4 pt-[32.5px] pb-4 sm:px-[34px] lg:h-[314px]">
          <h4 className="flex flex-wrap items-center gap-1.5 text-[19px] leading-[23px] font-bold" style={{ color: INK }}>
            <Image src={src('siot')} alt="SIOT" width={67} height={17} />
            (시옷)이 지키는 온도 기준
          </h4>
          <div className="mt-[20.5px]">
            <Wide minWidth={480}>
              <svg viewBox="34 76 640 200" className="block h-auto w-full" role="img" aria-label="온도 눈금: 과냉방 설정 예 18°C, 자동 롤백 하한 23°C, 외출 시 기본 25°C — 외출 중에는 18°C에서 25°C로 +7°C 자동 상향">
                <defs>
                  <linearGradient id="hs-temp-bar">
                    <stop offset="0" stopColor="#8ec3e6" />
                    <stop offset="0.58" stopColor="#a6e3ea" />
                    <stop offset="0.85" stopColor="#19b3c6" />
                    <stop offset="1" stopColor="#0e7c86" />
                  </linearGradient>
                </defs>
                <rect x={34} y={126} width={560} height={21} rx={10.5} fill="url(#hs-temp-bar)" />
                {MARKS.map(([x, temp, color, label]) => (
                  <g key={temp}>
                    <Txt x={x} y={81.5} s={26} c={color} a="middle">{temp}</Txt>
                    <rect x={x - 2} y={115} width={4} height={43} rx={1} fill={DARK} />
                    <Txt x={x} y={178} s={15} c={BODY} w={400} a="middle">{label}</Txt>
                  </g>
                ))}
                <rect x={105} y={230} width={457} height={3} fill={TEAL} />
                <rect x={104} y={219} width={3} height={25} fill={TEAL} />
                <rect x={560} y={219} width={3} height={25} fill={TEAL} />
                <Txt x={333.5} y={247} s={18} c={TEAL} a="middle">외출 중 +7°C 자동 상향</Txt>
              </svg>
            </Wide>
          </div>
        </section>
      </div>
      <ul className="mt-[34px] grid gap-[23px] md:grid-cols-2">
        {[
          ['icon-bars', '원격검침', '객실별 가스·수도 사용량 분석'],
          ['icon-warn', '누수 감지', '계량기 이상 값으로 조기 알림'],
        ].map(([icon, b, t]) => (
          <li key={b} className="flex min-h-[75px] items-center gap-[14px] rounded-xl border border-[#e3eaec] bg-white px-[21px] pt-3 pb-[15px]">
            <span className="grid size-[38px] shrink-0 place-items-center">
              <Ico n={icon} s={20} />
            </span>
            <p className="text-[17px] leading-[22px] break-keep sm:text-lg" style={{ color: INK }}>
              <b>{b}</b> · {t}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ══ 10 상황별 자동 동작 ═════════════════════════ */

const ACTIONS: { icon: string; when: string; then: ReactNode; scenario?: number }[] = [
  { icon: 'icon-warn', when: '에어컨 가동 중 창문 개방', then: '송풍으로 전환, 장시간 열려 있으면 알림', scenario: 1 },
  {
    icon: 'icon-chart-20', when: '지나치게 낮은 설정 온도 (예: 18°C)', scenario: 2,
    then: <>18°C처럼 낮게 맞춰도 1시간 이상 지나면 <b style={{ color: TEAL }}>23°C</b>로 자동 롤백</>,
  },
  { icon: 'icon-key-20', when: '카드키 제거 · 체크아웃', then: '객실 전체 소등 · 대기전력 차단, 공실 모드로 전환' },
  { icon: 'icon-ccheck', when: '청소 완료', then: <><b>객실 전체 소등</b> · 대기전력 차단</> },
  { icon: 'icon-zap-20', when: '전력 피크 시간대', then: '관리자가 관제 화면에서 전 객실 설정 온도를 일괄 조정', scenario: 3 },
];

function ActionSlide() {
  return (
    <div>
      <p className="grid grid-cols-[66px_1fr] border-b-2 pb-1.5 text-base font-bold lg:grid-cols-[469fr_673fr] lg:pb-[13px] lg:leading-[19px]" style={{ color: TEAL, borderColor: TEAL }}>
        <span className="col-span-2 lg:col-span-1">상황</span>
        <span className="hidden pl-[14px] lg:block">자동 동작</span>
      </p>
      <ul>
        {ACTIONS.map((r) => (
          <li key={r.when} className="grid grid-cols-[44px_1fr] items-center gap-x-[22px] gap-y-1 border-b border-[#e6ecee] py-[15px] lg:grid-cols-[44px_425px_53px_620px] lg:gap-x-0">
            <span className="row-span-2 grid size-11 place-items-center lg:row-span-1">
              <Ico n={r.icon} s={20} />
            </span>
            <p className="text-lg font-bold tracking-[-0.2px] break-keep lg:pl-[22px] lg:text-xl" style={{ color: INK }}>{r.when}</p>
            <Ico n="arrow-row" s={28} h={14} className="hidden lg:block" />
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
              <p className="text-base break-keep lg:text-[19px]" style={{ color: BODY }}>
                <Ico n="arrow-row" s={20} h={10} className="mr-1.5 inline align-middle lg:hidden" />
                {r.then}
              </p>
              {r.scenario ? (
                <span className="rounded-full bg-[#e3f3f6] px-2.5 py-1 text-[11.5px] leading-[14px] font-bold whitespace-nowrap" style={{ color: TEAL }}>시나리오 {r.scenario} ›</span>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ══ 11 시나리오 1 · 창문 개방 ═══════════════════════ */

/** 창문 장면(552×280) — auto면 (시옷) 자동 동작, 아니면 자동화 없이 */
function WindowScene({ auto }: { auto?: boolean }) {
  return (
    <svg
      viewBox="0 0 552 280"
      className="block h-auto w-full"
      role="img"
      aria-label={
        auto
          ? '자동 동작 장면: 문열림센서가 창문 열림을 감지해 에어컨이 송풍으로 바뀌고, 관제 화면에 1207호 창문 장시간 열림 알림'
          : '자동화 없는 장면: 창문이 열린 채 냉방이 계속되어 찬 공기가 창밖으로 빠져나감'
      }
    >
      <defs>
        <linearGradient id={auto ? 'hs-win-b' : 'hs-win-a'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe3f5" />
          <stop offset="1" stopColor="#eaf6fb" />
        </linearGradient>
        {auto ? (
          <filter id="hs-alert-shadow" x="-20%" y="-30%" width="140%" height="180%">
            <feDropShadow dx={0} dy={6} stdDeviation={4} floodColor="#0d2633" floodOpacity={0.14} />
          </filter>
        ) : null}
      </defs>
      <rect width={552} height={280} fill={auto ? '#eaf5f7' : '#fbf2e2'} />
      <rect y={200} width={552} height={80} fill={auto ? '#d9ecef' : '#efe2c8'} />
      <rect y={200} width={552} height={1.5} fill={auto ? '#bfdce2' : '#dccbaa'} />
      <rect x={29} y={73} width={54} height={126} rx={2} fill="#fff" stroke={auto ? '#c3d3d8' : '#cdbfa4'} strokeWidth={2} />
      <circle cx={75.5} cy={135.5} r={3.5} fill={auto ? '#afc0c6' : '#b5a88f'} />
      <rect x={310} y={62} width={14} height={140} rx={3} fill={auto ? '#bfd9df' : '#e9c9a0'} />
      <rect x={331.5} y={63.5} width={187} height={131} fill={`url(#${auto ? 'hs-win-b' : 'hs-win-a'})`} stroke="#8fa3aa" strokeWidth={3} />
      <circle cx={483} cy={87} r={13} fill="#ffd27a" />
      <rect x={424} y={62} width={3} height={134} fill="#8fa3aa" />
      <Pic n="open-pane" x={426} y={58} w={80} h={140} />
      <rect x={416.5} y={118.5} width={8} height={17} rx={1.5} fill="#fff" stroke="#aebbc0" />
      <rect x={141} y={53} width={148} height={32} rx={7} fill="#fff" stroke="#4d5a60" strokeWidth={2} />
      <rect x={152} y={74} width={60} height={2} fill="#c9d3d6" />
      <Pic n={auto ? 'icon-wind-14' : 'icon-snow-14'} x={236} y={60} w={14} />
      <Txt x={254} y={59} s={13} c={auto ? TEAL : '#2f7fb5'}>{auto ? '송풍' : '냉방'}</Txt>
      {auto ? (
        <>
          <Pic n="gentle-air" x={180} y={92} w={60} h={24} />
          <Pic n="sensor-ring" x={408} y={113} w={25} h={28} />
          <Tag x={334} y={164} w={82} h={19} fill={TEAL} color="#fff">창문 열림 감지</Tag>
          <g filter="url(#hs-alert-shadow)">
            <rect x={110} y={128} width={196} height={48} rx={10} fill="#fff" />
          </g>
          <circle cx={132} cy={152} r={12} fill="#fff2e2" />
          <Pic n="icon-bell" x={125} y={145} w={14} />
          <Txt x={152} y={137} s={11} c="#191f28">1207호 창문 장시간 열림</Txt>
          <Txt x={152} y={155} s={10} c="#6b7684" w={400}>냉방 → 송풍 자동 전환</Txt>
        </>
      ) : (
        <>
          <Pic n="cold-air-out" x={0} y={0} w={552} h={280} />
          <Tag x={430} y={170} w={72} h={19} fill="#f6e4da" color="#b8441a">찬 공기 유출</Tag>
          <Tag x={150} y={98} w={61} h={21} fill="#fff" stroke="#e7d3ae" color="#9a6a12">냉방 계속</Tag>
        </>
      )}
    </svg>
  );
}

function WindowPanel({ auto }: { auto?: boolean }) {
  return (
    <section className={`relative overflow-hidden rounded-2xl ${auto ? 'bg-[#eaf5f7]' : 'bg-[#fbf2e2]'}`}>
      <div className="p-[14px] pb-0 lg:absolute lg:top-3 lg:left-[14px] lg:p-0">
        <h4
          className={`inline-flex items-center gap-[5px] rounded-full px-3 py-[5px] text-sm leading-[17px] font-bold ${auto ? 'text-white' : 'bg-[#f8edd6]'}`}
          style={auto ? { background: TEAL } : { color: '#9a6a12' }}
        >
          {auto ? <Image src={src('siot-white')} alt="SIOT" width={47} height={12} /> : null}
          {auto ? '(시옷) 자동 동작' : '자동화 없이'}
        </h4>
      </div>
      <div className="px-[14px] pt-2.5 pb-3 lg:p-0">
        <Wide minWidth={500}>
          <WindowScene auto={auto} />
        </Wide>
      </div>
      <p
        className={`m-[14px] mt-0 flex min-h-10 items-center gap-2.5 rounded-[10px] px-[14px] py-2 text-[14.5px] leading-[17px] font-bold break-keep lg:absolute lg:inset-x-[14px] lg:bottom-[14px] lg:m-0 ${auto ? 'text-white' : 'bg-[#f6e4da]'}`}
        style={auto ? { background: TEAL } : { color: '#b8441a' }}
      >
        <Ico n={auto ? 'icon-leaf-white' : 'icon-x'} s={18} />
        {auto ? '냉방 → 송풍 전환, 오래 열려 있으면 알림' : '창문 열린 채 냉방 계속, 찬 공기가 밖으로'}
      </p>
    </section>
  );
}

const WINDOW_STEPS = [
  { icon: 'icon-radar-15', k: '1 감지', title: '문열림센서', sub: '창문 열림 감지' },
  { icon: 'icon-cpu', k: '2 판단', title: '냉방 중 창문 개방', sub: '냉기 손실 상황' },
  { icon: 'icon-power-15', k: '3 동작', title: '냉방 → 송풍 전환', sub: '에어컨 자동 제어' },
  { icon: 'icon-bell-white', k: '4 알림', title: '장시간 열림 알림', sub: '관제 화면 실시간 알림', on: true },
];

function WindowSlide() {
  return (
    <div>
      <SituationBar icon="icon-win" label="상황" lw="lg:w-[59px]">냉방 중인 객실에서 투숙객이 창문을 엶</SituationBar>
      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[552fr_38fr_552fr] lg:gap-0">
        <WindowPanel />
        <CompareArrow className="self-center" />
        <WindowPanel auto />
      </div>
      <ol className="mt-4 grid items-center gap-1.5 lg:grid-cols-[260fr_34fr_260fr_34fr_260fr_34fr_260fr] lg:gap-0">
        {WINDOW_STEPS.map((s, i) => (
          <Fragment key={s.k}>
            {i > 0 ? (
              <li aria-hidden="true" className="lg:mb-1.5">
                <StepArrow n="arrow-teal" />
              </li>
            ) : null}
            <li className={`min-h-[66px] rounded-xl pb-2.5 ${s.on ? 'px-[14px] pt-3' : 'border border-[#e3eaec] bg-white pt-2.5 pr-[14px] pl-3'}`} style={s.on ? { background: TEAL } : undefined}>
              <p className="flex items-center justify-between gap-2 text-[11.5px] leading-[14px]">
                <span className={`flex items-center gap-1.5 font-bold ${s.on ? 'text-white/90' : ''}`} style={s.on ? undefined : { color: TEAL }}>
                  <Ico n={s.icon} s={15} />
                  {s.k}
                </span>
                <span className={s.on ? 'text-white/85' : ''} style={s.on ? undefined : { color: BODY }}>{s.sub}</span>
              </p>
              <p className={`mt-1 text-[15px] leading-[18px] font-bold tracking-[-0.15px] ${s.on ? 'text-white' : ''}`} style={s.on ? undefined : { color: INK }}>{s.title}</p>
            </li>
          </Fragment>
        ))}
      </ol>
    </div>
  );
}

/** hotel-smart-room 장표 02~11장을 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '730:33523': SenseSlide,
  '730:33524': ScreensSlide,
  '730:33525': PlanSlide,
  '730:33526': SystemSlide,
  '730:33527': RadarSlide,
  '730:33528': KeycardSlide,
  '730:33529': StagedSlide,
  '730:33535': TempSlide,
  '730:33530': ActionSlide,
  '730:33531': WindowSlide,
};
