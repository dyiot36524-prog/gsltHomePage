import Image from 'next/image';
import { Fragment } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { BODY, INK, Note, SwipeHint, TEAL, Txt, Wide, slideAssets } from './kit';

/**
 * 호텔 스마트룸 제안서 장표 12~21장(Figma P04-20-12~21)을 그림 대신 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 좌표·색·글자 크기는 장표(1280×720) 값 그대로. 그래프·객실 그림은 SVG(viewBox = 장표 좌표), 카드·목록·표는 HTML.
 * 그림 조각은 img/solutions/slides/hotel-smart-room/ui2/ — 휴대폰·관제·태블릿 화면은 장표에서 뽑아 표시 크기 2배 안팎 webp로 줄여 두었다.
 */

const { src, Pic } = slideAssets('hotel-smart-room/ui2');

/* ══ 공통 ══════════════════════════════════════ */

/** 청록 번호 원(30px) + 제목 */
function NumTitle({ n, size = 21, children }: { n: number; size?: number; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-[30px] shrink-0 place-items-center rounded-full text-[15px] font-bold text-white" style={{ background: TEAL }}>{n}</span>
      <h4 className="leading-[1.2] font-bold tracking-[-0.01em] break-keep" style={{ color: INK, fontSize: size }}>{children}</h4>
    </div>
  );
}

/** 옅은 청록 칩(27px) */
function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((t) => <li key={t} className="rounded-full bg-[#e3f3f6] px-[11px] py-1 text-base leading-[19px] font-bold" style={{ color: TEAL }}>{t}</li>)}
    </ul>
  );
}

type PhoneSize = { w: number; h: number; r: number; i: number; sr: number; shadow?: string; frame?: string };
const PHONE_LG: PhoneSize = { w: 194, h: 396.595, r: 31.924, i: 6.14, sr: 27.013, shadow: '0 9.823px 24.557px #0d33402e' };
const PHONE_SM: PhoneSize = { w: 116.92, h: 239.02, r: 19.24, i: 3.7, sr: 16.28, shadow: '0 5.92px 14.8px #0d33402e' };
const PHONE_ALERT: PhoneSize = { w: 149.521, h: 312, r: 22.927, i: 4.98, sr: 17.444, frame: 'iphone-frame-alerts' };

/** 휴대폰 — 검은 본체 + 화면 그림 + iPhone 테두리(SVG) */
function Phone({ size, screen, alt }: { size: PhoneSize; screen: string; alt: string }) {
  const { w, h, r, i, sr, shadow, frame = 'iphone-frame' } = size;
  return (
    <div className="relative shrink-0 bg-[#191f28]" style={{ width: w, height: h, borderRadius: r, boxShadow: shadow }}>
      <div className="absolute overflow-hidden bg-[#f2f4f5]" style={{ inset: i, borderRadius: sr }}>
        <Image src={src(screen)} alt={alt} fill unoptimized className="object-cover object-top" />
      </div>
      <Image src={src(frame)} alt="" width={Math.round(w * 1.0166)} height={Math.round(h)} className="absolute top-0 -left-[0.83%] h-full w-[101.66%] max-w-none" />
    </div>
  );
}

/* ══ 12·13 시나리오(자동화 없이 ↔ 시옷 자동 동작) ══════════ */

function Situation({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <p className="flex min-h-9 flex-wrap items-center gap-y-1 rounded-[18px] bg-[#f2f6f7] px-[18px] py-1.5 text-[15px] break-keep" style={{ color: INK }}>
      <Image src={src(icon)} alt="" width={18} height={18} className="mr-2 shrink-0" />
      <b style={{ color: TEAL }}>상황</b>
      <span aria-hidden="true" className="mr-[13px] ml-[18px] h-4 w-px bg-[#c9d6da]" />
      <span className="min-w-0 flex-1">{children}</span>
    </p>
  );
}

/** 비교 장면 — 바닥 띠(아래 80px) 위에 결과 띠가 놓인다. gap은 그림과 결과 띠 사이(장표 기본 26px) */
function Panel({ after, result, gap = 'mb-[26px]', children }: { after?: boolean; result: string; gap?: string; children: ReactNode }) {
  return (
    <section className={`relative flex flex-col overflow-hidden rounded-2xl lg:h-[280px] ${after ? 'bg-[#eaf5f7]' : 'bg-[#fbf2e2]'}`}>
      <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-20 border-t-[1.5px] ${after ? 'border-[#bfdce2] bg-[#d9ecef]' : 'border-[#dccbaa] bg-[#efe2c8]'}`} />
      <h4
        className={`relative mx-[14px] mt-3 inline-flex w-fit items-center gap-[5px] rounded-full px-3 py-[5px] text-sm leading-[17px] font-bold ${after ? 'text-white' : 'bg-[#f8edd6] text-[#9a6a12]'}`}
        style={after ? { background: TEAL } : undefined}
      >
        {after ? (
          <>
            <Image src={src('siot-white')} alt="SIOT" width={47} height={12} className="h-3 w-auto" />
            (시옷) 자동 동작
          </>
        ) : '자동화 없이'}
      </h4>
      <div className={`relative mt-[9px] px-[14px] ${gap}`}>{children}</div>
      <p
        className={`relative mx-[14px] mt-auto mb-[14px] flex min-h-10 items-center gap-2.5 rounded-[10px] px-[14px] py-2 text-[14.5px] leading-snug font-bold break-keep ${after ? 'text-white' : 'bg-[#f6e4da] text-[#b8441a]'}`}
        style={after ? { background: TEAL } : undefined}
      >
        <Image src={src(after ? 'icon-leaf-white' : 'icon-x')} alt="" width={18} height={18} className="shrink-0" />
        {result}
      </p>
    </section>
  );
}

function CompareArrow() {
  return (
    <span
      aria-hidden="true"
      className="relative z-10 -my-2 grid size-10 rotate-90 place-items-center justify-self-center rounded-full border-[1.5px] bg-white shadow-[0_3px_5px_#0d33401a] lg:my-0 lg:mt-[120px] lg:rotate-0 lg:self-start"
      style={{ borderColor: TEAL }}
    >
      <Image src={src('arrow-compare')} alt="" width={20} height={20} />
    </span>
  );
}

type Step = { icon: string; k: string; title: string; note: string };

/** 감지 → 판단 → 동작 → 결과 */
function Steps({ steps }: { steps: Step[] }) {
  return (
    <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-[34px]">
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <li
            key={s.k}
            className={`relative min-h-[66px] rounded-xl border pt-[10.5px] pr-[13px] pb-3 pl-3 ${last ? 'border-transparent' : 'border-[#e3eaec] bg-white'}`}
            style={last ? { background: TEAL } : undefined}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-2 text-[11.5px] leading-[14px]">
              <span className="flex items-center gap-1.5 font-bold" style={{ color: last ? '#ffffffe6' : TEAL }}>
                <Image src={src(s.icon)} alt="" width={15} height={15} />
                {s.k}
              </span>
              <span style={{ color: last ? '#ffffffd9' : BODY }}>{s.note}</span>
            </div>
            <p className="mt-[3.5px] text-[15px] leading-[18px] font-bold tracking-[-0.01em] break-keep" style={{ color: last ? '#fff' : INK }}>{s.title}</p>
            {last ? null : <Image src={src('arrow-step')} alt="" width={18} height={18} className="absolute top-[20px] -right-[27px] hidden lg:block" />}
          </li>
        );
      })}
    </ol>
  );
}

/** 침대·에어컨 객실 그림(장표 좌표 14~236 × 48~200) */
function Bedroom({ after }: { after?: boolean }) {
  const c = after
    ? { temp: TEAL, base: '#cfe6eb', edge: '#c9d6da', head: '#9fb0b7', pillow: '#eef3f5' }
    : { temp: '#2f7fb5', base: '#e6d8be', edge: '#cfc2a8', head: '#b8ab8f', pillow: '#f3eada' };
  return (
    <svg
      viewBox="14 48 222 152"
      overflow="visible"
      className="mx-auto block h-auto w-full max-w-[260px] sm:max-w-none"
      role="img"
      aria-label={after ? '객실 그림: 에어컨 23°C, 1시간 후 18°C → 23°C' : '객실 그림: 에어컨 18°C, 18°C 그대로'}
    >
      <rect x={25} y={53} width={168} height={34} rx={7} fill="#fff" stroke="#4d5a60" strokeWidth={2} />
      <rect x={36} y={76} width={56} height={2} fill="#c9d3d6" />
      <Pic n={after ? 'icon-snow-teal' : 'icon-snow-blue'} x={112} y={62} w={14} />
      <Txt x={145} y={60} s={17} c={c.temp}>{after ? '23°C' : '18°C'}</Txt>
      {after ? (
        <>
          <Pic n="air-weak" x={157} y={92} w={80} h={24} />
          <rect x={24} y={96} width={139} height={19} rx={9.5} fill={TEAL} />
          <Pic n="icon-clock" x={32} y={100} w={11} />
          <Txt x={47} cy={105.5} s={11} c="#fff">1시간 후 18°C → 23°C</Txt>
        </>
      ) : (
        <>
          <Pic n="cold-air" x={58} y={94} w={140} h={40} />
          <rect x={24.5} y={98.5} width={75} height={20} rx={10} fill="#fff" stroke="#c9ddec" />
          <Txt x={62} cy={108.5} s={11} c="#2f7fb5" a="middle">18°C 그대로</Txt>
        </>
      )}
      <rect x={24} y={186} width={190} height={14} rx={3} fill={c.base} />
      <rect x={32.75} y={156.75} width={180.5} height={28.5} rx={6.25} fill="#fff" stroke={c.edge} strokeWidth={1.5} />
      <rect x={24} y={136} width={10} height={64} rx={3} fill={c.head} />
      <rect x={40.5} y={144.5} width={39} height={14} rx={5.5} fill={c.pillow} stroke={c.edge} />
      <Pic n="guest" x={50} y={134} w={22} />
      <Pic n="blanket" x={72} y={128} w={140} h={30} />
    </svg>
  );
}

/** 그래프 카드(흰 바탕·그림자) */
function ChartCard({ children }: { children: ReactNode }) {
  return <div className="overflow-hidden rounded-xl bg-white shadow-[0_4px_6px_#0d26331a]">{children}</div>;
}

const TEMP_Y: [string, number][] = [['26°', 30.5], ['23°', 62.5], ['18°', 115.83]];
const HOUR_X: [string, number][] = [['설정', 43.5], ['+1시간', 111.83], ['+2시간', 193.17], ['+3시간', 265]];

function SetpointChart({ after }: { after?: boolean }) {
  return (
    <ChartCard>
      <svg
        viewBox="0 0 302 152"
        className="block h-auto w-full"
        role="img"
        aria-label={after ? '설정 온도 그래프: 처음 1시간은 18°C 설정 유지, +1시간에 롤백 23°C로 자동 변경' : '설정 온도 그래프: 설정부터 +3시간까지 18°C 그대로, 몇 시간째 18°C'}
      >
        <Txt x={14} y={10} s={11.5} c={INK}>설정 온도</Txt>
        {TEMP_Y.map(([t, y]) => <Txt key={t} x={19} y={y} s={9.5} c={BODY} w={500}>{t}</Txt>)}
        <rect x={44} y={36} width={244} height={1} fill="#eef2f4" />
        <rect x={44} y={121.33} width={244} height={1} fill="#eef2f4" />
        <Pic n="line-23" x={44} y={67} w={244} h={2} />
        <Txt x={247} y={53.5} s={9.5} c={TEAL}>롤백 23°C</Txt>
        {HOUR_X.map(([t, x]) => <Txt key={t} x={x} y={136.5} s={9} c={BODY} w={500}>{t}</Txt>)}
        <Pic n="guide-1h" x={124.33} y={32} w={2} h={95.333} />
        <Pic n={after ? 'setpoint-step' : 'setpoint-flat'} x={0} y={0} w={302} h={152} />
        {after ? (
          <>
            <rect x={133.33} y={80} width={95} height={19} rx={9.5} fill={TEAL} />
            <Txt x={180.83} cy={89.5} s={11} c="#fff" a="middle">+1시간 자동 롤백</Txt>
            <Txt x={48} y={105.33} s={9} c="#3f7f89" w={500}>1시간 설정 유지</Txt>
          </>
        ) : (
          <>
            <rect x={150} y={78} width={87} height={19} rx={9.5} fill="#f6e4da" />
            <Txt x={193.5} cy={87.5} s={11} c="#b8441a" a="middle">몇 시간째 18°C</Txt>
          </>
        )}
      </svg>
    </ChartCard>
  );
}

const ROLLBACK_STEPS: Step[] = [
  { icon: 'icon-radar', k: '1 감지', title: '설정 18°C 유지', note: '에어컨 연동 · 설정 시각' },
  { icon: 'icon-cpu', k: '2 판단', title: '1시간 이상 경과', note: '호텔 운영 기준' },
  { icon: 'icon-power', k: '3 동작', title: '23°C로 자동 롤백', note: '설정 온도 자동 변경' },
  { icon: 'icon-leaf-small', k: '4 결과', title: '장시간 과냉방 차단', note: '1시간은 투숙객 설정 그대로' },
];

function RollbackSlide() {
  return (
    <div>
      <Situation icon="icon-thermo">투숙객이 에어컨을 18°C로 맞춰 둠</Situation>
      <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_38px_1fr] lg:gap-0">
        <Panel result="18°C 냉방이 몇 시간씩 계속, 과냉방 · 전력 낭비">
          <div className="grid gap-3 sm:grid-cols-[222fr_302fr] sm:gap-0">
            <Bedroom />
            <SetpointChart />
          </div>
        </Panel>
        <CompareArrow />
        <Panel after result="1시간이 지나면 설정 온도를 23°C로 자동 롤백">
          <div className="grid gap-3 sm:grid-cols-[222fr_302fr] sm:gap-0">
            <Bedroom after />
            <SetpointChart after />
          </div>
        </Panel>
      </div>
      <Steps steps={ROLLBACK_STEPS} />
    </div>
  );
}

const DAY_X: [string, number][] = [['9시', 27], ['12시', 140.5], ['15시', 256.5], ['18시', 372.5], ['21시', 488.5]];
const DAY_X_SM: [string, number][] = [['9시', 27], ['12시', 74], ['15시', 123.5], ['18시', 173], ['21시', 222.5]];

/** 건물 전력 사용량 카드 머리(제목·예시 칩) */
function UsageHead({ w }: { w: number }) {
  return (
    <>
      <Txt x={14} y={10} s={11.5} c={INK}>건물 전력 사용량</Txt>
      <rect x={w - 50} y={10} width={38} height={16} rx={8} fill="#eef2f4" />
      <Txt x={w - 31} cy={18} s={9.5} c={BODY} w={500} a="middle">예시</Txt>
    </>
  );
}

function PeakUsageChart() {
  return (
    <ChartCard>
      <svg viewBox="0 0 512 170" className="block h-auto w-full" role="img" aria-label="건물 전력 사용량 그래프 예시: 14~17시 냉방 집중으로 사용량이 피크 기준선을 넘음">
        <UsageHead w={512} />
        <Pic n="usage-curve" x={0} y={0} w={512} h={170} />
        <svg width={512} height={61.2} viewBox="0 0 512 61.2">
          <Pic n="over-peak" x={0} y={0} w={512} h={170} />
        </svg>
        <Pic n="peak-line" x={34} y={60.2} w={464} h={2} />
        <Txt x={36} y={47.2} s={9.5} c="#b8441a">피크 기준</Txt>
        <rect x={34} y={146} width={464} height={1} fill="#d5dee1" />
        {DAY_X.map(([t, x]) => <Txt key={t} x={x} y={151.5} s={9} c={BODY} w={500}>{t}</Txt>)}
        <rect x={249.5} y={92} width={105} height={19} rx={9.5} fill="#f6e4da" />
        <Txt x={302} cy={101.5} s={11} c="#b8441a" a="middle">14~17시 냉방 집중</Txt>
      </svg>
    </ChartCard>
  );
}

function LowUsageChart() {
  return (
    <ChartCard>
      <svg viewBox="0 0 246 152" className="block h-auto w-full" role="img" aria-label="건물 전력 사용량 그래프 예시: 일괄 조정 뒤 사용량이 피크 기준 아래로">
        <UsageHead w={246} />
        <Pic n="usage-curve-low" x={0} y={0} w={246} h={152} />
        <Pic n="peak-line-short" x={34} y={56.6} w={198} h={2} />
        <Txt x={36} y={43.6} s={9.5} c="#b8441a">피크 기준</Txt>
        <rect x={34} y={128} width={198} height={1} fill="#d5dee1" />
        {DAY_X_SM.map(([t, x]) => <Txt key={t} x={x} y={133.5} s={9} c={BODY} w={500}>{t}</Txt>)}
        <rect x={83} y={98} width={92} height={19} rx={9.5} fill={TEAL} />
        <Txt x={129} cy={107.5} s={11} c="#fff" a="middle">피크 기준 아래로</Txt>
      </svg>
    </ChartCard>
  );
}

const PEAK_STEPS: Step[] = [
  { icon: 'icon-radar', k: '1 감지', title: '건물 전력 · 피크 시간대', note: '관제 화면 모니터링' },
  { icon: 'icon-cpu', k: '2 판단', title: '관리자 확인', note: '피크 기준 근접' },
  { icon: 'icon-power', k: '3 동작', title: '전 객실 온도 일괄 조정', note: '예: 냉방 설정 +1°C' },
  { icon: 'icon-leaf-small', k: '4 결과', title: '피크 전력 완화', note: '1°C ↑ 약 4.7% ↓' },
];

function PeakSlide() {
  return (
    <div>
      <Situation icon="icon-zap">여름 오후, 전 객실 냉방이 한꺼번에 몰림</Situation>
      <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_38px_1fr] lg:gap-0">
        <Panel result="전 객실 냉방 집중, 피크 전력 상승" gap="mb-2">
          <div className="overflow-x-auto px-1.5 pb-2.5 sm:overflow-visible sm:pb-0">
            <div className="min-w-[480px] sm:min-w-0">
              <PeakUsageChart />
            </div>
          </div>
          <SwipeHint />
        </Panel>
        <CompareArrow />
        <Panel after result="관리자가 전 객실 설정 온도 일괄 조정">
          <div className="grid items-start gap-3 px-0.5 sm:grid-cols-[252fr_22px_246fr] sm:gap-0">
            <Image
              src={src('monitor-peak.webp')}
              alt="관리자 관제 화면 예시: 객실 현황 위에 '전 객실 일괄 조정 · 냉방 설정 온도 +1°C' 창과 취소 · 적용 버튼"
              width={630}
              height={384}
              unoptimized
              className="block h-auto w-full rounded-md object-cover lg:h-[152px]"
            />
            <Image src={src('icon-chev')} alt="" width={18} height={18} className="mt-16 hidden justify-self-center sm:block" />
            <LowUsageChart />
          </div>
        </Panel>
      </div>
      <Steps steps={PEAK_STEPS} />
      <Note className="lg:mt-3">※ 냉방 설정온도 1°C 상향 시 전력 사용량 약 4.7% 절감 (서울신문, 2023) · 전력 그래프는 예시</Note>
    </div>
  );
}

/* ══ 14 고객 서비스 ═════════════════════════════ */

const SERVICES: [string, string, string][][] = [
  [['icon-gear', '객실 IoT 제어', '조명 · 냉난방 · 가전'], ['icon-msg', '서비스 요청', '룸서비스 · 수건 · 생수']],
  [['icon-clock-lg', '청소 시간 예약', '원하는 시각에 청소'], ['icon-users', '프런트 연결', '인포메이션 번호로 바로']],
];

function ServiceCards({ items }: { items: [string, string, string][] }) {
  return (
    <ul className="relative z-10 grid gap-6">
      {items.map(([icon, title, desc]) => (
        <li key={title} className="flex min-h-[97px] items-center gap-[14px] rounded-2xl border border-[#e3eaec] bg-white px-[25px] py-3 shadow-[0_6px_9px_#0d33400f]">
          <span className="grid size-[49px] shrink-0 place-items-center rounded-full bg-[#e3f3f6]">
            <Image src={src(icon)} alt="" width={25} height={25} />
          </span>
          <div className="min-w-0 lg:-mt-[3px]">
            <h4 className="text-[21px] leading-[25px] font-bold tracking-[-0.01em]" style={{ color: INK }}>{title}</h4>
            <p className="mt-[6.5px] text-[17px] leading-[20px] break-keep" style={{ color: BODY }}>{desc}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function GuestServiceSlide() {
  return (
    <div className="grid items-center gap-6 lg:grid-cols-[432fr_278fr_432fr] lg:gap-0">
      <ServiceCards items={SERVICES[0]} />
      <div className="relative flex justify-center py-4 lg:py-0">
        <span aria-hidden="true" className="absolute top-[calc(50%+4px)] left-1/2 size-[300px] -translate-1/2 rounded-full bg-[#e3f3f6] sm:size-[356px]" />
        <div className="relative">
          <Phone
            size={PHONE_LG}
            screen="screen-guest.webp"
            alt="투숙객 앱 화면 예시: 1207호 객실 컨트롤룸 — 냉방 25°C, 조명 · TV · 공기청정기 · 전체 소등, 호텔 서비스(룸서비스 · 수건·생수 · 청소 요청 · 프런트)"
          />
        </div>
      </div>
      <ServiceCards items={SERVICES[1]} />
    </div>
  );
}

/* ══ 15 접속 방식 ═══════════════════════════════ */

const ACCESS = [
  {
    img: 'access-tv-cut.webp', title: '객실 TV QR', desc: 'TV 화면의 QR을 휴대폰으로 스캔', chips: ['이미 있는 TV 활용', '호텔측 연동 필수'],
    alt: '객실 TV 화면 예시: 환영합니다 문구와 휴대폰 카메라로 스캔하는 QR 코드',
  },
  {
    img: 'access-front-cut.webp', title: '프런트 태블릿 + 문자', desc: '체크인 때 동의 받고 링크를 문자로', chips: ['QR 없이 링크 하나로'],
    alt: '프런트 태블릿과 휴대폰 화면 예시: 체크인 때 개인정보 수집·이용 동의 후 접속 링크 문자를 보내면 휴대폰에 객실 서비스 열기 링크 도착',
  },
  {
    img: 'access-tablet-cut.webp', title: '객실 제어용 태블릿', desc: '객실에 태블릿 한 대 비치', chips: ['휴대폰 없이 누구나'],
    alt: '객실 제어용 태블릿 화면 예시: 1207호 조명 · 냉난방 · TV 제어와 룸서비스 · 수건·생수 · 프런트 요청',
  },
];

function AccessSlide() {
  return (
    <div>
      <ol className="grid gap-x-4 gap-y-8 md:grid-cols-3">
        {ACCESS.map((a, i) => (
          <li key={a.title}>
            {/* 장표의 회색 그림 칸은 뺀다 — 그림은 바탕을 지운 투명 webp */}
            <Image src={src(a.img)} alt={a.alt} width={740} height={412} unoptimized className="block h-auto w-full" />
            <div className="mt-2.5">
              <NumTitle n={i + 1}>{a.title}</NumTitle>
            </div>
            <p className="mt-[11px] text-[17px] leading-[20px] break-keep" style={{ color: BODY }}>{a.desc}</p>
            <div className="mt-[11.5px]">
              <Chips items={a.chips} />
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-[28.5px] flex min-h-[74px] flex-wrap items-center gap-x-[19px] gap-y-2 rounded-2xl bg-[#0f1a1f] px-[30px] py-4 text-lg leading-[22px] break-keep text-white lg:py-0 lg:pr-[28px]">
        <Image src={src('icon-lock')} alt="" width={20} height={20} className="shrink-0" />
        <span className="min-w-0 flex-1">
          휴대폰 접속(1·2번)은 <b>하루 단위</b>로 관리해 이전 투숙객 접근 차단
        </span>
        <span className="flex items-center gap-x-4 whitespace-nowrap">
          <b className="text-[30px] leading-[36px] tracking-[-0.01em] text-[#22b5c9]">매일 15:00</b>
          <span className="text-[17px] leading-[20px] text-[#ffffffcc]">세션 자동 초기화</span>
        </span>
      </p>
    </div>
  );
}

/* ══ 16 청소 자동 흐름 ═══════════════════════════ */

const CLEAN_FLOW = [
  { title: '모바일 청소 요청', lines: ['요청 가능 시간은 호텔 정책대로', '(예: 당일 오후 2시까지)'] },
  { title: '담당자 앱 배정·완료', lines: ['객실별 청소 순서 배정', '앱에서 완료 처리'] },
  { title: '완료 후 자동 절전', lines: ['객실 전체 조명 소등', '대기전력 차단'] },
  { title: '관리자 완료 알림', lines: ['청소 종료 즉시', '관리자에게 알림'] },
];

const DONE: [string, string, boolean][] = [['507호 청소 완료', '방금 전', true], ['503호 청소 완료', '10:12', false]];

function CleanFlowSlide() {
  const art = [
    <Phone
      key="guest"
      size={PHONE_SM}
      screen="screen-guest.webp"
      alt="투숙객 앱 화면 예시: 객실 컨트롤룸과 호텔 서비스의 청소 요청 버튼"
    />,
    <Phone
      key="housekeeping"
      size={PHONE_SM}
      screen="screen-housekeeping.webp"
      alt="하우스키핑 앱 화면 예시: 오늘의 청소 배정 — 507호 청소 중, 512 · 515 · 518호 대기, 503호 완료, 507호 청소 완료 버튼"
    />,
    <p key="5min" className="flex size-[163px] flex-col items-center rounded-full border-4 border-[#1ba9b9] bg-white pt-[31px]">
      <b className="-ml-1 text-[58px] leading-[70px] tracking-[-0.03em] text-[#0b5f68]">5분</b>
      <b className="-mt-[2.5px] text-base leading-[19px] text-[#3f5a60]">뒤 자동 소등</b>
    </p>,
    <ul key="done" className="w-full space-y-2.5 px-3 lg:px-[19px]">
      {DONE.map(([t, when, fresh]) => (
        <li key={t} className={`flex min-h-[75px] items-center gap-[13px] rounded-[10px] px-[19px] py-2 ${fresh ? 'bg-white shadow-[0_6px_8px_#0d334014]' : 'bg-[#f7f9fa]'}`}>
          <Image src={src(fresh ? 'icon-ccheck' : 'icon-ccheck-dim')} alt="" width={20} height={20} className="shrink-0" />
          <span className="min-w-0">
            <b className={`block text-base leading-[19px] whitespace-nowrap ${fresh ? '' : 'text-[#6b7a80]'}`} style={fresh ? { color: INK } : undefined}>{t}</b>
            <span className={`mt-[6.5px] block text-[15px] leading-[18px] ${fresh ? '' : 'text-[#66757e]'}`} style={fresh ? { color: BODY } : undefined}>{when}</span>
          </span>
        </li>
      ))}
    </ul>,
  ];
  return (
    <div>
      <p className="inline-block rounded-full bg-[#e3f3f6] px-[14px] py-1.5 text-base leading-[19px] font-bold break-keep" style={{ color: TEAL }}>
        방해 금지(DND) 스위치 → GSLT IoT 스위치로 교체
      </p>
      <ol className="mt-[21px] grid gap-x-[54px] gap-y-8 sm:grid-cols-2 lg:grid-cols-[repeat(4,240px)] lg:gap-x-[60.67px]">
        {CLEAN_FLOW.map((s, i) => (
          <li key={s.title}>
            {/* 장표의 회색 그림 칸(240×274)은 빼고 자리만 둔다 */}
            <div className="relative flex items-center justify-center py-2 lg:h-[274px] lg:py-0">
              {art[i]}
              {i < CLEAN_FLOW.length - 1 ? (
                <Image src={src('arrow-flow')} alt="" width={34} height={16} className="absolute top-1/2 -right-[47.5px] hidden -translate-y-1/2 lg:block" />
              ) : null}
            </div>
            <div className="mt-3.5">
              <NumTitle n={i + 1} size={19}>{s.title}</NumTitle>
            </div>
            <p className="mt-[11px] text-[15px] leading-[25px] break-keep" style={{ color: BODY }}>
              {s.lines[0]}
              <br />
              {s.lines[1]}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ══ 17 청소 기록(장표 왼쪽 절반만 — 캡쳐 범위) ══════════ */

const RECORDS: [room: string, start: string, end: string, bar: number, took: string, warn?: boolean][] = [
  ['501호', '09:12', '09:41', 182, '29분'],
  ['503호', '09:45', '10:12', 169, '27분'],
  ['505호', '10:15', '10:23', 49, '8분 · 확인 필요', true],
  ['507호', '10:42', '11:10', 176, '28분'],
  ['509호', '11:14', '11:43', 182, '29분'],
];
const REC_COLS = 'grid grid-cols-[minmax(48px,79fr)_minmax(44px,79fr)_minmax(44px,80fr)_288fr] items-center gap-x-1 lg:grid-cols-[79px_79px_80px_288px] lg:gap-x-0';

function CleanRecordSlide() {
  return (
    <div className="max-w-[604px]">
      <div className="flex flex-wrap items-center gap-x-[10px] gap-y-2">
        <h4 className="rounded-full px-4 py-[5px] text-base leading-[19px] font-bold text-white" style={{ background: TEAL }}>청소 품질 향상</h4>
        <p className="text-base leading-[19px] break-keep" style={{ color: BODY }}>객실별 시작·완료 시각과 소요 시간 기록</p>
      </div>
      {/* 장표의 회색 판(604×329)은 빼고 자리만 둔다 — 예시 화면만 남김 */}
      <div className="mt-[13px] pt-3 pb-1 lg:px-[13px] lg:pt-4 lg:pb-3">
        <div role="table" aria-label="객실별 청소 기록 예시 화면" className="overflow-hidden rounded-2xl border border-[#e6ecee] bg-white pb-[34px] shadow-[0_8px_22px_#0d334012] lg:w-[578px]">
          <div className="flex items-center justify-between gap-2 px-4 pt-[18px] sm:pr-[26px] sm:pl-[25px]">
            <p className="text-lg leading-[22px] font-bold" style={{ color: INK }}>객실별 청소 기록</p>
            <span className="rounded-[9px] bg-[#eef2f4] px-1.5 text-[11px] leading-[18px] font-medium" style={{ color: BODY }}>예시 화면</span>
          </div>
          <div role="row" className={`${REC_COLS} mx-4 mt-[10.5px] border-b border-[#e3eaec] pb-[7.5px] text-[11px] leading-[13px] font-medium sm:mr-[25px] sm:ml-[25px]`} style={{ color: BODY }}>
            {['객실', '시작', '완료', '소요 시간'].map((h) => <span key={h} role="columnheader">{h}</span>)}
          </div>
          {RECORDS.map(([room, start, end, bar, took, warn], i) => {
            const line = i < RECORDS.length - 1 && !warn && !RECORDS[i + 1][5];
            return (
              <div key={room} role="row" className={`px-4 sm:pr-[25px] sm:pl-[25px] ${warn ? 'bg-[#fbeedb]' : ''}`}>
                <div className={`${REC_COLS} h-[39px] text-[15px] ${line ? 'border-b border-[#eef2f4]' : ''}`} style={{ color: INK }}>
                  <b role="cell">{room}</b>
                  <span role="cell" className="tabular-nums">{start}</span>
                  <span role="cell" className="tabular-nums">{end}</span>
                  <span role="cell" className="flex items-center gap-[9px]">
                    <span className={`h-3.5 shrink-0 rounded-[7px] ${warn ? 'bg-[#c9822a]' : 'bg-[#1bb3c6]'}`} style={{ width: `${(bar / 288) * 100}%` }} />
                    <b className={`text-[13px] leading-4 whitespace-nowrap ${warn ? 'text-[#a0661a]' : ''}`}>{took}</b>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-4 flex items-center gap-[9px] pl-[3px] text-lg leading-[22px] font-bold break-keep text-[#9a6a12]">
        <Image src={src('icon-search')} alt="" width={18} height={18} className="shrink-0" />
        지나치게 짧게 끝난 객실을 바로 확인
      </p>
    </div>
  );
}

/* ══ 18 관리 업무 비교 ═══════════════════════════ */

const TASKS: [icon: string, task: string, before: string, after: string][] = [
  ['icon-snow', '빈 객실 냉난방', '층마다 돌며 확인하고 직접 끄기', '공실 자동 절전, 화면으로 상태 확인'],
  ['icon-broom', '청소 배정 · 완료 확인', '무전 · 전화로 지시, 완료 보고 대기', '앱 자동 배정, 완료 즉시 알림'],
  ['icon-msg-sm', '고객 요청 응대', '프런트 전화 응대, 수기 메모', '앱으로 요청 접수, 담당자에게 바로 전달'],
  ['icon-warn', '설비 이상 대응', '고객 신고 뒤 현장 확인', '누수 · 창문 장시간 개방 먼저 알림'],
  ['icon-bars', '검침 · 사용량 확인', '계량기 현장 확인 · 기록', '원격검침, 객실별 사용량 조회'],
];
/** 장표 칸 폭 그대로 — 업무 250 · 기존 390 · 화살표 칸 40 · (시옷) 446 */
const TASK_COLS = 'lg:grid-cols-[250px_16px_390px_40px_446px]';

function AdminWorkSlide() {
  return (
    <div>
      <div className={`flex flex-wrap items-center gap-2 lg:grid lg:gap-0 ${TASK_COLS}`}>
        <p className="text-[15px] leading-[18px] font-bold lg:pt-[3px] lg:pl-[3px]" style={{ color: BODY }}>관리 업무</p>
        <p className="w-fit rounded-full bg-[#fbf2e2] px-3 py-[5px] text-sm leading-[17px] font-bold text-[#9a6a12] lg:col-start-3">기존 · 사람이 직접 확인</p>
        <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#e3f3f6] px-3 py-1.5 text-sm leading-[17px] font-bold lg:col-start-5" style={{ color: TEAL }}>
          <Image src={src('siot')} alt="SIOT" width={55} height={14} className="h-3.5 w-auto" />
          (시옷) 이후 · 시스템이 먼저 처리
        </p>
      </div>
      <ul className="mt-3 space-y-6 lg:space-y-2.5">
        {TASKS.map(([icon, task, before, after]) => (
          <li key={task} className={`grid gap-2 lg:gap-0 ${TASK_COLS}`}>
            <div className="flex min-h-16 items-center gap-[14px] rounded-[14px] border border-[#e2e9eb] bg-white px-4 py-2.5 lg:min-h-20 lg:pr-2 lg:pl-[17px]">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e3f3f6]">
                <Image src={src(icon)} alt="" width={22} height={22} />
              </span>
              <h4 className="text-lg leading-[22px] font-bold tracking-[-0.005em]" style={{ color: INK }}>{task}</h4>
            </div>
            <p className="flex min-h-14 items-center rounded-[14px] bg-[#fbf2e2] px-6 py-3 text-[16.5px] leading-[20px] font-medium break-keep text-[#9a6a12] lg:col-start-3 lg:min-h-20">{before}</p>
            <Image src={src('arrow-row')} alt="" width={18} height={18} className="rotate-90 self-center justify-self-center lg:ml-[13px] lg:rotate-0 lg:justify-self-start" />
            <p className="flex min-h-14 items-center rounded-[14px] bg-[#e3f3f6] px-6 py-3 text-[16.5px] leading-[20px] font-bold break-keep lg:min-h-20" style={{ color: TEAL }}>{after}</p>
          </li>
        ))}
      </ul>
      <Note className="lg:text-[13px]">※ 관리자 웹 · 하우스키핑 앱 기준</Note>
    </div>
  );
}

/* ══ 19 운영 정책 ═══════════════════════════════ */

const MENU = ['대시보드', '객실 현황', '청소 관리', '운영 정책', '알림 · 리포트'];
const POLICIES: [title: string, desc: string, value: string | null][] = [
  ['외출 1단계 절전', '재실 없음이 이어지면 냉방 25°C · 난방 20°C, 조명 · TV 끄기', '1시간 ▾'],
  ['외출 2단계 절전', '송풍 · 정지로 빈 객실 냉난방 최소화', '3시간 ▾'],
  ['과냉방 롤백', '18°C 이하 설정이 이어지면 23°C로 복귀', '1시간 ▾'],
  ['체크아웃 공실 모드', '객실 전체 소등 · 대기전력 차단', null],
  ['고객 접속 초기화', '이전 투숙객 휴대폰 접속 차단', '매일 15:00 ▾'],
  ['청소 요청 마감', '고객이 청소 시간을 고를 수 있는 마감', '14:00 ▾'],
];
const RULES: [string, string][] = [
  ['호텔 기준 그대로', '절전 시간 · 온도 기준을 호텔이 직접 입력'],
  ['저장 한 번으로 전 객실', '객실마다 따로 바꿀 필요 없음'],
  ['계절 · 운영에 맞춰 조정', '여름 · 겨울 기준도 값만 수정'],
];

function PolicySlide() {
  return (
    <div>
      <div className="grid items-start gap-x-[31px] gap-y-8 lg:grid-cols-[712fr_399fr]">
        {/* 장표의 회색 그림 칸(712×478)은 빼고 자리만 둔다 — 관리자 웹 창만 남김 */}
        <div className="lg:px-6 lg:py-[22px]">
          <div role="img" aria-label="관리자 웹 운영 정책 화면 예시" className="overflow-hidden rounded-[10px] border border-[#e8eaec] bg-white">
            <div className="flex h-[27px] items-center gap-[5px] bg-[#f2f4f5] pl-2.5">
              {[0, 1, 2].map((d) => <span key={d} className="size-2 rounded-full bg-[#d1d5db]" />)}
            </div>
            <div className="flex">
              <div className="hidden w-[136px] shrink-0 bg-[#f7f8f9] px-[9px] pt-4 pb-4 sm:block">
                <Image src={src('siot')} alt="SIOT" width={51} height={13} className="ml-1.5 h-[13px] w-auto" />
                <ul className="mt-[15px] space-y-1.5 text-[11px] leading-4 font-medium">
                  {MENU.map((m) => (
                    <li key={m} className={`rounded-md px-2.5 py-[5px] ${m === '운영 정책' ? 'bg-[#fff2e2] font-bold text-[#a35f00]' : 'text-[#6b7684]'}`}>{m}</li>
                  ))}
                </ul>
              </div>
              <div className="min-w-0 flex-1 px-3 pt-3.5 pb-3 sm:px-4 lg:pb-0">
                <div className="flex items-center justify-between gap-2 border-b border-[#e8eaec] pb-4 pl-1">
                  <p className="text-base font-bold text-[#191f28]">운영 정책</p>
                  <span className="rounded-full bg-[#f2f4f5] px-[9px] py-1 text-[10px] leading-3 font-medium whitespace-nowrap text-[#6b7684] sm:mr-1.5">적용 대상 · 전 객실 ▾</span>
                </div>
                <ul>
                  {POLICIES.map(([t, d, v]) => (
                    <li key={t} className="flex min-h-[52px] items-start justify-between gap-3 border-b border-[#e8eaec] pt-[9px] pb-2 pl-1">
                      <div className="min-w-0">
                        <p className="text-xs leading-[14px] font-bold text-[#191f28]">{t}</p>
                        <p className="mt-[5px] text-[9.5px] leading-[11px] break-keep text-[#6b7684]">{d}</p>
                      </div>
                      {v ? (
                        <span className="mt-1 shrink-0 rounded-md bg-[#fff2e2] px-2.5 py-1 text-[11px] leading-[13px] font-bold whitespace-nowrap text-[#a35f00] sm:mr-[7px]">{v}</span>
                      ) : (
                        <span className="relative mt-1.5 h-5 w-9 shrink-0 rounded-full bg-[#ff9f19]">
                          <span className="absolute top-0.5 right-0.5 size-4 rounded-full bg-white" />
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between gap-3 pt-[13px] pl-1">
                  <p className="text-[9.5px] leading-[11px] text-[#6b7684]">저장하면 전 객실에 바로 적용</p>
                  <span className="grid h-[26px] w-20 shrink-0 place-items-center rounded-md bg-[#ff9f19] text-[11px] font-bold text-white">저장</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <ol className="divide-y divide-[#e2e9eb] lg:pt-[22px]">
          {RULES.map(([t, d], i) => (
            <li key={t} className="pt-[33px] pb-[46px] first:pt-0 last:pb-0">
              <NumTitle n={i + 1}>{t}</NumTitle>
              <p className="mt-3 text-[17px] leading-[20px] break-keep" style={{ color: BODY }}>{d}</p>
            </li>
          ))}
        </ol>
      </div>
      <Note className="lg:mt-[26px] lg:text-[13px]">※ 화면 구성과 값은 예시</Note>
    </div>
  );
}

/* ══ 20 알림 · 리포트 ════════════════════════════ */

const KPIS: [string, string, string][] = [
  ['객실 전력 사용량', '12,480 kWh', '층 · 객실별 조회'],
  ['가스 · 수도 검침', '원격 수집', '계량기 방문 없이'],
  ['이상 알림', '누수 · 창문 · 설비', '발생 · 처리 이력'],
];
const FLOORS: [string, number][] = [['3F', 74.4], ['4F', 93.6], ['5F', 84], ['6F', 115.2], ['7F', 105.6], ['8F', 88.8], ['9F', 132], ['10F', 110.4], ['11F', 81.6], ['12F', 100.8]];

function Report() {
  return (
    <div className="rounded-[10px] border border-[#e8eaec] bg-white px-[15px] pt-3 pb-[3px]">
      <div className="flex items-center gap-2.5">
        <Image src={src('siot')} alt="SIOT" width={47} height={12} className="h-3 w-auto" />
        <p className="text-[13px] leading-4 font-bold text-[#191f28]">월간 운영 리포트</p>
        <span className="ml-auto rounded-full bg-[#fff2e2] px-2 py-0.5 text-[9px] leading-[11px] font-bold text-[#a35f00]">예시</span>
      </div>
      <ul className="mt-[15px] grid gap-3 sm:grid-cols-3">
        {KPIS.map(([label, value, sub]) => (
          <li key={label} className="rounded-lg bg-[#f2f4f5] px-3 pt-[9px] pb-2">
            <p className="text-[9px] leading-[11px] text-[#6b7684]">{label}</p>
            <p className="mt-1 text-[15px] leading-[18px] font-bold text-[#191f28]">{value}</p>
            <p className="mt-1 text-[8px] leading-[10px] text-[#6b7684]">{sub}</p>
          </li>
        ))}
      </ul>
      <p className="mt-[14px] text-[9.5px] leading-[11px] font-bold text-[#191f28]">층별 전력 사용량</p>
      <div className="overflow-x-auto sm:overflow-visible">
      <svg viewBox="15 132 600 163" className="block h-auto w-full min-w-[600px] sm:min-w-0" role="img" aria-label="층별 전력 사용량 막대그래프 예시: 3F~12F 층별 막대, 9F 강조">
        <rect x={15} y={279} width={600} height={1} fill="#e8eaec" />
        {FLOORS.map(([f, h], i) => (
          <g key={f}>
            <rect x={35 + i * 58} y={279 - h} width={34} height={h} rx={4} fill={f === '9F' ? '#ff9f19' : '#ffd69e'} />
            <Txt x={52 + i * 58} y={283} s={9} c="#6b7684" w={400} a="middle">{f}</Txt>
          </g>
        ))}
      </svg>
      </div>
      <SwipeHint />
    </div>
  );
}

function AlertReportSlide() {
  return (
    <div>
      <div className="grid gap-x-[22px] gap-y-10 lg:grid-cols-[440fr_680fr]">
        <div>
          {/* 장표의 회색 그림 칸(440×340)은 빼고 자리만 둔다 */}
          <div className="flex h-[340px] justify-center pt-[14px]">
            <Phone
              size={PHONE_ALERT}
              screen="screen-alerts.webp"
              alt="관리자 앱 알림 화면 예시: 312호 누수 감지, 507호 창문 장시간 개방, 1205호 청소 완료, 전력 피크 시간 진입, 804호 체크아웃"
            />
          </div>
          <div className="mt-4">
            <NumTitle n={1}>앱 알림</NumTitle>
          </div>
          <p className="mt-2.5 text-[17px] leading-[20px] break-keep" style={{ color: BODY }}>이상 · 완료 · 피크를 담당자 휴대폰으로</p>
          <div className="mt-3.5">
            <Chips items={['누수 · 창문 개방', '청소 완료', '전력 피크']} />
          </div>
        </div>
        <div className="min-w-0">
          <div className="lg:h-[340px] lg:px-6 lg:py-5">
            <Report />
          </div>
          <div className="mt-4">
            <NumTitle n={2}>리포트</NumTitle>
          </div>
          <p className="mt-2.5 text-[17px] leading-[20px] break-keep" style={{ color: BODY }}>객실 · 층별 전력, 가스 · 수도 사용량을 한 화면에</p>
          <div className="mt-3.5">
            <Chips items={['원격검침 연동', '층 · 객실별 비교']} />
          </div>
        </div>
      </div>
      <Note className="lg:mt-[47px] lg:text-[13px]">※ 화면 구성과 수치는 예시</Note>
    </div>
  );
}

/* ══ 21 이용 플로우 ═════════════════════════════ */

const FLOW: { label: string; cells: [string, string, string]; back?: boolean }[] = [
  { label: '체크인', cells: ['체크인 후\nQR·링크로 객실 접속', '당일 접속 세션 발급\n매일 오후 3시 초기화', 'TV·문자·태블릿으로\n접속 방법 안내'], back: true },
  { label: '입실·이용', cells: ['카드키 꽂고 입실\n누워서 객실 전체 제어', '객실 자동화 시작\n온·습도 자동 유지', '관제 대시보드로\n전 객실 실시간 확인'] },
  { label: '서비스 요청', cells: ['룸서비스·수건·생수\n프런트 연결 요청', '요청 접수 후\n담당자에게 알림', '요청 확인·처리'] },
  { label: '외출·귀가', cells: ['카드키 꽂아 둔 채 외출\n귀가 전 앱으로 미리 냉방', '1시간 공실 시 25°C 절전\n귀가 감지 시 설정 복귀', '공실·에너지 현황 확인\n피크 시간 온도 일괄 조정'] },
  { label: '청소', cells: ['원하는 청소 시간 예약', '청소 순서 배정\n완료 5분 뒤 자동 소등', '담당자 앱으로 청소 처리\n청소 시간으로 품질 확인'] },
  { label: '체크아웃', cells: ['카드키 빼고 퇴실', '소등·대기전력 차단\n공실 모드 전환', '객실별 사용량 분석\n누수 알림 확인'] },
];
const FLOW_COLS = 'grid grid-cols-[125fr_308fr_47fr_308fr_46fr_308fr] items-center';
const HEAD = 'flex min-h-[67px] flex-col items-center justify-center rounded-xl px-2 py-2 text-center lg:h-[67px]';

function UseFlowSlide() {
  return (
    <Wide minWidth={720}>
      <div className={FLOW_COLS}>
        <div className={`col-start-2 bg-[#f2f6f7] ${HEAD}`}>
          <h4 className="text-[19px] leading-[23px] font-bold" style={{ color: INK }}>고객</h4>
          <p className="mt-[6.5px] text-[15px] leading-[18px]" style={{ color: BODY }}>휴대폰 · TV · 객실 태블릿</p>
        </div>
        <div className={`col-start-4 text-white ${HEAD}`} style={{ background: TEAL }}>
          <h4 className="inline-flex items-center gap-1.5 text-[19px] leading-[23px] font-bold">
            <Image src={src('siot-white')} alt="SIOT" width={63} height={16} className="h-4 w-auto" />
            (시옷) 자동 처리
          </h4>
          <p className="mt-[6.5px] text-[15px] leading-[18px] text-[#ffffffd9]">센서 · 자동화 · 관제</p>
        </div>
        <div className={`col-start-6 bg-[#f2f6f7] ${HEAD}`}>
          <h4 className="text-[19px] leading-[23px] font-bold" style={{ color: INK }}>호텔 운영</h4>
          <p className="mt-[6.5px] text-[15px] leading-[18px]" style={{ color: BODY }}>프런트 · 하우스키핑 · 관리자</p>
        </div>
      </div>
      <div className="mt-1.5 space-y-[6.5px]">
        {FLOW.map((r) => (
          <div key={r.label} className={FLOW_COLS}>
            <h4 className="pr-2 text-[19px] leading-[23px] font-bold tracking-[-0.01em] break-keep" style={{ color: TEAL }}>{r.label}</h4>
            {r.cells.map((c, i) => (
              <Fragment key={c}>
                {i > 0 ? <Image src={src(r.back ? 'arrow-left' : 'arrow-right')} alt="" width={26} height={12} className="justify-self-center lg:ml-[4.5px] lg:justify-self-start" /> : null}
                <p
                  className={`flex min-h-14 items-center justify-center rounded-[10px] border px-2 py-[5px] text-center text-base leading-[22px] whitespace-pre-line ${i === 1 ? 'border-[#bfe3e8] bg-[#e3f3f6]' : 'border-[#e6ecee] bg-white'}`}
                  style={{ color: INK }}
                >
                  {c}
                </p>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </Wide>
  );
}

/** hotel-smart-room 장표 12~21장를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '730:33532': RollbackSlide,
  '730:33534': PeakSlide,
  '730:33538': GuestServiceSlide,
  '730:33539': AccessSlide,
  '730:33536': CleanFlowSlide,
  '730:33537': CleanRecordSlide,
  '836:41281': AdminWorkSlide,
  '837:41287': PolicySlide,
  '838:41293': AlertReportSlide,
  '730:33540': UseFlowSlide,
};
