import Image from 'next/image';
import type { ComponentType, ReactNode } from 'react';
import { BODY, INK, MUTED, Note, TEAL, slideAssets } from './kit';

/**
 * 아파트 경비폰·주차관제 제안서 장표(Figma PART 04-09) 3장을 그림 대신 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 구성도 두 장(diagram-system · diagram-daynight)은 가림을 손본 기존 캡쳐(02.webp)에서 잘라 쓰고,
 * 도어폰 사진의 제조사 로고는 지웠다. 인건비 숫자·근거·단서는 장표에 적힌 그대로다.
 */

const { src, Pic } = slideAssets('guard-phone-parking/ui');
const CYAN = '#008c99';
const GRAY = '#5a666b';

function Banner({ children, className = 'mt-3.5' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`flex min-h-16 items-center rounded-lg px-7 py-4 text-base font-bold break-keep text-white ${className}`} style={{ background: TEAL }}>
      {children}
    </p>
  );
}

/** 시옷 워드마크(흰 판) — 글자 크기를 따라(높이 0.82em) 줄 안에 선다 */
function Siot() {
  return <Image src={src('siot-white')} alt="SIOT" width={52} height={13} className="inline-block h-[0.82em] w-auto align-[-0.05em]" />;
}

const DIAGRAM_ALT = {
  system: '경비폰 연결 구성도: 북문 · 정문 · 남문 도어폰과 경비실 경비폰, 관리사무실이 유선 인터넷(UTP)으로 AWS 클라우드에, 스마트폰은 무선 인터넷으로 연결',
  daynight: '주간 · 야간 운영 그림: 주간엔 게이트 1 · 2 · 3 호출을 경비실 1 · 2 · 3이 각각 받고, 야간엔 경비실 1이 모든 게이트 호출을 받음. 야간 불필요한 경비실 운영을 줄여, 인건비를 절감하세요!',
};

const GATES = ['정문', '북문', '남문'];
const EFFECTS = [
  { title: '인건비 절감', c: CYAN, lines: ['게이트별 상주 인력을', '관리실 1곳으로'] },
  { title: '보안 · 안전 강화', c: '#4f5bd5', lines: ['출입 기록 암호화 저장 ·', '비상시 일괄 잠금/개방 ·', '장애 즉시 알림'] },
  { title: '단지 가치 상승', c: '#c97a12', lines: ['인근 단지 대비 차별화된', '스마트 아파트'] },
];

/** 누적 인건비 막대 — 장표 숫자 그대로(연 5,000만원 기준 1 · 2 · 3년) */
const BARS = [
  { v: '5,000만원', y: '1년' },
  { v: '1억원', y: '2년' },
  { v: '1.5억원', y: '3년' },
];
const FOOT = '평균 연봉 2,500만원 × 2인 = 연 5,000만원 기준 · 통계청 경제활동인구조사(2024년 8월)';

function Bars({ big }: { big?: boolean }) {
  const k = big
    ? { h: [90, 180, 270], fill: ['#cdebee', '#cdebee', CYAN], ink: [GRAY, GRAY, CYAN], area: 'mt-[33.3px] h-[298px] border-b-[1.5px] border-[#d5e3e5]', side: 'mr-[5.18%] ml-[7.32%] grid-cols-[150fr_150fr_150fr_40fr]', v: 'text-[15px] leading-[1.45]', gap: 'mt-1.5', y: 'mt-2.5 text-xs font-medium' }
    : { h: [30, 60, 90], fill: ['#008c9940', '#008c9980', CYAN], ink: [BODY, BODY, TEAL], area: '-mt-3 h-[111px] border-b border-[#cfd8dc]', side: 'mr-[8.15%] ml-[10.4%] px-[1.02%] grid-cols-3', v: 'text-[13px] leading-[18px]', gap: 'mt-0.5', y: 'mt-[3px] text-[11px] leading-[15px]' };
  return (
    <div aria-hidden="true">
      <div className={`grid items-end ${k.side} ${k.area}`}>
        {BARS.map((b, i) => (
          <div key={b.y} className="flex flex-col items-center">
            <span className={`font-bold whitespace-nowrap ${k.v}`} style={{ color: k.ink[i] }}>{b.v}</span>
            <span className={`${big ? 'w-[60%] rounded-md' : 'w-[61.5%] rounded'} ${k.gap}`} style={{ height: k.h[i], background: k.fill[i] }} />
          </div>
        ))}
      </div>
      <div className={`grid text-center ${k.side} ${k.y}`} style={{ color: big ? GRAY : BODY }}>
        {BARS.map((b) => <span key={b.y}>{b.y}</span>)}
      </div>
    </div>
  );
}

/** 막대 그림의 글 대신 읽을 문장 */
const BARS_SR = '경비 인력 2명 절감 시 누적 인건비: 1년 5,000만원, 2년 1억원, 3년 1.5억원';

/* ══ 01 한눈에 보기 ═════════════════════════════ */

function Chip({ children }: { children: ReactNode }) {
  return <h4 className="flex w-fit rounded-full px-3 py-1 text-[13px] leading-4 font-bold text-white" style={{ background: TEAL }}>{children}</h4>;
}

const OPS: [string, string, string, boolean?][] = [
  ['주간 운영', '게이트마다 경비실이', '호출에 응대'],
  ['야간 운영', '경비실 한 곳이 모든', '게이트 호출에 응대', true],
  ['출입 기록', '모든 기록을 클라우드에', '암호화 저장'],
];

function OverviewSlide() {
  return (
    <div>
      <div className="grid gap-x-4 gap-y-6 lg:grid-cols-[571fr_555fr]">
        <section>
          <Chip>① 게이트마다 있던 초소를 관리실 하나로</Chip>
          <div className="mt-2 grid gap-3.5 rounded-[14px] bg-[#f2f6f7] p-3 sm:grid-cols-[150fr_382fr] lg:pr-[13px]">
            <Image src={src('gate.webp')} alt="기존 아파트 차량 출입구와 초소 사진" width={550} height={412} unoptimized className="aspect-[150/88] h-auto w-full rounded-lg object-cover" />
            <div className="lg:-mt-0.5">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full bg-[#9aa6ab] px-2 py-1 text-[10.5px] leading-4 font-bold text-white">기존</span>
                <p className="text-[13px] leading-[18px] font-bold" style={{ color: INK }}>게이트마다 초소 · 24시간 상주</p>
              </div>
              <ul className="mt-2 grid gap-2 sm:grid-cols-3">
                {GATES.map((g) => (
                  <li key={g} className="flex h-[58px] items-start gap-2.5 rounded-lg border border-[#dfe6e9] bg-white pt-[9px] pl-[11px]">
                    <svg viewBox="0 0 22 26" width={22} height={26} className="shrink-0" aria-hidden="true">
                      <circle cx={11} cy={7} r={7} fill="#9aa6ab" />
                      <rect y={16} width={22} height={10} rx={5} fill="#9aa6ab" />
                    </svg>
                    <span className="min-w-0">
                      <span className="block text-xs leading-[17px] font-bold whitespace-nowrap" style={{ color: INK }}>{g} 초소</span>
                      <span className="mt-0.5 block text-[10.5px] leading-[14px] whitespace-nowrap" style={{ color: MUTED }}>경비원 상주</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <Image src={src('icon-arrow')} alt="" width={16} height={16} className="mx-auto mb-0.5 block" />
          <div className="rounded-[14px] border-[1.5px] border-[#008c99] bg-[#dff1f3] px-[12.5px] pt-[8.5px] pb-3 lg:h-[120px] lg:pb-0">
            <div className="flex items-center gap-2.5">
              <span className="rounded-full px-2 py-1 text-[10.5px] leading-4 font-bold text-white" style={{ background: TEAL }}>시옷</span>
              <p className="text-[13px] leading-[18px] font-bold break-keep" style={{ color: INK }}>관리실 1곳 + 스마트폰으로 통합 응대</p>
            </div>
            <div className="mt-1 grid grid-cols-[1fr_auto] items-start gap-3 lg:ml-0.5 lg:grid-cols-[112px_103px_220px_auto] lg:gap-0">
              <ul className="col-span-2 flex flex-wrap gap-1 lg:col-span-1 lg:flex-col">
                {GATES.map((g) => (
                  <li key={g} className="flex h-[22px] items-center justify-center rounded-md border border-[#b8dadd] bg-white px-2.5 text-[11px] font-medium" style={{ color: INK }}>{g} 도어폰</li>
                ))}
              </ul>
              <svg viewBox="197 369 103 52" preserveAspectRatio="none" overflow="visible" className="mt-[11px] hidden h-[52px] w-full lg:block" aria-hidden="true">
                <Pic n="link-top" x={196.2} y={368.2} w={104.6} h={27.6} />
                <Pic n="link-mid" x={196.2} y={394.2} w={104.6} h={1.6} />
                <Pic n="link-bot" x={196.2} y={394.2} w={104.6} h={27.6} />
              </svg>
              <div className="flex h-[58px] flex-col items-center justify-center rounded-[10px] border-[1.5px] border-[#008c99] bg-white text-center lg:mt-2 lg:ml-1">
                <p className="text-[13.5px] leading-[19px] font-bold" style={{ color: INK }}>관리실 경비폰</p>
                <p className="mt-1 text-[11px] leading-[15px]" style={{ color: BODY }}>+ 순찰 중엔 스마트폰으로</p>
              </div>
              <Image src={src('doorphone.webp')} alt="" width={160} height={218} unoptimized className="h-[58px] w-auto lg:-mt-[18.3px] lg:ml-[28px] lg:h-[92.6px]" />
            </div>
          </div>
        </section>
        <section>
          <Chip>② 주간엔 모든 경비실, 야간엔 한 곳</Chip>
          <div className="mt-2 grid gap-4 rounded-[14px] border border-[#d5e3e5] bg-white p-[7px] pt-px sm:grid-cols-[367fr_165fr] sm:gap-[15px] lg:h-[250px] lg:grid-cols-[367px_1fr]">
            <div>
              <Image src={src('diagram-system.webp')} alt={DIAGRAM_ALT.system} width={680} height={378} unoptimized className="h-auto w-full sm:ml-[8.6%] sm:w-[74.1%] lg:-mt-2" />
              <Image src={src('diagram-daynight.webp')} alt={DIAGRAM_ALT.daynight} width={517} height={227} unoptimized className="mt-2 h-auto w-full sm:mt-1 sm:ml-[22.8%] sm:w-[54.3%] lg:mt-3" />
            </div>
            <dl className="space-y-4 sm:space-y-[23px] sm:pt-3">
              {OPS.map(([t, a, b, teal]) => (
                <div key={t}>
                  <dt className="text-[12.5px] leading-[18px] font-bold" style={{ color: teal ? TEAL : INK }}>{t}</dt>
                  <dd className="mt-[3px] text-[11.5px] leading-4" style={{ color: BODY }}>
                    {a}
                    <br />
                    {b}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
      <div className="mt-3.5 grid gap-x-4 gap-y-6 lg:grid-cols-[491fr_635fr]">
        <section>
          <Chip>③ 3년이면 1억 5천만 원</Chip>
          <div className="mt-2 rounded-[14px] bg-[#f4f8f9] pt-2.5 pb-[13px] lg:h-[166px]">
            <p className="px-4 text-[12.5px] leading-[18px] font-bold" style={{ color: INK }}>경비 인력 2명 절감 시 누적 인건비</p>
            <p className="sr-only">{BARS_SR}</p>
            <Bars />
            <p className="mt-[3px] px-4 text-[9.5px] leading-[13px] break-keep" style={{ color: MUTED }}>{FOOT}</p>
          </div>
        </section>
        <section>
          <Chip>④ 달라지는 것</Chip>
          <ul className="mt-2 grid gap-2.5 sm:grid-cols-3">
            {EFFECTS.map((e) => (
              <li key={e.title} className="relative rounded-[14px] border border-[#d5e3e5] bg-white pt-[17px] pr-3 pb-4 pl-[19px] lg:h-[166px]">
                <span aria-hidden="true" className="absolute -inset-y-px -left-px w-[5px] rounded-l-[14px]" style={{ background: e.c }} />
                <p className="text-[15px] leading-[21px] font-bold" style={{ color: e.c }}>{e.title}</p>
                <p className="mt-[11px] text-xs leading-[18px]" style={{ color: BODY }}>
                  {e.lines.map((l, i) => (
                    <span key={l}>
                      {i ? <br /> : null}
                      {l}
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Note className="lg:mt-5">※ 절감액은 위 가정에 따른 산출 예시이며 단지 조건에 따라 달라집니다</Note>
    </div>
  );
}

/* ══ 02 경비폰 운영 구조 ═══════════════════════════ */

function StructureSlide() {
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-[500fr_611fr] lg:gap-x-[2.71%]">
        <div className="space-y-4 lg:mt-[19px]">
          <div className="rounded-[14px] border border-[#d5e3e5] bg-[#f4f8f9] px-4 pt-[15px] pb-[27px] sm:pr-[27px] sm:pl-[19px]">
            <div className="flex items-center gap-3 sm:gap-[22px]">
              <span className="flex h-[22px] w-[39px] shrink-0 items-center justify-center rounded-full bg-[#9aa6ab] text-[10px] font-bold text-white">기존</span>
              <p className="text-sm font-bold break-keep" style={{ color: INK }}>게이트마다 초소 · 24시간 상주</p>
            </div>
            <ul className="mt-[18px] grid grid-cols-3 gap-3 sm:ml-2.5 sm:gap-[26px]">
              {GATES.map((g) => (
                <li key={g} className="flex h-28 flex-col items-center rounded-xl border border-[#d5e3e5] bg-white pt-[17px] text-center">
                  <svg viewBox="0 0 50 36" width={50} height={36} aria-hidden="true">
                    <circle cx={25} cy={15} r={9} fill={GRAY} />
                    <rect x={12} y={26} width={26} height={10} rx={5} fill={GRAY} />
                  </svg>
                  <span className="mt-3.5 text-xs font-bold whitespace-nowrap" style={{ color: GRAY }}>{g} 초소</span>
                  <span className="mt-1 text-[10px] whitespace-nowrap" style={{ color: MUTED }}>경비원 상주</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[14px] border-[1.5px] border-[#008c99] bg-[#cdebee] px-4 pt-[14.5px] pb-[18.5px] sm:pr-[23.5px] sm:pl-[18.5px]">
            <div className="flex items-center gap-3 sm:gap-[22px]">
              <span className="inline-flex h-[22px] shrink-0 items-center rounded-full px-2.5 text-[10px] font-bold text-white" style={{ background: CYAN }}>
                <Siot />
                (시옷)
              </span>
              <p className="text-sm font-bold break-keep" style={{ color: INK }}>관리실 1곳 + 스마트폰으로 통합 응대</p>
            </div>
            <div className="mt-5 grid gap-3 sm:ml-2.5 sm:grid-cols-[110fr_125fr_210fr] sm:gap-0">
              <ul className="flex flex-wrap gap-2.5 sm:flex-col">
                {GATES.map((g) => (
                  <li key={g} className="flex h-[34px] items-center justify-center rounded-lg border border-[#d5e3e5] bg-white px-3 text-[11px] font-bold" style={{ color: CYAN }}>{g} 도어폰</li>
                ))}
              </ul>
              <svg viewBox="209 446 125 122" preserveAspectRatio="none" overflow="visible" className="hidden h-[122px] w-full sm:block" aria-hidden="true">
                <Pic n="v-top" x={212.25} y={462.25} w={118.5} h={54.5} />
                <Pic n="v-top-head" x={321.25} y={509.11} w={9.5} h={7.84} />
                <Pic n="v-mid" x={212.25} y={506.25} w={118.5} h={10.5} />
                <Pic n="v-mid-head" x={321.8} y={511.23} w={8.95} h={8.44} />
                <Pic n="v-bot" x={212.25} y={515.25} w={118.5} h={36.5} />
                <Pic n="v-bot-head" x={321.35} y={513.98} w={9.4} h={8.17} />
              </svg>
              <div className="flex h-[76px] flex-col items-center justify-center rounded-xl border-[1.5px] border-[#008c99] bg-white text-center sm:mt-8">
                <p className="text-[13px] font-bold" style={{ color: CYAN }}>관리실 경비폰</p>
                <p className="mt-[5px] text-[11px]" style={{ color: GRAY }}>+ 순찰 중엔 스마트폰으로</p>
              </div>
            </div>
          </div>
        </div>
        <div>
          <Image src={src('diagram-system.webp')} alt={DIAGRAM_ALT.system} width={680} height={378} unoptimized className="h-auto w-full lg:ml-[8.72%] lg:w-[74.1%]" />
          <Image src={src('diagram-daynight.webp')} alt={DIAGRAM_ALT.daynight} width={517} height={227} unoptimized className="mt-4 h-auto w-full lg:mt-[4.47%] lg:ml-[21.8%] lg:w-[56.4%]" />
        </div>
      </div>
      <Banner>주간엔 모든 경비실, 야간엔 경비실 한 곳이 모든 게이트 호출 응대</Banner>
    </div>
  );
}

/* ══ 03 도입 효과 ═════════════════════════════════ */

const EFFECT_ROWS = [
  { title: '인건비 절감', c: CYAN, desc: '게이트별 상주 인력을 관리실 1곳으로' },
  { title: '보안·안전 강화', c: '#4f5bd5', desc: '출입 기록 암호화 저장 · 비상시 일괄 잠금/개방 · 장애 즉시 알림' },
  { title: '단지 가치 상승', c: '#c97a12', desc: '인근 단지 대비 차별화된 스마트 아파트' },
];

function EffectSlide() {
  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-[560fr_551fr] lg:gap-x-[2.71%]">
        <div className="rounded-2xl bg-[#f4f8f9] pt-[19px] pb-5 lg:min-h-[440px]">
          <p className="px-6 text-sm font-bold" style={{ color: INK }}>경비 인력 2명 절감 시 누적 인건비</p>
          <p className="sr-only">{BARS_SR}</p>
          <Bars big />
          <p className="mt-2.5 px-6 text-[10px] break-keep" style={{ color: MUTED }}>{FOOT}: 이전 서비스소개서 산출</p>
        </div>
        <div>
          <div className="relative">
            <Image src={src('gate.webp')} alt="기존 아파트 차량 출입구와 초소 사진" width={550} height={412} unoptimized className="aspect-[551/190] h-auto w-full rounded-[14px] object-cover" />
            <p className="absolute inset-x-0 bottom-0 flex h-10 items-center bg-[#0e15198c] px-4 text-xs font-bold text-white">기존 출입관리: 초소마다 24시간 근무</p>
          </div>
          <ul className="mt-3 space-y-2.5">
            {EFFECT_ROWS.map((e) => (
              <li key={e.title} className="relative rounded-xl border border-[#d5e3e5] bg-white py-[11px] pr-4 pl-[23px] lg:min-h-[70px]">
                <span aria-hidden="true" className="absolute -inset-y-px -left-px w-1.5 rounded-[3px]" style={{ background: e.c }} />
                <p className="text-sm font-bold" style={{ color: e.c }}>{e.title}</p>
                <p className="mt-1.5 text-xs break-keep" style={{ color: GRAY }}>{e.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Banner className="mt-3.5 lg:mt-3">인력 운영은 효율적으로, 단지 보안과 브랜드 가치는 더 높게.</Banner>
    </div>
  );
}

/** guard-phone-parking 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '1147:62743': OverviewSlide,
  '202:74': StructureSlide,
  '202:75': EffectSlide,
};
