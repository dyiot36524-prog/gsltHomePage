import * as THREE from 'three';

/**
 * 장면 속 화면 — 캔버스에 직접 그려 텍스처로 쓴다. 같은 캔버스를 패널에도 그대로 붙여 크게 보여 준다.
 * 회의실 예약 현황판·명판, 릴렉스룸 재실 현황판은 제안서 Figma 화면(public/img/solutions/slides/…/ui)을 옮겨 그렸다.
 */

export type Screen = {
  canvas: HTMLCanvasElement;
  tex: THREE.CanvasTexture;
  state: string;
  /** 1초마다 다시 그리는 화면(시계·남은 시간) */
  live: boolean;
  /** 다시 그려야 함 — 장면이 0.2초에 한 번까지만 그린다(큰 캔버스를 매 프레임 올리지 않게). */
  dirty: boolean;
  set(s: string): void;
  mark(): void;
  draw(t: number): void;
};

export function makeScreen(w: number, h: number, paint: (c: CanvasRenderingContext2D, st: string, t: number) => void, init: string, live = false): Screen {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const s: Screen = {
    canvas, tex, state: init, live, dirty: false,
    set(v) {
      if (v === s.state) return;
      s.state = v;
      s.dirty = true;
    },
    mark() {
      s.dirty = true;
    },
    draw(t) {
      c.save();
      paint(c, s.state, t);
      c.restore();
      tex.needsUpdate = true;
      s.dirty = false;
    },
  };
  s.draw(0);
  return s;
}

// ---------- 그리기 도구 ----------
const FONT = 'Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';
const font = (c: CanvasRenderingContext2D, px: number, w = 700) => (c.font = `${w} ${px}px ${FONT}`);
function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string, lw = 1.5) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
}
function txt(c: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, color: string, w = 700, align: CanvasTextAlign = 'left') {
  font(c, px, w);
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'alphabetic';
  c.fillText(s, x, y);
  return c.measureText(s).width;
}
const dot = (c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
};
const mmss = (sec: number) => `${String(Math.floor(Math.abs(sec) / 60)).padStart(2, '0')}:${String(Math.floor(Math.abs(sec) % 60)).padStart(2, '0')}`;
/** QR처럼 보이는 무늬 — 세 귀퉁이 찾기 무늬 + 고정 난수 점. */
function qr(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const n = 25, u = s / n;
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  c.fillStyle = '#fff';
  c.fillRect(x, y, s, s);
  c.fillStyle = '#111';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (r() > 0.52) c.fillRect(x + i * u, y + j * u, u, u);
  for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
    c.fillStyle = '#fff';
    c.fillRect(x + fx * u - u, y + fy * u - u, u * 9, u * 9);
    c.fillStyle = '#111';
    c.fillRect(x + fx * u, y + fy * u, u * 7, u * 7);
    c.fillStyle = '#fff';
    c.fillRect(x + (fx + 1) * u, y + (fy + 1) * u, u * 5, u * 5);
    c.fillStyle = '#111';
    c.fillRect(x + (fx + 2) * u, y + (fy + 2) * u, u * 3, u * 3);
  }
}
/** 시옷(SIOT) 글자 표지 */
function siot(c: CanvasRenderingContext2D, x: number, y: number, h: number, ink = '#111') {
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(x, y + h * 0.5);
  c.lineTo(x + h * 0.5, y);
  c.lineTo(x + h * 0.95, y + h * 0.45);
  c.lineTo(x + h * 0.5, y + h);
  c.closePath();
  c.fill();
  c.fillStyle = '#f5a21c';
  c.fillRect(x + h * 0.62, y + h * 0.52, h * 0.38, h * 0.38);
  txt(c, 'IOT', x + h * 1.1, y + h * 0.92, h * 1.05, ink, 900);
}

// ---------- 회의실 예약 현황판 (Figma P04-02 screen-board) ----------
export type Room = { no: string; nm: string; floor: string };
const BOARD = {
  wait: { label: '입실 대기', c: '#2f6fed', sub: '홍길동 · 14:00 시작 · QR로 체크인', now: [13, 58] },
  busy: { label: '사용 중', c: '#ff9500', sub: '홍길동 · ~15:00 · 42분 남음', now: [14, 18] },
  free: { label: '비어 있음', c: '#12a150', sub: '다음 예약 16:00 · 강다솜', now: [15, 2] },
  check: { label: '점검 중', c: '#8a94a3', sub: '시설 점검 · 16:00까지', now: [14, 18] },
} as const;
export function paintBoard(room: Room) {
  return (c: CanvasRenderingContext2D, st: string) => {
    const S = BOARD[st as keyof typeof BOARD] ?? BOARD.free;
    const W = 960, H = 600, k = 1.5;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, W, H);
    // 머리
    txt(c, '현재 화면', W / 2 - 60, 18 * k, 7 * k, '#8b95a1', 500);
    txt(c, `${room.no} ${room.nm}`, W / 2 - 3 * k, 36 * k, 21 * k, '#191f28', 800, 'center');
    const [hh, mi] = S.now;
    txt(c, `오후 ${String(hh - 12).padStart(2, '0')}:${String(mi).padStart(2, '0')}`, 615 * k, 34 * k, 17 * k, '#191f28', 800, 'right');
    txt(c, '9월 9일 (수)', 615 * k, 15 * k, 7 * k, '#4e5968', 500, 'right');
    c.fillStyle = '#e5e8eb';
    c.fillRect(0, 47 * k, W, 1.5);
    c.fillRect(243 * k, 47 * k, 1.5, H);
    // 왼쪽: 지금 상태
    txt(c, '현재', 25 * k, 80 * k, 7 * k, '#8b95a1', 500);
    txt(c, S.label, 24 * k, 112 * k, 25 * k, S.c, 900);
    txt(c, S.sub, 25 * k, 134 * k, 9 * k, '#333d4b', 600);
    // QR 체크인
    rr(c, 25 * k, 288 * k, 193 * k, 90 * k, 10 * k, '#f2f4f6');
    rr(c, 37 * k, 298 * k, 66 * k, 70 * k, 6 * k, '#fff');
    qr(c, 42 * k, 304 * k, 56 * k);
    txt(c, '체크인', 114 * k, 314 * k, 9 * k, '#191f28', 800);
    txt(c, '휴대폰 카메라로 QR을 찍어 입실', 114 * k, 328 * k, 6 * k, '#6b7684', 500);
    txt(c, '앱에서는 아래 코드 입력도 가능', 114 * k, 338 * k, 6 * k, '#6b7684', 500);
    c.save();
    font(c, 15 * k, 800);
    c.fillStyle = '#191f28';
    '148080'.split('').forEach((d, i) => c.fillText(d, 114 * k + i * 14 * k, 359 * k));
    c.restore();
    // 오른쪽: 오늘의 시간표
    txt(c, '오늘의 시간표', 268 * k, 79 * k, 7 * k, '#8b95a1', 500);
    txt(c, '예약 3건 · 남은 2건', 615 * k, 79 * k, 7 * k, '#8b95a1', 500, 'right');
    const y0 = 93 * k, rowH = 29 * k, yOf = (h: number, m = 0) => y0 + (h - 9 + m / 60) * rowH;
    for (let h = 9; h <= 19; h++) {
      txt(c, `${String(h).padStart(2, '0')}:00`, 273 * k, yOf(h) + 4 * k, 9 * k, '#6b7684', 500);
      c.fillStyle = '#eef0f3';
      c.fillRect(305 * k, yOf(h), 310 * k, 1.5);
    }
    const block = (h0: number, h1: number, name: string, time: string, fill: string, ink: string, stroke?: string) => {
      rr(c, 305 * k, yOf(h0) + 2, 310 * k, (h1 - h0) * rowH - 4, 4 * k, fill, stroke);
      txt(c, name, 313 * k, yOf(h0) + 11 * k, 7.5 * k, ink, 800);
      txt(c, time, 313 * k + c.measureText(name).width + 6 * k, yOf(h0) + 11 * k, 6.5 * k, ink === '#fff' ? 'rgba(255,255,255,.85)' : '#8b95a1', 500);
    };
    block(9, 11, '박영수', '09:00~11:00', '#f4f5f7', '#6b7684');
    if (st === 'busy') block(14, 15, '홍길동', '14:00~15:00', '#ff9500', '#191f28');
    else if (st === 'free') block(14, 15, '홍길동', '14:00~14:58 · 종료', '#f4f5f7', '#8b95a1');
    else block(14, 15, '홍길동', '14:00~15:00', '#e8f0ff', '#2f6fed', '#bcd2ff');
    block(16, 17, '강다솜', '16:00~17:00', '#fff4e5', '#191f28', '#ffd8a8');
    // 지금 시각 선
    const ny = yOf(hh, mi);
    c.fillStyle = '#f04452';
    c.fillRect(305 * k, ny - 1, 310 * k, 2);
    dot(c, 303 * k, ny, 4 * k, '#f04452');
  };
}

// ---------- 회의실 명판 (Figma P04-02 Nameplate) ----------
export function paintPlate(room: Room) {
  return (c: CanvasRenderingContext2D) => {
    const W = 600, H = 375;
    c.fillStyle = '#191f28';
    c.fillRect(0, 0, W, H);
    txt(c, room.no, 52, 118, 60, '#fff', 800);
    txt(c, room.nm, 52, 186, 60, '#fff', 800);
    txt(c, `MEETING ROOM · ${room.floor}`, 54, 236, 19, '#a1a5ad', 500);
  };
}

// ---------- 릴렉스룸 재실 현황판 (Figma P04-19 board-screen) ----------
export type RelaxData = {
  men: number[]; women: number[];
  /** 0 이용 가능 · 1 사용 중 · 2 시간 초과, sec = 남은(사용 중)·넘긴(초과) 초 */
  chairs: { s: number; sec: number }[];
  relax: number; cap: number; temp: number; co2: number; hum: number; clock: string;
};
export function paintRelax(get: () => RelaxData) {
  return (c: CanvasRenderingContext2D) => {
    const d = get();
    c.fillStyle = '#f2f4f6';
    c.fillRect(0, 0, 1280, 720);
    // 머리
    siot(c, 38, 52, 26);
    c.fillStyle = '#d1d6db';
    c.fillRect(158, 40, 2, 54);
    txt(c, '11층 휴게 공간', 176, 66, 30, '#191f28', 800);
    dot(c, 182, 87, 4.5, '#22c55e');
    txt(c, '실시간 재실 현황', 192, 93, 15, '#4e5968', 600);
    txt(c, d.clock, 1242, 76, 56, '#191f28', 800, 'right');
    txt(c, '10월 28일 수요일', 1242, 104, 15, '#4e5968', 600, 'right');
    // 화장실
    const toilet = (y: number, title: string, arr: number[], w: number) => {
      rr(c, 38, y, 473, 240, 16, '#fff');
      dot(c, 76, y + 38, 18, '#f2f4f6');
      txt(c, '🚻', 76, y + 44, 16, '#6b7684', 500, 'center');
      txt(c, title, 104, y + 46, 22, '#191f28', 800);
      const free = arr.filter((v) => !v).length;
      const x2 = 490;
      const w3 = txt(c, `/ ${arr.length}`, x2, y + 54, 17, '#6b7684', 600, 'right');
      const w2 = txt(c, String(free), x2 - w3 - 6, y + 56, 40, free ? '#12853a' : '#d9382b', 900, 'right');
      txt(c, '빈 칸', x2 - w3 - w2 - 14, y + 52, 15, '#333d4b', 700, 'right');
      arr.forEach((v, i) => {
        const x = 59 + i * (w + (arr.length > 4 ? 8 : 9));
        if (v) rr(c, x, y + 75, w, 147, 10, '#f7a21b');
        else rr(c, x, y + 75, w, 147, 10, '#e6f8ec', '#3fbf6a');
        txt(c, String(i + 1), x + w / 2, y + 145, 24, v ? '#fff' : '#1a7f3c', 800, 'center');
        txt(c, v ? '사용 중' : '비어 있음', x + w / 2, y + 172, 15, v ? '#fff' : '#1a7f3c', 700, 'center');
      });
    };
    toilet(126, '남자 화장실', d.men, 101);
    toilet(386, '여자 화장실', d.women, 80);
    // 안마의자실
    rr(c, 531, 126, 363, 500, 16, '#fff');
    dot(c, 569, 164, 18, '#f2f4f6');
    txt(c, '💺', 569, 170, 15, '#6b7684', 500, 'center');
    txt(c, '안마의자실', 597, 172, 22, '#191f28', 800);
    const avail = d.chairs.filter((x) => x.s === 0).length;
    const a3 = txt(c, `/ ${d.chairs.length}`, 873, 180, 17, '#6b7684', 600, 'right');
    const a2 = txt(c, String(avail), 873 - a3 - 6, 182, 40, '#12853a', 900, 'right');
    txt(c, '이용 가능', 873 - a3 - a2 - 14, 178, 15, '#333d4b', 700, 'right');
    d.chairs.forEach((ch, i) => {
      const y = 198 + i * 91;
      const fill = ch.s === 0 ? '#e9f8ee' : ch.s === 2 ? '#fdf0e2' : '#f2f4f6';
      rr(c, 552, y, 321, 82, 10, fill);
      txt(c, `의자 ${i + 1}`, 568, y + 42, 20, '#191f28', 800);
      const lc = ch.s === 0 ? '#12a150' : '#f5900b';
      dot(c, 640, y + 36, 4, lc);
      txt(c, ch.s === 0 ? '이용 가능' : ch.s === 2 ? '시간 초과' : '사용 중', 650, y + 42, 15, ch.s === 0 ? '#12853a' : '#d97706', 700);
      if (ch.s === 0) txt(c, '바로 이용', 857, y + 46, 30, '#12853a', 800, 'right');
      else {
        const big = ch.s === 2 ? `+${mmss(ch.sec)}` : mmss(ch.sec);
        const bw = txt(c, big, 857, y + 46, 30, ch.s === 2 ? '#8a5a10' : '#191f28', 800, 'right');
        txt(c, ch.s === 2 ? '초과' : '남은 시간', 857 - bw - 8, y + 42, 13, '#4e5968', 600, 'right');
        rr(c, 568, y + 58, 289, 6, 3, '#e5e8eb');
        rr(c, 568, y + 58, 289 * (ch.s === 2 ? 1 : Math.max(0.03, 1 - ch.sec / 1800)), 6, 3, '#f7a21b');
      }
    });
    rr(c, 552, 566, 321, 40, 8, '#f2f4f6');
    txt(c, `◷  지금 ${avail}대 바로 이용할 수 있습니다`, 572, 592, 15, '#4e5968', 600);
    // 릴렉스룸
    rr(c, 914, 126, 328, 500, 16, '#fff');
    dot(c, 952, 164, 18, '#f2f4f6');
    txt(c, '🛋', 952, 170, 15, '#6b7684', 500, 'center');
    txt(c, '릴렉스룸', 980, 172, 22, '#191f28', 800);
    txt(c, '지금 혼잡도', 935, 214, 15, '#4e5968', 700);
    const ratio = d.relax / d.cap;
    const lv = ratio < 0.4 ? 0 : ratio < 0.75 ? 1 : 2;
    const lvC = ['#12853a', '#8a5a10', '#d9382b'][lv];
    txt(c, ['여유', '보통', '혼잡'][lv], 933, 282, 64, lvC, 900);
    const w7 = txt(c, String(d.relax), 935, 326, 26, '#191f28', 900);
    txt(c, ` / ${d.cap}명 이용 중`, 935 + w7, 326, 17, '#4e5968', 600);
    ['여유', '보통', '혼잡'].forEach((l, i) => {
      rr(c, 935 + i * 97, 346, 91, 10, 5, i <= lv ? ['#22c55e', '#f7a21b', '#ef4444'][lv] : '#e5e8eb');
      txt(c, l, 935 + i * 97, 380, 14, i === lv ? '#191f28' : '#6b7684', i === lv ? 800 : 500);
    });
    const stat = (y: number, k: string, v: string, unit: string, vc = '#191f28') => {
      rr(c, 935, y, 286, 62, 10, '#f2f4f6');
      txt(c, k, 955, y + 38, 15, '#4e5968', 600);
      const uw = txt(c, unit, 1205, y + 40, 13, '#4e5968', 600, 'right');
      txt(c, v, 1205 - uw - 6, y + 42, 26, vc, 800, 'right');
    };
    stat(400, '온도', d.temp.toFixed(1), '℃');
    const air = d.co2 < 800 ? ['좋음', '#12853a'] : d.co2 < 1000 ? ['보통', '#8a5a10'] : ['나쁨', '#d9382b'];
    stat(472, '공기 질', air[0], `CO₂ ${d.co2}`, air[1]);
    stat(544, '습도', String(d.hum), '%');
    // 바닥 띠
    rr(c, 38, 646, 1204, 46, 12, '#fff');
    rr(c, 58, 662, 14, 14, 3, '#e6f8ec', '#3fbf6a');
    txt(c, '비어 있음', 80, 675, 15, '#333d4b', 600);
    rr(c, 160, 662, 14, 14, 3, '#f7a21b');
    txt(c, '사용 중', 182, 675, 15, '#333d4b', 600);
    c.setLineDash([3, 3]);
    rr(c, 244, 662, 14, 14, 3, undefined, '#8b95a1');
    c.setLineDash([]);
    txt(c, '점검 중', 266, 675, 15, '#333d4b', 600);
    txt(c, '안마의자는 1회 30분까지 이용할 수 있습니다.', 706, 675, 15, '#333d4b', 600, 'center');
    dot(c, 1124, 670, 4, '#22c55e');
    txt(c, `${d.clock}:00 갱신`, 1222, 675, 15, '#333d4b', 600, 'right');
  };
}

// ---------- AI 코파일럿 관제 화면(개념) ----------
const COP_FLOORS = ['RF', '15F', '14F', '13F', '12F', '11F', '10F', '9F', '8F', '7F', '6F', '5F', '4F', '3F', '2F', '1F', 'B1'];
const COP_KW = [6, 22, 31, 18, 12, 9, 26, 24, 48, 21, 17, 19, 23, 15, 13, 20, 28];
export function paintCopilot() {
  return (c: CanvasRenderingContext2D, st: string, t: number) => {
    const W = 1800, H = 600;
    c.fillStyle = '#0b1220';
    c.fillRect(0, 0, W, H);
    siot(c, 28, 22, 22, '#e6edf5');
    txt(c, '통합 관제 · 시옷 인텔리전스', 130, 42, 22, '#e6edf5', 700);
    txt(c, '개념 화면 · 수치는 예시', W - 28, 42, 16, '#64748b', 600, 'right');
    // 층별 전력
    rr(c, 28, 70, 520, 506, 14, '#111b2e');
    txt(c, '층별 전력 (어제, kWh)', 48, 104, 18, '#94a3b8', 700);
    COP_FLOORS.forEach((f, i) => {
      const y = 124 + i * 26.5, hot = (st === 'query' && f === '8F') || (st === 'control' && f === '10F') || (st === 'suggest' && f === 'B1') || (st === 'auto' && f === '1F');
      if (hot) rr(c, 40, y - 4, 496, 24, 6, 'rgba(40,184,197,.18)');
      txt(c, f, 52, y + 13, 14, hot ? '#e6edf5' : '#94a3b8', 700);
      rr(c, 100, y + 3, 360, 10, 5, '#1e293b');
      rr(c, 100, y + 3, (360 * COP_KW[i]) / 50, 10, 5, hot ? '#28b8c5' : '#3b4a63');
      txt(c, String(COP_KW[i] * 10), 520, y + 13, 13, hot ? '#e6edf5' : '#64748b', 600, 'right');
    });
    // 대화
    rr(c, 572, 70, 640, 506, 14, '#111b2e');
    txt(c, '음성 대화', 592, 104, 18, '#94a3b8', 700);
    const Q: Record<string, [string, string]> = {
      brief: ['출근 브리핑 들려줘', '안전 이슈 0건입니다. 오늘 오후 8층 전력 피크가 예상돼 냉방 1℃ 상향을 제안드립니다.'],
      query: ['어제 전력을 제일 많이 쓴 층은?', '8층입니다. 480kWh로 평균보다 2.1배 많고, 19시 이후 대기전력이 38% 차지합니다.'],
      control: ['10층 회의실 기기 전부 꺼 줘', '10층 회의실 3곳의 조명·냉난방·콘센트 14개를 껐습니다.'],
      auto: ['평일 저녁 7시에 1층 조명 끄는 규칙 만들어 줘', '규칙 초안: 평일 19:00 → 1층 조명 OFF (재실 시 제외). 승인하시겠어요?'],
      suggest: ['제안 센터 보여 줘', 'B1 EV 충전기 2번 온도가 3일째 올라갑니다. 내일 10시 점검 예약을 제안드립니다.'],
    };
    const [q, a] = Q[st] ?? Q.brief;
    rr(c, 860, 130, 330, 64, 14, '#28b8c5');
    font(c, 18, 700);
    c.fillStyle = '#04232a';
    c.textAlign = 'left';
    wrap(c, q, 878, 160, 300, 24);
    rr(c, 592, 214, 560, 130, 14, '#1e293b');
    c.fillStyle = '#e6edf5';
    font(c, 19, 600);
    wrap(c, a, 612, 250, 520, 30);
    // 음성 파형
    for (let i = 0; i < 48; i++) {
      const hgt = 6 + Math.abs(Math.sin(t * 3 + i * 0.6)) * 30;
      rr(c, 600 + i * 12, 450 - hgt / 2, 6, hgt, 3, '#28b8c5');
    }
    txt(c, '🎙 듣는 중 · STT 자막 · TTS 응답', 600, 540, 16, '#64748b', 600);
    // 제안 센터
    rr(c, 1236, 70, 536, 506, 14, '#111b2e');
    txt(c, '제안 센터', 1256, 104, 18, '#94a3b8', 700);
    const cards: [string, string, string][] = [
      ['안전', 'B1 EV 충전기 2번 온도 상승 추세', '#ef4444'],
      ['고장 징후', 'RF 실외기 3번 소음·전류 증가', '#f59e0b'],
      ['에너지', '8F 대기전력 38% → 퇴근 후 차단 규칙', '#28b8c5'],
    ];
    cards.forEach(([tag, s, cc], i) => {
      const y = 126 + i * 140, hot = (st === 'suggest' && i === 0) || (st === 'auto' && i === 2);
      rr(c, 1256, y, 496, 122, 12, hot ? '#1e3347' : '#162033', hot ? cc : undefined, 2);
      rr(c, 1276, y + 18, 80, 28, 14, cc);
      txt(c, tag, 1316, y + 38, 15, '#fff', 700, 'center');
      txt(c, s, 1276, y + 78, 19, '#e6edf5', 700);
      txt(c, hot ? '승인 대기 · 근거 그래프 첨부' : '근거 그래프 · 이력 첨부', 1276, y + 104, 14, '#94a3b8', 600);
    });
  };
}
function wrap(c: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, lh: number) {
  let line = '';
  for (const ch of s) {
    if (c.measureText(line + ch).width > w) {
      c.fillText(line, x, y);
      line = ch;
      y += lh;
    } else line += ch;
  }
  c.fillText(line, x, y);
}

// ---------- 키즈카페 입장 현황판 ----------
export function paintKids(get: () => { inside: number; cap: number; wait: number; soon: number; alert: boolean }) {
  return (c: CanvasRenderingContext2D) => {
    const d = get();
    c.fillStyle = '#fffaf0';
    c.fillRect(0, 0, 960, 600);
    txt(c, '입장 현황', 48, 80, 34, '#191f28', 800);
    txt(c, '키즈카페 · 실시간', 48, 116, 18, '#8b95a1', 600);
    rr(c, 48, 150, 420, 250, 20, '#fff', '#f1e3c6', 2);
    txt(c, '지금 이용 중', 76, 200, 22, '#4e5968', 700);
    const w = txt(c, String(d.inside), 76, 330, 120, '#f59e0b', 900);
    txt(c, `/ ${d.cap}명`, 86 + w, 330, 36, '#8b95a1', 700);
    rr(c, 492, 150, 420, 116, 20, '#fff', '#f1e3c6', 2);
    txt(c, '입장 대기', 520, 220, 24, '#4e5968', 700);
    txt(c, `${d.wait}팀`, 884, 228, 46, '#191f28', 900, 'right');
    rr(c, 492, 284, 420, 116, 20, '#fff', '#f1e3c6', 2);
    txt(c, '종료 10분 전', 520, 354, 24, '#4e5968', 700);
    txt(c, `${d.soon}명`, 884, 362, 46, '#ef6f8e', 900, 'right');
    rr(c, 48, 428, 864, 120, 20, d.alert ? '#fde8e8' : '#eef8f1');
    txt(c, d.alert ? '⚠ 보호자 없이 퇴장 시도 — 퇴장 게이트 잠김' : '✓ 퇴장은 등록된 보호자 인증으로만 열립니다', 80, 500, 28, d.alert ? '#c2261c' : '#12853a', 800);
  };
}

// ---------- 병동 관제 화면 ----------
export function paintWard(get: () => { rooms: [string, number][] }) {
  return (c: CanvasRenderingContext2D) => {
    const d = get();
    c.fillStyle = '#0f1a24';
    c.fillRect(0, 0, 960, 600);
    txt(c, '병동 안전 관제', 40, 64, 30, '#e6edf5', 800);
    txt(c, '야간 모드 · 감지 → 인지 → 알림 → 조치', 40, 100, 17, '#94a3b8', 600);
    d.rooms.forEach(([nm, lv], i) => {
      const x = 40 + (i % 3) * 300, y = 140 + Math.floor(i / 3) * 210;
      const col = ['#1c3b2e', '#7a1d1d', '#7a4a10', '#6b5d10'][lv];
      rr(c, x, y, 280, 190, 16, col, lv ? ['', '#ef4444', '#f59e0b', '#eab308'][lv] : undefined, 3);
      txt(c, nm, x + 22, y + 52, 30, '#fff', 800);
      txt(c, ['정상', '긴급 · 낙상', '경고 · 이탈', '주의 · 호출'][lv], x + 22, y + 150, 24, lv ? '#fff' : '#86efac', 800);
    });
  };
}

// ---------- 전력 대시보드(8층 DID) ----------
export function paintPower(get: () => { kw: number; peak: number; zones: number[] }) {
  return (c: CanvasRenderingContext2D) => {
    const d = get(), W = 1230, H = 710;
    c.fillStyle = '#0f1722';
    c.fillRect(0, 0, W, H);
    siot(c, 40, 34, 26, '#e6edf5');
    txt(c, '8층 전력관제', 160, 62, 28, '#e6edf5', 800);
    txt(c, '실시간 · 15초 갱신', W - 40, 62, 18, '#94a3b8', 600, 'right');
    rr(c, 40, 100, 520, 270, 18, '#172233');
    txt(c, '지금 사용 전력', 70, 150, 22, '#94a3b8', 700);
    const kw = Math.round(d.kw * (0.7 + 0.3 * (d.zones[0] + d.zones[1] + d.zones[2]) / 3));
    const w = txt(c, String(kw), 68, 270, 110, d.peak > 0.5 ? '#ff6b5b' : '#e6edf5', 900);
    txt(c, 'kW', 80 + w, 270, 34, '#94a3b8', 700);
    // 피크 게이지
    const pk = Math.min(1, kw / 340);
    rr(c, 70, 310, 460, 18, 9, '#22324a');
    rr(c, 70, 310, 460 * pk, 18, 9, pk > 0.9 ? '#ff6b5b' : pk > 0.75 ? '#f5a524' : '#28b8c5');
    txt(c, `목표 피크 대비 ${Math.round(pk * 100)}%`, 70, 356, 18, pk > 0.9 ? '#ff9a8f' : '#94a3b8', 700);
    // 구역별
    rr(c, 590, 100, 600, 270, 18, '#172233');
    txt(c, '구역별 조명', 620, 150, 22, '#94a3b8', 700);
    ['창가', 'A구역', 'B구역'].forEach((nm, i) => {
      const y = 190 + i * 58, v = d.zones[i];
      txt(c, nm, 620, y + 20, 20, '#e6edf5', 700);
      rr(c, 720, y, 360, 26, 13, '#22324a');
      rr(c, 720, y, Math.max(8, 360 * v), 26, 13, v < 0.05 ? '#3b4a63' : '#f5a524');
      txt(c, v < 0.05 ? 'OFF' : `${Math.round(v * 100)}%`, 1160, y + 21, 20, v < 0.05 ? '#64748b' : '#e6edf5', 800, 'right');
    });
    // 오늘 그래프
    rr(c, 40, 400, 1150, 270, 18, '#172233');
    txt(c, '오늘 시간대별 (kWh)', 70, 448, 22, '#94a3b8', 700);
    const vals = [120, 110, 105, 100, 102, 118, 160, 240, 300, 318, 326, 330, 322, 335, 340, 328, 310, 280, 210, 170, 150, 140, 130, 125];
    vals.forEach((v, i) => {
      const h = (v / 360) * 170, x = 80 + i * 45;
      rr(c, x, 640 - h, 28, h, 5, i === 14 && d.peak > 0.5 ? '#ff6b5b' : i <= 14 ? '#28b8c5' : '#2b3a52');
    });
    c.fillStyle = 'rgba(255,107,91,.8)';
    c.fillRect(70, 640 - (340 / 360) * 170, 1100, 2);
  };
}
