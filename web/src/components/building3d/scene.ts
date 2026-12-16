import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { SOL, spec, type Device, type Face } from '@/lib/smart-building';
import { FL } from '@/lib/smart-building-floors';
import { createDeviceFactory } from './devices';
import {
  W, D, H, WALL, GRADE, CORE, rng, geoCache, boxGeo, planeGeo, blobGeo, scaleUV, mesh, B, R, C, bake,
  makeTextures, makeMats, facade, car, type Mat,
} from './kit';
import { makeCtx, buildInterior, FLOOR_TOP } from './interiors';
import { createCrowd, type Person } from './people';
import { createPlayer, type Prop, type StoryView } from './story';
import type { Screen } from './screens';

/**
 * 구축 예시 3D 장면. React와는 update()·play()·pause()·screen()·resetView()·dispose()로만 주고받는다.
 *
 * 층마다 솔루션 공간 하나(interiors.ts)와 그 공간을 쓰는 사람들, 시나리오(smart-building-floors.ts)가 있다.
 * 층 껍데기(바닥·커튼월·코어)는 늘 보이고, 실내(가구·장비·사람)는 흐려진 층에선 통째로 숨긴다.
 * 그리기 호출을 줄이려고 층마다 움직이지 않는 것은 재질별로 한 덩어리로 합친다(bake). 사람은 건물 전체가 InstancedMesh 몇 개.
 */

export type ViewState = { sel: number; exploded: boolean; hot: number | null };
export type BuildingScene = {
  update(s: ViewState): void;
  resetView(): void;
  /** 고른 층의 시나리오 n을 k단계부터 다시 */
  play(n: number, k?: number): void;
  pause(v: boolean): void;
  /** 고른 층의 대표 화면(현황판·대시보드) 캔버스 — 패널에 그대로 붙인다. */
  screen(): HTMLCanvasElement | null;
  dispose(): void;
};
export type SceneOpts = {
  canvas: HTMLCanvasElement;
  wrap: HTMLElement;
  labels: HTMLElement;
  tip: HTMLElement;
  cls: { label: string; hot: string; say: string };
  onFloor(i: number): void;
  onDevice(f: number, j: number): void;
  /** 고른 층의 재생 상태가 바뀔 때(단계 넘어감 · 일시정지). 층을 놓으면 null. */
  onStory(v: StoryView | null): void;
  onReady(): void;
};

export function createBuildingScene(o: SceneOpts): BuildingScene {
  const { canvas, wrap } = o;
  const coarse = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const R3 = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  R3.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 1.75));
  R3.toneMapping = THREE.ACESFilmicToneMapping;
  R3.toneMappingExposure = 1.0;
  R3.shadowMap.enabled = true;
  R3.shadowMap.type = THREE.PCFShadowMap;
  R3.shadowMap.autoUpdate = false; // 층이 움직이거나 단계가 바뀔 때만 다시 굽는다(frame)

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, 1, 0.5, 3000);
  const T = makeTextures(R3.capabilities.getMaxAnisotropy());


  // 하늘 — 대기 산란 셰이더(구름 포함). 같은 하늘로 반사 환경도 만든다.
  const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 33), THREE.MathUtils.degToRad(-112));
  const skyParams = (sky: Sky) => {
    const u = sky.material.uniforms;
    u.turbidity.value = 3.2;
    u.rayleigh.value = 1.35;
    u.mieCoefficient.value = 0.004;
    u.mieDirectionalG.value = 0.82;
    u.cloudCoverage.value = 0.34;
    u.cloudDensity.value = 0.5;
    u.cloudElevation.value = 0.55;
    u.sunPosition.value.copy(sunDir);
    sky.scale.setScalar(10000);
    // 이 셰이더의 하늘은 노출 0.5 기준으로 밝다. 그대로면 하늘 전체가 하얗게 날고 블룸까지 번진다.
    sky.material.fragmentShader = sky.material.fragmentShader.replace(
      'gl_FragColor = vec4( texColor, 1.0 );',
      'gl_FragColor = vec4( texColor * 0.42, 1.0 );',
    );
    return sky;
  };
  const sky = skyParams(new Sky());
  scene.add(sky);
  const pmrem = new THREE.PMREMGenerator(R3);
  const envScene = new THREE.Scene();
  const envSky = skyParams(new Sky());
  envSky.material.uniforms.showSunDisc.value = 0;
  envScene.add(envSky);
  const envGround = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: 0x4e5148 }));
  envGround.rotation.x = -Math.PI / 2;
  envGround.position.y = -2;
  envScene.add(envGround);
  const envRT = pmrem.fromScene(envScene, 0, 0.1, 1000);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.6;
  envSky.geometry.dispose();
  envSky.material.dispose();
  envGround.geometry.dispose();
  (envGround.material as THREE.Material).dispose();
  scene.fog = new THREE.Fog(0xc3ced8, 150, 750);

  const sun = new THREE.DirectionalLight(0xfff0de, 3.1);
  sun.position.copy(sunDir).multiplyScalar(130).add(new THREE.Vector3(0, 28, 0));
  sun.target.position.set(0, 28, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(coarse ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 10, far: 280 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xcfe2ff, 0x6b604f, 0.35));

  const noAO: THREE.Object3D[] = [sky];

  // ---------- 주변: 광장 · 터파기 · 도로 · 가로수 · 주변 건물 ----------
  const E = {
    paving: new THREE.MeshStandardMaterial({ map: T.paving, roughness: 0.85 }),
    grass: new THREE.MeshStandardMaterial({ map: T.grass, roughness: 1 }),
    asphalt: new THREE.MeshStandardMaterial({ map: T.asphalt, roughness: 0.88 }),
    concrete: new THREE.MeshStandardMaterial({ map: T.concrete, roughness: 0.9 }),
    curb: new THREE.MeshStandardMaterial({ map: T.concrete, color: 0xdedbd4, roughness: 0.85 }),
    line: new THREE.MeshStandardMaterial({ color: 0xf0f0ea, roughness: 0.7 }),
    bark: new THREE.MeshStandardMaterial({ color: 0x55463a, roughness: 0.95 }),
    leaves: [0x4a7437, 0x5b843b, 0x3e6634, 0x6a8a3f].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })),
    pole: new THREE.MeshStandardMaterial({ color: 0x353a40, roughness: 0.4, metalness: 0.7 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xfff2dc, emissiveIntensity: 0.4 }),
    bldg: new THREE.MeshStandardMaterial({ map: T.windows, roughness: 0.42, metalness: 0.2 }),
    bldg2: new THREE.MeshStandardMaterial({ map: T.windows, color: 0xd8cfc2, roughness: 0.55, metalness: 0.1 }),
    roofTop: new THREE.MeshStandardMaterial({ color: 0x8f8e88, roughness: 0.9 }),
  };
  const env = new THREE.Group();
  const envSrc = new THREE.Group();
  {
    // 터파기 구멍 = 건물 바닥 + 코어
    const e = 0.04, cx0 = CORE.x - CORE.w / 2, cz0 = CORE.z - CORE.d / 2, cz1 = CORE.z + CORE.d / 2;
    const hole: [number, number][] = [
      [-W / 2 - e, -D / 2 - e], [W / 2 + e, -D / 2 - e], [W / 2 + e, D / 2 + e], [-W / 2 - e, D / 2 + e],
      [-W / 2 - e, cz1 + e], [cx0 - e, cz1 + e], [cx0 - e, cz0 - e], [-W / 2 - e, cz0 - e],
    ];
    const toPath = (pts: [number, number][], P: THREE.Path) => {
      pts.forEach(([x, z], i) => (i ? P.lineTo(x, -z) : P.moveTo(x, -z)));
      return P;
    };
    const PX0 = -32, PX1 = 32, PZ0 = -22, PZ1 = 11;
    const plaza = toPath([[PX0, PZ0], [PX1, PZ0], [PX1, PZ1], [PX0, PZ1]], new THREE.Shape()) as THREE.Shape;
    plaza.holes.push(toPath(hole, new THREE.Path()));
    const pg = scaleUV(new THREE.ShapeGeometry(plaza), 1 / 2.4);
    pg.rotateX(-Math.PI / 2);
    mesh(env, pg, E.paving, 0, GRADE, 0, false);
    const outer = toPath([[-600, -600], [600, -600], [600, 600], [-600, 600]], new THREE.Shape()) as THREE.Shape;
    outer.holes.push(toPath([[PX0, PZ0], [PX1, PZ0], [PX1, PZ1], [PX0, PZ1]], new THREE.Path()));
    const og = scaleUV(new THREE.ShapeGeometry(outer), 1 / 3);
    og.rotateX(-Math.PI / 2);
    mesh(env, og, E.grass, 0, GRADE - 0.01, 0, false);
    // 터파기 옹벽
    for (let i = 0; i < hole.length; i++) {
      const [ax, az] = hole[i], [bx, bz] = hole[(i + 1) % hole.length];
      const len = Math.hypot(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2;
      const alongX = az === bz;
      const n = alongX ? [0, 1] : [1, 0];
      const inside = (x: number, z: number) =>
        (Math.abs(x) < W / 2 && Math.abs(z) < D / 2) || (x > cx0 && x < -W / 2 && z > cz0 && z < cz1);
      const sgn = inside(mx + n[0] * 0.5, mz + n[1] * 0.5) ? -1 : 1;
      B(envSrc, alongX ? len + 0.6 : 0.3, GRADE + 0.29, alongX ? 0.3 : len + 0.6, E.concrete, mx + sgn * n[0] * 0.15, -0.31, mz + sgn * n[1] * 0.15);
    }
    B(envSrc, W + 4, 0.3, D + 4, E.concrete, -1, -0.62, 0);
    // 도로 · 경계석 · 차선 · 횡단보도
    const rg = scaleUV(new THREE.PlaneGeometry(1200, 8), 0.25);
    rg.rotateX(-Math.PI / 2);
    mesh(env, rg, E.asphalt, 0, GRADE + 0.005, 15.3, false);
    B(envSrc, 1200, 0.15, 0.3, E.curb, 0, GRADE - 0.03, PZ1 + 0.15);
    B(envSrc, 1200, 0.15, 4, E.paving, 0, GRADE - 0.03, 21.3, 2.4);
    for (let x = -240; x < 240; x += 6) if (Math.abs(x + 1) > 4) B(envSrc, 3, 0.01, 0.14, E.line, x, GRADE + 0.005, 15.3);
    for (const z of [11.75, 18.85]) B(envSrc, 1200, 0.01, 0.12, E.line, 0, GRADE + 0.005, z);
    for (let k = 0; k < 8; k++) B(envSrc, 4, 0.01, 0.45, E.line, -1, GRADE + 0.006, 12.2 + k * 0.9);
    // 가로수
    const r = rng(3);
    const tree = (x: number, z: number, s = 1) => {
      C(envSrc, 0.11 * s, 0.18 * s, 3.4 * s, E.bark, x, GRADE, z, 10);
      const leaf = E.leaves[Math.floor(r() * E.leaves.length)];
      for (let k = 0; k < 4; k++) {
        const m = mesh(envSrc, blobGeo(k + Math.floor(r() * 3)), leaf, x + (r() - 0.5) * 1.6 * s, GRADE + (3.6 + r() * 1.8) * s, z + (r() - 0.5) * 1.6 * s);
        m.scale.set((1.2 + r() * 0.7) * s, (1.0 + r() * 0.6) * s, (1.2 + r() * 0.7) * s);
      }
    };
    for (let x = -28; x <= 28; x += 6.5) if (Math.abs(x + 1) > 5) {
      B(envSrc, 1.8, 0.45, 1.8, E.curb, x, GRADE, 9.4);
      tree(x, 9.4, 0.95 + r() * 0.2);
    }
    for (let x = -120; x <= 120; x += 9) tree(x + r() * 2, 21.6, 0.9 + r() * 0.3);
    for (let z = -18; z <= 6; z += 6) {
      tree(-29, z + r(), 1 + r() * 0.2);
      tree(29, z + r(), 1 + r() * 0.2);
    }
    for (let x = -22; x <= 22; x += 7) tree(x + r(), -19.5, 1 + r() * 0.25);
    for (let k = 0; k < 60; k++) {
      const a = r() * Math.PI * 2, d = 40 + r() * 60, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (z > 8 && z < 24) continue;
      tree(x, z, 0.9 + r() * 0.5);
    }
    // 가로등
    for (let x = -42; x <= 42; x += 14) {
      for (const [z, dir] of [[10.6, 1], [19.8, -1]] as const) {
        C(envSrc, 0.07, 0.1, 6.2, E.pole, x, GRADE, z, 10);
        B(envSrc, 0.08, 0.08, 1.4, E.pole, x, GRADE + 6.1, z + dir * 0.65);
        R(envSrc, 0.28, 0.12, 0.55, 0.04, E.lamp, x, GRADE + 6.02, z + dir * 1.3);
      }
    }
    // 주변 건물(안개에 흐려지는 거리)
    for (let k = 0; k < 34; k++) {
      const a = r() * Math.PI * 2, d = 85 + r() * 120;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      const w = 4 * Math.round(3 + r() * 4), dd = 4 * Math.round(3 + r() * 4), h = 3.5 * Math.round(4 + r() * 10);
      if (z + dd / 2 > 7 && z - dd / 2 < 27) continue;
      const m = r() > 0.4 ? E.bldg : E.bldg2;
      B(envSrc, w, h, dd, m, x, GRADE, z, 4);
      B(envSrc, w + 0.4, 0.6, dd + 0.4, E.roofTop, x, GRADE + h, z);
    }
  }
  bake(envSrc, env, noAO);
  scene.add(env);

  // 도로 위 차량 — 천천히 오간다
  const traffic: { g: THREE.Group; v: number }[] = [];
  const trafficMats = makeMats(T);
  {
    const r = rng(9);
    for (let k = 0; k < 6; k++) {
      const east = k % 2 === 0;
      const src = new THREE.Group();
      car(src, trafficMats, trafficMats.paints[k % 5], 0, 0, east ? Math.PI / 2 : -Math.PI / 2);
      const g = new THREE.Group();
      bake(src, g, noAO);
      g.position.set(-120 + r() * 240, GRADE + 0.005, east ? 17.2 : 13.4);
      scene.add(g);
      traffic.push({ g, v: (east ? 1 : -1) * (7 + r() * 4) });
    }
  }

  // ---------- 층 ----------
  type Dev = {
    f: number; j: number; k: string; d: Device; hit: THREE.Mesh; mk: THREE.Mesh; col: THREE.Color; hi: THREE.Color; ph: number;
    /** 앞면 방향 · 경계 구의 반지름 · 경계 상자 반높이(m) */
    n: THREE.Vector3; R: number; top: number;
  };
  type Link = { ln: THREE.Line; dot: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; t: number };
  type FloorObj = {
    g: THREE.Group; inner: THREE.Group; mats: Mat[]; fade: number; devs: Dev[]; links: Link[];
    fans: THREE.Object3D[]; ticks: ((dt: number, t: number) => void)[]; props: Map<string, Prop>; screens: Map<string, Screen>; main: Screen | null;
  };
  const floors: FloorObj[] = [];
  const pickables: THREE.Mesh[] = [];
  const own: Mat[] = [];
  // 클릭 판정용 — 그리지 않는다(레이캐스트는 재질의 visible을 보지 않는다).
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitBall = new THREE.SphereGeometry(0.22, 8, 6);
  const dotGeo = new THREE.SphereGeometry(0.06, 10, 8);
  const NORMAL: Record<Face, [number, number, number]> = { '+x': [1, 0, 0], '-x': [-1, 0, 0], '+z': [0, 0, 1], '-z': [0, 0, -1], dn: [0, -1, 0], up: [0, 1, 0] };
  const YAW = { '+x': Math.PI / 2, '-x': -Math.PI / 2, '+z': 0, '-z': Math.PI };
  const TILE: Partial<Record<string, number>> = { epoxy: 4, stone: 1.2, carpet: 1, wood: 2, roofDeck: 1.5, court: 2 };
  const box3 = new THREE.Box3(), ctr = new THREE.Vector3(), sz = new THREE.Vector3();

  FL.forEach((f, i) => {
    const g = new THREE.Group();
    const M = makeMats(T);
    // 슬래브: 윗면 = 바닥 마감 한 장, 옆면 띠 · 아랫면(아래층 천장)은 껍데기와 함께 굽는다. 클릭은 보이지 않는 상자로.
    const slab = new THREE.Mesh(boxGeo(W, 0.3, D), hitMat);
    slab.position.y = -0.15;
    slab.userData.floor = i;
    g.add(slab);
    pickables.push(slab);
    const top = FLOOR_TOP[f.kind], tile = TILE[top] ?? 1;
    const fg = new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), fuv = fg.attributes.uv as THREE.BufferAttribute;
    for (let q = 0; q < fuv.count; q++) fuv.setXY(q, (fuv.getX(q) * W) / tile, (fuv.getY(q) * D) / tile);
    mesh(g, fg, M[top] as Mat, 0, 0, 0, false);

    // 껍데기 — 슬래브 · 커튼월 · 코어 · 기둥 · 천장. 흐려진 층에서도 보인다.
    const shell = new THREE.Group();
    B(shell, W, 0.29, D, M.spandrel, 0, -0.3, 0);
    mesh(shell, planeGeo(W, D), M.ceiling, 0, -0.302, 0, false).rotation.x = Math.PI / 2;
    if (f.kind !== 'parking' && f.kind !== 'roof') {
      facade(shell, M, true, -D / 2, -W / 2, W / 2);
      if (f.kind === 'lobby') {
        // 공동현관 자리(x -2.31 ~ 0.31)는 비운다 — 문틀·유리문은 로비가 짓는다.
        facade(shell, M, true, D / 2, -W / 2, -2.31);
        facade(shell, M, true, D / 2, 0.31, W / 2);
        B(shell, 2.62, 0.5, 0.1, M.spandrel, -1, WALL - 0.5, D / 2);
      } else facade(shell, M, true, D / 2, -W / 2, W / 2);
      facade(shell, M, false, W / 2, -D / 2, D / 2);
      facade(shell, M, false, -W / 2, -D / 2, CORE.z - CORE.d / 2);
      facade(shell, M, false, -W / 2, CORE.z + CORE.d / 2, D / 2);
    }
    if (f.kind !== 'roof') {
      // 코어 — 층마다 한 토막씩, 쌓으면 이어진다. 엘리베이터 문 둘(E1 z -1.95 · E2 z -0.25).
      B(shell, CORE.w, H, CORE.d, M.concrete, CORE.x, -0.3, CORE.z);
      B(shell, 0.03, H - 0.9, 0.6, M.spandrel, CORE.x - CORE.w / 2 - 0.01, 0.2, CORE.z + 1);
      for (const z of [-1.95, -0.25]) {
        B(shell, 0.04, 2.25, 1.1, M.steel, -W / 2 + 0.03, 0, z);
        B(shell, 0.05, 2.35, 1.3, M.dark, -W / 2 + 0.01, 0, z);
      }
      // 천장면 — 아래를 향한 한 면이라 위에서 내려다볼 땐 안 보이고, 천장 장비를 올려다볼 때만 보인다.
      mesh(shell, planeGeo(W, D), M.ceiling, 0, WALL, 0, false).rotation.x = Math.PI / 2;
      if (f.kind !== 'sports') for (const x of [-2.6, 1.0]) B(shell, 0.45, WALL, 0.45, M.concrete, x, 0, 0.4);
    }
    bake(shell, g, noAO);

    // 실내 — 솔루션 공간 · 장비. 흐려진 층에선 통째로 숨긴다.
    const inner = new THREE.Group();
    g.add(inner);
    const c = makeCtx(inner, M, T);
    buildInterior(f.kind, c);
    own.push(...c.own);
    noAO.push(...c.noAO);

    // 장비 — 카탈로그 치수(mm) 그대로 만들어 벽·천장·책상에 붙이고, 실내와 함께 재질별로 굽는다.
    // 현황판·명판·DID는 같은 이름(k)의 캔버스 화면을 화면 재질로 쓴다.
    const build = createDeviceFactory(M.track);
    const mounts = f.d.map((d) => {
      const sp = spec(d.id);
      const scr = d.k ? c.screenMats.get(d.k) : undefined;
      const over: Record<string, Mat> = scr ? { screen: scr, lcd: scr } : d.id === 'X11' ? { screen: M.screen } : d.id === 'X04' || d.id === 'X06' ? { screen: M.monitor } : {};
      const model = build(sp, over);
      model.scale.setScalar(0.001);
      // 매립형은 원점이 매립부 안쪽 끝이고 부착면은 z = 깊이 - 플랜지 두께.
      if (sp.a === 'recessed') model.position.z = -(sp.size[2] - (sp.o?.flangeT ?? 3)) / 1000;
      if (Math.max(...sp.size) > 400) model.traverse((x) => (x.castShadow = true));
      const w = new THREE.Group();
      w.rotation.order = 'YXZ';
      if (d.f === 'dn' || d.f === 'up') w.rotation.x = d.f === 'dn' ? Math.PI / 2 : -Math.PI / 2;
      else w.rotation.set(d.tilt ?? 0, YAW[d.f], 0);
      w.position.set(...d.at);
      c.s.add(w.add(model));
      return w;
    });
    bake(c.s, inner, noAO);

    const devs: Dev[] = f.d.map((d, j) => {
      box3.setFromObject(mounts[j]).getCenter(ctr);
      box3.getSize(sz);
      const n = new THREE.Vector3(...NORMAL[d.f]);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(Math.max(sz.x, 0.08) + 0.04, Math.max(sz.y, 0.08) + 0.04, Math.max(sz.z, 0.08) + 0.04), hitMat);
      hit.position.copy(ctr);
      // 표시 구슬은 장비 앞(천장형은 아래) 0.14m에 띄운다 — 실제 크기 모형을 가리지 않게.
      const half = (Math.abs(n.x) * sz.x + Math.abs(n.y) * sz.y + Math.abs(n.z) * sz.z) / 2;
      const mk = new THREE.Mesh(hitBall, hitMat);
      mk.position.copy(ctr).addScaledVector(n, half + 0.14);
      inner.add(hit, mk);
      const col = new THREE.Color(SOL[d.s].c);
      // 색마다 밝기(휘도)가 달라 같은 세기로는 파랑만 안 빛난다. 휘도를 맞춰 블룸 문턱을 넘긴다.
      const hi = col.clone().multiplyScalar(3.4 / Math.max(0.12, col.r * 0.2126 + col.g * 0.7152 + col.b * 0.0722));
      const o: Dev = { f: i, j, k: d.k ?? '', d, hit, mk, col, hi, ph: Math.random() * 6, n, R: sz.length() / 2, top: sz.y / 2 };
      hit.userData.dev = mk.userData.dev = o;
      pickables.push(hit, mk);
      return o;
    });
    // 장비 → 게이트웨이 무선 신호(고른 층에서만)
    const gw = devs.find((o) => o.d.s === 'gw');
    const links: Link[] = !gw
      ? []
      : devs
          .filter((o) => o !== gw)
          .map((o) => {
            const a = o.mk.position, b = gw.mk.position, mid = a.clone().add(b).multiplyScalar(0.5);
            mid.y = Math.max(a.y, b.y) + 0.8;
            const curve = new THREE.QuadraticBezierCurve3(a.clone(), mid, b.clone());
            const ln = new THREE.Line(
              new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)),
              new THREE.LineDashedMaterial({ color: o.col, dashSize: 0.18, gapSize: 0.12, transparent: true, opacity: 0, toneMapped: false }),
            );
            ln.computeLineDistances();
            const dot = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: o.col, transparent: true, opacity: 0, toneMapped: false }));
            ln.visible = dot.visible = false;
            inner.add(ln, dot);
            noAO.push(ln, dot);
            return { ln, dot, curve, t: Math.random() };
          });

    g.position.y = i * H;
    scene.add(g);
    floors.push({
      g, inner, mats: M.list, fade: 1, devs, links, fans: c.fans, ticks: c.ticks, props: c.props, screens: c.screens,
      main: c.main ? (c.screens.get(c.main) ?? null) : null,
    });
  });

  // ---------- 사람 · 시나리오 ----------
  const crowd = createCrowd(FL.flatMap((f, i) => f.people.map((def) => ({ floor: floors[i].g as THREE.Object3D, def }))));
  scene.add(...crowd.objects);
  const innerOf = new Map(floors.map((F) => [F.g as THREE.Object3D, F.inner]));
  const showFloor = (fl: THREE.Object3D) => innerOf.get(fl)!.visible;
  const players = floors.map((F, i) => {
    const ppl = new Map(crowd.people.filter((p) => p.floor === F.g).map((p) => [p.k, p] as [string, Person]));
    const pl = createPlayer(FL[i], crowd, ppl, F.props, F.screens);
    pl.start(0);
    return pl;
  });

  // 장비 표시 구슬 · 일하는 장비 바닥 고리 — 건물 전체가 InstancedMesh 둘.
  const allDevs = floors.flatMap((F) => F.devs);
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffffff }), allDevs.length);
  const rings = new THREE.InstancedMesh(
    new THREE.RingGeometry(0.3, 0.4, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    allDevs.length,
  );
  for (const m of [balls, rings]) {
    m.frustumCulled = false;
    allDevs.forEach((d, n) => m.setColorAt(n, d.col));
    scene.add(m);
    noAO.push(m);
  }

  // ---------- 상태 ----------
  let st: ViewState = { sel: -1, exploded: false, hot: null };
  let hotDev: Dev | null = null;

  // 라벨(일하는 장비 · 고른 장비) · 말풍선 — 고른 층에서만
  let labels: { o: Dev; el: HTMLDivElement }[] = [];
  let bubbles: { p?: Person; o?: Dev; el: HTMLDivElement }[] = [];
  let ovSay = -2, ovDirty = true;
  function buildOverlays() {
    o.labels.replaceChildren();
    labels = [];
    bubbles = [];
    ovDirty = false;
    ovSay = st.sel < 0 ? -1 : players[st.sel].sayRev;
    if (st.sel < 0) return;
    const F = floors[st.sel], pl = players[st.sel];
    const saying = new Set(pl.say.filter(([w]) => w.startsWith('dev:')).map(([w]) => w.slice(4)));
    for (const d of F.devs) {
      if (d !== hotDev && (!pl.dev.has(d.k) || saying.has(d.k))) continue;
      const el = document.createElement('div');
      el.className = d === hotDev ? `${o.cls.label} ${o.cls.hot}` : o.cls.label;
      el.style.setProperty('--c', SOL[d.d.s].c);
      el.textContent = d.d.n;
      // 모델명은 가까이 다가간(선택한) 장비에서만 보인다(CSS).
      const sp = spec(d.d.id), sm = document.createElement('small');
      sm.textContent = sp.model || sp.name;
      el.append(sm);
      o.labels.appendChild(el);
      labels.push({ o: d, el });
    }
    for (const [who, text] of pl.say) {
      const el = document.createElement('div');
      el.className = o.cls.say;
      el.textContent = text;
      if (who.startsWith('dev:')) {
        const d = F.devs.find((x) => x.k === who.slice(4));
        if (!d) continue;
        el.dataset.dev = '';
        el.style.setProperty('--c', SOL[d.d.s].c);
        bubbles.push({ o: d, el });
      } else {
        const p = crowd.people.find((x) => x.floor === F.g && x.k === who);
        if (!p) continue;
        bubbles.push({ p, el });
      }
      o.labels.appendChild(el);
    }
  }
  /** 고른 장비의 실제 크기 모형 앞으로 — 벽 장비는 정면, 천장 장비는 아래, 책상에 누운 장비는 위에서. */
  const focusGoal = (d: Dev) => {
    const flat = d.d.f === 'dn' || d.d.f === 'up';
    const th = flat ? sph.th : Math.atan2(d.n.x, d.n.z);
    return {
      th: sph.th + Math.atan2(Math.sin(th - sph.th), Math.cos(th - sph.th)),
      ph: d.d.f === 'dn' ? 2.2 : d.d.f === 'up' ? 0.6 : d.d.tilt ? 1.75 : 1.32,
      r: Math.max(0.4, d.R * 4.2),
    };
  };

  // ---------- 카메라(직접 구현한 궤도) ----------
  let vw = 1, vh = 1;
  const mobile = () => vw <= 760;
  const baseR = () => (mobile() ? 205 : 132);
  /** 층을 고르면 앞(도로 쪽) 왼편 위에서 내려다본다 — 엘리베이터 홀(왼쪽)에서 시작하는 동선이 보이게. */
  const floorView = () => ({
    th: sph.th + Math.atan2(Math.sin(-0.4 - sph.th), Math.cos(-0.4 - sph.th)),
    ph: FL[st.sel]?.kind === 'parking' ? 0.5 : 0.8, // 지하는 앞 광장의 가로수에 가리지 않게 더 위에서
    r: mobile() ? 50 : 30,
  });
  const MAX_R = 300;
  const tgt = new THREE.Vector3(0, 30, 0), tgtGoal = tgt.clone();
  const sph = { th: -1.7, ph: 1.08, r: 0 };
  let camGoal: { th: number; ph: number; r: number } | null = null;
  const goHome = () => (camGoal = { th: sph.th, ph: 1.08, r: baseR() });

  const pts = new Map<number, { x: number; y: number }>();
  let moved = 0;
  const local = (e: { clientX: number; clientY: number }) => {
    const b = canvas.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  };
  const onDown = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = 0;
    camGoal = null;
  };
  const onMove = (e: PointerEvent) => {
    const p = pts.get(e.pointerId);
    if (!p) return hover(e);
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 1) {
      sph.th -= dx * 0.006;
      sph.ph = Math.min(hotDev ? 2.7 : 1.42, Math.max(0.25, sph.ph - dy * 0.005));
    } else if (pts.size === 2) {
      const [a, b] = [...pts.values()], d0 = Math.hypot(a.x - b.x, a.y - b.y);
      p.x = e.clientX;
      p.y = e.clientY;
      const [c, d] = [...pts.values()], d1 = Math.hypot(c.x - d.x, c.y - d.y);
      if (d0 > 0 && d1 > 0) sph.r = Math.min(MAX_R, Math.max(hotDev ? 0.15 : 6, (sph.r * d0) / d1));
      return;
    }
    p.x = e.clientX;
    p.y = e.clientY;
  };
  const onUp = (e: PointerEvent) => {
    pts.delete(e.pointerId);
    if (moved < 6 && e.type === 'pointerup') click(e);
  };
  // 휠은 ⌘/Ctrl을 눌렀을 때만(맥 트랙패드 핀치도 ctrlKey로 온다) — 그냥 굴리면 페이지가 내려간다.
  const onWheel = (e: WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    camGoal = null;
    sph.r = Math.min(MAX_R, Math.max(hotDev ? 0.15 : 6, sph.r * Math.exp(e.deltaY * 0.0025)));
  };
  const onLeave = () => {
    o.tip.hidden = true;
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
  const shown = (m: THREE.Object3D) => {
    for (let x: THREE.Object3D | null = m; x; x = x.parent) if (!x.visible) return false;
    return true;
  };
  function pick(e: PointerEvent) {
    const { x, y } = local(e);
    mv.set((x / vw) * 2 - 1, -(y / vh) * 2 + 1);
    ray.setFromCamera(mv, cam);
    return ray.intersectObjects(pickables.filter(shown), false)[0];
  }
  function hover(e: PointerEvent) {
    const h = pick(e), d: Dev | undefined = h?.object.userData.dev;
    if (d) {
      o.tip.hidden = false;
      o.tip.replaceChildren();
      const b = document.createElement('div');
      b.textContent = d.d.n;
      const s = document.createElement('small');
      const sp = spec(d.d.id);
      s.textContent = `${FL[d.f].lv} · ${SOL[d.d.s].n} · ${sp.model || sp.name}`;
      o.tip.append(b, s);
      const { x, y } = local(e);
      o.tip.style.transform = `translate(${Math.min(x + 14, vw - 250)}px, ${y + 14}px)`;
      canvas.style.cursor = 'pointer';
    } else {
      o.tip.hidden = true;
      canvas.style.cursor = h ? 'pointer' : 'grab';
    }
  }
  function click(e: PointerEvent) {
    const h = pick(e);
    if (!h) return;
    const d: Dev | undefined = h.object.userData.dev;
    if (d) return o.onDevice(d.f, d.j);
    const fi = h.object.userData.floor;
    if (fi !== undefined) o.onFloor(fi === st.sel ? -1 : fi);
  }

  // ---------- 후처리 ----------
  const composer = new EffectComposer(R3, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, cam));
  // GTAO가 유리·표시용 고리·흐려진 층을 실제 벽처럼 보고 그늘을 지우지 않도록 그 순간만 숨긴다.
  class AOPass extends GTAOPass {
    override render(...args: Parameters<GTAOPass['render']>) {
      const hide = [...noAO, ...floors.filter((F) => F.fade < 0.6).map((F) => F.g)];
      const prev = hide.map((x) => x.visible);
      hide.forEach((x) => (x.visible = false));
      super.render(...args);
      hide.forEach((x, k) => (x.visible = prev[k]));
    }
  }
  let ao: AOPass | null = null;
  if (!coarse) {
    ao = new AOPass(scene, cam, 1, 1);
    ao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.4, thickness: 1.2, scale: 1, samples: 16 });
    ao.blendIntensity = 0.9;
    composer.addPass(ao);
  }
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.45, 0.55, 1.8);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function size() {
    vw = Math.max(1, wrap.clientWidth);
    vh = Math.max(1, wrap.clientHeight);
    R3.setSize(vw, vh, false);
    composer.setPixelRatio(R3.getPixelRatio());
    composer.setSize(vw, vh);
    cam.aspect = vw / vh;
    // 왼쪽 패널(모바일은 아래 시트)에 가리지 않게 건물을 옆으로 민다.
    const side = mobile() ? 0 : 380, bottom = mobile() ? vh * 0.46 : 0;
    cam.setViewOffset(vw, vh, -side / 2, bottom / 2, vw, vh);
    cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(size);
  ro.observe(wrap);
  size();
  sph.r = baseR() * 1.6;
  camGoal = { th: -0.78, ph: 1.08, r: baseR() };

  // ---------- 매 프레임 ----------
  const v = new THREE.Vector3(), m4 = new THREE.Matrix4(), cc = new THREE.Color();
  let raf = 0, last = performance.now(), t = 0, visible = true, ready = false, mk = 1, scrT = 0, liveT = 0, shadowSay = -1;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  });
  io.observe(wrap);

  /** 화면 좌표로 옮긴 라벨 · 말풍선 */
  const place = (el: HTMLElement, p: THREE.Vector3, lift: string, show: boolean) => {
    p.project(cam);
    el.style.transform = `translate(${(p.x * 0.5 + 0.5) * vw}px, ${(-p.y * 0.5 + 0.5) * vh}px) translate(-50%, ${lift})`;
    el.style.opacity = show && p.z < 1 ? '1' : '0';
  };

  let failed = false;
  function frame(now: number) {
    raf = 0;
    if (!visible) return;
    try {
      step(now);
    } catch (e) {
      // 한 프레임의 오류로 장면 전체(와 로딩 화면)가 멈추지 않게 — 처음 한 번만 남긴다.
      if (!failed) console.error(e);
      failed = true;
    }
    if (!ready) {
      ready = true;
      o.onReady();
    }
    raf = requestAnimationFrame(frame);
  }

  function step(now: number) {
    // rAF 시각이 직전에 잰 performance.now()보다 앞설 수 있다(첫 프레임) — 음수면 문·차량이 거꾸로 움직여 경로 밖으로 나간다.
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    t += dt;
    const k = reduce ? 1 : 1 - Math.pow(0.002, dt);
    const gap = st.exploded ? 1.2 : 0;
    // 장비에 다가가 있는 동안엔 표시 구슬·고리·신호선을 걷어 실제 크기 모형만 남긴다.
    mk += ((hotDev ? 0 : 1) - mk) * k;
    let shift = false;
    floors.forEach((F, i) => {
      let y = i * (H + gap);
      if (st.sel >= 0 && i > st.sel) y += st.exploded ? 3.5 : 6;
      if (Math.abs(y - F.g.position.y) > 0.002) {
        F.g.position.y += (y - F.g.position.y) * k;
        shift = true;
      } else F.g.position.y = y;
      const goal = st.sel >= 0 && i !== st.sel ? 0.1 : 1;
      if (Math.abs(goal - F.fade) > 0.002) {
        F.fade += (goal - F.fade) * k;
        if (Math.abs(goal - F.fade) <= 0.002) F.fade = goal;
        for (const m of F.mats) {
          m.opacity = m.userData.base * F.fade;
          const tr = m.opacity < 0.999 || m.userData.base < 1;
          if (m.transparent !== tr) {
            m.transparent = tr;
            m.needsUpdate = true;
          }
        }
        const inside = F.fade > 0.35;
        if (F.inner.visible !== inside) {
          F.inner.visible = inside;
          shift = true;
        }
      }
      players[i].tick(dt);
      if (F.inner.visible) {
        for (const fn of F.ticks) fn(dt, t);
        if (!reduce) for (const fan of F.fans) fan.rotation.y += dt * 9;
      }
      for (const l of F.links) {
        const lm = l.ln.material as THREE.LineDashedMaterial;
        lm.opacity += ((st.sel === i ? 0.9 * mk : 0) - lm.opacity) * k;
        l.ln.visible = l.dot.visible = lm.opacity > 0.01;
        if (!l.ln.visible) continue;
        if (!reduce) l.t = (l.t + dt * 0.5) % 1;
        l.curve.getPoint(l.t, l.dot.position);
        (l.dot.material as THREE.MeshBasicMaterial).opacity = lm.opacity;
      }
    });
    crowd.update(dt, t, showFloor);

    // 장비 표시 — 고른 층(없으면 전부)은 또렷하게, 지금 단계에서 일하는 장비는 크게 깜박이며 바닥에 고리가 퍼진다.
    allDevs.forEach((d, n) => {
      const F = floors[d.f], show = F.inner.visible, sel = st.sel < 0 || st.sel === d.f, gy = F.g.position.y, p = d.mk.position;
      const on = show && players[d.f].dev.has(d.k);
      const s = show ? (sel ? 1 : 0.6) * (on ? 1.4 : 1) * mk : 0;
      balls.setMatrixAt(n, m4.makeScale(s, s, s).setPosition(p.x, p.y + gy, p.z));
      balls.setColorAt(n, cc.copy(d.hi).multiplyScalar(on ? 1.1 + 0.35 * Math.sin(t * 6 + d.ph) : sel ? 0.8 : 0.3));
      const rs = reduce ? 1.4 : 1 + ((t * 0.9 + d.ph) % 1.2);
      const ra = on ? mk * 0.9 * (reduce ? 1 : Math.max(0, 1 - (rs - 1) / 1.2)) : 0;
      rings.setMatrixAt(n, m4.makeScale(ra ? rs : 0, 1, ra ? rs : 0).setPosition(p.x, gy + 0.03, p.z));
      rings.setColorAt(n, cc.copy(d.col).multiplyScalar(ra));
    });
    for (const m of [balls, rings]) {
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor!.needsUpdate = true;
    }

    // 화면 — 바뀐 것만 0.2초에 한 번까지, 시계·타이머 화면은 1초마다(보이는 층만)
    scrT += dt;
    liveT += dt;
    if (scrT > 0.2) {
      scrT = 0;
      const live = liveT > 1;
      if (live) liveT = 0;
      for (const F of floors) if (F.inner.visible) for (const s of F.screens.values()) if (s.dirty || (live && s.live)) s.draw(t);
    }

    if (!reduce) {
      for (const c of traffic) {
        c.g.position.x += c.v * dt;
        if (c.g.position.x > 160) c.g.position.x = -160;
        if (c.g.position.x < -160) c.g.position.x = 160;
      }
      sky.material.uniforms.time.value = t * 1000;
    }
    // 그림자는 층이 움직이거나 단계가 바뀔 때만 다시 굽는다(17개 층을 매 프레임 그리지 않게).
    const sayNow = st.sel >= 0 ? players[st.sel].sayRev : -1;
    if (shift || sayNow !== shadowSay || !ready) {
      shadowSay = sayNow;
      R3.shadowMap.needsUpdate = true;
    }

    // 카메라
    const topY = floors[floors.length - 1].g.position.y + H;
    if (hotDev) hotDev.hit.getWorldPosition(tgtGoal);
    else if (st.sel >= 0) tgtGoal.set(0, floors[st.sel].g.position.y + 1, 0);
    else tgtGoal.set(0, (topY + GRADE) / 2, 0);
    tgt.lerp(tgtGoal, k);
    if (camGoal) {
      const kk = reduce ? 1 : k * 0.6;
      sph.th += (camGoal.th - sph.th) * kk;
      sph.ph += (camGoal.ph - sph.ph) * kk;
      sph.r += (camGoal.r - sph.r) * kk;
    } else if (!pts.size && !reduce && st.sel < 0) sph.th += dt * 0.035;
    cam.position.set(
      tgt.x + sph.r * Math.sin(sph.ph) * Math.sin(sph.th),
      tgt.y + sph.r * Math.cos(sph.ph),
      tgt.z + sph.r * Math.sin(sph.ph) * Math.cos(sph.th),
    );
    cam.lookAt(tgt);
    composer.render(dt);

    // 라벨 · 말풍선
    if (ovDirty || (st.sel >= 0 ? players[st.sel].sayRev : -1) !== ovSay) buildOverlays();
    for (const l of labels) {
      // 다가간 장비는 모형 윗면에, 나머지는 표시 구슬에 붙는다(다가가 있는 동안엔 그 장비 이름만).
      if (l.o === hotDev) l.o.hit.getWorldPosition(v).y += l.o.top;
      else l.o.mk.getWorldPosition(v);
      place(l.el, v, '-135%', !hotDev || l.o === hotDev);
    }
    for (const b of bubbles) {
      if (b.p) place(b.el, crowd.head(b.p, v), 'calc(-100% - 10px)', b.p.vis && !hotDev);
      else place(b.el, b.o!.mk.getWorldPosition(v), 'calc(-100% - 16px)', !hotDev);
    }
  }

  // 셰이더를 먼저 다 만들어 두고 시작한다(첫 회전 때 버벅임 방지).
  let alive = true;
  R3.compileAsync(scene, cam)
    .catch(() => undefined)
    .then(() => {
      if (alive && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });

  return {
    update(s) {
      const selChanged = s.sel !== st.sel;
      st = { ...s };
      if (selChanged) {
        for (const pl of players) pl.listen(null);
        if (s.sel >= 0) {
          // 층을 고르면 그 층 시나리오를 처음부터 다시 보여 준다.
          const pl = players[s.sel];
          pl.start(0);
          pl.setPlaying(true);
          pl.listen(() => o.onStory(pl.view()));
          o.onStory(pl.view());
        } else o.onStory(null);
      }
      const next = s.sel >= 0 && s.hot != null ? floors[s.sel].devs[s.hot] : null;
      if (next !== hotDev || selChanged) {
        hotDev = next;
        camGoal = hotDev ? focusGoal(hotDev) : s.sel >= 0 ? floorView() : { th: sph.th, ph: 1.08, r: baseR() };
        // 손톱만 한 장비에 30cm까지 붙으려면 가까운 면을 당겨야 한다.
        cam.near = hotDev ? 0.02 : 0.5;
        cam.updateProjectionMatrix();
      }
      ovDirty = true;
    },
    resetView: goHome,
    play(n, k = 0) {
      if (st.sel >= 0) players[st.sel].start(n, k);
    },
    pause(v) {
      if (st.sel >= 0) players[st.sel].setPlaying(!v);
    },
    screen() {
      return st.sel >= 0 ? (floors[st.sel].main?.canvas ?? null) : null;
    },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      for (const pl of players) pl.listen(null);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('wheel', onWheel);
      o.labels.replaceChildren();
      const mats = new Set<Mat>(own);
      scene.traverse((x) => {
        if (x instanceof THREE.Mesh || x instanceof THREE.Line || x instanceof THREE.Points) {
          x.geometry.dispose();
          (Array.isArray(x.material) ? x.material : [x.material]).forEach((m: Mat) => mats.add(m));
        }
      });
      floors.forEach((F) => F.mats.forEach((m) => mats.add(m)));
      trafficMats.list.forEach((m) => mats.add(m));
      mats.forEach((m) => m.dispose());
      floors.forEach((F) => F.screens.forEach((s) => s.tex.dispose()));
      crowd.dispose();
      Object.values(E).flat().forEach((m) => m.dispose());
      Object.values(T).forEach((t) => t.dispose());
      geoCache.forEach((g) => g.dispose());
      geoCache.clear();
      envRT.dispose();
      pmrem.dispose();
      composer.dispose();
      ao?.dispose();
      bloom.dispose();
      R3.dispose();
    },
  };
}
