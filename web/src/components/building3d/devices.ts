import * as THREE from 'three';
import type { DevOpts, Spec } from '@/lib/smart-building';

/**
 * IoT 장비 3D 모형 — GSLT_솔루션_디바이스_3D_분석.md 8.4 models.mjs를 옮긴 것(이 장면에서 쓰는 형상 유형만).
 * 단위 mm, Y-up, 전면 = +Z. 원점: 벽·천장 부착형 = 부착면 중심(z=0), 탁상·바닥형 = 바닥 중심(y=0), 카메라형 = 본체 중심.
 * 재질은 팔레트 키마다 한 번만 만들어 track()에 넘긴다(층마다 흐려지게 하려고 장면이 목록으로 들고 있다).
 */
const PAL: Record<string, THREE.MeshStandardMaterialParameters> = {
  white: { color: 0xf3f2ee, roughness: 0.55, metalness: 0 },
  ivory: { color: 0xe6e1d6, roughness: 0.6, metalness: 0 },
  grey: { color: 0x8d9097, roughness: 0.5, metalness: 0.1 },
  graphite: { color: 0x3b3e44, roughness: 0.45, metalness: 0.3 },
  black: { color: 0x17181c, roughness: 0.5, metalness: 0.1 },
  dark: { color: 0x26282c, roughness: 0.7, metalness: 0.1 },
  glass: { color: 0x0c0d10, roughness: 0.08, metalness: 0.2 },
  screen: { color: 0x10203a, roughness: 0.1, metalness: 0, emissive: 0x1b4fa8, emissiveIntensity: 0.6 },
  lcd: { color: 0xb9c4b4, roughness: 0.3, metalness: 0 },
  alu: { color: 0xc9ccd1, roughness: 0.3, metalness: 0.85 },
  steel: { color: 0x8e949b, roughness: 0.35, metalness: 0.9 },
  lens: { color: 0x050506, roughness: 0.05, metalness: 0.6 },
  dome: { color: 0xffffff, roughness: 0.2, metalness: 0, transparent: true, opacity: 0.85 },
  smoke: { color: 0x1c1d21, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.75 },
  green: { color: 0x35d07f, roughness: 0.4, metalness: 0, emissive: 0x35d07f, emissiveIntensity: 0.8 },
  blue: { color: 0x4aa8ff, roughness: 0.4, metalness: 0, emissive: 0x4aa8ff, emissiveIntensity: 0.8 },
  orange: { color: 0xff8a1f, roughness: 0.4, metalness: 0, emissive: 0xff8a1f, emissiveIntensity: 0.8 },
  red: { color: 0xff4d4d, roughness: 0.4, metalness: 0, emissive: 0xff4d4d, emissiveIntensity: 0.8 },
  uv: { color: 0x6a3df0, roughness: 0.3, metalness: 0, emissive: 0x6a3df0, emissiveIntensity: 1 },
  warm: { color: 0xfff1c9, roughness: 0.3, metalness: 0, emissive: 0xffe2a0, emissiveIntensity: 1 },
  champagne: { color: 0xc8ab86, roughness: 0.4, metalness: 0.5 },
  reflector: { color: 0xd9d9d9, roughness: 0.25, metalness: 0.9, side: THREE.DoubleSide },
  tube: { color: 0x2c2e33, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide },
};

type Mat = THREE.Material;

export function createDeviceFactory(track: (m: THREE.MeshStandardMaterial) => THREE.MeshStandardMaterial) {
  const cache = new Map<string, Mat>();
  let over: Record<string, Mat> = {};
  const mat = (k: string): Mat => {
    if (over[k]) return over[k];
    let m = cache.get(k);
    if (!m) cache.set(k, (m = track(new THREE.MeshStandardMaterial(PAL[k] ?? PAL.white))));
    return m;
  };
  const PI = Math.PI;
  const place = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => {
    o.position.set(x, y, z);
    return o;
  };
  const M = (g: THREE.BufferGeometry, m: string, x = 0, y = 0, z = 0) => place(new THREE.Mesh(g, mat(m)), x, y, z);
  const box = (w: number, h: number, d: number, m: string, x = 0, y = 0, z = 0) => M(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  // 모서리 반경 r(숫자 또는 [좌상, 우상, 우하, 좌하])인 둥근 사각형
  function rrShape(w: number, h: number, r: number | number[]) {
    const [tl, tr, br, bl] = (Array.isArray(r) ? r : [r, r, r, r]).map((v) => Math.max(0.01, Math.min(v, w / 2, h / 2)));
    const x = -w / 2, y = -h / 2, s = new THREE.Shape();
    s.moveTo(x + bl, y);
    s.lineTo(x + w - br, y);
    s.absarc(x + w - br, y + br, br, -PI / 2, 0, false);
    s.lineTo(x + w, y + h - tr);
    s.absarc(x + w - tr, y + h - tr, tr, 0, PI / 2, false);
    s.lineTo(x + tl, y + h);
    s.absarc(x + tl, y + h - tl, tl, PI / 2, PI, false);
    s.lineTo(x, y + bl);
    s.absarc(x + bl, y + bl, bl, PI, 1.5 * PI, false);
    return s;
  }
  const extrude = (shape: THREE.Shape, d: number) =>
    new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -d / 2);
  // XY 단면이 둥근 사각형, Z 두께 d (중심 기준)
  const rbox = (w: number, h: number, d: number, r: number | number[], m: string, x = 0, y = 0, z = 0) =>
    (Array.isArray(r) ? Math.max(...r) <= 0.01 : r <= 0.01) ? box(w, h, d, m, x, y, z) : M(extrude(rrShape(w, h, r), d), m, x, y, z);
  // XZ 바닥면이 둥근 사각형, Y 높이 h (탁상·막대형 본체)
  const rboxY = (w: number, dz: number, h: number, r: number, m: string, x = 0, y = 0, z = 0) => {
    const o = rbox(w, dz, h, r, m, x, y, z);
    o.rotation.x = -PI / 2;
    return o;
  };
  // 작은 부품은 12각
  const cylY = (r: number, h: number, m: string, x = 0, y = 0, z = 0, rTop?: number) =>
    M(new THREE.CylinderGeometry(rTop ?? r, r, h, r < 4 ? 12 : 32), m, x, y, z);
  const cylZ = (r: number, len: number, m: string, x = 0, y = 0, z = 0) => {
    const o = cylY(r, len, m, x, y, z);
    o.rotation.x = PI / 2;
    return o;
  };
  const cylX = (r: number, len: number, m: string, x = 0, y = 0, z = 0) => {
    const o = cylY(r, len, m, x, y, z);
    o.rotation.z = PI / 2;
    return o;
  };
  const sph = (r: number, m: string, x = 0, y = 0, z = 0) => M(new THREE.SphereGeometry(r, 32, 16), m, x, y, z);
  // +Z를 향한 반구(렌즈 돔). 반경 rx, ry, 돌출 높이 rz
  const domeZ = (rx: number, ry: number, rz: number, m: string, x = 0, y = 0, z = 0) => {
    const o = M(new THREE.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI / 2), m, x, y, z);
    o.rotation.x = PI / 2;
    o.scale.set(rx, rz, ry);
    return o;
  };
  const ringZ = (R: number, m: string, x = 0, y = 0, z = 0) => M(new THREE.TorusGeometry(R, 0.2, 6, 32), m, x, y, z);
  const rfidIcon = (g: THREE.Group, x: number, y: number, z: number) => g.add(ringZ(4, 'white', x, y, z), ringZ(7.5, 'white', x, y, z), cylZ(1.4, 0.4, 'white', x, y, z));
  const dotGrid = (g: THREE.Group, n: number, pitch: number, r: number, m: string, z: number, cx = 0, cy = 0) => {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.add(cylZ(r, 0.4, m, cx + (i - (n - 1) / 2) * pitch, cy + (j - (n - 1) / 2) * pitch, z));
  };
  type Fn = (size: Spec['size'], o: DevOpts, col: string) => THREE.Group;

  // ── 벽부 패널: 월패드·스위치·디머·온도조절기·콘센트·태블릿·DID ──
  const wallPanel: Fn = ([W, H, D], o, body) => {
    const g = new THREE.Group();
    const prot = o.prot ?? D, plate = o.plate ?? prot, r = o.r ?? 3, backD = D - prot;
    if (backD > 0.01) {
      const [bw, bh] = o.back ?? [Math.min(W - 16, 60), Math.min(H - 16, 60)];
      g.add(box(bw, bh, backD, 'dark', 0, 0, -backD / 2));
    }
    g.add(rbox(W, H, plate - 1, r, o.paddles ? (o.gap ?? body) : body, 0, 0, (plate - 1) / 2));
    const zg = plate - 0.7, zf = plate - 0.2; // 유리층 중심, 표시층 중심
    const rr = typeof r === 'number' ? r : Math.max(...r);
    if (o.face === 'glass') g.add(rbox(o.faceW ?? W - 3, H - 3, 0.6, Math.max(rr - 1, 0), 'glass', o.faceX ?? 0, 0, zg));
    else g.add(rbox(W - 1, H - 1, 0.6, Math.max(rr - 0.5, 0), body, 0, 0, zg));
    if (o.screen) {
      const [sw, sh, sx = 0, sy = 0] = o.screen;
      g.add(box(sw, sh, 0.4, o.screenMat ?? 'screen', sx, sy, zf));
      if (o.readout) for (let i = 0; i < 3; i++) g.add(box(sw * 0.5, 4, 0.3, 'lcd', sx - sw * 0.12, sy + sh * 0.26 - i * sh * 0.26, zf + 0.15));
    }
    if (o.lcd) {
      const [lw, lh, lx = 0, ly = 0] = o.lcd;
      g.add(box(lw, lh, 0.4, 'lcd', lx, ly, zf));
    }
    if (o.dots) {
      const n = o.dots, v = o.dotsDir === 'v', sp = ((v ? H : W) * 0.62) / Math.max(n, 2), y0 = o.dotsY ?? (v ? 0 : -H * 0.18);
      for (let i = 0; i < n; i++) {
        const t = (i - (n - 1) / 2) * sp;
        g.add(cylZ(2.6, 0.4, 'blue', v ? 0 : t, v ? t : y0, zf));
      }
    }
    if (o.icons) {
      const [c, rows] = o.icons;
      for (let i = 0; i < c; i++) for (let j = 0; j < rows; j++) g.add(box(7, 7, 0.4, 'orange', (i - (c - 1) / 2) * W * 0.27, ((rows - 1) / 2 - j) * H * 0.27, zf));
    }
    if (o.knob) {
      const [kd, kh, ky] = o.knob;
      g.add(cylZ(kd / 2, kh, o.knobMat ?? 'alu', 0, ky, plate + kh / 2), box(1.5, 1.5, 0.4, 'blue', 0, ky + kd / 2 + 5, zf));
    }
    if (o.pir) {
      const [pd, py] = o.pir;
      g.add(domeZ(pd / 2, pd / 2, Math.min(4, prot - plate + 0.4), 'dome', 0, py, plate - 0.4));
    }
    if (o.socket) {
      for (const s of [-1, 1]) g.add(cylZ(2.2, 0.4, 'dark', s * 8, 14, zf), box(7, 2.2, 0.4, 'dark', s * 9, -12, zf));
      g.add(box(2.2, 7, 0.4, 'dark', 0, -2, zf), ringZ(5, 'green', 27, 24, zf));
    }
    if (o.barRow) for (let i = 0; i < o.barRow; i++) g.add(box(20, 2.2, 0.4, 'black', (i - (o.barRow - 1) / 2) * 28, -H * 0.28, zf));
    return g;
  };

  // ── 세로형 단말: 로비폰·도어벨·출입 제어기 ──
  const slab: Fn = ([W, H, D], o, col) => {
    const g = new THREE.Group(), r = typeof o.r === 'number' ? o.r : 4, zg = D - 0.7, zf = D - 0.2;
    g.add(rbox(W, H, D - 1, r, col, 0, 0, (D - 1) / 2));
    g.add(rbox(W - 3, H - 3, 0.6, Math.max(r - 1, 0), o.noGlass ? col : 'glass', 0, 0, zg));
    if (o.band) {
      const [by, bh] = o.band;
      g.add(box(W - 3, bh, 0.4, 'glass', 0, by, zf));
      rfidIcon(g, 0, by, zf + 0.2);
    }
    if (o.screen) {
      const [sw, sh, sy] = o.screen;
      g.add(box(sw, sh, 0.4, 'screen', 0, sy, zf));
    }
    if (o.cams) for (let i = 0; i < o.cams; i++) g.add(cylZ(3.2, 0.4, 'lens', (i - (o.cams - 1) / 2) * 14, o.camY, zf));
    if (o.bigLens !== undefined) g.add(cylZ(9, 0.4, 'dark', 0, o.bigLens, zf), cylZ(5.5, 0.6, 'lens', 0, o.bigLens, zf + 0.1));
    if (o.ring) {
      const [rr, ry] = o.ring;
      g.add(cylZ(rr, 0.4, 'blue', 0, ry, zf), cylZ(rr - 1.6, 0.5, 'glass', 0, ry, zf + 0.05));
    }
    if (o.keypad) {
      const [c, rows, ky, p] = o.keypad;
      for (let i = 0; i < c; i++) for (let j = 0; j < rows; j++) g.add(cylZ(p * 0.3, 0.4, 'white', (i - (c - 1) / 2) * p, ky + ((rows - 1) / 2 - j) * p, zf));
    }
    if (o.reader !== undefined) rfidIcon(g, 0, o.reader, zf);
    if (o.button) {
      const [br, by] = o.button;
      g.add(cylZ(br, 0.4, 'white', 0, by, zf), ringZ(br + 2.5, 'blue', 0, by, zf));
    }
    if (o.speaker !== undefined) for (let i = 0; i < 7; i++) g.add(box(1.6, 6, 0.4, 'dark', (i - 3) * 4, o.speaker, zf));
    return g;
  };

  // ── 퍽·큐브: 게이트웨이·큐브 센서·CO₂·연기·밸브 제어기 ──
  const puck: Fn = ([W, H, D], o, col) => {
    const g = new THREE.Group(), bd = o.bodyD ?? D, zf = bd - 0.2;
    g.add(o.round ? cylZ(W / 2, bd - 0.4, col, 0, 0, (bd - 0.4) / 2) : rbox(W, H, bd - 0.4, o.r ?? 5, col, 0, 0, (bd - 0.4) / 2));
    let top = bd; // 표시 요소를 올릴 면의 z
    if (o.step) {
      g.add(cylZ(o.step / 2, D - bd, col, 0, 0, bd - 0.4 + (D - bd) / 2));
      top = D - 0.4;
    }
    if (o.inset) g.add(rbox(o.inset, o.inset, 0.3, 6, 'ivory', 0, 0, bd - 0.25));
    if (o.grille === 'dots') {
      if (o.round)
        for (const [n, R] of [[8, 9], [14, 17], [20, 25]])
          for (let i = 0; i < n; i++) g.add(cylZ(1.1, 0.4, 'dark', R * Math.cos((i / n) * 2 * PI), R * Math.sin((i / n) * 2 * PI), top + 0.1));
      else dotGrid(g, 7, (o.inset || W * 0.7) / 8.5, 1.1, 'dark', zf, o.inset ? -4 : 0, 0);
    }
    if (o.logo === 'green') g.add(box(7, 5, 0.4, 'green', 0, o.grille ? H * 0.36 : 0, zf));
    if (o.logo === 'text') g.add(box(W * 0.26, 3, 0.4, 'grey', o.magnet ? -W * 0.1 : 0, 3, zf));
    if (o.icon) g.add(box(7, 7, 0.4, 'grey', 0, 0, zf));
    if (o.led) g.add(cylZ(1.8, 0.4, o.led, W * 0.33, H * 0.1, zf));
    if (o.button) {
      const [br, bx, by] = o.button;
      g.add(cylZ(br, 0.4, 'ivory', bx, by, o.step ? top + 0.1 : zf));
    }
    if (o.leds) for (let i = 0; i < o.leds; i++) g.add(cylZ(2, 0.4, 'green', (i - (o.leds - 1) / 2) * W * 0.07, -H * 0.2, zf));
    if (o.label) g.add(box(W * 0.72, H * 0.2, 0.4, 'ivory', 0, H * 0.1, zf), box(W * 0.3, 3, 0.4, 'dark', -W * 0.2, H * 0.36, zf));
    if (o.magnet) {
      const [mw, mh, md] = o.magnet;
      g.add(rbox(mw, mh, md, 2, col, W / 2 + 1.5 + mw / 2, 0, md / 2));
    }
    return g;
  };

  // ── 눕힌 상자: 컨버터·컨트롤러 ──
  const boxDev: Fn = ([L, H, Dz], o, col) => {
    const g = new THREE.Group(), ends = o.ends ?? 'none';
    const step = ends === 'terminal' || ends === 'wire' ? Math.min(12, L * 0.09) : 0, lab = o.label ? 0.3 : 0, bl = L - 2 * step;
    g.add(rboxY(bl, Dz, H - lab, 2.5, col, 0, (H - lab) / 2, 0));
    if (step)
      for (const s of [-1, 1]) {
        g.add(box(step, H * 0.55, Dz - 4, col, s * (L / 2 - step / 2), H * 0.275, 0));
        if (ends === 'terminal') g.add(box(step * 0.7, H * 0.25, Dz * 0.6, s > 0 ? 'green' : 'ivory', s * (L / 2 - step / 2), H * 0.675, 0));
        else g.add(cylX(1.6, 30, s > 0 ? 'red' : 'black', s * (L / 2 + 15), H * 0.3, 0));
      }
    if (ends === 'ports') g.add(box(0.6, H * 0.45, Dz * 0.28, 'dark', L / 2 - 0.25, H * 0.5, -Dz * 0.15), cylX(2.4, 0.6, 'dark', L / 2 - 0.25, H * 0.5, Dz * 0.22));
    if (lab) g.add(box(bl * 0.8, lab, Dz * 0.7, 'ivory', 0, H - lab / 2, 0));
    return g;
  };

  // ── 고유 형상 ──
  const torus: Fn = ([W, H], _o, col) => {
    // 스팟: 도넛형 IR 리모컨
    const t = H / 2, m = M(new THREE.TorusGeometry(W / 2 - t, t, 24, 64), col, 0, t, 0);
    m.rotation.x = PI / 2;
    return new THREE.Group().add(m);
  };
  const pir: Fn = ([W, H, D], o, col) => {
    // 적외선 동작 감지 센서
    const g = new THREE.Group(), bd = D * 0.62;
    g.add(rbox(W, H, bd, Math.min(W, H) * 0.16, col, 0, 0, bd / 2));
    g.add(o.round ? domeZ(W * 0.36, W * 0.36, D - bd, 'dome', 0, H * 0.14, bd) : domeZ(W * 0.42, H * 0.24, D - bd, 'dome', 0, -H * 0.02, bd));
    g.add(box(1.6, 5, 0.4, 'green', 0, H * 0.38, bd + 0.1));
    if (o.bracket) g.add(box(W * 0.5, H * 0.3, 17, col, 0, -H * 0.1, -8.5));
    return g;
  };
  const barSensor: Fn = ([W, H], _o, col) =>
    // DEFED 문열림: 센서 막대 + 자석 막대
    new THREE.Group().add(rbox(22, H, 22, 4, col, -W / 2 + 11, 0, 11), rbox(10, H, 12, 3, col, W / 2 - 5, 0, 6), box(1.4, 4, 0.4, 'green', -W / 2 + 11, H * 0.36, 22.1));
  const bullet: Fn = ([W, H, L], o, col) => {
    // 불릿 카메라(열화상 2안·3in1)
    const g = new THREE.Group(), r = Math.min(W, H) / 2 - 1.5, y = -1.5, zl = L / 2 - 3;
    g.add(cylZ(r, L - 6, col, 0, y, -3), box(W, 3, L, col, 0, H / 2 - 1.5, 0), cylZ(r - 1.5, 2, 'black', 0, y, L / 2 - 5));
    if (o.triple) g.add(cylZ(r * 0.3, 2, 'lens', -r * 0.42, y - r * 0.2, zl), cylZ(r * 0.3, 2, 'lens', r * 0.42, y - r * 0.2, zl), box(r * 0.6, r * 0.28, 2, 'red', 0, y + r * 0.5, zl));
    else if (o.dual) g.add(cylZ(r * 0.34, 2, 'lens', -r * 0.42, y + r * 0.1, zl), cylZ(r * 0.26, 2, 'lens', r * 0.42, y + r * 0.1, zl), cylZ(r * 0.14, 2, 'warm', 0, y - r * 0.5, zl));
    else g.add(cylZ(r * 0.4, 2, 'lens', 0, y, zl));
    if (o.bracket) g.add(box(14, 14, 14, col, 0, -H / 2 - 5, -L * 0.3), cylZ(7, L * 0.35, col, 0, -H / 2 - 10, -L / 2 - L * 0.1), cylZ(W * 0.5, 6, col, 0, -H / 2 - 10, -L / 2 - L * 0.3));
    return g;
  };
  const recessed: Fn = ([F, , D], o, col) => {
    // 천장 매립: 재실 센서·다운라이트. 부착면(천장)은 z = D - flangeT.
    const g = new THREE.Group(), t = o.flangeT ?? 3, rb = (o.body ?? F * 0.8) / 2, zF = D - t;
    if (o.inner === 'cone') {
      // 깊은 반사컵(눈부심 방지)
      const ri = rb - 3, cd = Math.min(D * 0.45, zF - 4), s = new THREE.Shape(), h = new THREE.Path();
      s.absarc(0, 0, F / 2, 0, PI * 2, false);
      h.absarc(0, 0, ri, 0, PI * 2, true);
      s.holes.push(h);
      g.add(M(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 24 }), col, 0, 0, zF));
      const tube = M(new THREE.CylinderGeometry(rb, rb, zF, 32, 1, true), o.bodyMat ? 'tube' : col, 0, 0, zF / 2);
      tube.rotation.x = PI / 2;
      const cone = M(new THREE.CylinderGeometry(ri, ri * 0.35, cd, 32, 1, true), 'reflector', 0, 0, zF - cd / 2);
      cone.rotation.x = PI / 2;
      g.add(tube, cone, cylZ(ri * 0.35, 1, 'warm', 0, 0, zF - cd + 0.5), cylZ(rb, 2, o.bodyMat ?? col, 0, 0, 1));
      return g;
    }
    g.add(cylZ(rb, zF, o.bodyMat ?? col, 0, 0, zF / 2), cylZ(F / 2, t - 0.4, col, 0, 0, zF + (t - 0.4) / 2));
    const zf = D - 0.2;
    if (o.inner === 'sensor') g.add(cylZ(F * 0.11, 0.4, 'grey', -F * 0.12, F * 0.1, zf), cylZ(1.5, 0.4, 'green', F * 0.2, F * 0.2, zf));
    if (o.clips) for (const s of [-1, 1]) g.add(box(2, 2, 30, 'steel', s * (rb + 6), 0, zF - 14));
    return g;
  };
  const din: Fn = ([W, H, D], _o, col) => {
    // DIN 레일 모듈: 센트럴 AC 게이트웨이
    const g = new THREE.Group(), b = D * 0.69, zf = D - 0.2;
    g.add(box(W, H, b, col, 0, 0, b / 2), box(W, H * 0.52, D - b - 0.4, col, 0, 0, b + (D - b - 0.4) / 2), box(30, 14, 0.4, 'glass', -W * 0.2, 6, zf));
    for (let i = 0; i < 5; i++) g.add(cylZ(3, 0.4, 'grey', W * 0.02 + i * 9, i < 3 ? -8 : 6, zf));
    for (const s of [-1, 1]) for (let i = 0; i < 14; i++) g.add(box(4, 5, 0.4, 'dark', (i - 6.5) * 6.6, s * H * 0.38, b + 0.2));
    return g;
  };
  const meter: Fn = ([W, H, D], _o, col) => {
    // 차단기 부착형 전력미터
    const g = new THREE.Group(), zf = D - 0.2;
    g.add(rbox(W, H, D - 0.4, 3, col, 0, 0, (D - 0.4) / 2), box(W * 0.72, H * 0.42, 0.4, 'lcd', 0, H * 0.14, zf));
    for (let i = 0; i < 3; i++) g.add(rbox(8, 7, 0.4, 1.5, 'white', (i - 1) * 12, -H * 0.28, zf));
    for (const s of [-1, 1]) g.add(cylZ(3, 3, col, s * W * 0.3, H / 2 + 2, 3));
    return g;
  };
  const uvPanel: Fn = ([S, , T], o, col) => {
    // 천장형 UV-C 정화 장치
    const g = new THREE.Group();
    g.add(rbox(S, S, T * 0.3, S * 0.02, col, 0, 0, T * 0.15), box(S * 0.62, S * 0.62, T * 0.4, 'dark', 0, 0, T * 0.5), box(S * 0.66, S * 0.66, T * 0.12, 'uv', 0, 0, T * 0.62));
    g.add(rbox(S * 0.78, S * 0.78, T * 0.22, S * 0.2, col, 0, 0, T * 0.89));
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) g.add(cylZ(S * 0.012, 0.4, 'steel', sx * S * 0.25, sy * S * 0.25, T));
    if (o.fan) g.add(cylZ(S * 0.18, 0.4, 'dark', 0, 0, T));
    return g;
  };
  const curtainMotor: Fn = ([W, L, Dz], _o, col) => {
    // 커튼 모터(세로 본체 + 구동 헤드)
    const g = new THREE.Group(), bl = L - 30, m = Math.min(W, Dz);
    g.add(rboxY(W, Dz, bl, m * 0.2, col, 0, -15, 0), rboxY(W + 0.4, Dz + 0.4, 3, m * 0.2, 'blue', 0, L / 2 - 30 - L * 0.22, 0));
    g.add(cylY(m * 0.32, 18, 'steel', 0, L / 2 - 21, 0), cylY(9, 12, 'steel', 0, L / 2 - 6, 0));
    return g;
  };
  const plug: Fn = ([W, , L], _o, col) => {
    // 스마트 플러그(원통 + 핀). 핀 끝이 z=0, 콘센트 면은 z=19.
    const g = new THREE.Group(), pin = 19, zf = L - 0.2;
    g.add(cylZ(W / 2, L - pin - 0.4, col, 0, 0, pin + (L - pin - 0.4) / 2), cylZ(W * 0.3, 6, col, 0, 0, pin - 3), cylZ(W * 0.31, 0.4, 'ivory', 0, 0, zf), ringZ(W * 0.4, 'blue', 0, 0, zf));
    for (const s of [-1, 1]) g.add(cylZ(2.4, pin, 'alu', s * 9.5, 0, pin / 2), cylZ(2.4, 0.5, 'dark', s * 9.5, 0, zf + 0.05));
    return g;
  };
  const deskPhone: Fn = ([W, H, Dz], _o, col) => {
    // 탁상 비디오 폰(쐐기형 본체)
    const g = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(-Dz / 2, 0);
    s.lineTo(Dz / 2, 0);
    s.lineTo(Dz / 2, H * 0.22);
    s.lineTo(-Dz * 0.32, H);
    s.lineTo(-Dz / 2, H * 0.9);
    const b = M(extrude(s, W), col);
    b.rotation.y = -PI / 2;
    g.add(b);
    const dy = H * 0.78, dz = Dz * 0.82, len = Math.hypot(dy, dz), top = new THREE.Group();
    top.position.set(0, H * 0.61, Dz * 0.09);
    top.rotation.x = -(PI / 2 - Math.atan2(dy, dz));
    top.add(box(W * 0.44, len * 0.5, 1, 'screen', W * 0.14, len * 0.17, 0.6));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) top.add(box(W * 0.05, len * 0.06, 1, 'grey', W * 0.02 + i * W * 0.07, -len * 0.2 - j * len * 0.09, 0.6));
    top.add(rbox(W * 0.14, len * 0.86, 14, 12, 'black', -W * 0.38, 0, 8));
    return g.add(top);
  };
  const domeCam: Fn = ([W, , D], _o, col) => {
    // CCTV 돔 카메라
    const b = D * 0.35;
    return new THREE.Group().add(cylZ(W / 2, b, col, 0, 0, b / 2), domeZ(W * 0.41, W * 0.41, D - b, 'smoke', 0, 0, b), sph(W * 0.16, 'lens', 0, 0, b + W * 0.12));
  };
  const kiosk: Fn = ([W, H, D], _o, col) => {
    // 무인 키오스크(주문·결제)
    const g = new THREE.Group(), hy = H * 0.626, hh = H - hy;
    g.add(box(W, 30, D, 'graphite', 0, 15, 0), box(W * 0.6, hy - 100, D * 0.4, col, 0, 30 + (hy - 100) / 2, -D * 0.1));
    g.add(box(W, 70, D * 0.6, col, 0, hy - 35, D * 0.2), box(W, hh, D * 0.25, col, 0, hy + hh / 2, -D * 0.05));
    g.add(box(W * 0.86, hh * 0.83, 0.6, 'screen', 0, hy + hh / 2, D * 0.075 + 0.3));
    g.add(box(70, 40, 60, 'black', W * 0.28, hy + 20, D * 0.3), box(90, 30, 70, 'dark', -W * 0.2, hy + 15, D * 0.3), box(100, 6, 0.6, 'dark', 0, hy - 40, D * 0.5));
    return g;
  };
  const cardTerminal: Fn = ([W, H, D], _o, col) => {
    // 신용카드 출입통제기
    const g = new THREE.Group(), zf = D - 0.2;
    g.add(rbox(W, H, D - 0.4, 8, col, 0, 0, (D - 0.4) / 2), box(60, 34, 0.4, 'screen', 0, H * 0.28, zf));
    g.add(rbox(68, 13, 0.4, 3, 'alu', 0, -H * 0.02, zf), box(58, 4, 0.5, 'black', 0, -H * 0.02, zf + 0.05), cylZ(3, 0.4, 'green', 0, -H * 0.2, zf));
    return g;
  };

  const ARCH: Record<Spec['a'], Fn> = { wallPanel, slab, puck, boxDev, torus, pir, barSensor, bullet, recessed, din, meter, uvPanel, curtainMotor, plug, deskPhone, domeCam, kiosk, cardTerminal };
  /** 장비 하나를 mm 단위 그룹으로. overrides로 팔레트 재질 일부를 바꿔 끼운다(예: 화면에 대시보드 그림). */
  return (d: Spec, overrides: Record<string, Mat> = {}) => {
    over = overrides;
    const g = ARCH[d.a](d.size, d.o ?? {}, d.col);
    over = {};
    return g;
  };
}
