import Image from 'next/image';
import { Fragment, type ComponentType, type ReactNode } from 'react';
import { BODY, INK, MUTED, TEAL, Txt, Wide, slideAssets } from './kit';

/**
 * 출입관제 제안서 장표(Figma PART 04-04) 6장을 그림 대신 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 기기 사진(A08 · S535 · A05)은 img/solutions/slides/access-control/ui/ — 사진 속 제조사 로고는 지웠다.
 * 시옷 워드마크는 둘레 글 색마다 장표의 색 판(siot-<tone>.svg)을 쓴다.
 */

const { src, Pic } = slideAssets('access-control/ui');
const CYAN = '#008c99';

type Tone = 'teal' | 'cyan' | 'gray' | 'ink' | 'white' | 'body';

/** 시옷 워드마크 — 글자 크기를 따라(높이 0.82em) 줄 안에 선다. 뒤에 '(시옷)'을 글로 붙인다 */
function Siot({ tone }: { tone: Tone }) {
  return <Image src={src(`siot-${tone}`)} alt="SIOT" width={52} height={13} className="inline-block h-[0.82em] w-auto align-[-0.05em]" />;
}

/** 8px 화살촉 — 오른쪽(기본) 또는 아래 */
function Head({ c = CYAN, down, className = '' }: { c?: string; down?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 8 8" className={`size-2 shrink-0 ${className}`} aria-hidden="true">
      <path d={down ? 'M0 0H8L4 8L0 0Z' : 'M0 0L8 4L0 8V0Z'} fill={c} />
    </svg>
  );
}

function Banner({ children, className = 'mt-5' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`flex min-h-16 items-center rounded-lg px-7 py-4 text-base font-bold break-keep text-white ${className}`} style={{ background: TEAL }}>
      <span>{children}</span>
    </p>
  );
}

/* ══ 02 시옷 연동 구성도 ═══════════════════════════ */

const DEVICES = [
  { photo: 'dev-a08-cut.webp', w: 160, name: '출입 제어기 A08', plan: '구성안 ①', auth: '카드 · PIN · 폰', place: '사무실 · 회의실 · 실별 문' },
  { photo: 'dev-s535.webp', w: 200, name: '안면인식 로비폰 S535', plan: '구성안 ②', auth: '얼굴 · 카드 · 폰 · 방문객 호출', place: '로비 · 공동현관 · 외부 출입구' },
  { photo: 'dev-a05-cut.webp', w: 194, name: '출입 제어기 A05', plan: '구성안 ③', auth: '얼굴 · 카드 · 폰', place: '사무실 · 실별 · 내부 보안구역' },
];

const OUTS = [
  { title: '관리자 웹 · 모바일 앱', desc: '권한 · 출입 기록 · 원격 개방', c: '#4f5bd5' },
  { title: '자동화 연동', desc: '출입 → 조명·공조 · 경비 모드 · 사이렌', c: '#c97a12' },
  { title: '기록 · 알림 · 지원', desc: 'CCTV 15초 녹화 · 관리자 알림 · 36524 A/S', c: '#d9534f' },
];

/** 단계 사이 화살표 — 휴대폰에서는 아래로, 데스크톱에서는 옆으로 */
function Flow({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex flex-col items-center lg:flex-row ${className}`}>
      <span className="h-5 w-[1.5px] lg:h-[1.5px] lg:w-auto lg:flex-1" style={{ background: CYAN }} />
      <Head className="rotate-90 lg:rotate-0" />
    </span>
  );
}

function LinkSlide() {
  return (
    <div>
      <p className="text-base leading-[19px] break-keep text-[#5a666b]">
        어느 단말을 골라도 같은 <Siot tone="gray" />(시옷) 연동 구조
      </p>
      <div className="mt-[21px] flex flex-col gap-3 lg:grid lg:grid-cols-[300px_81px_200px_50px_160px_40px_311px] lg:items-start lg:gap-0">
        <div>
          <p className="flex h-[34px] items-center justify-center text-sm font-bold text-white" style={{ background: TEAL }}>① 출입 단말: 3안 중 택 1</p>
          <ul className="space-y-2">
            {DEVICES.map((d) => (
              <li key={d.name} className="flex min-h-[106px] bg-[#f5f8f9]">
                <span className="flex w-1/3 shrink-0 items-center justify-center py-2 lg:pr-0.5">
                  <Image src={src(d.photo)} alt="" width={d.w} height={420} unoptimized className="h-[90px] w-auto" />
                </span>
                <div className="min-w-0 pt-3 pr-2 pb-2 leading-[1.2] break-keep">
                  <h4 className="text-sm leading-[1.2] font-bold" style={{ color: INK }}>{d.name}</h4>
                  <p className="mt-1 text-[11.5px] font-bold" style={{ color: TEAL }}>{d.plan}</p>
                  <p className="mt-[5px] text-[11.5px]" style={{ color: BODY }}>{d.auth}</p>
                  <p className="mt-[18px] text-[11px]" style={{ color: MUTED }}>{d.place}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Flow className="lg:mt-[209px]" />
        <div className="rounded-xl border-[1.5px] bg-white px-[14.5px] pt-[14.5px] pb-4 leading-[1.2] lg:mt-[148px] lg:h-[130px]" style={{ borderColor: TEAL }}>
          <h4 className="text-sm leading-[1.2] font-bold whitespace-nowrap" style={{ color: TEAL }}>
            ② <Siot tone="teal" />(시옷) 게이트웨이
          </h4>
          <p className="mt-[9px] text-[11.5px]" style={{ color: BODY }}>단말 · 문 · 조명·공조 연결</p>
          <p className="mt-1.5 text-[11.5px]" style={{ color: BODY }}>이벤트 수집 → 클라우드</p>
        </div>
        <Flow className="lg:mt-[209px]" />
        <div className="relative mx-auto aspect-square w-[160px] max-w-full lg:mt-[133px]">
          <span className="absolute inset-0 rounded-full bg-[#cdebee]" />
          <span className="absolute inset-[15%] rounded-full bg-[#008c99]/18" />
          <div className="absolute inset-0 flex flex-col items-center justify-center leading-[1.2]">
            <h4 className="text-sm leading-[1.2] font-bold whitespace-nowrap" style={{ color: CYAN }}>
              ③ <Siot tone="cyan" />(시옷) 클라우드
            </h4>
            <p className="mt-[5px] text-[10px] whitespace-nowrap text-[#5a666b]">권한 · 로그 · 자동화 규칙</p>
          </div>
        </div>
        <div aria-hidden="true" className="relative hidden lg:mt-[30px] lg:block lg:h-[366px]">
          <span className="absolute top-[182.25px] left-0 h-[1.5px] w-1/2" style={{ background: CYAN }} />
          <span className="absolute top-12 left-[calc(50%-0.75px)] h-[270px] w-[1.5px]" style={{ background: CYAN }} />
          {OUTS.map((o, i) => (
            <span key={o.title} className="absolute left-1/2 flex w-1/2 items-center" style={{ top: 44 + i * 135 }}>
              <span className="h-[1.5px] flex-1" style={{ background: o.c }} />
              <Head c={o.c} />
            </span>
          ))}
        </div>
        <Flow className="lg:hidden" />
        <ul className="space-y-3 lg:mt-[30px] lg:space-y-[39px]">
          {OUTS.map((o) => (
            <li key={o.title} className="rounded-xl border-[1.5px] bg-white px-[20.5px] pt-[12.5px] pb-4 leading-[1.2] lg:h-24" style={{ borderColor: o.c }}>
              <h4 className="text-sm leading-[1.2] font-bold" style={{ color: o.c }}>{o.title}</h4>
              <p className="mt-[19px] text-[11.5px] break-keep" style={{ color: BODY }}>{o.desc}</p>
            </li>
          ))}
        </ul>
      </div>
      <Banner className="mt-8 lg:mt-9">단말은 바꿔도 운영 화면 · 권한 · 기록 · 자동화는 그대로</Banner>
    </div>
  );
}

/* ══ 03–05 구성안 ① A08 · ② S535 · ③ A05 ═══════════ */

type Option = {
  photo: string;
  w: number;
  name: string;
  rec: string;
  fits: string[];
  /** [상자 제목(null이면 시옷), 설명, 오른쪽 꼬리표] */
  steps: [string | null, string, string][];
  values: [string, string][];
  banner: [string, string];
};

const AUTO = '조명·공조 ON · 경비 모드 · 15초 녹화 · 알림';
const DOOR: [string, string, string] = ['문 열림', '전기정 · 퇴실 버튼 · 문 센서', '개방'];

const OPTIONS: Record<'a08' | 's535' | 'a05', Option> = {
  a08: {
    photo: 'dev-a08-cut.webp', w: 160, name: '출입 제어기 A08', rec: '추천 · 사무실 · 회의실 · 실별 문',
    fits: ['사원증·카드 체계를 그대로 둘 때', '얼굴 등록 동의가 부담될 때', '실별 문이 많아 단가가 중요할 때'],
    steps: [['A08 단말', '카드 · PIN · QR · 모바일 키', '인증'], DOOR, [null, '권한 · 출입 기록 · 자동화 규칙', '관리'], ['자동으로 이어지는 일', AUTO, '자동화']],
    values: [
      ['오늘 쓰던 카드로 내일부터', '사원증 교체 없이 도입, 사용자 교육도 불필요'],
      ['동의서 · 얼굴 등록 없음', '생체정보 관리 부담이 아예 생기지 않음'],
      ['출입이 곧 자동화 신호', '첫 출근에 불·공조 ON, 마지막 퇴실에 경비 모드'],
    ],
    banner: ['기존 카드 +', ': 가장 빠르게 시작하는 출입관제'],
  },
  s535: {
    photo: 'dev-s535.webp', w: 200, name: '안면인식 로비폰 S535', rec: '추천 · 로비 · 공동현관 · 외부 출입구',
    fits: ['로비 상주 인력을 줄이고 싶을 때', '방문객이 많은 건물 입구', '비바람 맞는 외부 출입구'],
    steps: [
      ['S535 로비폰', '얼굴 · 카드 · QR · 폰 + 방문객 호출', '인증 · 호출'],
      ['영상 응대 → 문 열림', '관리실 · 담당자 스마트폰에서 개방', '응대'],
      [null, '권한 · 출입 기록 · 방문객 QR', '관리'],
      ['자동으로 이어지는 일', '층별 엘리베이터 · 조명·공조 · 15초 녹화 · 알림', '자동화'],
    ],
    values: [
      ['로비 상주 인력 없이 운영', '방문객 호출을 스마트폰으로 받고 그 자리에서 개방'],
      ['장비 한 대로 두 가지 일', '출입 인증 + 영상 인터폰: 설치·배선 절반'],
      ['방문객도 기록으로 남음', '누가 언제 왔는지 호출 이력과 출입 로그로'],
    ],
    banner: ['로비 한 대 +', ': 안내 데스크 없는 건물 입구'],
  },
  a05: {
    photo: 'dev-a05-cut.webp', w: 194, name: '출입 제어기 A05', rec: '추천 · 사무실 · 실별 · 보안구역',
    fits: ['손이 바쁜 실내 동선 (짐 · 카트)', '카드 분실 · 대여가 잦을 때', '보안구역을 얼굴로 통제할 때'],
    steps: [['A05 단말', '얼굴(핸즈프리) · 카드 · QR · 폰', '인증'], DOOR, [null, '권한 · 출입 기록 · 얼굴 등록·동의', '관리'], ['자동으로 이어지는 일', AUTO, '자동화']],
    values: [
      ['손 안 대고 통과', '짐을 들고도, 카드를 안 꺼내도 걸어가면 열림'],
      ['카드 분실 · 대여 걱정 끝', '얼굴은 빌려줄 수 없어 보안구역에 적합'],
      ['얼굴 미등록자도 같은 문', 'QR · 카드 폴백으로 동의 거부자 불이익 없음'],
    ],
    banner: ['얼굴 +', ': 손 대지 않는 실내 출입'],
  },
};

/** 구성도 상자 사이 아래 화살표(40px) */
function Down() {
  return (
    <span aria-hidden="true" className="mx-auto flex h-10 flex-col items-center">
      <span className="w-[1.5px] flex-1" style={{ background: CYAN }} />
      <Head down className="-mt-0.5" />
    </span>
  );
}

function OptionSlide({ o }: { o: Option }) {
  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-[300px_500px_342px] lg:gap-0">
        <div className="rounded-2xl border border-[#d5e3e5] bg-[#f4f8f9] px-[19px] pt-[15px] pb-2.5 lg:h-[412px]">
          <Image src={src(o.photo)} alt="" width={o.w} height={420} unoptimized className="mx-auto h-[200px] w-auto" />
          <h4 className="mt-3.5 text-center text-[15px] leading-[1.2] font-bold" style={{ color: INK }}>{o.name}</h4>
          <p className="mt-[34px] flex min-h-7 items-center justify-center rounded-[14px] bg-[#eaf4f3] px-3 text-center text-xs font-bold break-keep" style={{ color: TEAL }}>
            {o.rec}
          </p>
          <p className="mt-4 text-[11.5px] leading-[1.2] font-bold" style={{ color: TEAL }}>이런 현장에</p>
          <ul className="mt-2 space-y-1.5 text-[11.5px] leading-[1.2]">
            {o.fits.map((f) => (
              <li key={f} className="flex gap-1" style={{ color: BODY }}>
                <span aria-hidden="true" className="font-bold text-[#0e96a6]">✓</span>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:pl-5">
          <p className="text-[13.4px] leading-[1.2] font-bold" style={{ color: TEAL }}>구성도</p>
          <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)_auto] gap-x-[18px] lg:grid-cols-[300px_auto]">
            {o.steps.map(([t, d, tag], i) => (
              <Fragment key={tag}>
                {i > 0 ? (
                  <>
                    <Down />
                    <span />
                  </>
                ) : null}
                <div
                  className={`min-h-[60px] rounded-[10px] border px-[15px] py-[9px] leading-[1.2] ${i === 0 ? 'border-transparent' : 'border-[#d5e3e5] bg-white'}`}
                  style={i === 0 ? { background: TEAL } : undefined}
                >
                  <h4 className="text-sm leading-[1.2] font-bold" style={{ color: i === 0 ? '#fff' : INK }}>
                    {t ?? (
                      <>
                        <Siot tone="ink" />
                        (시옷)
                      </>
                    )}
                  </h4>
                  <p className="mt-[5px] text-[11.5px] break-keep" style={{ color: i === 0 ? 'rgb(255 255 255 / 0.9)' : BODY }}>{d}</p>
                </div>
                <span className="pt-3 text-[12.5px] leading-[1.2] font-bold whitespace-nowrap" style={{ color: CYAN }}>{tag}</span>
              </Fragment>
            ))}
          </div>
        </div>
        <div className="rounded-xl border-[1.5px] border-[#0e96a6] bg-[#e4f5f7] px-[22.5px] pt-[18.5px] pb-6 lg:h-[412px]">
          <h4 className="text-lg leading-[1.2] font-bold" style={{ color: INK }}>얻는 가치</h4>
          <ul className="mt-7 space-y-6 leading-[1.2] lg:space-y-[67px]">
            {o.values.map(([t, d]) => (
              <li key={t}>
                <p className="text-[15px] font-bold" style={{ color: TEAL }}>{t}</p>
                <p className="mt-2.5 text-[12.5px] break-keep" style={{ color: BODY }}>{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Banner>
        {o.banner[0]} <Siot tone="white" />
        (시옷){o.banner[1]}
      </Banner>
    </div>
  );
}

/* ══ 06 3안 비교 ══════════════════════════════════ */

const ROWS: [ReactNode, string, string, string][] = [
  ['한 줄 가치', '기존 카드로 바로 도입', '로비 한 대로 인증 + 방문객 응대', '손 안 대고 열리는 실내 문'],
  ['출입하는 사람', '카드 · PIN · 폰', '얼굴 · 카드 · QR · 폰 · 호출', '얼굴 · 카드 · QR · 폰'],
  ['맞는 자리', '사무실 · 회의실 · 실별 문', '로비 · 공동현관 · 외부 출입구', '사무실 · 실별 · 보안구역'],
  ['얼굴 정보 동의', '불필요', '필요 · 미등록자는 QR·카드', '필요 · 미등록자는 QR·카드'],
  ['단말 비용 (상대)', '● 낮음', '● ● ● 높음 · 로비폰 겸용', '● ● 중간'],
  [<><Siot tone="ink" />(시옷) 연동</>, '● 공통', '● 공통', '● 공통'],
];

const GUIDE = ['카드 체계 유지, 빠른 도입 → A08', '방문객 많은 입구 → S535', '손이 바쁜 실내 · 보안구역 → A05'];

function CompareSlide() {
  return (
    <div className="grid items-start gap-x-7 gap-y-6 lg:grid-cols-[770px_344px]">
      <div className="min-w-0">
        <Wide minWidth={640}>
          <table className="w-full table-fixed border-collapse text-center leading-[1.2]">
            <colgroup>
              <col className="w-[22.08%]" />
              <col />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="h-10 text-[13px] text-white" style={{ background: TEAL }}>
                <th scope="col" className="pl-4 text-left">비교 항목</th>
                <th scope="col">① A08</th>
                <th scope="col">② S535</th>
                <th scope="col">③ A05</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, ...vals], i) => (
                <tr key={i} className={`h-11 last:border-b last:border-[#e2e9eb] ${i % 2 ? 'bg-[#f5f8f9]' : 'bg-white'}`}>
                  <th scope="row" className="pl-4 text-left text-[13px] whitespace-nowrap" style={{ color: INK }}>{label}</th>
                  {vals.map((v, j) => (
                    <td key={j} className={`px-2 py-2 text-[12.5px] break-keep ${i === 0 ? 'font-bold' : ''}`} style={{ color: i === 0 ? INK : BODY }}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Wide>
        <p className="mt-3 text-[11.5px] leading-[1.2] break-keep" style={{ color: BODY }}>
          <Siot tone="body" />
          (시옷) 연동(공통): 출입 이벤트 → 조명·공조 ON · 경비 모드 · CCTV 15초 녹화 · 관리자 알림
        </p>
      </div>
      <div className="rounded-xl border-[1.5px] border-[#0e96a6] bg-[#e4f5f7] px-[22.5px] pt-[18.5px] pb-6 lg:min-h-[316px]">
        <h4 className="text-lg leading-[1.2] font-bold" style={{ color: INK }}>선택 가이드</h4>
        <ul className="mt-[26px] space-y-[35px] text-sm leading-[1.2] font-bold break-keep" style={{ color: TEAL }}>
          {GUIDE.map((g) => <li key={g}>{g}</li>)}
          <li>
            혼합 구성 권장
            <p className="mt-2 text-[12.5px] font-normal" style={{ color: BODY }}>
              로비 S535 + 실별 A08/A05: <Siot tone="body" />
              (시옷) 한 화면
            </p>
          </li>
        </ul>
      </div>
    </div>
  );
}

/* ══ 07 방문객 ════════════════════════════════════ */

const SVG = 'block h-auto w-full';

function FormArt() {
  return (
    <svg viewBox="0 0 230 196" className={SVG} role="img" aria-label="사전 등록 화면 예시: 방문자 · 일시 · 방문 층을 넣고 등록">
      <rect x={20.5} y={28.5} width={189} height={139} rx={5.5} fill="#fff" stroke="#e2e9eb" />
      <rect x={20} y={28} width={190} height={18} fill={TEAL} />
      {['방문자', '일시', '방문 층'].map((t, i) => (
        <g key={t}>
          <Txt x={32} y={58 + i * 28} s={10} c={BODY}>{t}</Txt>
          <rect x={90.5} y={56.5 + i * 28} width={99} height={17} rx={2.5} fill="#f5f8f9" stroke="#e2e9eb" />
        </g>
      ))}
      <rect x={138} y={140} width={52} height={20} rx={4} fill={TEAL} />
      <Txt x={164} cy={150} s={10} c="#fff" a="middle">등록</Txt>
    </svg>
  );
}

/** QR 칸 — 7×7, 1이 칠한 칸 */
const QR = ['1110111', '1010101', '1110111', '0001000', '1101011', '0110110', '1011101'];

function PhoneArt() {
  return (
    <svg viewBox="0 0 230 196" className={SVG} role="img" aria-label="알림톡으로 받는 방문 QR 예시: 10:00 - 12:00 · 7F">
      <rect x={73.79} y={12} width={82.428} height={172} rx={12.639} fill="#fff" />
      <g transform="translate(73.79 19.74)">
        <rect x={6.87} y={13.74} width={68.69} height={13.738} rx={2.576} fill={TEAL} />
        <Txt x={12.02} y={14.6} s={8.157} c="#fff">방문 QR</Txt>
        <g fill="#1f2a30" shapeRendering="crispEdges">
          {QR.flatMap((row, r) => [...row].map((on, k) => (on === '1' ? <rect key={`${r}-${k}`} x={17.17 + k * 6.869} y={39.5 + r * 6.869} width={6.87} height={6.87} /> : null)))}
        </g>
        <Txt x={10.3} y={96.17} s={7.728} c={BODY}>10:00 - 12:00 · 7F</Txt>
      </g>
      <Pic n="iphone-frame" x={73.106} y={12} w={83.8} h={172} />
    </svg>
  );
}

function LobbyArt() {
  return (
    <svg viewBox="0 0 230 196" className={SVG} role="img" aria-label="로비에 두는 안면인식 로비폰 S535 사진">
      <Pic n="dev-s535.webp" x={75} y={14} w={80} h={168} />
    </svg>
  );
}

const LOG = ['10:02  김OO  로비 입장', '10:03  김OO  7F 이동', '11:48  김OO  퇴실'];

function LogArt() {
  return (
    <svg viewBox="0 0 230 196" className={SVG} role="img" aria-label="출입 기록 예시: 10:02 김OO 로비 입장, 10:03 김OO 7F 이동, 11:48 김OO 퇴실, 12:00 QR 자동 만료">
      <rect x={16.5} y={20.5} width={197} height={155} rx={5.5} fill="#fff" stroke="#e2e9eb" />
      {LOG.map((t, i) => (
        <g key={t}>
          <Txt x={28} y={32 + i * 34} s={10.5} c={BODY} w={400}>{t}</Txt>
          <rect x={28} y={56 + i * 34} width={174} height={1} fill="#e2e9eb" />
        </g>
      ))}
      <Txt x={28} y={134} s={10.5} c={TEAL}>12:00{'  '}QR 자동 만료</Txt>
    </svg>
  );
}

const VISIT = [
  { title: '사전 등록', lines: ['담당자가 방문 일시·층·인원', '등록. 그룹웨어·ERP 연동.'], Art: FormArt },
  { title: '알림톡 QR 발송', lines: ['방문 시간에만 열리는 QR', '알림톡 발송'], Art: PhoneArt },
  { title: '로비 인증 · 층 제한', lines: ['로비에서 QR 인증 시', '지정 층만 엘리베이터 운행'], Art: LobbyArt },
  { title: '자동 만료 · 기록', lines: ['방문 종료 시 QR 자동 만료,', '출입 이력 저장'], Art: LogArt },
];

function VisitorSlide() {
  return (
    <div>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[262fr_31fr_262fr_31fr_262fr_31fr_262fr] lg:gap-0">
        {VISIT.map(({ title, lines, Art }, i) => (
          <Fragment key={title}>
            {i > 0 ? (
              <li aria-hidden="true" className="hidden text-center text-xl leading-[1.2] text-[#9aaab2] lg:mt-[184px] lg:block">→</li>
            ) : null}
            <li className="rounded-2xl border border-[#e2e9eb] bg-white p-[15px] pb-6 lg:min-h-[396px]">
              <Art />
              <div className="mt-5 flex items-start gap-2.5 px-1.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white" style={{ background: TEAL }}>{i + 1}</span>
                <h4 className="text-lg leading-[1.2] font-bold break-keep" style={{ color: INK }}>{title}</h4>
              </div>
              <p className="mt-[18px] px-1.5 text-[13px] leading-[1.55]" style={{ color: BODY }}>
                {lines[0]}
                <br />
                {lines[1]}
              </p>
            </li>
          </Fragment>
        ))}
      </ol>
      <p className="mt-6 flex min-h-14 items-center rounded-md px-[23px] py-3 text-[17px] font-bold break-keep text-white" style={{ background: TEAL }}>
        무인 방문객 응대와 자동 출입 기록, 카드 발급·회수 업무 제로
      </p>
    </div>
  );
}

function A08Slide() {
  return <OptionSlide o={OPTIONS.a08} />;
}
function S535Slide() {
  return <OptionSlide o={OPTIONS.s535} />;
}
function A05Slide() {
  return <OptionSlide o={OPTIONS.a05} />;
}

/** access-control 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  '410:11620': LinkSlide,
  '415:11620': A08Slide,
  '415:11676': S535Slide,
  '415:11732': A05Slide,
  '415:11788': CompareSlide,
  '202:55': VisitorSlide,
};
