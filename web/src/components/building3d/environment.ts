import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { W, D, GRADE, CORE, rng, mesh, B, C, R, bake, scaleUV, planeGeo, group, type Tex } from './kit';

/**
 * 건물 주변 도시 — 도로망 · 보도 · 광장 조경 · 주변 건물 · 먼 스카이라인 · 나무.
 * 움직이지 않는 것은 재질별로 굽고(bake), 나무는 수종마다 InstancedMesh 둘(가지 · 잎)로 그린다.
 * 지하(B1)를 고르면 건물 둘레 땅을 걷어 낸 단면(cutaway)으로 바꾼다.
 */
export type Environment = {
  group: THREE.Group;
  /** 건물 둘레 땅을 걷어 지하층을 드러낸다(B1을 고른 동안). */
  cutaway(on: boolean): void;
  dispose(): void;
};

const ROAD = 8, CURB = 0.12; // 차도 폭 · 보도턱 높이(보도 윗면 = GRADE)
const zRoad = (k: number) => 15.3 + 56 * k; // 동서 도로 중심선 — k=0이 건물 앞 도로
const xRoad = (m: number) => 96 * m - 48; // 남북 도로 중심선
const MOAT = 3.5; // 지하 단면을 보여 줄 때 걷어 내는 둘레 폭
const FLOOR = 3.6, TILE = 7.2; // 주변 건물 층고 · 외벽 질감 1회(2개 층)
const V3 = THREE.Vector3;

// ---------- 질감 ----------
function makeEnvTextures(aniso: number) {
  const r = rng(29);
  const out: THREE.Texture[] = [];
  const tex = (cv: HTMLCanvasElement, color: boolean) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    out.push(t);
    return t;
  };
  const canvas = (s: number) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = s;
    return cv;
  };
  const shade = (rr: number, gg: number, bb: number, v: number) => {
    const d = (r() - 0.5) * 2 * v;
    return `rgb(${Math.round(rr + d)},${Math.round(gg + d)},${Math.round(bb + d * 1.1)})`;
  };

  /** 외벽 한 장(7.2m) — 색 · 거칠기/금속(G/B) · (유리면) 판마다 살짝 기운 법선을 같은 자리에 함께 칠한다. */
  type Fill = (x: number, y: number, w: number, h: number, rgb: string, rough: number, metal: number, n?: [number, number]) => void;
  const facade = (draw: (f: Fill) => void, nrm: boolean, dirt: number) => {
    const S = 512, k = S / TILE;
    const cc = canvas(S), oc = canvas(S), nc = nrm ? canvas(S) : null;
    const c = cc.getContext('2d')!, o = oc.getContext('2d')!, n = nc?.getContext('2d') ?? null;
    if (n) {
      n.fillStyle = 'rgb(128,128,255)';
      n.fillRect(0, 0, S, S);
    }
    const f: Fill = (x, y, w, h, rgb, rough, metal, nv) => {
      const X = x * k, Y = S - (y + h) * k, Wd = w * k, Hd = h * k;
      c.fillStyle = rgb;
      c.fillRect(X, Y, Wd, Hd);
      o.fillStyle = `rgb(255,${Math.round(rough * 255)},${Math.round(metal * 255)})`;
      o.fillRect(X, Y, Wd, Hd);
      if (n) {
        n.fillStyle = nv ? `rgb(${Math.round(128 + nv[0] * 127)},${Math.round(128 + nv[1] * 127)},255)` : 'rgb(128,128,255)';
        n.fillRect(X, Y, Wd, Hd);
      }
    };
    draw(f);
    // 빗물 얼룩 — 세로로 흐린 줄
    for (let i = 0; i < 40 * dirt; i++) {
      const x = r() * S, w = 2 + r() * 10, h = S * (0.1 + r() * 0.4), y = r() * S;
      const g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, `rgba(40,38,34,${0.05 * dirt})`);
      g.addColorStop(1, 'rgba(40,38,34,0)');
      c.fillStyle = g;
      c.fillRect(x, y, w, h);
    }
    return { map: tex(cc, true), orm: tex(oc, false), nrm: nc ? tex(nc, false) : null };
  };
  const tilt = (a: number): [number, number] => [(r() - 0.5) * a, (r() - 0.5) * a];
  /** 유리 너머 실내 — 블라인드를 내린 높이가 창마다 다르다. */
  const blinds = (f: Fill, x: number, y: number, w: number, h: number, nv: [number, number]) => {
    if (r() < 0.4) {
      const bh = h * (0.15 + r() * 0.75);
      f(x, y + h - bh, w, bh, shade(118, 122, 126, 14), 0.08, 0.45, nv);
    }
  };

  // 커튼월 — 1.8m 모듈 × 4, 층마다 스팬드럴 0.9m + 비전 유리 2.7m
  const glass = facade((f) => {
    f(0, 0, TILE, TILE, 'rgb(150,156,162)', 0.4, 0.85);
    for (let fl = 0; fl < 2; fl++)
      for (let m = 0; m < 4; m++) {
        const x = m * 1.8 + 0.03, y = fl * FLOOR, nv = tilt(0.07);
        f(x, y + 0.06, 1.74, 0.8, shade(70, 78, 86, 5), 0.16, 0.5, nv);
        f(x, y + 0.92, 1.74, 2.64, shade(58, 72, 88, 8), 0.03, 0.55, nv);
        blinds(f, x, y + 0.92, 1.74, 2.64, nv);
      }
  }, true, 0.3);
  // 석재 외벽 + 펀치 창 — 3.6m 칸마다 창 하나(폭 1.8 · 높이 2.1)
  const stone = facade((f) => {
    f(0, 0, TILE, TILE, 'rgb(198,190,178)', 0.85, 0);
    for (let fl = 0; fl < 2; fl++) {
      const y = fl * FLOOR;
      for (let s = 0; s < 3; s++) f(0, y + s * 1.2, TILE, 0.025, 'rgb(168,160,148)', 0.9, 0);
      for (let b = 0; b < 2; b++) {
        const x = b * FLOOR + 0.9, wy = y + 0.85;
        f(x - 0.1, wy - 0.07, 2.0, 0.07, 'rgb(222,216,206)', 0.6, 0);
        f(x, wy, 1.8, 2.1, 'rgb(62,60,58)', 0.4, 0.6);
        for (const px of [0.06, 0.92]) {
          const nv = tilt(0.05);
          f(x + px, wy + 0.06, 0.82, 1.98, shade(66, 78, 92, 8), 0.04, 0.45, nv);
          blinds(f, x + px, wy + 0.06, 0.82, 1.98, nv);
        }
        // 창 머리의 깊은 그늘(벽 두께)
        f(x, wy + 1.94, 1.8, 0.16, 'rgba(20,18,16,.45)', 0.5, 0.2);
      }
    }
  }, false, 1);
  // 띠창 — 층마다 프리캐스트 띠 1.4m + 유리 띠 2.2m, 1.2m마다 멀리언
  const band = facade((f) => {
    f(0, 0, TILE, TILE, 'rgb(218,218,214)', 0.7, 0);
    for (let fl = 0; fl < 2; fl++) {
      const y = fl * FLOOR + 1.0;
      f(0, y, TILE, 2.2, 'rgb(86,90,94)', 0.4, 0.7);
      for (let m = 0; m < 6; m++) {
        const nv = tilt(0.06);
        f(m * 1.2 + 0.03, y + 0.03, 1.14, 2.14, shade(60, 74, 90, 8), 0.04, 0.5, nv);
        blinds(f, m * 1.2 + 0.03, y + 0.03, 1.14, 2.14, nv);
      }
      f(0, y + 2.2, TILE, 0.08, 'rgba(20,20,20,.35)', 0.6, 0);
      for (const x of [0, FLOOR]) f(x, fl * FLOOR, 0.03, 1.0, 'rgb(190,190,186)', 0.8, 0);
    }
  }, true, 0.7);

  // 잎 다발 — 투명 바탕에 잎 수백 장(카드 한 장 = 가지 끝 한 다발)
  const lc = canvas(512);
  {
    const c = lc.getContext('2d')!, s = 512;
    c.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      const a = r() * Math.PI * 2;
      c.strokeStyle = 'rgba(78,62,46,1)';
      c.lineWidth = 2 + r() * 2;
      c.beginPath();
      c.moveTo(s / 2, s / 2);
      c.lineTo(s / 2 + Math.cos(a) * s * 0.36, s / 2 + Math.sin(a) * s * 0.36);
      c.stroke();
    }
    for (let k = 0; k < 420; k++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * s * 0.39;
      const len = s * (0.045 + r() * 0.04), w = len * (0.3 + r() * 0.14);
      c.save();
      c.translate(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d);
      c.rotate(a + (r() - 0.5) * 1.6);
      // 볕 받은 잎(밝고 노란 기)과 그늘 잎을 섞는다
      const L = 26 + r() * 30;
      c.fillStyle = `hsl(${78 + r() * 34},${34 + r() * 26}%,${L}%)`;
      c.beginPath();
      c.moveTo(-len / 2, 0);
      c.quadraticCurveTo(0, -w, len / 2, 0);
      c.quadraticCurveTo(0, w, -len / 2, 0);
      c.fill();
      c.restore();
    }
  }
  const leaf = tex(lc, true);
  return { glass, stone, band, leaf, list: out };
}

// ---------- 나무 ----------
type Part = { pos: number[]; nrm: number[]; uv: number[]; col: number[]; idx: number[] };
const part = (): Part => ({ pos: [], nrm: [], uv: [], col: [], idx: [] });
const q = new THREE.Quaternion(), UP = new V3(0, 1, 0);
/** a→b 가지 한 토막(뚜껑 없는 육각 원뿔대). */
function limb(out: THREE.BufferGeometry[], a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) {
  const dir = b.clone().sub(a), len = dir.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, 6, 1, true).translate(0, len / 2, 0);
  g.applyQuaternion(q.setFromUnitVectors(UP, dir.normalize())).translate(a.x, a.y, a.z);
  out.push(g);
}
/**
 * 잎 카드 n장을 c 둘레 타원체(rad) 안에 아무 방향으로 흩는다.
 * 법선은 수관 전체를 감싼 타원체(crown · cr) 기준으로 줘서 카드가 아니라 덩어리처럼 빛을 받고, 속·아래는 어둡게 칠한다.
 */
function cards(P: Part, r: () => number, c: THREE.Vector3, rad: THREE.Vector3, n: number, size: number, crown: THREE.Vector3, cr: THREE.Vector3, up = 0) {
  const p = new V3(), nc = new V3(), t1 = new V3(), t2 = new V3(), v = new V3(), d = new V3();
  for (let i = 0; i < n; i++) {
    do p.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
    while (p.lengthSq() > 1);
    p.multiply(rad).add(c);
    nc.set(r() * 2 - 1, r() * 2 - 1 + up, r() * 2 - 1).normalize();
    t1.crossVectors(Math.abs(nc.y) > 0.95 ? new V3(1, 0, 0) : UP, nc).normalize();
    t2.crossVectors(nc, t1);
    const s = (size * (0.75 + r() * 0.5)) / 2, a = r() * Math.PI * 2, cs = Math.cos(a) * s, sn = Math.sin(a) * s;
    const base = P.pos.length / 3;
    for (const [u, w] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const x = u * 2 - 1, y = w * 2 - 1;
      v.copy(p).addScaledVector(t1, x * cs - y * sn).addScaledVector(t2, x * sn + y * cs);
      P.pos.push(v.x, v.y, v.z);
      d.subVectors(v, crown).divide(cr);
      const out = Math.min(1, d.length());
      d.divide(cr).normalize();
      P.nrm.push(d.x, d.y, d.z);
      P.uv.push(u, w);
      const ao = 0.42 + 0.38 * out + 0.2 * (d.y * 0.5 + 0.5);
      P.col.push(ao, ao, ao);
    }
    P.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
}
function partGeo(P: Part) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(P.nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(P.uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(P.col, 3));
  g.setIndex(P.idx);
  return g;
}
function woodGeo(parts: THREE.BufferGeometry[]) {
  const g = mergeGeometries(parts, false)!;
  parts.forEach((x) => x.dispose());
  return g;
}
const polar = (a: number, d: number, y: number) => new V3(Math.cos(a) * d, y, Math.sin(a) * d);

/** 느티나무 — 짧은 줄기에서 굵은 가지 대여섯이 퍼져 넓은 우산꼴 수관. */
function zelkova(r: () => number) {
  const wood: THREE.BufferGeometry[] = [], P = part();
  const top = new V3((r() - 0.5) * 0.3, 2.3 + r() * 0.4, (r() - 0.5) * 0.3);
  limb(wood, new V3(), top, 0.22, 0.16);
  const crown = new V3(0, 5.5, 0), cr = new V3(3.8, 2.7, 3.8);
  const n = 5;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + r() * 0.6, out = 2.0 + r() * 1.0;
    const end = polar(a, out, 5.0 + r() * 1.1);
    limb(wood, top, end, 0.12, 0.05);
    const mid = top.clone().lerp(end, 0.5);
    for (const s of [-1, 1]) {
      const tip = polar(a + s * (0.5 + r() * 0.3), out * 0.7 + 1.0, 5.6 + r() * 1.0);
      limb(wood, mid, tip, 0.05, 0.02);
      cards(P, r, tip, new V3(1.3, 0.9, 1.3), 10, 1.75, crown, cr);
    }
    cards(P, r, end, new V3(1.6, 1.1, 1.6), 13, 1.85, crown, cr);
  }
  cards(P, r, new V3(0, 6.9, 0), new V3(2.1, 0.9, 2.1), 16, 1.7, crown, cr);
  return { wood: woodGeo(wood), leaf: partGeo(P) };
}
/** 은행나무 — 곧은 줄기에 층층이 짧은 가지, 좁은 원뿔꼴(가로수). */
function ginkgo(r: () => number) {
  const wood: THREE.BufferGeometry[] = [], P = part();
  const H = 8.6 + r() * 1.2;
  limb(wood, new V3(), new V3(0, H, 0), 0.2, 0.05);
  const crown = new V3(0, H * 0.62, 0), cr = new V3(2.3, H * 0.45, 2.3);
  for (let y = 2.6; y < H - 0.8; y += 1.15) {
    const L = 2.3 - (y / H) * 1.5;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + y * 1.7 + r() * 0.5;
      const end = polar(a, L, y + L * 0.85);
      limb(wood, new V3(0, y, 0), end, 0.06, 0.02);
      cards(P, r, end, new V3(0.9, 0.9, 0.9), 7, 1.45, crown, cr);
    }
  }
  cards(P, r, new V3(0, H - 0.2, 0), new V3(0.8, 1.1, 0.8), 9, 1.2, crown, cr);
  cards(P, r, new V3(0, H * 0.6, 0), new V3(1.2, H * 0.3, 1.2), 14, 1.3, crown, cr);
  return { wood: woodGeo(wood), leaf: partGeo(P) };
}
/** 소나무 — 굽은 붉은 줄기, 끝에 납작한 잎 방석. */
function pine(r: () => number) {
  const wood: THREE.BufferGeometry[] = [], P = part();
  const lean = r() * Math.PI * 2;
  const pts = [new V3(), polar(lean, 0.35, 2.0), polar(lean + 0.6, 0.8, 3.8), polar(lean - 0.3, 1.0, 5.3)];
  const rad = [0.2, 0.16, 0.12, 0.07];
  for (let k = 0; k < 3; k++) limb(wood, pts[k], pts[k + 1], rad[k], rad[k + 1]);
  const crown = pts[3].clone().setY(4.6), cr = new V3(3.0, 1.6, 3.0);
  for (let k = 0; k < 6; k++) {
    const from = pts[2].clone().lerp(pts[3], r()), a = (k / 6) * Math.PI * 2 + r() * 0.8, L = 1.4 + r() * 1.3;
    const end = from.clone().add(polar(a, L, 0.3 + r() * 0.6));
    limb(wood, from, end, 0.06, 0.025);
    cards(P, r, end, new V3(1.2, 0.35, 1.2), 10, 1.2, crown, cr, 1.6);
  }
  cards(P, r, pts[3].clone().add(new V3(0, 0.3, 0)), new V3(1.3, 0.45, 1.3), 12, 1.3, crown, cr, 1.6);
  return { wood: woodGeo(wood), leaf: partGeo(P) };
}
/** 관목 — 줄기 없는 낮은 잎 덩어리(산울타리는 옆으로 늘린다). */
function shrub(r: () => number) {
  const P = part(), crown = new V3(0, 0.25, 0), cr = new V3(0.95, 0.7, 0.95);
  cards(P, r, new V3(0, 0.45, 0), new V3(0.75, 0.38, 0.75), 26, 0.75, crown, cr, 0.6);
  return partGeo(P);
}

// ---------- 환경 ----------
export function createEnvironment(T: Tex, aniso: number, coarse: boolean, noAO: THREE.Object3D[]): Environment {
  const X = makeEnvTextures(aniso);
  const S = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
  const facadeMat = (t: { map: THREE.Texture; orm: THREE.Texture; nrm: THREE.Texture | null }, color = 0xffffff) =>
    S({ map: t.map, color, roughnessMap: t.orm, metalnessMap: t.orm, roughness: 1, metalness: 1, normalMap: t.nrm, normalScale: new THREE.Vector2(1, 1) });
  // 차선은 아스팔트와 같은 높이라 깊이 다툼이 난다 — 앞으로 당겨 그린다.
  const paint = (color: number) => S({ color, roughness: 0.65, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const E = {
    asphalt: S({ map: T.asphalt, roughness: 0.92 }),
    walk: S({ map: T.paving, roughness: 0.85 }),
    curb: S({ map: T.concrete, color: 0xdedbd4, roughness: 0.85 }),
    concrete: S({ map: T.concrete, roughness: 0.9 }),
    grass: S({ map: T.grass, roughness: 1 }),
    grass2: S({ map: T.grass, color: 0xc9d2a0, roughness: 1 }),
    soil: S({ color: 0x4a3c30, roughness: 1 }),
    white: paint(0xf0f0ea),
    yellow: paint(0xe8b923),
    metal: S({ color: 0x3a3f45, roughness: 0.45, metalness: 0.7 }),
    lamp: S({ color: 0x222222, emissive: 0xfff2dc, emissiveIntensity: 0.6 }),
    wood: S({ map: T.wood, color: 0xb89470, roughness: 0.7 }),
    glassA: facadeMat(X.glass),
    glassB: facadeMat(X.glass, 0xbcd8d2),
    stone: facadeMat(X.stone),
    stone2: facadeMat(X.stone, 0xc9ced6),
    band: facadeMat(X.band),
    roof: S({ map: T.concrete, color: 0x8e8c86, roughness: 0.95 }),
    cap: S({ map: T.concrete, color: 0xc4c1ba, roughness: 0.85 }),
    mech: S({ color: 0xaeb3b8, roughness: 0.5, metalness: 0.5 }),
    bark: S({ color: 0xffffff, roughness: 0.95 }),
    leaf: S({ map: X.leaf, vertexColors: true, roughness: 0.78, alphaTest: 0.35, alphaToCoverage: true, side: THREE.DoubleSide }),
  };
  // 양면 잎 카드의 뒷면도 수관 법선 그대로 빛을 받게(뒤집으면 수관 속이 검게 얼룩진다).
  E.leaf.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''),
    );
  };
  const facades = [E.glassA, E.glassB, E.stone, E.stone2, E.band];

  const root = new THREE.Group();
  const src = new THREE.Group();
  const r = rng(3);
  const toPath = <P extends THREE.Path>(pts: [number, number][], P: P) => {
    pts.forEach(([x, z], i) => (i ? P.lineTo(x, -z) : P.moveTo(x, -z)));
    return P;
  };
  const rectPts = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const flat = (shape: THREE.Shape, uv: number) => scaleUV(new THREE.ShapeGeometry(shape, 3), uv).rotateX(-Math.PI / 2);
  /** 바닥에 칠한 선 — 아스팔트 위 1cm */
  const mark = (w: number, d: number, x: number, z: number, m: THREE.Material) =>
    (mesh(src, planeGeo(w, d), m, x, GRADE - CURB + 0.01, z, false).rotation.x = -Math.PI / 2);

  // ---------- 터파기 · 지하 단면 ----------
  // 건물 바닥 + 코어 자리 구멍, 그 둘레 MOAT 폭의 땅은 따로 두었다가 B1을 고르면 걷어 낸다.
  const e = 0.04, cx0 = CORE.x - CORE.w / 2, cz0 = CORE.z - CORE.d / 2, cz1 = CORE.z + CORE.d / 2;
  const hole: [number, number][] = [
    [-W / 2 - e, -D / 2 - e], [W / 2 + e, -D / 2 - e], [W / 2 + e, D / 2 + e], [-W / 2 - e, D / 2 + e],
    [-W / 2 - e, cz1 + e], [cx0 - e, cz1 + e], [cx0 - e, cz0 - e], [-W / 2 - e, cz0 - e],
  ];
  const MX0 = cx0 - MOAT, MX1 = W / 2 + MOAT, MZ0 = -D / 2 - MOAT, MZ1 = D / 2 + MOAT;
  const moat = rectPts(MX0, MZ0, MX1, MZ1);
  const cover = new THREE.Group(), coverSrc = new THREE.Group();
  const cut = new THREE.Group(), cutSrc = new THREE.Group();
  cut.visible = false;
  {
    const ring = toPath(moat, new THREE.Shape());
    ring.holes.push(toPath(hole, new THREE.Path()));
    mesh(coverSrc, flat(ring, 1 / 2.4), E.walk, 0, GRADE, 0, false);
    // 옹벽 — 평소엔 지하층 바깥벽
    for (let i = 0; i < hole.length; i++) {
      const [ax, az] = hole[i], [bx, bz] = hole[(i + 1) % hole.length];
      const len = Math.hypot(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2;
      const alongX = az === bz;
      const n = alongX ? [0, 1] : [1, 0];
      const inside = (x: number, z: number) => (Math.abs(x) < W / 2 && Math.abs(z) < D / 2) || (x > cx0 && x < -W / 2 && z > cz0 && z < cz1);
      const sgn = inside(mx + n[0] * 0.5, mz + n[1] * 0.5) ? -1 : 1;
      B(coverSrc, alongX ? len + 0.6 : 0.3, GRADE + 0.29, alongX ? 0.3 : len + 0.6, E.concrete, mx + sgn * n[0] * 0.15, -0.31, mz + sgn * n[1] * 0.15);
    }
    // 단면 — 둘레를 B1 바닥 높이까지 판 선큰(옹벽 + 난간)
    const mw = MX1 - MX0, md = MZ1 - MZ0, mcx = (MX0 + MX1) / 2;
    for (const [w, d, x, z] of [[mw + 0.6, 0.3, mcx, MZ0 - 0.15], [mw + 0.6, 0.3, mcx, MZ1 + 0.15], [0.3, md, MX0 - 0.15, 0], [0.3, md, MX1 + 0.15, 0]])
      B(cutSrc, w, GRADE + 0.62, d, E.concrete, x, -0.62, z);
    for (const [w, d, x, z] of [[mw, 0.05, mcx, MZ0 + 0.05], [mw, 0.05, mcx, MZ1 - 0.05], [0.05, md, MX0 + 0.05, 0], [0.05, md, MX1 - 0.05, 0]]) {
      B(cutSrc, w, 0.05, d, E.metal, x, GRADE + 1.0, z);
      const len = Math.max(w, d), n = Math.round(len / 1.6), alongX = w > d;
      for (let k = 0; k <= n; k++) {
        const t = -len / 2 + (len * k) / n;
        B(cutSrc, 0.04, 1.0, 0.04, E.metal, alongX ? x + t : x, GRADE, alongX ? z : z + t);
      }
    }
    // 터파기 바닥(단면에선 선큰 바닥)
    B(src, mw, 0.3, md, E.concrete, mcx, -0.62, 0, 2);
  }
  bake(coverSrc, cover, noAO);
  bake(cutSrc, cut, noAO);
  root.add(cover, cut);

  // ---------- 땅 · 도로 ----------
  {
    const base = toPath(rectPts(-1600, -1600, 1600, 1600), new THREE.Shape());
    base.holes.push(toPath(moat, new THREE.Path()));
    mesh(src, flat(base, 0.25), E.asphalt, 0, GRADE - CURB, 0, false);
  }
  const R_CITY = coarse ? 170 : 300, R_GROUND = coarse ? 420 : 640, R_MARK = coarse ? 150 : 250, R_STREET = coarse ? 110 : 200;
  type Block = { m: number; k: number; cx: number; cz: number; d: number };
  const blocks: Block[] = [];
  for (let m = -7; m <= 7; m++)
    for (let k = -12; k <= 11; k++) {
      const cx = 96 * m, cz = zRoad(k) + 28, d = Math.hypot(cx, cz);
      if (d < R_GROUND) blocks.push({ m, k, cx, cz, d });
    }
  const OURS = (b: Block) => b.m === 0 && b.k === -1;
  const PARK = (b: Block) => (b.m === -1 && b.k === -1) || (b.m === 2 && b.k === 1);

  // 블록 — 보도 높이의 판 + 둘레 경계석. 우리 블록은 광장 판(터파기 구멍)으로 따로.
  for (const b of blocks) {
    const bw = 88, bd = 48, z0 = b.cz - bd / 2, z1 = b.cz + bd / 2, x0 = b.cx - bw / 2, x1 = b.cx + bw / 2;
    if (OURS(b)) {
      const plaza = toPath(rectPts(x0, z0, x1, z1), new THREE.Shape());
      plaza.holes.push(toPath(moat, new THREE.Path()));
      mesh(src, flat(plaza, 1 / 2.4), E.walk, 0, GRADE, 0, false);
    } else B(src, bw, CURB, bd, E.walk, b.cx, GRADE - CURB, b.cz, 2.4);
    if (b.d > R_CITY + 60) continue;
    B(src, bw, CURB + 0.02, 0.22, E.curb, b.cx, GRADE - CURB, z0 + 0.11);
    B(src, bw, CURB + 0.02, 0.22, E.curb, b.cx, GRADE - CURB, z1 - 0.11);
    B(src, 0.22, CURB + 0.02, bd - 0.44, E.curb, x0 + 0.11, GRADE - CURB, b.cz);
    B(src, 0.22, CURB + 0.02, bd - 0.44, E.curb, x1 - 0.11, GRADE - CURB, b.cz);
  }

  // 차선 · 정지선 · 횡단보도 — 도로 토막(교차로 사이)마다
  const crosswalk = (x: number, z: number, alongX: boolean) => {
    for (let j = 0; j < 8; j++) {
      const o = -3.35 + j * 0.95;
      if (alongX) mark(3.6, 0.45, x, z + o, E.white);
      else mark(0.45, 3.6, x + o, z, E.white);
    }
  };
  for (let k = -6; k <= 6; k++)
    for (let m = -4; m <= 3; m++) {
      // 동서 도로: z = zRoad(k), x = xRoad(m)+4 … xRoad(m+1)-4
      const z = zRoad(k), a = xRoad(m) + ROAD / 2, b = xRoad(m + 1) - ROAD / 2;
      if (Math.hypot((a + b) / 2, z) < R_MARK) {
        const cuts = k === 0 && m === 0 ? [-1] : [];
        const stops = [a + 6, ...cuts.flatMap((c) => [c - 3, c + 3]), b - 6];
        for (let s = 0; s < stops.length; s += 2) for (const o of [-0.12, 0.12]) mark(stops[s + 1] - stops[s], 0.12, (stops[s] + stops[s + 1]) / 2, z + o, E.yellow);
        mark(0.4, ROAD / 2 - 0.3, a + 5.6, z - ROAD / 4, E.white);
        mark(0.4, ROAD / 2 - 0.3, b - 5.6, z + ROAD / 4, E.white);
        crosswalk(a + 2.8, z, true);
        crosswalk(b - 2.8, z, true);
        for (const c of cuts) crosswalk(c, z, true);
      }
    }
  for (let m = -4; m <= 4; m++)
    for (let k = -6; k <= 5; k++) {
      // 남북 도로: x = xRoad(m), z = zRoad(k)+4 … zRoad(k+1)-4
      const x = xRoad(m), a = zRoad(k) + ROAD / 2, b = zRoad(k + 1) - ROAD / 2;
      if (Math.hypot(x, (a + b) / 2) < R_MARK) {
        for (const o of [-0.12, 0.12]) mark(0.12, b - a - 12, x + o, (a + b) / 2, E.yellow);
        mark(ROAD / 2 - 0.3, 0.4, x + ROAD / 4, a + 5.6, E.white);
        mark(ROAD / 2 - 0.3, 0.4, x - ROAD / 4, b - 5.6, E.white);
        crosswalk(x, a + 2.8, false);
        crosswalk(x, b - 2.8, false);
      }
    }

  // ---------- 나무 자리 ----------
  type Tree = { x: number; z: number; s: number; sp: number; c: number };
  const trees: Tree[] = [];
  const shrubs: { x: number; z: number; s: number; sx: number; ry: number; c: number }[] = [];
  const tree = (x: number, z: number, sp: number, s = 1) => trees.push({ x, z, sp, s: s * (0.85 + r() * 0.3), c: r() });
  const hedge = (x0: number, z0: number, x1: number, z1: number, gap = 1.1, s = 1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / gap)), ry = Math.atan2(-(z1 - z0), x1 - x0);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      shrubs.push({ x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, s: s * (0.8 + r() * 0.4), sx: 1.2 + r() * 0.3, ry, c: r() });
    }
  };

  // 가로수 · 가로등 — 보도 바깥 1.2m(보도턱 쪽)
  const streetLight = (x: number, z: number, nx: number, nz: number) => {
    C(src, 0.08, 0.12, 8, E.metal, x, GRADE, z, 8);
    const arm = group(src, x + nx * 0.9, z + nz * 0.9, Math.atan2(nx, nz), GRADE + 7.9);
    B(arm, 0.08, 0.08, 1.9, E.metal, 0, 0, 0);
    R(arm, 0.32, 0.1, 0.7, 0.04, E.lamp, 0, -0.06, 0.95);
  };
  const along = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number, sp: number) => {
    // nx,nz = 차도 쪽 방향. 교차로 모퉁이 6m는 비운다.
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.floor((len - 12) / 9);
    for (let i = 0; i <= n; i++) {
      const t = (6 + (i * (len - 12)) / n) / len, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      if (Math.hypot(x, z) > R_STREET) continue;
      if (i % 3 === 1) {
        if (Math.hypot(x, z) < R_STREET * 0.8) streetLight(x + nx * 0.5, z + nz * 0.5, nx, nz);
        continue;
      }
      mark(1.3, 1.3, x, z, E.metal);
      tree(x, z, sp, 0.9);
    }
  };
  for (const b of blocks) {
    if (b.d > R_STREET + 50 || OURS(b)) continue;
    const x0 = b.cx - 44, x1 = b.cx + 44, z0 = b.cz - 24, z1 = b.cz + 24;
    along(x0, z0 + 1.2, x1, z0 + 1.2, 0, -1, 1);
    along(x0, z1 - 1.2, x1, z1 - 1.2, 0, 1, 1);
    along(x0 + 1.2, z0, x0 + 1.2, z1, -1, 0, 0);
    along(x1 - 1.2, z0, x1 - 1.2, z1, 1, 0, 0);
  }
  for (const b of blocks.filter(OURS)) {
    along(b.cx - 44, b.cz - 24 + 1.2, b.cx + 44, b.cz - 24 + 1.2, 0, -1, 1);
    along(b.cx - 44 + 1.2, b.cz - 24, b.cx - 44 + 1.2, b.cz + 24, -1, 0, 0);
    along(b.cx + 44 - 1.2, b.cz - 24, b.cx + 44 - 1.2, b.cz + 24, 1, 0, 0);
  }

  // ---------- 우리 광장 ----------
  {
    // 잔디밭 — 둥근 모서리, 경계석으로 한 단 올린다
    const lawn = (x0: number, z0: number, x1: number, z1: number, m: THREE.Material) => {
      const rr = 1.6, sh = new THREE.Shape();
      sh.moveTo(x0 + rr, -z0);
      sh.lineTo(x1 - rr, -z0);
      sh.quadraticCurveTo(x1, -z0, x1, -z0 - rr);
      sh.lineTo(x1, -z1 + rr);
      sh.quadraticCurveTo(x1, -z1, x1 - rr, -z1);
      sh.lineTo(x0 + rr, -z1);
      sh.quadraticCurveTo(x0, -z1, x0, -z1 + rr);
      sh.lineTo(x0, -z0 - rr);
      sh.quadraticCurveTo(x0, -z0, x0 + rr, -z0);
      const top = flat(sh, 1 / 3);
      const uv = top.attributes.uv as THREE.BufferAttribute;
      const ou = r() * 10, ov = r() * 10;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + ou, uv.getY(i) + ov);
      mesh(src, top, m, 0, GRADE + 0.15, 0, false);
      // 경계석 덩어리는 잔디면보다 1cm 낮게 — 같은 높이면 두 면이 깊이를 다퉈 줄무늬가 진다.
      const rim = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false, curveSegments: 3 });
      rim.rotateX(-Math.PI / 2);
      mesh(src, scaleUV(rim, 0.5), E.curb, 0, GRADE, 0, false);
    };
    lawn(-38, -30.5, -19, -12, E.grass);
    lawn(-38, -8, -19, 4.5, E.grass2);
    lawn(16, -30.5, 38, -12, E.grass2);
    lawn(16, -8, 38, 4.5, E.grass);
    lawn(-10, -30.5, 8, -14, E.grass);
    for (const [x, z] of [[-33, -25], [-24, -16.5], [-31, -15], [-25, -27]]) tree(x, z, 0);
    for (const [x, z] of [[-33, -3], [-24.5, 1], [-30, 2.2]]) tree(x, z, r() < 0.5 ? 2 : 0);
    for (const [x, z] of [[22, -25], [32, -17], [24, -15.5], [33, -27]]) tree(x, z, 0);
    for (const [x, z] of [[22, -1], [32, -4], [29, 2]]) tree(x, z, 2);
    for (const [x, z] of [[-5, -25], [3.5, -19], [-1, -28.5]]) tree(x, z, 2, 0.9);
    // 잔디 가장자리 산울타리 · 관목
    hedge(-37, 3.6, -20, 3.6);
    hedge(17, 3.6, 37, 3.6);
    hedge(-9, -15, 7, -15);
    hedge(-37, -12.9, -20, -12.9);
    hedge(17, -12.9, 37, -12.9);
    for (let k = 0; k < 14; k++) shrubs.push({ x: -36 + r() * 14, z: -29 + r() * 15, s: 0.8 + r() * 0.6, sx: 1, ry: r() * 6, c: r() });
    for (let k = 0; k < 14; k++) shrubs.push({ x: 18 + r() * 18, z: -29 + r() * 15, s: 0.8 + r() * 0.6, sx: 1, ry: r() * 6, c: r() });
    // 앞 광장 화분 + 느티나무(공동현관 앞 x -1 둘레는 비운다)
    for (let x = -28; x <= 28; x += 6.5)
      if (Math.abs(x + 1) > 5) {
        B(src, 1.9, 0.45, 1.9, E.curb, x, GRADE, 9.9);
        B(src, 1.7, 0.02, 1.7, E.soil, x, GRADE + 0.44, 9.9);
        tree(x, 9.9, 0, 0.85);
      }
    // 벤치 — 나무 좌판 + 금속 다리
    const bench = (x: number, z: number, ry: number) => {
      const g = group(src, x, z, ry, GRADE);
      B(g, 1.8, 0.06, 0.45, E.wood, 0, 0.42, 0);
      B(g, 1.8, 0.36, 0.05, E.wood, 0, 0.52, -0.22);
      for (const s of [-0.75, 0.75]) B(g, 0.06, 0.42, 0.42, E.metal, s, 0, 0);
    };
    for (const x of [-24.75, -11.75, 7.75, 20.75]) bench(x, 8.6, Math.PI);
    bench(-17, -9.8, 0);
    bench(14, -9.8, 0);
    bench(-28, -10.4, Math.PI);
    bench(27, -10.4, Math.PI);
    bench(-1, -12.2, Math.PI);
    // 볼라드 — 공동현관 앞 보도턱
    for (let x = -5; x <= 3.1; x += 1.6) C(src, 0.09, 0.1, 0.9, E.metal, x, GRADE, 10.7, 10);
    // 보행등
    const post = (x: number, z: number) => {
      C(src, 0.05, 0.07, 4.2, E.metal, x, GRADE, z, 8);
      C(src, 0.22, 0.16, 0.28, E.lamp, x, GRADE + 4.15, z, 12);
    };
    for (const [x, z] of [[-17, 9], [15, 9], [-31, 9], [29, 9], [-16.5, -11], [14, -11], [-16.5, -28], [14, -28], [-1, -32]]) post(x, z);
    // 앞 도로 가로등
    for (let x = -42; x <= 42; x += 14) {
      streetLight(x, 10.7, 0, 1);
      streetLight(x + 7, 19.9, 0, -1);
    }
  }

  // ---------- 공원 블록 ----------
  for (const b of blocks.filter(PARK)) {
    if (b.d > R_CITY) continue;
    const x0 = b.cx - 40, x1 = b.cx + 40, z0 = b.cz - 20, z1 = b.cz + 20;
    for (const [a0, a1, c0, c1] of [[x0, b.cx - 2, z0, b.cz - 2], [b.cx + 2, x1, z0, b.cz - 2], [x0, b.cx - 2, b.cz + 2, z1], [b.cx + 2, x1, b.cz + 2, z1]]) {
      B(src, a1 - a0, 0.08, c1 - c0, r() < 0.5 ? E.grass : E.grass2, (a0 + a1) / 2, GRADE, (c0 + c1) / 2, 3);
      for (let k = 0; k < (coarse ? 4 : 9); k++) tree(a0 + 2 + r() * (a1 - a0 - 4), c0 + 2 + r() * (c1 - c0 - 4), Math.floor(r() * 3));
      for (let k = 0; k < (coarse ? 3 : 8); k++) shrubs.push({ x: a0 + 1 + r() * (a1 - a0 - 2), z: c0 + 1 + r() * (c1 - c0 - 2), s: 0.9 + r() * 0.7, sx: 1, ry: r() * 6, c: r() });
    }
  }

  // ---------- 주변 건물 ----------
  const snap = (v: number) => Math.max(TILE, Math.floor(v / FLOOR) * FLOOR);
  const roof = (x: number, y: number, z: number, w: number, d: number, tall: boolean) => {
    B(src, w - 0.58, 0.05, d - 0.58, E.roof, x, y, z, 3);
    // 파라펫
    B(src, w, 1.0, 0.3, E.cap, x, y, z - d / 2 + 0.15);
    B(src, w, 1.0, 0.3, E.cap, x, y, z + d / 2 - 0.15);
    B(src, 0.3, 1.0, d - 0.6, E.cap, x - w / 2 + 0.15, y, z);
    B(src, 0.3, 1.0, d - 0.6, E.cap, x + w / 2 - 0.15, y, z);
    // 옥상 설비 — 계단실, 실외기, (높은 건물) 냉각탑
    const px = x + (r() - 0.5) * (w - 8), pz = z + (r() - 0.5) * (d - 8);
    B(src, 4.2, 3.4, 5.4, E.cap, px, y, pz, 2);
    for (let k = 0; k < 1 + Math.floor(r() * 3); k++) {
      const uw = 1.8 + r() * 3, ud = 1.4 + r() * 2.4;
      B(src, uw, 1.1 + r() * 1.2, ud, E.mech, x + (r() - 0.5) * (w - uw - 2), y, z + (r() - 0.5) * (d - ud - 2), 2);
    }
    if (tall) for (const s of [-1, 1]) C(src, 1.3, 1.5, 2.6, E.mech, x + s * Math.min(4, w / 4), y, z - Math.min(4, d / 4), 14);
  };
  const building = (x0: number, x1: number, z0: number, z1: number, floors: number) => {
    const mat = facades[Math.floor(r() * facades.length)];
    let w = snap(x1 - x0), d = snap(z1 - z0), y = GRADE, left = floors;
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    if (floors > 7 && w > 18 && r() < 0.75) {
      // 저층부(포디움) — 상가 2개 층, 위로 좁은 타워
      const pm = mat === E.band ? E.glassA : r() < 0.5 ? E.band : E.stone;
      B(src, w, 2 * FLOOR, d, pm, x, y, z, TILE);
      y += 2 * FLOOR;
      left -= 2;
      B(src, w - 0.02, 0.05, d - 0.02, E.roof, x, y, z, 3);
      w = snap(w - 7 - r() * 8);
      d = snap(d - 5 - r() * 7);
    }
    if (left > 14 && r() < 0.6) {
      // 셋백 — 위 1/3을 한 칸 들인다
      const n = Math.round(left * 0.62);
      B(src, w, n * FLOOR, d, mat, x, y, z, TILE);
      y += n * FLOOR;
      left -= n;
      B(src, w - 0.02, 0.05, d - 0.02, E.roof, x, y, z, 3);
      w = snap(w - FLOOR);
      d = snap(d - FLOOR);
    }
    B(src, w, left * FLOOR, d, mat, x, y, z, TILE);
    roof(x, y + left * FLOOR, z, w, d, floors > 15);
  };
  for (const b of blocks) {
    if (OURS(b) || PARK(b) || b.d > R_CITY) continue;
    // 가까운 블록은 낮게 — 본 건물(17층)을 가리지 않고 받쳐 주는 배경
    const lo = b.d < 120 ? 3 : b.d < 210 ? 5 : 8, hi = b.d < 120 ? 6 : b.d < 210 ? 12 : 26;
    const n = r() < 0.35 ? 1 : r() < 0.6 ? 2 : 3;
    const x0 = b.cx - 40, span = 80 / n;
    for (let i = 0; i < n; i++) {
      const a = x0 + i * span + 2 + r() * 2, c = x0 + (i + 1) * span - 2 - r() * 2;
      const z0 = b.cz - 20 + 2 + r() * 4, z1 = b.cz + 20 - 2 - r() * 4;
      building(a, c, z0, z1, Math.round(lo + r() * (hi - lo)));
      // 건물 앞 공개공지 나무 몇 그루
      if (b.d < R_STREET && r() < 0.6) for (let t = 0; t < 2; t++) tree(a + 2 + r() * (c - a - 4), r() < 0.5 ? b.cz - 21 : b.cz + 21, Math.floor(r() * 3), 0.85);
    }
  }
  // 먼 스카이라인 — 안개 속으로 사라지는 고층 덩어리(지붕만 덮는다)
  for (const b of blocks) {
    if (b.d <= R_CITY) continue;
    for (let i = 0; i < 2; i++) {
      const w = snap(18 + r() * 22), d = snap(16 + r() * 18), h = FLOOR * Math.round(8 + r() * r() * 40);
      const x = b.cx + (i ? 20 : -20) + (r() - 0.5) * 8, z = b.cz + (r() - 0.5) * 6;
      B(src, w, h, d, facades[Math.floor(r() * facades.length)], x, GRADE, z, TILE);
      B(src, w + 0.4, 0.8, d + 0.4, E.cap, x, GRADE + h, z, 3);
    }
  }
  bake(src, root, noAO);

  // ---------- 나무 그리기 — 수종마다 줄기 · 잎 InstancedMesh 하나씩 ----------
  const tr = rng(41);
  const kinds = [zelkova(tr), ginkgo(tr), pine(tr)];
  const BARK = [0x6a5d52, 0x77706a, 0x7a4e36].map((c) => new THREE.Color(c));
  const LEAF = [
    [0x9fbf6e, 0x8fb560, 0xb2c878],
    [0xb9cc6a, 0xa6c260, 0xc8d27a],
    [0x5f7d4a, 0x56724a, 0x6a8650],
  ].map((a) => a.map((c) => new THREE.Color(c)));
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), pos = new V3(), scl = new V3(), cc = new THREE.Color();
  const geos: THREE.BufferGeometry[] = [];
  kinds.forEach((g, sp) => {
    const list = trees.filter((t) => t.sp === sp);
    if (!list.length) return;
    const wood = new THREE.InstancedMesh(g.wood, E.bark, list.length);
    const leaf = new THREE.InstancedMesh(g.leaf, E.leaf, list.length);
    list.forEach((t, i) => {
      qq.setFromAxisAngle(UP, tr() * Math.PI * 2);
      m4.compose(pos.set(t.x, GRADE, t.z), qq, scl.setScalar(t.s));
      wood.setMatrixAt(i, m4);
      leaf.setMatrixAt(i, m4);
      wood.setColorAt(i, cc.copy(BARK[sp]).multiplyScalar(0.85 + tr() * 0.3));
      const pal = LEAF[sp];
      leaf.setColorAt(i, cc.copy(pal[Math.floor(t.c * pal.length)]).multiplyScalar(0.9 + tr() * 0.2));
    });
    for (const m of [wood, leaf]) {
      m.castShadow = m.receiveShadow = true;
      m.computeBoundingSphere();
      root.add(m);
    }
    // GTAO의 법선 패스는 알파 테스트 없이 카드를 통째로 그린다 — 잎 둘레에 네모난 그늘이 지지 않게 뺀다.
    noAO.push(leaf);
    geos.push(g.wood, g.leaf);
  });
  {
    const sg = shrub(tr), sm = new THREE.InstancedMesh(sg, E.leaf, shrubs.length);
    const SH = [0x7f9e58, 0x6d8c4e, 0x93a862, 0x9a6a78].map((c) => new THREE.Color(c));
    shrubs.forEach((s, i) => {
      qq.setFromAxisAngle(UP, s.ry);
      m4.compose(pos.set(s.x, GRADE + 0.1, s.z), qq, scl.set(s.s * s.sx, s.s, s.s));
      sm.setMatrixAt(i, m4);
      sm.setColorAt(i, cc.copy(SH[s.c < 0.12 ? 3 : Math.floor(s.c * 3)]));
    });
    sm.castShadow = sm.receiveShadow = true;
    sm.computeBoundingSphere();
    root.add(sm);
    noAO.push(sm);
    geos.push(sg);
  }

  return {
    group: root,
    cutaway(on) {
      cover.visible = !on;
      cut.visible = on;
    },
    dispose() {
      // 굽거나 인스턴스로 그린 도형은 장면 순회(scene.ts dispose)가 지운다 — 여기선 재질 · 질감만.
      Object.values(E).forEach((m) => m.dispose());
      X.list.forEach((t) => t.dispose());
      geos.forEach((g) => g.dispose());
    },
  };
}
