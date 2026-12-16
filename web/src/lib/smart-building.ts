/**
 * 구축 예시(/showcase) 3D 스마트빌딩의 솔루션·장비·층 데이터. 화면 코드는 components/building3d.
 * 근거: GSLT_솔루션_디바이스_3D_분석.md — 솔루션 번호(P04-xx), IoT 카탈로그 VOL.01 치수, 8장 3D 형상 사양.
 *
 * 층 좌표는 미터. 바닥은 가로 16(x: -8 ~ 8) × 세로 10(z: -5 ~ 5), 천장 높이 2.9. z가 +인 쪽이 건물 정면(출입구).
 * 건물 왼쪽 바깥(x < -8, z -3 ~ 1)에 코어가 붙어 있고, 그 벽면이 x = -8. 실내 기둥은 (-2.6, 0.4)·(1.0, 0.4), 0.45m 각.
 */

export const SOL = {
  copilot: { n: 'AI 코파일럿 빌딩', c: '#5b5bd6', p: '01' },
  meet: { n: '스마트회의실', c: '#8b3fd9', p: '02' },
  pwr: { n: '전력관제', c: '#f29a00', p: '03' },
  acc: { n: '출입관제', c: '#2f6fed', p: '04' },
  air: { n: '실내 공기질 관리', c: '#13a387', p: '05' },
  home: { n: '공동주택 스마트홈', c: '#e0662a', p: '06' },
  comm: { n: '커뮤니티센터 시설관리', c: '#5f9e2f', p: '07' },
  lobby: { n: '클라우드 로비폰', c: '#0aa5c0', p: '08' },
  guard: { n: '경비폰 · 주차관제', c: '#8a9a1e', p: '09' },
  shop: { n: '무인샵', c: '#d6127e', p: '10' },
  sports: { n: '스포츠시설 무인화', c: '#0f8f6f', p: '11' },
  care: { n: '요양병원 안전 IoT', c: '#e5487a', p: '12' },
  fire: { n: '화재감지', c: '#d8392b', p: '13' },
  edu: { n: '스마트 강의실', c: '#3b82c4', p: '14' },
  shelter: { n: '스마트 쉼터', c: '#4f9a8f', p: '15' },
  kids: { n: '키즈카페 무인 출입', c: '#e0a100', p: '16' },
  relax: { n: '릴렉스룸 재실관제', c: '#9c5b2e', p: '19' },
  hotel: { n: '호텔 스마트룸', c: '#b08a3e', p: '20' },
  gw: { n: '시옷 게이트웨이', c: '#475569', p: '' },
} as const;

export type SolKey = keyof typeof SOL;
export const SOL_KEYS = Object.keys(SOL) as SolKey[];

/** 3D 형상 유형(분석서 8.2). 여기서 쓰는 것만. */
export type Arch =
  | 'wallPanel' | 'slab' | 'puck' | 'boxDev' | 'torus' | 'pir' | 'barSensor' | 'bullet' | 'recessed'
  | 'din' | 'meter' | 'uvPanel' | 'curtainMotor' | 'plug' | 'deskPhone' | 'domeCam' | 'kiosk' | 'cardTerminal';

/** 형상 옵션(분석서 8.4 devices.mjs의 o). 길이는 mm, 색은 팔레트 키. */
export type DevOpts = Partial<{
  prot: number; plate: number; r: number | number[]; back: number[]; gap: string; face: 'glass'; faceW: number; faceX: number;
  screen: number[]; screenMat: string; readout: boolean; lcd: number[]; side: number; sideW: number; grille: boolean | 'dots';
  paddles: number[]; pad: number[]; led: string; dots: number; dotsDir: 'v'; dotsY: number; icons: number[];
  knob: number[]; knobMat: string; pir: number[]; rfid: boolean; strip: boolean; socket: boolean; barRow: number;
  split: number; noGlass: boolean; band: number[]; cams: number; camY: number; bigLens: number; ring: number[];
  keypad: number[]; reader: number; button: number[]; speaker: number;
  bodyD: number; round: boolean; step: number; dome: number; inset: number; logo: 'green' | 'text'; icon: boolean;
  leds: number; label: boolean; magnet: number[];
  ends: 'none' | 'ports' | 'terminal' | 'wire'; antenna: boolean; bracket: boolean; triple: boolean; dual: boolean;
  flangeT: number; body: number; inner: 'sensor' | 'grille' | 'diffuser' | 'cone'; bodyMat: string; clips: boolean; fan: boolean;
}>;

/** 카탈로그 장비. size = 폭(X) × 높이(Y) × 깊이(Z) mm, 전면 = +Z. model이 빈 칸이면 카탈로그 외 장비(치수 추정). */
export type Spec = { name: string; model: string; a: Arch; size: [number, number, number]; col: string; o?: DevOpts };

export const CATALOG = {
  C013: { name: '스마트 스테이션', model: 'LS090WH', a: 'puck', size: [110.8, 110.8, 28], col: 'white', o: { r: 20, logo: 'text' } },
  C019: { name: '네이쳐 장면 패널', model: 'LS220-M6', a: 'wallPanel', size: [86, 86, 36], col: 'graphite', o: { prot: 11, r: 4, face: 'glass', icons: [3, 2] } },
  C022: { name: '디머 & 동작 감지 스위치', model: 'LS174', a: 'wallPanel', size: [70, 120, 47], col: 'white', o: { prot: 19, plate: 9, r: 5, knob: [36, 10, 24], pir: [22, -30], back: [50, 60] } },
  C027: { name: '큐브 클릭커', model: 'LS151', a: 'puck', size: [38.4, 38.4, 14.6], col: 'white', o: { r: 5, icon: true } },
  C028: { name: 'RS485 컨버터', model: 'LS080HV', a: 'boxDev', size: [150.5, 28, 40], col: 'white', o: { ends: 'ports' } },
  C029: { name: '제너럴 컨트롤러', model: 'LS143', a: 'boxDev', size: [83.6, 22.3, 47], col: 'white', o: { ends: 'terminal', label: true } },
  C030: { name: '스팟 (IR 범용 리모컨)', model: 'LS136', a: 'torus', size: [128, 53, 128], col: 'white' },
  C035: { name: 'DEFED 동작 감지 센서', model: 'LS203WH', a: 'pir', size: [59.2, 100, 50], col: 'white', o: { bracket: true } },
  C036: { name: 'DEFED 문열림 감지 센서', model: 'LS202WH', a: 'barSensor', size: [34, 89, 22], col: 'white' },
  C041: { name: '열화상 카메라', model: 'DH-TPC-BF1231-T', a: 'bullet', size: [90.4, 90.1, 205.5], col: 'white', o: { dual: true, bracket: true } },
  C043: { name: '클라우드 인터콤', model: 'X915', a: 'slab', size: [130, 350, 41.6], col: 'graphite', o: { r: 4, screen: [112, 200, 40], cams: 3, camY: 160, reader: -120, speaker: -88 } },
  C044: { name: '안면인식 로비폰', model: 'S535', a: 'slab', size: [100, 210, 27], col: 'graphite', o: { r: 4, screen: [62, 110, 8], cams: 2, camY: 90, reader: -82 } },
  C048: { name: '클라우드 도어벨', model: 'R25A', a: 'slab', size: [85, 145, 24.8], col: 'graphite', o: { r: 4, noGlass: true, bigLens: 54, band: [16, 34], button: [10, -28], speaker: -58 } },
  C051: { name: '클라우드 출입 제어기', model: 'A08', a: 'slab', size: [50, 140, 26.7], col: 'alu', o: { r: 10, ring: [11, 48], keypad: [3, 4, -14, 12.5] } },
  C052: { name: '클라우드 출입 제어기', model: 'A05', a: 'slab', size: [88, 192, 22], col: 'black', o: { r: 6, screen: [62, 110, 14], cams: 2, camY: 84, reader: -72 } },
  C053: { name: 'IP 비디오 경비폰', model: 'R49G', a: 'deskPhone', size: [498, 148, 254], col: 'graphite' },
  C056: { name: '동작 감지 센서 프로', model: 'LS235W', a: 'pir', size: [42, 66, 26], col: 'white', o: { round: true } },
  C057: { name: '큐브 문열림 감지 센서', model: 'LS149WH', a: 'puck', size: [38.4, 38.4, 14.6], col: 'white', o: { r: 5, logo: 'text', magnet: [9, 30, 9] } },
  C058: { name: '재실 감지 센서 (레이더)', model: 'MSA201 Z', a: 'recessed', size: [65, 65, 49.5], col: 'white', o: { body: 52, flangeT: 4, inner: 'sensor', clips: true } },
  C060: { name: '광전식 연기·화재 감지 경보기', model: 'MIR-SM100', a: 'puck', size: [90, 90, 37.5], col: 'white', o: { round: true, bodyD: 30, step: 62, grille: 'dots', button: [4, 0, -24] } },
  C064: { name: '이산화탄소 감지기', model: 'LS182WH', a: 'puck', size: [71, 71, 32], col: 'white', o: { r: 10, grille: 'dots', inset: 50, led: 'green' } },
  C065: { name: '네이쳐 온도 조절기 (24V)', model: 'LS220-WT2', a: 'wallPanel', size: [86, 86, 36], col: 'graphite', o: { prot: 11, r: 3, face: 'glass', lcd: [60, 44, 0, 8], dots: 5, dotsY: -30 } },
  C066: { name: '센트럴 AC 스마트 게이트웨이', model: 'LS175', a: 'din', size: [105, 86, 58], col: 'white' },
  C067: { name: 'IoT 스마트 밸브 제어기', model: 'UL-V8P', a: 'puck', size: [192, 181, 57], col: 'white', o: { r: 8, leds: 8, label: true } },
  C068: { name: '벽부형 공기질 측정기', model: 'PMT300-SGM-ZTN', a: 'wallPanel', size: [86, 86, 60], col: 'white', o: { prot: 12, r: 3, screen: [64, 64, 0, 0], screenMat: 'glass', readout: true } },
  C071a: { name: 'UV-C 정화 장치', model: 'CO-X1-300', a: 'uvPanel', size: [300, 300, 110], col: 'white' },
  C074: { name: '사일런트 스마트 커튼 모터', model: 'BSM500DS', a: 'curtainMotor', size: [50, 315, 55], col: 'white' },
  C078: { name: '스마트 플러그', model: 'LS159', a: 'plug', size: [61, 61, 84], col: 'white' },
  C079: { name: '벽부형 스마트 콘센트', model: 'LS075', a: 'wallPanel', size: [86, 86, 46.5], col: 'white', o: { prot: 10, r: 3, socket: true } },
  C080: { name: '스마트 전력미터', model: 'PMM-300', a: 'meter', size: [42.5, 35, 25], col: 'ivory' },
  C082a: { name: '딥 눈부심 방지 다운라이트', model: 'HDL5507-CW', a: 'recessed', size: [62, 62, 87], col: 'white', o: { body: 54, flangeT: 3, inner: 'cone', bodyMat: 'dark' } },
  C096: { name: 'SUBLIME 통합 패널', model: 'SUBLIME Max', a: 'wallPanel', size: [258, 150, 10], col: 'champagne', o: { r: 2, screen: [16, 62, -68, 22], barRow: 7 } },
  C007: { name: '세대 월패드', model: 'S565W', a: 'wallPanel', size: [278, 164, 22.8], col: 'black', o: { r: 6, face: 'glass', screen: [215, 135, 0, 0] } },
  C009: { name: '네이쳐 미니 프로 (객실 패널)', model: 'LS268', a: 'wallPanel', size: [86, 86, 36], col: 'grey', o: { prot: 11, r: 5, face: 'glass', screen: [72, 72, 0, 0] } },
  C018: { name: '네이쳐 스위치', model: 'LS220', a: 'wallPanel', size: [86, 86, 36], col: 'white', o: { prot: 11, r: 4, face: 'glass', dots: 3 } },
  C037: { name: 'DEFED 사이렌', model: 'LS240WH', a: 'puck', size: [85.6, 85.6, 24], col: 'white', o: { r: 14, grille: 'dots', logo: 'green' } },
  C040: { name: '클라우드 비전 아웃도어 카메라', model: 'LS259', a: 'bullet', size: [70, 70, 184], col: 'white', o: { antenna: true, bracket: true } },
  C047: { name: '클라우드 도어벨', model: 'E12', a: 'slab', size: [70, 146, 23], col: 'alu', o: { r: 8, split: 0.5, bigLens: 38, button: [14, -36] } },
  C055: { name: '큐브 동작 감지 센서', model: 'LS150WH', a: 'puck', size: [38.4, 38.4, 22.4], col: 'white', o: { r: 5, bodyD: 14.6 } },
  C062: { name: '가스 감지 센서', model: 'LS086WH', a: 'puck', size: [71, 71, 32], col: 'white', o: { r: 10, grille: 'dots', inset: 50, led: 'green' } },
  C069: { name: '큐브 환경 감지 센서', model: 'LS091WH', a: 'puck', size: [38.4, 38.4, 16.2], col: 'white', o: { r: 5, lcd: [30, 22] } },
  C091: { name: '2채널 디머 컨트롤러 (0-10V)', model: 'LS255', a: 'boxDev', size: [150, 28, 40], col: 'white', o: { ends: 'terminal', label: true } },
  X09: { name: '전기정 (EM락)', model: '', a: 'boxDev', size: [250, 28, 45], col: 'alu', o: { ends: 'none' } },
  X10: { name: '퇴실 버튼', model: '', a: 'wallPanel', size: [86, 86, 25], col: 'alu', o: { prot: 5, plate: 2, r: 3, knob: [28, 3, 0], knobMat: 'green' } },
  X12: { name: '스마트 전자라벨 (병실 이름표)', model: '', a: 'wallPanel', size: [170, 110, 10], col: 'white', o: { r: 4, face: 'glass', screen: [150, 90, 0, 0], screenMat: 'lcd' } },
  X13: { name: '객실 카드키 홀더', model: '', a: 'wallPanel', size: [86, 120, 30], col: 'graphite', o: { prot: 10, r: 4, dots: 1, dotsY: 30 } },
  X01: { name: '3in1 화재감지 카메라', model: '', a: 'bullet', size: [110, 110, 260], col: 'white', o: { triple: true, bracket: true } },
  X02: { name: 'CCTV 돔 카메라', model: '', a: 'domeCam', size: [110, 110, 85], col: 'white' },
  X04: { name: '무인 키오스크', model: '', a: 'kiosk', size: [450, 1550, 400], col: 'white' },
  X05: { name: '신용카드 출입통제기', model: '', a: 'cardTerminal', size: [90, 180, 45], col: 'graphite' },
  X06: { name: '예약·재실 현황판 태블릿', model: '', a: 'wallPanel', size: [250, 165, 12], col: 'black', o: { r: 8, face: 'glass', screen: [222, 139, 0, 0] } },
  X11: { name: '55인치 DID 대시보드', model: '', a: 'wallPanel', size: [1230, 710, 40], col: 'black', o: { r: 6, face: 'glass', screen: [1210, 680, 0, 5] } },
} satisfies Record<string, Spec>;

export type CatId = keyof typeof CATALOG;
/** 항목마다 리터럴 타입이 달라 o 같은 선택 필드를 바로 못 읽는다 — Spec으로 넓혀 꺼낸다. */
export const spec = (id: CatId): Spec => CATALOG[id];

/**
 * 장비 앞면이 향하는 쪽. +x·-x·+z·-z는 벽(또는 바닥·책상 위에 세움), dn은 천장(앞면이 아래), up은 책상 위에 눕힘.
 * at은 부착면 위의 점: 벽은 벽면, 천장은 천장면, 바닥·책상은 윗면. 불릿 카메라만 본체 중심(브라켓이 뒤로 0.8L).
 * k는 시나리오가 그 장비를 가리킬 때 쓰는 이름.
 */
export type Face = '+x' | '-x' | '+z' | '-z' | 'dn' | 'up';
export type Device = { s: SolKey; id: CatId; n: string; at: [number, number, number]; f: Face; tilt?: number; k?: string };

/** 층 안 모형 종류 — 솔루션마다 공간이 다르다. */
export type FloorKind =
  | 'parking' | 'lobby' | 'shop' | 'kids' | 'sports' | 'comm' | 'edu' | 'access' | 'power'
  | 'air' | 'meet' | 'relax' | 'copilot' | 'care' | 'hotel' | 'home' | 'roof';

/** 사람 자세·동작 */
export type Pose = 'stand' | 'sit' | 'type' | 'recline' | 'lie' | 'fallen' | 'reach' | 'phone' | 'raise' | 'kneel';
export type Anim = 'none' | 'jog' | 'gx' | 'swing' | 'bounce' | 'talk';
/**
 * 층에 있는 사람. at = [x, z] 엉덩이 위치, face = 바라보는 쪽(도: 0 = +z, 90 = +x, 180 = -z, -90 = -x),
 * y = 딛고 있는 면의 높이(침대 위면 매트리스 높이). look = 옷 색 묶음(people.ts LOOKS).
 */
export type ActorDef = { k: string; at: [number, number]; face?: number; pose?: Pose; y?: number; kid?: boolean; look?: string; hide?: boolean; anim?: Anim };
/** 시나리오 한 단계에서 사람에게 시키는 일. go = 거쳐 갈 점들, 도착하면 face·pose. hide = 도착하면 사라짐(엘리베이터 등). */
export type Act = {
  k: string; go?: [number, number][]; at?: [number, number]; face?: number; pose?: Pose; y?: number; anim?: Anim;
  show?: boolean; hide?: boolean; run?: boolean;
};
/** 패널에 띄우는 앱·웹 화면 한 장 */
export type Ui = { app: string; title: string; lines?: string[]; tone?: 'ok' | 'warn' | 'alert' | 'info'; btn?: string };
/** 단계 안에서 몇 초 뒤에 일어나는 일(문 닫힘 등) */
export type Later = { at: number; acts?: Act[]; set?: Record<string, number>; scr?: Record<string, string>; say?: [string, string][] };
export type Step = {
  t: string; d?: string; dur?: number; acts?: Act[]; set?: Record<string, number>; scr?: Record<string, string>;
  /** 이 단계에서 일하는 장비(k) — 구슬이 커지고 이름표가 붙는다 */
  dev?: string[];
  /** 말풍선 [사람 k 또는 'dev:장비 k', 글] */
  say?: [string, string][];
  ui?: Ui; later?: Later[];
};
export type Scenario = { n: string; init?: { acts?: Act[]; set?: Record<string, number>; scr?: Record<string, string> }; steps: Step[] };
export type Floor = {
  lv: string; nm: string; kind: FloorKind; s: SolKey[];
  /** 한 줄 소개(제안서 문구 요약) */
  lead: string;
  d: Device[]; people: ActorDef[]; sc: Scenario[];
};
