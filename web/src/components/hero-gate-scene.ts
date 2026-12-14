/**
 * 홈 첫 진입 로딩 게이트의 배경 장면 — 홀로그램 건물이 층층이 올라간다.
 *
 * **건물 높이 = 히어로 영상을 실제로 받은 비율이다.** 시간으로 채우는 가짜 진행이 아니다.
 * progress()가 불리지 않으면 건물은 바닥에 머물고, 받은 만큼만 따라 올라간다(앞서가지 않는다).
 * finish()가 불리면(다 받았거나 상한에 걸림) 지은 데까지의 건물이 입자로 흩어진다.
 * 게이트를 걷는 페이드는 Hero가 CSS로 한다.
 *
 * 디자인 원안: claude.ai 아티팩트 'GSLT 인트로 로딩 초안'(2026-12). 원안은 4.2초 타이머로
 * 0→100%를 채우고 부팅 로그·노드 수를 꾸며 보여 줬다. 장면만 가져오고 진행은 진짜 값에 묶었다.
 */

const CY = '63,208,222';
const TEAL = '40,184,200';
const FL = 6; // 층 수
const FH = 14; // 층 높이
const FOOT = [[-40, -26], [40, -26], [40, 8], [14, 8], [14, 26], [-40, 26]];
/** 흩어지는 시간. Hero의 페이드(.hero-gate.is-leaving)와 맞춘다. */
export const GATE_BURST_MS = 750;

const cl = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const eo = (v: number) => 1 - (1 - v) ** 3;

export function startGateScene(cv: HTMLCanvasElement) {
  const x = cv.getContext('2d');
  if (!x) return null;

  // 층마다 벽 위에 센서 점 8개 — 건물이 그 층까지 올라오면 켜진다(장식, 수치로 내보이지 않는다)
  const nodes: { x: number; y: number; z: number; on: number; seed: number }[] = [];
  for (let f = 0; f < FL; f++)
    for (let k = 0; k < 8; k++) {
      const a = FOOT[k % 6], b = FOOT[(k + 1) % 6], t = 0.3 + (0.4 * ((k * 37 + f * 11) % 10)) / 10;
      nodes.push({ x: a[0] + (b[0] - a[0]) * t, y: f * FH + FH * 0.5, z: a[1] + (b[1] - a[1]) * t, on: 0, seed: Math.random() });
    }
  const links: [number, number][] = [];
  nodes.forEach((n, i) => {
    const j = (i * 7 + 5) % nodes.length;
    if (i !== j && Math.abs(n.y - nodes[j].y) <= 2 * FH) links.push([i, j]);
  });
  const stars = Array.from({ length: 240 }, () => ({ x: (Math.random() - 0.5) * 900, y: Math.random() * 520 - 120, z: (Math.random() - 0.5) * 900, s: Math.random() }));
  const deb = Array.from({ length: 34 }, () => ({ x: (Math.random() - 0.5) * 520, y: Math.random() * 220 - 20, z: (Math.random() - 0.5) * 520, r: 4 + Math.random() * 10, a: Math.random() * 6, v: (Math.random() - 0.5) * 0.8, k: (Math.random() * 4) | 0 }));
  // 흩어질 입자 — 건물 모서리·벽·센서 점 위에서 출발한다
  const parts = Array.from({ length: 1200 }, () => {
    const r = Math.random();
    let s: number[];
    if (r < 0.55) {
      const f = (Math.random() * (FL + 1)) | 0, k = (Math.random() * 6) | 0, t = Math.random(), a = FOOT[k], b = FOOT[(k + 1) % 6];
      s = [a[0] + (b[0] - a[0]) * t, f * FH, a[1] + (b[1] - a[1]) * t];
    } else if (r < 0.8) {
      const a = FOOT[(Math.random() * 6) | 0];
      s = [a[0], Math.random() * FL * FH, a[1]];
    } else {
      const n = nodes[(Math.random() * nodes.length) | 0];
      s = [n.x + (Math.random() - 0.5) * 4, n.y + (Math.random() - 0.5) * 4, n.z + (Math.random() - 0.5) * 4];
    }
    return { s, d: Math.random() * 600, sw: (Math.random() < 0.5 ? -1 : 1) * (80 + Math.random() * 220), sz: 0.8 + Math.random() * 1.6 };
  });

  let W = 0, H = 0, cx = 0, cy = 0, sc = 1;
  const layout = () => {
    const D = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    cv.width = W * D;
    cv.height = H * D;
    x.setTransform(D, 0, 0, D, 0, 0);
    cx = W / 2;
    cy = H * 0.42;
    sc = Math.min(W, H) * 0.0042;
  };
  layout();
  addEventListener('resize', layout);

  const proj = (px: number, py: number, pz: number, rot: number, tilt: number) => {
    const c = Math.cos(rot), s = Math.sin(rot);
    const X = px * c - pz * s, Z = px * s + pz * c, Y = py - FL * FH * 0.5;
    const ct = Math.cos(tilt), st = Math.sin(tilt), Y2 = Y * ct - Z * st, Z2 = Y * st + Z * ct, p = 380 / (380 + Z2);
    return [cx + X * p * sc, cy - Y2 * p * sc, p];
  };

  const t0 = performance.now();
  let target = 0; // 실제로 받은 비율
  let shown = 0; // 화면에 그리는 비율 — target을 뒤따르기만 한다
  let built = 0; // 흩어지기 시작한 순간의 높이
  let end = 0;
  let raf = 0;

  const frame = (now: number) => {
    const el = (now - t0) / 1000;
    shown += (target - shown) * 0.12;
    const morph = end ? cl((now - end) / GATE_BURST_MS) : 0;
    const rot = el * 0.35 + 0.6, tilt = -0.32;

    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#030608';
    x.fillRect(0, 0, W, H);
    let g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.65);
    g.addColorStop(0, 'rgba(18,80,96,.42)');
    g.addColorStop(0.5, 'rgba(8,30,44,.25)');
    g.addColorStop(1, 'rgba(3,6,8,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';

    for (const s of stars) {
      const q = proj(s.x, s.y, s.z, rot * 0.3, tilt);
      if (q[2] <= 0) continue;
      x.fillStyle = `rgba(170,235,245,${0.12 + 0.4 * s.s * (0.6 + 0.4 * Math.sin(el * 2 + s.x))})`;
      x.fillRect(q[0], q[1], 1.3 * q[2], 1.3 * q[2]);
    }

    // 바닥 격자와 퍼지는 고리
    const gy = -6, ga = 1 - morph * 0.6;
    x.lineWidth = 1;
    for (let i = -10; i <= 10; i++) {
      x.strokeStyle = `rgba(${CY},${(0.12 - Math.abs(i) * 0.009) * ga})`;
      const a = proj(i * 20, gy, -200, rot, tilt), b = proj(i * 20, gy, 200, rot, tilt);
      x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      const c = proj(-200, gy, i * 20, rot, tilt), d = proj(200, gy, i * 20, rot, tilt);
      x.beginPath(); x.moveTo(c[0], c[1]); x.lineTo(d[0], d[1]); x.stroke();
    }
    const rr = (el * 60) % 220;
    x.strokeStyle = `rgba(${CY},${0.35 * (1 - rr / 220) * ga})`;
    x.lineWidth = 1.5;
    x.beginPath();
    for (let k = 0; k <= 48; k++) {
      const q = proj(Math.cos((k / 48) * 6.283) * rr, gy, Math.sin((k / 48) * 6.283) * rr, rot, tilt);
      if (k) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]);
    }
    x.stroke();

    // 떠다니는 조각 — 로고 엠블럼의 각진 파편을 닮게
    for (const d of deb) {
      const q = proj(d.x, d.y + Math.sin(el + d.a) * 6, d.z, rot * 0.6, tilt);
      if (q[2] <= 0) continue;
      const r = (d.r * q[2] * sc) / 3, an = d.a + el * d.v;
      x.strokeStyle = `rgba(${d.k === 3 ? TEAL : CY},${0.28 * q[2]})`;
      x.lineWidth = 1;
      x.beginPath();
      for (let k = 0; k < 4; k++) {
        const b = an + k * [1.2, 1.9, 1.4, 1.8][k];
        x.lineTo(q[0] + Math.cos(b) * r, q[1] + Math.sin(b) * r * 0.7);
      }
      x.closePath();
      x.stroke();
    }

    // 건물 — 받은 비율만큼의 높이까지
    const top = (end ? built : shown) * FL * FH, ba = 1 - cl(morph * 2.5);
    if (ba > 0) {
      for (let f = 0; f <= FL && f * FH <= top + 0.01; f++) {
        x.strokeStyle = `rgba(${CY},${(f ? 0.5 : 0.8) * ba})`;
        x.lineWidth = f ? 1 : 1.6;
        x.beginPath();
        FOOT.forEach((v, k) => {
          const q = proj(v[0], f * FH, v[1], rot, tilt);
          if (k) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]);
        });
        x.closePath();
        x.stroke();
      }
      x.strokeStyle = `rgba(${CY},${0.45 * ba})`;
      x.lineWidth = 1;
      for (const v of FOOT) {
        const a = proj(v[0], 0, v[1], rot, tilt), b = proj(v[0], top, v[1], rot, tilt);
        x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      }
      if (!end) {
        // 지금 쌓고 있는 높이의 스캔 면
        x.fillStyle = `rgba(${CY},.10)`;
        x.strokeStyle = 'rgba(190,248,255,.9)';
        x.lineWidth = 1.5;
        x.beginPath();
        [[-52, -38], [52, -38], [52, 38], [-52, 38]].forEach((v, k) => {
          const q = proj(v[0], top, v[1], rot, tilt);
          if (k) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]);
        });
        x.closePath();
        x.fill();
        x.stroke();
      }
    }
    for (const n of nodes) {
      if (n.y < top) n.on = Math.min(1, n.on + 0.06);
      if (!n.on || ba <= 0) continue;
      const a = n.on * ba, q = proj(n.x, n.y, n.z, rot, tilt), col = n.seed < 0.08 && shown > 0.7 ? '255,181,71' : '140,240,250';
      x.fillStyle = `rgba(${col},${a})`;
      x.beginPath(); x.arc(q[0], q[1], (2.2 * q[2] * sc) / 3.2, 0, 7); x.fill();
      const pr = ((el + n.seed * 3) % 1.6) / 1.6;
      x.strokeStyle = `rgba(${col},${a * (1 - pr) * 0.7})`;
      x.lineWidth = 1;
      x.beginPath(); x.arc(q[0], q[1], (3 + pr * 14) * q[2], 0, 7); x.stroke();
    }
    if (ba > 0)
      for (const [i, j] of links) {
        const A = nodes[i], B = nodes[j];
        if (!(A.on > 0.9 && B.on > 0.9)) continue;
        const a = proj(A.x, A.y, A.z, rot, tilt), b = proj(B.x, B.y, B.z, rot, tilt);
        x.strokeStyle = `rgba(${CY},${0.18 * ba})`;
        x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
        const k = (el * 0.8 + A.seed) % 1;
        x.fillStyle = `rgba(220,250,255,${0.9 * ba})`;
        x.fillRect(a[0] + (b[0] - a[0]) * k - 1, a[1] + (b[1] - a[1]) * k - 1, 2.2, 2.2);
      }

    // 진행 고리 — 호의 길이도 받은 비율이다
    const R = Math.min(W, H) * 0.33 * (1 + morph * 0.25), ha = 1 - cl(morph * 2.2);
    if (ha > 0) {
      x.lineWidth = 1;
      x.strokeStyle = `rgba(${CY},${0.18 * ha})`;
      x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke();
      x.strokeStyle = `rgba(${CY},${0.9 * ha})`;
      x.lineWidth = 2.5;
      x.beginPath(); x.arc(cx, cy, R, -1.5708, -1.5708 + (end ? built : shown) * 6.283); x.stroke();
      for (let k = 0; k < 72; k++) {
        const an = (k / 72) * 6.283 + el * 0.15, lk = k % 6 ? 4 : 10;
        x.strokeStyle = `rgba(${CY},${(k % 6 ? 0.25 : 0.6) * ha})`;
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(cx + Math.cos(an) * (R + 6), cy + Math.sin(an) * (R + 6));
        x.lineTo(cx + Math.cos(an) * (R + 6 + lk), cy + Math.sin(an) * (R + 6 + lk));
        x.stroke();
      }
      x.strokeStyle = `rgba(255,181,71,${0.55 * ha})`;
      x.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) {
        const s = -el * 0.6 + k * 2.094;
        x.beginPath(); x.arc(cx, cy, R * 0.88, s, s + 0.45); x.stroke();
      }
    }

    // 끝: 지은 데까지의 건물이 입자로 흩어진다
    if (morph > 0) {
      const fade = 1 - cl((morph - 0.35) / 0.65);
      for (const pt of parts) {
        const q = proj(pt.s[0], pt.s[1] * built, pt.s[2], rot, tilt), u = eo(cl(morph * 1.4 - pt.d / 1500));
        const dx = q[0] - cx, dy = q[1] - cy, dl = Math.hypot(dx, dy) || 1, sp = (260 + Math.abs(pt.sw) * 2) * u;
        const X = q[0] + (dx / dl) * sp - (dy / dl) * pt.sw * u * 0.4, Y = q[1] + (dy / dl) * sp + (dx / dl) * pt.sw * u * 0.4;
        x.strokeStyle = pt.sz > 1.8 ? `rgba(${TEAL},${0.9 * fade})` : `rgba(225,248,252,${0.8 * fade})`;
        x.lineWidth = pt.sz * 0.8;
        x.beginPath(); x.moveTo(X, Y); x.lineTo(X - (dx / dl) * 14 * u, Y - (dy / dl) * 14 * u); x.stroke();
      }
      if (morph < 1) {
        const f = Math.sin(morph * Math.PI) * 0.3, fg = x.createRadialGradient(cx, cy, 0, cx, cy, W * 0.5);
        fg.addColorStop(0, `rgba(${CY},${f})`);
        fg.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = fg;
        x.fillRect(0, 0, W, H);
      }
    }

    // 주사선과 비네트
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = 'rgba(0,0,0,.12)';
    for (let y = (el * 30) % 4; y < H; y += 4) x.fillRect(0, y, W, 1);
    g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,.65)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    raf = morph < 1 ? requestAnimationFrame(frame) : 0;
  };
  raf = requestAnimationFrame(frame);

  return {
    /** 받은 비율(0~1). 줄어들지 않는다. */
    progress(r: number) {
      target = Math.max(target, cl(r));
    },
    /** 흩어지기 시작. 이후 진행은 무시한다. */
    finish() {
      if (end) return;
      end = performance.now();
      built = Math.max(shown, 0.04);
    },
    stop() {
      cancelAnimationFrame(raf);
      removeEventListener('resize', layout);
    },
  };
}
