import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { SOL, spec, type Device, type Face } from '@/lib/smart-building';
import { FL } from '@/lib/smart-building-floors';
import { createDeviceFactory } from './devices';
import {
  W, D, H, WALL, GRADE, CORE, rng, geoCache, boxGeo, planeGeo, mesh, B, bake,
  makeTextures, makeMats, facade, car, type Mat,
} from './kit';
import { createEnvironment } from './environment';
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
  /** 층 하나를 다 지을 때마다(지은 층 수) — 로딩 화면이 같은 층을 그린다. */
  onProgress(n: number): void;
  onReady(): void;
};

export async function createBuildingScene(o: SceneOpts): Promise<BuildingScene> {
  const { canvas, wrap } = o;
  const coarse = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const R3 = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  R3.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 1.75));
  // AgX — 밝은 유리·하늘이 ACES처럼 노랗게 타지 않고, 하이라이트가 부드럽게 흰색으로 눕는다.
  R3.toneMapping = THREE.AgXToneMapping;
  R3.toneMappingExposure = 1.25;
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
  const envGround = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshBasicMaterial({ color: 0x55575a }));
  envGround.rotation.x = -Math.PI / 2;
  envGround.position.y = -2;
  envScene.add(envGround);
  // 반사용 스카이라인 — 유리에 하늘만 비치면 비어 보인다. 둘레에 회색 덩어리를 세워 지평선에 도시를 비춘다.
  const envBox = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const envBoxMats = [0x6d737a, 0x868b90, 0x5b6168].map((c) => new THREE.MeshBasicMaterial({ color: c }));
  {
    const r = rng(17);
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2 + r() * 0.1, d = 160 + r() * 260;
      const b = new THREE.Mesh(envBox, envBoxMats[k % 3]);
      b.scale.set(20 + r() * 30, 25 + r() * r() * 140, 20 + r() * 30);
      b.position.set(Math.cos(a) * d, -2, Math.sin(a) * d);
      b.rotation.y = -a;
      envScene.add(b);
    }
  }
  const envRT = pmrem.fromScene(envScene, 0, 0.1, 1000);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.0;
  envSky.geometry.dispose();
  envSky.material.dispose();
  envGround.geometry.dispose();
  (envGround.material as THREE.Material).dispose();
  envBox.dispose();
  envBoxMats.forEach((m) => m.dispose());
  scene.fog = new THREE.Fog(0xc6d1db, 140, 820);

  const sun = new THREE.DirectionalLight(0xfff0de, 3.4);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(coarse ? 2048 : 4096);
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.04;
  /** 그림자 범위를 보는 곳에 맞춘다 — 전경은 둘레 도시까지 넓게, 층을 고르면 그 층 둘레만 촘촘하게. */
  const fitShadow = (y: number, half: number) => {
    sun.target.position.set(0, y, 0);
    sun.position.copy(sunDir).multiplyScalar(260).add(sun.target.position);
    Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 120, far: 460 });
    sun.shadow.camera.updateProjectionMatrix();
    // 같은 하드웨어 PCF라도 텍셀이 작으면 반지름을 키워야 반그림자가 보인다.
    sun.shadow.radius = half > 60 ? 2 : 4;
    R3.shadowMap.needsUpdate = true;
  };
  fitShadow(GRADE + 20, 110);
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xcfe2ff, 0x5e5a52, 0.3));

  const noAO: THREE.Object3D[] = [sky];

  // ---------- 주변: 도시 블록 · 광장 조경 · 나무 · 스카이라인(environment.ts) ----------
  const env = createEnvironment(T, R3.capabilities.getMaxAnisotropy(), coarse, noAO);
  scene.add(env.group);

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
      g.position.set(-120 + r() * 240, GRADE - 0.12, east ? 17.2 : 13.4);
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

  for (let i = 0; i < FL.length; i++) {
    const f = FL[i];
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
    const under = f.kind === 'parking', roof = f.kind === 'roof', base = f.kind === 'lobby';
    B(shell, W, 0.29, D, M.concrete, 0, -0.3, 0);
    mesh(shell, planeGeo(W, D), M.ceiling, 0, -0.302, 0, false).rotation.x = Math.PI / 2;
    if (!under) {
      // 커튼월은 슬래브 앞까지 층 높이 전체를 덮는다 — 쌓으면 멀리언 · 핀이 끊김 없이 이어지고, 떼어 놓아도 층마다 완결된다.
      const kind = roof ? 'roof' : base ? 'base' : 'floor';
      facade(shell, M, true, -D / 2, -W / 2, W / 2, kind);
      if (base) {
        // 공동현관 자리(x -2.31 ~ 0.31)는 비운다 — 문틀·유리문은 로비가 짓는다.
        facade(shell, M, true, D / 2, -W / 2, -2.31, kind);
        facade(shell, M, true, D / 2, 0.31, W / 2, kind);
        B(shell, 2.62, 0.5, 0.06, M.fin, -1, WALL - 0.5, D / 2 + 0.035);
      } else facade(shell, M, true, D / 2, -W / 2, W / 2, kind);
      facade(shell, M, false, W / 2, -D / 2, D / 2, kind);
      facade(shell, M, false, -W / 2, -D / 2, CORE.z - CORE.d / 2, kind);
      facade(shell, M, false, -W / 2, CORE.z + CORE.d / 2, D / 2, kind);
      // 모서리 — 로비는 석재 기둥(기단), 위층은 금속 모서리 기둥, 옥상은 핀과 같은 높이까지
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          if (base) B(shell, 0.62, H, 0.62, M.clad, (sx * W) / 2, -0.3, (sz * D) / 2, 3.2);
          else B(shell, 0.16, roof ? 2.4 : H, 0.16, M.fin, sx * (W / 2 + 0.05), -0.3, sz * (D / 2 + 0.05));
    }
    // 코어 — 층마다 한 토막(슬래브 밑 ~ 윗층 슬래브)이라 쌓으면 한 덩어리 탑. 패널 줄눈이 층 높이로 되풀이된다. 옥상은 기계실 높이.
    const ch = roof ? 3.9 : H;
    B(shell, CORE.w, ch, CORE.d, under ? M.concrete : M.clad, CORE.x, -0.3, CORE.z, 3.2);
    if (!under) {
      // 계단실 세로 창 띠 · 바깥 모서리 금속 마감 — 층을 건너 이어져 코어가 하나로 읽힌다.
      B(shell, 0.04, roof ? ch - 0.6 : ch, 0.8, M.spandrel, CORE.x - CORE.w / 2 - 0.01, -0.3, CORE.z + 1);
      for (const z of [CORE.z - CORE.d / 2, CORE.z + CORE.d / 2]) B(shell, 0.14, ch, 0.14, M.fin, CORE.x - CORE.w / 2, -0.3, z);
      if (roof) B(shell, CORE.w + 0.3, 0.16, CORE.d + 0.3, M.fin, CORE.x, ch - 0.3, CORE.z);
    }
    if (!roof) {
      // 엘리베이터 홀 벽(코어 안쪽 면) — 석재 패널 + 스테인리스 문(문틀보다 들어가 있다) · 호출 버튼
      B(shell, 0.02, WALL, CORE.d, M.stone, -W / 2 + 0.01, 0, CORE.z, 1.2);
      for (const z of [-1.95, -0.25]) {
        for (const e of [-1, 1]) B(shell, 0.08, 2.38, 0.12, M.mullion, -W / 2 + 0.04, 0, z + e * 0.61);
        B(shell, 0.08, 0.13, 1.34, M.mullion, -W / 2 + 0.04, 2.25, z);
        B(shell, 0.04, 2.25, 1.1, M.steel, -W / 2 + 0.02, 0, z);
        B(shell, 0.042, 2.25, 0.01, M.dark, -W / 2 + 0.02, 0, z);
      }
      B(shell, 0.03, 0.22, 0.09, M.steel, -W / 2 + 0.03, 1.0, -1.1);
      // 천장면 — 아래를 향한 한 면이라 위에서 내려다볼 땐 안 보이고, 천장 장비를 올려다볼 때만 보인다. 주차장은 노출 슬래브.
      mesh(shell, planeGeo(W, D), under ? M.soffit : M.ceiling, 0, WALL, 0, false).rotation.x = Math.PI / 2;
      if (f.kind !== 'sports')
        for (const x of [-2.6, 1.0]) {
          B(shell, 0.45, WALL, 0.45, under ? M.concrete : M.white, x, 0, 0.4);
          if (!under) B(shell, 0.47, 0.08, 0.47, M.dark, x, 0, 0.4);
        }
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
    o.onProgress(i + 1);
    // 층마다 한 프레임 쉬어 로딩 화면이 방금 지은 층을 그리게 한다(통째로 지으면 그동안 화면이 멈춘다).
    await new Promise(requestAnimationFrame);
  }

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
    ph: FL[st.sel]?.kind === 'parking' ? 0.55 : 0.8, // 지하는 앞 광장 화분의 느티나무에 경비실이 가리지 않게 더 위에서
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
  // 문턱을 넘은 만큼만 서서히 번지게(smoothWidth) — 조명 띠(휘도 ~3)는 살짝, 일하는 장비 표시(4~5)만 또렷이 빛난다.
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.38, 0.4, 2.2);
  (bloom.highPassUniforms as Record<string, THREE.IUniform>).smoothWidth.value = 2.4;
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  // 마지막 보정 — 가장자리를 살짝 눌러(비네트) 시선을 가운데 건물로 모은다.
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
      void main() {
        vec4 c = texture2D(tDiffuse, vUv);
        vec2 d = vUv - 0.5;
        c.rgb *= 1.0 - 0.32 * smoothstep(0.25, 0.85, dot(d, d) * 2.2);
        // AgX는 중간톤이 납작하다 — 살짝 S자로 대비를 세운다.
        c.rgb = mix(c.rgb, c.rgb * c.rgb * (3.0 - 2.0 * c.rgb), 0.22);
        gl_FragColor = c;
      }`,
  });
  composer.addPass(grade);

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
      // 지하를 고르면 위층을 시선 밖까지 더 높이 올린다 — 흐려진 17개 층 바닥·천장이 겹쳐 뿌옇게 덮지 않게.
      if (st.sel >= 0 && i > st.sel) y += FL[st.sel].kind === 'parking' ? 14 : st.exploded ? 3.5 : 6;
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
        if (selChanged) {
          env.cutaway(FL[s.sel]?.kind === 'parking');
          fitShadow(s.sel >= 0 ? s.sel * H + 1.5 : GRADE + 20, s.sel >= 0 ? 36 : 110);
        }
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
      env.dispose();
      grade.dispose();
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
