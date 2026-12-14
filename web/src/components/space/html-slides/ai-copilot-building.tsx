import Image from 'next/image';
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { BODY, INK, MUTED, Note, TEAL, Txt, Wide, slideAssets } from './kit';

/**
 * AI 코파일럿 빌딩 제안서 장표(Figma PART 04-01) 5장을 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 대화·카드·목록은 HTML, 처리 구조도는 SVG(viewBox = 장표 좌표). 노트북 관리자 웹(02·06)은 개념 화면 그림 한 장으로 —
 * 화면 속 다른 회사 이름은 지워 두었다. 그림 조각은 img/solutions/slides/ai-copilot-building/ui/.
 */

const { src, Pic } = slideAssets('ai-copilot-building/ui');

const BLUE = '#4f5bd5';
const GRAY = '#5a666b';
/** 시옷 인텔리전스 무지개(듣는 중 테두리 · 3F 막대) */
const RAINBOW = 'conic-gradient(from 90deg, #16b4c6 0%, #3388ce 15%, #4f5bd5 30%, #7560cc 36.25%, #9c65c3 42.5%, #c26ab9 48.75%, #e86fb0 55%, #ed8b85 67.5%, #f2a65a 80%, #bbaa75 85%, #84ad90 90%, #4db1ab 95%, #32b2b9 97.5%, #16b4c6 100%)';

/** 시옷 인텔리전스 구슬(빛 번짐 + 무지개 공 + 하이라이트) */
function Orb({ s }: { s: number }) {
  return (
    <span aria-hidden="true" className="relative inline-block shrink-0" style={{ width: s, height: s }}>
      <Image src={src('orb-glow.webp')} alt="" width={89} height={89} unoptimized className="absolute max-w-none opacity-70" style={{ left: -0.35 * s, top: -0.35 * s, width: 1.7 * s, height: 1.7 * s }} />
      <Image src={src('orb-core.webp')} alt="" width={52} height={52} unoptimized className="absolute inset-0 size-full" />
      <Image src={src('orb-highlight')} alt="" width={14} height={14} className="absolute" style={{ left: 0.22 * s, top: 0.18 * s, width: 0.55 * s, height: 0.55 * s }} />
    </span>
  );
}

function Icon({ n, s }: { n: string; s: number }) {
  return <Image src={src(n)} alt="" width={s} height={s} className="shrink-0" style={{ width: s, height: s }} />;
}

/** 글 줄 안의 시옷 워드마크 — tone은 로고 색(dark · gray · white) */
function Siot({ tone, h }: { tone: 'dark' | 'gray' | 'white'; h: number }) {
  return <Image src={src(`siot-${tone}`)} alt="SIOT" width={Math.round(h * 3.94)} height={h} className="inline-block align-middle" style={{ height: h, width: 'auto' }} />;
}

/** 장표 밑 청록 띠 */
function Banner({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 rounded-2xl px-5 py-[21px] text-[15px] leading-snug font-bold break-keep text-white sm:px-7 sm:text-base" style={{ background: TEAL }}>
      {children}
    </p>
  );
}

/** 무지개 테두리(안쪽 흰 바탕) */
const rainbowBorder = (w: number): CSSProperties => ({ border: `${w}px solid transparent`, background: `linear-gradient(#fff, #fff) padding-box, ${RAINBOW} border-box` });

/** 말한 내용 말풍선(STT) */
function Said({ children, tag, size = 12.5 }: { children: ReactNode; tag?: boolean; size?: number }) {
  return (
    <span className={`inline-flex max-w-full items-center gap-[7px] rounded-[14px] font-medium text-white ${tag ? 'py-[9px] pr-3.5 pl-3' : 'py-[7px] pr-[13px] pl-[11px]'}`} style={{ background: BLUE, fontSize: size }}>
      <Icon n="mic" s={13} />
      <span className="min-w-0 break-keep">{children}</span>
      {tag ? <span className="shrink-0 rounded-md bg-white/20 px-[5px] py-px text-[9px] font-bold">STT</span> : null}
    </span>
  );
}

/** 회색 꼬리표(조회 · 제어 · 이슈 감지 등) — 색 글자 + 10% 바탕 + 45% 테두리 */
function Tag({ c, children, size = 11 }: { c: string; children: ReactNode; size?: number }) {
  return (
    <span className={`inline-block shrink-0 border font-bold whitespace-nowrap ${size < 11 ? 'rounded-[9px] px-2 py-[2px]' : 'rounded-[10px] px-[9px] py-[3px]'}`} style={{ color: c, background: `${c}1a`, borderColor: `${c}73`, fontSize: size }}>
      {children}
    </span>
  );
}

/** '개발 중' 꼬리표 — 장표 머리글의 단서를 본문에도 남긴다 */
const DevTag = () => <Tag c={BLUE} size={10.5}>개발 중</Tag>;

/* ══ 02 · 06 노트북 관리자 웹 + 번호 설명 ═══════════ */

function LaptopSlide({ n, alt, items, caption }: { n: string; alt: string; items: [string, string][]; caption: ReactNode }) {
  return (
    <div className="lg:leading-[1.2]">
      <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[727px_375px]">
        <figure>
          <Image src={src(n)} alt={alt} width={1300} height={896} unoptimized className="block h-auto w-full lg:-ml-[23.4px] lg:w-[727.6px] lg:max-w-none" />
          <figcaption className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium lg:mt-[13px] lg:text-[10px] lg:[&>span]:-my-[3px]" style={{ color: MUTED }}>{caption}</figcaption>
        </figure>
        <ol className="space-y-[26px] lg:pt-9">
          {items.map(([t, d], i) => (
            <li key={t} className="flex gap-3.5">
              <span className="grid size-[26px] shrink-0 place-items-center rounded-full text-[12px] font-bold text-white" style={{ background: BLUE }}>{i + 1}</span>
              <span className="min-w-0 pt-0.5">
                <h4 className="text-[17px] font-bold" style={{ color: INK }}>{t}</h4>
                <p className="mt-[5px] text-[13.5px] leading-[1.5] break-keep lg:break-normal lg:[word-spacing:-0.04em]" style={{ color: GRAY }}>{d}</p>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function DashSlide() {
  return (
    <LaptopSlide
      n="laptop-02.webp"
      alt="관리자 웹 통합 관제 화면 개념 예시: 오른쪽에 시옷 인텔리전스 패널(음성 질문 자막, 음성 답변, 관련 기기 3층 공조기 AHU-3), 왼쪽 전력 그래프에 '답변 근거 · 화요일 14시' 하이라이트, 번호 1~4 표시"
      items={[
        ['어디서나 호출', '관제 화면 어느 페이지에서나 마이크 버튼 한 번. 보던 화면을 떠나지 않고 묻습니다.'],
        ['음성 인식 (STT)', '말한 내용을 자막으로 바로 보여주고, 층·구역·설비 이름으로 해당 기기를 찾아갑니다.'],
        ['음성 답변 (TTS)', '핵심은 목소리로 읽어 주고, 숫자와 근거는 화면에 남겨 다시 확인할 수 있습니다.'],
        ['화면 연동 · 바로 제어', '답변의 근거가 된 위젯을 하이라이트하고, 그 자리에서 점검 예약과 기기 제어까지 이어집니다.'],
      ]}
      caption="관리자 웹 통합 관제 화면 · 답변 예시 (개념 화면)"
    />
  );
}

function ProposalSlide() {
  return (
    <LaptopSlide
      n="laptop-06.webp"
      alt="관리자 웹 제안 센터 개념 예시: 제안 3건(3층 공조기 필터 점검, 1층 로비 22시 이후 자동 소등, 2층 대회의실 선제 냉방)이 근거 그래프와 승인 버튼과 함께 정렬되고, 아래에 아침 브리핑 듣기, 왼쪽 아래에 '빌딩이 새 제안 3건을 보냈어요' 알림"
      items={[
        ['우선순위 정렬', '안전, 고장 징후, 에너지 순으로 급한 제안부터 보여줍니다.'],
        ['근거 첨부', '제안마다 그래프와 이력을 붙여, 왜 이 제안을 했는지 바로 확인합니다.'],
        ['승인 한 번', '승인하면 자동화 규칙이나 점검 일정으로 등록되고, 보류하면 다음 판단에 반영합니다.'],
        ['음성 브리핑', '출근하면 오늘의 제안을 목소리로 요약해 들려줍니다. 앱 알림으로도 함께 받습니다.'],
      ]}
      caption={<><DevTag />관리자 웹 제안 센터 · 제안 예시 (개념 화면) · 수치는 예시</>}
    />
  );
}

/* ══ 03 음성 대화 · 처리 구조 ═══════════════════ */

const WAVE: [number, string][] = [
  ...[7, 14, 11, 15, 14, 12, 14, 7, 10, 5, 7, 5, 8, 7].map((h) => [h, '#16b4c6, #4f5bd5'] as [number, string]),
  ...[12, 11, 13, 15, 11, 16, 7, 12, 5, 8, 5, 7, 6, 9].map((h) => [h, '#4f5bd5, #e86fb0'] as [number, string]),
];

/** 시옷 인텔리전스 답변 카드 */
function Answer({ children, actions }: { children: ReactNode; actions?: [string, boolean][] }) {
  return (
    <div className="w-full rounded-[14px] border border-[#d5e3e5] bg-white px-3.5 pt-2.5 pb-[11px] sm:w-[84.6%] lg:w-[440px]">
      <p className="flex items-center gap-1.5">
        <Orb s={14} />
        <span className="text-[10.5px] font-bold" style={{ color: INK }}>시옷 인텔리전스</span>
        <Icon n="speaker" s={11} />
        <span className="text-[9px] font-bold" style={{ color: TEAL }}>TTS</span>
      </p>
      <p className="mt-1.5 text-[12px] leading-[1.5] font-medium break-keep" style={{ color: INK }}>{children}</p>
      {actions ? (
        <ul className="mt-1.5 flex flex-wrap gap-1.5">
          {actions.map(([t, done]) => (
            <li
              key={t}
              className={`inline-flex items-center gap-1 rounded-lg border py-1 pr-2.5 pl-2 text-[10.5px] font-bold ${done ? 'border-[#0a768366] bg-[#0a76831a]' : 'border-[#d5e3e5] bg-white'}`}
              style={{ color: done ? TEAL : INK }}
            >
              {done ? <Icon n="check" s={11} /> : null}
              {t}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

const SOURCES = [
  { y: 226, c: '#008c99', t: '센서 데이터', s: '전류·전력·가동 시간', line: 'M846 262L906 372', head: 'M899.5 367.34L906 372L905.61 364.01' },
  { y: 322, c: '#c97a12', t: '정비 이력', s: '교체·점검 기록', line: 'M846 358L906 372', head: 'M898.19 373.75L906 372L899.78 366.97' },
  { y: 418, c: BLUE, t: '설비 매뉴얼', s: '제조사 문서', line: 'M846 454L906 372', head: 'M904.55 379.87L906 372L898.94 375.76' },
];
const OUTPUTS: [string, string][] = [['#008c99', '음성 답변 TTS'], ['#c97a12', '원인·조치'], [BLUE, '자동화 실행']];

function Pipeline() {
  return (
    <svg
      viewBox="670 222 562 270"
      className="block h-auto w-full"
      role="img"
      aria-label="처리 구조: 음성 질문(STT)이 시옷 인텔리전스(설비 특화 한국어 언어모델, 검색 · 추론 · 실행)로 들어가고, 센서 데이터 · 정비 이력 · 설비 매뉴얼을 근거로 음성 답변(TTS), 원인·조치, 자동화 실행을 내놓음"
    >
      <defs>
        <linearGradient id="cp-rainbow" x1="0" x2="1">
          <stop offset="0" stopColor="#16b4c6" />
          <stop offset="0.5" stopColor={BLUE} />
          <stop offset="0.75" stopColor="#e86fb0" />
          <stop offset="1" stopColor="#f2a65a" />
        </linearGradient>
      </defs>
      {SOURCES.map((x) => (
        <g key={x.t}>
          <rect x={670.5} y={x.y + 0.5} width={169} height={71} rx={11.5} fill="#fff" stroke="#d5e3e5" />
          <rect x={670} y={x.y} width={6} height={72} rx={3} fill={x.c} />
          <Txt x={688} y={x.y + 14} s={13} c={INK}>{x.t}</Txt>
          <Txt x={688} y={x.y + 40} s={11} c={GRAY} w={400}>{x.s}</Txt>
          <g fill="none" stroke={x.c} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d={x.line} strokeDasharray="3.9 3.9" />
            <path d={x.head} />
          </g>
        </g>
      ))}
      <rect x={911} y={227} width={168} height={42} rx={21} fill="#fff" stroke="url(#cp-rainbow)" strokeWidth={2} />
      <Pic n="mic-blue" x={937} y={240.5} w={15} />
      <Txt x={959} cy={248} s={12.5} c={BLUE}>음성 질문 · STT</Txt>
      <path d="M995 273V307M990.5 302.5L995 307.5L999.5 302.5" fill="none" stroke={BLUE} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={910.75} y={312.75} width={168.5} height={118.5} rx={15.25} fill="#e6e8fb" stroke={BLUE} strokeWidth={1.5} />
      <Pic n="orb-glow.webp" x={976.3} y={318.3} w={37.4} />
      <Pic n="orb-core.webp" x={984} y={326} w={22} />
      <Pic n="orb-highlight" x={988.84} y={329.96} w={12.1} />
      <Txt x={995} y={356} s={14} c={BLUE} a="middle">시옷 인텔리전스</Txt>
      <Txt x={995} y={379} s={11} c={GRAY} w={500} a="middle">설비 특화 한국어 언어모델</Txt>
      <Txt x={995} y={395} s={11} c={GRAY} w={500} a="middle">검색 · 추론 · 실행</Txt>
      <g fill="none" stroke={BLUE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M1087 372H1123" />
        <path d="M1116.8 375.48L1124 372L1116.8 368.52" />
      </g>
      {OUTPUTS.map(([c, t], i) => (
        <g key={t}>
          <rect x={1128.75} y={300.75 + i * 52} width={102.5} height={38.5} rx={9.25} fill="#fff" stroke={c} strokeWidth={1.5} />
          <Txt x={1180} y={310 + i * 52} s={12} c={c} a="middle">{t}</Txt>
        </g>
      ))}
    </svg>
  );
}

function VoiceSlide() {
  return (
    <div className="lg:[word-spacing:-0.04em]">
      <div className="grid gap-x-[41px] gap-y-8 lg:grid-cols-[560px_541px] lg:leading-[1.2]">
        <section className="rounded-2xl border border-[#d5e3e5] bg-[#f4f8f9] px-4 pt-4 pb-3 sm:px-5 lg:h-[418px] lg:px-[19px] lg:pt-[13px]" aria-label="음성 대화 예시">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-[13px] font-bold" style={{ color: INK }}>
              <Siot tone="dark" h={10.66} />(시옷) 인텔리전스
            </h4>
            <span className="flex h-[22px] shrink-0 items-center rounded-full px-2.5 text-[10px] font-bold text-white lg:w-[70px]" style={{ background: TEAL }}>음성 대화</span>
          </div>
          <div className="mt-3.5 flex flex-col gap-2.5">
            <p className="flex justify-end"><Said size={12} tag>“3층 공조기, 이번 주에 이상 있었어?”</Said></p>
            <Answer>화요일 14시부터 소비 전력이 평소보다 18% 높게 측정됐어요. 필터 교체 후 6개월이 지나 필터 막힘 가능성이 가장 높아요.</Answer>
            <p className="flex justify-end"><Said size={12} tag>“점검 잡아주고, 그동안 풍량 좀 낮춰줘”</Said></p>
            <Answer actions={[['점검 일정 등록', true], ['풍량 70% 적용', true], ['정비 보고서 초안', false]]}>
              목요일 10시에 필터 점검을 등록했고, 3층 공조기 풍량을 70%로 낮췄어요.
            </Answer>
          </div>
          <div className="mt-3.5 flex h-10 items-center gap-2.5 rounded-[20px] pr-3.5 pl-3 shadow-[0_4px_14px_rgba(79,91,213,0.18)]" style={rainbowBorder(2)}>
            <Orb s={22} />
            <span className="min-w-0 flex-1 truncate text-[12px] font-medium" style={{ color: BODY }}>듣고 있어요. 말씀하세요</span>
            <span aria-hidden="true" className="hidden items-center gap-[2.5px] sm:flex">
              {WAVE.map(([h, g], i) => <span key={i} className="w-[2.5px] rounded-[1.25px]" style={{ height: h, background: `linear-gradient(90deg, ${g})` }} />)}
            </span>
          </div>
          <p className="mt-2.5 text-[10px] font-medium" style={{ color: MUTED }}>답변 예시 (개념 화면)</p>
        </section>
        <div className="flex min-w-0 flex-col">
          <h4 className="text-[13px] font-bold lg:mt-2" style={{ color: INK }}>음성 한 마디가 처리되는 구조</h4>
          <div className="mt-6 lg:mt-[26px] lg:w-[562px]">
            <Wide minWidth={560}>
              <Pipeline />
            </Wide>
          </div>
          <p className="mt-6 text-[11px] font-medium break-keep lg:mt-auto lg:pb-[37px]" style={{ color: GRAY }}>
            예지보전(18)과 같은 <Siot tone="gray" h={9.02} />(시옷) 데이터 위에서 동작
          </p>
        </div>
      </div>
      <Banner>관리자 웹 · 시옷 앱에 음성 인식(STT)·음성 답변(TTS) 탑재: 관제실에서도 현장에서도 말로 확인하고 말로 지시</Banner>
    </div>
  );
}

/* ══ 04 음성 명령 4가지 ════════════════════════ */

const BARS: [string, number, number][] = [['1F', 236, 36], ['2F', 298, 45], ['3F', 412, 62], ['4F', 254, 38], ['5F', 188, 28], ['B1', 132, 20]];

/** 관리자 웹 결과 판(회색 상자) */
function Result({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-[10px] bg-[#f4f8f9] px-3.5 py-3">
      <p className="flex items-center text-[11px] font-bold" style={{ color: INK }}>
        <span className="flex-1">{title}</span>
        <span className="text-[9.5px] font-medium" style={{ color: MUTED }}>{meta}</span>
      </p>
      {children}
    </div>
  );
}

function Device({ name }: { name: string }) {
  return (
    <p className="flex items-center rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-medium whitespace-pre" style={{ color: INK }}>
      <span className="flex-1">{name}</span>
      <span className="text-[9.5px] font-bold" style={{ color: MUTED }}>OFF</span>
      <span aria-hidden="true" className="relative ml-2 h-4 w-[30px] rounded-full bg-[#c9d6d9]">
        <span className="absolute top-0.5 left-0.5 size-3 rounded-full bg-white" />
      </span>
    </p>
  );
}

function Rule({ k, c, v }: { k: string; c: string; v: string }) {
  return (
    <p className="flex items-center gap-3 rounded-lg bg-white px-2.5 py-1.5 whitespace-nowrap">
      <span className="text-[10px] font-bold" style={{ color: c }}>{k}</span>
      <span className="text-[11px] font-medium" style={{ color: INK }}>{v}</span>
    </p>
  );
}

const USES: { tag: [string, string]; said: string; reply: string; body: ReactNode }[] = [
  {
    tag: ['조회', TEAL],
    said: '“어제 전력을 제일 많이 쓴 층은?”',
    reply: '3층이 412kWh로 가장 많았어요. 공조기 가동이 평소보다 2시간 길었어요.',
    body: (
      <Result title="층별 전력 사용량 · 어제" meta="kWh">
        <div className="flex items-end justify-center gap-[18px]" role="img" aria-label="층별 전력 사용량: 1F 236, 2F 298, 3F 412, 4F 254, 5F 188, B1 132kWh">
          {BARS.map(([f, v, h]) => (
            <span key={f} className="flex flex-col items-center gap-1 font-bold">
              <span className="text-[9px]" style={{ color: f === '3F' ? BLUE : MUTED }}>{v}</span>
              <span className="w-[26px] rounded" style={{ height: h, background: f === '3F' ? RAINBOW : '#c9d6d9' }} />
              <span className="text-[9.5px]" style={{ color: f === '3F' ? INK : GRAY }}>{f}</span>
            </span>
          ))}
        </div>
      </Result>
    ),
  },
  {
    tag: ['제어', BLUE],
    said: '“3층 회의실 기기 전부 꺼줘”',
    reply: '3층 회의실 기기 7대를 모두 껐어요. 내일 첫 예약 10분 전에 다시 켤게요.',
    body: (
      <Result title="3층 회의실 · 디바이스" meta="7대">
        <Device name="조명  4대" />
        <Device name="에어컨  2대" />
        <Device name="TV · 사이니지  1대" />
      </Result>
    ),
  },
  {
    tag: ['자동화', '#c97a12'],
    said: '“평일 저녁 7시에 1층 조명 끄는 규칙 만들어줘”',
    reply: '규칙 초안을 만들었어요. 저장하면 오늘 저녁부터 적용돼요.',
    body: (
      <Result title="새 자동화 규칙 · 초안" meta="저장 전">
        <Rule k="언제" c={TEAL} v="평일 19:00" />
        <Rule k="조건" c="#c97a12" v="1층 재실 감지 없음" />
        <Rule k="실행" c={BLUE} v="1층 조명 전체 OFF" />
      </Result>
    ),
  },
  {
    tag: ['보고', '#16b4c6'],
    said: '“이번 달 에너지 리포트 요약해줘”',
    reply: '이번 달 전력은 지난달보다 6% 줄었어요. 리포트를 관리자 메일로 보냈어요.',
    body: (
      <Result title="10월 에너지 리포트 · 요약" meta="PDF">
        <ul className="flex flex-col gap-2">
          {['전력 사용량 지난달 대비 6% 감소', '피크: 화요일 14시 · 3층 공조기', '대기전력 자동 차단 112회'].map((t) => (
            <li key={t} className="flex items-center gap-2 py-0.5 text-[11px] font-medium" style={{ color: INK }}>
              <span aria-hidden="true" className="size-[5px] shrink-0 rounded-full bg-[#16b4c6]" />
              {t}
            </li>
          ))}
        </ul>
        <span className="inline-flex items-center gap-[5px] self-start rounded-lg border border-[#d5e3e5] bg-white py-1 pr-2.5 pl-2 text-[10px] font-bold" style={{ color: TEAL }}>
          <Icon n="doc" s={12} />
          2026-10 에너지 리포트.pdf
        </span>
      </Result>
    ),
  },
];

function CommandSlide() {
  return (
    <div className="lg:[word-spacing:-0.04em] lg:leading-[1.2]">
      <ul className="grid gap-4 md:grid-cols-2">
        {USES.map((u, i) => (
          <li key={u.said} className={`flex flex-col justify-between gap-3 rounded-2xl border border-[#d5e3e5] bg-white px-[18px] pt-4 pb-3.5 shadow-[0_3px_10px_rgba(13,26,31,0.06)] ${i < 2 ? 'lg:h-[246px]' : 'lg:h-[243px]'}`}>
            <h4 className="flex flex-wrap items-center gap-2.5">
              <Tag c={u.tag[1]}>{u.tag[0]}</Tag>
              <Said>{u.said}</Said>
            </h4>
            {u.body}
            <p className="flex items-center gap-2 text-[12.5px] font-medium break-keep" style={{ color: INK }}>
              <Orb s={16} />
              <Icon n="speaker" s={13} />
              <span className="min-w-0">{u.reply}</span>
            </p>
          </li>
        ))}
      </ul>
      <Note className="mt-3! font-medium lg:text-[10px]">관리자 웹 화면 예시 (개념 화면) · 수치는 예시</Note>
    </div>
  );
}

/* ══ 05 살아 숨쉬는 루프 · 먼저 도착한 제안 ═══════════ */

const LOOP: { t: string; d: string; c: string; extra?: ReactNode }[] = [
  { t: '감지', d: '전력·온습도·재실·예약·날씨 데이터를 상시 수집', c: '#16b4c6' },
  { t: '판단', d: '평소 패턴과 비교해 이상 징후와 낭비를 발견', c: '#16b4c6' },
  { t: '제안', d: '음성과 알림으로 담당자에게 먼저 말을 건넴', c: BLUE, extra: <Icon n="speaker-blue" s={13} /> },
  { t: '승인', d: '담당자가 한 번에 승인하거나 보류', c: INK, extra: <Tag c={INK} size={10}>사람</Tag> },
  { t: '실행·학습', d: '자동화를 실행하고 결과를 다시 학습', c: TEAL },
];

const FEED: { tag: [string, string]; where: string; time: string; text: string; go: string; skip: string; voice?: boolean }[] = [
  { tag: ['이슈 감지', '#c97a12'], where: '3층 공조기', time: '오전 07:50', text: '소비 전력이 지난주보다 18% 높아요. 필터 교체 후 6개월이 지났어요. 목요일 오전에 점검을 잡을까요?', go: '점검 예약', skip: '나중에', voice: true },
  { tag: ['자동화 제안', BLUE], where: '1층 로비 조명', time: '오전 09:10', text: '4주 연속 금요일 22시 이후에도 조명이 켜져 있었어요. 22시 이후 재실이 없으면 자동으로 끌까요?', go: '규칙 만들기', skip: '이번 주만' },
  { tag: ['선제 대응', TEAL], where: '2층 대회의실', time: '오후 12:40', text: '오후 외기 33℃ 예보에 14시 회의 예약이 있어요. 13시 30분부터 냉방을 미리 켤까요?', go: '매번 자동으로', skip: '이번만' },
];

function LoopSlide() {
  return (
    <div className="lg:[word-spacing:-0.04em] lg:leading-[1.2]">
      <div className="grid gap-x-6 gap-y-8 lg:grid-cols-[430px_688px]">
        <section className="rounded-2xl border border-[#d5e3e5] bg-[#f4f8f9] px-5 py-5 sm:px-6 lg:h-[418px]">
          <h4 className="flex items-center gap-2 pb-3.5 text-[14px] font-bold" style={{ color: INK }}>
            <Orb s={20} />
            살아 숨쉬는 루프
          </h4>
          <ol>
            {LOOP.map((s, i) => (
              <li key={s.t} className="flex gap-3.5">
                <span className="flex flex-col items-center">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white" style={{ background: s.c }}>{i + 1}</span>
                  {i < LOOP.length - 1 ? <span aria-hidden="true" className="h-[38px] w-0.5 bg-[#d5e3e5]" /> : null}
                </span>
                <span className="min-w-0 flex-1 pt-[3px]">
                  <span className="flex items-center gap-1.5 text-[15px] font-bold" style={{ color: INK }}>{s.t}{s.extra}</span>
                  <span className="mt-[3px] block text-[12.5px] break-keep" style={{ color: GRAY }}>{s.d}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="pt-4 text-[12px] font-bold" style={{ color: TEAL }}>↻&nbsp; 실행 결과가 다음 판단의 기준이 됩니다</p>
        </section>
        <section className="flex flex-col gap-4 lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="min-w-[200px] flex-1 text-[14px] font-bold break-keep" style={{ color: INK }}>관리자 웹과 앱에 먼저 도착한 제안</h4>
            <DevTag />
            <span className="text-[10px] font-medium" style={{ color: MUTED }}>제안 예시 (개념 화면)</span>
          </div>
          {FEED.map((f) => (
            <article key={f.where} className="flex gap-3.5 overflow-hidden rounded-[14px] border border-[#d5e3e5] bg-white pr-4 shadow-[0_3px_10px_rgba(13,26,31,0.06)] sm:pr-[18px]">
              <span aria-hidden="true" className="w-[5px] shrink-0" style={{ background: f.tag[1] }} />
              <span className="pt-4"><Orb s={26} /></span>
              <div className="min-w-0 flex-1 py-3.5">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Tag c={f.tag[1]} size={10}>{f.tag[0]}</Tag>
                  <span className="text-[13px] font-bold" style={{ color: INK }}>{f.where}</span>
                  <span className="flex-1 text-[11px] font-medium whitespace-nowrap" style={{ color: MUTED }}>{f.time}</span>
                  {f.voice ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold" style={{ color: TEAL }}>
                      <Icon n="speaker" s={12} />
                      음성으로도 안내
                    </span>
                  ) : null}
                </p>
                <p className="mt-[7px] text-[13px] leading-[1.5] font-medium break-keep" style={{ color: INK }}>{f.text}</p>
                <p className="mt-[7px] flex gap-1.5 text-[11px] font-bold">
                  <span className="rounded-[13px] px-3 py-[5px] text-white" style={{ background: TEAL }}>{f.go}</span>
                  <span className="rounded-[13px] border border-[#d5e3e5] bg-white px-3 py-[5px]" style={{ color: BODY }}>{f.skip}</span>
                </p>
              </div>
            </article>
          ))}
        </section>
      </div>
      <Banner>
        예지보전(18)과 같은 <Siot tone="white" h={13.12} />(시옷) 데이터 위에서, 담당자의 경험을 자동화 규칙으로 축적합니다
      </Banner>
    </div>
  );
}

/** ai-copilot-building 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '536:24442': DashSlide,
  '202:102': VoiceSlide,
  '538:24467': CommandSlide,
  '202:103': LoopSlide,
  '539:24467': ProposalSlide,
};
