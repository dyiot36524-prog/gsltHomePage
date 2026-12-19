import Image from 'next/image';
import type { ComponentType, ReactNode } from 'react';
import { BODY, INK, MUTED, Note, TEAL, Txt, Wide, slideAssets } from './kit';

/**
 * 커뮤니티센터 시설관리 제안서 장표(Figma PART 04-07) 4장을 그림 대신 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 그림 조각은 img/solutions/slides/community-center/ui/ — 골프연습장 사진 속 다른 회사 상표는 흐리게 처리했다.
 */

const { src, Pic } = slideAssets('community-center/ui');

const GRAY = '#5a666b';
const C = { indigo: '#4f5bd5', amber: '#c97a12', red: '#d9534f' };
/** 장표의 4px 점선(선 그림 대신 배경 줄무늬로) */
const DASH_X = 'bg-[repeating-linear-gradient(90deg,currentColor_0_4px,transparent_4px_8px)]';
const DASH_Y = 'bg-[repeating-linear-gradient(180deg,currentColor_0_4px,transparent_4px_8px)]';

function Banner({ children, className = 'mt-3' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`flex min-h-16 items-center rounded-lg px-7 py-4 text-base font-bold break-keep text-white ${className}`} style={{ background: TEAL }}>
      {children}
    </p>
  );
}

/** 시설 7곳 — sim은 왼쪽 첫 장(시뮬레이터 화면)만 보이는 골프연습장 사진 */
const FACILITIES = [
  { name: 'GX', d: '전등 · 냉난방 · 음향 · 재실 관리', img: 'gx.webp' },
  { name: '피트니스', d: '전등 · 냉난방 · 운동기구 전원', img: 'fitness.webp' },
  {
    name: '골프연습장',
    d: '전등 · 냉난방 · 빔프로젝터 · PC',
    img: 'golf.webp',
    sim: 'golf-sim.webp',
  },
  { name: '수영장', d: '전등 · 환기 · 수온 모니터링', img: 'pool.webp' },
  { name: '사우나', d: '전등 · 환기 · 수전 · 냉난방', img: 'sauna.webp' },
  { name: '독서실', d: '전등 · 냉난방 · 재실 관리', img: 'study.webp' },
  { name: '회의실', d: '전등 · 냉난방 · AV 장비', img: 'meeting.webp' },
];

const PROBLEMS = [
  {
    t: '인건비 부담',
    p: ['시설마다 관리 인력이', '따로 필요'],
    s: ['관리사무소 한 곳에서', '전 시설 원격 관리'],
    c: C.indigo,
    arrow: 'arrow-down-indigo',
  },
  {
    t: '에너지 비효율',
    p: ['이용자 없는 시간에도', '조명 · 냉난방 가동'],
    /** 03 장표는 가운뎃점 앞뒤를 붙여 쓴다 */
    w: '이용자 없는 시간에도 조명·냉난방 가동',
    s: ['이용 시간 외 자동 소등 ·', '냉난방 차단'],
    c: C.amber,
    arrow: 'arrow-down-amber',
  },
  {
    t: '안전 관리',
    p: ['수동 점검 · 고장 시', '초기 대응 지연'],
    s: ['상태 모니터링 ·', '이상 시 즉시 알림'],
    c: C.red,
    arrow: 'arrow-down-red',
  },
];

const DEVICES = [
  { t: '게이트웨이', img: 'dev-gw.webp' },
  { t: '스마트 스위치', img: 'dev-switch.webp' },
  { t: '스마트 플러그', img: 'dev-plug.webp' },
  { t: '멀티 리모컨', img: 'dev-remote.webp' },
  { t: '재실 센서', img: 'dev-presence.webp' },
  { t: '환경 센서', img: 'dev-env.webp' },
];

function Step({ children }: { children: ReactNode }) {
  return (
    <h4 className="w-fit rounded-full px-3 py-1 text-[13px] leading-4 font-bold text-white" style={{ background: TEAL }}>
      {children}
    </h4>
  );
}

const ADMIN_ALT = '관리자 웹 대시보드 화면 예시: 전력 사용량 · 디바이스 연결 · 환경 센서 · 재실·출입 · 플러그 현황';
const APP_ALT = '관리 앱 화면 예시: 내 디바이스, 재실 센서 · 리모컨 · 스마트 플러그 · 환경 센서';

/* ══ 01 한눈에 보기 ══════════════════════════════ */

function OverviewSlide() {
  return (
    <div>
      <div className="grid gap-y-6 lg:grid-cols-[731fr_16fr_395fr]">
        <section className="flex flex-col gap-2">
          <Step>① 시설마다 필요한 제어가 다릅니다</Step>
          <ul className="grid grid-cols-2 gap-[9px] sm:grid-cols-4">
            {FACILITIES.map((f) => (
              <li key={f.name} className="overflow-hidden rounded-xl border border-[#d5e3e5] bg-white">
                <span className="relative block aspect-[174/78]">
                  <Image src={src(f.img)} alt="" fill unoptimized className="object-cover" />
                </span>
                <span className="block px-[11px] pt-[5px] pb-1.5">
                  <span className="block text-[13.5px] leading-[19px] font-bold" style={{ color: INK }}>
                    {f.name}
                  </span>
                  <span className="mt-px block text-[11px] leading-[15px] break-keep" style={{ color: BODY }}>
                    {f.d}
                  </span>
                </span>
              </li>
            ))}
            <li className="grid min-h-[110px] place-content-center rounded-xl border-[1.5px] border-dashed border-[#008c99] bg-[#f4fafb] text-center">
              <span className="text-sm leading-5 font-bold" style={{ color: TEAL }}>
                + 시설 확장
              </span>
              <span className="mt-1.5 text-[11.5px] leading-4" style={{ color: BODY }}>
                스위치 교체만으로 추가
              </span>
            </li>
          </ul>
        </section>
        <Image src={src('arrow-right')} alt="" width={16} height={16} className="mt-8 hidden self-center lg:block" />
        <section className="flex flex-col gap-2">
          <Step>② 관리사무소 한 곳에서 전 시설을 봅니다</Step>
          <div className="flex-1 rounded-2xl bg-[#0e1519] p-4 lg:pb-[15px]">
            <div className="grid w-[95.3%] grid-cols-[252fr_78fr] gap-4">
              <div className="relative aspect-[252/160]">
                <div className="absolute inset-1">
                  <Image src={src('admin-screen.webp')} alt={ADMIN_ALT} fill unoptimized className="object-contain" />
                </div>
              </div>
              <div className="relative aspect-[78/160]">
                <div className="absolute inset-1">
                  <Image src={src('phone-app.webp')} alt={APP_ALT} fill unoptimized className="object-contain" />
                </div>
                <Image src={src('iphone-frame-sm')} alt="" width={79} height={160} className="absolute top-0 -left-[0.83%] h-full w-[101.66%] max-w-none" />
              </div>
            </div>
            <h5 className="mt-3 text-[15px] leading-[21px] font-bold text-white">전 시설 원격 관제</h5>
            <p className="mt-1 text-[11.5px] leading-[17px] break-keep text-[#b9c7cc]">
              ON/OFF · 작동 상태 · 전력 사용 확인, 그룹 제어 · 자동화를
              <br />
              스마트폰과 관리자 PC에서
            </p>
          </div>
        </section>
      </div>
      <div className="mt-6 grid gap-x-4 gap-y-6 lg:mt-3.5 lg:grid-cols-[631fr_495fr]">
        <section className="flex flex-col gap-2">
          <Step>③ 커뮤니티센터의 세 가지 고민을 시스템으로</Step>
          <ul className="grid flex-1 gap-[11px] sm:grid-cols-3">
            {PROBLEMS.map((p) => (
              <li key={p.t} className="relative flex flex-col overflow-hidden rounded-[14px] border border-[#d5e3e5] bg-white px-[9px] pt-[13px] pb-[9px]">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[5px]" style={{ background: p.c }} />
                <h5 className="px-1 text-sm leading-5 font-bold" style={{ color: INK }}>
                  {p.t}
                </h5>
                <p className="mt-1 px-1 text-[11.5px] leading-4" style={{ color: BODY }}>
                  {p.p[0]}
                  <br />
                  {p.p[1]}
                </p>
                <Image src={src(p.arrow)} alt="" width={14} height={14} className="mx-auto mt-1.5" />
                <p className="mt-1 rounded-[10px] border-[1.5px] px-[10.5px] py-[6.5px] text-xs leading-[17px] font-bold" style={{ color: INK, borderColor: p.c }}>
                  {p.s[0]}
                  <br />
                  {p.s[1]}
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-2">
          <Step>④ 스위치 교체와 무선 장치만으로</Step>
          <div className="flex-1 rounded-2xl bg-[#f2f6f7] px-3 pt-2.5 pb-3.5">
            <ul className="grid grid-cols-3 gap-[9px] sm:grid-cols-6 lg:grid-cols-[repeat(6,70px)]">
              {DEVICES.map((d) => (
                <li key={d.t}>
                  <span className="relative block h-16">
                    <span className="absolute inset-x-[9px] inset-y-1">
                      <Image src={src(d.img)} alt="" fill unoptimized className="object-contain mix-blend-multiply" />
                    </span>
                  </span>
                  <span className="mt-1 block text-center text-[10.5px] leading-[14px] font-medium" style={{ color: INK }}>
                    {d.t}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 px-0.5 text-[11.5px] leading-4 break-keep" style={{ color: BODY }}>
              별도 배선 · 배관 공사 없이 설치 즉시 사용, 시설을 추가해도 같은 방식으로 확장
            </p>
            <p className="mt-1 px-0.5 text-[11.5px] leading-4 font-medium break-keep" style={{ color: TEAL }}>
              예: 22시 전체 OFF · 재실 미감지 5분 후 OFF · 28℃ 초과 시 에어컨 ON
            </p>
          </div>
        </section>
      </div>
      <Note className="lg:mt-5 lg:leading-[14px]">※ CoSS 무선 통신(Sub-GHz 대역 자체 무선 프로토콜)으로 다층 · 대규모 건물도 안정적으로 연결 · 화면은 예시</Note>
    </div>
  );
}

/* ══ 02 시설 지도 ══════════════════════════════ */

function FacilitySlide() {
  const cards = [...FACILITIES.map((f) => ({ name: f.name, d: f.d, img: f.sim ?? f.img })), { name: '관리사무소', d: '전 시설 원격 관제', img: 'office.webp' }];
  return (
    <div>
      <div className="grid items-center gap-5 lg:grid-cols-[722fr_399fr] lg:gap-x-[21px]">
        <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {cards.map((f) => {
            const dark = f.name === '관리사무소';
            return (
              <li key={f.name} className={`rounded-[14px] border p-[9px] pb-4 lg:h-[192px] ${dark ? 'border-[#0e1519] bg-[#0e1519]' : 'border-[#d5e3e5] bg-white'}`}>
                <span className="relative block aspect-[150/88] overflow-hidden rounded-lg">
                  <Image src={src(f.img)} alt={dark ? '관리자 웹 화면 예시' : ''} fill unoptimized className="object-cover" />
                </span>
                <h4 className="mt-2.5 px-1.5 text-base leading-[23px] font-bold" style={{ color: dark ? '#fff' : INK }}>
                  {f.name}
                </h4>
                <p className="mt-[3px] pr-1 pl-1.5 text-[11.5px] leading-[normal] break-keep lg:break-normal" style={{ color: dark ? '#b8c4c9' : GRAY }}>
                  {f.d}
                </p>
              </li>
            );
          })}
        </ul>
        <Wide minWidth={640}>
          <div className="relative aspect-[2688/1053] lg:aspect-[399/398]">
            <Image
              src={src('comm-admin.webp')}
              alt="구성 그림: 관리사무실/관제실에서 유선 통신 공사 없이 스마트폰 또는 관리자 PC로 커뮤니티 센터의 GX · 피트니스 · 골프연습장 · 수영장 · 사우나 · 독서실 · 회의실 전등 · 냉난방 · 재실 등을 제어"
              fill
              unoptimized
              className="object-contain"
            />
          </div>
        </Wide>
      </div>
      <Banner className="mt-7">기존 스위치 교체만으로 모든 전등 전원 제어: 시설이 늘어도 같은 방식으로 확장</Banner>
    </div>
  );
}

/* ══ 03 도입 효과(세 가지 고민) ═════════════════════ */

function WorrySlide() {
  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-3">
        {PROBLEMS.map((p) => (
          <li key={p.t} className="relative rounded-2xl border border-[#d5e3e5] bg-white px-[23px] pt-[29px] pb-[30px] lg:h-[420px]">
            <span aria-hidden="true" className="absolute -inset-x-px -top-px h-2 rounded-[4px]" style={{ background: p.c }} />
            <h4 className="text-xl leading-[29px] font-bold" style={{ color: INK }}>
              {p.t}
            </h4>
            <div className="mt-[21px] min-h-[120px] rounded-xl border border-[#d5e3e5] bg-[#f4f8f9] p-[15px]">
              <span className="flex h-[22px] w-fit items-center rounded-full bg-[#9aa6ab] px-2.5 text-[10px] font-bold text-white">문제</span>
              <p className="mt-3.5 text-sm font-medium break-keep" style={{ color: GRAY }}>
                {p.w ?? p.p.join(' ')}
              </p>
            </div>
            <svg viewBox="-5 -1 10 38" width={10} height={38} aria-hidden="true" className="mx-auto mt-[7px] mb-[5px] block">
              <path d="M0 0V36M-3.48 28.8L0 36L3.48 28.8" fill="none" stroke={p.c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="min-h-[140px] rounded-xl border-[1.5px] bg-white p-[14.5px]" style={{ borderColor: p.c }}>
              <span className="flex h-[22px] w-fit items-center rounded-full px-2.5 text-[10px] font-bold text-white" style={{ background: p.c }}>
                <Image src={src('siot-white')} alt="SIOT" width={32} height={8} className="h-2 w-auto" />
                (시옷)
              </span>
              <p className="mt-3.5 text-[15px] font-bold break-keep" style={{ color: INK }}>
                {p.s.join(' ')}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <Banner className="mt-[22px]">반복 점검과 제어는 시스템으로: 관리 인력은 입주민 서비스에 집중</Banner>
    </div>
  );
}

/* ══ 04 시스템 구성 ══════════════════════════════ */

/** 클라우드 · 무선인터넷 · 스마트폰 · 관리자 PC 그림 */
function Cloud() {
  return (
    <svg viewBox="361 148 335 345" className="mx-auto block h-auto w-full max-w-[400px] lg:max-w-none" role="img" aria-label="연결 그림: AWS 클라우드가 무선인터넷으로 스마트폰 앱과 관리자 PC에 연결됨">
      <defs>
        <filter id="cc-phone-shadow" x="-40%" y="-20%" width="180%" height="150%">
          <feDropShadow dx={0} dy={8} stdDeviation={10} floodColor="#0e1519" floodOpacity={0.22} />
        </filter>
        <clipPath id="cc-phone-screen">
          <rect x={411} y={274} width={96} height={208} rx={16} />
        </clipPath>
        <clipPath id="cc-monitor">
          <rect x={526} y={306} width={160} height={100} rx={3} />
        </clipPath>
      </defs>
      <g fill="#e3f2f3">
        <rect x={477} y={196} width={120} height={34} rx={17} />
        <circle cx={509} cy={202} r={20} />
        <circle cx={531} cy={186} r={26} />
        <circle cx={559} cy={194} r={22} />
        <circle cx={578} cy={206} r={16} />
      </g>
      <Pic n="aws" x={509.44} y={170} w={55.121} h={33} />
      <text x={537} y={221.8} dominantBaseline="central" textAnchor="middle" className="font-sans" fontSize={11.22} fontWeight={700} letterSpacing={0.6732} fill={MUTED}>
        CLOUD
      </text>
      <path d="M537 232V254M459 254H606M459 254V268M606 254V300" fill="none" stroke={C.amber} strokeWidth={1.5} strokeLinecap="round" strokeDasharray="3.67 3.67" />
      <Txt x={546} y={237} s={10} c={C.amber} w={500}>
        무선인터넷
      </Txt>
      <rect x={405} y={268} width={108} height={220} rx={22} fill="#0e1519" filter="url(#cc-phone-shadow)" />
      <rect x={411} y={274} width={96} height={208} rx={16} fill="#fff" />
      <image href={src('phone-app.webp')} x={411} y={274} width={96} height={208} clipPath="url(#cc-phone-screen)" preserveAspectRatio="xMidYMid slice" />
      <rect x={441} y={280} width={36} height={9} rx={4.5} fill="#0e1519" />
      <rect x={439} y={474} width={40} height={3.5} rx={2} fill="#fff" fillOpacity={0.6} />
      <Pic n="iphone-frame" x={404.1} y={268} w={109.8} h={220} />
      <rect x={520} y={300} width={172} height={112} rx={8} fill="#1c2228" />
      <image href={src('admin-screen.webp')} x={526} y={306} width={160} height={100} clipPath="url(#cc-monitor)" preserveAspectRatio="xMidYMid slice" />
      <rect x={598} y={412} width={24} height={18} fill="#3a434c" />
      <rect x={570} y={430} width={80} height={6} rx={3} fill="#3a434c" />
    </svg>
  );
}

const SYS_DEVICES = [
  {
    t: '스마트 스위치',
    img: 'dev-switch.webp',
    d: ['기존 전등 스위치 교체만으로', '전등 전원 제어'],
  },
  {
    t: '스마트 플러그',
    img: 'dev-plug.webp',
    d: ['전자제품 전원 제어 · 실시간 전력 측정', 'ex) 키오스크 · 음향 장비'],
  },
  {
    t: '멀티 리모컨',
    img: 'dev-remote.webp',
    d: ['IR 리모컨 가전 일괄 제어', 'ex) 에어컨 · 빔프로젝터 · 공기청정기'],
  },
  {
    t: '재실 센서',
    img: 'dev-presence.webp',
    d: ['미세 움직임 감지 · 재실 연동 자동화', 'ex) 사람 있는 공간만 점등'],
  },
  {
    t: '환경 센서',
    img: 'dev-env.webp',
    d: ['온도 · 습도 기반 자동화', 'ex) 28℃ 초과 시 에어컨 ON · 23℃ 이하 OFF'],
  },
];

const GW_BLOCKS: [string | null, string[]][] = [
  [null, ['IoT 디바이스와 CoSS 무선 통신', '스마트폰 · 관리자 PC 명령 전달', '인터넷 단절 시에도 자동화 유지', '자동화 규칙 게이트웨이에 저장']],
  ['간편한 설치', ['별도 배선 · 배관 공사 없음', '설치 즉시 사용', '시설 추가 시 같은 방식으로 확장']],
  ['CoSS 무선 통신', ['Sub-GHz 대역 자체 무선 프로토콜', '다층 · 대규모 건물 안정 커버리지']],
];

function SystemSlide() {
  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-[292fr_335fr_515fr] lg:gap-0">
        <section className="rounded-xl bg-[#f4f8f9] py-3.5 pr-4 pl-4 lg:pr-0 lg:pb-2.5">
          <h4 className="text-[12.5px] leading-[normal] font-bold" style={{ color: INK }}>
            커뮤니티센터 시설
          </h4>
          <p className="mt-px text-[10.5px] leading-[normal]" style={{ color: GRAY }}>
            시설별 스마트 스위치 · 플러그 · 센서 설치
          </p>
          <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-2 md:grid-cols-4 lg:grid-cols-2">
            {FACILITIES.map((f) => (
              <li key={f.name}>
                <span className="relative block aspect-[134/68] overflow-hidden rounded-lg">
                  <Image src={src(f.sim ?? f.img)} alt="" fill unoptimized className="object-cover" />
                </span>
                <span className="mt-1 block text-[11px] leading-[normal] font-medium" style={{ color: INK }}>
                  {f.name}
                </span>
              </li>
            ))}
            <li className="grid aspect-[134/68] place-content-center rounded-lg border border-dashed border-[#0a7683] bg-white text-center">
              <span className="text-[11px] leading-[normal] font-bold" style={{ color: TEAL }}>
                + 시설 확장
              </span>
              <span className="mt-0.5 text-[9.5px] leading-[normal]" style={{ color: GRAY }}>
                스위치 교체만으로 추가
              </span>
            </li>
          </ul>
        </section>
        <div className="relative lg:pt-0">
          <Cloud />
          <div className="mt-1.5 lg:mt-[7px] lg:ml-[44px]">
            <h4 className="text-[13px] leading-[normal] font-bold" style={{ color: INK }}>
              스마트폰 · 관리자 PC 제어
            </h4>
            <p className="mt-0.5 text-[10.5px] leading-[normal] break-keep lg:mt-0" style={{ color: GRAY }}>
              IoT 디바이스 ON/OFF · 작동 상태 · 전력 사용 확인
              <br />
              그룹 제어 · 자동화 ex) 22시 전체 OFF · 재실 미감지 5분 후 OFF
            </p>
          </div>
        </div>
        <section className="relative rounded-xl bg-[#f4f8f9] p-4 md:grid md:grid-cols-2 md:gap-6 lg:block lg:h-[442px] lg:p-0">
          {/* 클라우드 → 게이트웨이 인터넷 선: 가운데 그림의 클라우드 오른쪽(598)에서 게이트웨이(712)까지 */}
          <span aria-hidden="true" className={`absolute top-12 left-[-19.03%] hidden h-[1.5px] w-[calc(19.03%+16px)] text-[#0a7683] lg:block ${DASH_X}`} />
          <span className="absolute top-8 left-[-12.82%] hidden text-[10px] font-medium lg:block" style={{ color: TEAL }}>
            인터넷
          </span>
          <div className="lg:absolute lg:top-3 lg:left-4 lg:w-[176px]">
            <div className="relative flex">
              <span className="relative size-[72px] shrink-0">
                <span className="absolute inset-1.5">
                  <Image src={src('dev-gw.webp')} alt="" fill unoptimized className="object-contain mix-blend-multiply" />
                </span>
              </span>
              <div className="pl-3">
                <h4 className="text-[13px] leading-[normal] font-bold whitespace-nowrap" style={{ color: INK }}>
                  게이트웨이
                </h4>
                <p className="mt-[22px] text-[10px] leading-[normal] font-medium whitespace-nowrap" style={{ color: C.indigo }}>
                  CoSS 무선 통신
                </p>
              </div>
              {/* 게이트웨이 → 디바이스 줄기(201)까지 */}
              <span aria-hidden="true" className={`absolute top-9 left-[72px] hidden h-[1.5px] w-[113px] text-[#4f5bd5] lg:block ${DASH_X}`} />
            </div>
            {GW_BLOCKS.map(([title, lines], i) => (
              <div key={lines[0]} className={['mt-3.5', 'mt-[5.5px]', 'mt-[8.5px]'][i]}>
                {title ? (
                  <h4 className="text-[13px] leading-[normal] font-bold" style={{ color: INK }}>
                    {title}
                  </h4>
                ) : null}
                <p className={`text-[10.5px] leading-[normal] break-keep ${title ? 'mt-0.5' : ''}`} style={{ color: GRAY }}>
                  {lines.map((l, j) => (
                    <span key={l}>
                      {j ? <br /> : null}
                      {l}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
          <div className="relative mt-5 md:mt-0 lg:absolute lg:top-2 lg:left-[201px] lg:pl-[18px]">
            <span aria-hidden="true" className={`absolute top-8 bottom-8 left-0 hidden w-[1.5px] text-[#4f5bd5] lg:block ${DASH_Y}`} />
            <ul className="space-y-5">
              {SYS_DEVICES.map((d) => (
                <li key={d.t} className="relative flex min-h-16 items-start gap-3">
                  <span aria-hidden="true" className={`absolute top-8 -left-[18px] hidden h-[1.5px] w-[18px] text-[#4f5bd5] lg:block ${DASH_X}`} />
                  <span className="relative size-16 shrink-0">
                    <span className="absolute inset-1.5">
                      <Image src={src(d.img)} alt="" fill unoptimized className="object-contain mix-blend-multiply" />
                    </span>
                  </span>
                  <div className="pt-1">
                    <h5 className="text-[12.5px] leading-[normal] font-bold" style={{ color: INK }}>
                      {d.t}
                    </h5>
                    <p className="mt-0.5 text-[10.5px] leading-[normal] break-keep" style={{ color: GRAY }}>
                      {d.d[0]}
                      <br />
                      {d.d[1]}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
      <Banner>간편한 설치: 별도 배선 없이 게이트웨이와 스마트 스위치로 시설 전체 제어</Banner>
    </div>
  );
}

/** community-center 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '1146:63117': OverviewSlide,
  '202:67': FacilitySlide,
  '202:68': WorrySlide,
  '202:69': SystemSlide,
};
