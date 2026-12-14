import Image from 'next/image';
import type { ComponentType, ReactNode } from 'react';
import { BODY, INK, MUTED, TEAL, Txt, Wide, slideAssets } from './kit';

/**
 * 스포츠 시설(무인 코트) 제안서 장표 5장을 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 모니터·노트북·태블릿 틀은 HTML, 화면은 실제 관리 화면 그림(실명·연락처 가림), 일정·전원 그래프는 SVG(viewBox = 장표 좌표).
 * 그림 조각은 img/solutions/slides/sports-facility/ui/ — 휴대폰 입장권의 회원 이름, 다른 회사 장비 로고는 지워 두었다.
 */

const { src } = slideAssets('sports-facility/ui');

const ORANGE = '#c97a12';
const BLUE = '#4f5bd5';
const RED = '#e5484d';
const GREEN = '#1a9a55';
const BAND = '#f2f6f7';

/** 그림 위 꼬리표 — siot: 시옷 플랫폼(연청록), real: 실제 화면(주황) */
function Pill({ real, small, children }: { real?: boolean; small?: boolean; children: ReactNode }) {
  return (
    <span
      className={`flex w-fit shrink-0 items-center rounded-full px-[9px] font-bold whitespace-nowrap ${small ? 'h-5 text-[10px]' : 'h-[21px] text-[10.5px]'}`}
      style={real ? { background: ORANGE, color: '#fff' } : { background: '#e3f3f6', color: TEAL }}
    >
      {children}
    </span>
  );
}

/** 흐름 화살표(데스크톱만) */
function Arrow({ c = TEAL, className = '' }: { c?: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`hidden items-center justify-center lg:flex ${className}`}>
      <svg viewBox="0 0 26 12" width={26} height={12} fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M0.9 6H24.9M19 1.1L24.9 6L19 10.9" />
      </svg>
    </span>
  );
}

/** 검은 테두리 안에 화면 그림 — 좌표는 장표 px, 비율로 줄어든다 */
function Bezel({ img, alt, w, h, pad, sw = w - 2 * pad, sh = h - 2 * pad, r, sr = 2, shadow, children }: {
  img: string; alt: string; w: number; h: number; pad: number; sw?: number; sh?: number; r: number; sr?: number; shadow?: boolean; children?: ReactNode;
}) {
  return (
    <div className={`relative bg-[#1d2326] ${shadow ? 'shadow-[0_6px_16px_rgba(14,21,25,0.16)]' : ''}`} style={{ aspectRatio: `${w} / ${h}`, borderRadius: r }}>
      <div className="absolute overflow-hidden bg-white" style={{ left: `${(pad / w) * 100}%`, top: `${(pad / h) * 100}%`, width: `${(sw / w) * 100}%`, height: `${(sh / h) * 100}%`, borderRadius: sr }}>
        <Image src={src(img)} alt={alt} fill unoptimized className="object-cover object-top" />
      </div>
      {children}
    </div>
  );
}

/** 모니터 — 테두리 아래 받침대(목·발) */
function Monitor({ neck, base, label, ...b }: Parameters<typeof Bezel>[0] & { neck: [number, number]; base: [number, number]; label?: string }) {
  const pw = (v: number) => `${(v / b.w) * 100}%`;
  const sh = b.sh ?? b.h - 2 * b.pad;
  return (
    <div>
      <Bezel {...b} shadow>
        {label ? (
          <span className="absolute inset-x-0 bottom-0 flex items-center justify-center text-[9px] font-medium text-[#c9d3d7] sm:text-[10.5px]" style={{ height: `${((b.h - b.pad - sh) / b.h) * 100}%` }}>
            {label}
          </span>
        ) : null}
        {b.children}
      </Bezel>
      <div aria-hidden="true" className="mx-auto bg-[#c3ccd0]" style={{ width: pw(neck[0]), aspectRatio: `${neck[0]} / ${neck[1]}` }} />
      <div aria-hidden="true" className="mx-auto rounded-full bg-[#aeb9be]" style={{ width: pw(base[0]), aspectRatio: `${base[0]} / ${base[1]}` }} />
    </div>
  );
}

/** 그림 아래 제목 + 설명(장표 줄바꿈 그대로) */
function Caption({ title, lines, size = 15 }: { title: string; lines: string[]; size?: number }) {
  return (
    <div>
      <h4 className="leading-[1.45] font-bold break-keep" style={{ color: INK, fontSize: size }}>{title}</h4>
      <p className="mt-0.5 text-xs leading-[18px] break-keep" style={{ color: BODY }}>
        {lines.map((l) => <span key={l} className="block">{l}</span>)}
      </p>
    </div>
  );
}

/** 장표 밑 청록 띠 */
function Banner({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`mt-3 flex min-h-16 items-center rounded-2xl px-5 py-4 text-[15px] leading-snug font-bold break-keep text-white sm:px-7 sm:text-base ${className}`} style={{ background: TEAL }}>
      {children}
    </p>
  );
}

/* ══ 02 예약 → 타임테이블 → QR 출입권 ═══════════ */

const TODAY: [string, string, string?][] = [['예약', '29건'], ['이용 중', '0 / 6공간', GREEN], ['입장 완료', '12건'], ['문자 발송 실패', '0건']];

function ReserveSlide() {
  return (
    <div className="lg:[word-spacing:-0.04em]">
      <div className="grid gap-y-8 lg:grid-cols-[241px_42px_500px_44px_315px]">
        <section className="flex flex-col">
          <Pill>시옷 플랫폼</Pill>
          <div className="mt-2 flex items-center lg:mt-0 lg:block lg:h-[319px]">
            <Image src={src('imac.webp')} alt="관리자 PC 예약 등록 화면 예시: 시옷 플랫폼 예약 캘린더" width={343} height={293} unoptimized className="h-auto w-[77%] max-w-[240px] lg:mt-[67.7px] lg:ml-[30.3px] lg:w-[171.5px]" />
          </div>
          <div className="mt-3 lg:mt-0"><Caption title="관리자 예약 등록" lines={['공간 · 시간 · 인원을 골라 등록', '전화 · 방문 예약도 바로 받습니다']} /></div>
        </section>
        <Arrow className="lg:h-3 lg:mt-[156px]" />
        <section className="flex flex-col">
          <Pill real>실제 화면 · 코트 시설</Pill>
          <div className="mt-2 flex items-center lg:mt-[9px] lg:block lg:h-[310px]">
            <div className="w-full">
              <Monitor
                img="screen-timetable.webp"
                alt="예약 현황 화면 예시: 2층 · 5층 코트 6면의 시간대별 예약 타임테이블(예약자 이름 가림)"
                w={500} h={271} pad={10} sw={480} sh={239} r={9}
                neck={[65, 22]} base={[180, 6]}
                label="예약 현황 · 층별 코트 6면 타임테이블"
              />
            </div>
          </div>
          <div className="mt-3 lg:mt-0"><Caption title="예약 현황 · 타임테이블" lines={['층(2F · 5F)별 코트 6면을 시간 순서로 보고', '이름 또는 번호 뒤 4자리로 바로 찾습니다']} /></div>
        </section>
        <Arrow className="lg:h-3 lg:mt-[156px]" />
        <section className="flex flex-col">
          <div className="grid grid-cols-[126fr_165fr] gap-x-6 lg:h-[340px] lg:grid-cols-[128px_165px] lg:gap-x-[22px]">
            <div className="flex flex-col gap-2 lg:gap-[17px]">
              <Pill>시옷 플랫폼</Pill>
              <Image
                src={src('phone-qr-cut.webp')}
                alt="모바일 QR 출입권 화면 예시: 홍길동님의 입장권, D코트 9월 4일(금) 15:00 – 17:00, QR 코드와 예약번호, 입장 가능 14:30 · 노쇼 기준 15:15 · 이용 종료 17:00"
                width={256} height={528} unoptimized className="h-auto w-full max-w-[128px]"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Pill real>실제 화면</Pill>
              <div className="rounded-xl border border-[#d5e3e5] bg-white pt-3 pr-3.5 pb-1.5 pl-3 shadow-[0_4px_6px_rgba(14,21,25,0.08)] lg:mt-[9px] lg:h-[196px]">
                <h4 className="text-[12.5px] leading-[18px] font-bold" style={{ color: INK }}>오늘 운영 요약</h4>
                <p className="text-[10.5px] leading-[14px]" style={{ color: MUTED }}>11-14 (토)</p>
                <dl className="mt-2">
                  {TODAY.map(([k, v, c]) => (
                    <div key={k} className="flex items-center justify-between gap-2 border-t border-[#eef3f4] py-2">
                      <dt className="text-[11.5px] leading-4" style={{ color: BODY }}>{k}</dt>
                      <dd className="text-[13px] leading-4 font-bold whitespace-nowrap" style={{ color: c ?? INK }}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
          <div className="mt-3 lg:mt-0"><Caption title="모바일 QR 출입권 · 발송 확인" lines={['예약이 확정되면 문자로 QR이 나가고', '발송 실패 건수는 운영 요약에서 확인합니다']} /></div>
        </section>
      </div>
      <div className="mt-5 grid items-center gap-x-4 gap-y-3 rounded-[14px] px-5 py-4 lg:relative lg:mt-4 lg:block lg:h-24 lg:px-6 lg:pt-[18px] lg:pb-0" style={{ background: BAND }}>
        <div>
          <h4 className="text-sm font-bold" style={{ color: INK }}>예약 한 건에 함께 잡히는 일정</h4>
          <p className="mt-1 text-xs leading-[17px]" style={{ color: BODY }}>예: 2층 1코트 14:00 – 16:00</p>
          <p className="mt-[3px] text-[11px] leading-[15px]" style={{ color: MUTED }}>앞뒤 5분은 현장 설정값</p>
        </div>
        <div className="min-w-0 lg:absolute lg:top-[14px] lg:left-[349px] lg:w-[742px]">
        <Wide minWidth={640}>
          <svg viewBox="418 598 742 76" className="block h-auto w-full" role="img" aria-label="예약 14:00 – 16:00 한 건의 일정: 13:55 전원 · 조명 · 냉난방 ON, 14:00부터 입장 QR 유효(스캔은 입장 기록), 16:00 예약 종료, 16:05 전원 OFF">
            <Txt x={423.86} y={602} s={11.5} c={ORANGE}>13:55 전원 · 조명 · 냉난방 ON</Txt>
            <Txt x={1152.08} y={602} s={11.5} c={ORANGE} a="end">16:05 전원 OFF</Txt>
            <rect x={455.71} y={624} width={668.52} height={16} rx={4} fill={BLUE} />
            <circle cx={455.71} cy={632} r={5} fill="#fff" />
            <Txt x={466} cy={632} s={10.5} c="#fff">예약 14:00 – 16:00</Txt>
            <rect x={427.86} y={644} width={724.23} height={6} rx={3} fill={ORANGE} />
            <circle cx={427.86} cy={647} r={5} fill={ORANGE} />
            <circle cx={1152.08} cy={647} r={5} fill={ORANGE} />
            <Txt x={461.71} y={655} s={11} c={BLUE}>14:00 입장 QR 유효 · 스캔은 입장 기록</Txt>
            <Txt x={1124.23} y={655} s={11} c={MUTED} w={500} a="end">16:00 예약 종료</Txt>
          </svg>
        </Wide>
        </div>
      </div>
    </div>
  );
}

/* ══ 03 예약 시간에만 전원 ═══════════════════════ */

const RULES: [string, string, string?][] = [
  ['공급 기준', '예약 시작 전 자동 공급'],
  ['시작 몇 분 전부터', '5분', ORANGE],
  ['입장 QR 유효 시작', '예약 시작 시각'],
  ['종료 후 전원 차단', '5분 뒤', ORANGE],
];

/** 코트별 [이름, 전원 ON 구간[x, w], 예약 구간[x, w]] — 장표 좌표 */
const COURTS: [string, [number, number][], [number, number][]][] = [
  ['2층 1코트', [[617.1, 540.2]], [[621.8, 86.8], [710.6, 131.2], [843.8, 175.6], [1021.4, 131.2]]],
  ['2층 2코트', [[617.1, 407]], [[621.8, 86.8], [710.6, 42.4], [755, 86.8], [843.8, 175.6]]],
  ['2층 3코트', [[617.1, 51.8], [705.9, 229.4]], [[621.8, 42.4], [710.6, 86.8], [799.4, 42.4], [843.8, 86.8]]],
  ['5층 4코트', [[617.1, 318.2], [972.3, 96.2]], [[621.8, 86.8], [710.6, 131.2], [843.8, 86.8], [977, 86.8]]],
  ['5층 5코트', [[617.1, 318.2]], [[621.8, 86.8], [710.6, 131.2], [843.8, 86.8]]],
  ['5층 6코트', [[705.9, 229.4]], [[710.6, 42.4], [755, 86.8], [843.8, 86.8]]],
];

const STATS: [string, string, string, string][] = [
  ['09–24시 예약', '48시간', '코트 6면 합계 · 화면 속 예약 기준', BLUE],
  ['전원이 켜진 시간', '49시간 20분', '예약 앞뒤 5분 포함', ORANGE],
  ['영업시간 내내 켰다면', '90시간', '15시간 × 6면 → 켜진 시간 약 45% 줄어듦', TEAL],
];

function PowerChart() {
  return (
    <svg viewBox="413 158 798 302" className="block h-auto w-full" role="img" aria-label="코트 6면의 09–24시 예약(파랑)과 전원 ON 구간(주황): 예약 5분 전부터 종료 5분 뒤까지만 켜지고 연속 예약은 이어서 ON, 예약이 없는 시간은 OFF">
      {COURTS.map(([name], i) => (
        <g key={name}>
          <rect x={413} y={186 + 42 * i} width={798} height={36} rx={8} fill="#f6f9fa" />
          <Txt x={427} cy={204 + 42 * i} s={12} c={INK}>{name}</Txt>
        </g>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <Txt x={532 + 133.2 * i} y={164} s={10.5} c={MUTED} w={500} a="middle">{`${String(9 + 3 * i).padStart(2, '0')}:00`}</Txt>
          <rect x={532 + 133.2 * i} y={182} width={1} height={254} fill="#e3eaec" />
        </g>
      ))}
      {COURTS.map(([name, on, booked], i) => {
        const y = 186 + 42 * i;
        return (
          <g key={name}>
            <rect x={532} y={y + 26} width={666} height={3} rx={1.5} fill="#d5dfe2" />
            {on.map(([x, w]) => <rect key={x} x={x} y={y + 24} width={w} height={7} rx={3.5} fill={ORANGE} />)}
            {booked.map(([x, w]) => <rect key={x} x={x} y={y + 6} width={w} height={14} rx={3} fill={BLUE} />)}
          </g>
        );
      })}
      <rect x={413} y={447} width={16} height={9} rx={2} fill={BLUE} />
      <Txt x={434} cy={452} s={11} c={BODY} w={500}>예약 (실제 예약 현황)</Txt>
      <rect x={574} y={449} width={16} height={7} rx={3} fill={ORANGE} />
      <Txt x={595} cy={452} s={11} c={BODY} w={500}>전원 ON (예약 5분 전 ~ 종료 5분 뒤, 연속 예약은 이어서 ON)</Txt>
      <rect x={932} y={451} width={16} height={3} rx={1.5} fill="#d5dfe2" />
      <Txt x={953} cy={452} s={11} c={BODY} w={500}>전원 OFF</Txt>
    </svg>
  );
}

function PowerSlide() {
  return (
    <div className="lg:[word-spacing:-0.04em]">
      <div className="grid gap-x-7 gap-y-8 lg:grid-cols-[316px_798px]">
        <section>
          <Pill real>실제 화면 · 설정</Pill>
          <div className="mt-[7px]">
            <Monitor
              img="screen-settings.webp"
              alt="운영 설정 화면 예시: 코트별 공간 설정과 전원 공급 기준 · 노쇼 정책 항목"
              w={316} h={179} pad={8} sw={300} sh={155} r={7.2}
              neck={[41, 18]} base={[114, 5]}
            />
          </div>
          <div className="mt-3 rounded-xl px-4 pt-3.5 pb-1.5 lg:h-[188px]" style={{ background: BAND }}>
            <h4 className="text-[13px] leading-[18px] font-bold" style={{ color: INK }}>전원 공급 기준 (이 현장 설정값)</h4>
            <dl className="mt-2">
              {RULES.map(([k, v, c]) => (
                <div key={k} className="flex items-center justify-between gap-3 border-t border-[#dde6e8] py-2">
                  <dt className="text-xs leading-[17px]" style={{ color: BODY }}>{k}</dt>
                  <dd className="text-[12.5px] leading-[17px] font-bold whitespace-nowrap" style={{ color: c ?? INK }}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <section className="flex min-w-0 flex-col gap-5 lg:gap-[26px]">
          <div className="lg:-mt-1">
            <Wide minWidth={680}>
              <PowerChart />
            </Wide>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3 lg:gap-[18px]">
            {STATS.map(([k, v, d, c]) => (
              <li key={k} className="flex overflow-hidden rounded-xl border border-[#d5e3e5] bg-white lg:h-[100px]">
                <span aria-hidden="true" className="w-[5px] shrink-0" style={{ background: c }} />
                <span className="py-3 pr-4 pl-3.5 lg:pt-[13px]">
                  <span className="block text-xs leading-[17px] font-bold" style={{ color: c }}>{k}</span>
                  <span className="mt-[3px] block text-[26px] leading-[34px] font-bold" style={{ color: INK }}>{v}</span>
                  <span className="mt-1 block text-[11.5px] leading-4 break-keep" style={{ color: BODY }}>{d}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Banner className="lg:mt-2.5">예약이 없는 코트와 시간에는 전원이 들어가지 않습니다 · 계산은 이날 예약 화면 기준 예시</Banner>
    </div>
  );
}

/* ══ 04 정상 입장 · 노쇼 ═══════════════════════ */

function LaneHead({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="lg:absolute lg:top-5 lg:left-5">
      <h4 className="text-base leading-[22px] font-bold" style={{ color: INK }}>{title}</h4>
      <p className="mt-0.5 text-xs leading-[17px]" style={{ color: BODY }}>{lines.map((l) => <span key={l} className="block">{l}</span>)}</p>
    </div>
  );
}

function Record({ title, sub, to }: { title: string; sub: string; to: string }) {
  return (
    <div className="flex min-h-[68px] items-center gap-3 rounded-xl border border-[#d5e3e5] bg-white py-3 pr-[17px] pl-3.5 lg:h-[76px] lg:items-start">
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] leading-[18px] font-bold" style={{ color: INK }}>{title}</span>
        <span className="mt-1 block text-[11px] leading-[15px]" style={{ color: MUTED }}>{sub}</span>
      </span>
      <span className="flex items-center gap-2 whitespace-nowrap lg:mt-1.5" aria-label={`0에서 ${to}`}>
        <span className="text-[15px] leading-[21px] font-bold" style={{ color: MUTED }}>0</span>
        <span className="text-sm leading-[21px] font-bold" style={{ color: MUTED }}>→</span>
        <span className="text-lg leading-6 font-bold" style={{ color: TEAL }}>{to}</span>
      </span>
    </div>
  );
}

function SmallScreen({ pill, caption, className, children }: { pill: string; caption: string; className: string; children: ReactNode }) {
  return (
    <figure className={`flex flex-col lg:absolute lg:top-2.5 ${className}`}>
      <Pill real small>{pill}</Pill>
      <div className="mt-[7px] lg:mt-2">{children}</div>
      <figcaption className="mt-0.5 text-center text-[11.5px] leading-4 font-bold lg:absolute lg:inset-x-0 lg:top-[178px] lg:mt-0" style={{ color: INK }}>{caption}</figcaption>
    </figure>
  );
}

function EntrySlide() {
  return (
    <div className="lg:[word-spacing:-0.04em] space-y-3">
      <section className="relative grid gap-y-5 rounded-[14px] px-5 py-4 lg:block lg:h-[206px] lg:p-0" style={{ background: BAND }}>
        <LaneHead title="정상 입장" lines={['예약 시간에 도착']} />
        <div className="flex items-center gap-[18px] lg:contents">
          <div className="flex w-[78px] shrink-0 flex-col gap-1.5 lg:absolute lg:top-2.5 lg:left-[167px] lg:w-[82px]">
            <Pill small>시옷 플랫폼</Pill>
            <Image src={src('phone-qr-cut.webp')} alt="문자로 받은 QR 출입권 화면 예시(이름 가림)" width={256} height={528} unoptimized className="h-auto w-[78px] lg:ml-0.5 lg:w-[79.4px]" />
          </div>
          <div className="lg:absolute lg:top-[62px] lg:left-[265px]"><Caption size={14} title="QR 출입권" lines={['문자로 받은 QR을', '예약 시작 시각부터 사용']} /></div>
        </div>
        <Arrow className="lg:absolute lg:top-[97px] lg:left-[409px]" />
        <div className="flex items-center gap-3 lg:contents">
          <Image src={src('access-scan.webp')} alt="출입 단말에 휴대폰 QR을 대는 모습" width={366} height={266} unoptimized className="h-auto w-[53%] max-w-[183px] shrink-0 lg:absolute lg:top-[34px] lg:left-[447px] lg:w-[183px]" />
          <div className="lg:absolute lg:top-[62px] lg:left-[643px]"><Caption size={14} title="출입 단말에 스캔" lines={['문 열림 · 입장 기록', '전원은 이미 5분 전에 ON']} /></div>
        </div>
        <Arrow className="lg:absolute lg:top-[97px] lg:left-[789px]" />
        <div className="flex flex-col gap-2.5 lg:absolute lg:top-6 lg:left-[827px] lg:w-[295px]">
          <Record title="운영 요약 · 입장 완료" sub="실제 화면의 운영 요약 칸" to="1건" />
          <Record title="회원 · 방문" sub="최근 방문 일자도 함께 기록" to="+1" />
        </div>
      </section>
      <section className="relative grid gap-y-5 rounded-[14px] py-4 pr-5 pl-5 lg:block lg:h-[212px] lg:p-0" style={{ background: '#fcf2f2' }}>
        <LaneHead title="노쇼" lines={['15분 안에', '입장 없음']} />
        <div className="flex flex-col items-center rounded-xl border border-[#f0d4d4] bg-white px-2 py-4 lg:absolute lg:top-[22px] lg:left-[167px] lg:h-[168px] lg:w-[150px] lg:pt-[14px] lg:pb-0">
          <span className="flex h-[21px] items-center rounded-full bg-[#eef0fc] px-[9px] text-[10.5px] font-bold whitespace-nowrap" style={{ color: BLUE }}>예약 14:00 – 16:00</span>
          <span className="mt-3 text-[32px] leading-10 font-bold lg:mt-[17px]" style={{ color: RED }}>14:15</span>
          <span className="mt-1.5 text-[12.5px] leading-[18px] font-bold" style={{ color: INK }}>입장 기록 없음</span>
          <span className="mt-1 text-[11px] leading-[15px]" style={{ color: MUTED }}>시작 후 15분 경과</span>
        </div>
        <Arrow c={RED} className="lg:absolute lg:top-[100px] lg:left-[325px]" />
        <SmallScreen pill="실제 화면 · 노쇼 정책" caption="판정: 자동(15분) 또는 관리자 수동" className="lg:left-[359px] lg:w-[234px]">
          <Monitor img="screen-settings.webp" alt="노쇼 정책 설정 화면 예시: 노쇼 판정 기준 시간과 판정 방식" w={234} h={133} pad={7} sw={220} sh={114} r={6.3} neck={[30, 15]} base={[84, 4]} />
        </SmallScreen>
        <Arrow c={RED} className="lg:absolute lg:top-[100px] lg:left-[603px]" />
        <div className="rounded-xl border border-[#f0d4d4] bg-white p-3 lg:absolute lg:top-[22px] lg:left-[637px] lg:h-[168px] lg:w-[236px]">
          <p className="text-[11.5px] leading-4 font-bold" style={{ color: INK }}>2층 1코트 · 예약 14:00 – 16:00</p>
          <p className="mt-2.5 flex gap-0.5 rounded-md border-[1.2px] border-dashed p-[1px]" style={{ borderColor: RED }}>
            <span className="grid min-h-[26px] w-[26px] shrink-0 place-items-center rounded bg-[#fde3e3] text-[10px] font-bold" style={{ color: RED }}>노쇼</span>
            <span className="flex flex-1 items-center rounded bg-[#e3f5ec] px-2 text-[11px] leading-[15px] font-bold text-[#1a7f4b]">14:15 – 16:00 다시 예약 가능</span>
          </p>
          <span aria-hidden="true" className="mt-2 block h-1.5 rounded-full" style={{ background: ORANGE }} />
          <p className="mt-1.5 text-[11px] leading-[15px] font-medium" style={{ color: ORANGE }}>전원은 예약 종료(16:00)까지 유지</p>
          <p className="mt-[11px] text-[11.5px] leading-[17px]" style={{ color: BODY }}>
            <span className="block">남은 시간대는 자동으로 풀려</span>
            <span className="block">다른 예약을 받습니다</span>
          </p>
        </div>
        <Arrow c={RED} className="lg:absolute lg:top-[100px] lg:left-[881px]" />
        <SmallScreen pill="실제 화면 · 회원" caption="회원별 노쇼 횟수 +1 누적" className="lg:left-[915px] lg:w-[224px]">
          <Monitor img="screen-members.webp" alt="회원 화면 예시: 회원번호 · 이름(가림) · 연락처(가운데 4자리 가림) · 방문 · 노쇼 횟수 목록" w={224} h={126} pad={7} sw={210} sh={107} r={6} neck={[29, 15]} base={[81, 4]} />
        </SmallScreen>
      </section>
      <Banner>노쇼가 나도 빈 코트로 남지 않습니다: 남은 시간대는 다시 예약을 받고, 회원 기록에 남습니다</Banner>
    </div>
  );
}

/* ══ 05 공간 관리 · 입실 · 퇴실 자동화 ═══════════ */

function Num({ n }: { n: number }) {
  return <span className="grid size-[22px] shrink-0 place-items-center rounded-full border-2 border-white text-[12px] leading-none font-bold text-white shadow-[0_2px_4px_rgba(0,0,0,0.18)]" style={{ background: TEAL }}>{n}</span>;
}

type Tile = { name: string; img: string; w: number; h: number; state: string; on?: boolean };
const PHOTO = {
  light: { name: '조명', img: 'photo-switch.webp', w: 30, h: 50 },
  air: { name: '냉난방', img: 'photo-ir.webp', w: 50, h: 48 },
  plug: { name: '기타 장비', img: 'photo-plug.webp', w: 50, h: 38 },
};
const ENTER: Tile[] = [
  { ...PHOTO.light, state: 'ON', on: true },
  { ...PHOTO.air, state: 'ON', on: true },
  { ...PHOTO.plug, state: 'ON', on: true },
  { name: '출입 단말', img: 'photo-a08.webp', w: 19, h: 50, state: 'QR 유효', on: true },
];
const LEAVE: Tile[] = [
  { ...PHOTO.light, state: 'OFF' },
  { ...PHOTO.air, state: 'OFF' },
  { ...PHOTO.plug, state: '대기전력 0W' },
  { name: '게이트웨이', img: 'photo-gateway.webp', w: 50, h: 50, state: '다음 예약 대기' },
];

function Scenario({ time, c, title, lines, tiles }: { time: string; c: string; title: string; lines: string[]; tiles: Tile[] }) {
  return (
    <div className="grid gap-x-3 gap-y-3 rounded-[14px] p-3 sm:grid-cols-[172fr_454fr] sm:pr-4 sm:pl-[18px] lg:h-[156px] lg:grid-cols-[166px_454px]" style={{ background: BAND }}>
      <div className="sm:pt-3 lg:pt-1.5">
        <span className="inline-flex h-[21px] items-center rounded-full px-[9px] text-[11px] font-bold text-white" style={{ background: c }}>{time}</span>
        <h4 className="mt-[9px] text-[17px] leading-6 font-bold" style={{ color: INK }}>{title}</h4>
        <p className="mt-1 text-xs leading-[18px]" style={{ color: BODY }}>{lines.map((l) => <span key={l} className="block">{l}</span>)}</p>
      </div>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.name} className="flex flex-col items-center rounded-xl border border-[#e1e9ec] bg-white px-1 pt-3.5 pb-3.5 lg:h-[132px] lg:pt-[13px] lg:pb-0">
            <span className="flex h-[50px] items-center">
              <Image src={src(t.img)} alt="" width={t.w * 2} height={t.h * 2} unoptimized style={{ width: t.w, height: t.h }} />
            </span>
            <span className="mt-[7px] text-xs leading-[17px] font-bold" style={{ color: INK }}>{t.name}</span>
            <span
              className="mt-[9px] inline-flex h-[21px] items-center rounded-full px-[9px] text-[10.5px] font-bold whitespace-nowrap"
              style={t.on ? { background: ORANGE, color: '#fff' } : { background: '#e3e9ec', color: BODY }}
            >
              {t.state}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SpaceSlide() {
  return (
    <div className="lg:[word-spacing:-0.04em]">
      <div className="grid gap-x-4 gap-y-8 lg:grid-cols-[460fr_666fr]">
        <section className="lg:pt-0.5">
          <Pill real small>실제 화면 · 공간 관리</Pill>
          <div className="mt-[7px] lg:mt-2">
            <Monitor
              img="screen-space.webp"
              alt="공간 관리 화면 예시: 2층 · 5층 코트 6면 목록과 운영 상태, 최근 입실 · 퇴실, 입실 · 퇴실 버튼, 연결된 입실 · 퇴실 자동화"
              w={460} h={254} pad={10} sw={440} sh={224} r={9}
              neck={[60, 22]} base={[166, 6]}
            >
              <span aria-hidden="true" className="absolute top-[14.2%] left-[52%] scale-75 sm:scale-100"><Num n={1} /></span>
              <span aria-hidden="true" className="absolute top-[14.2%] left-[71.7%] scale-75 sm:scale-100"><Num n={2} /></span>
            </Monitor>
          </div>
          <ol className="mt-5 space-y-[13px]">
            {[
              ['원격 입실 · 퇴실', "관리자가 버튼으로 바로 처리하고, 기록에는 '직접 조작'으로 남습니다"],
              ['코트마다 자동화 연결', '입실 · 퇴실 자동화와 출입 단말을 코트별로 지정합니다'],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-2.5">
                <Num n={i + 1} />
                <span className="min-w-0 pt-px">
                  <h4 className="text-sm font-bold" style={{ color: INK }}>{t}</h4>
                  <p className="mt-0.5 text-xs leading-[17px] break-keep" style={{ color: BODY }}>{d}</p>
                </span>
              </li>
            ))}
          </ol>
        </section>
        <section className="flex flex-col gap-3">
          <Scenario time="13:55 · 입실" c={ORANGE} title="입실 자동화" lines={['예약 5분 전 자동', '또는 관리자 입실 버튼']} tiles={ENTER} />
          <Scenario time="16:05 · 퇴실" c={BODY} title="퇴실 자동화" lines={['종료 5분 뒤 자동', '또는 관리자 퇴실 버튼']} tiles={LEAVE} />
          <div>
            <Pill small>시옷 플랫폼</Pill>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-3 lg:gap-x-[18px]">
              <div className="flex gap-2.5">
                {['screen-tab1.webp', 'screen-tab2.webp'].map((n, i) => (
                  <div key={n} className="w-[103px]">
                    <Bezel img={n} alt={i ? '태블릿 장비 제어 화면 예시: 장비 목록' : '태블릿 장비 제어 화면 예시: 장비별 상태 카드'} w={103.04} h={64.96} pad={5.6} r={8.96} sr={3.36} />
                  </div>
                ))}
              </div>
              <div className="min-w-[240px] flex-1">
                <h4 className="text-[13px] leading-[18px] font-bold" style={{ color: INK }}>장비 제어와 복합 레이어 자동화</h4>
                <p className="mt-1 text-[11.5px] leading-[17px] break-keep" style={{ color: BODY }}>
                  <span className="block">에어컨 · 디밍 조명 · 빔프로젝터 등 제조사가 달라도 한 화면에서 제어하고,</span>
                  <span className="block">시간 · 예약 · 재실 조건을 겹쳐 자동화를 만듭니다</span>
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
      <Banner className="lg:mt-[15px]">코트를 늘려도 같은 방식: 공간을 추가하고 입실 · 퇴실 자동화만 연결하면 됩니다</Banner>
    </div>
  );
}

/* ══ 06 회원 · 통합 관제 ═══════════════════════ */

const STEPS = ['회원 등록', '예약', 'QR 입장', '방문 · 노쇼 누적', '내보내기'];
const FEATURES: [string, string[]][] = [
  ['오늘 전력 사용량', ['코트 · 시간대별 사용량과 추이를', '한눈에 봅니다']],
  ['장비 상태 · 바로 제어', ['켜져 있는 조명 · 냉난방을', '도면 위에서 확인하고 끕니다']],
  ['이상 알림', ['장비 이상이나 상태 변화를', '관리자에게 바로 알립니다']],
];

function MemberSlide() {
  return (
    <div className="lg:[word-spacing:-0.04em]">
      <div className="grid gap-x-7 gap-y-8 lg:grid-cols-[500fr_614fr]">
        <section>
          <Pill real small>실제 화면 · 회원</Pill>
          <div className="mt-[7px] lg:mt-2">
            <Monitor
              img="screen-members.webp"
              alt="회원 화면 예시: 회원번호 · 이름(가림) · 연락처(가운데 4자리 가림) · 태그 · 등록일 · 최근 방문 · 방문 · 노쇼 횟수 목록"
              w={500} h={274} pad={10} sw={480} sh={244} r={9}
              neck={[65, 22]} base={[180, 6]}
            />
          </div>
          <ol className="mt-4 flex flex-wrap items-center gap-x-[5px] gap-y-2" aria-label="회원 관리 흐름">
            {STEPS.map((s, i) => {
              const now = i === 3;
              return (
                <li key={s} className="flex items-center gap-[5px]" aria-current={now ? 'step' : undefined}>
                  {i ? (
                    <svg aria-hidden="true" viewBox="0 0 6.5 11.5" width={6.5} height={11.5} className="-mx-[0.75px]" fill="none" stroke="#8fb9bf" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M0.75 0.75L5.75 5.75L0.75 10.75" />
                    </svg>
                  ) : null}
                  <span className="inline-flex h-[21px] items-center rounded-full px-[9px] text-[11px] font-bold whitespace-nowrap" style={now ? { background: TEAL, color: '#fff' } : { background: '#e3f3f6', color: TEAL }}>{s}</span>
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-[11.5px] leading-[17px] break-keep lg:mt-[17px]" style={{ color: BODY }}>
            <span className="block">연락처는 가운데 4자리를 가려 표시 · 이름 · 연락처 · 회원번호로 검색</span>
            <span className="block">회원별 방문 · 노쇼 횟수와 태그 · 메모를 함께 관리</span>
          </p>
        </section>
        <section>
          <div className="grid gap-x-[26px] gap-y-6 sm:grid-cols-[380fr_208fr]">
            <div className="flex flex-col gap-2">
              <Pill small>시옷 플랫폼 · 통합 관제</Pill>
              <div className="sm:-mx-[5.26%]">
                <div className="mx-auto w-[90.48%]">
                  <Bezel img="screen-dashboard.webp" alt="통합 관제 대시보드 화면 예시: 전력 사용량, 디바이스 연결 · 전체, 환경센서 측정값, 재실 · 출입, 전력 상위 5개, 디바이스 로그 · 자동화 로그" w={380} h={231} pad={10} r={12} />
                </div>
                <div aria-hidden="true" className="relative h-2.5 rounded-full bg-[#c3ccd0]">
                  <span className="absolute top-0 left-1/2 h-1 w-[14.3%] -translate-x-1/2 rounded-b bg-[#aeb9be]" />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:pt-[74px]">
              <Pill small>시옷 플랫폼 · 도면 제어</Pill>
              <Bezel img="screen-floor.webp" alt="도면 제어 화면 예시: 층 도면 위 장비 위치와 켜짐 · 꺼짐 상태" w={208} h={136} pad={9} r={14} />
            </div>
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-3 lg:mt-[25px]">
            {FEATURES.map(([t, d]) => (
              <li key={t} className="relative rounded-xl lg:h-[130px]" style={{ background: BAND }}>
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 rounded-[2px]" style={{ background: TEAL }} />
                <span className="block px-4 pt-5 pb-4">
                  <h4 className="text-sm font-bold" style={{ color: INK }}>{t}</h4>
                  <p className="mt-2 text-xs leading-[18px] break-keep" style={{ color: BODY }}>{d.map((l) => <span key={l} className="block">{l}</span>)}</p>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Banner className="lg:mt-4">직원이 없어도 누가 언제 썼는지, 지금 어디가 켜져 있는지 압니다</Banner>
    </div>
  );
}

/** sports-facility 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '1270:67633': ReserveSlide,
  '1270:67714': PowerSlide,
  '1271:67641': EntrySlide,
  '1272:67649': SpaceSlide,
  '1272:67742': MemberSlide,
};
