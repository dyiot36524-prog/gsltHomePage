import Image from 'next/image';
import type { ComponentType, ReactNode } from 'react';
import { BODY, INK, MUTED, TEAL, Wide, slideAssets } from './kit';

/**
 * 화재감지 제안서 장표(Figma PART 04-13) 11장을 그림 대신 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 카드·표·단계는 HTML로 흐르고, 구성도·2중 감시 흐름은 SVG(viewBox = 장표 좌표)로 줄어든다.
 * 그림 조각은 img/solutions/slides/fire-detection/ui/ — 기기 사진에 찍힌 다른 회사 로고(LifeSmart·JD GLOBAL)는 지워 두었고,
 * 설치 사례 사진은 기존 캡쳐처럼 회사 간판이 보이지 않는 가운데만 잘라 썼다.
 */

const { src } = slideAssets('fire-detection/ui');
const RED = '#d9534f';
const ORANGE = '#c97a12';
const BLUE = '#4f5bd5';
const CYAN = '#008c99';

/* ── 공통 ─────────────────────────────────── */

const SIOT_DARK = [
  'M52.1453 7.19996C52.1453 6.99913 52.3081 6.83632 52.5089 6.83632H57.2362C58.4411 6.83632 59.418 7.81316 59.418 9.01814V15.3454C59.418 15.5462 59.2552 15.7091 59.0543 15.7091H52.5089C52.3081 15.7091 52.1453 15.5462 52.1453 15.3454V7.19996Z',
  'M48.8714 6.40047C48.6706 6.40047 48.5078 6.23767 48.5078 6.03683V0.945925C48.5078 0.745094 48.6706 0.582289 48.8714 0.582289L62.6896 0.582289C62.8904 0.582289 63.0532 0.745094 63.0532 0.945925V6.03683C63.0532 6.23767 62.8904 6.40047 62.6896 6.40047L48.8714 6.40047Z',
  'M22.125 1.09024C22.125 0.889414 22.2878 0.726609 22.4886 0.726609H27.2159C28.4209 0.726609 29.3977 1.70344 29.3977 2.90843V14.9084C29.3977 15.1093 29.2349 15.2721 29.0341 15.2721H22.4886C22.2878 15.2721 22.125 15.1093 22.125 14.9084V1.09024Z',
  'M46.9097 8C46.9097 12.4183 43.3279 16 38.9097 16C34.4914 16 30.9097 12.4183 30.9097 8C30.9097 3.58172 34.4914 0 38.9097 0C43.3279 0 46.9097 3.58172 46.9097 8Z',
  'M0.257797 10.8585C0.11542 10.7168 0.114821 10.4866 0.256461 10.3442L10.002 0.547935C10.1436 0.405558 10.3739 0.404959 10.5162 0.546599L13.8676 3.88059C14.7219 4.73043 14.7254 6.11187 13.8756 6.96614L5.4124 15.4734C5.27076 15.6158 5.04052 15.6164 4.89814 15.4748L0.257797 10.8585Z',
];
const SIOT_ACCENT =
  'M15.2253 15.4839C15.3677 15.6255 15.5979 15.6249 15.7395 15.4825L20.3558 10.8422C20.4975 10.6998 20.4969 10.4696 20.3545 10.3279L15.972 5.96809C15.8296 5.82645 15.5993 5.82705 15.4577 5.96943L10.8414 10.6098C10.6998 10.7521 10.7004 10.9824 10.8427 11.124L15.2253 15.4839Z';

/** 시옷(SIOT) 워드마크 — 장표처럼 어두운 부분은 둘레 글자 색(c), 주황 마름모는 그대로. x·y를 주면 SVG 안에 놓인다 */
function Siot({ h, c = 'currentColor', x, y, className }: { h: number; c?: string; x?: number; y?: number; className?: string }) {
  return (
    <svg x={x} y={y} width={(h * 63.0532) / 16} height={h} viewBox="0 0 63.0532 16" role="img" aria-label="SIOT" className={className}>
      <g fill={c}>
        {SIOT_DARK.map((d) => <path key={d} d={d} />)}
      </g>
      <path d={SIOT_ACCENT} fill="#F5A21C" />
    </svg>
  );
}

/** 글 사이에 낀 시옷 로고 + '(시옷)' — 줄이 바뀌어도 둘이 떨어지지 않게 */
function SiotWord({ h, c, children = '(시옷)' }: { h: number; c?: string; children?: ReactNode }) {
  return (
    <span className="whitespace-nowrap">
      <Siot h={h} c={c} className="mr-px inline-block align-[-0.06em]" />
      {children}
    </span>
  );
}

/** 장표 밑 색 띠(한 줄 결론) — 데스크톱은 장표처럼 높이 64 · 글 위 20 고정, mt는 장표마다 위 요소와의 간격 */
function Banner({ children, bg = TEAL, className = 'mt-[22px]' }: { children: ReactNode; bg?: string; className?: string }) {
  return (
    <p
      className={`flex min-h-16 items-center rounded-lg px-5 py-3.5 text-[15px] leading-normal font-bold break-keep text-white sm:px-7 sm:text-[16px] lg:h-16 lg:items-start lg:pt-5 lg:pb-0 lg:leading-[19px] ${className}`}
      style={{ background: bg }}
    >
      <span>{children}</span>
    </p>
  );
}

/** 테두리 알약 칩 */
function Pill({ children, color = TEAL }: { children: ReactNode; color?: string }) {
  return (
    <span className="inline-flex items-center self-start rounded-full border bg-white px-2.5 py-1 text-[11.5px] leading-[1.2] font-bold whitespace-nowrap" style={{ color, borderColor: color }}>
      {children}
    </span>
  );
}

/** SVG 안의 그림 조각 — fit: none(늘림) · meet(contain) · slice(cover) */
function Fit({ n, x, y, w, h = w, fit = 'none', mul }: { n: string; x: number; y: number; w: number; h?: number; fit?: 'none' | 'meet' | 'slice'; mul?: boolean }) {
  // mul: 흰 바탕 사진을 색 바탕 위에 놓을 때 흰 네모가 보이지 않게
  return <image href={src(n)} x={x} y={y} width={w} height={h} preserveAspectRatio={fit === 'none' ? 'none' : `xMidYMid ${fit}`} style={mul ? { mixBlendMode: 'multiply' } : undefined} />;
}

/** SVG 안의 글 — cy가 글 가운데, halo를 주면 흰 테로 뒤의 선을 가린다 */
function T({ x, cy, s, c = INK, w = 700, a, ls, halo, children }: {
  x: number; cy: number; s: number; c?: string; w?: number; a?: 'middle' | 'end'; ls?: number; halo?: boolean; children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={cy}
      dominantBaseline="central"
      fontSize={s}
      fill={c}
      fontWeight={w}
      textAnchor={a}
      letterSpacing={ls}
      {...(halo ? { stroke: '#fff', strokeWidth: s * 0.9, strokeLinejoin: 'round' as const, paintOrder: 'stroke' } : {})}
    >
      {children}
    </text>
  );
}

/* ══ 02 현장 과제 ═══════════════════════════════ */

const PROBLEMS: { title: string; desc: string; fix: [string, string]; chip: ReactNode }[] = [
  { title: '야간 · 휴일 무인 시간', desc: '발견이 늦어 초기 진압 실패', fix: ['열화상 · 불꽃 감지 즉시', '관리자 앱 알림'], chip: '3in1 카메라' },
  { title: '불길 확산 후 작동', desc: '불이 번진 뒤에야 작동', fix: ['설정 온도 초과 시', '사전 알림'], chip: '열화상' },
  { title: '전기차 충전구역', desc: '배터리 과열은 순식간에 확산', fix: ['배터리 온도', '상시 감시'], chip: '열화상 카메라' },
  { title: '오탐 · 원인 불명', desc: '잦은 오탐 · 원인 확인 불가', fix: ['영역 설정 오탐 방지', '15초 녹화 원인 확인'], chip: 'CCTV · NVR' },
  { title: '늦은 전파 · 대피', desc: '입주민 전파 책무 신설 예고', fix: ['관리자 · 담당자 동시 알림', '사이렌 · 조명 자동'], chip: <SiotWord h={9.43} /> },
];

function ProblemSlide() {
  return (
    <div className="lg:leading-[1.2]">
      <ol className="grid gap-[14px] sm:grid-cols-2 lg:grid-cols-5">
        {PROBLEMS.map((p, i) => (
          <li key={p.title} className="flex flex-col gap-3 rounded-xl bg-[#f5f8f9] p-5 lg:h-[400px]">
            <span className="text-[28px] font-bold" style={{ color: CYAN }}>{String(i + 1).padStart(2, '0')}</span>
            <h4 className="text-[17px] font-bold break-keep" style={{ color: INK }}>{p.title}</h4>
            <p className="text-[13px] leading-[1.55] break-keep" style={{ color: BODY }}>{p.desc}</p>
            <div className="mt-4 border-t border-[#dde5e8] lg:mt-auto" />
            <p className="text-[12px] font-bold" style={{ color: MUTED }}>해결</p>
            <p className="text-[14.5px] leading-[1.5] font-bold break-keep" style={{ color: TEAL }}>
              {p.fix[0]}
              <br />
              {p.fix[1]}
            </p>
            <Pill>{p.chip}</Pill>
          </li>
        ))}
      </ol>
      <Banner>감지 데이터 하나로 발견 · 판단 · 전파 · 대응을 한 번에</Banner>
    </div>
  );
}

/* ══ 03 제도 변화 ═══════════════════════════════ */

/** [글, 빨강?, 장표 폭] */
const LAW_TAGS: [string, boolean, number][] = [
  ['화재초기 불꽃감지', false, 102], ['열화상 감지', true, 73], ['영상 확인', false, 73], ['전기차 화재감지', true, 92], ['소방형식승인', false, 80], ['국산', true, 42],
];

function LawSlide() {
  return (
    <div className="lg:leading-[1.2]">
      <div className="grid items-start gap-x-[31px] gap-y-6 lg:grid-cols-[520fr_591fr]">
        <div>
          <div className="flex flex-col rounded-2xl border border-[#d5e3e5] bg-[#f4f8f9] px-6 pt-[21px] pb-[25px] lg:h-[300px]">
            <h4 className="text-[16px] font-bold break-keep" style={{ color: INK }}>인천광역시 재난 알림 시스템 입법예고</h4>
            <p className="mt-[15px] text-[13px] break-keep text-[#5a666b]">관리주체에 재난 시 입주민 신속 전파 책무 신설</p>
            <div className="mt-10 flex gap-3 lg:mt-auto">
              <span className="h-[104px] w-1 shrink-0 rounded-[2px]" style={{ background: RED }} />
              <p className="pt-0.5 text-[14px] font-bold break-keep" style={{ color: INK }}>
                화재는 초기 대응과 신속한 전파가 핵심.
                <br />
                초기 감지 · 정확한 위치 파악 · 신속한 전파를
                <br />
                열화상 감지기로 한 번에 해결
              </p>
            </div>
          </div>
          <ul className="mt-[26px] flex flex-wrap gap-2.5 lg:max-w-[480px]">
            {LAW_TAGS.map(([t, red, w]) => (
              <li key={t} className={`inline-flex h-[26px] items-center rounded-[13px] px-[11px] text-[10.5px] font-bold ${red ? 'bg-[#d9534f]/14' : 'bg-[#c97a12]/14'}`} style={{ color: red ? RED : ORANGE, minWidth: w }}>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <Image
          src={src('law.webp')}
          alt="인천광역시 공동주택 관리 조례 일부개정조례안 입법예고 문서(인천광역시의회공고 제2024-153호): 재난 알림 시스템의 정의 규정, 공동주택 관리주체가 재난 시 입주민에게 신속하게 전파하도록 하는 책무 신설, 재난 알림 시스템 구축 지원 사업 신설"
          width={1162}
          height={860}
          unoptimized
          className="block h-auto w-full rounded-2xl object-contain lg:h-[430px]"
        />
      </div>
      <Banner bg={RED}>
        관리자가 없어도 먼저 감지하고, 먼저 알리는 단지: <SiotWord h={13.12} c="#fff">(시옷) 화재감지</SiotWord>
      </Banner>
    </div>
  );
}

/* ══ 04 3in1 화재감지 시스템 ═════════════════════ */

const DETECT_STEPS = ['열화상 이상 온도 감지', '방재실 · 관리자 사전 알림', '불꽃 감지 시 소방 수신기 전달'];

function SystemSlide() {
  return (
    // 데스크톱: 어두운 판 = 장표 x 40~1240 · y 104~694(캡쳐 범위), 오른쪽 600px은 y 600까지 사진
    <div className="-mx-1 overflow-hidden rounded-2xl bg-[#141c22] sm:mx-0 lg:-mx-[29px] lg:leading-[1.2]">
      <div className="grid lg:h-[496px] lg:grid-cols-[600px_600px]">
        <div className="px-5 pt-6 pb-8 sm:px-[29px] lg:pt-[46px] lg:pb-0">
          <h4 className="text-[18px] font-bold text-[#ffb27a]">3in1 화재감지 시스템</h4>
          <ol className="mt-8 lg:mt-[54px] lg:w-[540px]">
            {DETECT_STEPS.map((t, i) => (
              <li key={t}>
                {i > 0 ? (
                  <span aria-hidden="true" className="relative ml-[35px] flex h-[18px] w-2.5 justify-center">
                    <span className="absolute top-1 h-2.5 w-0.5 rounded-full bg-[#ffb27a]" />
                    <Image src={src('chevron-down')} alt="" width={9} height={9} className="absolute top-[6px]" />
                  </span>
                ) : null}
                <div className="flex min-h-[86px] items-center gap-[19px] rounded-xl bg-white/6 px-5 py-3 lg:h-[86px]">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full text-[16px] font-bold text-[#141c22]" style={{ background: i === 2 ? RED : '#ffb27a' }}>
                    {i + 1}
                  </span>
                  <span className="text-[15px] font-bold break-keep text-white">{t}</span>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 inline-flex h-[22px] items-center rounded-[11px] bg-[#ffb27a]/12 px-2.5 text-[10px] font-bold text-[#ffb27a]">불꽃감지기 KFI 소방형식승인</p>
        </div>
        <div className="relative flex items-center justify-center px-5 py-8 lg:block lg:p-0">
          {/* 데스크톱: 장표처럼 사진을 x 640~1280 · y 0~600 칸에 cover로 채운 뒤 보이는 곳(y 104~)만 */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 lg:inset-auto lg:top-[-104px] lg:left-[-213px] lg:h-[600px] lg:w-[1067px]">
              <Image src={src('news.webp')} alt="" fill unoptimized sizes="1067px" className="object-cover" />
            </div>
          </div>
          <div className="absolute inset-0 bg-[#141c22]/50" />
          <figure className="relative w-full max-w-[420px] lg:absolute lg:top-[14px] lg:left-[120px] lg:w-[420px] lg:max-w-none">
            <Image
              src={src('cam-3in1.webp')}
              alt="3in1 화재감지 카메라 제품 사진: 분홍색 원형 전면에 UV/IR 불꽃 감지 센서와 열화상 · CCTV 렌즈"
              width={266}
              height={270}
              unoptimized
              className="mx-auto block h-auto w-[78%] object-contain lg:h-[364px] lg:w-[328px]"
            />
            <figcaption className="mt-1 text-center lg:absolute lg:inset-x-0 lg:top-[352px] lg:mt-0">
              <span className="block text-[18px] font-bold text-white">3in1 화재감지 카메라</span>
              <span className="mt-1 block text-[12px] text-[#b8c4c9] lg:mt-[8.4px]">UV/IR 불꽃감지 · 열화상 · CCTV 일체형</span>
            </figcaption>
          </figure>
        </div>
      </div>
      <div className="px-5 pb-[17px] sm:px-[29px] lg:pb-[28px]">
        <Banner bg={RED} className="mt-[22px] lg:mt-[2px]">감지 → 알림 → 소방 수신기 전달까지, 사람이 없어도 먼저 움직이는 화재 감시</Banner>
      </div>
    </div>
  );
}

/* ══ 05 시스템 구성도 ════════════════════════════ */

type Dev = [label: string, n: string, box: [number, number, number, number], fit?: 'meet' | 'slice'];
const GROUPS: { title: string; x: number; w: number; items: Dev[] }[] = [
  { title: '화재 감지 카메라', x: 1, w: 268, items: [['3in1 카메라', 'cam-3in1.webp', [4, 4, 76, 72], 'meet'], ['열화상 카메라', 'dev-thermal.webp', [4, 4, 76, 72], 'meet'], ['CCTV', 'dev-cctv.webp', [19, 4, 47, 72]]] },
  { title: '소방 · 네트워크', x: 293, w: 178, items: [['소방 수신기', 'receiver', [0, 0, 84, 80]], ['PoE 스위치', 'poe', [0, 0, 84, 80]]] },
  { title: '연기 · 가스 감지', x: 527, w: 178, items: [['연기 감지기', 'dev-smoke.webp', [6, 6, 72, 69]], ['가스 감지기', 'dev-gas.webp', [4, 4, 76, 72], 'meet']] },
  { title: '전원 · 조명', x: 729, w: 178, items: [['스마트 플러그', 'dev-plug.webp', [4, 4, 76, 72], 'meet'], ['조명 스위치', 'dev-switch.webp', [21, 4, 43, 72], 'slice']] },
  { title: '경보 · 피난', x: 931, w: 268, items: [['사이렌', 'dev-siren.webp', [6, 6, 72, 69]], ['방화문 센서', 'dev-door.webp', [6, 10, 72, 60]], ['재실 감지 센서', 'dev-presence.webp', [4, 4, 76, 72], 'meet']] },
];
/** 구성도의 연결선 [x, y, w, h] */
const WIRES: [number, number, number, number][] = [
  [606, 34, 1, 46], [163, 80, 927, 1], [163, 80, 1, 49], [323, 80, 1, 35], [606, 80, 1, 17], [870, 80, 1, 37], [1090, 80, 1, 41],
  [606, 152, 1, 8], [606, 160, 114, 1], [720, 160, 1, 12], [563, 219.56, 103, 1],
  [500, 300, 1, 70], [720, 327, 1, 43], [135, 370, 365, 1], [616, 370, 449, 1],
  ...[135, 382, 616, 818, 1065].map((x) => [x, 370, 1, 32] as [number, number, number, number]),
];

function Architecture() {
  return (
    <svg
      viewBox="0 -56 1200 610"
      className="block h-auto w-full"
      role="img"
      aria-label="화재감지 시스템 구성도: 맨 위 SIOT 공간운영 플랫폼에 관리자 앱 · 방재실 태블릿 · 방재실 현황판 · 관제 PC(관리자 웹)가 연결되고, AWS 클라우드와 MQTT로 시옷 IoT 게이트웨이가 이어지며 이벤트 때 15초 녹화를 NVR에 저장. 아래로 유선 · PoE · 접점으로 화재 감지 카메라(3in1 · 열화상 · CCTV)와 소방 · 네트워크(소방 수신기 · PoE 스위치), 시옷 무선 · Zigbee로 연기 · 가스 감지기, 스마트 플러그 · 조명 스위치, 사이렌 · 방화문 센서 · 재실 감지 센서가 연결됨"
    >
      <g fill={TEAL}>
        {WIRES.map(([x, y, w, h]) => <rect key={`${x}-${y}-${w}`} x={x} y={y} width={w} height={h} />)}
      </g>
      <rect x={520.5} y={-53.91} width={171} height={87} rx={29.5} fill="#fff" stroke="#ff9500" />
      <Siot x={563.21} y={-38.41} h={21.718} c="#000" />
      <T x={606} cy={0.09} s={16.5} c="#000" a="middle">SIOT 공간운영 플랫폼</T>
      <Fit n="aws" x={580.94} y={97.13} w={50.11} h={30} />
      <T x={606} cy={144.24} s={10.2} c={MUTED} a="middle" ls={0.612}>CLOUD</T>
      <T x={649.5} cy={160} s={9.5} c={TEAL} halo>MQTT</T>
      <defs>
        <clipPath id="fd-arch-phone">
          <rect x={137.6} y={129.5} width={57.4} height={121.5} rx={8} />
        </clipPath>
      </defs>
      <image href={src('phone-screen.webp')} x={138.11} y={128.06} width={57.574} height={124.817} preserveAspectRatio="xMidYMid slice" clipPath="url(#fd-arch-phone)" />
      <Fit n="iphone-frame-sm" x={136.9} y={128.74} w={60.21} h={123} />
      <T x={166.18} cy={264.5} s={11.5} a="middle">관리자 앱</T>
      <rect x={259.676} y={134.33} width={131.648} height={87.56} rx={5} fill="#000" />
      <Fit n="tablet-screen.webp" x={266.676} y={141.33} w={117.648} h={73.56} fit="slice" />
      <T x={325.5} cy={253.86} s={11.5} a="middle">방재실 태블릿</T>
      <Fit n="nvr" x={450.5} y={172} w={96} h={84} />
      <T x={498.5} cy={269.5} s={12.8} c={TEAL} a="middle">NVR · 영상 저장</T>
      <T x={594.5} cy={219.06} s={9.5} c={TEAL} halo>15초 녹화</T>
      <Fit n="gateway.webp" x={666} y={172} w={108} />
      <Siot x={640.32} y={287.15} h={10.496} c={TEAL} />
      <T x={681.68} cy={292.4} s={12.8} c={TEAL}>(시옷) IoT 게이트웨이</T>
      <rect x={811.5} y={118.5} width={117} height={73} rx={4.5} fill="#0e1519" stroke="#4a5459" strokeWidth={3} />
      <T x={823} cy={132} s={7} c="#7fd3da">FIRE WATCH · 감시 현황</T>
      <T x={823} cy={148} s={15} c="#fff">정상 24 / 24</T>
      <T x={823} cy={164.5} s={7.5} c="#b8c4c9" w={400}>주의 0 · 경보 0 · 점검 1</T>
      <rect x={823} y={172} width={100} height={4} rx={2} fill={CYAN} />
      <T x={870} cy={206.5} s={12.8} a="middle">방재실 현황판</T>
      <Fit n="monitor.webp" x={1004.79} y={120.94} w={177.412} h={147.843} />
      <svg x={1010.23} y={126.81} width={166.532} height={96.508} viewBox="0 0 166.532 96.508">
        <image href={src('monitor-screen.webp')} width={166.532} height={110.99} preserveAspectRatio="none" />
      </svg>
      <T x={1093.5} cy={302.5} s={11.5} a="middle">관제 PC (관리자 웹)</T>
      <T x={293.5} cy={370} s={10.2} c={TEAL} halo>유선 · PoE · 접점</T>
      <rect x={831.52} y={364} width={40} height={14.77} fill="#fff" />
      <Siot x={837.52} y={365.82} h={8.364} c={TEAL} />
      <T x={870.48} cy={370} s={10.2} c={TEAL} halo>(시옷) 무선 · Zigbee</T>
      {GROUPS.map((g) => {
        const x0 = g.x + (g.w - (g.items.length * 92 - 8)) / 2;
        return (
          <g key={g.title}>
            <rect x={g.x} y={402} width={g.w} height={33} fill={TEAL} />
            <T x={g.x + g.w / 2} cy={418.5} s={12.3} c="#fff" a="middle">{g.title}</T>
            {g.items.map(([label, n, [dx, dy, w, h], fit], i) => (
              <g key={label}>
                <Fit n={n} x={x0 + i * 92 + dx} y={447 + dy} w={w} h={h} fit={fit} />
                <T x={x0 + i * 92 + 42} cy={539} s={10.2} w={500} a="middle">{label}</T>
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function ArchSlide() {
  return (
    // 구성도 좌표는 장표 x 40~1240(1200) — 데스크톱은 본문 양옆 29px 밖까지 그대로 1:1
    <Wide minWidth={720} className="lg:-mx-[29px]">
      <Architecture />
    </Wide>
  );
}

/* ══ 06 2중 감시 흐름 ═══════════════════════════ */

const SOURCES: { n: string; title: string; sub: string }[] = [
  { n: 'cam-3in1.webp', title: '3in1 화재감지 카메라', sub: '불꽃 · 열화상 · 영상' },
  { n: 'dev-thermal.webp', title: '열화상 카메라', sub: '설정 온도 초과 감지' },
  { n: 'dev-smoke.webp', title: '연기 · 가스 감지기', sub: '무선 · 배선 공사 최소' },
];
const GATEWAY_LINES = ['이벤트 수집: 열화상 · 불꽃 · 연기 · 가스', '사이렌 · 피난 조명 · 전원 차단 즉시 실행', '이벤트 시 15초 영상 녹화 → NVR'];
const OUTPUTS: { y: number; color: string; arrow: string; title: ReactNode; desc: string }[] = [
  { y: 206, color: BLUE, arrow: 'arrow-blue', title: '관리자 · 담당자 앱', desc: '화재 · 이상 온도 즉시 푸시' },
  { y: 328, color: ORANGE, arrow: 'arrow-orange', title: '방재실 관제 화면', desc: '도면 위 감지기 상태 · 경보 이력' },
  { y: 450, color: RED, arrow: 'arrow-red', title: '(시옷) 자동 대응', desc: '사이렌 · 피난 조명 · 전원 차단' },
];

function DualFlow() {
  return (
    <svg
      viewBox="54 167 1158 400"
      className="block h-auto w-full"
      role="img"
      aria-label="2중 감시 흐름도: ① 3in1 화재감지 카메라 · 열화상 카메라 · 연기 · 가스 감지기의 이벤트가 ② 시옷 게이트웨이로 모이고, MQTT로 ④ 시옷 클라우드에 올라가 관리자 · 담당자 앱, 방재실 관제 화면, 시옷 자동 대응(사이렌 · 피난 조명 · 전원 차단)으로 전달됨. 불꽃 감지 신호는 접점으로 ③ 소방 수신기(기존 설비)에 화재 신호로 직접 전달됨"
    >
      <rect x={55.6} y={168.6} width={620.8} height={396.8} rx={15.4} fill="none" stroke="#93a1a7" strokeWidth={1.2} strokeDasharray="4 3" />
      <rect x={69} y={180} width={250} height={34} fill={TEAL} />
      <T x={194} cy={197.1} s={14} c="#fff" a="middle">① 현장 화재 감지</T>
      {SOURCES.map((r, i) => {
        const y = 214 + i * 108;
        return (
          <g key={r.title}>
            <rect x={69} y={y} width={250} height={100} fill="#f5f8f9" />
            <Fit n={r.n} x={78} y={y + 19} w={62} fit="meet" mul />
            <T x={152} cy={y + 35.1} s={14}>{r.title}</T>
            <T x={152} cy={y + 57.5} s={11.5} c={TEAL}>{r.sub}</T>
            <rect x={319} y={y + 49} width={26} height={2} fill={CYAN} />
          </g>
        );
      })}
      <rect x={344} y={263} width={2} height={237} fill={CYAN} />
      <rect x={345} y={304} width={37} height={2} fill={CYAN} />
      <Fit n="arrow-teal" x={382} y={301} w={8} />
      <T x={352} cy={293.5} s={9.5} c={MUTED}>이벤트</T>
      <rect x={345} y={498} width={37} height={2} fill={RED} />
      <Fit n="arrow-red" x={382} y={495} w={8} />
      <T x={352} cy={487.5} s={9.5} c={RED}>접점</T>

      <rect x={391} y={256.5} width={268} height={119} rx={11} fill="#fff" stroke={TEAL} strokeWidth={2} />
      <T x={408} cy={283.25} s={15} c={TEAL}>②</T>
      <Siot x={426.75} y={276.35} h={12.3} c={TEAL} />
      <T x={475.22} cy={283.25} s={15} c={TEAL}>(시옷) 게이트웨이</T>
      <Fit n="icon-server" x={622} y={271.5} w={22} />
      <rect x={408} y={297.5} width={234} height={1} fill="#dde5e8" />
      {GATEWAY_LINES.map((t, i) => <T key={t} x={408} cy={312 + i * 20} s={11.5} c={BODY} w={400}>{`·  ${t}`}</T>)}

      <rect x={390.75} y={466.25} width={268.5} height={65.5} rx={11.25} fill="#fbeceb" stroke={CYAN} strokeWidth={1.5} />
      <T x={405.5} cy={490.1} s={14} c={RED}>③ 소방 수신기 (기존 설비)</T>
      <T x={405.5} cy={510.5} s={11.5} c={BODY} w={400}>불꽃 감지 신호 → 화재 신호 직접 전달</T>

      <rect x={660} y={329} width={52} height={2} fill={CYAN} />
      <Fit n="arrow-teal" x={712} y={326} w={8} />
      <T x={670} cy={318.5} s={9.5} c={MUTED}>MQTT</T>
      <circle cx={800} cy={330} r={80} fill="#cdebee" />
      <circle cx={800} cy={330} r={56} fill={CYAN} fillOpacity={0.18} />
      <T x={722} cy={321.1} s={14} c={CYAN}>④</T>
      <Siot x={739} y={315} h={11} c={INK} />
      <T x={785.35} cy={321.1} s={14} c={CYAN}>(시옷) 클라우드</T>
      <T x={800} cy={344.5} s={10} c={BODY} w={400} a="middle">알림 · 이력 · 자동화</T>

      <rect x={880} y={329} width={25} height={2} fill={CYAN} />
      <rect x={904} y={241} width={2} height={246} fill={CYAN} />
      {OUTPUTS.map((o, i) => (
        <g key={o.desc}>
          <rect x={905} y={o.y + 35} width={17} height={2} fill={o.color} />
          <Fit n={o.arrow} x={922} y={o.y + 32} w={8} />
          <rect x={930.75} y={o.y + 0.75} width={279.5} height={70.5} rx={11.25} fill="#fff" stroke={o.color} strokeWidth={1.5} />
          {i === 2 ? <Siot x={947.5} y={o.y + 20.26} h={11.48} c={RED} /> : null}
          <T x={i === 2 ? 992.74 : 947.5} cy={o.y + 26.6} s={14} c={o.color}>{o.title}</T>
          <T x={947.5} cy={o.y + 48} s={11.5} c={BODY} w={400}>{o.desc}</T>
        </g>
      ))}
    </svg>
  );
}

function FlowSlide() {
  return (
    <div>
      {/* 흐름도 viewBox x 54~1212 = 본문 −15~1143 — 데스크톱은 1:1 */}
      <Wide minWidth={720} className="lg:-ml-[15px] lg:w-[1158px]">
        <DualFlow />
      </Wide>
      <Banner className="mt-[22px] lg:mt-[35px]">
        <SiotWord h={13.12} c="#fff">(시옷) 경로와 소방 경로를 따로:</SiotWord> 한쪽이 멈춰도 다른 쪽이 지키는 2중 감시
      </Banner>
    </div>
  );
}

/* ══ 07 설치 위치 ═══════════════════════════════ */

const PLACES: [string, string][] = [
  ['지하주차장 · 전기차 충전구역', '3in1 카메라: 배터리 과열 · 불꽃 동시 감시'],
  ['전기실 · 기계실 · 발전기실', '열화상 카메라: 배전반 · 모터 과열 사전 감지'],
  ['공용 복도 · 계단 · 세대', '연기 감지기: 무선 설치, 경보 + 앱 알림'],
  ['주방 · 보일러실 · 가스 설비', '가스 감지기: 누출 경보 + 전열기 전원 차단'],
  ['물류 창고 · 적재 공간', '열화상 · 불꽃 감지: 넓은 공간 상시 감시'],
  ['방화문 · 피난 동선', '방화문 센서 · 사이렌: 열림 감시 · 피난 조명'],
];
const BASE_SETUP: [string, ReactNode][] = [
  ['감지', '3in1 카메라 · 열화상 · 연기 · 가스 감지기'],
  ['연동', <>소방 수신기 접점 · <SiotWord h={10.25} c={INK}>(시옷) 게이트웨이</SiotWord></>],
  ['경보', '사이렌 · 피난 조명 · 전원 차단 자동화'],
  ['알림', '관리자 · 담당자 앱 푸시 · 알림톡'],
];

function PlaceSlide() {
  return (
    <div className="lg:leading-[1.2]">
      <div className="grid gap-[14px] lg:grid-cols-[766fr_375fr] lg:gap-px">
        <ol className="grid gap-[14px] sm:grid-cols-2">
          {PLACES.map(([t, d], i) => (
            <li key={t} className="flex gap-4 rounded-xl bg-[#f5f8f9] p-5 lg:h-[124px]">
              <span className="text-[24px] font-bold" style={{ color: CYAN }}>{String(i + 1).padStart(2, '0')}</span>
              <div className="min-w-0 space-y-1.5">
                <h4 className="text-[16px] font-bold break-keep" style={{ color: INK }}>{t}</h4>
                <p className="text-[12.5px] leading-[1.55] break-keep" style={{ color: BODY }}>{d}</p>
              </div>
            </li>
          ))}
        </ol>
        <section className="rounded-xl border-[1.5px] border-[#008c99] bg-[#eaf6f7] p-[22.5px]">
          <div className="flex items-center gap-2.5">
            <Image src={src('icon-server')} alt="" width={24} height={24} />
            <h4 className="text-[17px] font-bold" style={{ color: TEAL }}>기본 구성 (안)</h4>
          </div>
          <div className="mt-3 h-px bg-[#c3dfe2]" />
          <dl className="mt-3 space-y-3 text-[12.5px]">
            {BASE_SETUP.map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <dt className="w-14 shrink-0 font-bold" style={{ color: TEAL }}>{k}</dt>
                <dd className="break-keep" style={{ color: INK }}>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <Banner>위험 구역은 정밀하게, 나머지는 무선으로 넓게: 공사는 최소, 감시는 빈틈없이</Banner>
    </div>
  );
}

/* ══ 08 대응 시나리오 ════════════════════════════ */

const SCENARIO: { title: string; chip: ReactNode; color: string; img?: [string, string]; icon?: string; lines: [string, string] }[] = [
  { title: '평상시 감시', chip: '열화상 · 연기 감지', color: TEAL, img: ['cam-3in1.webp', '3in1 화재감지 카메라'], lines: ['온도 · 불꽃 상시 감시', '방화문 열림 감시'] },
  { title: '이상 온도 감지', chip: '열화상 카메라', color: ORANGE, img: ['dev-thermal.webp', '열화상 카메라'], lines: ['설정 온도 초과 → 주의 알림', '영역 설정으로 오탐 차단'] },
  { title: '화재 판정 · 경보', chip: '3in1 · 소방 수신기', color: RED, img: ['dev-siren.webp', '사이렌'], lines: ['불꽃 감지 → 수신기 전달', '사이렌 · 조명 · 전원 차단'] },
  { title: '전파 · 확인', chip: <SiotWord h={9.43} c={BLUE}>(시옷) · 관리자 앱</SiotWord>, color: BLUE, icon: 'icon-phone', lines: ['관리자 · 담당자 동시 알림', '현장 확인 후 경보 해제'] },
  { title: '사후 기록', chip: '관제 화면 · NVR', color: CYAN, icon: 'icon-monitor', lines: ['경보 이력 자동 기록', '15초 녹화로 원인 확인'] },
];

function ScenarioSlide() {
  return (
    <div className="lg:leading-[1.2]">
      <ol className="grid gap-[14px] sm:grid-cols-2 lg:grid-cols-5 lg:gap-[35.5px]">
        {SCENARIO.map((s, i) => (
          <li key={s.title} className="relative flex flex-col gap-2.5 rounded-xl bg-[#f5f8f9] p-[18px] lg:h-[400px]">
            <span className="text-[12px] font-bold" style={{ color: CYAN }}>STEP {i + 1}</span>
            <h4 className="text-[18px] font-bold break-keep" style={{ color: INK }}>{s.title}</h4>
            <Pill color={s.color}>{s.chip}</Pill>
            {/* 그림 자리(164×120)만 두고 흰 네모 칸은 없앴다 — 흰 바탕 사진은 multiply로 카드 회색에 녹인다 */}
            <div className="relative h-[120px]">
              {s.img ? (
                <div className="absolute inset-2">
                  <Image src={src(s.img[0])} alt={s.img[1]} fill unoptimized sizes="148px" className="object-contain mix-blend-multiply" />
                </div>
              ) : (
                <Image src={src(s.icon!)} alt="" width={56} height={56} className="absolute top-8 left-1/2 -translate-x-1/2" />
              )}
            </div>
            <ul className="space-y-2.5 text-[12.5px] leading-[1.5] break-keep" style={{ color: BODY }}>
              {s.lines.map((t) => <li key={t}>·&nbsp;&nbsp;{t}</li>)}
            </ul>
            {i < SCENARIO.length - 1 ? (
              <span aria-hidden="true" className="absolute top-1/2 left-[calc(100%+2px)] hidden h-2 w-8 -translate-y-1/2 items-center lg:flex">
                <span className="h-0.5 w-6" style={{ background: CYAN }} />
                <Image src={src('arrow-teal')} alt="" width={8} height={8} />
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <Banner>사람이 없어도 순서는 그대로: 감지 · 판정 · 전파 · 기록이 자동으로</Banner>
    </div>
  );
}

/* ══ 09 기존 감지기와 비교 ═══════════════════════ */

const VERSUS: [string, string][] = [
  ['설정 온도 감지로 화재 위험 사전 감지', '불길 확산 후에야 작동'],
  ['초기 진압 + 사전 예방', '초기 진압 어려움'],
  ['영상으로 화재 원인 규명', '원인 규명 불가'],
  ['영상으로 정상 작동 확인', '작동 여부 확인 불가'],
  ['연기 투과 · 인명 구조 모니터링', '내부 상황 확인 불가'],
  ['영역 설정으로 오탐 방지', '오탐 빈번'],
];

function CompareSlide() {
  const last = VERSUS.length - 1;
  return (
    <div className="lg:leading-[1.2]">
      <div className="grid items-start gap-x-[21px] gap-y-8 lg:grid-cols-[710fr_411fr]">
        <div>
          <div className="grid grid-cols-[349fr_361fr] items-center">
            <h4 className="flex flex-col gap-1 pl-2 text-[15px] font-bold sm:flex-row sm:items-center sm:gap-2.5 sm:pl-10" style={{ color: CYAN }}>
              <Image src={src('cam-3in1.webp')} alt="" width={64} height={64} unoptimized className="h-16 w-16 object-contain sm:mx-7" />
              열화상 감지기
            </h4>
            <h4 className="flex flex-col gap-1 pl-3 text-[15px] font-bold text-[#5a666b] sm:flex-row sm:items-center sm:gap-2.5 sm:pl-[46px]">
              <Image src={src('legacy.webp')} alt="" width={240} height={94} unoptimized className="h-auto w-[120px] max-w-full" />
              기존 감지기
            </h4>
          </div>
          <ul className="mt-2">
            {VERSUS.map(([a, b], i) => (
              <li key={a} className={`grid grid-cols-[349fr_361fr] text-[13px] leading-[1.45] break-keep lg:leading-[1.2] ${i < last ? 'border-b border-[#d5e3e5]' : ''}`}>
                <span
                  className={`flex items-start gap-2.5 bg-[#cdebee]/60 pr-2 pl-4 font-bold ${i === 0 ? 'rounded-t-xl pt-4' : 'pt-3'} ${i === last ? 'rounded-b-xl pb-[35px] lg:pb-[38px]' : 'pb-[25px] lg:pb-[27px]'}`}
                  style={{ color: INK }}
                >
                  <Image src={src('dot-teal')} alt="" width={10} height={10} className="mt-1 shrink-0 lg:mt-1.5" />
                  {a}
                </span>
                <span className={`flex items-start gap-2.5 pr-2 pl-[22px] text-[#5a666b] ${i === 0 ? 'pt-4' : 'pt-3'}`}>
                  <Image src={src('dot-hollow')} alt="" width={10} height={10} className="mt-1 shrink-0 lg:mt-1.5" />
                  {b}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <figure>
          <Image
            src={src('install.webp')}
            alt="설치 사례 사진: 지하주차장 전기차 충전구역 천장에 단 화재감지 카메라, 현장 제어함, 관제 PC의 열화상 · 영상 화면"
            width={822}
            height={740}
            unoptimized
            className="block h-auto w-full rounded-[14px]"
          />
          <figcaption className="mt-2.5 text-[12px] font-bold" style={{ color: INK }}>설치 사례: 기업 본사 전기차 충전소</figcaption>
        </figure>
      </div>
      <Banner className="mt-[22px] lg:mt-[30px]">선택이 아닌 필수가 되는 화재 초기 감지</Banner>
    </div>
  );
}

/* ══ 10 관리자 앱 ═══════════════════════════════ */

/** 앱 화면 예시(글로 그린 화면) — 190×392 폰 틀 */
function AppPhone({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-[392px] w-[190px] shrink-0 rounded-[30px] bg-[#0e1519]">
      <div className="absolute inset-[7px] flex flex-col gap-2.5 overflow-hidden rounded-[24px] bg-white px-3.5 pt-4 pb-3.5 leading-[1.2]">
        <div className="flex justify-between font-bold">
          <span className="text-[9.5px]" style={{ color: INK }}>9:41</span>
          <span className="text-[8.5px]" style={{ color: MUTED }}>FIRE WATCH</span>
        </div>
        {children}
      </div>
      <Image src={src('iphone-frame')} alt="" width={193} height={392} className="absolute top-0 -left-[0.83%] h-full w-[101.66%] max-w-none" />
    </div>
  );
}

const APP_FEATURES: [string, string][] = [
  ['실시간 화재 알림', '불꽃 · 이상 온도 · 연기 · 가스 감지 즉시 푸시'],
  ['위치 · 감지 유형 표시', '구역 · 감지기 · 온도까지 한 화면에'],
  ['담당자 동시 전파', '관리자 · 방재실 · 담당자 그룹 동시 알림'],
  ['원격 대응', '사이렌 정지 · 조명 ON · 전원 차단 원격 제어'],
];

function AppSlide() {
  return (
    <div className="lg:leading-[1.2]">
      <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
        <div className="relative">
          <div className="flex flex-wrap justify-center gap-4 rounded-xl bg-[#eaf6f7] px-4 py-4 lg:justify-start lg:py-1 lg:pr-[7px] lg:pl-[17px]">
            <AppPhone>
              <p className="text-[15px] font-bold" style={{ color: INK }}>화재 경보</p>
              <p className="text-[10px]" style={{ color: BODY }}>B2 충전구역 · 3in1 카메라 #3</p>
              <div className="flex flex-col items-center gap-2 rounded-xl bg-[#f5f8f9] p-3">
                <Image src={src('alarm')} alt="" width={118} height={118} />
                <p className="text-[9.5px]" style={{ color: BODY }}>불꽃 감지 · 87°C</p>
              </div>
              <p className="text-center text-[10px] font-bold" style={{ color: TEAL }}>14:02:11 · 소방 수신기 전달</p>
              <p className="rounded-[10px] border-[1.2px] px-2.5 py-[9px] text-center text-[10.5px] font-bold" style={{ color: TEAL, borderColor: TEAL }}>현장 확인 완료</p>
            </AppPhone>
            <AppPhone>
              <p className="text-[15px] font-bold" style={{ color: INK }}>감지 현황</p>
              <div className="flex flex-col gap-1.5 rounded-xl bg-[#f5f8f9] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold" style={{ color: INK }}>B2 충전구역</span>
                  <span className="rounded-full bg-[#fbeceb] px-2 py-[3px] text-[10px] font-bold" style={{ color: RED }}>경보</span>
                </div>
                <p className="text-[9.5px]" style={{ color: BODY }}>열화상 87°C · 14:02 감지</p>
                <span className="h-1.5 overflow-hidden rounded-[3px] bg-[#dde5e8]">
                  <span className="block h-full w-[124px] max-w-full rounded-[3px]" style={{ background: RED }} />
                </span>
                <div className="flex items-center justify-between">
                  <span className="text-[9.5px]" style={{ color: BODY }}>설정 온도</span>
                  <span className="text-[11px] font-bold" style={{ color: TEAL }}>60°C</span>
                </div>
              </div>
              <p className="rounded-[10px] p-2.5 text-center text-[11px] font-bold text-white" style={{ background: TEAL }}>사이렌 정지</p>
              <div className="flex flex-col gap-[3px] rounded-[10px] bg-[#eef0fb] p-2.5">
                <p className="text-[9px] font-bold" style={{ color: BLUE }}>알림 · 14:02</p>
                <p className="text-[10px] break-keep" style={{ color: INK }}>B2 충전구역 불꽃 감지, 담당자 3명 전파</p>
              </div>
            </AppPhone>
          </div>
          <p className="mt-1 text-[10px] lg:absolute lg:top-[404px] lg:mt-0" style={{ color: MUTED }}>※ 예시 화면</p>
        </div>
        <ol className="grid gap-x-2.5 gap-y-5 sm:grid-cols-2">
          {APP_FEATURES.map(([t, d], i) => (
            <li key={t} className="flex flex-col justify-center gap-2 rounded-xl bg-[#f5f8f9] p-5 lg:h-[190px]">
              <div className="flex items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: BLUE }}>{i + 1}</span>
                <h4 className="text-[16px] font-bold break-keep" style={{ color: INK }}>{t}</h4>
              </div>
              <p className="text-[12.5px] leading-[1.55] break-keep" style={{ color: BODY }}>{d}</p>
            </li>
          ))}
        </ol>
      </div>
      <Banner>알림은 사람에게, 경보는 현장에: 관리자가 자리에 없어도 먼저 움직이는 앱</Banner>
    </div>
  );
}

/* ══ 11 관제 화면 ═══════════════════════════════ */

const WEB_MENU = ['대시보드', '도면 · 위치', '감지기 관리', '경보 이력', '자동화 규칙', '담당자 · 알림', '점검 · 리포트'];
const WEB_KPI: [string, string, string][] = [['감시 감지기', '24대', TEAL], ['오늘 경보', '1건', RED], ['주의', '2건', ORANGE], ['통신 점검', '1대', INK]];
const STATE = { 경보: ['#fbeceb', RED], 주의: ['#fbecd6', ORANGE], 정상: ['#cdebee', TEAL] } as const;
const WEB_ROWS: [string, string, string, string, keyof typeof STATE][] = [
  ['B2 충전구역', '3in1 #3', '불꽃 · 87°C', '14:02', '경보'],
  ['전기실', '열화상 #1', '55°C', '13:58', '주의'],
  ['2F 복도', '연기 #12', '정상', '13:40', '정상'],
  ['1F 주방', '가스 #2', '정상', '13:40', '정상'],
  ['3F 계단', '방화문 #5', '열림', '13:31', '주의'],
];
const WEB_COLS = 'grid grid-cols-[110fr_90fr_80fr_90fr_minmax(36px,auto)] lg:grid-cols-[110px_90px_80px_90px_auto] items-center gap-2 px-2.5 py-[7px] text-[10px]';
const WEB_FEATURES: [string, string][] = [
  ['도면 위 감지기 위치', '층별 도면에서 경보 위치 즉시 확인'],
  ['실시간 상태 · 경보 이력', '정상 · 주의 · 경보 · 통신 끊김 상태 표시'],
  ['자동화 규칙 설정', '감지 → 사이렌 · 조명 · 전원 차단 · 15초 녹화'],
  ['점검 · 리포트', '감지기 배터리 · 통신 점검, 월간 경보 리포트'],
];

function WebSlide() {
  return (
    <div className="lg:leading-[1.2]">
      <div className="grid items-start gap-6 lg:grid-cols-[690fr_428fr]">
        <Wide minWidth={600}>
          <div className="overflow-hidden rounded-[10px] border border-[#dde5e8] bg-white leading-[1.2] lg:flex lg:h-[400px] lg:flex-col">
            <div className="relative h-[29px] bg-[#f5f8f9]" aria-hidden="true">
              {['dot-red', 'dot-yellow', 'dot-green'].map((d, i) => (
                <Image key={d} src={src(d)} alt="" width={9} height={9} className="absolute top-[9px]" style={{ left: 11 + i * 14 }} />
              ))}
              <span className="absolute top-[5px] left-[69px] rounded-full bg-white px-3 py-[3px] text-[9.5px]" style={{ color: MUTED }}>화재 감시 · admin</span>
            </div>
            <div className="flex lg:flex-1">
              <div className="flex w-[132px] shrink-0 flex-col gap-1 bg-[#0e1519] px-2.5 py-3.5">
                <p className="mb-3 text-[11px] font-bold text-white">FIRE WATCH</p>
                {WEB_MENU.map((m, i) => (
                  <p key={m} className={`rounded-md px-2.5 py-[7px] text-[10.5px] ${i === 0 ? 'font-bold text-white' : 'text-[#b8c4c9]'}`} style={i === 0 ? { background: TEAL } : undefined}>
                    {m}
                  </p>
                ))}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px] font-bold" style={{ color: INK }}>대시보드</p>
                  <p className="rounded-md px-2.5 py-[5px] text-[9.5px] font-bold text-white" style={{ background: TEAL }}>사이렌 정지 · 경보 해제</p>
                </div>
                <div className="flex gap-2">
                  {WEB_KPI.map(([k, v, c]) => (
                    <div key={k} className="flex min-w-0 flex-1 flex-col gap-1 rounded-lg bg-[#f5f8f9] p-2.5">
                      <span className="text-[9.5px]" style={{ color: BODY }}>{k}</span>
                      <span className="text-[17px] font-bold" style={{ color: c }}>{v}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[11.5px] font-bold" style={{ color: INK }}>실시간 감지 현황</p>
                <div className="overflow-hidden rounded-md border border-[#dde5e8]">
                  <div className={`${WEB_COLS} bg-[#f5f8f9] font-bold`} style={{ color: BODY }}>
                    <span>구역</span>
                    <span>감지기</span>
                    <span>측정값</span>
                    <span>시각</span>
                    <span>상태</span>
                  </div>
                  {WEB_ROWS.map(([zone, dev, val, time, st]) => (
                    <div key={dev} className={WEB_COLS} style={{ color: INK }}>
                      <span>{zone}</span>
                      <span>{dev}</span>
                      <span>{val}</span>
                      <span>{time}</span>
                      <span className="justify-self-start rounded-full px-2 py-[3px] font-bold" style={{ background: STATE[st][0], color: STATE[st][1] }}>{st}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[9px]" style={{ color: MUTED }}>※ 예시 화면</p>
              </div>
            </div>
          </div>
        </Wide>
        <ol className="space-y-2.5">
          {WEB_FEATURES.map(([t, d], i) => (
            <li key={t} className="flex min-h-[92px] items-center gap-3.5 rounded-xl bg-[#f5f8f9] px-[18px] py-3.5 lg:h-[92px]">
              <span className="grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white" style={{ background: ORANGE }}>{i + 1}</span>
              <span className="min-w-0 space-y-[3px]">
                <h4 className="text-[15px] font-bold break-keep" style={{ color: INK }}>{t}</h4>
                <span className="block text-[12px] break-keep" style={{ color: BODY }}>{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <Banner>
        관제 화면 + <SiotWord h={13.12} c="#fff">(시옷) 통합관제:</SiotWord> 화재 감시와 건물 설비를 같은 계정으로 관리
      </Banner>
    </div>
  );
}

/* ══ 12 구축 범위 · 일정 ════════════════════════ */

const SCOPE: { title: ReactNode; key: string; color: string; items: ReactNode[] }[] = [
  { key: 'hw', title: '하드웨어', color: TEAL, items: ['3in1 화재감지 카메라 · 열화상', '연기 · 가스 감지기 · 사이렌'] },
  { key: 'fire', title: '소방 연동', color: CYAN, items: ['소방 수신기 접점 연동', '수신기 연동 시험 · 확인'] },
  { key: 'sw', title: '소프트웨어', color: BLUE, items: ['관리자 앱 (iOS · Android)', '관제 화면 · 도면 등록'] },
  {
    key: 'siot', title: <SiotWord h={13.12} c={INK}>(시옷) 플랫폼</SiotWord>, color: ORANGE,
    items: [<SiotWord key="gw" h={9.84} c={BODY}>(시옷) 게이트웨이</SiotWord>, '경보 · 조명 · 전원 자동화 규칙'],
  },
];
const PLAN: [ReactNode, number, number, string][] = [
  ['현장 실사 · 설계', 0, 1, TEAL],
  ['감지기 · 카메라 설치 · 배선', 1, 3, BLUE],
  ['소방 수신기 연동 · 시험', 3, 2, CYAN],
  [<SiotWord key="auto" h={10.25} c={INK}>(시옷) 자동화 · 관제 화면 구성</SiotWord>, 2, 4, TEAL],
  ['오탐 튜닝 · 시험 가동', 5, 2, ORANGE],
  ['교육 · 운영 전환', 7, 1, RED],
];
const WEEKS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
const GANTT = 'grid grid-cols-[230fr_repeat(8,114fr)] items-center';

function ScopeSlide() {
  return (
    <div className="lg:leading-[1.2]">
      <ul className="grid gap-[14px] sm:grid-cols-2 lg:grid-cols-4">
        {SCOPE.map((s) => (
          <li key={s.key} className="flex flex-col gap-1.5 rounded-xl bg-[#f5f8f9] px-[18px] py-3.5 lg:h-[150px]">
            <span className="h-[3px] w-7" style={{ background: s.color }} />
            <h4 className="text-[16px] font-bold" style={{ color: INK }}>{s.title}</h4>
            <ul className="space-y-1.5 text-[12px]" style={{ color: BODY }}>
              {s.items.map((t, i) => <li key={i}>·&nbsp;&nbsp;{t}</li>)}
            </ul>
          </li>
        ))}
      </ul>
      <div className="mt-[14px]">
        <Wide minWidth={640}>
          <div className={`${GANTT} h-[26px] rounded-md bg-[#f5f8f9] text-[11.5px] font-bold`} style={{ color: BODY }}>
            <span className="pl-3.5">진행 단계 (안)</span>
            {WEEKS.map((w) => <span key={w} className="text-center">{w}</span>)}
          </div>
          <div className="relative pt-1">
            {PLAN.map(([label, start, span, color], i) => (
              <div key={i} className={`${GANTT} h-[30px] ${i % 2 ? 'bg-[#fafcfc]' : ''}`}>
                <span className="pl-3.5 text-[12.5px] font-medium whitespace-nowrap" style={{ color: INK }}>{label}</span>
                <span className="mx-1 h-3.5 rounded-[7px]" style={{ gridColumn: `${start + 2} / span ${span}`, background: color }} />
              </div>
            ))}
            <div aria-hidden="true" className={`${GANTT} pointer-events-none absolute inset-0 items-stretch`}>
              <span />
              {WEEKS.map((w, i) => <span key={w} className={`border-l border-[#dde5e8] ${i === WEEKS.length - 1 ? 'border-r' : ''}`} />)}
            </div>
          </div>
          <p className="grid grid-cols-[230fr_912fr] pt-1 text-[10px]" style={{ color: MUTED }}>
            <span />
            <span>※ 일정은 현장 확인 후 협의</span>
          </p>
        </Wide>
      </div>
      <Banner className="mt-[22px] lg:mt-[40px]">설계 · 설치 · 연동 · 운영까지 지에스엘티 한 곳에서 원스톱으로</Banner>
    </div>
  );
}

/** fire-detection 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문 */
export const SLIDES: Record<string, ComponentType> = {
  '515:23767': ProblemSlide,
  '202:87': LawSlide,
  '202:85': SystemSlide,
  '515:23832': ArchSlide,
  '515:24036': FlowSlide,
  '515:24160': PlaceSlide,
  '515:24228': ScenarioSlide,
  '202:86': CompareSlide,
  '515:24306': AppSlide,
  '515:24375': WebSlide,
  '515:24502': ScopeSlide,
};
