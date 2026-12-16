import * as THREE from 'three';
import type { FloorKind } from '@/lib/smart-building';
import {
  B, C, R, D, W, WALL, mesh, bake, planeGeo, cylGeo, boxGeo, blobGeo, group, rng,
  chair, monitor, plant, sofa, massageChair, roundTable, partition, car, pendant,
  wall, desk, bed, hospBed, tv, treadmill, bike, shelf, freezer, claw, classRow, lounger,
  art, sign, rug, cabinet, bookcase, floorLamp,
  type Mats, type Tex, type Mat,
} from './kit';
import type { Prop } from './story';
import { makeScreen, paintBoard, paintPlate, paintRelax, paintCopilot, paintKids, paintWard, paintPower, type Screen } from './screens';

/**
 * 층마다 솔루션 공간을 짓는다. 움직이지 않는 것은 s(나중에 재질별로 굽는다)에, 문·차단기·커튼·조명 구역처럼
 * 시나리오가 움직이는 것은 inner에 따로 두고 이름(prop)을 붙인다. 시나리오 데이터(smart-building-floors.ts)가 그 이름을 쓴다.
 */

export function makeCtx(inner: THREE.Group, M: Mats, T: Tex) {
  const s = new THREE.Group();
  const props = new Map<string, Prop>();
  const screens = new Map<string, Screen>();
  const fans: THREE.Object3D[] = [];
  const ticks: ((dt: number, t: number) => void)[] = [];
  const noAO: THREE.Object3D[] = [];
  /** 따로 버려야 하는(추적하지 않는) 재질 */
  const own: THREE.Material[] = [];
  /** 화면 재질 — 같은 이름(k)의 장비(현황판 태블릿·DID·전자라벨)가 이 재질을 화면으로 쓴다. */
  const screenMats = new Map<string, THREE.Material>();
  const c = {
    s, inner, M, T, props, screens, screenMats, fans, ticks, noAO, own,
    main: null as string | null,
    prop(name: string, init: number, apply: (v: number) => void, rate = 1.6) {
      const p: Prop = { v: init, goal: init, init, rate, apply };
      props.set(name, p);
      apply(init);
      return p;
    },
    /** 숫자 데이터(현황판 값) — 바로 바뀐다. */
    val(name: string, init: number) {
      return c.prop(name, init, () => {}, Infinity);
    },
    get(name: string) {
      return props.get(name)?.v ?? 0;
    },
    dyn(x = 0, y = 0, z = 0, ry = 0) {
      const d = new THREE.Group();
      d.position.set(x, y, z);
      d.rotation.y = ry;
      inner.add(d);
      return d;
    },
    /** 여닫이문 — 경첩 (x0,z0)에서 (x1,z1)까지. sw = 여는 쪽(+1 / -1). */
    door(name: string, x0: number, z0: number, x1: number, z1: number, sw = 1, mat: Mat = M.oak, h = 2.1, init = 0) {
      const len = Math.hypot(x1 - x0, z1 - z0), a0 = Math.atan2(-(z1 - z0), x1 - x0);
      c.frame(x0, z0, x1, z1, h, mat === M.glassPart);
      const d = c.dyn(x0, 0, z0, a0);
      B(d, len - 0.03, h, 0.045, mat, len / 2, 0, 0);
      B(d, 0.025, 0.03, 0.14, M.steel, len - 0.12, 1.0, 0);
      c.prop(name, init, (v) => (d.rotation.y = a0 + sw * v * 1.45), 2.2);
    },
    /** 미닫이(유리)문 — (x0,z0)→(x1,z1) 판이 그 방향으로 밀려 열린다. */
    /** 문틀 + 문 위 벽(유리문이면 유리 상부창) — 문짝만 벽 구멍에 떠 보이지 않게. top까지 채운다. */
    frame(x0: number, z0: number, x1: number, z1: number, h: number, glass: boolean, top = WALL) {
      const len = Math.hypot(x1 - x0, z1 - z0), f = group(s, (x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0)), t = glass ? 0.06 : 0.15;
      for (const e of [-1, 1]) B(f, 0.05, h + 0.05, t, glass ? M.mullion : M.dark, e * (len / 2 + 0.01), 0, 0);
      B(f, len + 0.07, 0.05, t, glass ? M.mullion : M.dark, 0, h, 0);
      if (top > h + 0.1) B(f, len, top - h - 0.05, glass ? 0.024 : 0.12, glass ? M.glassPart : M.white, 0, h + 0.05, 0);
    },
    slide(name: string, x0: number, z0: number, x1: number, z1: number, mat: Mat = M.glassPart, h = 2.3, init = 0, top = WALL) {
      const len = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / len, uz = (z1 - z0) / len;
      if (top) c.frame(x0, z0, x1, z1, h, mat === M.glassPart, top);
      const d = c.dyn((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-uz, ux));
      const src = new THREE.Group();
      B(src, len, h, 0.04, mat, 0, 0, 0);
      B(src, len, 0.05, 0.06, M.mullion, 0, 0, 0);
      B(src, len, 0.05, 0.06, M.mullion, 0, h - 0.05, 0);
      for (const e of [-1, 1]) B(src, 0.05, h, 0.06, M.mullion, (e * len) / 2, 0, 0);
      bake(src, d, noAO);
      const bx = d.position.x, bz = d.position.z;
      c.prop(name, init, (v) => d.position.set(bx + ux * len * 0.92 * v, 0, bz + uz * len * 0.92 * v), 1.8);
    },
    /** 조명 구역 — 천장 조명판(아래만 보이는 면) + 바닥에 번지는 빛. */
    zone(name: string, x: number, z: number, w: number, d: number, init = 1, col = 0xffe6bf) {
      const pm = new THREE.MeshBasicMaterial({ map: T.pool, color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      own.push(pm);
      const pool = mesh(inner, planeGeo(w * 1.2, d * 1.2), pm, x, 0.025, z, false);
      pool.rotation.x = -Math.PI / 2;
      pool.receiveShadow = false;
      pool.renderOrder = 2;
      noAO.push(pool);
      const lm = M.track(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1dc, emissiveIntensity: 0, roughness: 1 }), { noShadow: true });
      const n = Math.max(1, Math.round(w / 1.8)), m = Math.max(1, Math.round(d / 1.8)), src = new THREE.Group();
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const p = mesh(src, planeGeo(0.6, 0.6), lm, x - w / 2 + (i + 0.5) * (w / n), WALL - 0.015, z - d / 2 + (j + 0.5) * (d / m), false);
          p.rotation.x = Math.PI / 2;
        }
      bake(src, inner, noAO); // 조명판 여러 장을 그리기 한 번으로
      c.prop(name, init, (v) => {
        pm.opacity = v * 0.26;
        lm.emissiveIntensity = 0.15 + v * 2.6;
      }, 1.4);
    },
    /** 바닥 색 번짐(경보·공기질·난방). pulse면 깜박인다. */
    glow(name: string, x: number, z: number, w: number, d: number, col: number, init = 0, pulse = false) {
      const pm = new THREE.MeshBasicMaterial({ map: T.pool, color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      own.push(pm);
      const pool = mesh(inner, planeGeo(w, d), pm, x, 0.03, z, false);
      pool.rotation.x = -Math.PI / 2;
      pool.receiveShadow = false;
      pool.renderOrder = 3;
      noAO.push(pool);
      const p = c.prop(name, init, (v) => (pm.opacity = v * 0.6), 1.2);
      if (pulse) ticks.push((_, t) => (pm.opacity = p.v * 0.6 * (0.55 + 0.45 * Math.sin(t * 7))));
      return pm;
    },
    /** 캔버스 화면. w가 0이면 같은 이름의 장비 화면으로만 쓰고, 아니면 벽에 판으로 건다(앞 = 로컬 +z). */
    screen(name: string, sc: Screen, w = 0, h = 0, x = 0, y = 0, z = 0, ry = 0, bezel = true) {
      screens.set(name, sc);
      const m = M.track(new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: sc.tex, emissiveIntensity: 1.0, roughness: 0.3 }), { noShadow: true });
      screenMats.set(name, m);
      if (!w) return sc;
      const g = group(inner, x, z, ry, y);
      mesh(g, planeGeo(w, h), m, 0, 0, 0.012, false);
      if (bezel) mesh(g, boxGeo(w + 0.04, h + 0.04, 0.02), M.dark, 0, 0, 0, false);
      return sc;
    },
    /** 불꽃 — 원뿔 몇 개가 흔들린다. */
    flame(name: string, x: number, y: number, z: number) {
      const g = c.dyn(x, y, z);
      const fm = M.track(new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff7a1a, emissiveIntensity: 6, transparent: true, opacity: 0.9 }), { noShadow: true, noAO: true });
      const cones = [0, 1, 2, 3, 4].map((k) => {
        const m = mesh(g, cylGeo(0, 0.22 - k * 0.025, 0.7 + (k % 3) * 0.25, 10), fm, (k - 2) * 0.22, 0.35, ((k % 2) - 0.5) * 0.2, false);
        noAO.push(m);
        return m;
      });
      const p = c.prop(name, 0, (v) => {
        g.visible = v > 0.01;
        g.scale.setScalar(Math.max(0.01, v));
      }, 0.8);
      ticks.push((_, t) => {
        if (p.v < 0.01) return;
        cones.forEach((m, k) => (m.scale.y = 0.75 + 0.35 * Math.abs(Math.sin(t * (9 + k) + k))));
      });
    },
    /** 바람(환기) 입자 — 바닥에서 천장 디퓨저로 빨려 올라간다. */
    airflow(name: string, x: number, z: number, w: number, d: number, col = 0x9fe3ff) {
      const n = 70, r = rng(5);
      const pos = new Float32Array(n * 3), seed = Array.from({ length: n }, () => [r(), r(), r()]);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pm = new THREE.PointsMaterial({ color: col, size: 0.07, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
      own.push(pm);
      const pts = new THREE.Points(geo, pm);
      pts.frustumCulled = false;
      inner.add(pts);
      noAO.push(pts);
      const p = c.prop(name, 0, (v) => (pm.opacity = v * 0.9), 1);
      ticks.push((_, t) => {
        if (p.v < 0.01) return;
        for (let i = 0; i < n; i++) {
          const [a, b, ph] = seed[i], k = (t * 0.35 + ph) % 1;
          pos[i * 3] = x + (a - 0.5) * w * (1 - k * 0.8);
          pos[i * 3 + 1] = 0.2 + k * (WALL - 0.3);
          pos[i * 3 + 2] = z + (b - 0.5) * d * (1 - k * 0.8);
        }
        geo.attributes.position.needsUpdate = true;
      });
    },
    /** 문 위 사용 표시등(초록 = 빔 · 빨강 = 사용 중) */
    lamp(name: string, x: number, y: number, z: number) {
      const lm = M.track(new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x35d07f, emissiveIntensity: 2.5 }), { noShadow: true });
      B(inner, 0.16, 0.05, 0.03, lm, x, y, z);
      const green = new THREE.Color(0x35d07f), red = new THREE.Color(0xff3b2f), amber = new THREE.Color(0xffa31a);
      return (v: number) => lm.emissive.copy(v > 1.5 ? amber : v > 0.5 ? red : green);
    },
  };
  return c;
}
export type Ctx = ReturnType<typeof makeCtx>;

// ---------- 공용 ----------
const PI = Math.PI;
/** 엘리베이터 홀 — 코어 앞 x -8 ~ x0. 홀과 공간 사이 벽은 각 층이 짓는다. */
function hallFloor(c: Ctx, x0: number, mat: Mat) {
  B(c.s, x0 + W / 2, 0.012, D, mat, (-W / 2 + x0) / 2, 0, 0);
}
function desksCluster(c: Ctx, x: number, z: number, n = 2, light = true) {
  const { s, M } = c;
  R(s, n * 1.5, 0.05, 1.5, 0.02, M.whiteGloss, x, 0.72, z);
  for (const e of [-1, 1]) {
    for (const t of [-1, 1]) B(s, 0.05, 0.7, 0.05, M.mullion, x + e * (n * 0.75 - 0.08), 0.02, z + t * 0.66);
    B(s, 0.05, 0.05, 1.36, M.mullion, x + e * (n * 0.75 - 0.08), 0.66, z);
  }
  B(s, n * 1.5 - 0.3, 0.06, 0.16, M.dark, x, 0.6, z);
  // 책상 위 선형 조명 — 천장 장비 바로 아래인 자리는 light = false로 뺀다.
  if (light) pendant(s, M, x, z, n * 1.5 - 0.6);
  R(s, n * 1.5 - 0.1, 0.38, 0.04, 0.015, M.fabricC, x, 0.77, z);
  for (const side of [-1, 1])
    for (let k = 0; k < n; k++) {
      const o = (k - (n - 1) / 2) * 1.5;
      monitor(s, M, x + o, 0.77, z + side * 0.3, side > 0 ? 0 : PI);
      chair(s, M, x + o, z + side * 1.1, side > 0 ? PI : 0);
    }
}
/** 세면대 줄 */
function sinks(c: Ctx, x: number, z: number, n: number, ry: number) {
  const g = group(c.s, x, z, ry);
  R(g, n * 0.7, 0.08, 0.55, 0.02, c.M.stone, 0, 0.82, 0);
  B(g, n * 0.7, 0.8, 0.5, c.M.walnut, 0, 0, -0.02);
  for (let k = 0; k < n; k++) C(g, 0.18, 0.15, 0.03, c.M.whiteGloss, (k - (n - 1) / 2) * 0.7, 0.88, 0.02, 20);
  B(g, n * 0.7, 0.9, 0.02, c.M.mirror, 0, 1.15, -0.27);
}

// ---------- 층별 ----------
const BUILD: Record<FloorKind, (c: Ctx) => void> = {
  // B1 주차장 — 경비폰·주차관제(09) + 전기차 화재감지(13)
  parking(c) {
    const { s, M } = c;
    // 구획선 — 뒷줄 4칸(EV 2칸 초록), 앞줄은 경비실 옆 2칸
    for (const x of [-7.6, -5.0, -2.4, 0.2, 2.8]) B(s, 0.1, 0.005, 4.6, M.lineWhite, x, 0, -2.6);
    for (const x of [-5.0, -2.4]) B(s, 2.5, 0.004, 4.5, M.courtGreen, x - 1.3, 0, -2.6);
    B(s, 13.5, 0.006, 0.12, M.lineYellow, -1.2, 0, 0.0);
    // 주차된 차 · 충전 중인 전기차(화재 시나리오)
    car(s, M, M.paints[2], -6.3, -2.6, PI);
    car(s, M, M.paints[0], 1.5, -2.6, 0);
    car(s, M, M.paints[1], -3.7, -2.55, PI);
    // EV 충전기 2대 + 케이블
    for (const x of [-6.3, -3.7]) {
      R(s, 0.42, 1.4, 0.3, 0.05, M.white, x, 0, -4.82);
      B(s, 0.26, 0.18, 0.02, M.monitor, x, 1.02, -4.66);
      B(s, 0.3, 0.04, 0.04, M.courtGreen, x, 1.32, -4.66);
    }
    mesh(s, cylGeo(0.02, 0.02, 0.5, 6), M.rubber, -3.7, 0.95, -4.5).rotation.x = 0.6;
    // 경비실 — 유리 칸막이 + 책상
    partition(s, M, -8, 1.6, -4.4, 1.6);
    partition(s, M, -4.4, 1.6, -4.4, 2.3);
    partition(s, M, -4.4, 3.2, -4.4, 5);
    desk(s, M, -5.0, 3.6, PI / 2, 1.5, 0.7);
    chair(s, M, -5.85, 3.6, PI / 2);
    monitor(s, M, -4.8, 0.74, 3.95, -PI / 2);
    R(s, 0.9, 1.9, 0.45, 0.03, M.white, -7.5, 0, 3.0);
    // 램프 입구(오른쪽 벽의 어두운 개구부) · 줄무늬 머리
    B(s, 0.04, 2.6, 3.6, M.dark, 7.98, 0, 2.6);
    B(s, 0.06, 0.3, 3.64, M.hazard, 7.9, 2.55, 2.6);
    // 차단기 기둥(팔은 따로 움직인다) · 도어폰 기둥
    R(s, 0.34, 1.0, 0.34, 0.03, M.lineYellow, 3.8, 0, 4.45);
    B(s, 0.12, 1.45, 0.12, M.steel, 6.0, 0, 4.44);
    const arm = c.dyn(3.8, 0.9, 4.3);
    for (let k = 0; k < 6; k++) B(arm, 0.07, 0.07, 0.52, k % 2 ? M.pipeRed : M.white, 0, -0.035, -0.26 - k * 0.52);
    c.prop('gate', 0, (v) => (arm.rotation.x = v * 1.35), 0.9);
    // 들어오는 방문 차량 — 진입로 → 도어폰 앞 정차 → 빈 칸으로
    const vis = c.dyn();
    car(vis, M, M.paints[4], 0, 0, 0);
    const a = new THREE.CatmullRomCurve3([[10.5, 2.7], [8.2, 2.7], [6.25, 2.7]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
    const b = new THREE.CatmullRomCurve3(
      [[6.25, 2.7], [3.2, 2.7], [0.6, 1.6], [-0.9, 0.4], [-1.15, -1.0], [-1.15, -2.55]].map(([x, z]) => new THREE.Vector3(x, 0, z)),
    );
    const tan = new THREE.Vector3();
    c.prop('car', 0, (v) => {
      vis.visible = v > 0.02;
      const [cv, u] = v <= 1 ? [a, v] : [b, v - 1];
      cv.getPointAt(Math.min(1, Math.max(0, u)), vis.position);
      cv.getTangentAt(Math.min(1, Math.max(0.001, u)), tan);
      vis.rotation.y = Math.atan2(tan.x, tan.z);
    }, 0.28);
    // 천장 설비 — 스프링클러 주관 · 가지관 · 헤드, 케이블 트레이, 환기 덕트(플랜지). 천장 장비 자리는 비운다.
    mesh(s, cylGeo(0.09, 0.09, 15.5, 12), M.pipeRed, -0.2, 2.62, -0.6).rotation.z = PI / 2;
    B(s, 15.4, 0.06, 0.4, M.steel, -0.2, 2.7, 1.2);
    for (const x of [-6, -2, 2, 6]) {
      mesh(s, cylGeo(0.025, 0.025, 9.4, 8), M.pipeRed, x, 2.74, 0).rotation.x = PI / 2;
      for (const z of [-3.4, -1.2, 1.0, 3.2]) {
        C(s, 0.012, 0.012, 0.07, M.steel, x, 2.64, z, 6);
        C(s, 0.035, 0.035, 0.008, M.steel, x, 2.635, z, 10);
      }
    }
    B(s, 15.4, 0.4, 0.5, M.pipeGrey, 0, 2.44, -4.5);
    for (let k = 0; k < 10; k++) B(s, 0.04, 0.46, 0.56, M.pipeGrey, -7.2 + k * 1.6, 2.41, -4.5);
    // LED 등 — 위는 흰 몸체, 빛나는 면은 아래로만(위에서 내려다볼 땐 번지지 않는다)
    for (const [x, z] of [[-6.3, -2.6], [-3.7, -2.6], [1.5, -2.6], [4.1, -2.6], [-6.2, 1.7], [-3, 1.7], [0.2, 1.7], [3, 1.7], [6.4, 1.7]] as const) {
      B(s, 1.5, 0.06, 0.12, M.white, x, 2.76, z);
      mesh(s, planeGeo(1.44, 0.08), M.light, x, 2.758, z, false).rotation.x = PI / 2;
    }
    // 기둥 아랫단 경계 띠 · 기둥 번호, 칸 번호 · EV 표지, 차막이, 벽 아랫단 도장, 주행 화살표
    for (const [i, x] of [-2.6, 1.0].entries()) {
      B(s, 0.47, 1.0, 0.47, M.hazard, x, 0, 0.4);
      sign(s, M, x, 2.0, 0.16, PI, 0.3, 0.3, 5 + i);
    }
    for (const [i, x] of [-6.3, -3.7, -1.1, 1.5].entries()) {
      sign(s, M, x, 2.22, -4.97, 0, 0.3, 0.3, 7 + i);
      B(s, 1.4, 0.1, 0.14, M.concrete, x, 0, -4.4);
      for (const e of [-1, 1]) B(s, 0.18, 0.102, 0.142, M.lineYellow, x + e * 0.6, 0, -4.4);
    }
    for (const x of [-6.3, -3.7]) sign(s, M, x, 1.82, -4.97, 0, 0.3, 0.3, 2);
    sign(s, M, -7.97, 1.7, 0.7, PI / 2, 0.36, 0.36, 0);
    sign(s, M, 2.0, 2.3, 1.2, 0, 0.6, 0.3, 4);
    B(s, 0.012, 0.42, 0.012, M.steel, 2.0, 2.45, 1.2);
    for (const [w, d, x, z] of [[16, 0.02, 0, -4.99], [0.02, 2, -7.99, -4], [12.4, 0.02, 1.8, 4.99], [0.02, 5.8, 7.99, -2.1]] as const) {
      B(s, w, 1.1, d, M.courtGreen, x, 0, z);
      B(s, w + 0.002, 0.08, d + 0.002, M.lineYellow, x, 1.1, z);
    }
    for (const x of [-2.5, 4.0]) {
      B(s, 1.1, 0.006, 0.14, M.lineWhite, x + 0.25, 0, 2.7);
      for (const e of [-1, 1]) B(s, 0.5, 0.006, 0.14, M.lineWhite, x - 0.15, 0, 2.7 + e * 0.13).rotation.y = e * 0.6;
    }
    // 화재 경보 — 전기차 아래 열·불꽃, 층 전체 붉은 경광
    c.glow('heat', -3.7, -2.6, 3.4, 5.4, 0xff4a1a);
    c.flame('fire', -3.7, 0.25, -1.4);
    c.glow('alarm', 0, 0, 18, 12, 0xff2a2a, 0, true);
    c.zone('lb', 0, -2.6, 12, 4);
  },

  // 1F 로비 — 클라우드 로비폰(08)
  lobby(c) {
    const { s, M } = c;
    // 출입 캐노피 · 인터콤 기둥 둘(왼쪽 S535 얼굴 인식, 오른쪽 X915 호출)
    R(s, 6.4, 0.14, 2.7, 0.02, M.fin, -1, WALL - 0.28, D / 2 + 1.38);
    for (const x of [-3.4, -1, 1.4])
      for (const z of [D / 2 + 0.8, D / 2 + 1.9]) mesh(s, planeGeo(0.18, 0.18), M.light, x, WALL - 0.282, z, false).rotation.x = PI / 2;
    for (const x of [-3.9, 1.9]) C(s, 0.07, 0.07, WALL - 0.28, M.fin, x, 0, D / 2 + 2.4, 12);
    B(s, 2.2, 0.008, 1.2, M.rubberMat, -1.0, 0, 4.3);
    for (const x of [-3.4, 1.1]) B(s, 0.24, 1.75, 0.12, M.spandrel, x, 0, 5.5);
    // 공동현관 문틀 + 미닫이 유리문 두 짝
    for (const x of [-2.25, 0.25]) B(s, 0.12, 2.45, 0.2, M.dark, x, 0, D / 2);
    B(s, 2.6, 0.14, 0.2, M.dark, -1, 2.35, D / 2);
    c.slide('door', -1.0, D / 2 - 0.06, -2.2, D / 2 - 0.06, M.glassPart, 2.32, 0, 0);
    c.slide('door2', -1.0, D / 2 - 0.11, 0.2, D / 2 - 0.11, M.glassPart, 2.32, 0, 0);
    c.props.get('door')!.apply = ((f) => (v: number) => {
      f(v);
      c.props.get('door2')?.apply(v);
    })(c.props.get('door')!.apply);
    c.props.delete('door2');
    // 안내 데스크와 뒷벽(브랜드 띠)
    R(s, 3.2, 1.02, 0.8, 0.08, M.oak, -1.0, 0, -2.2);
    R(s, 3.3, 0.05, 0.9, 0.02, M.whiteGloss, -1.0, 1.02, -2.2);
    chair(s, M, -1.0, -3.0, 0);
    B(s, 5.6, WALL, 0.14, M.slat, -1.0, 0, -4.0);
    B(s, 1.8, 0.22, 0.03, M.brand, -1.0, 1.7, -3.92);
    // 라운지
    rug(s, M, -5.8, 3.0, 3.0, 2.6);
    floorLamp(s, M, -7.4, 4.4);
    sofa(s, M, -7.1, 3.0, PI / 2, 2.2);
    sofa(s, M, -5.6, 4.3, PI, 1.6);
    roundTable(s, M, -5.7, 3.0, 0.42, 0.42, M.oak);
    // 관리실(유리) — 경비폰과 CCTV 모니터
    partition(s, M, 3.4, -5, 3.4, -2.1);
    partition(s, M, 3.4, -1.0, 8, -1.0);
    c.door('mdoor', 3.4, -2.05, 3.4, -1.05, 1, M.glassPart);
    cabinet(s, M, 7.6, -2.0, -PI / 2, 1.6, 0.9, 0.45);
    R(s, 3.6, 0.05, 0.9, 0.02, M.whiteGloss, 5.7, 0.72, -3.4);
    B(s, 3.5, 0.66, 0.05, M.dark, 5.7, 0.06, -3.0);
    for (const dx of [-1, 0, 1]) monitor(s, M, 5.7 + dx * 0.72, 0.77, -3.6, 0);
    chair(s, M, 5.2, -2.4, PI);
    B(s, 4.4, 1.5, 0.06, M.dark, 5.7, 1.1, -4.9);
    // 무인 택배함(오른쪽 벽)
    for (let k = 0; k < 4; k++) {
      R(s, 0.55, 1.9, 0.8, 0.02, M.white, 7.6, 0, 1.0 + k * 0.82);
      for (let j = 0; j < 4; j++) B(s, 0.01, 0.01, 0.74, M.mullion, 7.32, 0.45 + j * 0.45, 1.0 + k * 0.82);
    }
    mesh(s, planeGeo(0.5, 0.32), M.monitor, 7.318, 1.3, 1.82, false).rotation.y = -PI / 2;
    plant(s, M, -7.4, 0.9, 1.1);
    plant(s, M, 2.8, -3.4, 1.3);
    c.zone('ll', -1, 1, 9, 6);
  },

  // 2F 무인샵(10)
  shop(c) {
    const { s, M } = c;
    hallFloor(c, -5, M.stone);
    // 매장 앞 — 문설주(장비 자리)는 막힌 벽, 나머지는 유리
    wall(s, M, -5, -1.4, -5, -0.4);
    wall(s, M, -5, 0.8, -5, 2.0);
    partition(s, M, -5, -5, -5, -1.4);
    partition(s, M, -5, 2.0, -5, 5);
    c.slide('door', -5.03, -0.4, -5.03, 0.8, M.glassPart, 2.3);
    B(s, 0.14, 0.5, 1.2, M.kidB, -5.0, 2.4, 0.2);
    // 냉동 쇼케이스(뒤) · 진열대 · 키오스크 · 뽑기 기계
    for (const x of [-3.6, -2.2, -0.8]) freezer(s, M, x, -4.4, 0, 1.3);
    freezer(s, M, 6.6, -4.4, 0, 1.6);
    B(s, 2.4, 1.1, 0.1, M.white, 6.6, 0, -4.88);
    for (const z of [-1.8, 1.8]) shelf(s, M, -1.4, z, 0, 3.2);
    shelf(s, M, 3.0, -1.8, PI / 2, 2.2);
    for (const x of [5.6, 6.6, 7.5]) claw(s, M, x, 4.3, PI);
    R(s, 1.6, 0.9, 0.6, 0.03, M.walnut, 4.7, 0, 3.0);
    plant(s, M, -4.4, 4.4, 1.0);
    c.zone('ls', 1, 0, 12, 9);
    c.glow('fz', 6.6, -4.0, 2.8, 2.2, 0xff2a2a, 0, true);
  },

  // 3F 키즈카페 — 무인 출입(16)
  kids(c) {
    const { s, M } = c;
    hallFloor(c, -5.5, M.stone);
    // 입구 벽 — 입장 게이트(QR) · 퇴장 게이트(보호자 얼굴)
    wall(s, M, -5.5, -5, -5.5, -2.3);
    wall(s, M, -5.5, -1.1, -5.5, 0.5);
    wall(s, M, -5.5, 1.7, -5.5, 5);
    for (const [nm, z0] of [['gin', -2.25], ['gout', 0.55]] as const) {
      const g = c.dyn(-5.5, 0, z0);
      R(g, 0.1, 1.0, 1.1, 0.03, M.kidD, 0, 0, 0.55);
      c.prop(nm, 0, (v) => (g.rotation.y = -v * 1.4), 1.6);
    }
    c.screen('kids', makeScreen(960, 600, paintKids(() => ({
      inside: c.get('inside'), cap: 60, wait: c.get('wait'), soon: c.get('soon'), alert: c.get('alert') > 0.5,
    })), '', false), 1.2, 0.75, -5.57, 1.75, -0.3, -PI / 2);
    c.main = 'kids';
    c.val('inside', 38);
    c.val('wait', 0);
    c.val('soon', 3);
    c.prop('alert', 0, () => c.screens.get('kids')?.mark(), Infinity);
    for (const k of ['inside', 'wait', 'soon']) {
      const p = c.props.get(k)!;
      p.apply = () => c.screens.get('kids')?.mark();
    }
    // 볼풀 · 미끄럼틀 집 · 매트
    B(s, 10.6, 0.03, 9.6, M.softFloor, 2.6, 0, 0);
    R(s, 4.2, 0.55, 3.0, 0.1, M.kidD, 1.2, 0, -3.2);
    const r = rng(11);
    for (let k = 0; k < 140; k++) {
      const m = mesh(s, cylGeo(0.07, 0.07, 0.01, 6), [M.kidA, M.kidB, M.kidC][k % 3], 1.2 + (r() - 0.5) * 3.8, 0.56, -3.2 + (r() - 0.5) * 2.6, false);
      m.scale.set(1, 6, 1);
    }
    R(s, 1.6, 1.6, 1.6, 0.06, M.kidA, 5.6, 0, -3.6);
    R(s, 1.8, 0.1, 1.8, 0.04, M.kidB, 5.6, 1.6, -3.6);
    const slide = mesh(s, boxGeo(0.7, 0.06, 2.6), M.kidC, 5.6, 0.85, -1.7);
    slide.rotation.x = -0.55;
    // 보호자 카페
    for (const [x, z] of [[-3.4, 3.2], [-1.4, 3.6], [0.6, 3.2]] as const) {
      roundTable(s, M, x, z, 0.4);
      chair(s, M, x - 0.6, z, PI / 2);
      chair(s, M, x + 0.6, z, -PI / 2);
    }
    R(s, 2.2, 1.0, 0.6, 0.04, M.oak, 6.2, 0, 2.8);
    plant(s, M, 7.4, 4.4, 1.0);
    // 말랑한 블록 놀이 구역
    for (const [w, h, x, z, m] of [[0.6, 0.45, 3.0, 3.9, M.kidA], [0.5, 0.3, 3.6, 3.3, M.kidC], [0.45, 0.6, 2.4, 3.3, M.kidD], [0.9, 0.25, 3.2, 4.5, M.kidB]] as const)
      R(s, w, h, w, 0.08, m, x, 0.03, z);
    c.zone('lk', 1.5, 0, 12, 9);
  },

  // 4F 스포츠시설(11) — 기둥 없는 큰 경간, 코트 둘
  sports(c) {
    const { s, M } = c;
    hallFloor(c, -5.6, M.stone);
    wall(s, M, -5.6, -5, -5.6, -1.3);
    wall(s, M, -5.6, -0.1, -5.6, 5);
    c.slide('door', -5.62, -1.3, -5.62, -0.1, M.glassPart, 2.3);
    for (const [x0, x1] of [[-4.9, 0.9], [1.7, 7.5]]) {
      const cx = (x0 + x1) / 2, w = x1 - x0;
      B(s, w + 0.6, 0.012, 9.4, M.courtGreen, cx, 0, 0);
      for (const z of [-4.4, 4.4, -1.6, 1.6]) B(s, w, 0.004, 0.05, M.lineWhite, cx, 0.012, z);
      for (const x of [x0, x1, cx]) B(s, 0.05, 0.004, 8.8, M.lineWhite, x, 0.012, 0);
      for (const x of [x0 - 0.1, x1 + 0.1]) C(s, 0.03, 0.03, 1.55, M.steel, x, 0, 0, 8);
      B(s, w + 0.2, 0.7, 0.015, M.glassPart, cx, 0.85, 0);
      B(s, w + 0.2, 0.04, 0.03, M.whiteGloss, cx, 1.53, 0);
    }
    c.zone('la', -2.0, 0, 6, 9, 0);
    c.zone('lb', 4.6, 0, 6, 9, 0);
    sofa(s, M, -7.2, 3.6, PI / 2, 1.8);
    R(s, 0.34, 1.1, 0.34, 0.04, M.white, -6.2, 0, 4.6);
    C(s, 0.12, 0.12, 0.3, M.glassPart, -6.2, 1.1, 4.6, 14);
    plant(s, M, -7.4, -4.4, 1.2);
  },

  // 5F 커뮤니티센터(07) — GX룸 + 피트니스
  comm(c) {
    const { s, M } = c;
    // GX룸 — 뒤쪽 왼편, 거울 벽
    wall(s, M, -0.3, -5, -0.3, 0);
    partition(s, M, -8, 0, -1.7, 0);
    c.slide('gd', -0.4, -0.02, -1.7, -0.02, M.glassPart, 2.3);
    B(s, 7.6, 0.012, 4.9, M.wood, -4.15, 0, -2.5);
    B(s, 7.4, 2.2, 0.03, M.mirror, -4.15, 0.25, -4.92);
    B(s, 1.0, 0.5, 0.35, M.dark, -1.2, 0, -4.6);
    R(s, 1.1, 0.32, 0.24, 0.05, M.white, -4.0, 2.25, -4.82);
    B(s, 0.4, 0.04, 0.25, M.oak, -6.6, 1.55, -4.8);
    // 피트니스 — 러닝머신은 창(뒤)을 본다, 자전거는 앞쪽
    B(s, 8.2, 0.012, 9.8, M.rubberMat, 3.9, 0, 0);
    for (const x of [1.0, 2.3, 3.6, 4.9]) treadmill(s, M, x, -3.6, PI);
    for (const x of [1.4, 2.6, 3.8]) bike(s, M, x, 3.4, 0);
    for (const z of [-1.2, 0.6]) {
      R(s, 1.6, 0.45, 0.6, 0.04, M.dark, 6.6, 0, z);
      // 덤벨 — 양 끝 원판 + 손잡이
      for (let k = 0; k < 5; k++) {
        const g = group(s, 6.0 + k * 0.3, z, 0, 0.51);
        mesh(g, cylGeo(0.012, 0.012, 0.26, 6), M.steel, 0, 0, 0).rotation.x = PI / 2;
        for (const e of [-1, 1]) mesh(g, cylGeo(0.05 + k * 0.006, 0.05 + k * 0.006, 0.05, 12), M.rubber, 0, 0, e * 0.12).rotation.x = PI / 2;
      }
    }
    for (const x of [-5.6, -4.4, -3.2, -2.0]) B(s, 0.6, 0.006, 1.7, M.fabricC, x, 0.012, -2.2);
    art(s, M, -0.23, 1.6, -1.4, PI / 2, 1.0, 0.7, 2);
    // 안내 · 라운지
    R(s, 2.2, 1.0, 0.6, 0.04, M.oak, -5.2, 0, 2.0);
    sofa(s, M, -3.2, 4.3, PI, 2.0);
    plant(s, M, -7.4, 4.4, 1.1);
    c.zone('lgx', -4.15, -2.5, 7.4, 4.6, 0.15);
    c.zone('lfit', 3.9, 0, 8, 9.5, 1);
    c.glow('cool', -4.0, -3.0, 5, 3.4, 0x58b7ff);
  },

  // 6F 강의실(14)
  edu(c) {
    const { s, M } = c;
    wall(s, M, -8, 0, 3.4, 0);
    wall(s, M, 4.4, 0, 5, 0);
    wall(s, M, 5, -5, 5, 0);
    c.door('door', 3.4, 0, 4.4, 0, 1);
    // 스크린(복도 쪽 벽 안쪽) · 강단
    const scr = M.track(new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: c.T.screen, emissiveIntensity: 0 }), { noShadow: true });
    B(s, 3.0, 1.8, 0.03, M.whiteGloss, -3.0, 0.8, -0.08);
    const sm = mesh(c.inner, planeGeo(2.9, 1.7), scr, -3.0, 1.7, -0.1, false);
    sm.rotation.y = PI;
    c.prop('proj', 0, (v) => (scr.emissiveIntensity = v * 1.3), 1.5);
    B(s, 0.5, 0.18, 0.4, M.white, -3.0, WALL - 0.4, -2.6);
    R(s, 0.6, 1.05, 0.45, 0.03, M.oak, 0.4, 0, -0.7);
    // 책상 줄(학생은 +z = 스크린을 본다)
    for (const z of [-4.1, -3.0, -1.9]) classRow(s, M, -3.0, z + 0.55, 7, 0.95);
    // 복도 라운지 · 교수 휴게실
    for (const x of [-6, -2.5, 1.0]) {
      roundTable(s, M, x, 3.0, 0.45);
      chair(s, M, x - 0.65, 3.0, PI / 2);
      chair(s, M, x + 0.65, 3.0, -PI / 2);
    }
    desk(s, M, 6.5, -3.0, 0, 1.4);
    chair(s, M, 6.5, -3.7, 0);
    cabinet(s, M, 6.8, -4.72, 0, 1.6, 1.0, 0.4, M.oak);
    // 칠판 · 복도 그림 · 창가 수납장 · 화분
    B(s, 1.6, 1.1, 0.02, M.whiteGloss, 1.9, 0.9, -0.075);
    B(s, 1.64, 0.03, 0.06, M.steel, 1.9, 0.88, -0.09);
    art(s, M, -5.0, 1.6, 0.07, 0, 1.1, 0.75, 0);
    art(s, M, -1.2, 1.6, 0.07, 0, 0.8, 0.8, 1);
    cabinet(s, M, -5.0, 4.72, PI, 2.4, 0.85, 0.4, M.oak);
    plant(s, M, 4.6, 4.4, 1.1);
    sofa(s, M, 6.5, -0.9, PI, 1.8);
    c.zone('lc1', -3.0, -1.3, 10, 2.4);
    c.zone('lc2', -3.0, -3.8, 10, 2.4);
    c.zone('lcor', -1.5, 2.5, 13, 4.6, 0.25);
  },

  // 7F 출입관제(04)
  access(c) {
    const { s, M } = c;
    hallFloor(c, -4.8, M.stone);
    wall(s, M, -4.8, -5, -4.8, -1.6);
    wall(s, M, -4.8, -0.4, -4.8, 1.0);
    wall(s, M, -4.8, 2.2, -4.8, 5);
    c.slide('dq', -4.82, -1.6, -4.82, -0.4);
    c.slide('df', -4.82, 1.0, -4.82, 2.2);
    R(s, 1.8, 1.05, 0.6, 0.04, M.walnut, -6.6, 0, 3.6);
    sofa(s, M, -7.2, -3.4, PI / 2, 1.8);
    art(s, M, -4.87, 1.6, 3.9, -PI / 2, 1.0, 0.7, 3);
    cabinet(s, M, 1.0, 4.72, PI, 3.0, 0.75, 0.4);
    B(s, 2.9, 0.06, 0.3, M.steel, 6.45, 2.5, -4.2);
    // 서버실 — 오른쪽 뒤
    wall(s, M, 4.6, -5, 4.6, -2.9);
    wall(s, M, 4.6, -1.8, 8, -1.8);
    c.door('ds', 4.6, -1.85, 4.6, -2.85, -1, M.steel);
    for (let k = 0; k < 4; k++) {
      R(s, 0.6, 2.0, 1.0, 0.02, M.dark, 5.4 + k * 0.7, 0, -4.2);
      for (let j = 0; j < 8; j++) B(s, 0.5, 0.02, 0.01, M.brand, 5.4 + k * 0.7, 0.3 + j * 0.2, -3.69);
    }
    // 사무실
    for (const [x, z] of [[-2.6, 2.6], [1.0, 2.6], [4.6, 2.6], [1.0, -2.6]] as const) desksCluster(c, x, z);
    // 방문 상담 테이블
    roundTable(s, M, -2.6, -2.8, 0.5);
    chair(s, M, -3.3, -2.8, PI / 2);
    chair(s, M, -1.9, -2.8, -PI / 2);
    plant(s, M, -4.3, -4.5, 1.2);
    c.zone('lo', 1.6, 0, 12, 9.5, 1);
  },

  // 8F 전력관제(03) — 구역별 조명 · 전력 대시보드
  power(c) {
    const { s, M } = c;
    for (const [x, z] of [[-4.4, -2.4], [-0.8, -2.4], [2.8, -2.4], [-4.4, 2.6], [-0.8, 2.6], [2.8, 2.6]] as const) desksCluster(c, x, z, 2, !(x === 2.8 && z < 0));
    // 분전반 · 대시보드 벽
    wall(s, M, 6.0, -5, 6.0, -1.5);
    B(s, 1.6, 2.0, 0.45, M.panel, 7.1, 0, -4.7);
    B(s, 0.01, 1.8, 0.01, M.dark, 7.1, 0.1, -4.47);
    wall(s, M, 7.9, -1.2, 7.9, 4.2, M.slat, WALL, 0.1);
    c.screen('pw', makeScreen(1230, 710, paintPower(() => ({ kw: c.get('kw'), peak: c.get('peak'), zones: [c.get('lw'), c.get('la'), c.get('lb')] })), ''));
    c.main = 'pw';
    c.val('kw', 312);
    c.val('peak', 0);
    for (const k of ['kw', 'peak']) c.props.get(k)!.apply = () => c.screens.get('pw')?.mark();
    sofa(s, M, 6.8, 3.6, -PI / 2, 1.8);
    plant(s, M, 7.3, -0.7, 1.2);
    c.zone('lw', -0.8, 2.6, 11, 4.4);
    c.zone('la', -2.6, -2.4, 7.4, 4.6);
    c.zone('lb', 2.8, -2.4, 3.4, 4.6);
    for (const k of ['lw', 'la', 'lb']) {
      const p = c.props.get(k)!, f = p.apply;
      p.apply = (v) => {
        f(v);
        c.screens.get('pw')?.mark();
      };
    }
  },

  // 9F 실내 공기질(05) — 세미나실이 붐비면 CO₂가 오른다
  air(c) {
    const { s, M } = c;
    hallFloor(c, -5.4, M.stone);
    wall(s, M, -5.4, -5, -5.4, 0);
    wall(s, M, 1.8, -5, 1.8, 0);
    partition(s, M, -5.4, 0, -1.6, 0);
    partition(s, M, -0.6, 0, 1.8, 0);
    c.slide('sd', -1.6, -0.02, -0.6, -0.02);
    // 세미나 테이블
    R(s, 5.0, 0.05, 1.4, 0.03, M.oak, -1.8, 0.72, -2.6);
    B(s, 3.6, 0.7, 0.4, M.dark, -1.8, 0.02, -2.6);
    for (let k = 0; k < 5; k++) for (const side of [-1, 1]) chair(s, M, -3.8 + k * 1.0, -2.6 + side * 1.05, side > 0 ? PI : 0);
    tv(s, M, -5.32, 0.9, -2.6, PI / 2, 1.6);
    cabinet(s, M, -5.13, -2.6, PI / 2, 1.6, 0.6, 0.4, M.walnut);
    art(s, M, 1.73, 1.6, -0.9, -PI / 2, 0.8, 0.6, 0);
    // 공기청정기 · 산소발생기 · 전열교환기 디퓨저
    R(s, 0.38, 1.0, 0.38, 0.06, M.white, 1.4, 0, -4.5);
    C(s, 0.13, 0.13, 0.01, M.dark, 1.4, 1.0, -4.5, 24);
    R(s, 0.36, 0.7, 0.3, 0.05, M.whiteGloss, -5.1, 0, -1.0);
    for (const x of [-3.5, -0.2]) {
      const d = mesh(c.inner, planeGeo(0.6, 0.6), M.steel, x, WALL - 0.01, -2.6, false);
      d.rotation.x = PI / 2;
    }
    for (const [x, z] of [[4.8, -2.4], [-4.4, 2.6], [-0.8, 2.6], [3.0, 2.6]] as const) desksCluster(c, x, z);
    const co2 = c.glow('co2', -1.8, -2.5, 7.4, 5.4, 0x35d07f, 0);
    const g = new THREE.Color(0x35d07f), y = new THREE.Color(0xffc21a), r = new THREE.Color(0xff3b2f);
    const p = c.props.get('co2')!;
    p.rate = 0.12;
    p.apply = (v) => {
      co2.opacity = 0.3;
      co2.color.copy(v < 0.5 ? g.clone().lerp(y, v * 2) : y.clone().lerp(r, (v - 0.5) * 2));
    };
    p.apply(0);
    c.airflow('vent', -1.8, -2.6, 6.4, 4.4);
    c.glow('o2', -4.9, -1.0, 2.2, 2.0, 0x7fd8ff);
    c.glow('pm', 1.0, -4.0, 2.6, 2.4, 0xc6a3ff);
    c.zone('lsem', -1.8, -2.5, 6.8, 4.6);
    c.zone('loff', 0.8, 2.6, 13, 4.4);
  },

  // 10F 스마트회의실(02) — 회의실 셋, 문 옆 기둥에 명판 · 현황판 · 출입 단말
  meet(c) {
    const { s, M } = c;
    hallFloor(c, -5, M.stone);
    wall(s, M, -5, -5, -5, 0.7);
    // 앞벽(복도 쪽) — 유리 · 문 · 장비 기둥(솔리드)
    const ROOMS = [
      { no: '10-1', nm: '대회의실', x0: -5, x1: 1.4, pier: [-3.6, -2.0], door: [-2.0, -1.0] },
      { no: '10-2', nm: '소회의실', x0: 1.4, x1: 4.8, pier: [2.6, 3.6], door: [3.6, 4.4] },
      { no: '10-3', nm: '임원회의실', x0: 4.8, x1: 8, pier: [5.6, 6.6], door: [6.6, 7.4] },
    ];
    ROOMS.forEach((r, i) => {
      partition(s, M, r.x0, 0.7, r.pier[0], 0.7);
      wall(s, M, r.pier[0], 0.7, r.pier[1], 0.7, M.slat, WALL, 0.16);
      partition(s, M, r.door[1], 0.7, r.x1, 0.7);
      if (i) wall(s, M, r.x0, -5, r.x0, 0.7);
      c.door(`d${i + 1}`, r.door[1], 0.72, r.door[0], 0.72, -1, M.glassPart, 2.3);
      const room = { no: r.no, nm: r.nm, floor: '10F' };
      // 명판(전자라벨) · 현황판(태블릿) — 장비 화면으로 붙는다(복도 쪽 면 z = 0.78)
      c.screen(`p${i + 1}`, makeScreen(600, 375, paintPlate(room), 'p'));
      c.screen(`b${i + 1}`, makeScreen(960, 600, paintBoard(room), i === 1 ? 'busy' : 'free'));
    });
    c.main = 'b1';
    // 10-1 대회의실 — 긴 테이블, 디스플레이(뒤 유리벽 앞 스탠드), 커튼
    R(s, 3.8, 0.06, 1.4, 0.03, M.walnut, -1.8, 0.72, -2.2);
    B(s, 2.4, 0.7, 0.4, M.dark, -1.8, 0.02, -2.2);
    for (let k = 0; k < 4; k++) for (const side of [-1, 1]) chair(s, M, -3.3 + k * 1.0, -2.2 + side * 1.0, side > 0 ? PI : 0, M.leather);
    chair(s, M, 0.55, -2.2, -PI / 2, M.leather);
    B(s, 0.2, 0.9, 0.5, M.dark, -1.8, 0, -4.55);
    B(s, 2.0, 1.15, 0.06, M.dark, -1.8, 0.9, -4.5);
    const dm = M.track(new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: c.T.screen, emissiveIntensity: 0 }), { noShadow: true });
    mesh(c.inner, planeGeo(1.92, 1.07), dm, -1.8, 1.475, -4.465, false);
    c.prop('disp', 0, (v) => (dm.emissiveIntensity = v * 1.4), 1.5);
    B(s, 6.4, 0.03, 0.05, M.mullion, -1.8, 2.84, -4.82);
    const cur = c.dyn(-4.95, 0.04, -4.82);
    const panels = [0, 1, 2, 3, 4, 5].map((k) => {
      const m = B(cur, 1.1, 2.76, 0.06, M.fabricB, 0.55 + k * 0.05, 0, 0);
      return m;
    });
    c.prop('curtain', 0, (v) => panels.forEach((m, k) => (m.position.x = 0.55 + k * (0.05 + v * 1.0))), 0.6);
    // 10-2 · 10-3
    roundTable(s, M, 3.1, -2.4, 0.6);
    for (const [dx, dz, ry] of [[-0.85, 0, PI / 2], [0.85, 0, -PI / 2], [0, -0.85, 0], [0, 0.85, PI]] as const) chair(s, M, 3.1 + dx, -2.4 + dz, ry);
    R(s, 2.2, 0.06, 1.0, 0.03, M.walnut, 6.4, 0.72, -2.4);
    for (const z of [-3.1, -1.7]) for (const x of [5.8, 7.0]) chair(s, M, x, z, z < -2.4 ? 0 : PI, M.leather);
    // 복도 앞 핫데스크 · 라운지
    for (const x of [-3.0, 0.6]) desksCluster(c, x, 3.6);
    sofa(s, M, 6.4, 4.2, PI, 2.2);
    plant(s, M, 7.4, 2.0, 1.1);
    art(s, M, 1.33, 1.6, -2.2, -PI / 2, 1.2, 0.8, 0);
    art(s, M, -5.07, 1.6, -2.0, -PI / 2, 0.9, 0.9, 1);
    pendant(s, M, -1.7, -2.2, 2.0);
    plant(s, M, -4.4, 4.4, 1.0);
    c.zone('l1', -1.8, -2.2, 5.6, 4.6, 0.1);
    c.zone('l2', 3.1, -2.2, 2.8, 4.4, 1);
    c.glow('uv', -1.8, -2.2, 6, 5, 0x9b6bff, 0, true);
  },

  // 11F 릴렉스룸 + 화장실(19) — 칸마다 · 안마의자 방마다 재실을 현황판(DID)에 띄운다
  relax(c) {
    const { s, M } = c;
    hallFloor(c, -6, M.stone);
    B(s, 14, 0.012, 4.1, M.tile, 1, 0, -2.95);
    // 복도 뒷벽(화장실 앞) · 앞벽(안마의자실 · 릴렉스룸)
    wall(s, M, -6, -5, -6, -0.9);
    wall(s, M, -6, 1.0, -6, 5);
    wall(s, M, -6, -0.9, -5.4, -0.9);
    wall(s, M, -4.6, -0.9, 3.7, -0.9);
    wall(s, M, 4.5, -0.9, 8, -0.9);
    wall(s, M, -1.0, -5, -1.0, -0.9);
    wall(s, M, 4.6, -5, 4.6, -0.9);
    // 남자 화장실 칸 4 · 여자 화장실 칸 5 (칸 문은 사용 중이면 닫힌다)
    const stalls = (pre: string, xs: number[], x0: number) => {
      const xl = [x0, ...xs.map((x) => x + 0.45)];
      xl.forEach((x) => B(s, 0.04, 1.95, 1.55, M.laminate, x, 0.12, -4.2));
      xs.forEach((x, i) => {
        B(s, 0.4, 0.42, 0.6, M.whiteGloss, x, 0, -4.6);
        const name = `${pre}${i + 1}`;
        const d = c.dyn(x - 0.4, 0.12, -3.42);
        B(d, 0.78, 1.83, 0.04, M.laminate, 0.39, 0, 0);
        const lamp = c.lamp(`${name}L`, x, 2.12, -3.4);
        let last = -1;
        c.prop(name, 0, (v) => {
          d.rotation.y = (1 - v) * 1.2;
          lamp(v);
          if (Math.round(v) !== last) c.screens.get('relax')?.mark();
          last = Math.round(v);
        }, 3);
        B(s, 0.85, 0.05, 0.05, M.laminate, x, 2.05, -3.42);
      });
    };
    stalls('m', [-4.15, -3.25, -2.35, -1.45], -4.6);
    stalls('w', [-0.35, 0.55, 1.45, 2.35, 3.25], -0.8);
    sinks(c, -5.2, -2.1, 2, PI / 2);
    sinks(c, 4.0, -2.1, 2, -PI / 2);
    // 안마의자실 4개 — 방마다 문 · 의자(창을 본다)
    for (let i = 0; i < 4; i++) {
      const x0 = -6 + i * 1.6, cx = x0 + 0.8;
      if (i) wall(s, M, x0, 1.0, x0, 5);
      wall(s, M, x0, 1.0, x0 + 0.5, 1.0);
      wall(s, M, x0 + 1.4, 1.0, x0 + 1.6, 1.0);
      massageChair(s, M, cx, 3.4);
      B(s, 1.5, 0.012, 3.9, M.carpet, cx, 0, 3.0);
      c.door(`d${i + 1}`, x0 + 0.5, 1.0, x0 + 1.4, 1.0, 1);
      const lamp = c.lamp(`c${i + 1}L`, cx, 2.3, 0.93);
      c.prop(`c${i + 1}`, 0, (v) => {
        lamp(v);
        c.screens.get('relax')?.mark();
      }, Infinity);
      c.val(`ct${i + 1}`, 0);
    }
    wall(s, M, 0.4, 1.0, 0.4, 5);
    // 릴렉스룸 — 침대형 라운저 · 조도 낮춤
    wall(s, M, 0.4, 1.0, 1.4, 1.0);
    wall(s, M, 2.4, 1.0, 8, 1.0);
    B(s, 7.6, 0.012, 4.0, M.carpet, 4.2, 0, 3.0);
    for (const x of [1.6, 3.2, 4.8]) bed(s, M, x, 3.6, PI, 1.0, 2.0, M.blanket2);
    for (const x of [6.4, 7.4]) lounger(s, M, x, 3.4, 0);
    plant(s, M, 7.5, 1.5, 1.0);
    art(s, M, -6.07, 1.6, 3.0, -PI / 2, 1.0, 0.7, 2);
    // 엘리베이터 홀 벽의 55" DID — 재실 현황판
    c.screen('relax', makeScreen(1280, 720, paintRelax(() => ({
      men: [1, 2, 3, 4].map((k) => Math.round(c.get(`m${k}`))),
      women: [1, 2, 3, 4, 5].map((k) => Math.round(c.get(`w${k}`))),
      chairs: [1, 2, 3, 4].map((k) => ({ s: Math.round(c.get(`c${k}`)), sec: c.get(`ct${k}`) })),
      relax: c.get('rx'), cap: 12, temp: 24.1, co2: 820, hum: 41, clock: '14:20',
    })), '', true));
    c.main = 'relax';
    c.prop('rx', 7, () => c.screens.get('relax')?.mark(), Infinity);
    // 안마의자 타이머 — 1초가 30초처럼 흐른다
    c.ticks.push((dt) => {
      for (let k = 1; k <= 4; k++) {
        const st = Math.round(c.get(`c${k}`)), p = c.props.get(`ct${k}`)!;
        if (st === 1) p.v = Math.max(0, p.v - dt * 30);
        else if (st === 2) p.v += dt * 30;
      }
    });
    c.zone('lr', 4.2, 3.0, 7.2, 3.6, 0.35, 0xffc98a);
  },

  // 12F AI 코파일럿 관제실(01, 개발 중 개념)
  copilot(c) {
    const { s, M } = c;
    B(s, 16, 0.012, 10, M.laminate, 0, 0, 0);
    // 비디오 월
    B(s, 6.2, 2.3, 0.3, M.dark, 0.6, 0.35, -4.75);
    c.screen('cop', makeScreen(1800, 600, paintCopilot(), 'brief', true), 6.0, 2.0, 0.6, 1.5, -4.58, 0, false);
    c.main = 'cop';
    // 관제 데스크 두 줄(벽을 본다)
    for (const z of [-2.0, -0.2])
      for (const x of [-2.0, 0.0, 2.2]) {
        desk(s, M, x, z, PI, 1.8, 0.8, M.dark);
        for (const dx of [-0.45, 0.45]) monitor(s, M, x + dx, 0.74, z - 0.1, 0);
        chair(s, M, x, z + 0.75, PI);
      }
    // 유리 회의실(앞쪽)
    partition(s, M, 2.0, 1.8, 8, 1.8);
    partition(s, M, 2.0, 1.8, 2.0, 5);
    R(s, 2.4, 0.06, 1.1, 0.03, M.walnut, 5.0, 0.72, 3.4);
    for (const x of [4.2, 5.0, 5.8]) for (const z of [2.6, 4.2]) chair(s, M, x, z, z < 3.4 ? 0 : PI);
    sofa(s, M, -6.2, 3.8, PI, 2.4);
    rug(s, M, -6.2, 3.0, 3.0, 2.2, M.rug2);
    roundTable(s, M, -6.2, 2.8, 0.45, 0.42, M.oak);
    bookcase(s, M, -7.78, 1.6, PI / 2, 1.4, 1.9);
    plant(s, M, -7.4, -4.4, 1.2);
    for (const z of [-2.0, -0.2]) pendant(s, M, 0.1, z - 0.3, 5.4);
    c.zone('lc', 0.6, -1.0, 9, 5, 0.55, 0xcfe4ff);
  },

  // 13F 요양병원(12) — 병실 레이더 · 호출 버튼 · 출입문 배회 감지
  care(c) {
    const { s, M } = c;
    hallFloor(c, -6, M.stone);
    B(s, 14, 0.012, 10, M.vinyl, 1, 0, 0);
    wall(s, M, -6, -5, -6, -1.0);
    wall(s, M, -6, 1.5, -6, 5);
    c.slide('exit', -6.02, 0.25, -6.02, -1.0);
    c.slide('exit2', -6.07, 0.25, -6.07, 1.5, M.glassPart, 2.3, 0, 0);
    const ex = c.props.get('exit')!, f = ex.apply;
    ex.apply = (v) => {
      f(v);
      c.props.get('exit2')?.apply(v);
    };
    c.props.delete('exit2');
    // 뒤 병실 301 · 302 · 303
    const back: [number, number][] = [[-6, -2], [-2, 2.5], [2.5, 8]];
    back.forEach(([x0, x1], i) => {
      if (i) wall(s, M, x0, -5, x0, -1.0);
      wall(s, M, x0, -1.0, x0 + 0.8, -1.0);
      wall(s, M, x0 + 1.7, -1.0, x1, -1.0);
      for (const k of [0, 1]) hospBed(s, M, x0 + 1.1 + k * (x1 - x0 - 2.2), -3.6, 0);
      B(s, 0.4, 0.6, 0.4, M.white, (x0 + x1) / 2, 0, -4.6);
    });
    for (const [x0, x1] of back) {
      c.door(`dr${x0}`, x0 + 0.8, -1.0, x0 + 1.7, -1.0, -1, M.oak, 2.1, 0.9);
      cabinet(s, M, x1 - 0.5, -1.35, PI, 0.8, 2.0, 0.5, M.oak);
      // 복도 안전 손잡이
      for (const [a, b] of [[x0, x0 + 0.8], [x0 + 1.7, x1]]) B(s, b - a - 0.1, 0.04, 0.05, M.oak, (a + b) / 2, 0.84, -0.9);
    }
    for (const [a, b] of [[2.8, 5], [6, 8]]) B(s, b - a - 0.1, 0.04, 0.05, M.oak, (a + b) / 2, 0.84, 1.41);
    art(s, M, 1.73, 1.6, 3.2, -PI / 2, 1.0, 0.7, 2);
    // 앞쪽 — 간호사실 · 휴게 공간 · 병실 305 · 306
    wall(s, M, 1.8, 1.5, 1.8, 5);
    wall(s, M, 5, 1.5, 5, 5);
    wall(s, M, 2.8, 1.5, 5, 1.5);
    wall(s, M, 6.0, 1.5, 8, 1.5);
    wall(s, M, 1.8, 1.5, 2.0, 1.5);
    hospBed(s, M, 3.4, 3.9, PI);
    hospBed(s, M, 6.5, 3.9, PI);
    R(s, 2.8, 1.05, 0.7, 0.05, M.whiteGloss, -4.4, 0, 1.95);
    R(s, 1.6, 0.75, 0.7, 0.04, M.white, -4.4, 0, 4.5);
    for (const x of [-4.9, -4.0]) monitor(s, M, x, 1.05, 2.15, 0);
    chair(s, M, -4.4, 2.8, PI);
    c.screen('ward', makeScreen(960, 600, paintWard(() => ({
      rooms: [['301', 0], ['302', Math.round(c.get('r302'))], ['303', Math.round(c.get('r303'))], ['305', 0], ['306', 0], ['출입문', Math.round(c.get('rex'))]],
    })), '', false), 1.0, 0.62, -4.4, 1.75, 1.57, 0);
    c.main = 'ward';
    for (const k of ['r302', 'r303', 'rex']) c.prop(k, 0, () => c.screens.get('ward')?.mark(), Infinity);
    sofa(s, M, -0.4, 4.4, PI, 2.0);
    roundTable(s, M, -0.4, 3.2, 0.4);
    plant(s, M, 1.2, 2.0, 1.0);
    c.zone('lcor', 1, 0.25, 14, 2.4, 0.4, 0xffd9a8);
    c.glow('fall', 1.8, -3.0, 3.0, 3.0, 0xff2a2a, 0, true);
    c.glow('call', 5.2, -3.0, 4.6, 3.4, 0xffc21a, 0, true);
    c.glow('wander', -5.4, 0.2, 2.6, 3.2, 0xffa31a, 0, true);
  },

  // 14F 호텔(20) — 1405호
  hotel(c) {
    const { s, M } = c;
    hallFloor(c, -6, M.stone);
    B(s, 14, 0.012, 10, M.carpet2, 1, 0, 0);
    // 복도 z -0.5 ~ 1.2 · 뒤 객실 셋 · 앞 객실 둘
    wall(s, M, -6, -5, -6, -0.5);
    wall(s, M, -6, 1.2, -6, 5);
    for (const [x0, x1] of [[-6, -1], [-1, 3.5], [3.5, 8]]) {
      wall(s, M, x0, -0.5, x1 - 1.0, -0.5);
      wall(s, M, x1 - 0.1, -0.5, x1, -0.5);
      if (x0 > -6) wall(s, M, x0, -5, x0, -0.5);
      bed(s, M, (x0 + x1) / 2, -3.6, 0, 1.6);
      // 닫힌 객실 문(문틀 · 위 벽 포함)
      c.frame(x1 - 1.0, -0.5, x1 - 0.1, -0.5, 2.1, false);
      B(s, 0.86, 2.1, 0.045, M.walnut, x1 - 0.55, 0, -0.5);
    }
    c.frame(1.4, 1.2, 2.3, 1.2, 2.1, false);
    B(s, 0.86, 2.1, 0.045, M.walnut, 1.85, 0, 1.2);
    for (const x of [-4.0, 1.0, 5.5]) art(s, M, x, 1.6, -0.43, 0, 0.7, 0.5, (x > 0 ? 1 : 0) + (x > 3 ? 2 : 0));
    wall(s, M, -6, 1.2, -2.0, 1.2);
    wall(s, M, -1.1, 1.2, 1.4, 1.2);
    wall(s, M, 2.3, 1.2, 8, 1.2);
    wall(s, M, 0, 1.2, 0, 5);
    // 1405호(앞 왼쪽) — 시나리오 객실
    c.door('door', -1.1, 1.2, -2.0, 1.2, -1);
    bed(s, M, -4.95, 3.2, PI / 2, 1.6, 2.05);
    B(s, 0.03, WALL - 0.1, 1.9, M.slat, -5.925, 0, 3.2);
    for (const z of [1.95, 4.45]) {
      B(s, 0.45, 0.5, 0.4, M.walnut, -5.7, 0, z);
      C(s, 0.1, 0.12, 0.18, M.shade, -5.7, 0.62, z, 16);
      C(s, 0.012, 0.012, 0.12, M.dark, -5.7, 0.5, z, 6);
    }
    R(s, 0.4, 0.45, 1.2, 0.04, M.fabricA, -3.5, 0, 3.2);
    tv(s, M, -0.08, 1.0, 3.2, -PI / 2, 1.1);
    desk(s, M, -2.2, 4.45, 0, 1.2, 0.55, M.walnut);
    chair(s, M, -2.2, 3.85, 0);
    lounger(s, M, -1.0, 4.2, -PI * 0.75);
    // 커튼(창 z = 5) — 열리면 양쪽으로 모인다
    B(s, 5.8, 0.03, 0.05, M.mullion, -3.0, 2.84, 4.85);
    const L = c.dyn(-3.0, 0.04, 4.85);
    const leaves = [-1, 1].map((e) => B(L, 2.9, 2.76, 0.06, M.fabricB, e * 1.45, 0, 0));
    c.prop('cur', 0, (v) => leaves.forEach((m, k) => {
      m.scale.x = 1 - v * 0.75;
      m.position.x = (k ? 1 : -1) * (1.45 + v * 1.09);
    }), 0.5);
    // 1406호
    bed(s, M, 4.0, 3.4, PI / 2, 1.6);
    for (const z of [2.25, 4.55]) B(s, 0.45, 0.5, 0.4, M.walnut, 3.2, 0, z);
    tv(s, M, 7.92, 1.0, 3.4, -PI / 2, 1.1);
    // 하우스키핑 카트
    R(s, 0.5, 1.0, 1.0, 0.03, M.white, 5.4, 0, 0.4);
    c.zone('lr', -3.0, 3.1, 5.6, 3.6, 0.05);
    c.zone('lcor', 1, 0.35, 14, 1.6, 0.6);
  },

  // 15F 공동주택 스마트홈(06)
  home(c) {
    const { s, M } = c;
    hallFloor(c, -6, M.stone);
    B(s, 14, 0.012, 10, M.wood, 1, 0, 0);
    wall(s, M, -6, -5, -6, -0.5);
    wall(s, M, -6, 0.5, -6, 5);
    c.door('door', -6, 0.5, -6, -0.5, 1, M.dark);
    // 현관 · 욕실(왼쪽 뒤) · 주방 · 침실 둘
    wall(s, M, -6, -1.5, -4.2, -1.5);
    wall(s, M, -3.0, -5, -3.0, -1.5);
    wall(s, M, -3.4, -1.5, -3.0, -1.5);
    B(s, 3.0, 0.014, 3.5, M.tile, -4.5, 0, -3.25);
    R(s, 0.8, 0.5, 1.7, 0.1, M.whiteGloss, -5.4, 0, -4.0);
    B(s, 1.2, 1.0, 0.4, M.white, -5.3, 0, -1.25);
    // 주방
    R(s, 4.6, 0.9, 0.62, 0.02, M.white, -0.3, 0, -4.65);
    R(s, 2.2, 0.92, 0.9, 0.03, M.stone, -0.5, 0, -2.6);
    R(s, 0.75, 1.85, 0.68, 0.02, M.steel, 2.4, 0, -4.6);
    B(s, 0.6, 0.01, 0.5, M.carGlass, 0.8, 0.9, -4.65);
    B(s, 0.6, 0.012, 0.42, M.steel, -1.4, 0.9, -4.65);
    pendant(s, M, -0.5, -2.6, 1.6);
    // 욕실 — 변기 · 세면대 · 거울
    R(s, 0.38, 0.4, 0.55, 0.12, M.whiteGloss, -3.45, 0, -4.5);
    R(s, 0.42, 0.36, 0.18, 0.04, M.whiteGloss, -3.45, 0.4, -4.85);
    B(s, 0.5, 0.82, 0.9, M.walnut, -3.3, 0, -2.4);
    C(s, 0.17, 0.14, 0.04, M.whiteGloss, -3.3, 0.82, -2.4, 18);
    B(s, 0.02, 0.8, 0.8, M.mirror, -3.07, 1.15, -2.4);
    art(s, M, -5.3, 1.6, -1.43, 0, 0.6, 0.45, 3);
    for (const x of [-1.1, 0.1]) chair(s, M, x, -1.8, PI);
    // 거실
    rug(s, M, -0.6, 3.0, 3.4, 2.4);
    floorLamp(s, M, -2.4, 4.5);
    bookcase(s, M, 2.56, 3.0, -PI / 2, 1.6, 1.9);
    sofa(s, M, -0.6, 4.3, PI, 2.8);
    roundTable(s, M, -0.6, 3.0, 0.5, 0.4, M.walnut);
    tv(s, M, -0.6, 0.9, 1.55, 0, 1.6);
    B(s, 2.2, 0.45, 0.4, M.walnut, -0.6, 0, 1.6);
    // 큰 침실(앞 오른쪽) · 작은 방(뒤 오른쪽)
    wall(s, M, 2.8, 0.6, 2.8, 5);
    wall(s, M, 2.8, 0.6, 3.6, 0.6);
    wall(s, M, 4.6, 0.6, 8, 0.6);
    bed(s, M, 5.6, 3.6, PI, 1.6, 2.05);
    for (const x of [4.45, 6.75]) {
      B(s, 0.42, 0.5, 0.4, M.walnut, x, 0, 4.6);
      C(s, 0.1, 0.12, 0.18, M.shade, x, 0.62, 4.6, 16);
    }
    cabinet(s, M, 3.15, 2.4, PI / 2, 1.6, 2.1, 0.55, M.oak);
    wall(s, M, 2.8, -5, 2.8, -0.4);
    wall(s, M, 2.8, -0.4, 5.6, -0.4);
    wall(s, M, 6.6, -0.4, 8, -0.4);
    bed(s, M, 6.8, -3.2, -PI / 2, 1.0, 1.95, M.blanket2);
    desk(s, M, 4.2, -4.3, PI, 1.2, 0.55);
    bookcase(s, M, 3.05, -2.6, PI / 2, 1.2, 1.9);
    // 커튼(거실 창)
    B(s, 5.6, 0.03, 0.05, M.mullion, -0.2, 2.84, 4.85);
    const L = c.dyn(-0.2, 0.04, 4.85);
    const leaves = [-1, 1].map((e) => B(L, 2.8, 2.76, 0.06, M.fabricB, e * 1.4, 0, 0));
    c.prop('cur', 0, (v) => leaves.forEach((m, k) => {
      m.scale.x = 1 - v * 0.75;
      m.position.x = (k ? 1 : -1) * (1.4 + v * 1.05);
    }), 0.5);
    plant(s, M, 2.3, 4.4, 1.1);
    c.zone('lv', -0.6, 2.8, 6, 4);
    c.zone('kt', -0.4, -2.8, 5, 4);
    c.zone('bd', 5.4, 2.8, 5, 4, 0.1, 0xffd08a);
    c.glow('heat', 0, 1.0, 14, 9, 0xff8a3a);
  },

  // RF 스마트 쉼터(15) — 옥상 유리 쉼터 + 설비
  roof(c) {
    const { s, M, fans } = c;
    // 난간 · 계단실 탑은 껍데기(scene.ts)가 짓는다 — 흐려진 층에서도 건물 윤곽이 남게. 여기선 계단실 문 · 화단만.
    c.frame(-W / 2 + 0.03, -0.7, -W / 2 + 0.03, -1.7, 2.1, false, 0);
    B(s, 0.05, 2.1, 1.0, M.dark, -W / 2 + 0.03, 0, -1.2);
    for (const x of [-6.4, -3.6]) {
      B(s, 2.4, 0.5, 0.6, M.clad, x, 0, 4.4);
      for (let k = 0; k < 4; k++) mesh(s, blobGeo(k), k % 2 ? M.leaf2 : M.leaf, x - 0.9 + k * 0.6, 0.62, 4.4).scale.set(0.34, 0.22, 0.28);
    }
    // 태양광(뒤 왼쪽)
    for (let k = 0; k < 4; k++) {
      const x = -6.2 + k * 1.85, z = -3.2;
      const pnl = B(s, 1.75, 0.05, 1.15, M.solar, x, 0.75, z);
      pnl.rotation.x = -0.35;
      for (const [dx, h] of [[-0.7, 0.55], [0.7, 0.55]] as const) B(s, 0.05, h, 0.05, M.steel, x + dx, 0, z - 0.35);
      for (const dx of [-0.7, 0.7]) B(s, 0.05, 0.95, 0.05, M.steel, x + dx, 0, z + 0.35);
    }
    // 실외기 — 팬이 돈다
    for (let k = 0; k < 3; k++) {
      const x = 2.6 + k * 1.4;
      R(s, 1.2, 1.1, 0.9, 0.05, M.white, x, 0, -3.6);
      C(s, 0.42, 0.42, 0.03, M.dark, x, 1.1, -3.6, 28);
      const fan = c.dyn(x, 1.14, -3.6);
      for (let b = 0; b < 3; b++) mesh(fan, boxGeo(0.72, 0.01, 0.12), M.mullion, 0, 0, 0).rotation.y = (b * PI * 2) / 3;
      fans.push(fan);
    }
    // 스마트 쉼터 — 유리 박스(앞 오른쪽), 문은 왼쪽 면
    const x0 = 0.6, x1 = 6.6, z0 = 0.4, z1 = 4.2;
    B(s, x1 - x0, 0.04, z1 - z0, M.wood, (x0 + x1) / 2, 0, (z0 + z1) / 2);
    B(s, x1 - x0 + 0.3, 0.18, z1 - z0 + 0.3, M.spandrel, (x0 + x1) / 2, 2.6, (z0 + z1) / 2);
    const G = (a: number, b: number, cc: number, dd: number) => {
      const alongX = b === dd, len = Math.abs(alongX ? cc - a : dd - b);
      B(s, alongX ? len : 0.03, 2.5, alongX ? 0.03 : len, M.glassPart, (a + cc) / 2, 0.1, (b + dd) / 2);
    };
    G(x0, z0, x1, z0);
    G(x0, z1, x1, z1);
    G(x1, z0, x1, z1);
    G(x0, z0, x0, 1.6);
    G(x0, 2.7, x0, z1);
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [x0, 1.6], [x0, 2.7]]) B(s, 0.08, 2.6, 0.08, M.mullion, x, 0, z);
    c.slide('door', x0, 1.6, x0, 2.7, M.glassPart, 2.4, 0, 2.6);
    for (const z of [1.0, 3.6]) R(s, 3.6, 0.48, 0.5, 0.04, M.oak, 3.9, 0.04, z);
    R(s, 1.0, 0.34, 0.3, 0.05, M.white, 6.2, 2.1, 2.3);
    R(s, 0.36, 0.9, 0.36, 0.06, M.white, 6.2, 0.1, 3.8);
    plant(s, M, 1.1, 3.8, 1.0);
    c.zone('ls', 3.6, 2.3, 5.6, 3.6, 0.1);
    c.glow('ac', 4.6, 2.3, 4, 3.4, 0x58b7ff);
    c.glow('pur', 6.0, 3.6, 2.0, 1.6, 0xc6a3ff);
  },
};

/** 층 바닥 마감 */
export const FLOOR_TOP: Record<FloorKind, keyof Mats> = {
  parking: 'epoxy', lobby: 'stone', shop: 'vinyl', kids: 'stone', sports: 'court', comm: 'wood', edu: 'vinyl', access: 'carpet',
  power: 'carpet', air: 'carpet', meet: 'wood', relax: 'wood', copilot: 'carpet', care: 'vinyl', hotel: 'carpet', home: 'wood', roof: 'roofDeck',
};

export function buildInterior(kind: FloorKind, c: Ctx) {
  BUILD[kind](c);
}
