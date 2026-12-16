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
// 모서리 분할 2(면당 5×5) — 3이면 상자 하나가 600삼각형이라 수백 개 가구에선 너무 무겁다.
export const rboxGeo = (w: number, h: number, d: number, r: number, seg = 2) =>
  cached(`r${w}|${h}|${d}|${r}|${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * 0.999));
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
  const canvas = (w: number, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const make = (size: number, draw: (c: CanvasRenderingContext2D, s: number) => void, color = true) => {
    const cv = canvas(size);
    draw(cv.getContext('2d', { willReadFrequently: true })!, size);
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
  // 이음매 없는 부드러운 노이즈 — 작은 무작위 격자(가장자리 한 칸은 반대편 값)를 늘려 겹친다. sx·sy로 결 방향을 늘인다.
  const fbm = (c: CanvasRenderingContext2D, s: number, n0: number, oct: number, a: number, op: GlobalCompositeOperation = 'overlay', sx = 1, sy = 1) => {
    c.save();
    c.globalCompositeOperation = op;
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    for (let o = 0, n = n0; o < oct; o++, n *= 2, a *= 0.6) {
      const nx = Math.max(1, Math.round(n * sx)), ny = Math.max(1, Math.round(n * sy));
      const g = canvas(nx + 2, ny + 2), gc = g.getContext('2d', { willReadFrequently: true })!, img = gc.createImageData(nx + 2, ny + 2), v = new Float32Array(nx * ny);
      for (let i = 0; i < v.length; i++) v[i] = r() * 255;
      for (let y = 0; y < ny + 2; y++)
        for (let x = 0; x < nx + 2; x++) {
          const k = (y * (nx + 2) + x) * 4;
          img.data[k] = img.data[k + 1] = img.data[k + 2] = v[((y + ny - 1) % ny) * nx + ((x + nx - 1) % nx)];
          img.data[k + 3] = 255;
        }
      gc.putImageData(img, 0, 0);
      c.globalAlpha = a;
      c.drawImage(g, 1, 1, nx, ny, 0, 0, s, s);
    }
    c.restore();
  };
  // 픽셀마다 밝기를 조금씩 흔든다(섬유 · 기공 · 잔결).
  const grain = (c: CanvasRenderingContext2D, s: number, amt: number) => {
    const img = c.getImageData(0, 0, s, s), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (r() - 0.5) * amt;
      d[i] += n;
      d[i + 1] += n;
      d[i + 2] += n;
    }
    c.putImageData(img, 0, 0);
  };
  // 가로로 이어지는 가는 나뭇결 물결선(주기가 폭을 나눠 이음매가 없다)
  const woodLines = (c: CanvasRenderingContext2D, s: number, y0: number, h: number, n: number, a: number) => {
    for (let k = 0; k < n; k++) {
      const y = y0 + r() * h, amp = 0.6 + r() * 2.2, f = 1 + Math.floor(r() * 3), ph = r() * 6.283;
      c.strokeStyle = `rgba(60,34,16,${a * (0.4 + r())})`;
      c.lineWidth = 0.5 + r() * 1.3;
      c.beginPath();
      for (let x = 0; x <= s; x += 16) {
        const yy = y + amp * Math.sin((x / s) * f * 6.283 + ph);
        if (x) c.lineTo(x, yy);
        else c.moveTo(x, yy);
      }
      c.stroke();
    }
  };
  const seams = (c: CanvasRenderingContext2D, s: number, n: number, w: number, col: string) => {
    c.fillStyle = col;
    for (let i = 0; i < n; i++) {
      c.fillRect((i * s) / n, 0, w, s);
      c.fillRect(0, (i * s) / n, s, w);
    }
  };

  const T = {
    // 원목 마루 — 1회 반복 = 2m, 널 폭 20cm. 널마다 색 · 결이 다르고 이음매는 어둡다(색 지도를 범프로도 쓴다).
    wood: make(1024, (c, s) => {
      const rows = 10, rh = s / rows, joints: [number, number][] = [];
      for (let i = 0; i < rows; i++) {
        const x0 = -r() * s * 0.6;
        for (let x = x0; x < x0 + s - 1; ) {
          const len = Math.min(s * (0.28 + r() * 0.4), x0 + s - x);
          c.fillStyle = `hsl(${26 + r() * 9},${30 + r() * 16}%,${47 + r() * 17}%)`;
          for (const o of [0, s]) c.fillRect(x + o, i * rh, len, rh);
          joints.push([(x + s) % s, i]);
          x += len;
        }
      }
      fbm(c, s, 2, 4, 0.5, 'overlay', 1, 24);
      for (let i = 0; i < rows; i++) woodLines(c, s, i * rh + 3, rh - 6, 9, 0.14);
      for (let k = 0; k < 6; k++) {
        const x = r() * s, y = r() * s, rx = 4 + r() * 6, g = c.createRadialGradient(x, y, 0, x, y, rx * 2);
        g.addColorStop(0, 'rgba(50,28,12,.55)');
        g.addColorStop(1, 'rgba(50,28,12,0)');
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(x, y, rx * 2.2, rx, 0, 0, 6.283);
        c.fill();
      }
      grain(c, s, 9);
      c.fillStyle = 'rgba(34,20,10,.6)';
      for (let i = 0; i < rows; i++) c.fillRect(0, i * rh, s, 2);
      for (const [x, i] of joints) c.fillRect(x, i * rh, 2, rh);
    }),
    // 가구용 나뭇결(이음매 없음) — 밝게 그려 두고 재질 color로 곱해 참나무 · 호두나무를 낸다.
    grain: make(512, (c, s) => {
      fill(c, s, '#d8b48c');
      fbm(c, s, 2, 4, 0.55, 'overlay', 1, 20);
      woodLines(c, s, 0, s, 60, 0.1);
      grain(c, s, 8);
    }),
    // 카펫 타일 — 1회 = 1m(50cm 타일 2×2). 타일마다 결 방향을 90° 돌려 깐다(쿼터턴).
    carpet: make(512, (c, s) => {
      fill(c, s, '#5c6470');
      const t = s / 2;
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) {
          const turn = (i + j) % 2;
          c.fillStyle = `rgba(${turn ? '0,0,0' : '255,255,255'},.035)`;
          c.fillRect(i * t, j * t, t, t);
          c.fillStyle = 'rgba(20,24,30,.1)';
          for (let k = 0; k < t; k += 3) {
            if (turn) c.fillRect(i * t + k, j * t, 1, t);
            else c.fillRect(i * t, j * t + k, t, 1);
          }
        }
      fbm(c, s, 4, 3, 0.22);
      grain(c, s, 52);
      seams(c, s, 2, 1, 'rgba(18,20,26,.35)');
    }),
    // 호텔 카펫 — 따뜻한 회갈색 바탕에 마름모 격자(1회 = 1m)
    carpet2: make(512, (c, s) => {
      fill(c, s, '#7a6858');
      fbm(c, s, 3, 3, 0.2);
      const q = s / 4;
      c.strokeStyle = 'rgba(214,190,150,.3)';
      c.lineWidth = 3;
      for (let i = -4; i <= 8; i++) {
        c.beginPath();
        c.moveTo(i * q, 0);
        c.lineTo(i * q + s, s);
        c.moveTo(i * q, 0);
        c.lineTo(i * q - s, s);
        c.stroke();
      }
      c.fillStyle = 'rgba(226,204,166,.35)';
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          c.beginPath();
          c.arc((i + 0.5) * q, j * q, 4, 0, 6.283);
          c.fill();
        }
      grain(c, s, 44);
    }),
    // 대리석 타일 — 1회 = 1.2m(60cm 타일 2×2). 타일마다 결이 다르다.
    stone: make(1024, (c, s) => {
      const t = s / 2;
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) {
          c.save();
          c.beginPath();
          c.rect(i * t, j * t, t, t);
          c.clip();
          c.fillStyle = `hsl(${36 + r() * 8},${10 + r() * 8}%,${88 + r() * 5}%)`;
          c.fillRect(i * t, j * t, t, t);
          const ang = r() * Math.PI;
          for (let k = 0; k < 6; k++) {
            let x = i * t + r() * t, y = j * t + r() * t;
            const pts: [number, number][] = [[x, y]];
            for (let q = 0; q < 9; q++) {
              const a = ang + (r() - 0.5) * 1.2;
              pts.push([(x += Math.cos(a) * 70), (y += Math.sin(a) * 70)]);
            }
            // 넓고 흐린 선 위에 가는 선 — 흐림 필터는 큰 캔버스에서 느려서 겹쳐 그려 번짐을 낸다.
            for (const [w, a] of [[14 + r() * 10, 0.03], [5 + r() * 6, 0.05], [0.8 + r() * 1.4, 0.24]]) {
              c.strokeStyle = `rgba(120,110,98,${a})`;
              c.lineWidth = w;
              c.beginPath();
              pts.forEach(([px, py], q) => (q ? c.lineTo(px, py) : c.moveTo(px, py)));
              c.stroke();
            }
          }
          c.restore();
        }
      fbm(c, s, 3, 4, 0.14);
      grain(c, s, 5);
      seams(c, s, 2, 3, '#c3bcb1');
    }),
    // 시트 비닐(강의실 · 병원 · 매장) — 1회 = 2m, 잔 칩 무늬
    vinyl: make(512, (c, s) => {
      fill(c, s, '#d9d8d2');
      fbm(c, s, 3, 4, 0.2);
      speckle(c, s, 1600, '150,148,140', 0.25, 0.6, 2.2);
      speckle(c, s, 1400, '250,250,246', 0.25, 0.6, 2.2);
      speckle(c, s, 500, '110,128,126', 0.25, 0.6, 2.2);
      grain(c, s, 7);
      c.fillStyle = 'rgba(0,0,0,.12)';
      c.fillRect(0, 0, 1, s);
    }),
    // 주차장 에폭시 — 1회 = 8m. 바퀴 자국(1.6m 간격 한 쌍) · 오일 얼룩 · 닳은 자리
    epoxy: make(1024, (c, s) => {
      fill(c, s, '#8b9297');
      fbm(c, s, 3, 4, 0.3);
      blotch(c, s, 18, '200,205,210', 0.12, 0.2);
      for (let k = 0; k < 8; k++) {
        const y0 = r() * s, w = 10 + r() * 12, a = 0.05 + r() * 0.06, f = 1 + Math.floor(r() * 2), ph = r() * 6.283, amp = 4 + r() * 10;
        for (const dy of [0, 190 + r() * 25]) {
          c.strokeStyle = `rgba(36,38,40,${a})`;
          c.lineWidth = w;
          c.beginPath();
          for (let x = 0; x <= s; x += 32) {
            const y = y0 + dy + amp * Math.sin((x / s) * f * 6.283 + ph);
            if (x) c.lineTo(x, y);
            else c.moveTo(x, y);
          }
          c.stroke();
        }
      }
      blotch(c, s, 10, '30,30,28', 0.35, 0.04);
      grain(c, s, 12);
    }),
    // 노출 콘크리트 — 1회 = 1m. 얼룩 + 기공
    concrete: make(512, (c, s) => {
      fill(c, s, '#c5c2bb');
      fbm(c, s, 2, 5, 0.38);
      blotch(c, s, 25, '110,106,98', 0.12, 0.15);
      for (let i = 0; i < 700; i++) {
        c.fillStyle = `rgba(70,66,60,${0.25 + r() * 0.4})`;
        c.beginPath();
        c.arc(r() * s, r() * s, 0.5 + r() * 1.4, 0, 6.283);
        c.fill();
      }
      grain(c, s, 16);
    }),
    // 천장 흡음 텍스 — 60cm 2×2 + T바
    ceiling: make(512, (c, s) => {
      fill(c, s, '#f1f0ec');
      speckle(c, s, 5000, '150,150,146', 0.2, 0.45, 1.2);
      grain(c, s, 8);
      seams(c, s, 2, 6, '#d6d6d3');
      seams(c, s, 2, 1, 'rgba(120,120,118,.5)');
    }),
    // 코어 외장 패널 — 1회 = 3.2m(층 높이). 80×160cm 판, 판마다 톤이 조금씩 다르고 줄눈은 어둡다.
    clad: make(512, (c, s) => {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) {
          c.fillStyle = `hsl(${32 + r() * 8},${5 + r() * 4}%,${79 + r() * 6}%)`;
          c.fillRect((i * s) / 4, (j * s) / 2, s / 4, s / 2);
        }
      fbm(c, s, 4, 3, 0.14);
      grain(c, s, 6);
      c.fillStyle = '#5b5852';
      for (let i = 0; i < 4; i++) c.fillRect((i * s) / 4, 0, 3, s);
      for (let j = 0; j < 2; j++) c.fillRect(0, (j * s) / 2, s, 3);
    }),
    // 원목 루버(세로 살) 벽 — 1회 = 1m, 살 10개. 틈은 깊고 어둡다.
    slats: make(512, (c, s) => {
      const n = 10, p = s / n;
      for (let i = 0; i < n; i++) {
        c.fillStyle = `hsl(${27 + r() * 6},${36 + r() * 10}%,${46 + r() * 10}%)`;
        c.fillRect(i * p, 0, p, s);
      }
      fbm(c, s, 2, 4, 0.45, 'overlay', 20, 1);
      grain(c, s, 8);
      for (let i = 0; i < n; i++) {
        c.fillStyle = '#21160e';
        c.fillRect(i * p + p - 10, 0, 10, s);
        c.fillStyle = 'rgba(0,0,0,.2)';
        c.fillRect(i * p + p - 13, 0, 3, s);
        c.fillStyle = 'rgba(255,240,220,.1)';
        c.fillRect(i * p, 0, 2, s);
      }
    }),
    // 직물 짜임 — 밝게 그려 재질 color로 곱한다(범프로도 쓴다).
    fabric: make(256, (c, s) => {
      const img = c.createImageData(s, s), d = img.data;
      for (let y = 0; y < s; y++)
        for (let x = 0; x < s; x++) {
          const i = (y * s + x) * 4;
          d[i] = d[i + 1] = d[i + 2] = 238 + (((x >> 1) + (y >> 2)) % 2 ? 10 : -10) + (r() - 0.5) * 22;
          d[i + 3] = 255;
        }
      c.putImageData(img, 0, 0);
      fbm(c, s, 4, 3, 0.1);
    }),
    // 러그 — UV 0~1 한 장(테두리 + 잔무늬), 색은 재질 color로.
    rug: make(512, (c, s) => {
      fill(c, s, '#ebe7e0');
      c.strokeStyle = 'rgba(0,0,0,.05)';
      c.lineWidth = 2;
      for (let k = -s; k < s * 2; k += 32) {
        c.beginPath();
        c.moveTo(k, 0);
        c.lineTo(k + s, s);
        c.moveTo(k, s);
        c.lineTo(k + s, 0);
        c.stroke();
      }
      const b = s * 0.07;
      c.strokeStyle = 'rgba(60,50,40,.35)';
      c.lineWidth = b * 0.5;
      c.strokeRect(b, b, s - 2 * b, s - 2 * b);
      c.strokeStyle = 'rgba(60,50,40,.2)';
      c.lineWidth = 2;
      c.strokeRect(b * 1.8, b * 1.8, s - 3.6 * b, s - 3.6 * b);
      grain(c, s, 36);
    }),
    // 벽 그림 4점(2×2 칸) — 색면 · 원 · 풍경 띠 · 기하
    art: make(512, (c, s) => {
      const h = s / 2, rect = (col: string, x: number, y: number, w: number, hh: number, blur = 0) => {
        c.filter = blur ? `blur(${blur}px)` : 'none';
        c.fillStyle = col;
        c.fillRect(x, y, w, hh);
        c.filter = 'none';
      };
      rect('#e8dfd0', 0, 0, h, h);
      rect('#c4673f', 30, 32, 196, 108, 5);
      rect('#2d4059', 30, 152, 196, 76, 5);
      rect('#f1ece3', h, 0, h, h);
      c.fillStyle = '#d9a441';
      c.beginPath();
      c.arc(h + 128, 104, 70, 0, 6.283);
      c.fill();
      c.fillStyle = '#2a8c8c';
      c.beginPath();
      c.arc(h + 92, 196, 56, Math.PI, 0);
      c.fill();
      c.strokeStyle = '#2b2b2b';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(h + 30, 40);
      c.lineTo(h + 220, 220);
      c.stroke();
      const sky = c.createLinearGradient(0, h, 0, h + 150);
      sky.addColorStop(0, '#a9c6d8');
      sky.addColorStop(1, '#f3d9c4');
      c.fillStyle = sky;
      c.fillRect(0, h, h, 150);
      c.fillStyle = '#f2a65a';
      c.beginPath();
      c.arc(176, h + 120, 22, 0, 6.283);
      c.fill();
      rect('#4f7f8f', 0, h + 150, h, 46);
      rect('#d8c3a5', 0, h + 196, h, 60);
      rect('#efebe4', h, h, h, h);
      for (const [col, x, y, w, hh] of [['#2d4059', 22, 22, 90, 124], ['#c4673f', 122, 22, 112, 58], ['#d9a441', 122, 90, 50, 144], ['#8aa6a3', 182, 90, 52, 84], ['#3b3b3b', 22, 156, 90, 6]] as const)
        rect(col, h + x, h + y, w, hh);
      grain(c, s, 14);
    }),
    // 표지판(4×4 칸) — 주차장 안내 · 기둥 번호 · 비상구
    sign: make(512, (c, s) => {
      const q = s / 4;
      const cell = (k: number, bg: string, fg: string, text: string, size: number) => {
        const x = (k % 4) * q, y = Math.floor(k / 4) * q;
        c.fillStyle = bg;
        c.fillRect(x, y, q, q);
        c.fillStyle = fg;
        c.font = `700 ${size}px "Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(text, x + q / 2, y + q / 2 + 3);
      };
      cell(0, '#1f3a5f', '#fff', 'B1', 72);
      cell(1, '#2563eb', '#fff', 'P', 88);
      cell(2, '#13a387', '#fff', 'EV', 66);
      cell(3, '#0f8a4a', '#fff', 'EXIT', 40);
      cell(4, '#1f3a5f', '#fff', '출구 →', 34);
      cell(5, '#f0c418', '#1b1d22', 'A1', 64);
      cell(6, '#f0c418', '#1b1d22', 'A2', 64);
      ['01', '02', '03', '04'].forEach((t, i) => cell(7 + i, '#2b3038', '#fff', t, 64));
      cell(11, '#13a387', '#fff', '충전', 44);
    }),
    // 기둥 · 램프 경계 띠 — 노랑 · 검정 사선(45°, 이음매 없음)
    hazard: make(128, (c, s) => {
      fill(c, s, '#f0c418');
      c.fillStyle = '#1b1d22';
      for (let k = -s; k < s * 2; k += 32) {
        c.beginPath();
        c.moveTo(k, 0);
        c.lineTo(k + 16, 0);
        c.lineTo(k + 16 - s, s);
        c.lineTo(k - s, s);
        c.closePath();
        c.fill();
      }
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
  // 천장판은 W×D 한 장(UV 0~1)이라 질감 쪽에서 반복을 건다 — 60cm 판이 제 크기로 보이게.
  T.ceiling.repeat.set(W / 1.2, D / 1.2);
  T.fabric.repeat.set(6, 6);
  // 주차장 천장(노출 슬래브) — 콘크리트 원본을 같이 쓰고 반복만 다르게
  const soffit = T.concrete.clone();
  soffit.repeat.set(W / 2, D / 2);
  return { ...T, soffit };
}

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
      { color: tint, transparent: true, opacity, roughness: 0.03, metalness: 0, specularIntensity: 1, envMapIntensity: 1.5, depthWrite: false },
      { noShadow: true, noAO: true },
    );
  return {
    list,
    track,
    // 바닥 마감 — 색 지도를 범프로도 써서 이음매 · 결 · 기공이 빛을 받는다(질감을 더 만들지 않는다).
    epoxy: S({ map: T.epoxy, bumpMap: T.epoxy, bumpScale: 0.5, roughness: 0.3 }),
    stone: S({ map: T.stone, bumpMap: T.stone, bumpScale: 0.6, roughness: 0.16 }),
    carpet: S({ map: T.carpet, bumpMap: T.carpet, bumpScale: 1.4, roughness: 1 }),
    carpet2: S({ map: T.carpet2, bumpMap: T.carpet2, bumpScale: 1.4, roughness: 1 }),
    wood: S({ map: T.wood, bumpMap: T.wood, bumpScale: 0.9, roughness: 0.4 }),
    roofDeck: S({ map: T.concrete, bumpMap: T.concrete, color: 0xb2afa8, roughness: 0.95 }),
    // 구조·외장
    concrete: S({ map: T.concrete, bumpMap: T.concrete, color: 0xb4b0a8, roughness: 0.9 }),
    // 아랫면은 해가 안 닿아 땅색 반사광만 받는다 — 실내 조명을 받은 만큼 스스로 밝힌다.
    ceiling: S({ map: T.ceiling, roughness: 0.9, emissive: 0xffffff, emissiveMap: T.ceiling, emissiveIntensity: 0.3 }),
    soffit: S({ map: T.soffit, color: 0xa8a59e, roughness: 0.95, emissive: 0xa8a59e, emissiveMap: T.soffit, emissiveIntensity: 0.25 }),
    clad: S({ map: T.clad, bumpMap: T.clad, bumpScale: 0.8, roughness: 0.55 }),
    // 스팬드럴은 하늘을 비추는 짙은 유리판 — 비전 유리와 대비가 너무 크면 층마다 검은 띠로 끊겨 보인다.
    spandrel: S({ color: 0x3a4956, roughness: 0.14, metalness: 0.55 }),
    mullion: S({ color: 0x3a3f46, roughness: 0.38, metalness: 0.8 }),
    // 핀 · 모서리 기둥 — 샴페인 톤 양극산화 알루미늄(밝은 유리 앞에서 세로선이 읽히게)
    fin: S({ color: 0xc8c0b2, roughness: 0.28, metalness: 0.9 }),
    glass: glass(0x9cbfc2, 0.26),
    glassPart: glass(0xe2eded, 0.15),
    frost: S({ color: 0xf2f5f5, roughness: 0.55, transparent: true, opacity: 0.6, depthWrite: false }, { noShadow: true, noAO: true }),
    // 가구
    white: S({ color: 0xeeeeeb, roughness: 0.55 }),
    whiteGloss: S({ color: 0xf6f6f4, roughness: 0.22 }),
    dark: S({ color: 0x24272c, roughness: 0.45 }),
    steel: S({ color: 0xc4c8ce, roughness: 0.28, metalness: 1 }),
    oak: S({ map: T.grain, bumpMap: T.grain, bumpScale: 0.4, color: 0xf0e2cf, roughness: 0.42 }),
    walnut: S({ map: T.grain, bumpMap: T.grain, bumpScale: 0.4, color: 0x7f5d47, roughness: 0.38 }),
    slat: S({ map: T.slats, bumpMap: T.slats, bumpScale: 1.6, roughness: 0.55 }),
    fabricA: S({ map: T.fabric, bumpMap: T.fabric, bumpScale: 0.6, color: 0x3a4859, roughness: 0.95 }),
    fabricB: S({ map: T.fabric, bumpMap: T.fabric, bumpScale: 0.6, color: 0xc9bba4, roughness: 0.95 }),
    fabricC: S({ map: T.fabric, bumpMap: T.fabric, bumpScale: 0.6, color: 0x2f8a92, roughness: 0.92 }),
    leather: S({ color: 0x2a211d, roughness: 0.42 }),
    leaf: S({ color: 0x3d6a34, roughness: 0.75 }),
    leaf2: S({ color: 0x5b8a3c, roughness: 0.75 }),
    pot: S({ color: 0xd8d2c8, roughness: 0.65 }),
    rug: S({ map: T.rug, bumpMap: T.rug, color: 0x9a9184, roughness: 1 }),
    rug2: S({ map: T.rug, bumpMap: T.rug, color: 0x5f6f80, roughness: 1 }),
    art: S({ map: T.art, roughness: 0.75 }),
    sign: S({ map: T.sign, emissive: 0xffffff, emissiveMap: T.sign, emissiveIntensity: 0.35, roughness: 0.5 }),
    hazard: S({ map: T.hazard, roughness: 0.6 }),
    // 스탠드 갓 — 블룸이 번지지 않을 만큼만 스스로 빛난다
    shade: S({ color: 0xf3ead9, emissive: 0xffd9a0, emissiveIntensity: 0.55, roughness: 0.9 }, { noShadow: true }),
    brand: S({ color: 0x28b8c5, emissive: 0x28b8c5, emissiveIntensity: 0.6, roughness: 0.4 }),
    screen: S({ color: 0x000000, emissive: 0xffffff, emissiveMap: T.screen, emissiveIntensity: 1.6, roughness: 0.15 }, { noShadow: true }),
    monitor: S({ color: 0x000000, emissive: 0xffffff, emissiveMap: T.ui, emissiveIntensity: 1.05, roughness: 0.15 }, { noShadow: true }),
    light: S({ color: 0xffffff, emissive: 0xfff0dc, emissiveIntensity: 1.8, roughness: 1 }, { noShadow: true }),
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
    vinyl: S({ map: T.vinyl, bumpMap: T.vinyl, bumpScale: 0.3, roughness: 0.38 }),
    tile: S({ map: T.stone, color: 0xf4f6f8, roughness: 0.25 }),
    laminate: S({ color: 0x6f8790, roughness: 0.5 }),
    court: S({ map: T.wood, bumpMap: T.wood, bumpScale: 0.6, color: 0xf0d3a8, roughness: 0.32 }),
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
/** 사무용 의자 — 좌판 윗면 0.52, 팔걸이 · 가스 실린더 · 다섯 발 받침. 앉는 사람은 -z에서 +z를 본다. */
export function chair(p: Parent, M: Mats, x: number, z: number, ry: number, fab = M.fabricA) {
  const c = group(p, x, z, ry);
  R(c, 0.48, 0.08, 0.46, 0.035, fab, 0, 0.44, 0.02);
  B(c, 0.42, 0.03, 0.4, M.dark, 0, 0.41, 0.02);
  const back = R(c, 0.44, 0.46, 0.06, 0.03, fab, 0, 0.58, -0.24);
  back.rotation.x = -0.12;
  B(c, 0.06, 0.26, 0.03, M.dark, 0, 0.42, -0.25);
  for (const s of [-1, 1]) {
    B(c, 0.03, 0.2, 0.03, M.dark, s * 0.25, 0.44, 0.02);
    R(c, 0.06, 0.03, 0.24, 0.012, M.dark, s * 0.25, 0.64, 0.04);
  }
  C(c, 0.025, 0.025, 0.33, M.steel, 0, 0.08, 0, 10);
  for (let k = 0; k < 5; k++) {
    const leg = group(c, 0, 0, (k * Math.PI * 2) / 5, 0.05);
    B(leg, 0.04, 0.03, 0.3, M.dark, 0, 0, 0.15);
    C(leg, 0.022, 0.022, 0.04, M.dark, 0, -0.05, 0.28, 8);
  }
}
export function monitor(p: Parent, M: Mats, x: number, y: number, z: number, ry: number) {
  const c = group(p, x, z, ry, y);
  R(c, 0.22, 0.015, 0.16, 0.006, M.dark, 0, 0, -0.04);
  B(c, 0.04, 0.24, 0.025, M.steel, 0, 0.015, -0.07);
  R(c, 0.62, 0.37, 0.025, 0.008, M.dark, 0, 0.2, -0.03);
  mesh(c, planeGeo(0.6, 0.34), M.monitor, 0, 0.385, -0.017, false);
}
/** 화분 — 테두리 · 흙 · 줄기 위에 잎 덩어리 다섯(두 가지 초록). */
export function plant(p: Parent, M: Mats, x: number, z: number, s = 1) {
  C(p, 0.2 * s, 0.16 * s, 0.46 * s, M.pot, x, 0, z, 16);
  C(p, 0.215 * s, 0.215 * s, 0.03 * s, M.pot, x, 0.44 * s, z, 16);
  C(p, 0.19 * s, 0.19 * s, 0.02 * s, M.leather, x, 0.455 * s, z, 12);
  C(p, 0.016 * s, 0.022 * s, 0.55 * s, M.walnut, x, 0.46 * s, z, 6);
  const L = [[0, 0.95, 0, 0.34], [-0.17, 0.8, 0.08, 0.26], [0.16, 0.86, -0.07, 0.27], [0.05, 1.2, 0.06, 0.24], [-0.06, 1.38, -0.04, 0.17]];
  L.forEach(([dx, y, dz, sc], k) => {
    const m = mesh(p, blobGeo(k % 4), k % 2 ? M.leaf2 : M.leaf, x + dx * s, y * s, z + dz * s);
    m.scale.set(sc * s, sc * s * 1.1, sc * s);
  });
}
/** 소파 — 몸통 위에 자리마다 앉는 쿠션 · 등 쿠션(이음매가 보인다), 팔걸이, 나무 다리. 앞 = +z, 앉는 면 0.51. */
export function sofa(p: Parent, M: Mats, x: number, z: number, ry: number, len: number, fab = M.fabricB) {
  const c = group(p, x, z, ry);
  const n = Math.max(1, Math.round((len - 0.4) / 0.7)), sw = (len - 0.36) / n;
  R(c, len, 0.22, 0.88, 0.05, fab, 0, 0.12, 0);
  R(c, len, 0.52, 0.16, 0.05, fab, 0, 0.3, -0.37);
  for (let k = 0; k < n; k++) {
    const cx = -len / 2 + 0.18 + sw * (k + 0.5);
    R(c, sw - 0.02, 0.17, 0.66, 0.06, fab, cx, 0.34, 0.08);
    R(c, sw - 0.03, 0.42, 0.18, 0.07, fab, cx, 0.42, -0.27).rotation.x = -0.1;
  }
  for (const s of [-1, 1]) R(c, 0.18, 0.5, 0.88, 0.06, fab, s * (len / 2 - 0.09), 0.12, 0);
  for (const s of [-1, 1]) for (const t of [-1, 1]) C(c, 0.022, 0.015, 0.12, M.walnut, s * (len / 2 - 0.1), 0, t * 0.34, 8);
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
  C(p, r, r, 0.035, top, x, h - 0.035, z, 32);
  C(p, r - 0.02, r - 0.02, 0.02, M.dark, x, h - 0.055, z, 24);
  C(p, 0.035, 0.035, h - 0.06, M.dark, x, 0.02, z, 10);
  C(p, 0.24, 0.27, 0.025, M.dark, x, 0, z, 24);
}
/** 선형 펜던트 조명 — 위는 어두운 몸체, 빛나는 면은 아래만 향해 위에서 내려다볼 땐 번지지 않는다. */
export function pendant(p: Parent, M: Mats, x: number, z: number, len: number, alongZ = false, y = 2.45) {
  const w = alongZ ? 0.09 : len, d = alongZ ? len : 0.09;
  R(p, w, 0.05, d, 0.015, M.dark, x, y, z);
  mesh(p, planeGeo(w - 0.03, d - 0.03), M.light, x, y - 0.002, z, false).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) B(p, 0.006, WALL - y - 0.05, 0.006, M.steel, x + (alongZ ? 0 : s * len * 0.4), y + 0.05, z + (alongZ ? s * len * 0.4 : 0));
}
/** 유리 칸막이 — x0,z0 → x1,z1 (축 방향 하나). 얇은 상하 채널 · 2.4m마다 가는 기둥 · 부딪힘 방지 반투명 띠. */
export function partition(p: Parent, M: Mats, x0: number, z0: number, x1: number, z1: number) {
  const alongX = z0 === z1, len = Math.abs(alongX ? x1 - x0 : z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const run = (t: number, h: number, mat: Mat, y: number) => B(p, alongX ? len : t, h, alongX ? t : len, mat, mx, y, mz);
  run(0.024, WALL - 0.1, M.glassPart, 0.05);
  run(0.05, 0.05, M.mullion, 0);
  run(0.05, 0.05, M.mullion, WALL - 0.05);
  run(0.034, 0.09, M.frost, 1.05);
  const n = Math.max(1, Math.round(len / 2.4));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    B(p, 0.03, WALL, 0.03, M.mullion, alongX ? x0 + (x1 - x0) * t : mx, 0, alongX ? mz : z0 + (z1 - z0) * t);
  }
}
/**
 * 커튼월 한 면(층 하나 = 슬래브 밑 -0.3 ~ 천장 WALL). 비전 유리 · 스팬드럴(슬래브 앞 + 천장 속) · 깊이 있는 멀리언 · 수직 핀.
 * 층 높이 전체를 덮어서 쌓으면 세로선이 끊기지 않는다. base = 로비(금속 띠 · 걸레받이), roof = 난간 + 위로 솟은 핀(왕관).
 */
export function facade(p: Parent, M: Mats, alongX: boolean, fixed: number, a0: number, a1: number, kind: 'floor' | 'base' | 'roof' = 'floor') {
  const len = a1 - a0, mid = (a0 + a1) / 2, out = Math.sign(fixed), VH = WALL - 0.3, roof = kind === 'roof';
  // a = 면을 따라 가는 위치, w = 그 방향 폭, o = 바깥으로 나온 거리(중심), d = 두께
  const box = (a: number, w: number, o: number, d: number, h: number, y: number, mat: Mat) =>
    alongX ? B(p, w, h, d, mat, a, y, fixed + out * o) : B(p, d, h, w, mat, fixed + out * o, y, a);
  box(mid, len, 0.035, 0.03, 0.3, -0.3, M.spandrel);
  if (roof) {
    box(mid, len, 0.035, 0.03, 1.1, 0, M.spandrel);
    box(mid, len, -0.07, 0.16, 1.1, 0, M.clad);
    box(mid, len + 0.02, -0.01, 0.32, 0.06, 1.1, M.fin);
  } else {
    box(mid, len, 0, 0.024, VH, 0, M.glass);
    box(mid, len, 0.035, 0.03, 0.3, VH, kind === 'base' ? M.fin : M.spandrel);
    box(mid, len, 0.04, 0.09, 0.05, VH - 0.025, M.mullion);
    box(mid, len, 0.04, 0.09, 0.05, 0, M.mullion);
    if (kind === 'base') box(mid, len, 0.05, 0.05, 0.12, 0, M.dark);
  }
  const n = Math.max(1, Math.round(len / 1.6)), top = roof ? 1.16 : WALL;
  for (let k = 0; k <= n; k++) {
    const a = a0 + (len * k) / n;
    box(a, 0.06, 0.04, 0.15, top + 0.3, -0.3, M.mullion);
    // 핀은 두 칸마다 — 양 끝(모서리 · 코어 옆)은 모서리 기둥이 맡는다.
    if (k && k < n && k % 2 === 0) box(a, 0.05, 0.25, 0.3, roof ? 2.4 : top + 0.3, -0.3, M.fin);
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
/** 막힌 벽 — x0,z0 → x1,z1 (축 방향 하나). 바닥에 닿는 벽은 양면에 걸레받이를 붙인다. */
export function wall(p: Parent, M: Mats, x0: number, z0: number, x1: number, z1: number, mat: Mat = M.white, h = WALL, t = 0.12, y = 0) {
  const alongX = z0 === z1, len = Math.abs(alongX ? x1 - x0 : z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  if (!y && h > 1)
    for (const s of [-1, 1])
      B(p, alongX ? len : 0.012, 0.08, alongX ? 0.012 : len, M.dark, mx + (alongX ? 0 : s * (t / 2 + 0.006)), 0, mz + (alongX ? s * (t / 2 + 0.006) : 0));
  return B(p, alongX ? len : t, h, alongX ? t : len, mat, mx, y, mz);
}
/** 책상 — 상판 높이 0.74, 양옆 금속 다리 틀 + 앞가림판. ry=0이면 앉는 사람은 -z쪽에서 +z를 본다. */
export function desk(p: Parent, M: Mats, x: number, z: number, ry: number, w = 1.4, d = 0.7, top: Mat = M.whiteGloss) {
  const c = group(p, x, z, ry);
  R(c, w, 0.035, d, 0.012, top, 0, 0.705, 0);
  for (const s of [-1, 1]) {
    const lx = s * (w / 2 - 0.06);
    for (const t of [-1, 1]) B(c, 0.04, 0.66, 0.04, M.mullion, lx, 0.02, t * (d / 2 - 0.06));
    B(c, 0.04, 0.04, d - 0.08, M.mullion, lx, 0.665, 0);
    B(c, 0.05, 0.02, d - 0.04, M.mullion, lx, 0, 0);
  }
  B(c, w - 0.16, 0.32, 0.015, top, 0, 0.37, d / 2 - 0.06);
  return c;
}
/** 침대 — 머리판이 -z(로컬). 매트리스 윗면 0.55, 천을 씌운 머리판 · 접힌 이불 · 베개. */
export function bed(p: Parent, M: Mats, x: number, z: number, ry: number, w = 1.6, len = 2.05, cover: Mat = M.blanket) {
  const c = group(p, x, z, ry);
  R(c, w, 0.26, len, 0.03, M.walnut, 0, 0.08, 0);
  for (const s of [-1, 1]) for (const t of [-1, 1]) B(c, 0.06, 0.08, 0.06, M.dark, s * (w / 2 - 0.12), 0, t * (len / 2 - 0.12));
  R(c, w - 0.06, 0.22, len - 0.06, 0.07, M.bedding, 0, 0.33, 0);
  R(c, w + 0.02, 0.05, len * 0.64, 0.025, cover, 0, 0.53, len * 0.18);
  R(c, w + 0.03, 0.03, 0.3, 0.014, M.bedding, 0, 0.575, len * 0.18 - len * 0.32 + 0.15);
  for (const s of w > 1.2 ? [-1, 1] : [0]) R(c, w > 1.2 ? 0.62 : 0.56, 0.13, 0.36, 0.06, M.bedding, s * w * 0.24, 0.53, -len / 2 + 0.3);
  R(c, w + 0.12, 1.0, 0.1, 0.03, M.walnut, 0, 0.06, -len / 2 - 0.04);
  R(c, w - 0.02, 0.56, 0.07, 0.035, M.fabricB, 0, 0.44, -len / 2 + 0.03);
  return c;
}
/** 병원 침대 — 난간 · 머리/발판 · 바퀴, 매트리스 윗면 0.62. 머리 -z. */
export function hospBed(p: Parent, M: Mats, x: number, z: number, ry: number) {
  const c = group(p, x, z, ry);
  B(c, 0.92, 0.08, 2.0, M.steel, 0, 0.36, 0);
  B(c, 0.6, 0.05, 1.5, M.dark, 0, 0.16, 0);
  for (const s of [-1, 1]) B(c, 0.05, 0.2, 0.05, M.steel, s * 0.24, 0.16, 0);
  R(c, 0.88, 0.18, 1.96, 0.07, M.bedding, 0, 0.44, 0);
  R(c, 0.92, 0.04, 1.2, 0.03, M.blanket, 0, 0.6, 0.35);
  R(c, 0.55, 0.1, 0.32, 0.045, M.bedding, 0, 0.6, -0.78);
  R(c, 0.98, 0.66, 0.06, 0.03, M.whiteGloss, 0, 0.32, -1.03);
  R(c, 0.98, 0.44, 0.06, 0.03, M.whiteGloss, 0, 0.32, 1.03);
  for (const s of [-1, 1]) {
    R(c, 0.03, 0.2, 0.86, 0.012, M.whiteGloss, s * 0.48, 0.64, -0.4);
    for (const t of [-0.75, -0.05]) B(c, 0.025, 0.2, 0.025, M.steel, s * 0.48, 0.44, t);
  }
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      B(c, 0.03, 0.26, 0.03, M.steel, s * 0.4, 0.1, t * 0.9);
      mesh(c, cylGeo(0.055, 0.055, 0.04, 12), M.dark, s * 0.4, 0.06, t * 0.9).rotation.z = Math.PI / 2;
    }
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
    B(p, gap - 0.12, 0.3, 0.012, M.white, xx, 0.4, z + 0.2);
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

// ---------- 마감 · 소품 ----------
/** 아틀라스(cols×cols 칸) 한 칸만 비추는 판 — 그림 · 표지판. inset은 이웃 칸이 번지지 않게 남기는 여백. */
export const cellGeo = (w: number, h: number, cols: number, cell: number, inset = 0.02) =>
  cached(`cell${w}|${h}|${cols}|${cell}`, () => {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv as THREE.BufferAttribute, cx = cell % cols, cy = Math.floor(cell / cols);
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (cx + inset + uv.getX(i) * (1 - 2 * inset)) / cols, 1 - (cy + inset + (1 - uv.getY(i)) * (1 - 2 * inset)) / cols);
    return g;
  });
/** 액자 그림 — 그림면 = 로컬 +z, y = 그림 중심 높이. cell = 그림 0~3. */
export function art(p: Parent, M: Mats, x: number, y: number, z: number, ry: number, w: number, h: number, cell: number) {
  const g = group(p, x, z, ry, y);
  B(g, w + 0.06, h + 0.06, 0.035, M.dark, 0, -(h + 0.06) / 2, 0.0175);
  mesh(g, cellGeo(w, h, 2, cell, 0.03), M.art, 0, 0, 0.037, false);
}
/** 표지판 — 앞 = 로컬 +z, y = 중심 높이. cell = sign 아틀라스 칸(4×4). */
export function sign(p: Parent, M: Mats, x: number, y: number, z: number, ry: number, w: number, h: number, cell: number) {
  const g = group(p, x, z, ry, y);
  B(g, w + 0.03, h + 0.03, 0.02, M.dark, 0, -(h + 0.03) / 2, 0.01);
  mesh(g, cellGeo(w, h, 4, cell), M.sign, 0, 0, 0.022, false);
}
/** 러그 — 무늬가 한 장에 맞게(UV 0~1) 깐다. 바닥 덧깔개(0.012~0.014) 위. */
export function rug(p: Parent, M: Mats, x: number, z: number, w: number, d: number, mat: Mat = M.rug, ry = 0) {
  mesh(p, planeGeo(w, d), mat, x, 0.017, z, false).rotation.set(-Math.PI / 2, 0, ry);
}
/** 수납장 — 앞 = 로컬 +z. 문 n짝(줄눈 + 손잡이), 아래는 들어간 걸레받이. */
export function cabinet(p: Parent, M: Mats, x: number, z: number, ry: number, w: number, h: number, d: number, mat: Mat = M.white, n = Math.max(1, Math.round(w / 0.5))) {
  const c = group(p, x, z, ry), hy = Math.min(h - 0.16, 1.0);
  B(c, w - 0.04, 0.08, d - 0.05, M.dark, 0, 0, -0.025);
  R(c, w, h - 0.08, d, 0.008, mat, 0, 0.08, 0);
  for (let k = 1; k < n; k++) B(c, 0.006, h - 0.12, 0.004, M.dark, -w / 2 + (w * k) / n, 0.1, d / 2);
  for (let k = 0; k < n; k++) B(c, 0.014, 0.16, 0.02, M.steel, -w / 2 + (w * (k + 0.5)) / n + (k % 2 ? -1 : 1) * (w / n / 2 - 0.05), hy - 0.08, d / 2 + 0.01);
  return c;
}
/** 책장 — 앞 = 로컬 +z. 칸마다 색색 책(있는 재질을 돌려 써서 그리기 호출을 늘리지 않는다). */
export function bookcase(p: Parent, M: Mats, x: number, z: number, ry: number, w: number, h: number, d = 0.34, mat: Mat = M.oak) {
  const c = group(p, x, z, ry), rr = rng(Math.round(x * 31 + z * 17 + 7)), n = Math.max(2, Math.round(h / 0.38));
  const books = [M.fabricA, M.fabricB, M.fabricC, M.leather, M.white, M.blanket, M.walnut];
  for (const s of [-1, 1]) B(c, 0.025, h, d, mat, s * (w / 2 - 0.0125), 0, 0);
  B(c, w - 0.05, h, 0.012, mat, 0, 0, -d / 2 + 0.006);
  for (let i = 0; i <= n; i++) {
    const y = 0.04 + (i * (h - 0.06)) / n;
    B(c, w - 0.05, 0.022, d - 0.02, mat, 0, y, 0.01);
    if (i === n) break;
    for (let bx = -w / 2 + 0.05; bx < w / 2 - 0.08; ) {
      const bw = 0.025 + rr() * 0.035, bh = Math.min(0.17 + rr() * 0.13, (h - 0.06) / n - 0.05);
      if (rr() > 0.1) B(c, bw, bh, d * 0.72, books[Math.floor(rr() * books.length)], bx + bw / 2, y + 0.022, 0.01);
      bx += bw + 0.004;
    }
  }
  return c;
}
/** 스탠드 — 둥근 받침 · 가는 대 · 은은히 빛나는 갓. */
export function floorLamp(p: Parent, M: Mats, x: number, z: number, h = 1.55) {
  C(p, 0.15, 0.17, 0.02, M.dark, x, 0, z, 16);
  C(p, 0.012, 0.012, h - 0.26, M.dark, x, 0.02, z, 6);
  C(p, 0.15, 0.19, 0.26, M.shade, x, h - 0.26, z, 20);
}
