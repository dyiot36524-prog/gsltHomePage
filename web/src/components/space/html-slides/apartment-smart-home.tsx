import Image from 'next/image';
import type { ComponentType, ReactNode } from 'react';
import { INK, TEAL, Txt, Wide, slideAssets } from './kit';

/**
 * 공동주택 스마트홈 제안서 장표(Figma PART 04-06) 5장을 그림 대신 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 그림 조각은 img/solutions/slides/apartment-smart-home/ui/ — 앱 화면의 단지 이름 · 다른 회사 이름(LifeSmart · 망고띵)은 기존 캡쳐처럼 가상 문구로 바꿔 두었다.
 */

const { src, Pic } = slideAssets('apartment-smart-home/ui');

const GRAY = '#5a666b';
const LINE = '#d5e3e5';
const C = { teal: '#008c99', amber: '#c97a12', indigo: '#4f5bd5', red: '#d9534f' };

function Banner({ children, className = 'mt-3 rounded-lg' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`flex min-h-16 flex-wrap items-center gap-x-1 px-7 py-4 text-base font-bold break-keep text-white ${className}`} style={{ background: TEAL }}>
      {children}
    </p>
  );
}

/* ══ 02 연결 지도 ══════════════════════════════ */

const HUB = [
  { title: '단지 커뮤니티', color: C.teal, items: ['피트니스·독서실 예약', '공지·게시판', '게스트룸 대기'], pos: 'lg:left-[8.84%] lg:top-[5%]' },
  { title: '관리사무소', color: C.amber, items: ['관리비 조회·자동납부', '민원 접수', '방송·공지 발송'], pos: 'lg:left-[71.02%] lg:top-[5%]' },
  { title: '세대 (우리 집)', color: C.indigo, items: ['조명·난방 원격 제어', '대기전력 콘센트', '외출 모드 일괄 OFF'], pos: 'lg:left-[8.84%] lg:top-[60%]' },
  { title: '단지 출입', color: C.red, items: ['공동현관 앱 출입', '커뮤니티 시설 게이트', '방문객 출입 이력'], pos: 'lg:left-[71.02%] lg:top-[60%]' },
];

const TAGS = [
  { x: 483, y: 339, bg: '#e3f2f3', c: C.teal, t: '커뮤니티' },
  { x: 729, y: 339, bg: '#faeedd', c: C.amber, t: '관리비' },
  { x: 483, y: 399, bg: '#e7e8fa', c: C.indigo, t: '우리 집' },
  { x: 729, y: 399, bg: '#fbe5e4', c: C.red, t: '출입' },
];

/** 휴대폰 속 입주민 앱 — 화면 그림(가림 처리) 위에 상태 표시줄과 iPhone 틀 */
function HubPhone() {
  const x = 576.49;
  const y = 242.54;
  return (
    <g>
      <rect x={571.95} y={238} width={136.102} height={284} rx={20.869} fill="#0e1519" filter="url(#ash-phone-shadow)" />
      <image href={src('app-screen.webp')} x={x} y={y} width={127.029} height={274.927} clipPath="url(#ash-phone-screen)" preserveAspectRatio="none" />
      <Txt x={x + 11.86} y={y + 4.23} s={8.045} c={INK}>9:41</Txt>
      <g fill={INK}>
        {[[82.15, 10.16, 2.541], [85.02, 8.64, 4.065], [87.9, 7.11, 5.589], [90.79, 5.59, 7.114]].map(([dx, dy, h]) => (
          <rect key={dx} x={x + dx} y={y + dy} width={1.863} height={h} rx={0.508} />
        ))}
        <circle cx={x + 99.08} cy={y + 13.04} r={0.762} />
        <rect x={x + 108.4} y={y + 8.05} width={10.162} height={4.234} rx={0.847} />
      </g>
      <g fill="none" stroke={INK} strokeWidth={1.101} strokeLinecap="round">
        <path d={`M${x + 94.85} ${y + 9.74}c2.823 -2.823 5.646 -2.823 8.469 0`} />
        <path d={`M${x + 96.88} ${y + 11.51}c1.468 -1.468 2.936 -1.468 4.404 0`} />
      </g>
      <rect x={x + 107.12} y={y + 6.77} width={14.396} height={6.775} rx={1.69} fill="none" stroke="#0e151973" strokeWidth={0.847} />
      <rect x={x + 122.79} y={y + 8.47} width={1.355} height={3.387} rx={0.677} fill="#0e151973" />
      <rect x={x + 44.88} y={y + 268.58} width={37.262} height={2.964} rx={1.694} fill="#0e151959" />
      <Pic n="iphone-frame" x={570.82} y={238} w={138.371} h={284} />
    </g>
  );
}

function Hub() {
  return (
    <svg
      viewBox="400 180 480 400"
      overflow="visible"
      className="-mx-[10%] block h-auto w-[120%] max-w-none lg:mx-0 lg:h-full lg:w-full"
      role="img"
      aria-label="입주민 앱 그림: 휴대폰 속 앱 하나에 커뮤니티 · 관리비 · 우리 집 · 출입이 모두 연결됨"
    >
      <defs>
        <filter id="ash-phone-shadow" x="-40%" y="-20%" width="180%" height="150%">
          <feDropShadow dx={0} dy={10} stdDeviation={12} floodColor="#0e1519" floodOpacity={0.25} />
        </filter>
        <clipPath id="ash-phone-screen">
          <rect x={576.49} y={242.54} width={127.029} height={274.927} rx={15.879} />
        </clipPath>
      </defs>
      <circle cx={640} cy={380} r={199.25} fill="none" stroke={LINE} strokeWidth={1.5} />
      <circle cx={640} cy={380} r={129.5} fill="none" stroke={LINE} />
      <g className="hidden lg:inline" fill="none" strokeWidth={1.5} strokeLinecap="round" strokeDasharray="4 4">
        <path d="M400 265L483 350" stroke={C.teal} />
        <path d="M880 265L797 350" stroke={C.amber} />
        <path d="M400 485L483 410" stroke={C.indigo} />
        <path d="M880 485L797 410" stroke={C.red} />
      </g>
      {TAGS.map((t) => (
        <g key={t.t}>
          <rect x={t.x} y={t.y} width={68} height={22} rx={11} fill={t.bg} />
          <circle cx={t.x + 12} cy={t.y + 11} r={3.5} fill={t.c} />
          <Txt x={t.x + 20} y={t.y + 3} s={11} c={INK}>{t.t}</Txt>
        </g>
      ))}
      <HubPhone />
      <Txt x={640} y={532} s={11} c={GRAY} w={500} a="middle">입주민 앱</Txt>
    </svg>
  );
}

function HubSlide() {
  return (
    <div>
      <div className="relative lg:aspect-[1142/400]">
        <div className="mx-auto max-w-[400px] overflow-hidden lg:absolute lg:inset-y-0 lg:left-[28.98%] lg:w-[42.03%] lg:max-w-none lg:overflow-visible">
          <Hub />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:mt-0 lg:block">
          {HUB.map((h) => (
            <section key={h.title} className={`relative rounded-[14px] border bg-white pt-[19px] pr-3 pb-3.5 pl-[17px] lg:absolute lg:h-[130px] lg:w-[20.14%] ${h.pos}`} style={{ borderColor: LINE }}>
              <span aria-hidden="true" className="absolute -inset-x-px -top-px h-1.5 rounded-[3px]" style={{ background: h.color }} />
              <h4 className="text-[15px] font-bold" style={{ color: INK }}>{h.title}</h4>
              <ul className="mt-2 space-y-[7px] pl-0.5">
                {h.items.map((t) => (
                  <li key={t} className="flex items-center gap-[7px] text-xs leading-[17px]" style={{ color: GRAY }}>
                    <span aria-hidden="true" className="size-[7px] shrink-0 rounded-full" style={{ background: h.color }} />
                    {t}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <Banner className="mt-6 rounded-2xl lg:mt-[22px]">대단지 커뮤니티 운영 경험을 세대 IoT까지 확장한 입주민 통합 서비스</Banner>
    </div>
  );
}

/* ══ 03 도입 효과(접점 통합) ════════════════════════ */

const SPOKES = [
  { t: '관리사무소 전화', x: 98, y: 284, w: 104 },
  { t: '게시판 공지', x: 429, y: 274, w: 82 },
  { t: '안내 방송', x: 104.5, y: 454, w: 71 },
  { t: '종이 고지서', x: 439, y: 464, w: 82 },
  { t: '현장 방문 예약', x: 262, y: 524, w: 96 },
];

/** 휴대폰 폭에서 글이 9px 아래로 줄지 않게 SVG 글자만 조금 키운다(상자 크기는 장표 그대로) */
function Label({ x, y, c, w = 500, size, children }: { x: number; y: number; c: string; w?: number; size: string; children: ReactNode }) {
  return (
    <text x={x} y={y} dominantBaseline="central" textAnchor="middle" fill={c} fontWeight={w} className={size}>
      {children}
    </text>
  );
}

function Before() {
  return (
    <svg viewBox="94 262 431 300" className="block h-auto w-full" role="img" aria-label="도입 전 그림: 입주민 한 사람이 관리사무소 전화 · 게시판 공지 · 안내 방송 · 종이 고지서 · 현장 방문 예약 다섯 창구를 따로 찾아감">
      <circle cx={339} cy={400} r={16} fill={GRAY} />
      <rect x={315} y={418} width={48} height={22} rx={11} fill={GRAY} />
      <Label x={339} y={458} c={GRAY} w={700} size="text-[12px] lg:text-[11px]">입주민</Label>
      <g stroke="#9aa6ab" strokeWidth={1.2} strokeLinecap="round" strokeDasharray="4 4">
        {SPOKES.map((p) => <path key={p.t} d={`M339 410L${p.x + p.w / 2} ${p.y + 16}`} />)}
      </g>
      {SPOKES.map((p) => (
        <g key={p.t}>
          <rect x={p.x + 0.5} y={p.y + 0.5} width={p.w - 1} height={31} rx={15.5} fill="#fff" stroke={LINE} />
          <Label x={p.x + p.w / 2} y={p.y + 16} c={GRAY} size="text-[13px] lg:text-[12px]">{p.t}</Label>
        </g>
      ))}
      <circle cx={339} cy={410} r={34} fill={GRAY} fillOpacity={0.15} />
    </svg>
  );
}

const APP_ROWS = [
  { t: '커뮤니티 예약', c: C.teal },
  { t: '관리비', c: C.amber },
  { t: '공지 · 알림', c: C.indigo },
  { t: '세대 제어', c: C.teal },
  { t: '출입', c: C.red },
];

function After() {
  return (
    <svg viewBox="768 272 354 236" className="block h-auto w-full" role="img" aria-label="도입 후 그림: 전화 · 게시판 · 방송 · 고지서 대신 앱 하나에 커뮤니티 예약 · 관리비 · 공지 · 알림 · 세대 제어 · 출입이 모임">
      <rect x={888.28} y={280} width={105.431} height={220} rx={16.166} fill="#fff" />
      {APP_ROWS.map((r, i) => {
        const y = 314.5 + i * 33.3875;
        return (
          <g key={r.t}>
            <rect x={898.82} y={y} width={84.345} height={26.358} rx={7.029} fill={r.c} fillOpacity={0.13} />
            <Label x={940.99} y={y + 13.18} c={INK} w={700} size="text-[10px] lg:text-[9.225px]">{r.t}</Label>
          </g>
        );
      })}
      <Pic n="iphone-frame" x={887.4} y={280} w={107.188} h={220} />
      <g fill="none" stroke={C.teal} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round">
        {[348, 448].map((y) => (
          <g key={y}>
            <path d={`M825 ${y}H875M867.8 ${y - 3.48}L875 ${y}L867.8 ${y + 3.48}`} />
            <path d={`M1057 ${y}H1007M1014.2 ${y - 3.48}L1007 ${y}L1014.2 ${y + 3.48}`} />
          </g>
        ))}
      </g>
      <Txt x={821} y={340} s={11} c={C.teal} w={500} a="end">전화 대신</Txt>
      <Txt x={821} y={440} s={11} c={C.teal} w={500} a="end">방송 대신</Txt>
      <Txt x={1061} y={340} s={11} c={C.teal} w={500}>게시판 대신</Txt>
      <Txt x={1061} y={440} s={11} c={C.teal} w={500}>고지서 대신</Txt>
    </svg>
  );
}

function Panel({ after }: { after?: boolean }) {
  return (
    <section
      className={`relative rounded-2xl p-4 sm:p-5 lg:aspect-[540/420] lg:p-0 ${after ? 'border-[1.5px] border-[#008c99] bg-[#cdebee]' : 'border border-[#d5e3e5] bg-[#f4f8f9]'}`}
    >
      <div className={`lg:absolute ${after ? 'lg:top-[16.5px] lg:left-[18.5px]' : 'lg:top-[17px] lg:left-[19px]'}`}>
        <span className="flex h-[22px] w-fit items-center rounded-full px-2.5 text-[10px] font-bold text-white" style={{ background: after ? '#008c99' : '#9aa6ab' }}>
          {after ? '도입 후' : '도입 전'}
        </span>
        <h4 className="mt-3 text-[15px] font-bold" style={{ color: INK }}>{after ? '앱 하나로 모이는 단지 생활' : '입주민이 찾아가야 하는 창구 5곳'}</h4>
      </div>
      <div
        className={`-mx-4 mt-4 sm:-mx-5 lg:absolute lg:mx-0 lg:mt-0 ${after ? 'lg:top-[100.5px] lg:left-[95.5px] lg:w-[354px]' : 'lg:top-[91px] lg:left-[24px] lg:w-[431px]'}`}
      >
        {after ? <After /> : <Before />}
      </div>
    </section>
  );
}

function ChannelSlide() {
  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-x-[5.43%]">
        <Panel />
        <Panel after />
      </div>
      <Banner className="mt-3 rounded-2xl">대단지 커뮤니티 솔루션과 입주민 앱 운영 경험 기반</Banner>
    </div>
  );
}

/* ══ 04 패키지 3종 ══════════════════════════════ */

const PKGS = [
  { name: 'Entry', badge: '기본', c: C.teal, img: 'pkg-entry.webp', level: 1, desc: '스마트 월패드 중심의 조명·환기 시스템 원격 제어와 자동화' },
  { name: 'Advanced', badge: '확장', c: C.indigo, img: 'pkg-adv.webp', level: 2, desc: 'Entry 전체 + 조명 밝기·색온도, 커튼·블라인드의 조도·태양 주기 연동 자동 제어' },
  { name: 'Premier', badge: '전체', c: C.amber, img: 'pkg-prem.webp', level: 3, desc: '스마트홈의 모든 기능을 담은 최상위 구성: 세대 전체를 하나의 자동화로.' },
];

function PackageSlide() {
  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-3">
        {PKGS.map((p) => (
          <li
            key={p.name}
            className={`flex flex-col rounded-2xl bg-white p-2.5 lg:h-[440px] lg:p-[9px] ${p.level === 3 ? 'border-[1.5px] border-[#c97a12]' : 'border border-[#d5e3e5]'}`}
          >
            <div className="relative aspect-[350/236]">
              <Image src={src(p.img)} alt={`${p.name} 패키지 예시: 115㎡(33평) 세대 평면에 기기 위치를 번호로 표시`} fill unoptimized className="rounded-xl object-contain" />
            </div>
            <div className="flex flex-1 flex-col px-2.5 pb-2.5">
              <span className="mt-3.5 inline-flex h-[22px] w-fit items-center rounded-full px-2.5 text-[10px] font-bold text-white" style={{ background: p.c }}>{p.badge}</span>
              <h4 className="mt-2 text-xl font-bold" style={{ color: INK }}>{p.name} 패키지</h4>
              <p className="mt-2 text-[12.5px] break-keep lg:break-normal" style={{ color: GRAY }}>{p.desc}</p>
              <span aria-hidden="true" className="mt-auto flex gap-1 pt-6">
                {[1, 2, 3].map((n) => <span key={n} className="size-2.5 rounded-[3px]" style={{ background: n <= p.level ? p.c : LINE }} />)}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <Banner>
        <span>Entry에서 시작해 Advanced · Premier로: 같은</span>
        <span className="inline-flex items-center">
          <Image src={src('siot-white')} alt="SIOT" width={52} height={13} className="h-[13px] w-auto" />
          (시옷) 플랫폼 위에서 단계적 확장
        </span>
      </Banner>
    </div>
  );
}

/* ══ 05 33평형 구축 예시 ══════════════════════════ */

const KINDS = [
  { t: '스마트 조명', d: 'HCL LED 조명 · 스마트 스위치 · 디밍', c: C.amber },
  { t: '커튼 · 블라인드', d: '조도·태양 주기 연동 자동 개폐', c: C.indigo },
  { t: '냉난방 · 환기', d: 'HVAC · 환기 시스템 원격·자동 제어', c: C.teal },
  { t: '안전 · 보안', d: '누수 감지 · 동작 감지 · 문열림 센서', c: C.red },
  { t: '엔터테인먼트', d: '스피커 · TV · 월패드 장면 제어', c: C.teal },
];

function PlanSlide() {
  return (
    <div>
      <div className="grid items-start gap-5 lg:grid-cols-[720fr_401fr] lg:gap-x-[21px]">
        <Wide minWidth={560}>
          <div className="relative aspect-[720/420]">
            <Image
              src={src('home-plan.webp')}
              alt="33평형 세대 평면도 예시: 안마당 · 주방 · 세탁실 · 대피공간 · 욕실 2 · 침실 3 · 거실에 조명 · 스위치 · 센서 · 스피커 · 월패드 위치 표시"
              fill
              unoptimized
              className="object-contain"
            />
          </div>
        </Wide>
        <ul className="space-y-2.5">
          {KINDS.map((k) => (
            <li key={k.t} className="flex min-h-[74px] items-center gap-3.5 rounded-xl border bg-white px-4 py-3 lg:px-[15px]" style={{ borderColor: LINE }}>
              <span aria-hidden="true" className="size-[26px] shrink-0 rounded-full" style={{ background: k.c }} />
              <span className="lg:self-start lg:pt-px">
                <span className="block text-sm font-bold" style={{ color: INK }}>{k.t}</span>
                <span className="mt-1 block text-[11.5px] lg:mt-[5.5px]" style={{ color: GRAY }}>{k.d}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <Banner>방마다 필요한 기기만: 조명 · 커튼 · 냉난방 · 보안 · 누수 감지까지 공간별 설계</Banner>
    </div>
  );
}

/* ══ 06 공간별 기능 ══════════════════════════════ */

function RoomSlide() {
  return (
    <div>
      <div className="grid items-center gap-5 lg:grid-cols-[720fr_402fr]">
        <Wide minWidth={720}>
          <div className="relative aspect-[2416/869] lg:aspect-[720/460]">
            <Image
              src={src('home-cut.webp')}
              alt="세대 단면 그림 예시: 스마트 현관(클라우드 SIP 도어벨 · 귀가모드/외출모드 · 스마트 도어락), 스마트 욕실(누수 감지 · 사생활 보호 유리 자동화 · 사용 여부 감지), 스마트 침실(커튼 자동화 · HCL 스마트 조명 · 스마트 온도 조절), 스마트 발코니(침입 경보 · 야외 감시 카메라 · 엑세스 제어), 스마트 주방(가스 감지 및 자동 잠금 장치 · 누수 감지 · 연기 감지 · 스마트 기기 제어), 스마트 거실(All-in-one 스마트 컨트롤러 · 맞춤형 장면 모드 설정 · 스마트 공기질 감지 및 공기 청정 · 전열교환기, 에어컨 연동)"
              fill
              unoptimized
              className="object-contain"
            />
          </div>
        </Wide>
        <div className="relative mx-auto aspect-[598/1158] w-full max-w-[220px] lg:aspect-[402/460] lg:max-w-none">
          <Image src={src('home-photos.webp')} alt="적용 사진 예시: 벽걸이 TV가 있는 거실, 전동 커튼, 조명을 낮춘 침실" fill unoptimized className="object-contain" />
        </div>
      </div>
      <Banner>현관 · 거실 · 침실 · 욕실 · 발코니: 공간마다 필요한 자동화를 한 세대에</Banner>
    </div>
  );
}

/** apartment-smart-home 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '202:61': HubSlide,
  '202:62': ChannelSlide,
  '202:63': PackageSlide,
  '202:64': PlanSlide,
  '202:65': RoomSlide,
};
