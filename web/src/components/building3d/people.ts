import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ActorDef, Anim, Pose } from '@/lib/smart-building';

/**
 * 사람 — 머리(머리 모양별)·몸통(남녀 × 윗옷/재킷)·위팔·아래팔+손·허벅지(바지/치마)·정강이(바지/맨다리)·신발을
 * 건물 전체에서 모양마다 InstancedMesh 하나씩으로 그린다(사람이 몇 명이든 그리기 호출 ≤ 18번). 매 프레임 보이는 사람만 앞에서부터 채운다.
 * 조각마다 인스턴스 색 셋(A·B·C)을 받고 꼭짓점의 색 번호로 골라 칠한다 — 셔츠·바지·재킷, 피부·머리카락·모자, 갑피·밑창.
 * 관절 각도로 자세를 잡고, 자세가 바뀌면 각도를 보간해 자연스럽게 옮긴다.
 */

type PoseVec = {
  hip: number; tilt: number; lean: number; thL: number; thR: number; shL: number; shR: number;
  arL: number; arR: number; elL: number; elR: number; spread: number; pro: number; nod: number; look: number;
};
const KEYS = ['hip', 'tilt', 'lean', 'thL', 'thR', 'shL', 'shR', 'arL', 'arR', 'elL', 'elR', 'spread', 'pro', 'nod', 'look'] as const;
const P = (o: Partial<PoseVec>): PoseVec => ({
  hip: 0.92, tilt: 0, lean: 0, thL: 0, thR: 0, shL: 0, shR: 0, arL: 0.04, arR: 0.04, elL: -0.16, elR: -0.16, spread: 0.1, pro: 0.1, nod: 0, look: 0, ...o,
});
// 의자 윗면 0.52 — 엉덩이 관절은 그보다 8cm 위, 정강이를 세우면 발이 바닥에 닿는다.
const SIT = { hip: 0.6, thL: -1.36, thR: -1.36, shL: 1.3, shR: 1.3 };
const POSES: Record<Pose, PoseVec> = {
  stand: P({}),
  sit: P({ ...SIT, lean: -0.05, arL: -0.3, arR: -0.3, elL: -1.0, elR: -1.0, pro: 0.9, spread: 0.06 }),
  type: P({ ...SIT, lean: 0.12, arL: -0.42, arR: -0.42, elL: -1.12, elR: -1.12, pro: 1.45, spread: 0.05, nod: 0.08 }),
  recline: P({ hip: 0.5, tilt: -0.8, thL: -0.9, thR: -0.9, shL: 0.5, shR: 0.5, arL: -0.15, arR: -0.15, elL: -0.5, elR: -0.5, pro: 0.8, nod: 0.4 }),
  // 누운 자세 — 몸 전체를 엉덩이 축으로 눕힌다. y(바닥면 높이)에 침대 윗면을 준다.
  lie: P({ hip: 0.12, tilt: -Math.PI / 2, arL: 0.06, arR: 0.06, elL: -0.15, elR: -0.15, nod: 0.12 }),
  fallen: P({ hip: 0.13, tilt: Math.PI / 2 - 0.08, thL: 0.15, shL: 0.7, arL: -2.7, arR: -0.5, elL: -0.4, elR: -0.6, nod: -0.25, look: 1.1 }),
  reach: P({ arR: -1.2, elR: -0.4, pro: 0.6, lean: 0.03 }),
  phone: P({ arL: -0.32, arR: -0.38, elL: -1.5, elR: -1.4, spread: -0.12, pro: 0.5, nod: 0.45 }),
  raise: P({ arR: -2.85, elR: -0.25 }),
  // 한쪽 무릎 꿇기 — 앞다리는 허벅지 수평·정강이 수직, 뒷무릎은 바닥에
  kneel: P({ hip: 0.5, thL: -1.57, shL: 1.57, thR: -0.05, shR: 1.6, lean: 0.3, arR: -0.9, arL: -0.6, elL: -0.4, elR: -0.3, nod: 0.35 }),
};

type Hair = 'bald' | 'short' | 'long' | 'pony' | 'bun' | 'cap';
/** f = 여자일 확률, skirt = 여자가 치마를 입을 확률, gown = 누구나 무릎 길이 가운 */
type Look = {
  top: number; bottom: number; outer?: number; shoe: number; sole: number; sock?: number;
  f: number; skirt?: number; gown?: boolean; short?: boolean; hair?: number; hat?: number; style?: Hair; legs?: number; bald?: boolean;
};
const LOOKS: Record<string, Look> = {
  suit: { top: 0xf0f2f5, outer: 0x2b3a55, bottom: 0x252a33, shoe: 0x1a1716, sole: 0x0e0d0c, f: 0.25, skirt: 0.5 },
  suit2: { top: 0xdde6f0, outer: 0x3a3f47, bottom: 0x2f3238, shoe: 0x4a2e1e, sole: 0x161210, f: 0.35, skirt: 0.5 },
  shirt: { top: 0xe9edf2, bottom: 0x323a46, shoe: 0x1d1a18, sole: 0x2a2a2a, f: 0.3, skirt: 0.4 },
  casual: { top: 0x2f8f9d, bottom: 0x3b4b63, shoe: 0xf2f2ee, sole: 0x3a3a3a, sock: 0xf2f2f0, f: 0.4, short: true },
  casual2: { top: 0xd9a13b, bottom: 0x2e3440, shoe: 0x3a2d24, sole: 0xe8e2d6, f: 0.5 },
  casual3: { top: 0xb24a4a, bottom: 0x4a5a70, shoe: 0x2b2f3a, sole: 0xf2f2f0, f: 0.4, short: true },
  casual4: { top: 0x6f7f5a, bottom: 0x2e2f33, shoe: 0x4a3a2c, sole: 0x1a1a1a, f: 0.3 },
  pink: { top: 0xe7a2b4, bottom: 0xe9e4da, shoe: 0x8a5a4a, sole: 0x2a1d16, f: 1, skirt: 1 },
  guard: { top: 0xc9d6e6, outer: 0x1f3352, bottom: 0x1a2333, shoe: 0x111111, sole: 0x080808, f: 0, hat: 0x1a2333, style: 'cap' },
  nurse: { top: 0x8fd0cf, bottom: 0x8fd0cf, shoe: 0xf4f4f2, sole: 0xcfcfcf, sock: 0xf4f4f2, f: 0.85, short: true, style: 'bun' },
  patient: { top: 0xbfd5ea, bottom: 0xbfd5ea, shoe: 0x9fb6cc, sole: 0xe8e8e8, f: 0.4, gown: true, short: true, hair: 0x8d8780, bald: true },
  delivery: { top: 0x9a6a3a, bottom: 0x3a3226, shoe: 0x2a2622, sole: 0xe0dcd4, f: 0, short: true, hat: 0x7a4f28, style: 'cap' },
  staff: { top: 0x28b8c5, bottom: 0x2a2d33, shoe: 0x1d1a18, sole: 0xe8e8e8, f: 0.5 },
  house: { top: 0x8a8f98, bottom: 0x3a3f47, shoe: 0x3a3330, sole: 0x1a1a1a, f: 0.5 },
  sport: { top: 0xf2f2f0, bottom: 0x23466e, shoe: 0xe8562f, sole: 0xf2f2f0, sock: 0xf2f2f0, f: 0.3, short: true },
  sport2: { top: 0xe8562f, bottom: 0x22262e, shoe: 0xf2f2f0, sole: 0xe8562f, sock: 0xf2f2f0, f: 0.8, short: true, style: 'pony' },
  kid: { top: 0xf5c33b, bottom: 0x4f8ff0, shoe: 0xe23b3b, sole: 0xf2f2f0, sock: 0xf2f2f0, f: 0, short: true },
  kid2: { top: 0xef6f8e, bottom: 0xef6f8e, shoe: 0xd94a6a, sole: 0xf2f2f0, f: 1, skirt: 1, legs: 0xf2f2f0, short: true, style: 'pony' },
  kid3: { top: 0x58b86a, bottom: 0x23466e, shoe: 0x23466e, sole: 0xf2f2f0, sock: 0xf2f2f0, f: 0, short: true },
  senior: { top: 0x9b8d7a, bottom: 0x4a4a4a, shoe: 0x2a1d16, sole: 0x161210, f: 0.5, hair: 0xbdb7ae, bald: true },
};
const SKIN = [0xf0d2bc, 0xe8c4a2, 0xe3bb98, 0xd9ab84, 0xc99872, 0xa8785a];
const HAIRS = [0x1b1714, 0x221b16, 0x2e231b, 0x3d2c20, 0x55392a];

export type Person = {
  k: string;
  floor: THREE.Object3D;
  x: number; z: number; yaw: number; y: number; yGoal: number;
  p: PoseVec; goal: PoseVec; pose: Pose; anim: Anim;
  path: [number, number][]; face: number | null; run: boolean; hideAfter: boolean;
  vis: boolean; kid: number; ph: number; walk: number; t0: number;
  /** 체형(남/여)·키 배율 */
  sex: 'm' | 'f'; sc: number;
};

// ---------- 모양 ----------
const TAU = Math.PI * 2;
/** 단면 고리 [높이 y, 반폭 rx, 반깊이 rz, 앞뒤 중심 cz, 색 번호(0=A 1=B 2=C)] */
type Ring = [y: number, rx: number, rz: number, cz?: number, t?: number];
/** 꼭짓점마다 색 번호·음영을 바꾼다(V넥·넥타이·벨트·겨드랑이 그늘). */
type Brush = (x: number, y: number, z: number, t: number) => [number, number] | void;

/** 고리를 이어 붙인 닫힌 관 — 몸통·팔다리·머리·신발을 단면표로 깎는다. n은 단면의 각진 정도, f>1이면 앞쪽에 꼭짓점을 모은다. */
function loft(rings: Ring[], seg = 12, n = 2, brush?: Brush, f = 1) {
  const pos: number[] = [], tone: number[] = [], col: number[] = [], idx: number[] = [];
  const add = (x: number, y: number, z: number, t: number) => {
    const [tt, s] = brush?.(x, y, z, t) ?? [t, 1];
    pos.push(x, y, z);
    tone.push(+(tt === 1), +(tt === 2));
    col.push(s, s, s);
  };
  const pw = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / n);
  for (const [y, rx, rz, cz = 0, t = 0] of rings)
    for (let k = 0; k < seg; k++) {
      const u = (k / seg) * 2 - 1, a = Math.PI * Math.sign(u) * Math.abs(u) ** f;
      add(rx * pw(Math.sin(a)), y, cz + rz * pw(Math.cos(a)), t);
    }
  const L = rings.length;
  for (let i = 0; i < L - 1; i++)
    for (let k = 0; k < seg; k++) {
      const a = i * seg + k, b = i * seg + ((k + 1) % seg);
      idx.push(a, b, a + seg, b, b + seg, a + seg);
    }
  const [y0, , , c0 = 0, t0 = 0] = rings[0], [y1, , , c1 = 0, t1 = 0] = rings[L - 1];
  const bot = pos.length / 3;
  add(0, y0, c0, t0);
  add(0, y1, c1, t1);
  for (let k = 0; k < seg; k++) {
    idx.push(bot, (k + 1) % seg, k);
    idx.push(bot + 1, (L - 1) * seg + k, (L - 1) * seg + ((k + 1) % seg));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('tone', new THREE.Float32BufferAttribute(tone, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** 기본 도형에 색 번호·음영을 붙인다(loft와 합칠 수 있게). */
function dab(g: THREE.BufferGeometry, t = 0, s = 1) {
  g.deleteAttribute('uv');
  const n = g.attributes.position.count;
  g.setAttribute('tone', new THREE.Float32BufferAttribute(new Array(n * 2).fill(0).map((_, i) => (i % 2 ? +(t === 2) : +(t === 1))), 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n * 3).fill(s), 3));
  return g;
}
const ball = (sx: number, sy: number, sz: number, x: number, y: number, z: number, t = 0, s = 1, w = 10, h = 8) =>
  dab(new THREE.SphereGeometry(1, w, h).scale(sx, sy, sz).translate(x, y, z), t, s);
/** 머리카락 덮개 — 구 윗부분을 뒤로 기울여 이마선은 높고 뒷목은 낮게 */
const scalp = (sx: number, sy: number, sz: number, tilt = -0.76, cap = 1.79, t = 1) =>
  dab(new THREE.SphereGeometry(1, 22, 12, 0, TAU, 0, cap).rotateX(tilt).scale(sx, sy, sz).translate(0, 0.195, -0.006), t);

// 몸통(엉덩이 관절 높이 = 0). 아래쪽 1번 색(바지·치마), 위쪽 0번 색(윗옷).
// 가랑이 아래 앞면은 허벅지 앞면보다 확실히 뒤에 — 두 면이 겹쳐 톱니처럼 깨지지 않게
const TORSO_M: Ring[] = [
  [-0.085, 0.05, 0.04, -0.03, 1], [-0.07, 0.1, 0.07, -0.03, 1], [-0.03, 0.155, 0.095, -0.032, 1], [0.03, 0.168, 0.112, -0.022, 1],
  [0.09, 0.16, 0.102, -0.012, 1], [0.13, 0.152, 0.097, -0.002, 1], [0.13, 0.156, 0.1, -0.002, 0], [0.17, 0.148, 0.097, 0.003, 0],
  [0.24, 0.152, 0.102, 0.01, 0], [0.32, 0.158, 0.11, 0.016, 0], [0.39, 0.166, 0.108, 0.012, 0], [0.44, 0.175, 0.098, 0.002, 0],
  [0.475, 0.167, 0.084, -0.008, 0], [0.503, 0.122, 0.068, -0.012, 0], [0.523, 0.07, 0.058, -0.01, 0], [0.545, 0.056, 0.052, -0.008, 0],
];
const TORSO_F: Ring[] = [
  [-0.085, 0.05, 0.04, -0.034, 1], [-0.07, 0.104, 0.075, -0.036, 1], [-0.03, 0.16, 0.1, -0.038, 1], [0.03, 0.17, 0.115, -0.032, 1],
  [0.1, 0.148, 0.098, -0.016, 1], [0.16, 0.126, 0.088, -0.004, 1], [0.16, 0.13, 0.091, -0.004, 0], [0.2, 0.122, 0.085, 0, 0],
  [0.26, 0.132, 0.09, 0.006, 0], [0.3, 0.142, 0.108, 0.026, 0], [0.35, 0.146, 0.11, 0.026, 0], [0.39, 0.148, 0.094, 0.008, 0],
  [0.425, 0.152, 0.082, -0.002, 0], [0.452, 0.142, 0.07, -0.008, 0], [0.478, 0.095, 0.056, -0.008, 0], [0.5, 0.05, 0.046, -0.006, 0],
];
/** 재킷 — 엉덩이를 덮는 밑단(살짝 들뜬 단)부터 위를 C색으로 한 겹 키운다. */
const jacket = (rs: Ring[]): Ring[] =>
  rs.flatMap(([y, a, b, c = 0], i): Ring[] => {
    if (y < -0.03) return [[y, a, b, c, 1]];
    if (y === -0.03) return [[y, a, b, c, 1], [y, a + 0.016, b + 0.016, c, 2]];
    const nx = rs[i + 1];
    if (nx?.[0] === y) return [];
    // 가슴은 고리를 촘촘히 — V깃·넥타이 경계가 계단지지 않게
    if (!nx || y < 0.15) return [[y, a + 0.012, b + 0.014, c, 2]];
    const [ny, na, nb, nc = 0] = nx, l = (v: number, w: number, u: number) => v + (w - v) * u;
    return [0, 1 / 3, 2 / 3].map((u): Ring => [l(y, ny, u), l(a, na, u) + 0.012, l(b, nb, u) + 0.014, l(c, nc, u), 2]);
  });
/** 윗옷 — 겨드랑이 그늘, 깃 */
const shirtBrush: Brush = (x, y, z, t) => {
  if (y > 0.28 && y < 0.43 && Math.abs(x) > 0.12) return [t, 0.84];
  if (y > 0.515) return [t, 0.9];
};
/** 재킷 — 앞섶 V로 셔츠(A)가 보이고, 남자는 넥타이(B색), 라펠 접힘 그늘 */
const jacketBrush = (tie: boolean): Brush => (x, y, z, t) => {
  if (t !== 2) return;
  if (z > 0.02 && y > 0.17) {
    const h = (y - 0.24) * 0.5, ax = Math.abs(x);
    if (ax < h) return tie && ax < 0.01 + (y > 0.47 ? 0.005 : 0) && y < 0.53 ? [1, 0.85] : [0, y > 0.5 ? 0.92 : 1];
    if (ax < h + 0.02 && y > 0.22) return [2, 0.66];
  }
  if (y > 0.28 && y < 0.43 && Math.abs(x) > 0.13) return [2, 0.84];
};

// 위팔(어깨 관절 = 0, 팔꿈치 -0.29). 반소매 단 아래는 1번 색(맨살, 긴소매면 B=A)
const UA = 0.29;
const UARM: Ring[] = [
  [-0.305, 0.022, 0.022, 0, 1], [-0.29, 0.038, 0.04, 0, 1], [-0.2, 0.042, 0.046, 0.002, 1], [-0.14, 0.046, 0.049, 0.003, 1],
  [-0.14, 0.049, 0.052, 0.003, 0], [-0.06, 0.047, 0.05, 0.002, 0], [0, 0.043, 0.045, 0, 0], [0.022, 0.032, 0.034, -0.004, 0], [0.036, 0.012, 0.014, -0.004, 0],
];
// 아래팔 + 손(손목 -0.255, 손끝 -0.435). 손은 옆으로 납작 — 손바닥이 허벅지를 본다.
const FARM: Ring[] = [
  [-0.432, 0.008, 0.018, 0.004, 1], [-0.422, 0.012, 0.033, 0.004, 1], [-0.395, 0.013, 0.042, 0.002, 1], [-0.32, 0.0165, 0.045, 0, 1],
  [-0.28, 0.019, 0.04, 0, 1], [-0.255, 0.022, 0.03, 0, 1], [-0.24, 0.028, 0.032, 0, 0], [-0.15, 0.033, 0.037, 0, 0],
  [-0.05, 0.04, 0.043, 0.002, 0], [0, 0.04, 0.042, 0, 0], [0.03, 0.022, 0.024, 0, 0],
];
// 허벅지(엉덩이 관절 = 0, 무릎 -0.42) · 정강이(무릎 = 0, 발목 -0.43) · 발목 높이 0.07
const TH = 0.42, SH = 0.43, ANK = 0.07;
const THIGH: Ring[] = [
  [-0.445, 0.045, 0.045, 0.006], [-0.42, 0.055, 0.058, 0.01], [-0.34, 0.06, 0.064, 0.008], [-0.2, 0.072, 0.078, 0.004],
  [-0.08, 0.08, 0.085, 0], [0, 0.076, 0.08, -0.008], [0.045, 0.058, 0.062, -0.01], [0.075, 0.03, 0.034, -0.01],
];
// 치마 반쪽 — 허벅지마다 하나씩 달아 앉으면 무릎 쪽으로 같이 눕는다(가운데에서 겹친다)
const SKIRT: Ring[] = [
  [-0.3, 0.09, 0.09, 0.01], [-0.3, 0.15, 0.14, 0.01], [-0.2, 0.135, 0.126, 0.008], [-0.08, 0.115, 0.108, 0.004], [0.02, 0.1, 0.098, 0], [0.07, 0.07, 0.075, 0], [0.09, 0.03, 0.03, 0],
];
const SHIN_P: Ring[] = [
  [-0.455, 0.024, 0.026, 0, 1], [-0.43, 0.03, 0.033, 0, 1], [-0.41, 0.034, 0.036, 0, 1], [-0.41, 0.05, 0.054, 0.006, 0],
  [-0.3, 0.049, 0.053, 0.003, 0], [-0.15, 0.054, 0.06, -0.008, 0], [-0.04, 0.054, 0.058, -0.004, 0], [0, 0.054, 0.058, 0.002, 0], [0.035, 0.03, 0.03, 0.008, 0],
];
const SHIN_L: Ring[] = [
  [-0.455, 0.022, 0.024], [-0.42, 0.027, 0.03], [-0.34, 0.033, 0.036, -0.004], [-0.2, 0.046, 0.052, -0.012], [-0.08, 0.046, 0.05, -0.006], [0, 0.048, 0.052, 0.002], [0.035, 0.028, 0.028, 0.008],
];
// 신발 — [앞뒤, 반폭, 반높이, 발목 아래 깊이]로 깎아 앞으로 눕힌다. 밑창은 B색.
const SHOE: Ring[] = [
  [-0.07, 0.022, 0.025, 0.045], [-0.06, 0.036, 0.038, 0.04], [-0.03, 0.042, 0.048, 0.03], [0.02, 0.045, 0.045, 0.035],
  [0.07, 0.047, 0.034, 0.045], [0.12, 0.045, 0.026, 0.05], [0.16, 0.038, 0.02, 0.053], [0.185, 0.024, 0.014, 0.056], [0.195, 0.01, 0.007, 0.058],
];
const SOLE: Ring[] = [
  [-0.076, 0.02, 0.008, 0.064, 1], [-0.07, 0.04, 0.009, 0.064, 1], [0, 0.048, 0.009, 0.064, 1], [0.08, 0.051, 0.009, 0.063, 1],
  [0.16, 0.043, 0.009, 0.062, 1], [0.195, 0.028, 0.008, 0.061, 1], [0.206, 0.01, 0.006, 0.06, 1],
];
// 머리(목 아래 = 0 — 몸통 깃 속에서 시작, 턱 0.094, 눈 0.185, 정수리 0.3)
const HEAD: Ring[] = [
  [-0.03, 0.05, 0.052, -0.004], [0.06, 0.046, 0.05, -0.006], [0.083, 0.05, 0.056, -0.004], [0.094, 0.06, 0.074, 0.014],
  [0.112, 0.068, 0.088, 0.014], [0.145, 0.074, 0.096, 0.01], [0.18, 0.077, 0.099, 0.005], [0.205, 0.078, 0.099, 0],
  [0.24, 0.072, 0.092, -0.007], [0.265, 0.06, 0.078, -0.011], [0.285, 0.04, 0.055, -0.013], [0.298, 0.014, 0.02, -0.013],
];
const HAIR_LONG: Ring[] = [
  [0, 0.07, 0.04, -0.07, 1], [0.02, 0.094, 0.058, -0.056, 1], [0.08, 0.1, 0.075, -0.045, 1], [0.14, 0.097, 0.09, -0.032, 1],
  [0.2, 0.093, 0.105, -0.018, 1], [0.24, 0.085, 0.104, -0.012, 1], [0.27, 0.06, 0.08, -0.01, 1],
];
const TAIL: Ring[] = [
  [-0.02, 0.006, 0.006, -0.118, 1], [0, 0.016, 0.014, -0.12, 1], [0.06, 0.03, 0.026, -0.128, 1], [0.13, 0.034, 0.03, -0.128, 1],
  [0.18, 0.026, 0.024, -0.12, 1], [0.2, 0.024, 0.022, -0.116, 1], [0.215, 0.018, 0.016, -0.108, 1],
];

function face() {
  return [
    loft(HEAD, 20, 2, (x, y) => (y < 0.09 ? [0, 0.82] : undefined), 1.3),
    ...[-1, 1].flatMap((s) => [
      ball(0.0105, 0.0105, 0.0105, s * 0.031, 0.185, 0.088, 0, 0.12, 8, 6), // 눈
      dab(new THREE.BoxGeometry(0.03, 0.006, 0.008).rotateZ(-s * 0.1).translate(s * 0.032, 0.2, 0.094), 1), // 눈썹
      ball(0.011, 0.027, 0.019, s * 0.077, 0.172, -0.006, 0, 0.9, 8, 6), // 귀
    ]),
    ball(0.011, 0.024, 0.016, 0, 0.156, 0.098, 0, 0.97, 8, 6), // 코
    dab(new THREE.BoxGeometry(0.024, 0.005, 0.006).translate(0, 0.122, 0.099), 0, 0.55), // 입
  ];
}
const HAIRCUT: Record<Hair, () => THREE.BufferGeometry[]> = {
  // 정수리가 빈 대머리 — 옆·뒤 머리띠만
  bald: () => [dab(new THREE.SphereGeometry(1, 20, 4, Math.PI / 2 + 1.2, TAU - 2.4, 1.25, 0.6).rotateX(-0.45).scale(0.086, 0.115, 0.112).translate(0, 0.195, -0.006), 1)],
  short: () => [scalp(0.089, 0.12, 0.115)],
  long: () => [scalp(0.09, 0.118, 0.115, -0.7, 1.75), loft(HAIR_LONG, 16)],
  pony: () => [scalp(0.088, 0.116, 0.113, -0.7, 1.75), loft(TAIL, 10, 2, (x, y, z, t) => (y > 0.19 && y < 0.205 ? [t, 0.5] : undefined))],
  bun: () => [scalp(0.088, 0.116, 0.113, -0.7, 1.75), ball(0.042, 0.036, 0.038, 0, 0.245, -0.1, 1)],
  cap: () => [
    scalp(0.086, 0.112, 0.11),
    dab(new THREE.SphereGeometry(1, 22, 8, 0, TAU, 0, 1.6).rotateX(-0.25).scale(0.091, 0.1, 0.114).translate(0, 0.222, -0.006), 2),
    dab(new THREE.CylinderGeometry(0.074, 0.074, 0.008, 16, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 0.9).rotateX(0.25).translate(0, 0.24, 0.085), 2, 0.8),
  ],
};
const GEO = {
  head: (h: Hair) => mergeGeometries([...face(), ...HAIRCUT[h]()]),
  torso: (v: string) => {
    const f = v[0] === 'f', base = f ? TORSO_F : TORSO_M;
    return v[1] === 'J' ? loft(jacket(base), 28, 2.4, jacketBrush(!f), 1.6) : loft(base, 28, 2.4, shirtBrush, 1.6);
  },
  ua: () => loft(UARM, 12),
  fa: () => mergeGeometries([loft(FARM, 12), dab(new THREE.CapsuleGeometry(0.0105, 0.04, 2, 6).rotateX(-0.45).translate(0, -0.3, 0.036), 1)]),
  th: (v: string) => (v === 'skirt' ? mergeGeometries([loft(THIGH, 12, 2, () => [1, 1]), loft(SKIRT, 16, 3)]) : loft(THIGH, 12)),
  sn: (v: string) => loft(v === 'leg' ? SHIN_L : SHIN_P, 12),
  ft: () => mergeGeometries([loft(SHOE, 12, 3), loft(SOLE, 12, 3)].map((g) => g.rotateX(Math.PI / 2))),
};
type Slot = keyof typeof GEO;
const SLOTS: Slot[] = ['head', 'torso', 'ua', 'fa', 'th', 'sn', 'ft'];
/** 팔·다리·신발은 사람마다 두 개씩 */
const PER: Record<Slot, number> = { head: 1, torso: 1, ua: 2, fa: 2, th: 2, sn: 2, ft: 2 };

// 체형 — 어깨 관절 x·y, 목 높이, 엉덩이 관절 x, 팔·다리 굵기
const BODY = {
  m: { shX: 0.19, shY: 0.435, nkY: 0.512, hipX: 0.09, arm: 1, leg: 1 },
  f: { shX: 0.163, shY: 0.41, nkY: 0.485, hipX: 0.092, arm: 0.86, leg: 0.93 },
};
/** 다리를 편 만큼의 높이(엉덩이 관절~발바닥) — 걸을 때 디딘 발이 바닥에 붙게 골반 높이를 맞춘다. */
const ext = (th: number, sh: number) => TH * Math.cos(th) + SH * Math.cos(th + sh) + ANK;
const rnd = (i: number, s: number) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

type Part = { m: THREE.InstancedMesh; a: THREE.InstancedBufferAttribute; b: THREE.InstancedBufferAttribute; c: THREE.InstancedBufferAttribute; n: number };

export function createCrowd(list: { floor: THREE.Object3D; def: ActorDef }[]) {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.74, vertexColors: true });
  // 인스턴스 색 A(instanceColor)·B·C를 꼭짓점 색 번호(tone)로 섞고, 꼭짓점 음영(color)을 곱한다.
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 tone;\nattribute vec3 col2;\nattribute vec3 col3;')
      .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = mix(mix(instanceColor.rgb, col2, tone.x), col3, tone.y) * color.rgb;');
  };

  // 사람마다 조각별 모양·색을 먼저 정하고, 모양별 사용자 수만큼 InstancedMesh를 만든다.
  const C = (h: number) => new THREE.Color(h);
  const plans = list.map(({ def }, i) => {
    const L = LOOKS[def.look ?? ''] ?? Object.values(LOOKS)[i % 8];
    const fem = rnd(i, 1) < L.f;
    const skirt = L.gown || (fem && rnd(i, 2) < (L.skirt ?? 0));
    const hair: Hair = L.style ?? (fem ? (['long', 'pony', 'bun'] as const)[Math.floor(rnd(i, 3) * 3)] : L.bald && !fem && rnd(i, 3) < 0.5 ? 'bald' : 'short');
    const skin = SKIN[Math.floor(rnd(i, 4) * SKIN.length)], hc = L.hair ?? HAIRS[Math.floor(rnd(i, 5) * HAIRS.length)];
    const sleeve = L.outer ?? L.top, legs = L.legs ?? skin, arm = L.short && !L.outer;
    const v: Record<Slot, string> = {
      head: hair, torso: (fem ? 'f' : 'm') + (L.outer ? 'J' : 'T'), ua: '', fa: '', th: skirt ? 'skirt' : 'pants', sn: skirt ? 'leg' : 'pants', ft: '',
    };
    const cols: Record<Slot, THREE.Color[]> = {
      head: [C(skin), C(hc), C(L.hat ?? hc)],
      torso: [C(L.top), C(L.bottom), C(sleeve)],
      ua: [C(sleeve), C(arm ? skin : sleeve), C(0)],
      fa: [C(arm ? skin : sleeve), C(skin), C(0)],
      th: [C(L.bottom), C(legs), C(0)],
      sn: skirt ? [C(legs), C(legs), C(0)] : [C(L.bottom), C(L.sock ?? 0x2b2b30), C(0)],
      ft: [C(L.shoe), C(L.sole), C(0)],
    };
    return { v, cols, sex: (fem ? 'f' : 'm') as 'm' | 'f', sc: (fem ? 0.95 : 1) * (1 + (rnd(i, 6) - 0.5) * 0.06) };
  });
  const parts = new Map<string, Part>();
  for (const s of SLOTS) {
    const use = new Map<string, number>();
    for (const pl of plans) use.set(pl.v[s], (use.get(pl.v[s]) ?? 0) + PER[s]);
    for (const [v, cnt] of use) {
      const g = (GEO[s] as (v: string) => THREE.BufferGeometry)(v);
      const ib = () => new THREE.InstancedBufferAttribute(new Float32Array(cnt * 3), 3);
      const b = ib(), c = ib();
      g.setAttribute('col2', b);
      g.setAttribute('col3', c);
      const m = new THREE.InstancedMesh(g, mat, cnt);
      m.instanceColor = ib();
      m.frustumCulled = false; // 사람이 층과 함께 움직여 경계 구가 계속 바뀐다
      m.castShadow = false;
      m.receiveShadow = true;
      m.count = 0;
      m.visible = false;
      parts.set(`${s}:${v}`, { m, a: m.instanceColor, b, c, n: 0 });
    }
  }
  // 발밑 그림자 — 가장자리가 번지는 원(그림자 지도는 사람을 그리지 않는다 — 매 프레임 그림자를 다시 굽지 않으려고)
  const N = 64, px = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) px.fill(Math.max(0, 1 - Math.hypot(x - N / 2 + 0.5, y - N / 2 + 0.5) / (N / 2)) ** 1.5 * 255, (y * N + x) * 4, (y * N + x) * 4 + 4);
  const blobTex = new THREE.DataTexture(px, N, N);
  blobTex.needsUpdate = true;
  const blob = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.85, 0.85).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42, alphaMap: blobTex, depthWrite: false }),
    Math.max(1, list.length),
  );
  blob.frustumCulled = false;

  const people: Person[] = list.map(({ floor, def }, i) => {
    const pose = def.pose ?? 'stand';
    return {
      k: def.k, floor,
      x: def.at[0], z: def.at[1], yaw: THREE.MathUtils.degToRad(def.face ?? 0), y: def.y ?? 0, yGoal: def.y ?? 0,
      p: { ...POSES[pose] }, goal: { ...POSES[pose] }, pose, anim: def.anim ?? 'none',
      path: [], face: null, run: false, hideAfter: false,
      vis: !def.hide, kid: def.kid ? 0.62 : 1, ph: i * 1.7, walk: 0, t0: i * 0.37,
      sex: plans[i].sex, sc: plans[i].sc,
    };
  });
  const slots = plans.map((pl) => SLOTS.map((s) => ({ pt: parts.get(`${s}:${pl.v[s]}`)!, c: pl.cols[s] })));

  // 매 프레임 쓰는 임시 행렬
  const m0 = new THREE.Matrix4(), pel = new THREE.Matrix4(), up = new THREE.Matrix4(), j1 = new THREE.Matrix4(), out = new THREE.Matrix4();
  const rm = new THREE.Matrix4(), tm = new THREE.Matrix4(), sm = new THREE.Matrix4(), eu = new THREE.Euler();
  const R = (x: number, y: number, z: number, o: THREE.EulerOrder = 'XYZ') => rm.makeRotationFromEuler(eu.set(x, y, z, o));
  const T = (x: number, y: number, z: number) => tm.makeTranslation(x, y, z);
  const S = (x: number, y = x, z = x) => sm.makeScale(x, y, z);
  const q = P({});
  let lastSig = '';

  /** 자세 바꾸기 — 걷는 중이면 도착한 뒤에 바뀐다. */
  function setPose(p: Person, pose: Pose) {
    p.pose = pose;
    Object.assign(p.goal, POSES[pose]);
  }

  function update(dt: number, t: number, shown: (floor: THREE.Object3D) => boolean) {
    const kk = Math.min(1, dt * 6);
    people.forEach((p) => {
      // 이동
      let moving = false;
      if (p.path.length) {
        const [tx, tz] = p.path[0];
        const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
        const sp = (p.run ? 2.6 : 1.25) * (p.kid < 1 ? 1.15 : 1) * dt;
        if (d <= sp) {
          p.x = tx;
          p.z = tz;
          p.path.shift();
          if (!p.path.length && p.hideAfter) p.vis = false;
        } else {
          p.x += (dx / d) * sp;
          p.z += (dz / d) * sp;
          moving = true;
          const want = Math.atan2(dx, dz);
          p.yaw += Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)) * Math.min(1, dt * 10);
          // 보폭에 맞춘 걸음 위상 — 다리가 짧은 아이·작은 사람은 더 잦게 걷는다
          p.ph += (sp * (p.run ? 3.4 : 4.4)) / (p.kid * p.sc);
        }
      } else if (p.face !== null) {
        p.yaw += Math.atan2(Math.sin(p.face - p.yaw), Math.cos(p.face - p.yaw)) * Math.min(1, dt * 6);
      }
      p.walk += ((moving ? 1 : 0) - p.walk) * Math.min(1, dt * 8);
      // 걷는 동안은 선 자세로, 멈추면 목표 자세로
      const g = moving ? POSES.stand : p.goal;
      for (const k of KEYS) p.p[k] += (g[k] - p.p[k]) * kk;
      p.y += ((moving ? 0 : p.yGoal) - p.y) * kk;
    });

    const vis = people.map((p, i) => (p.vis && shown(p.floor) ? i : -1)).filter((i) => i >= 0);
    const sig = vis.join(), recolor = sig !== lastSig;
    lastSig = sig;
    for (const pt of parts.values()) pt.n = 0;
    let nb = 0;
    const put = (i: number, s: number, m: THREE.Matrix4) => {
      const { pt, c } = slots[i][s];
      pt.m.setMatrixAt(pt.n, m);
      if (recolor) {
        pt.a.setXYZ(pt.n, c[0].r, c[0].g, c[0].b);
        pt.b.setXYZ(pt.n, c[1].r, c[1].g, c[1].b);
        pt.c.setXYZ(pt.n, c[2].r, c[2].g, c[2].b);
      }
      pt.n++;
    };

    for (const i of vis) {
      const p = people[i], b = BODY[p.sex], tt = t + p.t0;
      Object.assign(q, p.p);
      const upright = Math.abs(q.tilt) < 0.3 && q.hip > 0.8;
      const base = Math.max(ext(q.thL, q.shL), ext(q.thR, q.shR));
      let sway = 0, roll = 0, twist = 0, ctw = 0, abd = 0.03, legZ = 0;
      const toe = [0, 0];
      // 걷기·뛰기(러닝머신 jog도 같은 걸음): 보폭·무릎 굽힘·반대로 흔드는 팔·골반 비틀림·좌우 흔들림
      const jog = p.anim === 'jog' && p.walk < 0.5;
      const w = jog ? 1 : p.walk;
      if (w > 0.01) {
        const run = jog || p.run, ph = jog ? tt * 9 : p.ph, A = run ? 0.6 : 0.4;
        for (const j of [0, 1]) {
          const f = ph + j * Math.PI, s = Math.sin(f), sw = Math.max(0, Math.cos(f + 0.6)) ** 2;
          const th = -A * s - (run ? 0.2 : 0.02), kn = run ? 0.3 + 1.6 * sw : 0.06 + 0.95 * sw;
          const ar = (run ? 0.7 : 0.36) * s, el = run ? -1.45 - 0.25 * s : -0.2 - 0.25 * Math.max(0, -s);
          if (j) {
            q.thR += (th - q.thR) * w; q.shR += (kn - q.shR) * w; q.arR += (ar - q.arR) * w; q.elR += (el - q.elR) * w;
          } else {
            q.thL += (th - q.thL) * w; q.shL += (kn - q.shL) * w; q.arL += (ar - q.arL) * w; q.elL += (el - q.elL) * w;
          }
          // 뒤꿈치 들기(차고 나갈 때) · 앞꿈치 들기(디딜 때)
          toe[j] = (0.5 * Math.max(0, -s) - 0.2 * Math.max(0, s) * (1 - sw)) * w;
        }
        twist = (run ? 0.13 : 0.09) * Math.sin(ph) * w;
        ctw = -1.7 * twist;
        roll = (run ? 0.03 : 0.045) * Math.cos(ph) * w;
        sway = 0.018 * Math.cos(ph) * w;
        q.lean += (run ? 0.14 : 0.03) * w;
      } else if (upright && p.anim === 'none') {
        // 제자리: 몇 초마다 체중을 한쪽 다리로 옮기고, 쉬는 다리 무릎을 살짝 굽힌다. 고개도 천천히 둘러본다.
        const ws = Math.max(-1, Math.min(1, Math.sin(tt * 0.33) * 2.2));
        sway = 0.022 * ws;
        roll = 0.03 * ws;
        if (ws > 0) {
          q.shL += 0.14 * ws; q.thL -= 0.06 * ws;
        } else {
          q.shR -= 0.14 * ws; q.thR += 0.06 * ws;
        }
        q.look += 0.3 * Math.sin(tt * 0.29) * Math.sin(tt * 0.13 + 1.3);
        q.nod += 0.04 * Math.sin(tt * 0.21);
      } else if (p.anim === 'none') {
        q.look += 0.15 * Math.sin(tt * 0.23) * Math.sin(tt * 0.11 + 2);
        // 타자 — 손이 번갈아 까딱인다
        if (p.pose === 'type') {
          q.elL += 0.04 * Math.sin(tt * 11);
          q.elR += 0.04 * Math.sin(tt * 11 + 1.9);
        }
      }
      if (p.anim === 'gx') {
        const a = 0.5 + 0.5 * Math.sin(tt * 4.2);
        q.spread = 0.1 + 2.5 * a;
        q.elL = q.elR = -0.1;
        abd = 0.03 + 0.28 * a;
      }
      legZ = -sway / 0.9; // 골반이 옆으로 옮겨도 발은 제자리
      if (upright) q.hip += Math.max(ext(q.thL, q.shL), ext(q.thR, q.shR)) * Math.cos(abd) - base * Math.cos(0.03);
      if (p.anim === 'swing') {
        const s = Math.sin(tt * 5);
        q.arR = -1.6 - 1.1 * s;
        q.elR = -0.2;
        q.arL = -0.3;
        ctw = 0.35 * s;
      } else if (p.anim === 'bounce') {
        const h = Math.abs(Math.sin(tt * 5.5));
        q.arL = q.arR = -2.6;
        q.elL = q.elR = -0.2;
        q.hip += 0.22 * h;
        q.shL += 0.35 * h; q.shR += 0.35 * h; q.thL -= 0.2 * h; q.thR -= 0.2 * h;
      } else if (p.anim === 'talk') {
        q.arR = -0.55 - 0.3 * Math.sin(tt * 3.1);
        q.elR = -0.9 - 0.3 * Math.sin(tt * 1.7);
        q.pro = 0.6;
      }

      const fy = p.floor.position.y, sc = p.kid * p.sc, hs = p.kid < 1 ? 1.22 : 1; // 아이는 머리가 크다
      m0.makeRotationY(p.yaw).setPosition(p.x, fy + p.y, p.z).multiply(S(sc));
      pel.copy(m0).multiply(T(sway, q.hip, 0)).multiply(R(q.tilt, twist, roll));
      up.copy(pel).multiply(R(q.lean, ctw, -roll * 0.6));
      const br = 0.006 * Math.sin(tt * 1.7); // 숨쉬기
      put(i, 1, out.copy(up).multiply(S(1 + br, 1, 1 + br * 1.6)));
      put(i, 0, out.copy(up).multiply(T(0, b.nkY, -0.008)).multiply(R(q.nod - q.lean * 0.4, q.look - ctw * 0.8, 0)).multiply(S(hs)));
      const lying = Math.abs(q.tilt) > 1;
      for (const j of [0, 1]) {
        const side = j ? 1 : -1;
        const ar = j ? q.arR : q.arL, el = j ? q.elR : q.elL, th = j ? q.thR : q.thL, sh = j ? q.shR : q.shL;
        j1.copy(up).multiply(T(side * b.shX, b.shY, 0)).multiply(R(ar, 0, side * q.spread, 'ZXY'));
        put(i, 2, out.copy(j1).multiply(S(b.arm, 1, b.arm)));
        j1.multiply(T(0, -UA, 0)).multiply(R(el, -side * q.pro, 0));
        put(i, 3, out.copy(j1).multiply(S(b.arm, 1, b.arm)));
        j1.copy(pel).multiply(T(side * b.hipX, 0, 0)).multiply(R(th, 0, side * abd + legZ, 'ZXY'));
        put(i, 4, out.copy(j1).multiply(S(b.leg, 1, b.leg)));
        j1.multiply(T(0, -TH, 0)).multiply(R(sh, 0, 0));
        put(i, 5, out.copy(j1).multiply(S(b.leg, 1, b.leg)));
        // 발은 바닥과 나란히(누우면 발끝을 편다)
        j1.multiply(T(0, -SH, 0)).multiply(R(lying ? 0.9 : Math.max(-0.9, Math.min(0.9, -(th + sh))) + toe[j], 0, 0));
        put(i, 6, out.copy(j1).multiply(S(b.leg)));
      }
      // 서 있거나 걸을 때만 발밑 그림자(앉거나 누우면 가구 그늘에 묻힌다)
      if (upright) blob.setMatrixAt(nb++, out.makeScale(sc, 1, sc).setPosition(p.x, fy + p.y + 0.012, p.z));
    }
    for (const pt of parts.values()) {
      pt.m.count = pt.n;
      pt.m.visible = pt.n > 0;
      pt.m.instanceMatrix.needsUpdate = true;
      if (recolor) pt.a.needsUpdate = pt.b.needsUpdate = pt.c.needsUpdate = true;
    }
    blob.count = nb;
    blob.visible = nb > 0;
    blob.instanceMatrix.needsUpdate = true;
  }

  /** 말풍선 자리(머리 위) */
  function head(p: Person, v: THREE.Vector3) {
    const lying = Math.abs(p.p.tilt) > 1;
    return v.set(p.x, p.floor.position.y + p.y + (lying ? 0.6 : (p.p.hip + 0.9) * p.kid), p.z);
  }

  return {
    people,
    objects: [...[...parts.values()].map((pt) => pt.m), blob] as THREE.Object3D[],
    update,
    setPose,
    head,
    dispose() {
      for (const pt of parts.values()) {
        pt.m.geometry.dispose();
        pt.m.dispose();
      }
      mat.dispose();
      blob.geometry.dispose();
      (blob.material as THREE.Material).dispose();
      blobTex.dispose();
      blob.dispose();
    },
  };
}
export type Crowd = ReturnType<typeof createCrowd>;
