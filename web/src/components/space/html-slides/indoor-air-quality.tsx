import Image from 'next/image';
import type { ComponentType, ReactNode } from 'react';
import { BODY, INK, MUTED, Note, SwipeHint, TEAL, Txt, Wide, slideAssets } from './kit';

/**
 * 실내 공기질 관리 제안서 장표(Figma PART 04-05) 4장을 HTML로 다시 그린 것.
 * 좌표·색·글자 크기는 장표(1280×720) 값 그대로. 평면도는 Figma에서 벡터로 내보낸 SVG(plan*.svg), 그래프 선은 SVG 조각.
 * 기기 사진의 다른 회사 로고는 지워 두었다(img/solutions/slides/indoor-air-quality/ui/).
 */

const { src, Pic } = slideAssets('indoor-air-quality/ui');

const SectionChip = ({ children }: { children: ReactNode }) => (
  <h4 className="inline-block rounded-full px-3 py-1 align-top text-[13px] leading-4 font-bold break-keep text-white" style={{ background: TEAL }}>{children}</h4>
);

function Arrow({ size = 16, className = '' }: { size?: number; className?: string }) {
  return <Image src={src('arrow')} alt="" width={size} height={size} className={`shrink-0 ${className}`} />;
}

const Banner = ({ children }: { children: ReactNode }) => (
  <p className="mt-3 flex min-h-16 items-center rounded-2xl px-7 py-4 text-base font-bold break-keep text-white" style={{ background: TEAL }}>{children}</p>
);

/* ══ 01 한눈에 보기 ══════════════════════════════ */

const SENSES = ['CO₂', 'PM2.5', 'PM10', 'PM1.0', '포름알데히드', '화학물질', '온도', '습도', '조도'];

function SensorCard() {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-[#f2f6f7] px-3 pt-2.5 pb-4 lg:h-[240px] lg:px-[13px]">
      <span className="relative size-[114px] shrink-0">
        <Image src={src('sensor.webp')} alt="벽부형 공기질 측정기 사진" fill unoptimized className="object-contain p-2 mix-blend-multiply" />
      </span>
      <p className="mt-1.5 text-[15px] leading-[21px] font-bold" style={{ color: INK }}>벽부형 공기질 측정기</p>
      <p className="mt-px text-[10.5px] leading-[14px] text-[#7d8b93]">C068 · ZigBee · 86 규격 벽 매립</p>
      <ul className="mt-1.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 self-stretch">
        {SENSES.map((s) => (
          <li key={s} className="rounded-full border border-[#dce5e8] bg-white px-[7px] py-[2.5px] text-[9.5px] leading-[13px] font-bold" style={{ color: INK }}>{s}</li>
        ))}
        <li className="ml-1.5 text-[11px] leading-[15px] font-bold" style={{ color: TEAL }}>9가지 동시 측정</li>
      </ul>
    </div>
  );
}

function Gateway() {
  return (
    <div className="flex flex-col items-center gap-2 lg:flex-row lg:gap-0">
      <Arrow className="rotate-90 lg:ml-[3px] lg:rotate-0" />
      {/* lg: Figma에서 동그라미·알약·설명 묶음은 화살표 줄보다 24px 아래, 가운데는 x 376 */}
      <div className="flex flex-col items-center lg:mt-12 lg:-ml-1 lg:w-[112px]">
        <span className="relative size-[100px]">
          <Image src={src('gw-circle')} alt="" fill />
          <Image src={src('gateway.webp')} alt="게이트웨이 사진" width={64} height={58} unoptimized className="absolute top-5 left-[18px] h-[58px] w-16 object-contain" />
        </span>
        <p className="mt-2 inline-flex items-center gap-[5px] rounded-full border border-[#dce5e8] bg-white px-2.5 py-[5px] whitespace-nowrap">
          <Image src={src('siot')} alt="SIOT" width={51} height={13} className="h-[13px] w-auto" />
          <span className="text-[13px] leading-4 font-bold" style={{ color: INK }}>(시옷)</span>
        </p>
        <p className="mt-2 text-center text-xs leading-[17px] lg:mt-1.5" style={{ color: BODY }}>기준값 넘으면<br />자동 실행</p>
      </div>
      <Arrow className="rotate-90 lg:ml-0.5 lg:rotate-0" />
    </div>
  );
}

const CELLS = [
  { when: 'CO₂ · 화학물질 ↑', ctrl: 'ctrl-general.webp', ctrlName: '제너럴 컨트롤러', ill: 'ill-fan', name: '환풍기', act: '환기 ON' },
  { when: 'CO₂ ↑', ctrl: 'ctrl-rs485.webp', ctrlName: 'RS485 컨버터', ill: 'ill-erv', name: '전열교환기', act: '급 · 배기 ON' },
  { when: 'CO₂ ↑ 계속', ctrl: 'ctrl-plug.webp', ctrlName: '스마트 플러그', ill: 'ill-o2', name: '산소발생기', act: '산소 공급 ON' },
  { when: '미세먼지 ↑', ctrl: 'ctrl-ir.webp', ctrlName: '스팟 IR 리모컨', ill: 'ill-purifier', name: '공기청정기', act: '청정 모드 ON' },
];

function Cell({ c }: { c: (typeof CELLS)[number] }) {
  return (
    <li className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 rounded-[14px] bg-[#f2f6f7] px-3.5 py-3 lg:block lg:h-[114px] lg:p-0">
      <div className="min-w-0 lg:absolute lg:top-3 lg:left-3.5 lg:w-[180px]">
        <p className="inline-block rounded-full border border-[#f7d39b] align-top bg-[#fff1dc] px-[9px] py-[3px] text-[13px] leading-4 font-bold whitespace-nowrap text-[#b86200]">{c.when}</p>
        <div className="mt-3 flex items-center gap-1.5 lg:mt-2.5 lg:gap-2">
          <span className="relative h-[54px] w-[66px] shrink-0">
            <Image src={src(c.ctrl)} alt="" fill unoptimized className="object-contain p-[5px] mix-blend-multiply" />
          </span>
          <span className="min-w-0 flex-1 text-[11px] leading-[15px] break-keep text-[#7d8b93]">{c.ctrlName}</span>
          <Arrow size={14} className="lg:mb-2" />
        </div>
      </div>
      <div className="flex items-center gap-2.5 lg:absolute lg:top-[22px] lg:left-[204px]">
        <Image src={src(c.ill)} alt="" width={70} height={70} className="size-11 sm:size-14 lg:size-[70px]" />
        <div className="shrink-0 lg:mt-1">
          <p className="text-lg leading-[25px] font-bold" style={{ color: INK }}>{c.name}</p>
          <p className="mt-[7px] inline-block rounded-full border border-[#bfe3e9] bg-[#e3f3f6] px-[9px] py-[3px] text-xs leading-[14px] font-bold whitespace-nowrap" style={{ color: TEAL }}>{c.act}</p>
        </div>
      </div>
    </li>
  );
}

const LEGEND = ['환풍기', '전열교환기', '산소발생기', '공기청정기', '공기질 측정기', '게이트웨이'];
const X9: [number, string][] = [[561.55, '9시'], [651.1, '11시'], [738.51, '13시'], [825.2, '15시'], [912.59, '17시'], [1000, '19시']];

function MiniChart() {
  return (
    <svg viewBox="496 476 516 176" className="block h-auto w-full" role="img" aria-label="CO₂ 농도 예시 그래프: 도입 전에는 오후 내내 기준값을 넘고, 도입 후에는 기준에 닿기 전 환기가 켜져 기준 아래로 유지됨">
      <rect x={520} y={492} width={14} height={3} rx={1} fill="#9aa6ab" />
      <Txt x={540} cy={493} s={10.5} c={BODY} w={400}>도입 전</Txt>
      <rect x={590} y={492} width={14} height={3} rx={1} fill="#008c99" />
      <Txt x={610} cy={493} s={10.5} c="#008c99">도입 후</Txt>
      <Txt x={920} cy={492.5} s={10} c={MUTED} w={400}>예시 · CO₂ ppm</Txt>
      <rect x={520} y={536} width={480} height={1} fill="#dfe6e9" />
      <rect x={520} y={608} width={480} height={1} fill="#dfe6e9" />
      <Pic n="a-area" x={520} y={574.99} w={480} h={51.011} />
      <Pic n="a-before" x={518.75} y={512.89} w={482.5} h={109.887} />
      <Pic n="a-after" x={518.5} y={573.49} w={483.001} h={49.5354} />
      <Pic n="a-base" x={520} y={570.8} w={480} h={1.2} />
      <Txt x={966} cy={563.5} s={10} c="#d9534f">기준값</Txt>
      <Pic n="a-dot" x={628.69} y={571.38} w={9} />
      <Pic n="a-dot" x={799.2} y={570.63} w={9} />
      <Txt x={613.19} cy={562.38} s={10} c="#4f5bd5">환기 ON</Txt>
      <Txt x={783.7} cy={561.63} s={10} c="#4f5bd5">환기 ON</Txt>
      {X9.map(([x, t]) => <Txt key={t} x={x} cy={638.5} s={10} c={MUTED} w={400} a="middle">{t}</Txt>)}
    </svg>
  );
}

const NOTES = [
  { k: '도입 전', c: '#7d8b93', title: '오후 내내 기준 초과', desc: '답답함을 느낀 뒤에야 창문 개방' },
  { k: '도입 후', c: '#008c99', title: '기준 아래로 유지', desc: '기준 도달 전 환기 자동 가동' },
  { k: '함께 남는 것', c: '#4f5bd5', title: '구역별 측정 이력', desc: '대시보드 · 알림으로 근거 축적' },
];

export function OverviewSlide() {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SectionChip>① 측정 → 판단 → 제어: 기준을 넘으면 알맞은 장비가 켜집니다</SectionChip>
        <p className="rounded-full border bg-white px-[11px] py-1 text-[11.5px] leading-[15px] font-bold break-keep" style={{ color: TEAL, borderColor: TEAL }}>
          기준 아래로 내려오면 자동 OFF · 필요할 때만 가동
        </p>
      </div>
      <div className="mt-4 grid grid-cols-1 items-center gap-x-0 gap-y-3 lg:mt-[7px] lg:grid-cols-[236fr_150fr_756fr]">
        <SensorCard />
        <Gateway />
        <ul className="grid gap-3 lg:grid-cols-2">
          {CELLS.map((c) => <Cell key={c.name} c={c} />)}
        </ul>
      </div>
      <div className="mt-3.5 grid grid-cols-1 gap-x-[22px] gap-y-8 lg:grid-cols-[405fr_715fr]">
        <div>
          <SectionChip>② 구역마다 측정기, 장비 옆에 제어기</SectionChip>
          <div className="mt-3 grid grid-cols-[257fr_126fr] gap-x-[22px] lg:mt-2.5">
            <div className="self-start">
              <Image
                src={src('plan-small.svg')}
                alt="사무실 배치 예시 평면도: 회의실·라운지·오픈 오피스에 공기질 측정기, 그 옆에 환풍기·전열교환기·산소발생기·공기청정기, 입구 쪽에 게이트웨이"
                width={257}
                height={174}
                className="block h-auto w-full"
              />
            </div>
            <div className="flex flex-col">
              <ol className="space-y-2">
                {LEGEND.map((t, i) => (
                  <li key={t} className="flex items-center gap-1.5 text-[11.5px] leading-[17px] font-medium" style={{ color: INK }}>
                    <span className="grid size-4 shrink-0 place-items-center rounded-full text-[9.5px] font-bold text-white" style={{ background: i < 4 ? TEAL : INK }}>{i + 1}</span>
                    {t}
                  </li>
                ))}
              </ol>
              <p className="mt-auto pt-2 text-[10.5px] leading-[14px] lg:mt-3.5 lg:pt-0" style={{ color: MUTED }}>사무실 배치 예시</p>
            </div>
          </div>
        </div>
        <div>
          <SectionChip>③ 답답해지기 전에 공기가 바뀝니다</SectionChip>
          <div className="mt-2 grid grid-cols-1 gap-y-3 rounded-[14px] bg-[#f4f8f9] pb-4 lg:grid-cols-[516fr_199fr] lg:pb-0">
            <div>
              <div className="overflow-x-auto">
                <div className="min-w-[520px] sm:min-w-0"><MiniChart /></div>
              </div>
              <div className="px-4"><SwipeHint /></div>
            </div>
            <ul className="space-y-2.5 px-4 lg:space-y-1.5 lg:px-0 lg:pt-2.5 lg:pl-1.5">
              {NOTES.map((n) => (
                <li key={n.k} className="flex gap-[9px]">
                  <span className="my-0.5 w-[3px] shrink-0 rounded-[1.5px]" style={{ background: n.c }} />
                  <span className="break-keep">
                    <span className="block text-[10.5px] leading-[14px] font-bold" style={{ color: n.c }}>{n.k}</span>
                    <span className="block text-[12.5px] leading-[18px] font-bold lg:mt-px" style={{ color: INK }}>{n.title}</span>
                    <span className="block text-[10.5px] leading-[14px] lg:mt-px" style={{ color: BODY }}>{n.desc}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Note className="mt-5!">※ 기준값 · 연동 방식은 현장 장비에 맞춰 설정 (예시) · 배치는 실제 도면과 기존 공조 설비 확인 후 설계 · 가전 그림은 예시 이미지</Note>
    </div>
  );
}

/* ══ 02 장비 배치예상도 ═════════════════════════ */

type Device = [name: string, sub: string, thumb: string];
const CONTROL: Device[] = [
  ['환풍기', '제너럴 컨트롤러 C029', 'ill-fan'],
  ['전열교환기', 'RS485 컨버터 C028', 'ill-erv'],
  ['산소발생기', '스마트 플러그 C078', 'ill-o2'],
  ['공기청정기', '스팟 IR 리모컨 C030', 'ill-purifier'],
];
const SENSE: Device[] = [
  ['공기질 측정기', 'C068 · 구역마다 벽 매립', 'sensor.webp'],
  ['게이트웨이', 'C013 스마트 스테이션', 'gateway.webp'],
];

function Devices({ title, color, items, start }: { title: string; color: string; items: Device[]; start: number }) {
  return (
    <div>
      <h4 className="border-b-2 pb-1 text-[19px] font-bold" style={{ color, borderColor: color }}>{title}</h4>
      <ol className="mt-[9px] space-y-2.5">
        {items.map(([name, sub, thumb], i) => (
          <li key={name} className="flex items-center">
            <span className="grid size-[30px] shrink-0 place-items-center rounded-full text-[15px] font-bold text-white" style={{ background: color }}>{start + i}</span>
            <span className="relative ml-1.5 h-[42px] w-[54px] shrink-0">
              {thumb.endsWith('.webp') ? (
                <Image src={src(thumb)} alt="" width={48} height={36} unoptimized className="absolute top-0.5 left-0.5 h-9 w-12 object-contain mix-blend-multiply" />
              ) : (
                <Image src={src(thumb)} alt="" width={38} height={38} className="absolute top-px left-[7px] size-[38px]" />
              )}
            </span>
            <span className="ml-2.5 min-w-0">
              <span className="block text-[17px] leading-tight whitespace-nowrap" style={{ color: INK }}>{name}</span>
              <span className="mt-0.5 block text-xs" style={{ color: MUTED }}>{sub}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const RULES: [string, string, boolean?][] = [['CO₂ ↑', '1 · 2 ON'], ['CO₂ ↑ 계속', '3 ON'], ['미세먼지 ↑', '4 ON'], ['기준 아래', '자동 OFF', true]];

export function PlanSlide() {
  return (
    <div className="relative isolate">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[-128%] left-[60.5%] h-[179%] w-[96.3%] lg:top-[-670px] lg:left-[691px] lg:h-[900px] lg:w-[1100px]" style={{ background: 'radial-gradient(closest-side, rgba(205,238,242,0.75), rgba(255,255,255,0))' }} />
      </div>
      <div className="grid grid-cols-1 items-start gap-x-[29px] gap-y-8 lg:grid-cols-[628px_485px]">
        <div className="lg:pl-px">
          <Wide minWidth={560}>
            <div>
            <Image
              src={src('plan.svg')}
              alt="사무실 평면도 예시: 회의실에 1 환풍기, 오픈 오피스 가운데 2 전열교환기와 창가 3 산소발생기, 라운지에 4 공기청정기, 구역마다 벽에 5 공기질 측정기, 입구 쪽 벽에 6 게이트웨이"
              width={627}
              height={425}
              className="block h-auto w-full"
              />
            </div>
          </Wide>
        </div>
        <div>
          <div className="grid gap-x-[19px] gap-y-8 sm:grid-cols-2">
            <Devices title="제어" color={TEAL} items={CONTROL} start={1} />
            <div>
              <Devices title="측정 · 연결" color={INK} items={SENSE} start={5} />
              <div className="mt-5 rounded-xl bg-[#f2f6f7] px-4 pt-3.5 pb-3.5 lg:mt-[26px] lg:h-[150px]">
                <p className="text-[13px] font-bold" style={{ color: TEAL }}>자동화 예시</p>
                <dl className="mt-[9px] grid grid-cols-[90px_22px_1fr] gap-y-1.5 text-[13px] leading-[19px] font-bold">
                  {RULES.map(([k, v, off]) => (
                    <div key={k} className="contents">
                      <dt style={{ color: INK }}>{k}</dt>
                      <dd aria-hidden="true" style={{ color: MUTED }}>→</dd>
                      <dd style={{ color: off ? BODY : TEAL }}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
          <p className="mt-[18px] text-sm break-keep" style={{ color: BODY }}>※ 배치는 예시, 실제 도면 · 기존 공조 설비 확인 후 설계</p>
        </div>
      </div>
    </div>
  );
}

/* ══ 03 공기질 대시보드 ══════════════════════════ */

const ZONES1 = [
  { name: '회의실 A', bg: 'rgba(217,83,79,0.22)', alert: true },
  { name: '오픈 오피스', bg: '#cdebee' },
];
const ZONES2 = [
  { name: '라운지', bg: '#7fcbd2' },
  { name: '회의실 B', bg: '#cdebee' },
  { name: '탕비실', bg: '#b8e2e6' },
];

function Zone({ name, bg, alert }: { name: string; bg: string; alert?: boolean }) {
  return (
    <li className="relative rounded-[3px] px-[7px] pt-[7px]" style={{ background: bg }}>
      <span className="block text-[11px] leading-4 font-bold" style={{ color: alert ? '#d9534f' : INK }}>{name}</span>
      {alert ? (
        <>
          <Image src={src('ring')} alt="" width={22} height={22} className="absolute top-[53.5%] left-[37.5%]" />
          <span className="absolute bottom-2 left-[7px] text-[10px] font-bold text-[#d9534f]">CO₂ 높음</span>
        </>
      ) : null}
    </li>
  );
}

const KPIS = [
  { k: 'CO₂', v: '1,180', u: 'ppm', bar: '#d9534f', alert: true },
  { k: 'PM2.5', v: '12', u: '㎍/㎥', bar: '#008c99' },
  { k: '온도', v: '24.1', u: '℃', bar: '#c97a12' },
  { k: '습도', v: '43', u: '%', bar: '#4f5bd5' },
];

const DASH_RULES = [
  { tag: 'IF', bg: '#d9534f', t: 'CO₂ ≥ 기준값' },
  { tag: 'THEN', bg: '#008c99', t: '환기팬 · 공조 ON' },
  { tag: 'AND', bg: '#008c99', t: '산소발생기 가동' },
  { tag: 'NOTIFY', bg: '#c97a12', t: '담당자 알림' },
];

function TrendChart() {
  return (
    <svg viewBox="530 360 420 210" className="block h-auto w-full" role="img" aria-label="회의실 A CO₂ 추이 예시: 기준을 넘어서자 환기가 켜지고 농도가 내려감">
      <Pic n="d-grid" x={559.48} y={539.5} w={371} h={1} />
      <Pic n="d-base" x={559.26} y={419.25} w={371.5} h={1.5} />
      <Txt x={906} y={404} s={9} c="#d9534f">기준</Txt>
      <Pic n="d-area" x={560} y={402} w={370} h={138} />
      <Pic n="d-line" x={559} y={401} w={372.001} h={110} />
      <Pic n="d-dot" x={790.45} y={397} w={10} />
      <Pic n="d-arrow" x={830.34} y={387.25} w={5.5} h={25.5} />
      <Pic n="d-head" x={828.09} y={403.57} w={8.37} h={9.18} />
      <Txt x={837.09} y={374} s={10} c="#4f5bd5">환기 ON</Txt>
    </svg>
  );
}

export function DashboardSlide() {
  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-[#d5e3e5] bg-white lg:h-[420px]">
        <div className="flex h-11 items-center justify-between bg-[#0e1519] pr-4 pl-6 sm:pr-[41px] lg:pl-[23px]">
          <p className="flex items-center text-[13px] font-bold text-white">
            <Image src={src('siot-white')} alt="SIOT" width={42} height={11} className="h-[10.66px] w-auto" />
            (시옷) · 공기질 대시보드
          </p>
          <span className="rounded-[11px] bg-white/12 px-2.5 py-[3px] text-[10px] font-bold text-white">예시 화면</span>
        </div>
        <div className="grid grid-cols-1 gap-x-[31px] gap-y-6 px-4 pt-4 pb-5 sm:px-6 lg:grid-cols-[406px_664px] lg:pt-[15px] lg:pr-0 lg:pl-[23px]">
          <div>
            <h4 className="text-xs font-bold" style={{ color: INK }}>3F 평면 · 구역별 상태</h4>
            <ul className="mt-3 grid aspect-[400/114] grid-cols-[144fr_244fr] gap-3 lg:mx-[3px] lg:mt-[13px]">
              {ZONES1.map((z) => <Zone key={z.name} {...z} />)}
            </ul>
            <ul className="mt-3 grid aspect-[400/98] grid-cols-[194fr_94fr_88fr] gap-3 lg:mx-[3px]">
              {ZONES2.map((z) => <Zone key={z.name} {...z} />)}
            </ul>
            <ul className="mt-4 flex gap-x-8 text-[10px] text-[#5a666b] lg:gap-x-0">
              {[['#cdebee', '좋음'], ['#7fcbd2', '보통'], ['rgba(217,83,79,0.6)', '나쁨']].map(([c, t]) => (
                <li key={t} className="flex items-center gap-[5px] lg:w-[70px]"><span className="size-3 rounded-[3px]" style={{ background: c }} />{t}</li>
              ))}
            </ul>
          </div>
          <div className="lg:-mt-1">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-[repeat(4,156px)]">
              {KPIS.map((m) => (
                <li key={m.k} className="rounded-xl border border-[#d5e3e5] px-[13px] pt-[13px] pb-2.5 lg:h-[92px]">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#5a666b]">
                    <span className="h-4 w-1 rounded-[2px]" style={{ background: m.bar }} />
                    {m.k}
                  </span>
                  <span className="mt-1 flex items-baseline gap-2.5">
                    <span className="text-[26px] font-bold tabular-nums" style={{ color: m.alert ? '#d9534f' : INK }}>{m.v}</span>
                    <span className="text-[10px]" style={{ color: MUTED }}>{m.u}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-[420fr_228fr] lg:h-[240px] lg:grid-cols-[420px_228px]">
              <div className="overflow-hidden rounded-xl border border-[#d5e3e5]">
                <p className="px-4 pt-[13px] text-[11px] font-bold" style={{ color: INK }}>회의실 A · CO₂ 추이</p>
                <TrendChart />
              </div>
              <div className="rounded-xl border border-[#4f5bd5] bg-[#e6e8fb] px-4 pt-[15px] pb-5">
                <p className="text-xs font-bold text-[#4f5bd5]">자동화 규칙</p>
                <ul className="mt-[18px] space-y-[22px]">
                  {DASH_RULES.map((r) => (
                    <li key={r.tag} className="flex items-center gap-2.5 text-xs font-medium" style={{ color: INK }}>
                      <span className="grid h-6 w-[58px] shrink-0 place-items-center rounded-md text-[10px] font-bold text-white" style={{ background: r.bg }}>{r.tag}</span>
                      {r.t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Banner>측정에서 끝나지 않는, 측정값이 곧 제어 신호가 되는 공기질 자동화</Banner>
    </div>
  );
}

/* ══ 04 도입 효과 ══════════════════════════════ */

const X4: [number, string][] = [[170.91, '9시'], [292.73, '11시'], [414.55, '13시'], [536.36, '15시'], [658.18, '17시'], [780, '19시']];

function DayChart() {
  return (
    <svg viewBox="69 170 760 420" className="block h-auto w-full" role="img" aria-label="하루 CO₂ 비교 예시 그래프: 도입 전에는 오후 내내 기준값을 넘고, 도입 후에는 기준에 닿을 때마다 환기가 켜져 기준 아래로 유지됨">
      <rect x={120} y={186} width={14} height={4} rx={2} fill="#9aa6ab" />
      <Txt x={140} y={180} s={11} c="#5a666b" w={500}>도입 전</Txt>
      <rect x={210} y={186} width={14} height={4} rx={2} fill="#008c99" />
      <Txt x={230} y={180} s={11} c="#008c99">도입 후</Txt>
      <rect x={680} y={176} width={98} height={22} rx={11} fill="rgba(154,166,171,0.12)" />
      <Txt x={690} y={180} s={10} c={MUTED}>예시 · CO₂ ppm</Txt>
      {[304.29, 398.57, 492.86].map((y) => <Pic key={y} n="e-grid" x={120} y={y - 0.5} w={671} h={1} />)}
      <Pic n="e-base" x={119.26} y={397.82} w={671.5} h={1.5} />
      <Txt x={750} y={380.57} s={10} c="#d9534f">기준값</Txt>
      {X4.map(([x, t]) => <Txt key={t} x={x} y={548} s={10} c={MUTED} w={500}>{t}</Txt>)}
      <Pic n="e-before" x={118.73} y={244.12} w={671.852} h={285.35} />
      <Pic n="e-area" x={120} y={405.64} w={670} h={134.36} />
      <Pic n="e-after" x={118.53} y={404.15} w={673} h={125.57} />
      <Pic n="e-dot" x={272.36} y={402} w={12} />
      <Txt x={256.36} y={380} s={10} c="#4f5bd5">환기 ON</Txt>
      <Pic n="e-dot" x={509.91} y={399.64} w={12} />
      <Txt x={493.91} y={377.64} s={10} c="#4f5bd5">환기 ON</Txt>
    </svg>
  );
}

const EFFECTS = [
  { k: '도입 전', c: '#9aa6ab', label: MUTED, title: '오후 내내 기준 초과', desc: '답답함을 느낀 뒤에야 창문 개방', bw: 1 },
  { k: '도입 후', c: '#008c99', label: '#008c99', title: '기준 아래로 유지', desc: '기준 도달 전 환기 자동 가동', bw: 1.5 },
  { k: '함께 남는 것', c: '#4f5bd5', label: '#4f5bd5', title: '구역별 측정 이력', desc: '대시보드·알림으로 관리 근거 축적', bw: 1 },
];

export function EffectSlide() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-x-[21px] gap-y-4 lg:grid-cols-[760fr_361fr]">
        <div>
          <Wide minWidth={680}>
            <div className="overflow-hidden rounded-2xl bg-[#f4f8f9]"><DayChart /></div>
          </Wide>
        </div>
        <ul className="grid gap-[14px] lg:grid-rows-[repeat(3,128px)]">
          {EFFECTS.map((e) => (
            <li key={e.k} className="rounded-[14px] bg-white px-[21px] pt-[17px] pb-5" style={{ border: `${e.bw}px solid ${e.c}` }}>
              <p className="text-[11px] font-bold" style={{ color: e.label }}>{e.k}</p>
              <p className="mt-1.5 text-[19px] font-bold" style={{ color: INK }}>{e.title}</p>
              <p className="mt-2.5 text-xs text-[#5a666b]">{e.desc}</p>
            </li>
          ))}
        </ul>
      </div>
      <Banner>사옥 공기질측정기·산소발생기 연동 자동화 구축</Banner>
    </div>
  );
}

/** indoor-air-quality 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '896:42014': OverviewSlide,
  '898:42054': PlanSlide,
  '202:58': DashboardSlide,
  '202:59': EffectSlide,
};
