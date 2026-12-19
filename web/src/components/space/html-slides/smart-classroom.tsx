import Image from 'next/image';
import type { ComponentType, ReactNode } from 'react';
import { BODY, INK, MUTED, Note, TEAL, Txt, Wide, slideAssets } from './kit';

/**
 * 스마트 강의실 제안서 장표(Figma PART 04-14) 4장을 HTML로 다시 그린 것.
 * 좌표·색·글자 크기는 장표(1280×720) 값 그대로. 기기·화면 사진은 장표 그림에서 오려 낸 조각이고,
 * 다른 회사 이름·로고(앱 상단 이름, 관제 화면 로고, 게이트웨이·환경 센서 로고)는 지우거나 바꿔 두었다(img/solutions/slides/smart-classroom/ui/).
 */

const { src, Pic } = slideAssets('smart-classroom/ui');

const SectionChip = ({ children }: { children: ReactNode }) => (
  <h4 className="inline-block rounded-full px-3 py-1 align-top text-[13px] leading-4 font-bold break-keep text-white" style={{ background: TEAL }}>{children}</h4>
);

const Banner = ({ children }: { children: ReactNode }) => (
  <p className="mt-4 flex min-h-16 items-center rounded-lg px-7 py-4 text-base font-bold break-keep text-white" style={{ background: TEAL }}>{children}</p>
);

const Lines = ({ a }: { a: string[] }) => <>{a.map((t) => <span key={t} className="block">{t}</span>)}</>;

const PHONE_ALT = '스마트폰 앱 화면 예시: 강의실 전등·장비 원격 제어';
const PC_ALT = '관리자 PC 화면 예시: 구역별 장비 상태와 제어';

/* ══ 01 한눈에 보기 ══════════════════════════════ */

const LANES = [
  { c: '#008c99', img: 'lane-aircon.webp', h: 117, alt: '스탠드형·벽걸이형·천장형 에어컨 사진', tile: 'remote.webp', name: ['멀티 리모컨'], desc: ['리모컨으로 작동하는', '모든 전자 제품 제어'], fn: '에어컨 제어', fdesc: ['제조사 · 연식에 상관없이', 'On/Off · 온도 원격 제어'] },
  { c: '#c97a12', img: 'lane-light.webp', h: 96, alt: '강의실 천장 조명과 펜던트 조명 사진', tile: 'switch.webp', name: ['스마트 스위치'], desc: ['기존 전등의', '스위치만 교체'], fn: '전등 제어', fdesc: ['개별 · 그룹 · 스케줄로', '모든 전등 전원 제어'] },
  { c: '#4f5bd5', img: 'lane-av.webp', h: 95, alt: '모니터와 빔프로젝터 사진', tile: 'plug.webp', name: ['스마트 플러그 ·', '멀티 리모컨'], desc: ['전원과 리모컨 신호 제어'], fn: '전자장비 제어', fdesc: ['빔프로젝터 · 스크린 · 공기청정기 ·', 'TV · PC 원격 제어'] },
];

function Lane({ l }: { l: (typeof LANES)[number] }) {
  return (
    <li className="relative grid grid-cols-[minmax(0,150px)_16px_60px] items-center gap-x-2 gap-y-2.5 rounded-[14px] border border-[#d5e3e5] bg-white py-3 pr-4 pl-[15px] md:grid-cols-[150px_16px_60px_minmax(0,1fr)_1px_minmax(0,1.25fr)] md:gap-x-3 lg:h-[84px] lg:grid-cols-[150px_32px_60px_156px_1px_201px] lg:gap-x-0 lg:py-0 lg:pr-[14px]">
      <span aria-hidden="true" className="absolute inset-y-[-1px] left-[-1px] w-[5px] rounded-[3px]" style={{ background: l.c }} />
      <Image src={src(l.img)} alt={l.alt} width={300} height={l.h} unoptimized className="h-auto w-full" />
      <Image src={src('arrow')} alt="" width={16} height={16} className="justify-self-center" />
      <span className="relative aspect-square w-[60px]">
        <Image src={src(l.tile)} alt="" fill unoptimized className="object-contain p-[5px]" />
      </span>
      <div className="col-span-full md:col-span-1 lg:mt-[13px] lg:self-start lg:px-2.5">
        <p className="text-[12.5px] leading-[17px] font-bold" style={{ color: INK }}><Lines a={l.name} /></p>
        <p className="mt-0.5 text-[11px] leading-[15px]" style={{ color: BODY }}><Lines a={l.desc} /></p>
      </div>
      <span aria-hidden="true" className="hidden h-14 w-px bg-[#dbe5e7] md:block" />
      <div className="col-span-full border-t border-[#dbe5e7] pt-2.5 md:col-span-1 md:border-0 md:pt-0 lg:pl-[15px]">
        <p className="text-sm font-bold" style={{ color: INK }}>{l.fn}</p>
        <p className="mt-1 text-xs leading-[17px]" style={{ color: BODY }}><Lines a={l.fdesc} /></p>
      </div>
    </li>
  );
}

const AUTOS = [
  { title: '재실 센서', img: 'presence.webp', when: '모두 퇴실 후 5분', act: ['모든 전원 끄기,', '사람이 있는 공간만 점등'] },
  { title: '환경 센서', img: 'env.webp', when: '실내 28℃ 초과', act: ['에어컨 켜기,', '23℃가 되면 끄기'] },
  { title: '스케줄', img: '', when: '오후 10시', act: ['모든 전원을', '자동으로 끄기'] },
];

const DIM_BARS: [x: number, h: number, fill: string, op: number, v: string, axis: string][] = [
  [610, 70, '#b9c3c7', 1, '100%', 'ON/OFF'],
  [656, 53, '#c97a12', 1, '75%', '디밍'],
  [702, 35, '#c97a12', 0.78, '50%', '디밍'],
  [748, 18, '#c97a12', 0.56, '25%', '디밍'],
];

function DimChart() {
  return (
    <svg viewBox="586 504 234 148" className="block h-auto w-full max-w-[340px]" role="img" aria-label="밝기별 조명 전력 개념도: 켜고 끄기만 하면 100%, 디밍으로 75% · 50% · 25%까지 줄임">
      <Txt x={602} cy={521} s={11.5} c={INK}>밝기별 조명 전력</Txt>
      <Txt x={696} cy={521} s={10} c={MUTED} w={500}>개념도</Txt>
      {DIM_BARS.map(([x, h, fill, op, v, axis], i) => (
        <g key={x}>
          <rect x={x} y={626 - h} width={30} height={h} rx={3} fill={fill} fillOpacity={op} />
          <Txt x={x + 15} cy={616 - h} s={11} c={i ? '#c97a12' : '#5a666b'} a="middle">{v}</Txt>
          <Txt x={x + 15} y={630} s={9.5} c={MUTED} w={500} a="middle">{axis}</Txt>
        </g>
      ))}
      <rect x={602} y={625.5} width={190} height={1} fill="#cfd8dc" />
    </svg>
  );
}

const DIM_USES = [
  { c: '#008c99', bg: '#d9eef0', t: '오픈 오피스', d: '자연광 유입량을 보고 창가 50% · 안쪽 80%로 자동 조절' },
  { c: '#4f5bd5', bg: '#e9ebfa', t: '강의실 · 회의실', d: '예약 연동: 수업 전 최대 밝기, 발표 시 빔프로젝터에 맞춰 낮춤' },
  { c: '#c97a12', bg: '#f8ecdb', t: '복도 · 공용 공간', d: '평소 20~30% 유지, 사람이 감지되면 밝게' },
];

export function OverviewSlide() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 lg:grid-cols-[631fr_495fr]">
        <div>
          <SectionChip>① 강의실 장비는 그대로, 장치만 더합니다</SectionChip>
          <ul className="mt-2 space-y-2">
            {LANES.map((l) => <Lane key={l.fn} l={l} />)}
          </ul>
        </div>
        <div>
          <SectionChip>② 관리실 PC · 스마트폰 한 화면에서</SectionChip>
          <div className="mt-2 grid grid-cols-[104.5fr_216fr] gap-3 rounded-2xl bg-[#f2f6f7] p-3.5 lg:grid-cols-[104.5fr_216fr_123.5fr] lg:gap-x-[11.5px] lg:gap-y-3.5 lg:pb-7">
            <Image src={src('phone-cut.webp')} alt={PHONE_ALT} width={250} height={496} unoptimized className="h-auto w-full lg:row-span-2" />
            <Image src={src('monitor-cut.webp')} alt={PC_ALT} width={460} height={371} unoptimized className="h-auto w-full lg:mt-1" />
            <div className="col-span-full lg:col-span-1 lg:mt-0.5 lg:pl-[4.5px]">
              <p className="text-[13px] leading-[18px] font-bold" style={{ color: INK }}><Lines a={['강의실에서', '공용부까지']} /></p>
              <p className="mt-2.5 text-xs leading-[18px] lg:mt-2" style={{ color: BODY }}><Lines a={['강의실 · 복도 · 로비', '보일러실 · 물탱크', '각종 설비 관리']} /></p>
            </div>
            <p className="col-span-full text-xs leading-[17px] break-keep lg:col-span-2 lg:col-start-2" style={{ color: BODY }}>
              모든 IoT 디바이스를 스마트폰과 관리자 PC에서 제어하고, 작동 여부 · 전력 사용 여부를 확인합니다.
            </p>
          </div>
        </div>
      </div>
      <div className="mt-3.5 grid grid-cols-1 gap-x-[26px] gap-y-6 lg:grid-cols-[491fr_625fr]">
        <div>
          <SectionChip>③ 조건을 정해 두면 스스로 켜고 끕니다</SectionChip>
          <ul className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {AUTOS.map((a) => (
              <li key={a.title} className="rounded-[14px] border border-[#d5e3e5] bg-white p-2.5 lg:h-[148px] lg:p-[9px]">
                <div className="flex items-center gap-2.5">
                  {/* 사진 둘레 회색 칸은 없애고, 글자뿐인 22:00 칸만 남긴다 */}
                  <span className={`relative grid size-[52px] shrink-0 place-items-center rounded-[10px] ${a.img ? '' : 'bg-[#f2f6f7]'}`}>
                    {a.img ? (
                      <Image src={src(a.img)} alt="" fill unoptimized className="object-contain p-1" />
                    ) : (
                      <span className="text-[13px] font-bold" style={{ color: TEAL }}>22:00</span>
                    )}
                  </span>
                  <p className="text-[13px] leading-[18px] font-bold" style={{ color: INK }}>{a.title}</p>
                </div>
                <p className="mt-2.5 inline-block rounded-full border border-[#f7d39b] bg-[#fff1dc] px-2.5 py-1 align-top text-[11px] leading-4 font-bold whitespace-nowrap text-[#b86200]">{a.when}</p>
                <p className="mt-[7px] px-0.5 text-xs leading-[17px] font-medium lg:mt-1.5" style={{ color: INK }}><Lines a={a.act} /></p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionChip>④ 디밍: 필요한 만큼의 빛만 켭니다</SectionChip>
          <div className="mt-2 grid grid-cols-1 gap-y-2 rounded-2xl bg-[#f4f8f9] pr-4 pb-3 lg:h-[148px] lg:grid-cols-[234px_minmax(0,1fr)] lg:pb-0">
            <DimChart />
            <ul className="space-y-[9px] pl-4 lg:pt-[13px] lg:pl-0">
              {DIM_USES.map((u, i) => (
                <li key={u.t} className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-2">
                  <span className="mt-[-1px] grid size-5 place-items-center rounded-full text-[11px] font-bold" style={{ background: u.bg, color: u.c }}>{i + 1}</span>
                  <span className="break-keep">
                    <span className="block text-[13px] leading-[18px] font-bold" style={{ color: INK }}>{u.t}</span>
                    <span className="mt-px block text-[11.5px] leading-4" style={{ color: BODY }}>{u.d}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Note className="mt-5!">※ 자동화는 게이트웨이에 저장되어 인터넷이 끊겨도 유지 · 별도 배선 · 배관 공사 없이 설치 · 화면은 예시</Note>
    </div>
  );
}

/* ══ 02 강의실 구성 ═════════════════════════════ */

const CONTROLS = [
  { c: '#008c99', t: '에어컨 제어', d: '제조사·연식에 상관없이 On/Off · 온도 원격 제어' },
  { c: '#c97a12', t: '전등 제어', d: '기존 스위치를 스마트 스위치로 교체 · 개별·그룹·스케줄' },
  { c: '#4f5bd5', t: '전자장비 제어', d: '빔프로젝터 · 스크린 · 공기청정기 · TV · PC 원격 제어' },
];

const AREAS: [string, string[]][] = [
  ['로비', ['전등제어', '냉/난방제어', '음향제어', '재실관리']],
  ['복도', ['전등제어', '냉/난방제어', '재실관리']],
  ['강의실', ['전등제어', '냉/난방제어', '재실관리']],
  ['물탱크', ['누수관리']],
  ['보일러실', ['화재감지', '가스탐지', '난방관리']],
  ['각종 설비관리', ['전원 유무관리', '이상작동 관리']],
];

const DARK = '#43392f';

/** 장표 속 '관리사무실 → 건물 공용부' 그림(가로 2688px 원본)의 비율을 따른 HTML */
function AdminMap() {
  return (
    <div className="relative grid grid-cols-1 items-start gap-y-4 sm:grid-cols-[821fr_246fr_1579fr] lg:px-[4.5px]">
      <div>
        <div className="rounded-sm bg-[#e0dcd3] px-3 pt-[7px] pb-3.5 lg:h-[109px] lg:pt-1.5">
          <h4 className="text-[13px] leading-[18px] font-bold" style={{ color: DARK }}>관리사무실/관제실</h4>
          <div className="mt-3 flex items-end gap-[2.4%] pl-[6%] lg:gap-[4.7px] lg:pl-[4.7px]">
            <Image src={src('phone-cut.webp')} alt={PHONE_ALT} width={250} height={496} unoptimized className="h-auto w-[16%] lg:h-[60px] lg:w-[29.3px]" />
            {/* lg: 장표 그림처럼 받침 없이 화면만 */}
            <Image src={src('monitor-cut.webp')} alt={PC_ALT} width={460} height={371} unoptimized className="h-auto w-[54%] lg:h-[57.3px] lg:w-[98.7px] lg:object-cover lg:object-top" />
          </div>
        </div>
        <p className="mt-2.5 px-1 text-[10.5px] leading-[14px] break-keep lg:pr-2 lg:leading-[13px]" style={{ color: DARK }}>
          관리사무실에서 건물 공용부까지 유선 통신 공사 없이 스마트폰 또는 관리자 PC로 빌딩의 모든 전등, 전열, 전자제품을 제어할 수 있습니다.
        </p>
      </div>
      <span aria-hidden="true" className="absolute top-4 left-[22.71%] hidden w-[19.28%] border-t-[1.5px] border-dashed border-[#4d72c3] sm:block">
        <span className="absolute -top-[3.75px] -left-[3px] size-1.5 rounded-full bg-[#4d72c3]" />
        <span className="absolute -top-[3.75px] -right-[3px] size-1.5 rounded-full bg-[#4d72c3]" />
      </span>
      <div className="rounded-sm bg-[#e0dcd3] px-3 pt-[7px] pb-5 sm:col-start-3 lg:h-[187px] lg:pt-1.5 lg:pr-2 lg:pb-0">
        <h4 className="pl-1 text-[13px] leading-[18px] font-bold lg:pl-1.5" style={{ color: DARK }}>건물 공용부</h4>
        <ul className="mt-2.5 grid grid-cols-3 gap-x-px gap-y-2 lg:mt-1 lg:grid-cols-[117fr_108fr_109fr]">
          {AREAS.map(([name, items]) => (
            <li key={name} className="min-h-16 bg-white px-1.5 pt-1 pb-2 lg:h-16 lg:pt-0.5 lg:pb-0">
              <p className="text-xs leading-4 font-bold break-keep lg:leading-[14px]" style={{ color: DARK }}>{name}</p>
              <ul className="mt-0.5 list-disc pl-3.5 text-[10px] leading-[13px] lg:mt-0 lg:leading-3" style={{ color: DARK }}>
                {items.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SetupSlide() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-y-6 lg:h-[410px] lg:grid-cols-[170fr_345fr_627fr]">
        <div className="flex justify-center lg:self-center">
          <Image src={src('devices.webp')} alt="강의실 장비 사진: 에어컨, 천장 조명, 모니터, 빔프로젝터, TV, 공기청정기, 키오스크" width={360} height={527} unoptimized className="h-auto w-[170px]" />
        </div>
        <ul className="grid gap-[14px] lg:grid-rows-[repeat(3,126px)] lg:pl-[15px]">
          {CONTROLS.map((k) => (
            <li key={k.t} className="relative rounded-[14px] border border-[#d5e3e5] bg-white pt-5 pr-4 pb-6 pl-6 lg:pt-[19px] lg:pl-[23px]">
              <span aria-hidden="true" className="absolute inset-y-[-1px] left-[-1px] w-1.5 rounded-[3px]" style={{ background: k.c }} />
              <h4 className="text-[17px] leading-5 font-bold" style={{ color: INK }}>{k.t}</h4>
              <p className="mt-2.5 text-[12.5px] break-keep text-[#5a666b] lg:mt-3.5 lg:leading-[15px]">{k.d}</p>
            </li>
          ))}
        </ul>
        <div className="lg:mt-[112px] lg:self-start lg:pl-5"><AdminMap /></div>
      </div>
      <Banner>유선 공사 없이 관리사무실에서 건물 공용부까지: 전등·냉난방·전자제품을 한 화면에서</Banner>
    </div>
  );
}

/* ══ 03 디밍 절감 ══════════════════════════════ */

const BARS = [
  { v: '100%', axis: 'ON/OFF', h: 290, bg: '#b9c3c7', c: '#5a666b' },
  { v: '75%', axis: '디밍', h: 217.5, bg: 'rgba(201,122,18,0.73)', c: '#c97a12' },
  { v: '50%', axis: '디밍', h: 145, bg: 'rgba(201,122,18,0.6)', c: '#c97a12' },
  { v: '25%', axis: '디밍', h: 72.5, bg: 'rgba(201,122,18,0.47)', c: '#c97a12' },
];

export function DimmingSlide() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-x-[21px] gap-y-4 lg:grid-cols-[520fr_601fr]">
        <div className="rounded-2xl bg-[#f4f8f9] px-4 pt-[18px] pb-4 sm:px-0 lg:h-[410px]">
          <div className="flex h-[22px] items-center justify-between sm:pr-[21px] sm:pl-6">
            <h4 className="text-[13px] font-bold" style={{ color: INK }}>밝기별 조명 전력</h4>
            <span className="rounded-full bg-[#9aa6ab1f] px-2.5 text-[10px] leading-[22px] font-bold" style={{ color: MUTED }}>개념도</span>
          </div>
          <ul className="mt-2 grid h-[316px] grid-cols-4 items-end gap-x-3 sm:mr-[41.5px] sm:ml-[18.5px] sm:gap-x-0">
            {BARS.map((b) => (
              <li key={b.v} className="flex flex-col items-center">
                <span className="text-sm font-bold" style={{ color: b.c }}>{b.v}</span>
                <span className="mt-1.5 w-full max-w-[70px] rounded-md" style={{ height: b.h, background: b.bg }} />
              </li>
            ))}
          </ul>
          <div aria-hidden="true" className="h-[1.5px] bg-[#d5e3e5] sm:mr-[19px] sm:ml-[26px]" />
          <ul className="mt-2 grid grid-cols-4 gap-x-3 sm:mr-[41.5px] sm:ml-[18.5px] sm:gap-x-0">
            {BARS.map((b) => <li key={b.v} className="text-center text-[11px] font-medium" style={{ color: MUTED }}>{b.axis}</li>)}
          </ul>
        </div>
        <ul className="grid gap-[14px] lg:grid-rows-[repeat(3,126px)]">
          {DIM_USES.map((u, i) => (
            <li key={u.t} className="grid grid-cols-[44px_minmax(0,1fr)] gap-x-[18px] rounded-[14px] border border-[#d5e3e5] bg-white px-[21px] pt-[23px] pb-6">
              <span className="grid size-11 place-items-center rounded-full text-lg font-bold" style={{ background: u.bg, color: u.c }}>{i + 1}</span>
              <span className="break-keep">
                <span className="block text-[17px] leading-5 font-bold" style={{ color: INK }}>{u.t}</span>
                <span className="mt-1.5 block text-[13px] text-[#5a666b] lg:mt-3 lg:leading-4">{u.d}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <Banner>조명 밝기 50% → 조명 에너지 약 50%: 밝기에 비례한 전력 감소</Banner>
    </div>
  );
}

/* ══ 04 시스템 구성 ═════════════════════════════ */

const ORANGE = '#f5a31c';
const BLUE = '#4b71b8';
const PURPLE = '#8612b3';
const HEAD = '#433729';
const TEXT = '#403933';

/** 스마트폰 · 관리자 PC · 클라우드 — 장표 좌표(x 119~543). 데스크톱에서 오른쪽 그림(DeviceMap)과 같은 배율로 이어진다 */
function LinkMap() {
  return (
    <svg viewBox="119 130 424 332" className="block h-auto w-full overflow-visible" role="img" aria-label="연결 구성도: 스마트폰은 무선인터넷으로, 관리자 PC는 인터넷으로 클라우드(AWS)에 연결되고, 클라우드는 인터넷으로 게이트웨이에 연결됨">
      <Pic n="cloud.webp" x={277} y={151.2} w={149.4} h={95.7} />
      <Pic n="phone-cut.webp" x={129.1} y={240.8} w={110.1} h={218.3} />
      <Pic n="monitor-cut.webp" x={269.1} y={280.2} w={216} h={174} />
      <path d="M274.4 219.5H184V237.8" fill="none" stroke={ORANGE} strokeWidth={1.5} strokeDasharray="4 4" />
      <circle cx={274.4} cy={219.5} r={3} fill={ORANGE} />
      <circle cx={184} cy={237.8} r={3} fill={ORANGE} />
      <Txt x={227.5} cy={205.7} s={12} c={ORANGE} w={500} a="middle">무선인터넷</Txt>
      <path d="M347.6 248V261.6H377.3V276" fill="none" stroke={BLUE} strokeWidth={1.5} />
      <circle cx={347.6} cy={248} r={3} fill={BLUE} />
      <circle cx={377.3} cy={276} r={3} fill={BLUE} />
      <g className="hidden lg:block">
        <path d="M428.3 219.5H503.4V179.2H543" fill="none" stroke={BLUE} strokeWidth={1.5} />
        <circle cx={428.3} cy={219.5} r={3} fill={BLUE} />
        <Txt x={458.6} cy={206} s={12} c={BLUE} w={500} a="middle">인터넷</Txt>
      </g>
    </svg>
  );
}

const GW_LINES = ['모든 IoT와 Coss 무선 통신 하는', '게이트웨이', '스마트폰과 관리자PC에서 전달한', '명령을 받아 각 디바이스를 제어', '인터넷이 단절되어도 자동화와', 'Coss 무선통신은 단절 없이 유지', '강력한 자동화 기능 저장'];
const SETUP_LINES = ['별도의 배선/배관공사 없이', '간편하게 설치하고 바로 사용할 수', '있습니다.'];

const DEVICES = [
  { n: 'switch.webp', x: 838.8, y: 141.3, w: 44.6, h: 75.7, t: '스마트 스위치', ty: 156.1, d: ['기존 전등의 스위치만 교체하면 모든 전등', '전원 제어'] },
  { n: 'plug.webp', x: 839.9, y: 234, w: 51.1, h: 68.1, t: '스마트 플러그', ty: 247.1, d: ['전자제품 제품 전원 제어', 'ex) 키오스크 전원 켜기'] },
  { n: 'remote.webp', x: 838.8, y: 318.8, w: 68.5, h: 68.8, t: '멀티 리모컨', ty: 328.4, d: ['리모컨으로 작동하는 모든 전자 제품 제어', 'ex) 에어컨, 빔프로젝트, 공기청정기'] },
  { n: 'presence.webp', x: 838.8, y: 403.1, w: 67, h: 67.3, t: '재실 센서', ty: 415.8, d: ['아주 작은 움직임까지 감지하여 재실 여부를', '확인. 다양한 자동화에 활용', 'ex)사람이 있는 공간만 전등을 켜기'] },
  { n: 'env.webp', x: 838.8, y: 486.3, w: 63.2, h: 63.6, t: '환경 센서', ty: 500.5, d: ['온도, 습도를 감지하여 다양한 자동화에 활용', 'ex)실내 온도가 28도가 넘으면 에어컨을 켜고,', '23도가 되면 에어컨을 끄기'] },
];
const BRANCH_Y = [178.4, 267.3, 352.4, 436.8, 518.1];

/** 게이트웨이와 CoSS 무선 통신으로 묶이는 기기 — 장표 좌표(x 543~1155), 위쪽은 장표에서도 잘려 있다 */
function DeviceMap() {
  return (
    <svg
      viewBox="543 130 612 455"
      className="block h-auto w-full"
      role="img"
      aria-label="게이트웨이 구성도: 게이트웨이가 CoSS 무선 통신으로 스마트 스위치(전등 전원 제어), 스마트 플러그(전자제품 전원 제어), 멀티 리모컨(에어컨·빔프로젝터·공기청정기 제어), 재실 센서(재실 여부 확인), 환경 센서(온도·습도 감지로 에어컨 자동 제어)를 묶음. 인터넷이 끊겨도 자동화와 CoSS 무선 통신은 유지되고, 별도 배선·배관 공사 없이 설치"
    >
      <path d="M545.25 130V568.8A11.35 11.35 0 0 0 556.6 580.15H1141.4A11.35 11.35 0 0 0 1152.75 568.8V130" fill="none" stroke="#d0cecf" strokeWidth={4.5} />
      <g className="hidden lg:block">
        <path d="M543 179.2H578.9" stroke={BLUE} strokeWidth={1.5} />
        <circle cx={578.9} cy={179.2} r={3} fill={BLUE} />
      </g>
      <Pic n="gateway.webp" x={592.9} y={130} w={83.6} h={103.3} />
      <Txt x={576.6} cy={258.8} s={16} c={HEAD}>게이트웨이</Txt>
      {GW_LINES.map((t, i) => <Txt key={t} x={576.6} cy={275.1 + 13.6 * i} s={11.3} c={TEXT} w={400}>{t}</Txt>)}
      <Txt x={576.6} cy={408} s={16} c={HEAD}>간편한 설치</Txt>
      {SETUP_LINES.map((t, i) => <Txt key={t} x={576.6} cy={424.5 + 13.6 * i} s={11.3} c={TEXT} w={400}>{t}</Txt>)}
      <path d={`M689.7 178.4H836.5M763.1 178.4V518.1${BRANCH_Y.slice(1).map((y) => `M763.1 ${y}H836.5`).join('')}`} fill="none" stroke={PURPLE} strokeWidth={1.2} strokeDasharray="3.5 4.5" />
      <circle cx={689.7} cy={178.4} r={2.5} fill={PURPLE} />
      {BRANCH_Y.map((y) => <circle key={y} cx={836.5} cy={y} r={2.5} fill={PURPLE} />)}
      <Txt x={754.4} cy={158.9} s={10.7} c={PURPLE} w={500} a="middle">CoSS 무선 통신</Txt>
      {DEVICES.map((d) => (
        <g key={d.t}>
          <Pic n={d.n} x={d.x} y={d.y} w={d.w} h={d.h} />
          <Txt x={920.5} cy={d.ty} s={16} c={HEAD}>{d.t}</Txt>
          {d.d.map((t, i) => <Txt key={t} x={920.5} cy={d.ty + 16.4 + 13.6 * i} s={11.3} c={TEXT} w={400}>{t}</Txt>)}
        </g>
      ))}
    </svg>
  );
}

const PC_LINES = ['모든 IoT 디바이스를 스마트폰과 관리자 PC에서 제어', '작동 여부, on/off 라인 여부, 전력 사용 여부 확인', '강력한 자동화 구성 / 그룹화', 'ex)오후 10시에 모든 전원을 자동으로 끄기. 만약 내부에 재실이 감지되면 전원을 끄지 않고 모두 퇴실하고 5분 뒤 모든 전원을 끄기'];

export function SystemSlide() {
  return (
    <div>
      <div className="grid grid-cols-1 items-start gap-y-6 lg:grid-cols-[474fr_668fr] lg:gap-y-0">
        <div className="lg:ml-[10.55%]">
          <LinkMap />
          <div className="mt-4 pl-[4.9%] lg:mt-5">
            <h4 className="text-[15px] font-bold lg:text-[15.6px] lg:leading-[22.5px]" style={{ color: HEAD }}>스마트폰 / 관리자 PC제어</h4>
            <p className="mt-1 text-[11px] leading-[15px] break-keep lg:-mt-0.5 lg:max-w-[340px] lg:leading-[13.6px]" style={{ color: TEXT }}><Lines a={PC_LINES} /></p>
          </div>
        </div>
        <div className="lg:w-[91.62%]">
          <Wide minWidth={560}><DeviceMap /></Wide>
        </div>
      </div>
      <Banner>기존 전등 스위치만 교체: 게이트웨이 · 스마트 스위치 · 플러그 · 리모컨 · 센서로 강의동 전체 연결</Banner>
    </div>
  );
}

/** smart-classroom 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '1148:62638': OverviewSlide,
  '202:89': SetupSlide,
  '202:90': DimmingSlide,
  '202:91': SystemSlide,
};
