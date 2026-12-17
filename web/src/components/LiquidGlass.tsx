'use client';

import { useEffect } from 'react';

/**
 * 리퀴드 글래스 — .liquid 유리의 가장자리에서 뒤에 비치는 실제 화면(글자·사진·영상)이 볼록 렌즈처럼 휘게 한다.
 *
 * 요소마다 크기·모서리에 맞춘 변위 지도(가장자리일수록 안쪽을 끌어와 비추는 둥근 사각 띠)를 그려 SVG 필터로 만들고,
 * 그 주소를 --lg에 넣는다. 유리 CSS는 backdrop-filter: var(--lg,) blur(…)로 앞에 붙여 쓴다.
 * backdrop-filter 안의 SVG 필터는 크로미움(크롬·엣지·웨일·삼성 인터넷)만 그린다 — 사파리·파이어폭스는
 * --lg가 비어 지금의 흐린 유리 그대로다.
 */
const NS = 'http://www.w3.org/2000/svg';

/** 변위 지도 PNG — 지도 1px = 화면 2px(띠가 부드러워 반 해상도로 충분). R·G = 0.5 + 안쪽 방향 × 세기. */
function map(w: number, h: number, r: number, band: number) {
  const k = 0.5, W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!, img = ctx.createImageData(W, H), d = img.data;
  const hx = w / 2 - r, hy = h / 2 - r;
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      // 둥근 사각형까지의 거리(안쪽 +)와 바깥 방향 법선
      const px = (i + 0.5) / k - w / 2, py = (j + 0.5) / k - h / 2;
      const qx = Math.abs(px) - hx, qy = Math.abs(py) - hy;
      let nx = 0, ny = 0, dist: number;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1;
        nx = (qx / l) * Math.sign(px);
        ny = (qy / l) * Math.sign(py);
        dist = r - l;
      } else if (qx > qy) {
        nx = Math.sign(px);
        dist = r - qx;
      } else {
        ny = Math.sign(py);
        dist = r - qy;
      }
      const t = Math.min(1, Math.max(0, dist / band)), m = (1 - t) * (1 - t);
      const o = (j * W + i) * 4;
      d[o] = 128 - nx * m * 127;
      d[o + 1] = 128 - ny * m * 127;
      d[o + 2] = 128;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return cv.toDataURL();
}

export default function LiquidGlass() {
  useEffect(() => {
    // 크로미움(크롬·엣지·웨일·삼성 인터넷)만 — 아이폰은 어느 앱이든 웹킷이라 뺀다. userAgentData는 https에서만 있어 쓰지 않는다.
    if (!/Chrome\//.test(navigator.userAgent) || /iP(hone|ad|od)/.test(navigator.userAgent)) return;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    document.body.append(svg);
    document.documentElement.classList.add('lg-on');
    const seen = new Map<HTMLElement, SVGFilterElement>();
    let n = 0;

    const paint = (el: HTMLElement) => {
      const f = seen.get(el);
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!f || !w || !h) return;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      // 띠 폭: 작은 단추는 거의 전체가 렌즈, 큰 판은 가장자리 40px까지만 휜다. 늘 안쪽을 끌어오므로 크게 밀어도 빈칸이 안 생긴다.
      const band = Math.min(40, Math.min(w, h) / 2), shift = Math.min(band * 0.75, 26);
      for (const a of ['x', 'y']) f.setAttribute(a, '0');
      f.setAttribute('width', `${w}`);
      f.setAttribute('height', `${h}`);
      const [im, dm] = f.children;
      im.setAttribute('href', map(w, h, r, band));
      im.setAttribute('width', `${w}`);
      im.setAttribute('height', `${h}`);
      dm.setAttribute('scale', `${shift * 2}`);
    };
    const ro = new ResizeObserver((es) => es.forEach((e) => paint(e.target as HTMLElement)));

    const scan = () => {
      raf = 0;
      document.querySelectorAll<HTMLElement>('.liquid').forEach((el) => {
        if (seen.has(el)) return;
        const f = document.createElementNS(NS, 'filter');
        f.id = `lg${n++}`;
        f.setAttribute('filterUnits', 'userSpaceOnUse');
        f.setAttribute('primitiveUnits', 'userSpaceOnUse');
        f.setAttribute('color-interpolation-filters', 'sRGB');
        const im = document.createElementNS(NS, 'feImage');
        im.setAttribute('preserveAspectRatio', 'none');
        im.setAttribute('result', 'm');
        const dm = document.createElementNS(NS, 'feDisplacementMap');
        dm.setAttribute('in', 'SourceGraphic');
        dm.setAttribute('in2', 'm');
        dm.setAttribute('xChannelSelector', 'R');
        dm.setAttribute('yChannelSelector', 'G');
        f.append(im, dm);
        svg.append(f);
        seen.set(el, f);
        el.style.setProperty('--lg', `url(#${f.id})`);
        ro.observe(el);
      });
      for (const [el, f] of seen) {
        if (el.isConnected) continue;
        ro.unobserve(el);
        f.remove();
        seen.delete(el);
      }
    };
    // 메뉴·상담판처럼 나중에 붙는 유리도 잡는다(한 프레임에 한 번만 훑는다).
    let raf = 0;
    const mo = new MutationObserver(() => (raf ||= requestAnimationFrame(scan)));
    mo.observe(document.body, { childList: true, subtree: true });
    scan();
    return () => {
      mo.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      for (const el of seen.keys()) el.style.removeProperty('--lg');
      svg.remove();
      document.documentElement.classList.remove('lg-on');
    };
  }, []);
  return null;
}
