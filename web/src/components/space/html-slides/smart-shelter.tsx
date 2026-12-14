import Image from 'next/image';
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { BODY, INK, MUTED, Note, TEAL, Wide, slideAssets } from './kit';

/**
 * 스마트 쉼터 제안서 장표(Figma PART 04-15) 3장을 HTML로 다시 그린 것.
 * 좌표·색·글자 크기는 장표(1280×720) 값 그대로. 쉼터 사진·대시보드 화면은 Figma에서 내보낸 그림이고,
 * 게이트웨이·환경 센서 사진의 다른 회사 로고는 지워 두었다(img/solutions/slides/smart-shelter/ui/).
 */

const { src } = slideAssets('smart-shelter/ui');

const SHADOW = 'shadow-[0_6px_18px_rgba(14,21,25,0.12)]';

/** 사진·화면 위 번호 표지(장표의 marker) */
function Marker({ n, s = 22, bg = TEAL, className = '', style }: { n: string; s?: number; bg?: string; className?: string; style?: CSSProperties }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full border-2 border-white leading-none font-bold text-white shadow-[0_2px_4px_rgba(0,0,0,0.25)] ${className}`}
      style={{ width: s, height: s, background: bg, fontSize: s > 20 ? 12 : 10.5, ...style }}
    >
      {n}
    </span>
  );
}

const ExampleTag = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <span className={`absolute h-5 rounded-full bg-[#0e15198c] px-[9px] text-[10px] leading-5 font-bold text-white ${className}`}>{children}</span>
);

function FlowArrow({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 26 12" width={26} height={12} aria-hidden="true" className={`shrink-0 ${className}`} fill="none" stroke={TEAL} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 6H25M19 1L25 6L19 11" />
    </svg>
  );
}

/* ══ 01 한눈에 보기 ══════════════════════════════ */

type Frame = [x: number, y: number, w: number, h: number];
type Callout = { n: string; x: number; y: number; label?: string; side?: 'l' | 'r'; s?: number };

const EXT: Frame = [69, 156, 720, 405];
const INT: Frame = [813, 156, 398, 224];
const EXT_CALLOUTS: Callout[] = [
  { n: '1', x: 375, y: 289, label: '에어컨 · 냉난방', side: 'l' },
  { n: '2', x: 406, y: 239, label: '공조 · 환기', side: 'l' },
  { n: '5', x: 478.25, y: 223, label: 'LED 조명', side: 'r' },
  { n: '4', x: 599.25, y: 187.63, label: 'CCTV', side: 'l' },
  { n: '3', x: 575.5, y: 326.25, label: '공기질 표시', side: 'l' },
];
const INT_CALLOUTS: Callout[] = [
  { n: '6', x: 1057.37, y: 226.53, label: '재실 · 환경 센서', side: 'l' },
  { n: '7', x: 1081.37, y: 226.53 },
  { n: '2', x: 1092.21, y: 321.2, label: '공기청정', side: 'l' },
  { n: '4', x: 1082.12, y: 185.69, s: 18 },
];

/** 장표 좌표의 표지를 사진 틀 안 비율 위치로 — 글 알약은 표지 옆에 붙여 두고 휴대폰에서는 감춘다(번호는 아래 범례가 풀어 준다) */
function Callouts({ frame: [fx, fy, fw, fh], items }: { frame: Frame; items: Callout[] }) {
  return (
    <div aria-hidden="true">
      {items.map((c) => {
        const left = ((c.x - fx) / fw) * 100;
        const top = ((c.y - fy) / fh) * 100;
        const s = c.s ?? 22;
        return (
          <span key={c.n + c.x}>
            <Marker n={c.n} s={s} className="absolute" style={{ left: `${left}%`, top: `${top}%` }} />
            {c.label ? (
              <span
                className="absolute hidden h-[21px] rounded-full bg-white/95 px-[9px] text-[11px] leading-[21px] font-bold whitespace-nowrap shadow-[0_2px_6px_rgba(14,21,25,0.18)] sm:block"
                style={{
                  color: INK,
                  top: `calc(${top}% + 1px)`,
                  ...(c.side === 'r' ? { left: `calc(${left}% + ${s + 5}px)` } : { right: `calc(${100 - left}% + 5px)` }),
                }}
              >
                {c.label}
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

const LEGEND: [n: string, t: string, d: string][] = [
  ['1', '에어컨 · 냉난방', '폭염 · 한파에 미리 가동'],
  ['2', '공조 · 공기청정', 'CO₂ · 미세먼지 높으면 강화'],
  ['3', '공기질 센서', 'PM2.5 · CO₂ 측정 · 표시'],
  ['4', 'CCTV', '실시간 영상 · 이상 시 알림'],
  ['5', 'LED 조명', '재실 · 일몰에 맞춰 밝기'],
  ['6', '재실 센서', '사람 있을 때만 가동'],
  ['7', '환경 센서', '온도 · 습도 측정'],
  ['G', '게이트웨이', '장비를 시옷에 연결'],
];

const FIELD: [img: string, w: number, h: number][] = [
  ['switch.webp', 19.1, 32],
  ['ir-remote.webp', 32, 32],
  ['env.webp', 32, 32],
  ['presence.webp', 32, 30.3],
];

export function OverviewSlide() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 lg:grid-cols-[720fr_398fr]">
        <div className={`relative aspect-[720/405] overflow-hidden rounded-[14px] bg-[#dfe6e9] ${SHADOW}`}>
          <Image src={src('exterior.webp')} alt="부스형 스마트 쉼터 외관 예시 이미지: 에어컨, 공조·환기, 공기질 표시, CCTV, LED 조명이 달린 유리 부스" fill unoptimized className="object-cover" />
          <ExampleTag className="bottom-2.5 left-3">예시 이미지</ExampleTag>
          <Callouts frame={EXT} items={EXT_CALLOUTS} />
        </div>
        <div>
          <div className={`relative aspect-[398/224] overflow-hidden rounded-[14px] bg-[#dfe6e9] ${SHADOW}`}>
            <Image src={src('interior.webp')} alt="쉼터 내부 예시 이미지: 벽걸이 에어컨, 재실·환경 센서, 공기청정기, 천장 CCTV" fill unoptimized className="object-cover" />
            <ExampleTag className="bottom-2 left-2.5">예시 이미지</ExampleTag>
            <Callouts frame={INT} items={INT_CALLOUTS} />
          </div>
          <ol className="mt-3 grid grid-cols-2 gap-x-2 gap-y-1.5 rounded-[14px] bg-[#f2f6f7] px-3.5 py-3.5 lg:h-[169px] lg:grid-cols-[192px_1fr] lg:gap-x-0">
            {LEGEND.map(([n, t, d]) => (
              <li key={n} className="flex gap-1.5 break-keep">
                <Marker n={n} s={18} bg={n === 'G' ? BODY : TEAL} />
                <span className="min-w-0">
                  <span className="block text-xs leading-[17px] font-bold" style={{ color: INK }}>{t}</span>
                  <span className="block text-[10.5px] leading-[14px]" style={{ color: BODY }}>{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="mt-[15px] flex flex-col items-center gap-3 rounded-[14px] bg-[#f2f6f7] px-5 py-4 lg:h-[90px] lg:flex-row lg:items-start lg:justify-start lg:gap-0 lg:pt-[18px] lg:pb-0">
        <div className="relative flex flex-col items-center gap-1.5 lg:mt-[18px]">
          <p className="text-[12.5px] leading-[18px] font-bold lg:absolute lg:bottom-full lg:left-0 lg:mb-1.5" style={{ color: INK }}>현장 장비</p>
          <ul className="flex gap-2">
            {FIELD.map(([img, w, h]) => (
              <li key={img} className="grid size-10 place-items-center">
                <Image src={src(img)} alt="" width={w} height={h} unoptimized className="mix-blend-multiply" style={{ width: w, height: h }} />
              </li>
            ))}
          </ul>
        </div>
        <FlowArrow className="rotate-90 lg:mt-[32px] lg:ml-4 lg:rotate-0" />
        <div className="relative flex flex-col items-center gap-0.5 lg:mt-[10px] lg:ml-[9px]">
          <p className="text-[10.5px] leading-[14px] font-medium whitespace-nowrap lg:absolute lg:bottom-full lg:left-1/2 lg:mb-0.5 lg:-translate-x-1/2" style={{ color: BODY }}>게이트웨이</p>
          <span className="grid size-14 place-items-center">
            <Image src={src('gateway.webp')} alt="게이트웨이 사진" width={44} height={44} unoptimized className="size-11 mix-blend-multiply" />
          </span>
        </div>
        <FlowArrow className="rotate-90 lg:mt-[32px] lg:ml-[11px] lg:rotate-0" />
        <div className="flex flex-col items-center gap-3 sm:flex-row lg:ml-[9px] lg:items-start lg:gap-4">
          <span className="block w-32 shrink-0 rounded-md bg-[#1d2326] p-[5px]">
            <Image src={src('dashboard-mini.webp')} alt="시옷 통합관제 화면 예시: 쉼터 상태 요약, 지도, 현황 표" width={354} height={198} unoptimized className="block h-auto w-full rounded-[2px]" />
          </span>
          <div className="text-center whitespace-nowrap sm:text-left lg:mt-2.5 lg:w-[219px]">
            <p className="text-[13.5px] leading-[19px] font-bold" style={{ color: INK }}>시옷 통합관제</p>
            <p className="mt-px text-[11.5px] leading-4" style={{ color: BODY }}>쉼터마다 온도 · 공기질 · 재실 · 영상을<br />한 화면에서 실시간으로</p>
          </div>
        </div>
        <FlowArrow className="rotate-90 lg:mt-[32px] lg:rotate-0" />
        <ul className="flex flex-wrap justify-center gap-2 lg:mt-[26px] lg:ml-[11px] lg:flex-nowrap">
          {['자동 제어', '이상 알림', '모바일 관제', '월간 리포트'].map((t) => (
            <li key={t} className="h-[23px] rounded-full px-[9px] text-xs leading-[23px] font-bold whitespace-nowrap text-white" style={{ background: TEAL }}>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ══ 02 자동화 ════════════════════════════════ */

/** 하루 타임라인 — 장표 좌표 x 112~802(05시~24시)를 그림 폭의 비율로 */
const px = (x: number) => `${((x - 112) / 690) * 100}%`;

const OCC: [x: number, h: number][] = [
  [149.32, 3.6], [185.63, 10.8], [203.79, 21.6], [221.95, 28.8], [240.11, 25.2], [258.26, 10.8], [294.58, 3.6], [330.89, 3.6],
  [367.21, 14.4], [385.37, 18], [403.53, 7.2], [512.47, 7.2], [548.79, 14.4], [566.95, 25.2], [585.11, 28.8], [603.26, 21.6],
  [621.42, 14.4], [657.74, 7.2], [694.05, 3.6], [730.37, 3.6], [784.84, 3.6],
];

type Seg = [x: number, w: number, bg: string, label?: string, color?: string];
const ROWS: [name: string, y: number, segs: Seg[]][] = [
  ['조명', 85, [[112, 36.316, '#ffcf4d59'], [148.32, 152.526, '#ffcf4d', 'ON'], [366.21, 47.211, '#ffcf4d'], [511.47, 236.053, '#ffcf4d', 'ON'], [747.53, 54.474, '#ffcf4d73']]],
  ['냉난방', 115, [[177.37, 98.053, '#c97a12', '냉방'], [358.95, 54.474, '#c97a12'], [413.42, 98.053, '#c97a1259', '절전', BODY], [511.47, 163.421, '#c97a12', '냉방']]],
  ['공조', 145, [[112, 690, '#0a768340'], [195.53, 69, TEAL, '강화'], [558.68, 72.632, TEAL, '강화']]],
  ['CCTV', 175, [[112, 690, '#54626a4d', '상시 녹화', BODY]]],
];
const HOURS: [x: number, t: string][] = [[112, '05시'], [220.95, '08시'], [329.89, '11시'], [438.84, '14시'], [547.79, '17시'], [656.74, '20시'], [802, '24시']];

function DayTimeline() {
  return (
    <div
      role="img"
      aria-label="여름 평일 하루 예시(외기 최고 33℃): 재실이 많은 출근·퇴근 시간에 조명과 냉방이 켜지고, 비어 있는 낮에는 냉난방 절전, 공조는 혼잡할 때 강화, CCTV는 상시 녹화하다 심야 장시간 체류를 알림"
      className="relative h-[226px] rounded-[14px] bg-[#f2f6f7]"
    >
      <p className="absolute top-3 left-4 text-xs leading-[17px] font-bold" style={{ color: INK }}>예시 · 여름 평일 하루</p>
      <p className="absolute top-[13px] right-4 text-[11px] leading-[15px] font-medium text-[#c97a12]">외기 최고 33℃</p>
      {ROWS.map(([name], i) => (
        <p key={name} className="absolute left-4 text-[11.5px] leading-4 font-bold" style={{ color: INK, top: 82 + 30 * i }}>{name}</p>
      ))}
      <p className="absolute top-[52px] left-4 text-[11.5px] leading-4 font-bold" style={{ color: INK }}>재실</p>
      <div className="absolute inset-y-0 right-5 left-28">
        {HOURS.map(([x, t]) => (
          <span key={t}>
            <span className="absolute top-[38px] h-40 w-px bg-[#e1e9ec]" style={{ left: px(x) }} />
            <span className="absolute top-[200px] -translate-x-1/2 text-[10px] leading-[13px] font-medium whitespace-nowrap" style={{ left: px(x), color: MUTED }}>{t}</span>
          </span>
        ))}
        {OCC.map(([x, h]) => (
          <span key={x} className="absolute rounded-[2px] bg-[#4f5bd5]" style={{ left: px(x), width: `${(12 / 690) * 100}%`, top: 72 - h, height: h }} />
        ))}
        {ROWS.map(([name, y, segs]) =>
          segs.map(([x, w, bg, label, color]) => (
            <span
              key={name + x}
              className="absolute flex h-[11px] items-center overflow-hidden rounded-[5.5px] pl-1.5 text-[9.5px] leading-none font-bold whitespace-nowrap"
              style={{ left: px(x), width: `${(w / 690) * 100}%`, top: y, background: bg, color: color ?? '#fff' }}
            >
              {label}
            </span>
          )),
        )}
        <span className="absolute top-[158px] right-[0.7%] text-[9.5px] leading-[13px] font-bold whitespace-nowrap text-[#e5484d]">심야 장시간 체류 알림</span>
        <span className="absolute top-[174px] size-[13px] rounded-full bg-[#e5484d]" style={{ left: px(774.21) }} />
      </div>
    </div>
  );
}

const AUTO_RULES: [when: string, then: string, by: string][] = [
  ['사람이 들어오면', '조명 · 냉난방 ON', '재실 센서'],
  ['10분간 아무도 없으면', '조명 디밍 · 냉난방 절전', '재실 센서'],
  ['32℃ 이상 · 영하', '냉난방 미리 가동', '환경 센서 · 기상'],
  ['CO₂ · 미세먼지 나쁨', '공조 · 공기청정 강화', '공기질 센서'],
  ['심야 장시간 체류', '관제 알림 · CCTV 확인', '재실 센서 + CCTV'],
  ['일몰 · 심야', '조명 보안 모드', '시간 조건'],
];

export function AutomationSlide() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-x-5 gap-y-4 lg:grid-cols-[300fr_822fr]">
        <div className={`relative aspect-[300/226] overflow-hidden rounded-[14px] bg-[#dfe6e9] ${SHADOW}`}>
          <Image src={src('interior.webp')} alt="쉼터 내부 예시 이미지: 벤치에 앉은 이용자, 에어컨과 공기청정기" fill unoptimized className="object-cover" />
          <ExampleTag className="bottom-2 left-2.5">예시 이미지</ExampleTag>
        </div>
        <div>
          <Wide minWidth={600}><DayTimeline /></Wide>
        </div>
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-x-3.5 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {AUTO_RULES.map(([when, then, by]) => (
          <li key={when} className="flex items-start justify-between gap-2 rounded-xl border border-[#d5e3e5] bg-white pt-[11px] pr-[13px] pb-4 pl-[15px] lg:h-[82px] lg:pr-[11px]">
            <span className="pt-0.5 break-keep">
              <span className="block text-[13.5px] leading-[19px] font-bold" style={{ color: INK }}>{when}</span>
              <span className="mt-[5px] block text-[13.5px] leading-[19px] font-bold" style={{ color: TEAL }}>→ {then}</span>
            </span>
            <span className="h-5 shrink-0 rounded-full bg-[#eef3f4] px-[9px] text-[10px] leading-5 font-bold whitespace-nowrap" style={{ color: BODY }}>{by}</span>
          </li>
        ))}
      </ul>
      <p className="mt-[26px] flex min-h-16 items-center rounded-2xl px-7 py-4 text-base font-bold break-keep text-white" style={{ background: TEAL }}>
        사람이 있을 때만 쾌적하게, 비어 있으면 절전 · 조건 값은 현장과 지자체 기준에 맞춰 바꿀 수 있습니다
      </p>
    </div>
  );
}

/* ══ 03 통합 관제 ═════════════════════════════ */

/** 대시보드 화면(장표 x 81~841, y 172~600) 위 번호 표지 */
const SCREEN_MARKS: [n: string, x: number, y: number][] = [
  ['1', 82.67, 220.11], ['2', 82.67, 275], ['3', 386.67, 275], ['4', 635.78, 275], ['5', 82.67, 436.5], ['6', 513.33, 436.5],
];

const PARTS: [t: string, d: string][] = [
  ['오늘 한눈에', '운영 쉼터 · 이용 인원 · 평균 온도 · PM2.5 · 전력'],
  ['쉼터 지도', '18곳 위치와 상태를 색으로 표시'],
  ['실시간 상태 · CCTV', '선택한 쉼터의 영상 · 수치를 보고 장비를 바로 제어'],
  ['이상 · 알림', '자동 처리 · 처리 중 · 확인 필요로 나눠 표시'],
  ['쉼터별 현황', '주의 · 이상 쉼터를 표에서 바로 찾기'],
  ['시간대별 이용 · 전력', '혼잡한 시간과 전력 사용 추이'],
];

export function ControlSlide() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-x-6 gap-y-8 lg:grid-cols-[784fr_334fr]">
        <div>
          <div className="relative rounded-2xl bg-[#1d2326] p-2 drop-shadow-[0_8px_11px_rgba(14,21,25,0.16)] sm:p-3">
            <div className="relative">
              <Image
                src={src('dashboard.webp')}
                alt="시옷 스마트 쉼터 통합 관제 화면 예시: 운영 쉼터 18곳·이용 인원·평균 온도·PM2.5·전력 요약, 쉼터 지도, 쉼터 07 실시간 CCTV와 장비 상태, 이상·알림 목록, 쉼터별 현황 표, 시간대별 이용 인원·전력 그래프"
                width={1520}
                height={855}
                unoptimized
                className="block h-auto w-full rounded-[4px]"
              />
              <div aria-hidden="true">
                {SCREEN_MARKS.map(([n, x, y]) => (
                  <Marker key={n} n={n} className="absolute" style={{ left: `${((x - 81) / 760) * 100}%`, top: `${((y - 172) / 428) * 100}%` }} />
                ))}
              </div>
            </div>
            <span className="absolute right-3 bottom-3 h-5 rounded-full bg-[#0e151999] px-[9px] text-[10px] leading-5 font-bold text-white sm:right-[22px] sm:bottom-[22px]">예시 화면</span>
          </div>
          <div aria-hidden="true" className="relative -mx-2 h-3 rounded-md bg-[#c9d1d5] sm:-mx-5">
            <span className="absolute top-0 left-1/2 h-[5px] w-20 -translate-x-1/2 rounded-[3px] bg-[#aeb9be]" />
          </div>
        </div>
        <div>
          <ol className="space-y-[18px] lg:pt-1">
            {PARTS.map(([t, d], i) => (
              <li key={t} className="flex gap-2 break-keep">
                <Marker n={String(i + 1)} />
                <span className="lg:mt-px">
                  <span className="block text-sm leading-5 font-bold" style={{ color: INK }}>{t}</span>
                  <span className="mt-px block text-[11.5px] leading-4" style={{ color: BODY }}>{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-[30px] flex gap-2.5 rounded-2xl border border-[#e6ebed] bg-white py-3 pr-3 pl-[13px] drop-shadow-[0_6px_8px_rgba(14,21,25,0.14)] lg:h-[78px] lg:pt-[11px] lg:pb-0">
            <span className="grid size-9 shrink-0 place-items-center lg:mt-0.5">
              <Image src={src('siot')} alt="SIOT" width={28} height={7} className="h-[7.1px] w-7" />
            </span>
            <span className="min-w-0 break-keep">
              <span className="block text-[10.5px] leading-[14px] font-medium text-[#7d8b93]">시옷 · 지금</span>
              <span className="mt-0.5 block text-[13px] leading-[18px] font-bold" style={{ color: INK }}>쉼터 11 · 에어컨 통신 끊김</span>
              <span className="mt-0.5 block text-[11px] leading-[15px]" style={{ color: BODY }}>확인 필요 · 담당자에게 점검 요청을 보냈습니다</span>
            </span>
          </div>
          <p className="mt-2 text-[11px] leading-[15px] font-medium break-keep" style={{ color: BODY }}>모바일 관제: 이상이 생기면 담당자 휴대폰으로 바로 알림</p>
        </div>
      </div>
      <Note className="mt-11">※ 대시보드 화면 · 쉼터 이름 · 수치는 예시입니다</Note>
    </div>
  );
}

/** smart-shelter 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '1148:62760': OverviewSlide,
  '202:93': AutomationSlide,
  '202:94': ControlSlide,
};
