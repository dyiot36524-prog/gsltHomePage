import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * 3D 장면 공용 도구 — 치수, 도형 캐시, 굽기(bake), 질감, 재질, 가구. 장면(scene.ts)과 층 내부(interiors.ts)가 함께 쓴다.
 */

export const W = 16, D = 10, H = 3.2;
export const WALL = H - 0.3; // 바닥 ~ 윗층 슬래브 아래
export const GRADE = H; // 지면 = 1층 바닥. B1은 터파기 안에 있다.
export const CORE = { x: -W / 2 - 1.3, z: -1, w: 2.6, d: 4 }; // 건물 왼쪽 바깥에 붙은 엘리베이터·계단 코어

// ---------- 공용 도구 ----------
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const geoCache = new Map<string, THREE.BufferGeometry>();
export const cached = (key: string, make: () => THREE.BufferGeometry) => {
  let g = geoCache.get(key);
  if (!g) geoCache.set(key, (g = make()));
  return g;
};
/** UV를 실제 크기(tile 미터당 1회 반복)로 맞춘 상자 — 바닥재·콘크리트 무늬가 늘어나지 않는다. */
export const boxGeo = (w: number, h: number, d: number, tile = 1) =>
  cached(`b${w}|${h}|${d}|${tile}`, () => {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++)
      for (let k = 0; k < 4; k++) {
        const i = f * 4 + k;
        uv.setXY(i, (uv.getX(i) * dims[f][0]) / tile, (uv.getY(i) * dims[f][1]) / tile);
      }
    return g;
  });
export const rboxGeo = (w: number, h: number, d: number, r: number) =>
  cached(`r${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.999));
export const cylGeo = (rt: number, rb: number, h: number, seg = 20) =>
  cached(`c${rt}|${rb}|${h}|${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
export const planeGeo = (w: number, h: number) => cached(`p${w}|${h}`, () => new THREE.PlaneGeometry(w, h));
/** 나뭇잎 덩어리 — 정이십면체를 울퉁불퉁하게 밀어 만든다. */
export const blobGeo = (v: number) =>
  cached(`blob${v}`, () => {
    const base = new THREE.IcosahedronGeometry(1, 2);
    base.deleteAttribute('normal');
    base.deleteAttribute('uv');
    const g = mergeVertices(base);
    base.dispose();
    const r = rng(100 + v), p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const s = 0.82 + r() * 0.36;
      p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s);
    }
    g.computeVertexNormals();
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.count * 2), 2));
    return g;
  });
export const scaleUV = (g: THREE.BufferGeometry, s: number) => {
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * s, uv.getY(i) * s);
  return g;
};

export type Parent = THREE.Object3D;
export type Mat = THREE.Material;
export function mesh(p: Parent, geo: THREE.BufferGeometry, mat: Mat | Mat[], x: number, y: number, z: number, cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  p.add(m);
  return m;
}
/** 상자. y는 바닥면 높이. */
export const B = (p: Parent, w: number, h: number, d: number, mat: Mat, x: number, y: number, z: number, tile = 1) =>
  mesh(p, boxGeo(w, h, d, tile), mat, x, y + h / 2, z);
/** 모서리를 둥글린 상자. y는 바닥면 높이. */
export const R = (p: Parent, w: number, h: number, d: number, r: number, mat: Mat, x: number, y: number, z: number) =>
  mesh(p, rboxGeo(w, h, d, r), mat, x, y + h / 2, z);
/** 원기둥. y는 바닥면 높이. */
export const C = (p: Parent, rt: number, rb: number, h: number, mat: Mat, x: number, y: number, z: number, seg = 20) =>
  mesh(p, cylGeo(rt, rb, h, seg), mat, x, y + h / 2, z);
export const group = (p: Parent, x: number, z: number, ry = 0, y = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  p.add(g);
  return g;
};

/**
 * src 안의 메시를 재질별로 하나로 합쳐 into에 넣는다. 층 하나가 수백 번 그리던 것을 재질 수(20여 번)로 줄인다.
 * 재질 userData.noShadow면 그림자를 드리우지 않고(유리·조명), noAO면 AO 계산에서 뺀다(유리).
 */
export function bake(src: THREE.Object3D, into: Parent, noAO: THREE.Object3D[]) {
  src.updateMatrixWorld(true);
  const by = new Map<Mat, { geos: THREE.BufferGeometry[]; cast: boolean }>();
  src.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || Array.isArray(o.material)) return;
    // 둥근 상자는 index가 없고 나머지는 있다 — 합치려면 한쪽으로 맞춰야 한다.
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    const e = by.get(o.material) ?? { geos: [], cast: false };
    e.geos.push(g);
    e.cast ||= o.castShadow;
    by.set(o.material, e);
  });
  for (const [mat, { geos, cast }] of by) {
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = cast && !mat.userData.noShadow;
    m.receiveShadow = true;
    into.add(m);
    if (mat.userData.noAO) noAO.push(m);
  }
}

// ---------- 질감: 캔버스에 직접 그린다(외부 파일 없음) ----------
export function makeTextures(aniso: number) {
  const r = rng(11);
  const make = (size: number, draw: (c: CanvasRenderingContext2D, s: number) => void, color = true) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    draw(cv.getContext('2d')!, size);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const speckle = (c: CanvasRenderingContext2D, s: number, n: number, rgb: string, a0: number, a1: number, sz = 1.6) => {
    for (let i = 0; i < n; i++) {
      c.fillStyle = `rgba(${rgb},${a0 + r() * (a1 - a0)})`;
      const w = sz * (0.4 + r());
      c.fillRect(r() * s, r() * s, w, w);
    }
  };
  // 이음매 없이 반복되도록 가장자리 얼룩은 반대편에도 그린다.
  const blotch = (c: CanvasRenderingContext2D, s: number, n: number, rgb: string, a: number, rad = 0.18) => {
    for (let i = 0; i < n; i++) {
      const x = r() * s, y = r() * s, rr = s * (0.04 + r() * rad), al = a * r();
      for (const dx of [-s, 0, s])
        for (const dy of [-s, 0, s]) {
          const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr);
          g.addColorStop(0, `rgba(${rgb},${al})`);
          g.addColorStop(1, `rgba(${rgb},0)`);
          c.fillStyle = g;
          c.fillRect(x + dx - rr, y + dy - rr, rr * 2, rr * 2);
        }
    }
  };
  const fill = (c: CanvasRenderingContext2D, s: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(0, 0, s, s);
  };

  return {
    // 원목 마루 — 1회 반복 = 2m
    wood: make(1024, (c, s) => {
      const rows = 10, rh = s / rows;
      for (let i = 0; i < rows; i++) {
        let x = -r() * s * 0.5;
        while (x < s) {
          const len = s * (0.3 + r() * 0.35), L = 50 + r() * 14;
          c.fillStyle = `hsl(${28 + r() * 6},${30 + r() * 12}%,${L}%)`;
          c.fillRect(x, i * rh, len, rh);
          for (let k = 0; k < 14; k++) {
            c.strokeStyle = `rgba(70,40,20,${0.05 + r() * 0.1})`;
            c.lineWidth = 0.6 + r() * 1.4;
            c.beginPath();
            const y0 = i * rh + r() * rh;
            c.moveTo(x, y0);
            c.bezierCurveTo(x + len * 0.3, y0 + (r() - 0.5) * 6, x + len * 0.7, y0 + (r() - 0.5) * 6, x + len, y0 + (r() - 0.5) * 4);
            c.stroke();
          }
          c.fillStyle = 'rgba(40,24,12,.55)';
          c.fillRect(x, i * rh, 1.5, rh);
          x += len;
        }
        c.fillStyle = 'rgba(40,24,12,.5)';
        c.fillRect(0, i * rh, s, 1.5);
      }
    }),
    // 카펫 타일 — 1회 = 1m(타일 2×2)
    carpet: make(512, (c, s) => {
      fill(c, s, '#646d78');
      speckle(c, s, 26000, '30,34,40', 0.15, 0.45, 1.4);
      speckle(c, s, 16000, '170,178,188', 0.08, 0.3, 1.2);
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) {
          c.fillStyle = `rgba(${(i + j) % 2 ? '0,0,0' : '255,255,255'},.035)`;
          c.fillRect((i * s) / 2, (j * s) / 2, s / 2, s / 2);
        }
      c.fillStyle = 'rgba(20,22,28,.25)';
      c.fillRect(0, 0, s, 1.5);
      c.fillRect(0, s / 2, s, 1.5);
      c.fillRect(0, 0, 1.5, s);
      c.fillRect(s / 2, 0, 1.5, s);
    }),
    // 대리석 타일 — 1회 = 1.2m(60cm 타일 2×2)
    stone: make(1024, (c, s) => {
      fill(c, s, '#ebe8e2');
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) {
          c.fillStyle = `rgba(${r() > 0.5 ? '255,252,246' : '214,208,198'},${0.25 + r() * 0.3})`;
          c.fillRect((i * s) / 2, (j * s) / 2, s / 2, s / 2);
        }
      blotch(c, s, 30, '190,182,170', 0.25, 0.12);
      for (let k = 0; k < 14; k++) {
        c.strokeStyle = `rgba(150,142,130,${0.08 + r() * 0.12})`;
        c.lineWidth = 0.8 + r() * 1.6;
        c.beginPath();
        let x = r() * s, y = r() * s;
        c.moveTo(x, y);
        for (let q = 0; q < 6; q++) {
          x += (r() - 0.3) * 120;
          y += (r() - 0.5) * 120;
          c.lineTo(x, y);
        }
        c.stroke();
      }
      c.fillStyle = '#c9c3b9';
      c.fillRect(0, 0, s, 3);
      c.fillRect(0, s / 2, s, 3);
      c.fillRect(0, 0, 3, s);
      c.fillRect(s / 2, 0, 3, s);
    }),
    // 주차장 에폭시 바닥 — 1회 = 4m
    epoxy: make(512, (c, s) => {
      fill(c, s, '#8f959b');
      blotch(c, s, 60, '60,66,72', 0.22, 0.2);
      blotch(c, s, 40, '200,205,210', 0.15, 0.15);
      speckle(c, s, 9000, '40,40,40', 0.05, 0.25);
    }),
    // 노출 콘크리트 — 1회 = 1m
    concrete: make(512, (c, s) => {
      fill(c, s, '#c6c3bc');
      blotch(c, s, 70, '120,116,108', 0.18, 0.2);
      blotch(c, s, 40, '230,228,222', 0.2, 0.15);
      speckle(c, s, 14000, '80,78,72', 0.06, 0.3, 1.3);
      speckle(c, s, 300, '60,58,54', 0.3, 0.6, 2.4);
    }),
    // 광장 보도블록 — 1회 = 2.4m
    paving: make(512, (c, s) => {
      fill(c, s, '#8e8a83');
      const pw = s / 8, ph = s / 4;
      for (let j = 0; j < 4; j++)
        for (let i = -1; i < 9; i++) {
          const x = i * pw + (j % 2 ? pw / 2 : 0);
          const L = 62 + r() * 14;
          c.fillStyle = `hsl(${30 + r() * 10},${4 + r() * 5}%,${L}%)`;
          c.fillRect(x + 1.5, j * ph + 1.5, pw - 3, ph - 3);
        }
      blotch(c, s, 30, '60,56,50', 0.15, 0.2);
      speckle(c, s, 10000, '40,38,34', 0.05, 0.22);
    }),
    asphalt: make(512, (c, s) => {
      fill(c, s, '#45484c');
      blotch(c, s, 40, '25,26,28', 0.3, 0.2);
      blotch(c, s, 20, '110,112,116', 0.12, 0.2);
      speckle(c, s, 30000, '150,150,150', 0.05, 0.3, 1.4);
      speckle(c, s, 20000, '10,10,10', 0.1, 0.4, 1.4);
    }),
    grass: make(512, (c, s) => {
      fill(c, s, '#5f7a40');
      blotch(c, s, 60, '120,140,70', 0.3, 0.18);
      blotch(c, s, 50, '40,60,30', 0.3, 0.18);
      speckle(c, s, 40000, '150,170,90', 0.08, 0.35, 1.5);
      speckle(c, s, 30000, '30,48,20', 0.1, 0.4, 1.5);
    }),
    // 태양광 패널 셀
    solar: make(512, (c, s) => {
      fill(c, s, '#c9ced6');
      const cx = 6, cy = 10, cw = s / cx, ch = s / cy;
      for (let i = 0; i < cx; i++)
        for (let j = 0; j < cy; j++) {
          const g = c.createLinearGradient(i * cw, j * ch, (i + 1) * cw, (j + 1) * ch);
          g.addColorStop(0, '#1a2b4f');
          g.addColorStop(1, '#0c1630');
          c.fillStyle = g;
          c.fillRect(i * cw + 2, j * ch + 2, cw - 4, ch - 4);
          c.fillStyle = 'rgba(190,200,215,.35)';
          c.fillRect(i * cw + cw * 0.33, j * ch + 2, 1, ch - 4);
          c.fillRect(i * cw + cw * 0.66, j * ch + 2, 1, ch - 4);
        }
    }),
    // 관제 화면(시옷 대시보드)
    screen: make(512, (c, s) => {
      const cols = ['#28b8c5', '#f29a00', '#13a387', '#7a4fd8', '#d6127e', '#d8392b'];
      fill(c, s, '#06101b');
      c.fillStyle = '#0d2132';
      c.fillRect(0, 0, s, 38);
      c.fillStyle = '#28b8c5';
      c.fillRect(14, 13, 58, 12);
      for (let i = 0; i < 3; i++) {
        const x = 14 + i * 166, y = 52;
        c.fillStyle = '#0f2537';
        c.fillRect(x, y, 152, 92);
        c.fillStyle = cols[i];
        c.fillRect(x + 12, y + 14, 64, 9);
        c.fillRect(x + 12, y + 42, 40 + r() * 90, 26);
      }
      c.fillStyle = '#0f2537';
      c.fillRect(14, 158, 318, 176);
      c.lineWidth = 3;
      for (let k = 0; k < 3; k++) {
        c.strokeStyle = cols[k + 3];
        c.beginPath();
        for (let t = 0; t <= 30; t++) {
          const x = 26 + t * 10, y = 300 - k * 34 - 34 * Math.sin(t * 0.42 + k * 1.7) - r() * 16;
          if (t) c.lineTo(x, y);
          else c.moveTo(x, y);
        }
        c.stroke();
      }
      c.fillStyle = '#0f2537';
      c.fillRect(344, 158, 154, 176);
      for (let b = 0; b < 8; b++) {
        const h = 30 + r() * 116;
        c.fillStyle = cols[b % 6];
        c.fillRect(356 + b * 17, 322 - h, 11, h);
      }
      for (let i = 0; i < 6; i++) {
        const y = 350 + i * 26;
        c.fillStyle = '#0f2537';
        c.fillRect(14, y, 484, 20);
        c.fillStyle = cols[i];
        c.beginPath();
        c.arc(28, y + 10, 5, 0, 7);
        c.fill();
        c.fillStyle = '#35506a';
        c.fillRect(44, y + 6, 120 + r() * 220, 8);
      }
    }),
    // 사무실 모니터 화면
    ui: make(256, (c, s) => {
      fill(c, s, '#e9eef4');
      c.fillStyle = '#1b2735';
      c.fillRect(0, 0, s, 20);
      c.fillStyle = '#d5dde7';
      c.fillRect(0, 20, 54, s);
      for (let i = 0; i < 9; i++) {
        c.fillStyle = i === 2 ? '#28b8c5' : '#a9b6c5';
        c.fillRect(64, 34 + i * 24, 60 + r() * 120, 9);
      }
      c.fillStyle = '#2f6fed';
      c.fillRect(190, 40, 52, 70);
    }),
    // 조명 웅덩이(바닥에 번지는 빛) — 가운데 밝고 가장자리 0
    pool: make(128, (c, s) => {
      const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.55, 'rgba(255,255,255,.45)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, s, s);
    }),
    // 주변 건물 외벽(창 + 스팬드럴) — 1회 = 4m
    windows: make(256, (c, s) => {
      const g = c.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#5c7385');
      g.addColorStop(1, '#2c3a47');
      c.fillStyle = g;
      c.fillRect(0, 0, s, s);
      c.fillStyle = '#b9b5ad';
      c.fillRect(0, s * 0.78, s, s * 0.22);
      c.fillStyle = '#d4d0c8';
      c.fillRect(0, 0, 6, s);
      c.fillRect(s / 2 - 3, 0, 6, s * 0.78);
      c.fillStyle = 'rgba(255,255,255,.08)';
      c.fillRect(8, 6, s / 2 - 14, s * 0.3);
    }),
  };
}


// ---------- 재질: 층마다 따로 만든다(선택하지 않은 층을 흐리게 하려고) ----------
export type Tex = ReturnType<typeof makeTextures>;

// ---------- 재질: 층마다 따로 만든다(선택하지 않은 층을 흐리게 하려고) ----------
export function makeMats(T: Tex) {
  const list: Mat[] = [];
  const track = <M extends Mat>(m: M, flags: { noShadow?: boolean; noAO?: boolean } = {}) => {
    m.userData.base = m.opacity;
    Object.assign(m.userData, flags);
    list.push(m);
    return m;
  };
  const S = (p: THREE.MeshStandardMaterialParameters, f?: { noShadow?: boolean; noAO?: boolean }) =>
    track(new THREE.MeshStandardMaterial(p), f);
  const P = (p: THREE.MeshPhysicalMaterialParameters, f?: { noShadow?: boolean; noAO?: boolean }) =>
    track(new THREE.MeshPhysicalMaterial(p), f);
  // 투과(transmission) 유리는 불투명한 것을 패스마다 한 번 더 그린다(17개 층이면 프레임당 수천 번).
  // 반사만 있는 얇은 투명 유리로 쓴다 — 건물 크기에선 굴절 차이가 거의 안 보인다.
  const glass = (tint: number, opacity: number) =>
    P(
      { color: tint, transparent: true, opacity, roughness: 0.04, metalness: 0, specularIntensity: 1, envMapIntensity: 1.3, depthWrite: false },
      { noShadow: true, noAO: true },
    );
  return {
    list,
    track,
    // 바닥 마감
    epoxy: S({ map: T.epoxy, roughness: 0.42 }),
    stone: S({ map: T.stone, roughness: 0.18 }),
    carpet: S({ map: T.carpet, roughness: 1 }),
    wood: S({ map: T.wood, roughness: 0.48 }),
    roofDeck: S({ map: T.concrete, color: 0xb2afa8, roughness: 0.95 }),
    // 구조·외장
    concrete: S({ map: T.concrete, color: 0xb4b0a8, roughness: 0.9 }),
    // 아랫면은 해가 안 닿아 땅색 반사광만 받는다 — 실내 조명을 받은 만큼 스스로 밝힌다.
    ceiling: S({ color: 0xf4f3f0, roughness: 0.9, emissive: 0xf4f3f0, emissiveIntensity: 0.3 }),
    spandrel: S({ color: 0x27313a, roughness: 0.22, metalness: 0.6 }),
    mullion: S({ color: 0x40454c, roughness: 0.35, metalness: 0.85 }),
    glass: glass(0x9fc4c2, 0.24),
    glassPart: glass(0xdfeceb, 0.16),
    // 가구
    white: S({ color: 0xeeeeeb, roughness: 0.55 }),
    whiteGloss: S({ color: 0xf6f6f4, roughness: 0.22 }),
    dark: S({ color: 0x24272c, roughness: 0.45 }),
    steel: S({ color: 0xc4c8ce, roughness: 0.28, metalness: 1 }),
    oak: S({ map: T.wood, color: 0xe9dccb, roughness: 0.42 }),
    walnut: S({ map: T.wood, color: 0x8a6a52, roughness: 0.38 }),
    fabricA: S({ color: 0x33404f, roughness: 0.95 }),
    fabricB: S({ color: 0xbcae98, roughness: 0.95 }),
    fabricC: S({ color: 0x2b7f86, roughness: 0.92 }),
    leather: S({ color: 0x2a211d, roughness: 0.5 }),
    leaf: S({ color: 0x3d6a34, roughness: 0.8 }),
    pot: S({ color: 0xd8d2c8, roughness: 0.65 }),
    rug: S({ color: 0x8c8378, roughness: 1 }),
    brand: S({ color: 0x28b8c5, emissive: 0x28b8c5, emissiveIntensity: 0.6, roughness: 0.4 }),
    screen: S({ color: 0x000000, emissive: 0xffffff, emissiveMap: T.screen, emissiveIntensity: 1.6, roughness: 0.15 }, { noShadow: true }),
    monitor: S({ color: 0x000000, emissive: 0xffffff, emissiveMap: T.ui, emissiveIntensity: 1.05, roughness: 0.15 }, { noShadow: true }),
    light: S({ color: 0xffffff, emissive: 0xfff0dc, emissiveIntensity: 3, roughness: 1 }, { noShadow: true }),
    // 설비
    panel: S({ color: 0xb9bdb9, roughness: 0.5, metalness: 0.3 }),
    pipeRed: S({ color: 0xa8342b, roughness: 0.45 }),
    pipeGrey: S({ color: 0x9aa1a8, roughness: 0.35, metalness: 0.7 }),
    pumpBlue: S({ color: 0x2c5d7c, roughness: 0.4, metalness: 0.4 }),
    lineWhite: S({ color: 0xf2f2ee, roughness: 0.6 }),
    lineYellow: S({ color: 0xf0c418, roughness: 0.6 }),
    solar: S({ map: T.solar, roughness: 0.12, metalness: 0.35 }),
    frp: S({ color: 0x9fb0ad, roughness: 0.6 }),
    rubber: S({ color: 0x141414, roughness: 0.9 }),
    carGlass: S({ color: 0x141b22, roughness: 0.06, metalness: 0.4 }),
    headlight: S({ color: 0xffffff, emissive: 0xfff6e8, emissiveIntensity: 1.5 }, { noShadow: true }),
    tail: S({ color: 0x400000, emissive: 0xff1a10, emissiveIntensity: 1.2 }, { noShadow: true }),
    // 층별 솔루션 공간
    mirror: S({ color: 0xdfe8ee, roughness: 0.04, metalness: 1 }),
    vinyl: S({ color: 0xdcdfdc, roughness: 0.45 }),
    tile: S({ color: 0xe6e9ec, roughness: 0.3 }),
    laminate: S({ color: 0x6f8790, roughness: 0.5 }),
    court: S({ map: T.wood, color: 0xf0d3a8, roughness: 0.35 }),
    courtGreen: S({ color: 0x2f7d5b, roughness: 0.8 }),
    rubberMat: S({ color: 0x3d4650, roughness: 0.95 }),
    softFloor: S({ color: 0x9ccfdf, roughness: 0.95 }),
    kidA: S({ color: 0xf5c33b, roughness: 0.6 }),
    kidB: S({ color: 0xef6f8e, roughness: 0.6 }),
    kidC: S({ color: 0x58b86a, roughness: 0.6 }),
    kidD: S({ color: 0x4f8ff0, roughness: 0.6 }),
    bedding: S({ color: 0xf7f6f2, roughness: 0.9 }),
    blanket: S({ color: 0x9fb8c8, roughness: 0.95 }),
    blanket2: S({ color: 0xc9b28f, roughness: 0.95 }),
    grassDeck: S({ map: T.grass, roughness: 1 }),
    paints: [0xf2f2f0, 0x1b1d22, 0x8c939b, 0x23466e, 0x7c1b1b].map((c) =>
      P({ color: c, roughness: 0.32, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.04 }),
    ),
  };
}
export type Mats = ReturnType<typeof makeMats>;

// ---------- 가구·설비 ----------
export function chair(p: Parent, M: Mats, x: number, z: number, ry: number, fab = M.fabricA) {
  const c = group(p, x, z, ry);
  R(c, 0.5, 0.08, 0.48, 0.035, fab, 0, 0.44, 0.02);
  const back = R(c, 0.46, 0.5, 0.06, 0.03, fab, 0, 0.56, -0.24);
  back.rotation.x = -0.12;
  B(c, 0.05, 0.36, 0.05, M.steel, 0, 0.08, 0);
  C(c, 0.28, 0.3, 0.05, M.dark, 0, 0.03, 0, 24);
}
export function monitor(p: Parent, M: Mats, x: number, y: number, z: number, ry: number) {
  const c = group(p, x, z, ry, y);
  B(c, 0.22, 0.02, 0.16, M.dark, 0, 0, -0.04);
  B(c, 0.04, 0.24, 0.04, M.dark, 0, 0.02, -0.06);
  R(c, 0.62, 0.37, 0.03, 0.012, M.dark, 0, 0.2, -0.03);
  mesh(c, planeGeo(0.58, 0.33), M.monitor, 0, 0.385, -0.013, false);
}
export function plant(p: Parent, M: Mats, x: number, z: number, s = 1) {
  C(p, 0.22 * s, 0.17 * s, 0.48 * s, M.pot, x, 0, z, 24);
  for (let k = 0; k < 3; k++) {
    const m = mesh(p, blobGeo(k), M.leaf, x + (k - 1) * 0.14 * s, (0.75 + k * 0.28) * s, z + ((k % 2) - 0.5) * 0.12 * s);
    m.scale.setScalar((0.36 - k * 0.05) * s);
  }
}
export function sofa(p: Parent, M: Mats, x: number, z: number, ry: number, len: number, fab = M.fabricB) {
  const c = group(p, x, z, ry);
  R(c, len, 0.32, 0.9, 0.08, fab, 0, 0.1, 0);
  R(c, len - 0.2, 0.12, 0.66, 0.05, fab, 0, 0.4, 0.08);
  R(c, len, 0.44, 0.22, 0.08, fab, 0, 0.36, -0.34);
  for (const s of [-1, 1]) R(c, 0.2, 0.56, 0.9, 0.07, fab, (s * (len - 0.2)) / 2, 0.1, 0);
  for (const s of [-1, 1]) for (const t of [-1, 1]) B(c, 0.05, 0.1, 0.05, M.dark, (s * (len - 0.3)) / 2, 0, t * 0.35);
}
export function massageChair(p: Parent, M: Mats, x: number, z: number) {
  const c = group(p, x, z, 0);
  R(c, 0.78, 0.42, 1.0, 0.08, M.leather, 0, 0, -0.05);
  const back = R(c, 0.72, 0.95, 0.3, 0.12, M.leather, 0, 0.42, -0.5);
  back.rotation.x = -0.35;
  for (const s of [-1, 1]) R(c, 0.16, 0.3, 0.85, 0.06, M.leather, s * 0.42, 0.42, -0.1);
  const leg = R(c, 0.5, 0.5, 0.16, 0.06, M.leather, 0, 0.05, 0.55);
  leg.rotation.x = 0.55;
}
export function roundTable(p: Parent, M: Mats, x: number, z: number, r = 0.45, h = 0.74, top = M.whiteGloss) {
  C(p, r, r, 0.04, top, x, h - 0.04, z, 32);
  C(p, 0.04, 0.04, h - 0.06, M.dark, x, 0.02, z, 12);
  C(p, 0.24, 0.26, 0.03, M.dark, x, 0, z, 24);
}
export function pendant(p: Parent, M: Mats, x: number, z: number, len: number, alongZ = false) {
  const w = alongZ ? 0.14 : len, d = alongZ ? len : 0.14;
  R(p, w, 0.05, d, 0.02, M.dark, x, 2.48, z);
  B(p, alongZ ? 0.09 : len - 0.08, 0.01, alongZ ? len - 0.08 : 0.09, M.light, x, 2.47, z);
  for (const s of [-1, 1]) B(p, 0.008, WALL - 2.53, 0.008, M.steel, x + (alongZ ? 0 : s * len * 0.4), 2.53, z + (alongZ ? s * len * 0.4 : 0));
}
/** 유리 칸막이 — x0,z0 → x1,z1 (축 방향 하나). */
export function partition(p: Parent, M: Mats, x0: number, z0: number, x1: number, z1: number) {
  const alongX = z0 === z1, len = Math.abs(alongX ? x1 - x0 : z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const sx = alongX ? len : 0.03, sz = alongX ? 0.03 : len;
  B(p, sx, WALL - 0.12, sz, M.glassPart, mx, 0.06, mz);
  B(p, alongX ? len : 0.06, 0.06, alongX ? 0.06 : len, M.mullion, mx, 0, mz);
  B(p, alongX ? len : 0.06, 0.06, alongX ? 0.06 : len, M.mullion, mx, WALL - 0.06, mz);
  const n = Math.max(1, Math.round(len / 1.2));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    B(p, 0.045, WALL, 0.045, M.mullion, alongX ? x0 + (x1 - x0) * t : mx, 0, alongX ? mz : z0 + (z1 - z0) * t);
  }
}
/** 커튼월 한 면 — 유리 + 멀리언 + 슬래브 앞 스팬드럴 띠. */
export function facade(p: Parent, M: Mats, alongX: boolean, fixed: number, a0: number, a1: number) {
  const len = a1 - a0, mid = (a0 + a1) / 2, vision = WALL - 0.5;
  const at = (a: number, w: number, d: number): [number, number, number, number] =>
    alongX ? [w, d, a, fixed] : [d, w, fixed, a];
  {
    const [w, d, x, z] = at(mid, len, 0.03);
    B(p, w, vision, d, M.glass, x, 0.06, z);
  }
  {
    const [w, d, x, z] = at(mid, len, 0.1);
    B(p, w, 0.5, d, M.spandrel, x, vision, z);
    B(p, w, 0.07, d, M.mullion, x, 0, z);
    B(p, w, 0.06, d, M.mullion, x, vision - 0.03, z);
  }
  const n = Math.max(1, Math.round(len / 2));
  for (let k = 0; k <= n; k++) {
    const [w, d, x, z] = at(a0 + (len * k) / n, 0.07, 0.16);
    B(p, w, vision, d, M.mullion, x, 0, z);
  }
}
export function car(p: Parent, M: Mats, paint: Mat, x: number, z: number, ry: number) {
  const c = group(p, x, z, ry);
  R(c, 1.82, 0.62, 4.3, 0.24, paint, 0, 0.28, 0);
  R(c, 1.6, 0.56, 2.3, 0.26, M.carGlass, 0, 0.74, -0.2);
  R(c, 1.46, 0.06, 1.9, 0.03, paint, 0, 1.27, -0.25);
  for (const sx of [-0.86, 0.86])
    for (const sz of [-1.38, 1.38]) {
      mesh(c, cylGeo(0.34, 0.34, 0.24, 24), M.rubber, sx, 0.34, sz).rotation.z = Math.PI / 2;
      mesh(c, cylGeo(0.21, 0.21, 0.25, 16), M.steel, sx, 0.34, sz).rotation.z = Math.PI / 2;
    }
  for (const s of [-1, 1]) {
    B(c, 0.42, 0.09, 0.04, M.headlight, s * 0.6, 0.68, 2.14);
    B(c, 0.42, 0.08, 0.04, M.tail, s * 0.6, 0.72, -2.14);
  }
  return c;
}


// ---------- 층별 공간 가구 ----------
/** 막힌 벽 — x0,z0 → x1,z1 (축 방향 하나). */
export function wall(p: Parent, M: Mats, x0: number, z0: number, x1: number, z1: number, mat: Mat = M.white, h = WALL, t = 0.12, y = 0) {
  const alongX = z0 === z1, len = Math.abs(alongX ? x1 - x0 : z1 - z0);
  return B(p, alongX ? len : t, h, alongX ? t : len, mat, (x0 + x1) / 2, y, (z0 + z1) / 2);
}
/** 책상 — 상판 높이 0.74. ry=0이면 앉는 사람은 -z쪽에서 +z를 본다. */
export function desk(p: Parent, M: Mats, x: number, z: number, ry: number, w = 1.4, d = 0.7, top: Mat = M.whiteGloss) {
  const c = group(p, x, z, ry);
  R(c, w, 0.04, d, 0.015, top, 0, 0.7, 0);
  for (const s of [-1, 1]) B(c, 0.04, 0.7, d - 0.08, M.mullion, s * (w / 2 - 0.05), 0, 0);
  return c;
}
/** 침대 — 머리판이 -z(로컬). 매트리스 윗면 높이 0.55. */
export function bed(p: Parent, M: Mats, x: number, z: number, ry: number, w = 1.6, len = 2.05, cover: Mat = M.blanket) {
  const c = group(p, x, z, ry);
  R(c, w, 0.32, len, 0.04, M.walnut, 0, 0.04, 0);
  R(c, w - 0.06, 0.2, len - 0.06, 0.08, M.bedding, 0, 0.35, 0);
  R(c, w - 0.02, 0.06, len * 0.62, 0.05, cover, 0, 0.53, len * 0.17);
  for (const s of w > 1.2 ? [-1, 1] : [0]) R(c, w > 1.2 ? 0.6 : 0.55, 0.12, 0.34, 0.05, M.bedding, s * w * 0.24, 0.53, -len / 2 + 0.3);
  B(c, w + 0.06, 0.95, 0.08, M.walnut, 0, 0.04, -len / 2 - 0.02);
  return c;
}
/** 병원 침대 — 난간·바퀴, 매트리스 윗면 0.62. 머리 -z. */
export function hospBed(p: Parent, M: Mats, x: number, z: number, ry: number) {
  const c = group(p, x, z, ry);
  B(c, 0.95, 0.06, 2.05, M.steel, 0, 0.4, 0);
  R(c, 0.9, 0.16, 1.98, 0.06, M.bedding, 0, 0.46, 0);
  R(c, 0.92, 0.04, 1.2, 0.03, M.blanket, 0, 0.6, 0.35);
  R(c, 0.55, 0.1, 0.3, 0.04, M.bedding, 0, 0.6, -0.78);
  B(c, 0.95, 0.75, 0.05, M.white, 0, 0.3, -1.03);
  B(c, 0.95, 0.5, 0.05, M.white, 0, 0.3, 1.03);
  for (const s of [-1, 1]) B(c, 0.03, 0.22, 0.9, M.steel, s * 0.48, 0.62, -0.35);
  for (const s of [-1, 1]) for (const t of [-1, 1]) C(c, 0.05, 0.05, 0.36, M.dark, s * 0.4, 0, t * 0.9, 10);
  return c;
}
/** 벽걸이 TV — 화면은 +z(로컬). */
export function tv(p: Parent, M: Mats, x: number, y: number, z: number, ry: number, w = 1.2, screen: Mat = M.dark) {
  const c = group(p, x, z, ry, y);
  R(c, w, w * 0.58, 0.05, 0.01, M.dark, 0, 0, 0.025);
  mesh(c, planeGeo(w - 0.04, w * 0.58 - 0.04), screen, 0, w * 0.29, 0.051, false);
  return c;
}
export function treadmill(p: Parent, M: Mats, x: number, z: number, ry: number) {
  const c = group(p, x, z, ry);
  R(c, 0.8, 0.2, 1.9, 0.05, M.dark, 0, 0, 0);
  B(c, 0.6, 0.02, 1.6, M.rubber, 0, 0.2, 0);
  for (const s of [-1, 1]) B(c, 0.05, 1.25, 0.08, M.dark, s * 0.36, 0.1, 0.82);
  R(c, 0.8, 0.32, 0.2, 0.04, M.dark, 0, 1.25, 0.86);
  B(c, 0.5, 0.2, 0.02, M.monitor, 0, 1.33, 0.75);
}
export function bike(p: Parent, M: Mats, x: number, z: number, ry: number) {
  const c = group(p, x, z, ry);
  R(c, 0.5, 0.08, 1.1, 0.03, M.dark, 0, 0, 0);
  B(c, 0.08, 0.75, 0.08, M.steel, 0, 0.05, -0.3);
  R(c, 0.26, 0.06, 0.32, 0.03, M.leather, 0, 0.82, -0.32);
  B(c, 0.08, 0.95, 0.08, M.steel, 0, 0.05, 0.4);
  B(c, 0.5, 0.05, 0.06, M.dark, 0, 1.0, 0.42);
  mesh(c, cylGeo(0.24, 0.24, 0.08, 20), M.dark, 0, 0.32, 0.25).rotation.z = Math.PI / 2;
}
/** 진열대(곤돌라) — 양면 선반에 색색 상품. */
export function shelf(p: Parent, M: Mats, x: number, z: number, ry: number, w = 1.8, h = 1.4) {
  const c = group(p, x, z, ry);
  R(c, w, h, 0.5, 0.02, M.white, 0, 0, 0);
  const goods = [M.kidA, M.kidB, M.kidC, M.kidD, M.brand];
  for (const [i, y] of [0.42, 0.82, 1.22].entries())
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++) B(c, w / 7, 0.2, 0.16, goods[(i * 3 + k + (s > 0 ? 1 : 0)) % goods.length], -w / 2 + (k + 0.75) * (w / 6.6), y, s * 0.17);
  for (const y of [0.4, 0.8, 1.2]) B(c, w + 0.02, 0.02, 0.52, M.steel, 0, y, 0);
}
/** 냉동 쇼케이스(뚜껑은 따로 움직인다). 윗면 0.85. */
export function freezer(p: Parent, M: Mats, x: number, z: number, ry: number, w = 1.2) {
  const c = group(p, x, z, ry);
  R(c, w, 0.85, 0.7, 0.03, M.white, 0, 0, 0);
  B(c, w - 0.1, 0.02, 0.6, M.kidD, 0, 0.8, 0);
  for (let k = 0; k < 5; k++) B(c, 0.16, 0.1, 0.12, [M.kidA, M.kidB, M.kidC][k % 3], -w / 2 + 0.2 + k * ((w - 0.3) / 4), 0.82, (k % 2 ? 1 : -1) * 0.12);
  B(c, w, 0.08, 0.02, M.brand, 0, 0.6, 0.351);
}
/** 뽑기 기계 — 아래 받침 + 위 유리 상자 + 불 들어오는 지붕. */
export function claw(p: Parent, M: Mats, x: number, z: number, ry: number) {
  const c = group(p, x, z, ry);
  R(c, 0.8, 0.85, 0.8, 0.03, M.kidB, 0, 0, 0);
  B(c, 0.76, 0.9, 0.76, M.glassPart, 0, 0.85, 0);
  for (let k = 0; k < 6; k++) mesh(c, blobGeo(k % 3), [M.kidA, M.kidC, M.kidD][k % 3], -0.2 + (k % 3) * 0.2, 0.95, -0.15 + Math.floor(k / 3) * 0.3).scale.setScalar(0.1);
  R(c, 0.82, 0.18, 0.82, 0.03, M.kidB, 0, 1.75, 0);
  B(c, 0.6, 0.06, 0.02, M.brand, 0, 1.8, 0.411);
}
/** 계단식 학습 책상 + 의자 한 줄. */
export function classRow(p: Parent, M: Mats, x: number, z: number, n: number, gap = 0.75) {
  for (let k = 0; k < n; k++) {
    const xx = x + (k - (n - 1) / 2) * gap;
    R(p, gap - 0.08, 0.04, 0.45, 0.01, M.oak, xx, 0.72, z);
    B(p, 0.04, 0.72, 0.4, M.mullion, xx - gap / 2 + 0.06, 0, z);
    chair(p, M, xx, z - 0.55, 0, M.fabricC);
  }
}
/** 소파형 1인 리클라이너(라운지·쉼터). 앞 = +z. */
export function lounger(p: Parent, M: Mats, x: number, z: number, ry: number, fab: Mat = M.fabricB) {
  const c = group(p, x, z, ry);
  R(c, 0.78, 0.36, 0.86, 0.08, fab, 0, 0.06, 0);
  const b = R(c, 0.74, 0.7, 0.22, 0.08, fab, 0, 0.36, -0.36);
  b.rotation.x = -0.3;
  for (const s of [-1, 1]) R(c, 0.14, 0.24, 0.8, 0.05, fab, s * 0.38, 0.36, 0);
}
