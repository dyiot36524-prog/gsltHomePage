import Image from "next/image";
import type { ComponentType, ReactNode } from "react";
import { BODY, INK, MUTED, TEAL, Txt, Wide, slideAssets } from "./kit";

/**
 * 키즈카페 제안서 장표(Figma P04-16-02~09) 8장을 그림 대신 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 카드·목록·간트는 HTML, 시스템 구성도·앱 화면은 SVG(viewBox = 장표 좌표).
 * 그림 조각은 img/solutions/slides/kids-cafe/ui/ — 단말 사진의 제조사 로고(Akuvox·LifeSmart)는 지웠고,
 * 구성도 속 앱·태블릿·관리자 웹 화면은 다른 회사 이름이 든 원본 대신 기존 캡쳐에서 잘라 썼다.
 */

const { src, Pic } = slideAssets("kids-cafe/ui");

const CYAN = "#008c99";
const CARD = "#f5f8f9";
const BLUE = "#4f5bd5";
const ORANGE = "#c97a12";
const RED = "#d9534f";

/** 장표 밑 청록 띠 */
function Banner({
  children,
  className = "mt-[22px]",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`${className} flex min-h-16 items-center rounded-lg px-7 py-4 text-base font-bold break-keep text-white`}
      style={{ background: TEAL }}
    >
      {children}
    </p>
  );
}

/** 장표의 '·  항목' 목록 */
function Dots({
  items,
  className = "",
}: {
  items: string[];
  className?: string;
}) {
  return (
    <ul className={className}>
      {items.map((t) => (
        <li key={t} className="flex gap-[0.5em] break-keep">
          <span aria-hidden="true">·</span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/* ══ 02 운영 과제 ══════════════════════════════ */

const CHALLENGES = [
  {
    title: "입장 대기 · 수기 확인",
    desc: "카운터에서 예약·이용권을 사람이 일일이 확인하고, 주말엔 입구에 줄이 길어집니다.",
    fix: "예약·이용권 QR을 A08에 대면 즉시 입장",
    chip: "A08",
  },
  {
    title: "아이 단독 이탈",
    desc: "보호자 없이 아이 혼자 출입문을 나가는 사고 위험이 가장 큰 걱정입니다.",
    fix: "등록 보호자 얼굴·QR 인증 시에만 퇴장문 개방",
    chip: "A05",
  },
  {
    title: "이용시간 · 초과요금",
    desc: "입·퇴장 시각을 수기로 적다 보니 초과요금 누락과 분쟁이 생깁니다.",
    fix: "입·퇴장 로그 자동 기록, 초과시간은 앱 결제",
    chip: "로컬 서버",
  },
  {
    title: "방문객 · 문의 응대",
    desc: "비회원·배송·협력업체 방문 때마다 응대할 직원이 필요합니다.",
    fix: "S535 영상 호출 → 관리자 앱에서 원격 개방",
    chip: "S535",
  },
  {
    title: "인건비 · 전기료",
    desc: "상주 인력과 빈 공간 냉난방·조명이 고정비로 계속 나갑니다.",
    fix: "입장 인원 기반 조명·냉난방 자동 제어",
    chip: "시옷",
  },
];

export function ChallengeSlide() {
  return (
    <div>
      <ol className="grid gap-[14px] sm:grid-cols-2 lg:grid-cols-5">
        {CHALLENGES.map((c, i) => (
          <li
            key={c.chip}
            className="flex flex-col gap-3 rounded-xl p-5 lg:min-h-[400px]"
            style={{ background: CARD }}
          >
            <span
              className="text-[28px] leading-[34px] font-bold tabular-nums"
              style={{ color: CYAN }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <h4
              className="text-[17px] leading-[20px] font-bold break-keep"
              style={{ color: INK }}
            >
              {c.title}
            </h4>
            <p
              className="text-[13px] leading-[1.55] break-keep lg:break-normal"
              style={{ color: BODY }}
            >
              {c.desc}
            </p>
            <span aria-hidden="true" className="flex-1" />
            <span aria-hidden="true" className="h-px bg-[#dde5e8]" />
            <p
              className="text-xs leading-[14px] font-bold"
              style={{ color: MUTED }}
            >
              해결
            </p>
            <p
              className="text-[14.5px] leading-[1.5] font-bold break-keep lg:break-normal"
              style={{ color: TEAL }}
            >
              {c.fix}
            </p>
            <span
              className="self-start rounded-full border bg-white px-2.5 py-1 text-[11.5px] leading-[14px] font-bold"
              style={{ color: TEAL, borderColor: TEAL }}
            >
              {c.chip}
            </span>
          </li>
        ))}
      </ol>
      <Banner>
        출입 데이터 하나로 입장 · 안전 · 정산 · 자동화를 한 번에 해결합니다
      </Banner>
    </div>
  );
}

/* ══ 03 시스템 구성도 ═══════════════════════════ */

type Dev = {
  n: string;
  label: string;
  sub?: string;
  box: [number, number, number, number];
};
/** 단말 묶음 — x·w는 구성도 좌표, box는 84×80 칸 안의 사진 자리 */
const GROUPS: { title: string; x: number; w: number; items: Dev[] }[] = [
  {
    title: "출입통제",
    x: 1,
    w: 268,
    items: [
      {
        n: "s535.webp",
        label: "S535 로비폰",
        sub: "외부 출입구",
        box: [25, 4, 34, 72],
      },
      {
        n: "a08.webp",
        label: "A08 입장 게이트",
        sub: "QR · PIN",
        box: [28, 4, 27, 72],
      },
      {
        n: "a05.webp",
        label: "A05 퇴장 게이트",
        sub: "보호자 얼굴",
        box: [25, 4, 33, 72],
      },
    ],
  },
  {
    title: "출입문",
    x: 293,
    w: 178,
    items: [
      {
        n: "door-sensor.webp",
        label: "도어 센서",
        sub: "문 열림 감지",
        box: [6, 10, 72, 60],
      },
    ],
  },
  {
    title: "조명",
    x: 527,
    w: 178,
    items: [
      { n: "switch.webp", label: "스위치", box: [21, 4, 43, 72] },
      { n: "auto-switch.webp", label: "자동화 스위치", box: [6, 4, 72, 72] },
    ],
  },
  {
    title: "냉난방 · 환기",
    x: 729,
    w: 178,
    items: [
      { n: "ehp.webp", label: "EHP 제어기", box: [6, 12, 72, 57] },
      {
        n: "air.webp",
        label: "공기질 측정기",
        sub: "CO₂ 연동",
        box: [6, 4, 72, 72],
      },
    ],
  },
  {
    title: "안전 · 보안",
    x: 931,
    w: 268,
    items: [
      { n: "fire.webp", label: "화재 감지기", box: [6, 6, 72, 69] },
      {
        n: "cctv.webp",
        label: "CCTV",
        sub: "이벤트 녹화",
        box: [19, 4, 47, 72],
      },
      { n: "siren.webp", label: "사이렌", box: [6, 6, 72, 69] },
    ],
  },
];

const SYSTEM_LABEL =
  "키즈카페 시스템 구성도: 결제·알림 연동을 둔 시옷 공간운영 플랫폼이 클라우드(VPN·MQTT)로 매장 로컬 서버(출입 판정·회원 DB·단말 연동)와 시옷 IoT 게이트웨이(조명·냉난방·센서 연동)에 이어지고, 보호자 앱·현장 태블릿·입장 현황판·관리자 웹에서 관리. 로컬 서버는 유선(LAN·PoE)으로 출입통제(S535 로비폰, A08 입장 게이트, A05 퇴장 게이트)와 출입문(도어 센서)을, 게이트웨이는 시옷 무선통신·Zigbee/RS-485로 조명(스위치, 자동화 스위치), 냉난방·환기(EHP 제어기, 공기질 측정기), 안전·보안(화재 감지기, CCTV, 사이렌)을 연결";

const LINES: [number, number, number, number][] = [
  [606, 34, 1, 46],
  [163, 80, 927, 1],
  [163, 80, 1, 49],
  [323, 80, 1, 35],
  [606, 80, 1, 17],
  [870, 80, 1, 37],
  [1090, 80, 1, 41],
  [692, -8, 74, 1],
  [606, 152, 1, 8],
  [500, 160, 220, 1],
  [500, 160, 1, 12],
  [720, 160, 1, 12],
  [500, 300, 1, 70],
  [720, 327, 1, 43],
  [135, 370, 365, 1],
  [616, 370, 449, 1],
  ...[135, 382, 616, 818, 1065].map(
    (x) => [x, 370, 1, 32] as [number, number, number, number],
  ),
];

/** 선 위에 흰 바탕으로 얹는 작은 글 */
function LineLabel({
  cx,
  cy,
  w,
  s,
  children,
}: {
  cx: number;
  cy: number;
  w: number;
  s: number;
  children: string;
}) {
  return (
    <>
      <rect x={cx - w / 2} y={cy - 6.5} width={w} height={13} fill="#fff" />
      <Txt x={cx} cy={cy} s={s} c={TEAL} a="middle">
        {children}
      </Txt>
    </>
  );
}

/** 구성도 — full이면 아래 단말 묶음까지(데스크톱: 본문 x 29~1171을 1:1로, 양 끝 묶음은 장표처럼 본문 밖으로 28px 나감), 아니면 버스 선까지(휴대폰은 단말을 HTML 목록으로) */
function SystemDiagram({ full }: { full?: boolean }) {
  return (
    <svg
      viewBox={full ? "29 -58 1142 630" : "-10 -58 1220 462"}
      className="block h-auto w-full overflow-visible"
      role="img"
      aria-label={SYSTEM_LABEL}
    >
      <g fill={TEAL}>
        {LINES.map(([x, y, w, h]) => (
          <rect key={`${x}-${y}-${w}`} x={x} y={y} width={w} height={h} />
        ))}
      </g>
      {/* 결제 · 알림 연동 */}
      <rect
        x={766.55}
        y={-51.7}
        width={157}
        height={85.4}
        fill="none"
        stroke="#b4d5da"
        strokeDasharray="4 3"
      />
      <Txt x={779.05} cy={-35.05} s={12.3} c={INK}>
        결제 · 알림 연동
      </Txt>
      {[
        "PG 결제 · 카카오 알림톡 · 보",
        "호자 회원정보를 시옷 플랫폼과",
        "연동",
      ].map((t, i) => (
        <Txt
          key={t}
          x={779.05}
          cy={-15.4 + i * 14.79}
          s={10.2}
          c={BODY}
          w={400}
        >
          {t}
        </Txt>
      ))}
      {/* SIOT 공간운영 플랫폼 */}
      <rect
        x={520.5}
        y={-53.91}
        width={171}
        height={87}
        rx={29.5}
        fill="#fff"
        stroke="#ff9500"
      />
      <Pic n="siot-platform" x={563.21} y={-38.41} w={85.586} h={21.718} />
      <Txt x={606} cy={0.1} s={16.5} c="#000" a="middle">
        SIOT 공간운영 플랫폼
      </Txt>
      {/* 클라우드 */}
      <Pic n="aws" x={580.945} y={97.23} w={50.11} h={30} />
      <g letterSpacing={0.612}>
        <Txt x={606} cy={144.34} s={10.2} c={MUTED} a="middle">
          CLOUD
        </Txt>
      </g>
      <LineLabel cx={613.5} cy={160} w={65} s={9.5}>
        VPN · MQTT
      </LineLabel>
      {/* 보호자 앱 · 현장 태블릿 · 통합관제 */}
      <Pic n="cap-phone.webp" x={135.68} y={127.74} w={61.2} h={125} />
      <Txt x={166.18} cy={264.5} s={11.5} c={INK} a="middle">
        보호자 앱
      </Txt>
      <Pic n="cap-tablet.webp" x={259.68} y={134.33} w={131.65} h={87.56} />
      <rect
        x={256.18}
        y={130.83}
        width={138.65}
        height={94.56}
        rx={6}
        fill="none"
        stroke="#000"
        strokeWidth={7}
      />
      <Txt x={325.5} cy={253.86} s={11.5} c={INK} a="middle">
        현장 태블릿
      </Txt>
      <rect x={128.5} y={292.66} width={2} height={46.06} fill="#16b4c6" />
      <Txt x={140.5} cy={297.4} s={11.5} c={INK}>
        통합관제 · 운영
      </Txt>
      <Txt x={140.5} cy={315.9} s={10.2} c={BODY} w={400}>
        보호자 앱 · 현장 태블릿 · 관리자 웹에서
      </Txt>
      <Txt x={140.5} cy={330.7} s={10.2} c={BODY} w={400}>
        입장 현황 · 출입 기록 · 원격 개방 · 매장 설비를 관리
      </Txt>
      {/* 매장 로컬 서버 · 게이트웨이 */}
      <Pic n="local-server" x={452} y={172} w={96} h={84} />
      <Txt x={500} cy={269.5} s={12.8} c={TEAL} a="middle">
        매장 로컬 서버
      </Txt>
      <Txt x={500} cy={288.5} s={9.5} c={BODY} w={400} a="middle">
        출입 판정 · 회원 DB · 단말 연동
      </Txt>
      <Pic n="gateway.webp" x={666} y={172} w={108} />
      <Txt x={720} cy={292.5} s={12.8} c={TEAL} a="middle">
        시옷 IoT 게이트웨이
      </Txt>
      <Txt x={720} cy={310.5} s={9.5} c={BODY} w={400} a="middle">
        조명 · 냉난방 · 센서 연동
      </Txt>
      {/* 입장 현황판 */}
      <rect
        x={811.5}
        y={118.5}
        width={117}
        height={73}
        rx={4.5}
        fill="#0e1519"
        stroke="#4a5459"
        strokeWidth={3}
      />
      <Txt x={823} cy={132} s={7} c="#7fd3da">
        KIDS PASS · 입장 현황
      </Txt>
      <Txt x={823} cy={148} s={15} c="#fff">
        재실 38 / 60
      </Txt>
      <Txt x={823} cy={164.5} s={7.5} c="#b8c4c9" w={400}>
        대기 3팀 · 종료 임박 5명
      </Txt>
      <rect x={823} y={172} width={100} height={4} rx={2} fill="#2a353b" />
      <rect x={823} y={172} width={63} height={4} rx={2} fill={CYAN} />
      <Txt x={870} cy={206.5} s={12.8} c={INK} a="middle">
        입장 현황판
      </Txt>
      <Txt x={870} cy={225.5} s={9.5} c={BODY} w={400} a="middle">
        재실 · 대기 · 종료 임박 표시
      </Txt>
      {/* 관리자 웹 */}
      <Pic n="cap-monitor.webp" x={1003.79} y={119.94} w={179.41} h={149.84} />
      <Txt x={1093.5} cy={302.5} s={11.5} c={INK} a="middle">
        관리자 웹 (PC)
      </Txt>
      <LineLabel cx={318.5} cy={370} w={91} s={10.2}>
        LAN · PoE (유선)
      </LineLabel>
      <LineLabel cx={900.5} cy={370} w={159} s={10.2}>
        시옷 무선통신 · Zigbee / RS-485
      </LineLabel>
      {full
        ? GROUPS.map((g) => {
            const start =
              g.x +
              (g.w - (84 * g.items.length + 8 * (g.items.length - 1))) / 2;
            return (
              <g key={g.title}>
                <rect x={g.x} y={402} width={g.w} height={33} fill={TEAL} />
                <Txt x={g.x + g.w / 2} cy={418.5} s={12.3} c="#fff" a="middle">
                  {g.title}
                </Txt>
                {g.items.map((d, i) => {
                  const x = start + i * 92;
                  const top = 447 + 80 + (d.sub ? 3 : 6);
                  return (
                    <g key={d.label}>
                      <Pic
                        n={d.n}
                        x={x + d.box[0]}
                        y={447 + d.box[1]}
                        w={d.box[2]}
                        h={d.box[3]}
                      />
                      <Txt
                        x={x + 42}
                        cy={top + 6}
                        s={10.2}
                        c={INK}
                        w={500}
                        a="middle"
                      >
                        {d.label}
                      </Txt>
                      {d.sub ? (
                        <Txt
                          x={x + 42}
                          cy={top + 20.5}
                          s={9}
                          c={BODY}
                          w={400}
                          a="middle"
                        >
                          {d.sub}
                        </Txt>
                      ) : null}
                    </g>
                  );
                })}
              </g>
            );
          })
        : null}
    </svg>
  );
}

/** 휴대폰: 단말 묶음을 읽히는 크기의 목록으로 */
function DeviceGroups() {
  return (
    <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-5">
      {GROUPS.map((g) => (
        <li
          key={g.title}
          className="min-w-0"
          style={{ flex: `${g.items.length} 1 ${g.items.length * 92}px` }}
        >
          <h4
            className="py-2 text-center text-[13px] font-bold text-white"
            style={{ background: TEAL }}
          >
            {g.title}
          </h4>
          <ul className="mt-3 flex justify-center gap-2">
            {g.items.map((d) => (
              <li
                key={d.label}
                className="flex w-[84px] min-w-0 flex-col items-center text-center"
              >
                <span className="relative block aspect-[84/80] w-full">
                  <span
                    className="absolute"
                    style={{
                      left: `${d.box[0] / 0.84}%`,
                      top: `${d.box[1] / 0.8}%`,
                      width: `${d.box[2] / 0.84}%`,
                      height: `${d.box[3] / 0.8}%`,
                    }}
                  >
                    <Image
                      src={src(d.n)}
                      alt=""
                      fill
                      unoptimized
                      className="object-contain"
                    />
                  </span>
                </span>
                <span
                  className="mt-1 text-xs font-medium break-keep"
                  style={{ color: INK }}
                >
                  {d.label}
                </span>
                {d.sub ? (
                  <span className="text-[11px]" style={{ color: BODY }}>
                    {d.sub}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export function SystemSlide() {
  return (
    <div>
      <div className="hidden lg:block">
        <SystemDiagram full />
      </div>
      <div className="lg:hidden">
        <Wide minWidth={720}>
          <SystemDiagram />
        </Wide>
        <DeviceGroups />
      </div>
    </div>
  );
}

/* ══ 04 출입 데이터 흐름 ════════════════════════ */

const TERMINALS = [
  {
    name: "출입 제어기 A08",
    role: "입장 게이트",
    how: "QR · PIN · 카드",
    n: "a08.webp",
    w: 34.2,
  },
  {
    name: "출입 제어기 A05",
    role: "퇴장 게이트",
    how: "보호자 얼굴 · QR",
    n: "a05.webp",
    w: 41.3,
  },
  {
    name: "안면인식 로비폰 S535",
    role: "외부 출입구",
    how: "얼굴 · QR · 방문객 호출",
    n: "s535.webp",
    w: 43,
  },
];
const SERVER = [
  "출입 판정 엔진: 이용권 · 예약 · 보호자 확인",
  "회원 · 자녀 · 얼굴 템플릿 DB (암호화)",
  "단말 연동: A08 · A05 · S535 로컬 API",
  "입·퇴장 로그 · 이용시간 자동 계산",
  "맞춤 앱 · 관리자 웹 API 서버",
  "인터넷 장애 시에도 출입 유지",
];
const OUTPUTS = [
  {
    title: "보호자 맞춤 앱 (iOS · Android)",
    lines: [
      "회원·자녀 등록 · 이용권 결제 · 입장 QR",
      "입·퇴장 알림 · 남은 시간 · 연장 결제",
    ],
    color: BLUE,
    arrow: "arrow-blue",
  },
  {
    title: "관리자 웹",
    lines: [
      "실시간 재실 · 이용권·요금 · 출입 기록",
      "원격 개방 · 방문객 응대 · 매출 정산",
    ],
    color: ORANGE,
    arrow: "arrow-orange",
  },
  {
    title: "시옷 통합관제 · 알림",
    lines: [
      "조명·냉난방 자동화 · 장비 상태 감시",
      "이상 알림 · CCTV 이벤트 기록 · 원격 A/S",
    ],
    color: RED,
    arrow: "arrow-red",
  },
];

/** 연결선 조각 — 장표 좌표(px) 그대로, 데스크톱에서만 */
function Seg({
  x,
  y,
  w = 2,
  h = 2,
  color = CYAN,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  color?: string;
}) {
  return (
    <span
      className="absolute"
      style={{ left: x, top: y, width: w, height: h, background: color }}
    />
  );
}
function Head({
  x,
  y,
  n = "arrow-teal",
}: {
  x: number;
  y: number;
  n?: string;
}) {
  return (
    <Image
      src={src(n)}
      alt=""
      width={8}
      height={8}
      className="absolute"
      style={{ left: x, top: y }}
    />
  );
}

export function DataFlowSlide() {
  return (
    <div>
      <div className="lg:flex lg:items-start">
        <div className="lg:-ml-[14px] lg:w-[622px] lg:shrink-0">
          <div className="rounded-2xl border-[1.2px] border-dashed border-[#93a1a7] p-3 lg:flex lg:h-[398px] lg:pt-[10.8px] lg:pr-[15.8px] lg:pb-0 lg:pl-[12.8px]">
            <div className="lg:w-[250px] lg:shrink-0">
              <p
                className="flex h-[34px] items-center justify-center text-sm font-bold text-white"
                style={{ background: TEAL }}
              >
                ① 현장 출입 단말 3종
              </p>
              <ul className="space-y-2">
                {TERMINALS.map((t) => (
                  <li
                    key={t.name}
                    className="flex h-[100px] items-center gap-[3px] pr-2"
                    style={{ background: CARD }}
                  >
                    <span className="flex w-20 shrink-0 justify-center">
                      <Image
                        src={src(t.n)}
                        alt=""
                        width={Math.round(t.w * 2)}
                        height={180}
                        unoptimized
                        className="h-[90px] w-auto mix-blend-multiply"
                      />
                    </span>
                    <span className="min-w-0 lg:mt-4 lg:self-start">
                      <span
                        className="block text-sm leading-[17px] font-bold break-keep"
                        style={{ color: INK }}
                      >
                        {t.name}
                      </span>
                      <span
                        className="mt-[7px] block text-[11.5px] leading-[14px] font-bold"
                        style={{ color: TEAL }}
                      >
                        {t.role}
                      </span>
                      <span
                        className="mt-1.5 block text-[11.5px] leading-[14px] break-keep"
                        style={{ color: BODY }}
                      >
                        {t.how}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div
              aria-hidden="true"
              className="relative hidden w-[71px] shrink-0 lg:block"
            >
              {[83, 191, 299].map((y) => (
                <Seg key={y} x={0} y={y} w={26} />
              ))}
              <Seg x={25} y={83} h={218} />
              <Seg x={26} y={124} w={37} />
              <Head x={63} y={121} />
              <span
                className="absolute top-[108px] left-[33px] text-[9.5px] leading-[11px] font-bold"
                style={{ color: MUTED }}
              >
                LAN
              </span>
            </div>
            <div className="mt-4 lg:mt-0 lg:w-[270px] lg:shrink-0">
              <section
                className="relative flex min-h-[248px] flex-col gap-1.5 rounded-xl border-2 bg-white p-4"
                style={{ borderColor: TEAL }}
              >
                <h4
                  className="text-[15px] leading-[18px] font-bold"
                  style={{ color: TEAL }}
                >
                  ② 매장 로컬 서버
                </h4>
                <p className="text-[11px] leading-[13px]" style={{ color: MUTED }}>
                  Edge Server · 매장 안에 설치
                </p>
                <span aria-hidden="true" className="h-px bg-[#dde5e8]" />
                <Dots
                  items={SERVER}
                  className="space-y-1.5 text-[11.5px] leading-[14px]"
                />
                <Image
                  src={src("icon-server")}
                  alt=""
                  width={22}
                  height={22}
                  className="absolute top-3.5 right-3.5"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-[147px] left-[calc(100%+2px)] hidden lg:block"
                >
                  <Seg x={0} y={0} w={52} />
                  <Head x={52} y={-3} />
                  <span
                    className="absolute -top-4 left-2.5 text-[9.5px] leading-[11px] font-bold"
                    style={{ color: MUTED }}
                  >
                    VPN
                  </span>
                </span>
              </section>
              <span
                aria-hidden="true"
                className="mx-auto block h-[17px] w-0.5"
                style={{ background: CYAN }}
              />
              <section
                className="flex min-h-[108px] flex-col gap-[5px] rounded-xl border-[1.5px] bg-[#eaf6f7] p-3.5"
                style={{ borderColor: CYAN }}
              >
                <h4
                  className="flex items-center gap-[3px] text-sm leading-[17px] font-bold whitespace-nowrap"
                  style={{ color: TEAL }}
                >
                  ③
                  <Image
                    src={src("siot-dark")}
                    alt="시옷"
                    width={43}
                    height={11}
                    className="h-[11px] w-auto"
                  />
                  (시옷) 게이트웨이
                </h4>
                <p
                  className="text-[11.5px] leading-[14px] break-keep"
                  style={{ color: BODY }}
                >
                  조명 · 냉난방 · 도어락 · CCTV 연동
                </p>
                <p
                  className="text-[11.5px] leading-[14px] break-keep"
                  style={{ color: BODY }}
                >
                  Zigbee · RS-485 · Modbus · MQTT
                </p>
              </section>
            </div>
          </div>
          <p
            className="mt-1.5 text-[11.5px] leading-[14px] font-bold lg:pl-3.5"
            style={{ color: MUTED }}
          >
            키즈카페 매장: 현장 내부망
          </p>
        </div>
        <div className="relative my-6 lg:my-0 lg:h-[398px] lg:w-[253px] lg:shrink-0">
          <div className="relative mx-auto size-40 lg:absolute lg:top-[82px] lg:left-[43px]">
            <Image
              src={src("cloud-outer")}
              alt=""
              width={160}
              height={160}
              className="absolute inset-0"
            />
            <Image
              src={src("cloud-inner")}
              alt=""
              width={112}
              height={112}
              className="absolute top-6 left-6"
            />
            <p
              className="absolute inset-x-0 top-[62px] flex items-center justify-center gap-[3px] text-sm font-bold whitespace-nowrap"
              style={{ color: CYAN }}
            >
              ④
              <Image
                src={src("siot-dark")}
                alt="시옷"
                width={43}
                height={11}
                className="h-[11px] w-auto"
              />
              (시옷) 클라우드
            </p>
            <p
              className="absolute inset-x-0 top-[88px] text-center text-[10px]"
              style={{ color: BODY }}
            >
              권한 · 로그 · 자동화 · 원격 A/S
            </p>
          </div>
          <div aria-hidden="true" className="hidden lg:block">
            <Seg x={203} y={161} w={25} />
            <Seg x={227} y={73} h={246} />
            {OUTPUTS.map((o, i) => (
              <span key={o.title}>
                <Seg x={228} y={73 + i * 122} w={17} color={o.color} />
                <Head x={245} y={70 + i * 122} n={o.arrow} />
              </span>
            ))}
          </div>
        </div>
        <ul className="space-y-[18px] lg:flex-[281_1_0%] lg:pt-[22px]">
          {OUTPUTS.map((o) => (
            <li
              key={o.title}
              className="flex flex-col gap-1.5 rounded-xl border-[1.5px] bg-white p-4 lg:h-[104px]"
              style={{ borderColor: o.color }}
            >
              <h4
                className="text-sm leading-[17px] font-bold break-keep"
                style={{ color: o.color }}
              >
                {o.title}
              </h4>
              {o.lines.map((l) => (
                <p
                  key={l}
                  className="text-[11.5px] leading-[14px] break-keep"
                  style={{ color: BODY }}
                >
                  {l}
                </p>
              ))}
            </li>
          ))}
        </ul>
      </div>
      <Banner className="mt-[22px] lg:mt-4">
        단말 → 로컬 서버 → 시옷: 인터넷이 끊겨도 매장 출입은 멈추지 않습니다
      </Banner>
    </div>
  );
}

/* ══ 05 로컬 서버 ══════════════════════════════ */

const REASONS = [
  {
    title: "단말 직접 연동",
    desc: "A08 · A05 · S535를 로컬 API로 묶어 입장 · 퇴장 · 호출을 하나의 출입 규칙으로 판정합니다.",
  },
  {
    title: "오프라인에도 출입 유지",
    desc: "인터넷이 끊겨도 로컬 DB로 입·퇴장을 판정하고, 복구되면 시옷 클라우드와 자동 동기화합니다.",
  },
  {
    title: "얼굴정보는 매장 안에",
    desc: "얼굴 템플릿은 로컬에 암호화 보관합니다. 별도 동의를 받고, 미동의 보호자는 QR로 이용합니다.",
  },
  {
    title: "빠른 문 열림",
    desc: "문 열림 판정을 매장 안에서 처리해, 주말 피크에도 입구 대기를 줄입니다.",
  },
  {
    title: "맞춤 앱 · 관리자 웹 API",
    desc: "보호자 앱과 관리자 웹이 쓰는 회원 · 이용권 · 출입 API를 로컬 서버가 제공합니다.",
  },
  {
    title: "시옷 자동화 연결",
    desc: "입장 인원과 영업 상태를 시옷으로 보내 조명 · 냉난방을 자동 제어합니다.",
  },
];
const SPEC = [
  ["형태", "팬리스 미니 PC 또는 소형 랙 서버"],
  ["성능", "4코어 CPU · 16GB RAM 이상"],
  ["저장", "SSD 512GB: 출입 로그 · 이벤트 영상"],
  ["네트워크", "기가비트 LAN · PoE 스위치 연동"],
  ["전원", "UPS 연결: 정전 시에도 출입 유지"],
  ["원격", "VPN으로 시옷 클라우드 · 원격 A/S 연결"],
];

export function LocalServerSlide() {
  return (
    <div>
      <div className="grid gap-[14px] lg:grid-cols-[766px_375px] lg:gap-x-px">
        <ol className="grid gap-[14px] sm:grid-cols-2">
          {REASONS.map((r, i) => (
            <li
              key={r.title}
              className="flex gap-4 rounded-xl p-5 lg:h-[124px]"
              style={{ background: CARD }}
            >
              <span
                className="text-2xl leading-[29px] font-bold tabular-nums"
                style={{ color: CYAN }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <h4
                  className="text-base leading-[19px] font-bold break-keep"
                  style={{ color: INK }}
                >
                  {r.title}
                </h4>
                <p
                  className="mt-1.5 text-[12.5px] leading-[1.55] break-keep lg:break-normal"
                  style={{ color: BODY }}
                >
                  {r.desc}
                </p>
              </span>
            </li>
          ))}
        </ol>
        <section
          className="flex flex-col gap-3 rounded-xl border-[1.5px] bg-[#eaf6f7] p-6"
          style={{ borderColor: CYAN }}
        >
          <h4
            className="flex items-center gap-2.5 text-[17px] leading-[20px] font-bold"
            style={{ color: TEAL }}
          >
            <Image src={src("icon-server")} alt="" width={24} height={24} />
            로컬 서버 권장 구성 (안)
          </h4>
          <span aria-hidden="true" className="h-px bg-[#c3dfe2]" />
          <dl className="space-y-3 text-[12.5px] leading-[15px]">
            {SPEC.map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <dt className="w-14 shrink-0 font-bold" style={{ color: TEAL }}>
                  {k}
                </dt>
                <dd
                  className="min-w-0 flex-1 break-keep"
                  style={{ color: INK }}
                >
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <p
            className="mt-auto pt-3 text-[11px] leading-[13px] break-keep"
            style={{ color: MUTED }}
          >
            ※ 사양은 매장 규모 · 단말 수 · 영상 보관 기간에 따라 협의
          </p>
        </section>
      </div>
      <Banner>
        로컬 서버는 매장의 출입 두뇌, 시옷은 운영과 자동화의 허브입니다
      </Banner>
    </div>
  );
}

/* ══ 06 입장 · 퇴장 동선 ════════════════════════ */

const STEPS: {
  title: string;
  chip: string;
  color: string;
  img: [string, number, number, string];
  items: string[];
}[] = [
  {
    title: "예약 · 결제",
    chip: "보호자 앱",
    color: BLUE,
    img: ["icon-phone", 56, 56, ""],
    items: [
      "이용권 구매 · 자녀 등록",
      "입장 QR 자동 발급",
      "얼굴 등록은 선택(별도 동의)",
    ],
  },
  {
    title: "외부 출입구",
    chip: "S535 로비폰",
    color: TEAL,
    img: ["s535.webp", 52, 108, "S535 로비폰 사진"],
    items: [
      "회원은 얼굴 · QR로 바로 통과",
      "방문객은 영상 호출",
      "관리자 앱에서 원격 개방",
    ],
  },
  {
    title: "입장 게이트",
    chip: "A08 출입 제어기",
    color: TEAL,
    img: ["a08.webp", 41, 108, "A08 출입 제어기 사진"],
    items: [
      "입장 QR · PIN 인증",
      "입장 시각 자동 기록",
      "보호자 앱 '입장' 알림",
    ],
  },
  {
    title: "이용 중",
    chip: "시옷 · 관리자 웹",
    color: ORANGE,
    img: [
      "cap-monitor.webp",
      142,
      118,
      "시옷 대시보드 화면 예시가 뜬 PC 모니터",
    ],
    items: [
      "실시간 재실 인원 표시",
      "종료 10분 전 알림 · 앱 연장",
      "놀이존 조명 · 냉난방 자동",
    ],
  },
  {
    title: "퇴장 게이트",
    chip: "A05 출입 제어기",
    color: RED,
    img: ["a05.webp", 50, 108, "A05 출입 제어기 사진"],
    items: [
      "등록 보호자 인증 시에만 개방",
      "아이 단독 퇴장 차단",
      "이용시간 · 초과요금 자동 정산",
    ],
  },
];

export function RouteSlide() {
  return (
    <div>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-[35.5px]">
        {STEPS.map((s, i) => {
          const [n, w, h, alt] = s.img;
          return (
            <li
              key={s.title}
              className="relative flex flex-col gap-2.5 rounded-xl p-[18px] lg:min-h-[400px]"
              style={{ background: CARD }}
            >
              <p
                className="text-xs leading-[14px] font-bold"
                style={{ color: CYAN }}
              >
                STEP {i + 1}
              </p>
              <h4
                className="text-lg leading-[22px] font-bold"
                style={{ color: INK }}
              >
                {s.title}
              </h4>
              <span
                className="self-start rounded-full border bg-white px-2.5 py-1 text-[11.5px] leading-[14px] font-bold whitespace-nowrap"
                style={{ color: s.color, borderColor: s.color }}
              >
                {s.chip}
              </span>
              <span className="flex h-[120px] items-center justify-center">
                <Image
                  src={src(n)}
                  alt={alt}
                  width={w}
                  height={h}
                  unoptimized={n.endsWith(".webp")}
                  className="max-w-full object-contain mix-blend-multiply"
                  style={{ height: h }}
                />
              </span>
              <Dots
                items={s.items}
                className="space-y-2.5 text-[12.5px] leading-[1.5] lg:[&>li]:break-normal"
              />
              {i < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -right-[34px] hidden -translate-y-1/2 items-center lg:flex"
                >
                  <span className="h-0.5 w-6" style={{ background: CYAN }} />
                  <Image src={src("arrow-teal")} alt="" width={8} height={8} />
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
      <Banner>
        아이 혼자서는 나갈 수 없는 구조: 퇴장은 등록된 보호자 인증으로만
        열립니다
      </Banner>
    </div>
  );
}

/* ══ 07 보호자 앱 ══════════════════════════════ */

/** 앱 화면(190×392) — 글로 된 화면이라 SVG로 다시 그리고 아이폰 테두리를 얹는다 */
function AppPhone({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg
      viewBox="-1.6 0 193.2 392"
      className="block h-auto w-full max-w-[190px] justify-self-center lg:w-[193.2px] lg:max-w-none"
      role="img"
      aria-label={label}
    >
      <rect width={190} height={392} rx={30} fill={INK} />
      <rect x={7} y={7} width={176} height={378} rx={24} fill="#fff" />
      <Txt x={21} cy={28.5} s={9.5} c={INK}>
        9:41
      </Txt>
      <Txt x={169} cy={28} s={8.5} c={MUTED} a="end">
        KIDS CAFE
      </Txt>
      {children}
      <Pic n="iphone-frame" x={-1.58} y={0} w={193.167} h={392} />
    </svg>
  );
}

const APP_FEATURES = [
  {
    title: "회원가입 · 자녀 등록",
    desc: "보호자-자녀 연결, 동반 보호자(조부모 등) 추가",
  },
  {
    title: "이용권 · 예약 결제",
    desc: "시간권 · 정액권 · 다회권, 간편결제 연동",
  },
  { title: "입장 QR 발급", desc: "1회용 동적 QR: A08 · S535에서 바로 인증" },
  {
    title: "얼굴 등록 (선택)",
    desc: "별도 동의 시 A05 얼굴 출입, 미동의자는 QR로 동일 이용",
  },
  {
    title: "입 · 퇴장 알림",
    desc: "아이 입장 · 퇴장 시각을 보호자에게 푸시 알림",
  },
  {
    title: "남은 시간 · 연장 결제",
    desc: "종료 전 알림, 앱에서 바로 연장 · 초과요금 결제",
  },
];

export function AppSlide() {
  return (
    <div>
      <div className="grid gap-x-8 gap-y-6 lg:grid-cols-[420fr_690fr]">
        <div className="min-w-0">
          <Wide minWidth={420}>
            <div className="grid grid-cols-2 items-center gap-4 px-3 py-1 lg:h-[400px] lg:grid-cols-[193.2px_193.2px] lg:gap-[12.8px] lg:px-[15.4px]">
              <AppPhone label="입장 QR 화면 예시: 민준 · 서윤 2시간권의 1회용 입장 QR(유효시간 04:59), A08 · S535 단말에 대 주세요, 얼굴로 입장하기(선택) 버튼">
                <Txt x={21} cy={53} s={15} c={INK}>
                  입장 QR
                </Txt>
                <Txt x={21} cy={78} s={10} c={BODY} w={400}>
                  민준 · 서윤 (자녀 2명) · 2시간권
                </Txt>
                <rect x={21} y={94} width={148} height={161} rx={12} fill={CARD} />
                <Pic n="qr" x={36} y={106} w={118} />
                <Txt x={95} cy={237.5} s={9.5} c={BODY} w={400} a="middle">
                  A08 · S535 단말에 대 주세요
                </Txt>
                <Txt x={95} cy={271} s={10} c={TEAL} a="middle">
                  유효시간 04:59 · 1회용 QR
                </Txt>
                <rect
                  x={21.6}
                  y={287.6}
                  width={146.8}
                  height={32.2}
                  rx={9.4}
                  fill="none"
                  stroke={TEAL}
                  strokeWidth={1.2}
                />
                <Txt x={95} cy={303.7} s={10.5} c={TEAL} a="middle">
                  얼굴로 입장하기 (선택)
                </Txt>
              </AppPhone>
              <AppPhone label="이용 현황 화면 예시: 민준(6세) 이용 중, 입장 14:02, 남은 시간 1시간 12분, 30분 연장 결제 버튼, 입장 알림과 퇴장 안내">
                <Txt x={21} cy={53} s={15} c={INK}>
                  이용 현황
                </Txt>
                <rect x={21} y={72} width={148} height={90} rx={12} fill={CARD} />
                <Txt x={33} cy={93} s={12} c={INK}>
                  민준 (6세)
                </Txt>
                <rect x={111} y={84} width={46} height={18} rx={9} fill="#cdebee" />
                <Txt x={134} cy={93} s={10} c={TEAL} a="middle">
                  이용 중
                </Txt>
                <Txt x={33} cy={113.5} s={9.5} c={BODY} w={400}>
                  입장 14:02 · 입장 게이트(A08)
                </Txt>
                <rect x={33} y={125} width={124} height={6} rx={3} fill="#dde5e8" />
                <rect x={33} y={125} width={88} height={6} rx={3} fill={CYAN} />
                <Txt x={33} cy={143.5} s={9.5} c={BODY} w={400}>
                  남은 시간
                </Txt>
                <Txt x={157} cy={143.5} s={11} c={TEAL} a="end">
                  1시간 12분
                </Txt>
                <rect x={21} y={172} width={148} height={33} rx={10} fill={TEAL} />
                <Txt x={95} cy={188.5} s={11} c="#fff" a="middle">
                  30분 연장 결제
                </Txt>
                <rect x={21} y={215} width={148} height={58} rx={10} fill="#eef0fb" />
                <Txt x={31} cy={230.5} s={9} c={BLUE}>
                  알림 · 14:02
                </Txt>
                <Txt x={31} cy={245} s={10} c={INK} w={400}>
                  민준이가 키즈카페에 입장했어
                </Txt>
                <Txt x={31} cy={257} s={10} c={INK} w={400}>
                  요.
                </Txt>
                <rect x={21} y={283} width={148} height={58} rx={10} fill={CARD} />
                <Txt x={31} cy={298.5} s={9} c={RED}>
                  퇴장 안내
                </Txt>
                <Txt x={31} cy={313} s={10} c={INK} w={400}>
                  퇴장은 등록된 보호자 인증 후
                </Txt>
                <Txt x={31} cy={325} s={10} c={INK} w={400}>
                  열립니다.
                </Txt>
              </AppPhone>
            </div>
          </Wide>
          <p className="mt-1 text-[10px] leading-[12px]" style={{ color: MUTED }}>
            ※ 예시 화면: 실제 화면은 요구사항 협의 후 설계
          </p>
        </div>
        <ol className="grid content-start gap-x-2.5 gap-y-[14px] sm:grid-cols-2">
          {APP_FEATURES.map((f, i) => (
            <li
              key={f.title}
              className="rounded-xl p-5 lg:min-h-[124px]"
              style={{ background: CARD }}
            >
              <h4
                className="flex items-center gap-2 text-base font-bold break-keep"
                style={{ color: INK }}
              >
                <span
                  className="grid size-6 shrink-0 place-items-center rounded-full text-[11px] text-white"
                  style={{ background: BLUE }}
                >
                  {i + 1}
                </span>
                {f.title}
              </h4>
              <p
                className="mt-2 text-[12.5px] leading-[1.55] break-keep"
                style={{ color: BODY }}
              >
                {f.desc}
              </p>
            </li>
          ))}
        </ol>
      </div>
      <Banner className="mt-[18px] lg:mt-1.5">
        얼굴 등록은 선택: 동의하지 않은 보호자도 QR로 똑같이 이용합니다
      </Banner>
    </div>
  );
}

/* ══ 08 관리자 웹 ══════════════════════════════ */

const MENU = [
  "대시보드",
  "입장 현황",
  "회원 · 자녀",
  "이용권 · 요금",
  "출입 기록",
  "단말 관리",
  "정산 · 리포트",
];
const KPI: [string, string, string][] = [
  ["현재 재실", "38명", TEAL],
  ["오늘 입장", "126명", INK],
  ["종료 임박", "5명", RED],
  ["오늘 매출", "184만원", INK],
];
const PILL = {
  on: ["이용 중", "#cdebee", TEAL],
  soon: ["종료 임박", "#fbecd6", ORANGE],
  out: ["퇴장 완료", CARD, MUTED],
} as const;
const KIDS: [string, string, string, string, keyof typeof PILL][] = [
  ["민준 (6)", "김○○", "14:02", "1:12", "on"],
  ["서윤 (4)", "김○○", "14:02", "1:12", "on"],
  ["하준 (7)", "이○○", "13:15", "0:08", "soon"],
  ["도윤 (8)", "최○○", "13:58", "1:58", "on"],
  ["지아 (5)", "박○○", "12:40", "-", "out"],
];
const ADMIN_FEATURES = [
  { title: "실시간 재실 현황", desc: "입장 인원 · 종료 임박 아이를 한눈에" },
  {
    title: "회원 · 이용권 · 요금 정책",
    desc: "시간권 · 정액권, 주말 · 공휴일 요금 설정",
  },
  { title: "출입 기록 조회", desc: "단말별 입 · 퇴장 로그, CCTV 이벤트 연결" },
  {
    title: "원격 개방 · 방문객 응대",
    desc: "S535 영상 호출 수신, 원격 문 열림",
  },
  { title: "정산 · 매출 리포트", desc: "일 · 월 매출과 초과요금 자동 집계" },
];

/** 관리자 웹 화면 예시 — 표·숫자만 있는 화면이라 그림 대신 HTML로 */
function AdminMock() {
  return (
    <figure
      className="overflow-hidden rounded-[10px] border border-[#dde5e8] bg-white"
      aria-label="관리자 웹 대시보드 화면 예시"
    >
      <div aria-hidden="true" className="relative h-[29px] bg-[#f5f8f9]">
        {["dot-red", "dot-yellow", "dot-green"].map((d, i) => (
          <Image
            key={d}
            src={src(d)}
            alt=""
            width={9}
            height={9}
            className="absolute top-[9px]"
            style={{ left: 11 + i * 14 }}
          />
        ))}
        <span
          className="absolute top-[5px] left-[69px] rounded-full bg-white px-3 py-[3px] text-[9.5px] leading-[11px]"
          style={{ color: MUTED }}
        >
          키즈카페 관리자 · admin
        </span>
      </div>
      <div className="flex lg:h-[369px]">
        <div className="w-[132px] shrink-0 bg-[#0e1519] px-2.5 py-3.5">
          <p className="text-[11px] leading-[13px] font-bold text-white">
            KIDS CAFE
          </p>
          <ul className="mt-4 space-y-1 text-[10.5px] leading-[13px]">
            {MENU.map((m, i) => (
              <li
                key={m}
                className={`rounded-md px-2.5 py-[7px] ${i ? "text-[#b8c4c9]" : "font-bold text-white"}`}
                style={i ? undefined : { background: TEAL }}
              >
                {m}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 flex-1 space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm leading-[17px] font-bold" style={{ color: INK }}>
              대시보드
            </p>
            <span
              className="rounded-md px-2.5 py-[5px] text-[9.5px] leading-[11px] font-bold text-white"
              style={{ background: TEAL }}
            >
              S535 호출 · 원격 개방
            </span>
          </div>
          <dl className="grid grid-cols-4 gap-2">
            {KPI.map(([k, v, c]) => (
              <div
                key={k}
                className="space-y-1 rounded-lg p-2.5"
                style={{ background: CARD }}
              >
                <dt className="text-[9.5px] leading-[11px]" style={{ color: BODY }}>
                  {k}
                </dt>
                <dd
                  className="text-[17px] leading-[20px] font-bold whitespace-nowrap"
                  style={{ color: c }}
                >
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <p
            className="text-[11.5px] leading-[14px] font-bold"
            style={{ color: INK }}
          >
            실시간 입장 현황
          </p>
          <div className="overflow-hidden rounded-md border border-[#dde5e8]">
            <table
              className="w-full table-fixed text-left text-[10px] leading-[12px]"
              style={{ color: INK }}
            >
              <thead
                className="font-bold"
                style={{ background: CARD, color: BODY }}
              >
                <tr className="h-[26px]">
                  {["아이", "보호자", "입장", "남은 시간", "상태"].map(
                    (h, i) => (
                      <th
                        key={h}
                        className={`font-bold ${i ? "" : "pl-2.5"} ${["w-[24.4%]", "w-[18.7%]", "w-[16.8%]", "w-[18.7%]", ""][i]}`}
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {KIDS.map(([kid, parent, at, left, st]) => {
                  const [label, bg, color] = PILL[st];
                  return (
                    <tr key={kid} className="h-8">
                      <td className="pl-2.5">{kid}</td>
                      <td>{parent}</td>
                      <td className="tabular-nums">{at}</td>
                      <td className="tabular-nums">{left}</td>
                      <td>
                        <span
                          className="inline-block rounded-full px-2 py-[3px] font-bold whitespace-nowrap"
                          style={{ background: bg, color }}
                        >
                          {label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[9px] leading-[11px]" style={{ color: MUTED }}>
            ※ 예시 화면: 실제 화면은 요구사항 협의 후 설계
          </p>
        </div>
      </div>
    </figure>
  );
}

export function AdminSlide() {
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-[690fr_428fr]">
        <Wide minWidth={600}>
          <AdminMock />
        </Wide>
        <ol className="flex flex-col gap-2.5 lg:h-[400px]">
          {ADMIN_FEATURES.map((f, i) => (
            <li
              key={f.title}
              className="flex flex-1 items-center gap-3.5 rounded-xl px-[18px] py-3.5"
              style={{ background: CARD }}
            >
              <span
                className="grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
                style={{ background: ORANGE }}
              >
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <h4
                  className="text-[15px] leading-[18px] font-bold break-keep"
                  style={{ color: INK }}
                >
                  {f.title}
                </h4>
                <p
                  className="mt-[3px] text-xs leading-[14px] break-keep"
                  style={{ color: BODY }}
                >
                  {f.desc}
                </p>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <Banner>
        관리자 웹 + 시옷 통합관제: 매장 출입과 설비를 같은 계정으로 관리합니다
      </Banner>
    </div>
  );
}

/* ══ 09 구축 범위 · 일정 ═════════════════════════ */

const SCOPE = [
  {
    title: "하드웨어",
    color: TEAL,
    items: [
      "출입 단말 A08 · A05 · S535",
      "전기정 · 도어 센서 · 퇴실 버튼",
      "PoE 스위치 · 배선 · 설치",
    ],
  },
  {
    title: "로컬 서버",
    color: CYAN,
    items: [
      "서버 · UPS 설치",
      "출입 판정 엔진 · 회원 DB",
      "단말 연동 · VPN 구성",
    ],
  },
  {
    title: "소프트웨어",
    color: BLUE,
    items: ["보호자 앱 (iOS · Android)", "관리자 웹", "결제 · 알림톡 연동"],
  },
  {
    title: "시옷 플랫폼",
    color: ORANGE,
    items: [
      "시옷 게이트웨이",
      "조명 · 냉난방 자동화 규칙",
      "통합관제 · 원격 A/S",
    ],
  },
];
/** [단계, 시작 주, 끝 주, 색] */
const PHASES: [string, number, number, string][] = [
  ["현장 실사 · 설계", 1, 1, TEAL],
  ["맞춤 앱 · 관리자 웹 개발", 2, 6, BLUE],
  ["로컬 서버 구축 · 단말 연동", 3, 5, CYAN],
  ["단말 설치 · 배선", 5, 6, TEAL],
  ["시옷 자동화 연동", 6, 7, ORANGE],
  ["통합 테스트 · 교육 · 오픈", 7, 8, RED],
];
const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
const GANTT = "grid grid-cols-[minmax(170px,230fr)_repeat(8,114fr)]";

export function ScopeSlide() {
  return (
    <div>
      <ul className="grid gap-[14px] sm:grid-cols-2 lg:grid-cols-4">
        {SCOPE.map((s) => (
          <li
            key={s.title}
            className="rounded-xl px-[18px] py-3.5 lg:min-h-[150px]"
            style={{ background: CARD }}
          >
            <span
              aria-hidden="true"
              className="block h-[3px] w-7"
              style={{ background: s.color }}
            />
            <h4
              className="mt-1.5 text-base leading-[19px] font-bold"
              style={{ color: INK }}
            >
              {s.title}
            </h4>
            <Dots
              items={s.items}
              className="mt-1.5 space-y-1.5 text-xs leading-[14px]"
            />
          </li>
        ))}
      </ul>
      <div className="mt-[14px]">
        <Wide minWidth={640}>
          <div
            className={`${GANTT} h-[26px] items-center rounded-md text-[11.5px] font-bold`}
            style={{ background: CARD, color: BODY }}
          >
            <h4 className="pl-3.5">진행 단계 (안)</h4>
            {WEEKS.map((w) => (
              <span key={w} className="text-center">
                {w}
              </span>
            ))}
          </div>
          <div className="relative pt-1">
            <ol>
              {PHASES.map(([name, a, b, color], i) => (
                <li
                  key={name}
                  className={`${GANTT} h-[30px] items-center`}
                  style={i % 2 ? { background: "#fafcfc" } : undefined}
                >
                  <span
                    className="pl-3.5 text-[12.5px] font-medium whitespace-nowrap"
                    style={{ color: INK }}
                  >
                    {name}
                    <span className="sr-only">
                      : {b > a ? `W${a}–W${b}` : `W${a}`}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="mx-1 h-[14px] rounded-[7px]"
                    style={{
                      gridColumn: `${a + 1} / ${b + 2}`,
                      background: color,
                    }}
                  />
                </li>
              ))}
            </ol>
            <div
              aria-hidden="true"
              className={`${GANTT} pointer-events-none absolute inset-0`}
            >
              <span />
              {WEEKS.map((w, i) => (
                <span
                  key={w}
                  className={`border-l border-[#dde5e8] ${i === WEEKS.length - 1 ? "border-r" : ""}`}
                />
              ))}
            </div>
          </div>
          <p
            className={`${GANTT} mt-1 text-[10px] leading-[12px]`}
            style={{ color: MUTED }}
          >
            <span className="col-span-8 col-start-2">
              ※ 일정은 매장 규모 · 요구사항 확정 후 협의합니다
            </span>
          </p>
        </Wide>
      </div>
      <Banner className="mt-[34px] lg:mt-10">
        설계 · 설치 · 개발 · 운영까지 지에스엘티 한 곳에서 원스톱으로
      </Banner>
    </div>
  );
}

/** kids-cafe 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  "496:23029": ChallengeSlide,
  "496:23211": SystemSlide,
  "496:23302": DataFlowSlide,
  "496:23380": LocalServerSlide,
  "496:23455": RouteSlide,
  "496:23539": AppSlide,
  "496:23663": AdminSlide,
  "496:23729": ScopeSlide,
};
