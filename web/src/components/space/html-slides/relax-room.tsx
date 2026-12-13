import Image from 'next/image';
import type { ComponentType, ReactNode } from 'react';
import { BODY, INK, MUTED, TEAL, Txt, Wide, slideAssets } from './kit';

/**
 * 릴렉스룸 재실관제 제안서 장표(Figma PART 04-19) 9장을 그림 대신 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 좌표·색·글자 크기는 장표(1280×720) 값 그대로 — 카드·목록은 화면 폭에 맞춰 흐르고, 구성도 윗부분만 SVG(viewBox = 장표 좌표)로 줄어든다.
 * 그림 조각은 img/solutions/slides/relax-room/ui/ — 게이트웨이·콘센트 사진의 다른 회사 로고는 지워 두었다.
 */

const { src, Pic } = slideAssets('relax-room/ui');
const MINT = '#008c99';
const CARD = 'bg-[#f5f8f9]';

/* ══ 공통 ══════════════════════════════════════ */

const SIOT_PATHS = [
  'M34.2061 4.72317C34.2061 4.59143 34.3129 4.48463 34.4446 4.48463H37.5456C38.336 4.48463 38.9768 5.12543 38.9768 5.9159V10.0666C38.9768 10.1983 38.87 10.3051 38.7383 10.3051H34.4446C34.3129 10.3051 34.2061 10.1983 34.2061 10.0666V4.72317Z',
  'M32.0585 4.19871C31.9268 4.19871 31.82 4.09191 31.82 3.96016V0.620527C31.82 0.488782 31.9268 0.381981 32.0585 0.381981L41.1229 0.381981C41.2547 0.381981 41.3615 0.488782 41.3615 0.620527V3.96016C41.3615 4.09191 41.2547 4.19871 41.1229 4.19871L32.0585 4.19871Z',
  'M14.5135 0.715201C14.5135 0.583456 14.6203 0.476655 14.752 0.476655H17.853C18.6435 0.476655 19.2842 1.11746 19.2842 1.90793V9.77993C19.2842 9.91167 19.1774 10.0185 19.0457 10.0185H14.752C14.6203 10.0185 14.5135 9.91167 14.5135 9.77993V0.715201Z',
  'M30.7717 5.248C30.7717 8.14639 28.4221 10.496 25.5238 10.496C22.6256 10.496 20.276 8.14639 20.276 5.248C20.276 2.34961 22.6256 0 25.5238 0C28.4221 0 30.7717 2.34961 30.7717 5.248Z',
  'M0.169109 7.12316C0.0757126 7.03024 0.0753203 6.8792 0.168232 6.7858L6.56107 0.359445C6.65398 0.266046 6.80501 0.265653 6.89841 0.358569L9.09682 2.54567C9.6572 3.10316 9.65955 4.00939 9.10208 4.56979L3.55041 10.1506C3.45749 10.244 3.30646 10.2444 3.21307 10.1514L0.169109 7.12316Z',
];
const SIOT_DOT = 'M9.98744 10.1574C10.0808 10.2503 10.2319 10.2499 10.3248 10.1565L13.353 7.11248C13.4459 7.01908 13.4455 6.86804 13.3521 6.77512L10.4772 3.91507C10.3838 3.82215 10.2328 3.82255 10.1399 3.91595L7.11171 6.96001C7.0188 7.05341 7.01919 7.20445 7.11259 7.29736L9.98744 10.1574Z';

/** Siot 워드마크(Figma 마스터 그대로) — 어두운 부분은 주변 글자 색(c), 주황 점은 그대로. x·y를 주면 SVG 안에 놓인다 */
function Siot({ h, c = 'currentColor', x, y, className = 'inline-block shrink-0 align-[-0.08em]' }: { h: number; c?: string; x?: number; y?: number; className?: string }) {
  return (
    <svg x={x} y={y} width={(h * 41.3615) / 10.496} height={h} viewBox="0 0 41.3615 10.496" role="img" aria-label="SIOT" className={className}>
      {SIOT_PATHS.map((d) => <path key={d} d={d} fill={c} />)}
      <path d={SIOT_DOT} fill="#F5A21C" />
    </svg>
  );
}

/** 장표 밑 청록 띠 */
function Banner({ children, className = 'mt-[22px]' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`flex min-h-[64px] items-center rounded-[8px] px-5 py-4 text-[16px] font-bold break-keep text-white sm:px-7 ${className}`} style={{ background: TEAL }}>
      <span>{children}</span>
    </p>
  );
}

function Example({ className = '' }: { className?: string }) {
  return <p className={`mt-1 text-xs ${className}`} style={{ color: MUTED }}>※ 예시 화면</p>;
}

/** ①②③ — 글꼴에 따라 작게 나와 원을 그려 쓴다 */
function Circled({ n }: { n: number }) {
  return (
    <span className="inline-grid size-[1.1em] shrink-0 place-items-center rounded-full border-[1.5px] border-current">
      <span className="text-[0.68em] leading-none">{n}</span>
    </span>
  );
}

/** 흰 바탕 테두리 칩 */
function Pill({ children, c = TEAL, className = 'px-2.5 text-[11.5px]' }: { children: ReactNode; c?: string; className?: string }) {
  return (
    <span className={`inline-flex max-w-full items-center rounded-full border bg-white py-1 font-bold break-keep ${className}`} style={{ color: c, borderColor: c }}>
      {children}
    </span>
  );
}

/** '·  …' 목록 */
function Dots({ items, className }: { items: readonly string[]; className: string }) {
  return (
    <ul className={className} style={{ color: BODY }}>
      {items.map((t) => (
        <li key={t} className="flex gap-[0.6em] break-keep">
          <span aria-hidden="true">·</span>
          {t}
        </li>
      ))}
    </ul>
  );
}

/** 주황 번호 + 제목 + 한 줄 설명 목록(관리자 대시보드·현황판 기능) */
function Features({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <ol className="flex flex-col gap-2.5">
      {items.map(([t, d], i) => (
        <li key={t} className={`flex items-center gap-3.5 rounded-[12px] ${CARD} px-[18px] py-3.5 lg:flex-1`}>
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#c97a12] text-xs font-bold text-white">{i + 1}</span>
          <div className="min-w-0">
            <h4 className="text-[15px] font-bold" style={{ color: INK }}>{t}</h4>
            <p className="mt-[3px] text-xs break-keep" style={{ color: BODY }}>{d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ══ 02 현장 과제 ══════════════════════════════ */

const ISSUES = [
  ['01', '빈자리 확인', '문을 열어 봐야 아는 빈자리', ['자리별 이용 중 · 빈자리', '앱 · 현황판 표시'], '재실 감지 센서'],
  ['02', '장시간 독점', '안마의자 · 베드 장시간 점유', ['이용 시간 종료 알림', '안마의자 전원 자동 OFF'], '스마트 플러그'],
  ['03', '빈 방 에너지', '아무도 없는데 조명 · 냉난방', ['재실 없으면', '조명 · 공조 자동 OFF'], '조명 · 공조'],
  ['04', '예약 노쇼', '예약만 하고 비워 둔 자리', ['시작 후 미입실 시', '예약 자동 반납'], '예약 연동'],
  ['05', '운영 근거 부족', '이용 기록 없이 감으로 운영', ['시간대별 이용률', '자리별 이용 리포트'], '관리자 웹'],
] as const;

function IssueSlide() {
  return (
    <div>
      <ol className="grid gap-[14px] sm:grid-cols-2 lg:grid-cols-5">
        {ISSUES.map(([n, title, desc, fix, chip]) => (
          <li key={n} className={`flex flex-col gap-3 rounded-[12px] ${CARD} p-5 lg:min-h-[400px] lg:px-4`}>
            <span className="text-[28px] font-bold" style={{ color: MINT }}>{n}</span>
            <h4 className="text-[17px] font-bold" style={{ color: INK }}>{title}</h4>
            <p className="text-[13px] leading-[1.55] break-keep" style={{ color: BODY }}>{desc}</p>
            <div className="mt-3 flex flex-col items-start gap-3 border-t border-[#dde5e8] pt-3 lg:mt-auto">
              <p className="text-xs font-bold" style={{ color: MUTED }}>해결</p>
              <p className="text-[14.5px] leading-[1.5] font-bold break-keep" style={{ color: TEAL }}>
                {fix[0]}
                <br />
                {fix[1]}
              </p>
              <Pill>{chip}</Pill>
            </div>
          </li>
        ))}
      </ol>
      <Banner>자리별 재실 데이터 하나로 빈자리 · 시간 · 에너지 · 예약을 한 번에</Banner>
    </div>
  );
}

/* ══ 03 시스템 구성도 ═══════════════════════════ */

type Item = [name: string, file: string, box: [number, number, number, number]];
const GROUPS: { title: string; items: Item[] }[] = [
  { title: '재실 감지', items: [['재실 감지 센서', 'dev-occupancy', [4, 4, 76, 72]], ['동작 감지 센서', 'dev-motion', [4, 4, 76, 72]], ['문열림 센서', 'dev-door', [19, 4, 47, 72]]] },
  { title: '안마의자 전원', items: [['스마트 플러그', 'dev-plug', [6, 6, 72, 69]], ['스마트 콘센트', 'dev-outlet', [4, 4, 76, 72]]] },
  { title: '조명 · 공조', items: [['조명 스위치', 'dev-switch', [4, 4, 76, 72]], ['EHP 제어기', 'dev-ehp', [21, 4, 43, 72]]] },
  { title: '환경 · 수면', items: [['공기질 측정기', 'dev-air', [6, 6, 72, 69]], ['커튼 모터', 'dev-curtain', [6, 10, 72, 60]]] },
];

/** 플랫폼·앱·현황판·게이트웨이·대시보드 — 장표 좌표 x 130–1110, y −58–327 */
function SystemTop() {
  return (
    <svg
      viewBox="130 -58 980 385"
      className="block h-auto w-full sm:ml-[10.833%] sm:w-[81.667%]"
      role="img"
      aria-label="구성도 윗부분: SIOT 공간운영 플랫폼에 이용자 앱·재실 현황판·관리자 대시보드(PC)가 연결되고, AWS 클라우드와 MQTT로 SIOT(시옷) IoT 게이트웨이가 연결됨"
    >
      <defs>
        <clipPath id="rr-app"><rect x={171} y={128.74} width={59} height={123} /></clipPath>
        <clipPath id="rr-board"><rect x={337} y={120} width={126} height={69} rx={3} /></clipPath>
      </defs>
      <g fill={TEAL}>
        <rect x={606} y={34} width={1} height={46} />
        <rect x={200} y={80} width={810} height={1} />
        <rect x={200} y={80} width={1} height={49} />
        <rect x={606} y={80} width={1} height={17} />
        <rect x={400} y={80} width={1} height={37} />
        <rect x={1010} y={80} width={1} height={41} />
        <rect x={606} y={152} width={1} height={8} />
        <rect x={606} y={160} width={114} height={1} />
        <rect x={720} y={160} width={1} height={12} />
      </g>
      <rect x={520.5} y={-53.91} width={171} height={87} rx={29.5} fill="#fff" stroke="#ff9500" />
      <Siot x={563.21} y={-38.41} h={21.718} c="#000" />
      <Txt x={606} cy={0} s={16.5} c="#000" a="middle">SIOT 공간운영 플랫폼</Txt>
      <Pic n="aws" x={580.945} y={97.23} w={50.11} h={30} />
      <Txt x={606} cy={144.3} s={10.2} c={MUTED} a="middle">CLOUD</Txt>
      <rect x={645.5} y={154.5} width={33} height={13} fill="#fff" />
      <Txt x={662} cy={161} s={9.5} c={TEAL} a="middle">MQTT</Txt>
      <image href={src('phone-screen.webp')} x={172.43} y={128.06} width={57.574} height={124.817} preserveAspectRatio="xMidYMid slice" clipPath="url(#rr-app)" />
      <Pic n="iphone-frame" x={171.22} y={128.74} w={60.21} h={123} />
      <Txt x={200.5} cy={264.5} s={11.5} c={INK} a="middle">이용자 앱</Txt>
      <rect x={335.5} y={118.5} width={129} height={72} rx={3.5} fill="#0e1519" stroke="#4a5459" strokeWidth={3} />
      <image href={src('board-screen.webp')} x={337} y={119} width={126} height={70.9} preserveAspectRatio="xMidYMid slice" clipPath="url(#rr-board)" />
      <Txt x={400} cy={207.3} s={12.8} c={INK} a="middle">재실 현황판</Txt>
      <Pic n="gateway.webp" x={666} y={172} w={108} />
      <Siot x={640.32} y={287.15} h={10.496} c={TEAL} />
      <Txt x={681.68} cy={292.4} s={12.8} c={TEAL}>(시옷) IoT 게이트웨이</Txt>
      <Pic n="monitor.webp" x={921} y={120.94} w={177.412} h={147.843} />
      <Pic n="monitor-screen.webp" x={926.44} y={126.81} w={166.532} h={96.508} />
      <Txt x={1009.7} cy={302.5} s={11.5} c={INK} a="middle">관리자 대시보드 (PC)</Txt>
    </svg>
  );
}

function SystemSlide() {
  return (
    <div>
      <Wide minWidth={720}>
        <SystemTop />
      </Wide>
      <div className="relative mt-4 sm:mt-2 lg:mt-0">
        <svg viewBox="0 327 1200 75" className="hidden h-auto w-full lg:block" aria-hidden="true">
          <g fill={TEAL}>
            <rect x={720} y={327} width={1} height={43} />
            <rect x={142} y={370} width={917} height={1} />
            {[142, 448, 753, 1059].map((x) => <rect key={x} x={x} y={370} width={1} height={32} />)}
          </g>
        </svg>
        <p className="flex items-center justify-center text-xs font-bold lg:absolute lg:top-[57.33%] lg:left-[69.75%] lg:-translate-y-1/2 lg:bg-white lg:px-1.5 lg:text-[10.2px]" style={{ color: TEAL }}>
          <Siot h={8.364} />
          (시옷) 무선 · Zigbee
        </p>
      </div>
      <ul className="mt-4 grid gap-x-[2.083%] gap-y-6 sm:grid-cols-2 lg:mt-0 lg:grid-cols-4">
        {GROUPS.map((g) => (
          <li key={g.title}>
            <h4 className="py-[9px] text-center text-[12.3px] font-bold text-white" style={{ background: TEAL }}>{g.title}</h4>
            <ul className="mt-3 flex justify-center gap-2">
              {g.items.map(([name, file, [l, t, w, h]]) => (
                <li key={name} className="flex w-[84px] min-w-0 flex-col items-center gap-1.5">
                  <span className="relative block h-[80px] w-full">
                    <span className="absolute" style={{ left: `${(l / 84) * 100}%`, top: t, width: `${(w / 84) * 100}%`, height: h }}>
                      <Image src={src(`${file}.webp`)} alt="" fill unoptimized className="object-contain" />
                    </span>
                  </span>
                  <span className="text-center text-[10.2px] font-medium whitespace-nowrap" style={{ color: INK }}>{name}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ══ 04 재실 판단 방식 ══════════════════════════ */

const SENSORS = [
  ['재실 감지 센서', '수면 베드 · 정지 인체 레이더', 'dev-occupancy'],
  ['스마트 플러그', '안마의자 작동 전력 감지', 'dev-plug'],
  ['문열림 센서', '입실 · 퇴실 기록', 'dev-door'],
] as const;

const OUTPUTS: { title: ReactNode; desc: string; c: string; arrow: string }[] = [
  { title: '이용자 앱', desc: '빈자리 확인 · 예약 · 종료 알림', c: '#4f5bd5', arrow: 'arrow-blue' },
  { title: '재실 현황판', desc: '화장실 칸 · 안마의자 · 혼잡도 표시', c: '#c97a12', arrow: 'arrow-orange' },
  { title: <><Siot h={11.48} />(시옷) 자동 대응</>, desc: '조명 · 공조 OFF · 안마의자 전원 OFF', c: '#d9534f', arrow: 'arrow-red' },
];

function JudgeSlide() {
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-[543fr_224fr_255fr] lg:gap-0">
        {/* 현장(점선 안): 센서 → 게이트웨이 */}
        <div className="rounded-[16px] border-[1.2px] border-dashed border-[#93a1a7] p-3 sm:p-4 lg:flex lg:items-start lg:pt-[11px] lg:pr-[17px] lg:pb-[35px] lg:pl-[13px]">
          <div className="lg:min-w-0 lg:flex-[215]">
            <p className="flex items-center justify-center gap-1 py-1.5 text-[14px] font-bold text-white lg:h-[34px]" style={{ background: TEAL }}><Circled n={1} />자리별 감지</p>
            <ul className="space-y-2">
              {SENSORS.map(([name, desc, file]) => (
                <li key={name} className={`flex items-center gap-3 ${CARD} px-[9px] py-3 lg:h-[100px] lg:py-0`}>
                  <span className="relative size-[62px] shrink-0">
                    <Image src={src(`${file}.webp`)} alt="" fill unoptimized className="object-contain" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-bold" style={{ color: INK }}>{name}</span>
                    <span className="mt-1 block text-[11.5px] font-bold break-keep" style={{ color: TEAL }}>{desc}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <svg width={50} height={350} viewBox="0 0 50 350" overflow="visible" className="hidden shrink-0 lg:block" aria-hidden="true">
            <g fill={MINT}>
              {[83, 191, 299].map((y) => <rect key={y} y={y} width={25} height={2} />)}
              <rect x={24} y={83} width={2} height={218} />
              <rect x={25} y={124} width={17} height={2} />
            </g>
            <Pic n="arrow-teal" x={42} y={121} w={8} />
            <Txt x={33} y={106} s={9.5} c={MUTED} a="middle">이벤트</Txt>
          </svg>
          <section className="relative mt-4 rounded-[12px] border-2 bg-white p-4 lg:mt-[75.5px] lg:min-w-0 lg:flex-[250]" style={{ borderColor: TEAL }}>
            <h4 className="flex items-center gap-[3.75px] pr-7 text-[15px] font-bold" style={{ color: TEAL }}>
              <Circled n={2} />
              <span>
                <Siot h={12.3} />
                (시옷) 게이트웨이
              </span>
            </h4>
            <Image src={src('icon-server')} alt="" width={22} height={22} className="absolute top-[14px] right-4" />
            <div className="my-1.5 h-px bg-[#dde5e8]" />
            <Dots items={['레이더 · 전력 · 문열림으로 재실 판단', '이용 시간 타이머 · 종료 전 알림', '빈 방 조명 · 공조 · 전원 자동 OFF']} className="space-y-1.5 text-[11.5px]" />
          </section>
        </div>
        {/* 클라우드 */}
        <div className="flex justify-center lg:justify-start lg:pt-[82px]">
          <span aria-hidden="true" className="relative hidden h-[160px] min-w-6 flex-1 lg:block">
            <span className="absolute top-[79px] right-2 -left-[17px] h-[2px]" style={{ background: MINT }} />
            <Image src={src('arrow-teal')} alt="" width={8} height={8} className="absolute top-[76px] right-0" />
            <span className="absolute top-[60px] -left-[7px] text-[9.5px] font-bold" style={{ color: MUTED }}>MQTT</span>
          </span>
          <div className="relative grid size-[160px] shrink-0 place-items-center rounded-full bg-[#cdebee]">
            <span className="absolute inset-6 rounded-full bg-[#008c99]/18" />
            <div className="relative flex flex-col items-center gap-1 pt-1">
              <h4 className="flex items-center gap-[3px] text-[14px] font-bold whitespace-nowrap" style={{ color: MINT }}>
                <Circled n={3} />
                <span>
                  <Siot h={11} c={INK} />
                  (시옷) 클라우드
                </span>
              </h4>
              <p className="text-[10px]" style={{ color: BODY }}>예약 · 이력 · 자동화</p>
            </div>
          </div>
          <span aria-hidden="true" className="hidden h-[160px] w-[25px] shrink-0 lg:block">
            <span className="mt-[79px] block h-[2px]" style={{ background: MINT }} />
          </span>
        </div>
        {/* 결과 */}
        <div className="relative lg:pt-[36px] lg:pl-[26px]">
          <span aria-hidden="true" className="absolute top-[73px] left-0 hidden h-[246px] w-[2px] lg:block" style={{ background: MINT }} />
          <ul className="space-y-3 lg:space-y-[47px]">
            {OUTPUTS.map((o) => (
              <li key={o.desc} className="relative flex flex-col justify-center gap-1.5 rounded-[12px] border-[1.5px] bg-white p-4 lg:h-[75px]" style={{ borderColor: o.c }}>
                <span aria-hidden="true" className="absolute top-1/2 -left-[26.5px] hidden h-[2px] w-[17px] -translate-y-1/2 lg:block" style={{ background: o.c }} />
                <Image src={src(o.arrow)} alt="" width={8} height={8} className="absolute top-1/2 -left-[9.5px] hidden -translate-y-1/2 lg:block" />
                <h4 className="text-[14px] font-bold" style={{ color: o.c }}>{o.title}</h4>
                <p className="text-[11.5px] break-keep" style={{ color: BODY }}>{o.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Banner>
        <Siot h={13.12} />
        (시옷) 하나로 빈자리 · 이용 시간 · 빈 방 에너지까지 자동 관리
      </Banner>
    </div>
  );
}

/* ══ 05 공간별 구성 ═════════════════════════════ */

const PLACES = [
  ['01', '사옥 휴게실 · 안마의자 존', '스마트 플러그: 이용 종료 시 전원 OFF'],
  ['02', '사옥 · 공유오피스 수면실', '재실 감지 센서: 베드별 빈자리 · 이용 시간'],
  ['03', '병원 · 요양시설 당직실', '재실 감지 센서: 근무자 수면 중 표시'],
  ['04', '기숙사 · 연수원 수면실', '예약 연동: 정해진 시간만 이용'],
  ['05', '찜질방 · 스파 수면실', '동작 · 재실 감지: 구역별 빈자리 표시'],
  ['06', '공항 · 터미널 라운지', '예약 연동: 시간제 이용 · 노쇼 자동 반납'],
] as const;

const BASIC: [string, ReactNode][] = [
  ['감지', '재실 감지 센서 · 동작 감지 · 문열림 센서'],
  ['연동', <>예약 연동 · <Siot h={10.25} />(시옷) 게이트웨이</>],
  ['제어', '안마의자 전원 · 조명 · 공조 자동 OFF'],
  ['알림', '이용자 앱 · 재실 현황판 · 종료 알림'],
];

function PlaceSlide() {
  return (
    <div>
      <div className="grid gap-[14px] lg:grid-cols-[766fr_375fr]">
        <ol className="grid gap-[14px] sm:grid-cols-2">
          {PLACES.map(([n, title, desc]) => (
            <li key={n} className={`flex gap-4 rounded-[12px] ${CARD} p-5 lg:h-[124px]`}>
              <span className="text-[24px] leading-[1.2] font-bold" style={{ color: MINT }}>{n}</span>
              <div className="min-w-0">
                <h4 className="text-[16px] font-bold break-keep" style={{ color: INK }}>{title}</h4>
                <p className="mt-1.5 text-[12.5px] leading-[1.55] break-keep" style={{ color: BODY }}>{desc}</p>
              </div>
            </li>
          ))}
        </ol>
        <section className="rounded-[12px] border-[1.5px] bg-[#eaf6f7] p-6" style={{ borderColor: MINT }}>
          <h4 className="flex items-center gap-2.5 text-[17px] font-bold" style={{ color: TEAL }}>
            <Image src={src('icon-server')} alt="" width={24} height={24} />
            기본 구성 (안)
          </h4>
          <div className="mt-3 h-px bg-[#c3dfe2]" />
          <dl className="mt-3 space-y-3 text-[12.5px]">
            {BASIC.map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <dt className="w-14 shrink-0 font-bold" style={{ color: TEAL }}>{k}</dt>
                <dd className="min-w-0 break-keep" style={{ color: INK }}>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <Banner>안마의자는 전력으로, 수면 베드는 레이더로: 공간에 맞춘 재실 판단</Banner>
    </div>
  );
}

/* ══ 06 이용 시나리오 ═══════════════════════════ */

const STEPS: { title: string; chip: ReactNode; c: string; icon?: string; photo?: string; lines: [string, string] }[] = [
  { title: '빈자리 확인', chip: '이용자 앱 · 현황판', c: TEAL, icon: 'icon-phone', lines: ['자리별 빈자리 실시간 확인', '원하는 자리 바로 예약'] },
  { title: '입실 확인', chip: '문열림 · 재실 감지', c: '#c97a12', photo: 'dev-door', lines: ['예약 자리 착석 시 자동 입실', '미입실 시 예약 자동 반납'] },
  { title: '이용 중', chip: '재실 감지 센서', c: '#d9534f', photo: 'dev-occupancy', lines: ['자는 동안에도 재실 유지', '종료 10분 전 앱 알림'] },
  { title: '자동 종료', chip: <span><Siot h={9.43} className="inline-block shrink-0 align-[-0.08em] lg:h-[8.6px] lg:w-auto" />(시옷) · 스마트 플러그</span>, c: '#4f5bd5', photo: 'dev-plug', lines: ['종료 시 안마의자 전원 OFF', '연장은 앱에서 바로'] },
  { title: '퇴실 · 정리', chip: '관리자 웹', c: MINT, icon: 'icon-monitor', lines: ['빈 방 조명 · 공조 자동 OFF', '이용 기록 자동 저장'] },
];

function ScenarioSlide() {
  return (
    <div>
      <ol className="@container grid gap-[14px] sm:grid-cols-2 lg:grid-cols-5 lg:gap-x-[2.2cqw]">
        {STEPS.map((s, i) => (
          <li key={s.title} className={`relative flex flex-col items-start gap-2.5 rounded-[12px] ${CARD} p-[18px] lg:h-[400px] lg:p-[14px]`}>
            <p className="text-xs font-bold" style={{ color: MINT }}>STEP {i + 1}</p>
            <h4 className="text-[18px] font-bold" style={{ color: INK }}>{s.title}</h4>
            <Pill c={s.c} className="px-2.5 text-[11.5px] lg:px-2 lg:text-[10.5px]">{s.chip}</Pill>
            <span className="relative block h-[120px] w-full rounded-[8px] bg-white">
              {s.icon ? (
                <Image src={src(s.icon)} alt="" width={56} height={56} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              ) : (
                <span className="absolute inset-2">
                  <Image src={src(`${s.photo}.webp`)} alt="" fill unoptimized className="object-contain" />
                </span>
              )}
            </span>
            <Dots items={s.lines} className="space-y-2.5 text-[12.5px] leading-[1.5]" />
            {i < STEPS.length - 1 ? (
              <span aria-hidden="true" className="absolute top-[196px] left-full hidden w-[calc(2.2cqw-2px)] items-center pl-[2px] lg:flex">
                <span className="h-[2px] flex-1" style={{ background: MINT }} />
                <Image src={src('arrow-teal')} alt="" width={8} height={8} />
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <Banner>직원이 없어도 순서는 그대로: 확인 · 입실 · 이용 · 종료 · 정리가 자동으로</Banner>
    </div>
  );
}

/* ══ 07 이용자 앱 ═══════════════════════════════ */

/** 앱 화면 예시(장표에서도 글로 그린 화면) — 폰 190×392, 화면 안쪽 7px */
function Phone({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure aria-label={label} className="relative h-[392px] w-[190px] shrink-0 rounded-[30px] bg-[#0e1519]">
      <div className="absolute inset-[7px] flex flex-col gap-2.5 overflow-hidden rounded-[24px] bg-white px-3.5 pt-4 pb-3.5">
        <p className="flex justify-between font-bold" aria-hidden="true">
          <span className="text-[9.5px]" style={{ color: INK }}>9:41</span>
          <span className="text-[8.5px]" style={{ color: MUTED }}>RELAX ROOM</span>
        </p>
        {children}
      </div>
      <Image src={src('iphone-frame')} alt="" width={193} height={392} className="absolute top-0 -left-[0.83%] h-full w-[101.66%] max-w-none" />
    </figure>
  );
}

const SEATS = [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1];

const APP_FEATURES = [
  ['자리별 빈자리 확인', '안마의자 · 수면 베드 앱 · 현황판 동시 표시'],
  ['앱 예약 · 자동 입실', '원하는 자리 예약, 착석하면 자동 입실'],
  ['종료 알림 · 연장', '종료 10분 전 알림, 앱에서 바로 연장'],
  ['노쇼 자동 반납', '시작 후 미입실 시 자리 자동 반납'],
] as const;

function AppSlide() {
  return (
    <div>
      <div className="grid gap-x-8 gap-y-6 lg:grid-cols-[420px_1fr]">
        <div>
          <div className="flex flex-wrap justify-center gap-4 rounded-[12px] bg-[#eaf6f7] p-4 lg:h-[400px] lg:flex-nowrap lg:justify-start lg:px-[17px] lg:py-1">
            <Phone label="앱 화면 예시: 빈자리 현황">
              <p className="text-[15px] font-bold" style={{ color: INK }}>빈자리 현황</p>
              <p className="text-[10px]" style={{ color: BODY }}>3층 휴게실 · 12석 중 4석 빈자리</p>
              <div className="flex flex-col items-center gap-2 rounded-[12px] bg-[#f5f8f9] p-3">
                <div aria-hidden="true" className="grid size-[118px] grid-cols-[repeat(4,24px)] content-start gap-[7px] pt-4 pl-px">
                  {SEATS.map((on, i) => <span key={i} className={`size-6 rounded-[5px] ${on ? 'bg-[#0a7683]' : 'bg-[#dde5e8]'}`} />)}
                </div>
                <p className="text-[9.5px]" style={{ color: BODY }}>빈자리 4 · 이용 중 8</p>
              </div>
              <p className="text-center text-[10px] font-bold" style={{ color: TEAL }}>수면 베드 B3 · 바로 예약 가능</p>
              <p className="rounded-[10px] border-[1.2px] py-[9px] text-center text-[10.5px] font-bold" style={{ color: TEAL, borderColor: TEAL }}>예약하기</p>
            </Phone>
            <Phone label="앱 화면 예시: 이용 중">
              <p className="text-[15px] font-bold" style={{ color: INK }}>이용 중</p>
              <div className="flex flex-col gap-1.5 rounded-[12px] bg-[#f5f8f9] p-3">
                <p className="flex items-center justify-between">
                  <span className="text-xs font-bold" style={{ color: INK }}>수면 베드 B3</span>
                  <span className="rounded-full bg-[#e3f1f3] px-2 py-[3px] text-[10px] font-bold" style={{ color: TEAL }}>이용 중</span>
                </p>
                <p className="text-[9.5px]" style={{ color: BODY }}>14:00 입실 · 30분 이용</p>
                <span aria-hidden="true" className="h-1.5 rounded-[3px] bg-[#dde5e8]">
                  <span className="block h-full w-[48.7%] rounded-[3px]" style={{ background: TEAL }} />
                </span>
                <p className="flex items-center justify-between">
                  <span className="text-[9.5px]" style={{ color: BODY }}>남은 시간</span>
                  <span className="text-[11px] font-bold" style={{ color: TEAL }}>12분</span>
                </p>
              </div>
              <p className="rounded-[10px] p-2.5 text-center text-[11px] font-bold text-white" style={{ background: TEAL }}>30분 연장</p>
              <div className="rounded-[10px] bg-[#eef0fb] p-2.5">
                <p className="text-[9px] font-bold text-[#4f5bd5]">알림 · 14:20</p>
                <p className="mt-[3px] text-[10px]" style={{ color: INK }}>
                  종료 10분 전
                  <br />
                  연장은 앱에서 바로
                </p>
              </div>
            </Phone>
          </div>
          <Example />
        </div>
        <ol className="grid gap-x-2.5 gap-y-5 sm:grid-cols-2">
          {APP_FEATURES.map(([t, d], i) => (
            <li key={t} className={`flex flex-col justify-center gap-2 rounded-[12px] ${CARD} p-5 lg:h-[190px]`}>
              <h4 className="flex items-center gap-2 text-[16px] font-bold" style={{ color: INK }}>
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#4f5bd5] text-[11px] text-white">{i + 1}</span>
                {t}
              </h4>
              <p className="text-[12.5px] leading-[1.55] break-keep" style={{ color: BODY }}>{d}</p>
            </li>
          ))}
        </ol>
      </div>
      <Banner className="mt-4">문을 열어 보지 않아도: 빈자리는 앱에서, 남은 시간은 알림으로</Banner>
    </div>
  );
}

/* ══ 08 관리자 대시보드 ═════════════════════════ */

const DASH = [
  ['공간별 실시간 현황', '화장실 칸 · 안마의자 · 휴게실 인원을 층별로'],
  ['확인 필요 알림', '장기 재실 · 시간 초과 · 청소 · 센서 끊김 · 환기'],
  ['청소 · 점검 관리', '청소 후 이용 횟수 기준 알림, 완료 처리'],
  ['시간대별 이용 통계', '오늘 누적 이용 · 시간대별 이용 그래프'],
] as const;

function DashboardSlide() {
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-[690fr_428fr]">
        <div className="relative">
          <div className="overflow-hidden rounded-[10px] border border-[#dde5e8] bg-white">
            <div aria-hidden="true" className="relative h-[29px] bg-[#f5f8f9]">
              {['#d9534f', '#c97a12', '#3fae6b'].map((c, i) => (
                <span key={c} className="absolute top-2 size-[9px] rounded-full" style={{ background: c, left: 10 + i * 14 }} />
              ))}
              <span className="absolute top-1 left-[68px] rounded-full bg-white px-3 py-[3px] text-[9.5px]" style={{ color: MUTED }}>재실 현황 · admin</span>
            </div>
            <Image
              src={src('dashboard.webp')}
              alt="관리자 대시보드 화면 예시: 층·공간별 재실 현황, 화장실 칸·안마의자·휴게 공간 인원과 확인 필요 알림"
              width={1280}
              height={686}
              unoptimized
              className="block h-auto w-full"
            />
          </div>
          <Example className="lg:absolute lg:top-full" />
        </div>
        <Features items={DASH} />
      </div>
      <Banner>
        대시보드 + <Siot h={13.12} />
        (시옷) 통합관제: 휴게 공간과 건물 설비를 같은 계정으로 관리
      </Banner>
    </div>
  );
}

/* ══ 09 재실 현황판 ═════════════════════════════ */

const BOARD = [
  ['화장실 칸별 빈 칸', '칸마다 사용 중 · 비어 있음 · 점검 중'],
  ['안마의자 남은 시간', '1회 30분 기준 남은 시간 · 시간 초과'],
  ['릴렉스룸 혼잡도', '정원 대비 여유 · 보통 · 혼잡'],
  ['실내 환경', '온도 · 습도 · 공기질(CO₂)'],
] as const;

function BoardSlide() {
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-[712fr_406fr]">
        <div className="relative">
          <div className="rounded-[12px] bg-[#0e1519] p-1">
            <Image
              src={src('board-screen.webp')}
              alt="재실 현황판 화면 예시: 남자·여자 화장실 칸별 빈 칸, 안마의자 남은 시간, 릴렉스룸 혼잡도와 온도·공기질·습도"
              width={1280}
              height={720}
              unoptimized
              className="block h-auto w-full rounded-[8px]"
            />
          </div>
          <Example className="lg:absolute lg:top-full" />
        </div>
        <Features items={BOARD} />
      </div>
      <Banner>
        현황판 + <Siot h={13.12} />
        (시옷) 재실 센서: 칸 · 의자 상태가 바뀌면 바로 반영
      </Banner>
    </div>
  );
}

/* ══ 10 공간별 알림 기준 ════════════════════════ */

const ALERTS = [
  { title: '화장실', img: 'crop-toilet', alt: '현황판 화면 예시(부분): 남자 화장실 빈 칸 2/4, 칸별 사용 중·비어 있음', lines: ['칸별 사용 중 · 비어 있음 표시', '20분 이상 재실 → 안전 확인 알림', '청소 후 이용 횟수 도달 → 청소 알림'] },
  { title: '안마의자실', img: 'crop-chair', alt: '현황판 화면 예시(부분): 안마의자실 이용 가능 1/4, 의자별 남은 시간', lines: ['의자별 남은 시간 표시 (1회 30분)', '30분 초과 → 시간 초과 안내', '60분 이상 재실 → 안전 확인 알림'] },
  { title: '릴렉스룸', img: 'crop-relax', alt: '현황판 화면 예시(부분): 릴렉스룸 지금 혼잡도 보통, 12명 중 7명 이용 중', lines: ['정원 대비 혼잡도 (여유 · 보통 · 혼잡)', '온도 · 습도 · CO₂ 표시', 'CO₂ 1000ppm 이상 → 환기 알림'] },
] as const;

function AlertSlide() {
  return (
    <div>
      <ol className="grid gap-4 md:grid-cols-3">
        {ALERTS.map((a, i) => (
          <li key={a.title} className={`flex flex-col gap-3 rounded-[12px] ${CARD} px-4 pt-4 pb-[18px] lg:h-[400px]`}>
            <span className="relative block aspect-[338/196] overflow-hidden rounded-[8px] bg-[#f6f8fa]">
              <Image src={src(`${a.img}.webp`)} alt={a.alt} fill unoptimized className="object-contain" />
            </span>
            <h4 className="flex items-center gap-2.5 pt-1 text-[15px] font-bold" style={{ color: INK }}>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#c97a12] text-xs text-white">{i + 1}</span>
              {a.title}
            </h4>
            <Dots items={a.lines} className="space-y-3 text-xs" />
          </li>
        ))}
      </ol>
      <Banner>
        센서 끊김까지 점검 요청: <Siot h={13.12} />
        (시옷) 관리자 대시보드로 바로 알림
      </Banner>
    </div>
  );
}

/** relax-room 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '573:24743': IssueSlide,
  '573:24801': SystemSlide,
  '573:24992': JudgeSlide,
  '573:25085': PlaceSlide,
  '573:25146': ScenarioSlide,
  '573:25217': AppSlide,
  '573:25285': DashboardSlide,
  '604:31581': BoardSlide,
  '605:31587': AlertSlide,
};
