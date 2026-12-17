'use client';

import { useEffect, useRef, useState } from 'react';
import { SOL, spec, type Device, type Ui } from '@/lib/smart-building';
import { FL } from '@/lib/smart-building-floors';
import type { BuildingScene } from './scene';
import type { StoryView } from './story';
import s from './building3d.module.css';

/**
 * 구축 예시 — 솔루션 18가지가 층마다 하나씩 들어간 3D 스마트빌딩. 층을 고르면 그 층 사람들이 솔루션을 쓰는 시나리오가 돈다.
 * three.js(약 700KB)는 이 컴포넌트가 화면에 붙은 뒤에야 따로 불러온다(서버 렌더·다른 페이지와 무관).
 * 패널 상태는 여기서 들고, 3D 장면에는 update()·play()·pause()로 내려보낸다. 재생 상태는 onStory로 올라온다.
 */
const SOLS = new Set(FL.flatMap((f) => f.s)).size;
// 알림 카드의 제목 글자·단추 바탕으로 쓰여 흰색과 4.5:1 이상인 값(green-700 · amber-700 · red-600 · blue-600).
const TONE = { ok: '#15803d', warn: '#b45309', alert: '#dc2626', info: '#2563eb' } as const;
const DOWN = FL.map((fl, i) => ({ fl, i })).reverse();

export default function SmartBuilding3D() {
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const api = useRef<BuildingScene | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [sel, setSel] = useState(-1);
  const [exploded, setExploded] = useState(false);
  const [hot, setHot] = useState<number | null>(null);
  const [story, setStory] = useState<StoryView | null>(null);
  // 로딩 진행 — k: 지은 층 수(-1 = three.js 내려받는 중), ready: 첫 화면까지 그렸다
  const load = useRef({ k: -1, ready: false });
  const wire = useRef<SVGSVGElement>(null);
  const pct = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let gone = false;
    import('./scene')
      .then(async ({ createBuildingScene }) => {
        if (gone || !canvas.current || !wrap.current || !labels.current || !tip.current) return;
        load.current.k = 0;
        const sc = await createBuildingScene({
          canvas: canvas.current,
          wrap: wrap.current,
          labels: labels.current,
          tip: tip.current,
          cls: { label: s.lb, hot: s.hot, say: s.say },
          onFloor: (i) => {
            setSel(i);
            setHot(null);
          },
          onDevice: (f, j) => {
            setSel(f);
            setHot(j);
          },
          onStory: setStory,
          onProgress: (n) => (load.current.k = n),
          onReady: () => (load.current.ready = true),
        });
        // 짓는 도중 페이지를 떠났으면 다 지은 뒤 바로 치운다.
        if (gone) sc.dispose();
        else api.current = sc;
      })
      .catch(() => !gone && setStatus('error'));
    return () => {
      gone = true;
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  // 로딩 화면 — 지은 층만큼 선을 그린다. 칸 0은 대지, 1..N은 층. 첫 화면이 나와야 마지막 층이 완성되며 100%.
  useEffect(() => {
    if (status !== 'loading') return;
    const L = load.current, N = FL.length, S = N + 1, t0 = performance.now();
    let raf = 0, done = 0, last = t0, p = 0, tc = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      // 내려받는 동안은 대지까지, 짓는 동안은 지은 층만큼. 다 지은 뒤 셰이더 준비가 꽤 걸려서
      // 마지막 두 칸(15F · RF)은 그동안 천천히 그리고, 첫 화면이 나와야 완공(100%)된다.
      const goal = L.ready
        ? S
        : L.k < 0
          ? 0.9 * (1 - Math.exp(-(now - t0) / 1200))
          : L.k < N
            ? 1 + (L.k * (N - 2)) / N
            : S - 2 + 1.9 * (1 - Math.exp(-(tc += dt) / 1.5));
      p += Math.max(0, goal - p) * (1 - Math.exp(-dt * 7));
      if (L.ready && S - p < 0.01) p = S;
      wire.current?.style.setProperty('--p', p.toFixed(3));
      if (pct.current) pct.current.textContent = `${Math.floor((p / S) * 100)}%`;
      if (p < S) raf = requestAnimationFrame(tick);
      else done = window.setTimeout(() => setStatus('ready'), 300); // 완공된 모습을 잠깐 보여 주고 닫는다
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
    };
  }, [status]);

  // 로딩 직후 층 사이가 카드처럼 벌어진다.
  useEffect(() => {
    if (status !== 'ready') return;
    const t = window.setTimeout(() => setExploded(true), 450);
    return () => clearTimeout(t);
  }, [status]);

  useEffect(() => {
    api.current?.update({ sel, exploded, hot });
  }, [sel, exploded, hot, status]);

  // 고른 층의 현황판·대시보드 캔버스를 패널에 그대로 붙인다(3D 속 화면과 같은 캔버스라 같이 바뀐다).
  useEffect(() => {
    const cv = api.current?.screen();
    slot.current?.replaceChildren(...(cv ? [cv] : []));
  }, [sel, status]);

  const go = (i: number) => {
    setSel(i);
    setHot(null);
  };
  const playAt = (n: number, k: number) => {
    api.current?.play(n, k);
    api.current?.pause(false);
  };

  const f = sel >= 0 ? FL[sel] : null;
  const S = f && story ? f.sc[story.sc] : null;
  const step = S && story ? S.steps[story.step] : null;

  return (
    <section ref={wrap} className={s.wrap} aria-label="스마트빌딩 3D 구축 예시">
      <canvas ref={canvas} className={s.gl} aria-label="층마다 솔루션 하나씩, 사람들이 이용하는 장면이 재생되는 스마트빌딩 3D 모델" />
      <div ref={labels} className={s.labels} aria-hidden="true" />
      <div ref={tip} className={s.tip} hidden />

      {S && step && story ? (
        <p className={`${s.cap} liquid`} aria-live="polite">
          <b>
            {story.step + 1}/{S.steps.length}
          </b>
          {step.t}
        </p>
      ) : null}
      {step?.ui ? <UiCard ui={step.ui} key={story?.key} /> : null}

      <aside className={`${s.side} liquid`}>
        {f ? (
          <div className={s.head}>
            <div className={s.nav}>
              <button type="button" className={s.back} onClick={() => go(-1)}>
                <Ico d="back" />
                전체 층
              </button>
              <button type="button" aria-label="위층" disabled={sel >= FL.length - 1} onClick={() => go(sel + 1)}>
                <Ico d="up" />
              </button>
              <button type="button" aria-label="아래층" disabled={sel <= 0} onClick={() => go(sel - 1)}>
                <Ico d="down" />
              </button>
            </div>
            <h1>
              <span>{f.lv}</span>
              {f.nm}
            </h1>
            <p className={s.sub}>
              {f.s.map((k) => (
                <span key={k} style={{ '--c': SOL[k].c } as React.CSSProperties}>
                  <i />
                  {SOL[k].n}
                  <small>제안서 {SOL[k].p}</small>
                </span>
              ))}
            </p>
            <p className={s.lead}>{f.lead}</p>
          </div>
        ) : (
          <div className={s.head}>
            <h1>솔루션 {SOLS}가지가 층마다 돌아가는 스마트빌딩</h1>
            <p className={s.lead}>
              층을 누르면 그 층 사람들이 솔루션을 쓰는 시나리오가 재생됩니다. 장비를 고르면 카탈로그 실제 크기 모형 앞으로 다가갑니다. 드래그로 돌리고 ⌘/Ctrl+스크롤(모바일은 핀치)로 확대합니다.
            </p>
          </div>
        )}

        <div className={s.scroll}>
          {f ? (
            <>
              {story && S ? (
                <>
                  {f.sc.length > 1 ? (
                    <div className={s.tabs} role="group" aria-label="시나리오">
                      {f.sc.map((x, n) => (
                        <button key={n} type="button" aria-pressed={n === story.sc} onClick={() => playAt(n, 0)}>
                          {x.n}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <h2>시나리오 · {S.n}</h2>
                  )}
                  <ol className={s.steps}>
                    {S.steps.map((x, k) => (
                      <li key={k}>
                        <button
                          type="button"
                          className={k === story.step ? s.cur : k < story.step ? s.done : undefined}
                          aria-current={k === story.step ? 'step' : undefined}
                          onClick={() => playAt(story.sc, k)}
                        >
                          <span className={s.no}>{k < story.step ? <Ico d="check" /> : k + 1}</span>
                          <span>
                            {x.t}
                            {k === story.step && x.d ? <small>{x.d}</small> : null}
                          </span>
                          {k === story.step ? (
                            <i
                              key={story.key}
                              className={s.bar}
                              style={{ animationDuration: `${story.dur}s`, animationPlayState: story.playing ? 'running' : 'paused' }}
                            />
                          ) : null}
                        </button>
                      </li>
                    ))}
                  </ol>
                  <div className={s.ctl}>
                    <button type="button" onClick={() => api.current?.pause(story.playing)}>
                      <Ico d={story.playing ? 'pause' : 'play'} fill />
                      {story.playing ? '일시정지' : '재생'}
                    </button>
                    <button type="button" onClick={() => playAt(story.sc, 0)}>
                      <Ico d="restart" />
                      처음부터
                    </button>
                  </div>
                </>
              ) : null}

              {/* key: 층 목록으로 돌아갈 때 React가 이 div를 목록 div로 재사용하면 붙여 둔 캔버스가 목록에 남는다 */}
              <div key="scr" ref={slot} className={s.scr} />

              <details className={s.devs} open={hot !== null ? true : undefined}>
                <summary>
                  설치 장비<span>{f.d.length}대</span>
                  <Ico d="next" />
                </summary>
                <ul>
                  {f.d.map((d, j) => (
                    <li key={j}>
                      <button type="button" className={hot === j ? s.hot : undefined} onClick={() => setHot(hot === j ? null : j)}>
                        {d.n}
                        <small>{specLine(d)}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
              <p className={s.note}>모든 장비를 시옷 게이트웨이로 묶어 관제합니다.</p>
            </>
          ) : (
            <>
              <h2>층 · 솔루션</h2>
              <div className={s.floors}>
                {DOWN.map(({ fl, i }) => (
                  <button key={fl.lv} type="button" onClick={() => go(i)}>
                    <span className={s.lv}>{fl.lv}</span>
                    <span className={s.nm}>
                      {fl.nm}
                      {/* 층 이름과 솔루션 이름이 같으면 둘째 줄은 생략 */}
                      {fl.s.map((k) => SOL[k].n).join(' · ') !== fl.nm ? <small>{fl.s.map((k) => SOL[k].n).join(' · ')}</small> : null}
                    </span>
                    <Ico d="next" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <p className={s.foot}>장비 크기는 IoT 카탈로그 VOL.01 기준(카탈로그 외 장비는 추정) · 배치와 시나리오는 예시입니다</p>
      </aside>

      <div className={s.tools}>
        <button type="button" className={`${s.main} liquid`} onClick={() => setExploded((x) => !x)}>
          {exploded ? '건물 접기' : '건물 펼치기'}
        </button>
        <button
          type="button"
          className="liquid"
          onClick={() => {
            go(-1);
            api.current?.resetView();
          }}
        >
          전체 보기
        </button>
      </div>

      <div className={`${s.load} ${status === 'ready' ? s.gone : ''}`} role="status">
        {status === 'error' ? (
          <p>이 브라우저에서는 3D를 표시할 수 없습니다.</p>
        ) : (
          <>
            <Wire ref={wire} />
            <p>
              스마트빌딩을 짓는 중 <span ref={pct} aria-hidden="true">0%</span>
            </p>
          </>
        )}
      </div>
    </section>
  );
}

/**
 * 로딩 화면의 건물 선 — 실제 건물(B1~RF · 왼쪽 코어 · 1층 캐노피 · 옥상)을 앞 왼쪽에서 본 등각 도면으로 그린다.
 * 보이는 면만 그리고 면은 흰색으로 칠해 뒤에 있는 선을 가린다(그리는 순서 = 앞뒤).
 * 층마다 기둥이 먼저 솟고(v) 슬래브·창 선이 뒤따른다(h). 진행률 --p는 로딩 효과가 프레임마다 넣는다.
 */
type V = [number, number, number];
type Item = [cls: 'f' | 'v' | 'h' | 'av' | 'ah', d: string]; // f = 흰 면, a* = 굵은 주선(모서리 · 슬래브 윗선)
const iso = ([x, y, z]: V) => `${+((x + z) * 0.866).toFixed(2)} ${+((z - x) * 0.5 - y).toFixed(2)}`;
const line = (...pts: V[]) => `M${pts.map(iso).join('L')}`;
const LH = 2.6; // 그림 속 층고
// 보이는 외곽: 앞면 → 왼쪽 면(코어 앞) → 코어 앞면 → 코어 옆면. 코어 뒤 왼쪽 면은 코어에 가려 안 그린다.
const OUT: [number, number][] = [[8, 5], [-8, 5], [-8, 1], [-10.6, 1], [-10.6, -3]];
const at = (y: number): V[] => OUT.map(([x, z]) => [x, y, z]);
const posts = (cls: Item[0], xz: [number, number][], y0: number, y1: number): Item[] => xz.map(([x, z]) => [cls, line([x, y0, z], [x, y1, z])]);
/** 상자 — 윤곽을 칠하고, 보이는 모서리 셋 · 바닥 두 변 · 윗면 */
const box = (x0: number, x1: number, z0: number, z1: number, y0: number, h: number): Item[] => {
  const y1 = y0 + h;
  return [
    ['f', `${line([x1, y0, z1], [x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1])}Z`],
    ...posts('v', [[x1, z1], [x0, z1], [x0, z0]], y0, y1),
    ['h', line([x1, y0, z1], [x0, y0, z1], [x0, y0, z0])],
    ['h', line([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [x0, y1, z0])],
  ];
};

function level(j: number): Item[] {
  const y0 = (j - 1) * LH, y1 = y0 + LH;
  if (j === FL.length - 1) {
    // 옥상 — 지붕면 · 코어 기계실 · 쉼터 · 실외기 · 유리 난간
    const r = y0 + 1.1;
    return [
      ['f', `${line([8, y0, 5], [8, y0, -5], [-8, y0, -5], [-8, y0, 5])}Z`],
      ['h', line([8, y0, 5], [8, y0, -5], [-8, y0, -5])],
      ...box(-10.6, -8, -3, 1, y0, LH),
      ...box(1, 6, -3.5, 1.5, y0, 2.3),
      ...box(-6, -3.5, -4, -2, y0, 1.2),
      ...box(-6, -3.5, -1, 1, y0, 1.2),
      ...posts('av', [[8, 5], [-8, 5], [-8, -5], [8, -5]], y0, r),
      ['ah', line([8, r, 5], [-8, r, 5], [-8, r, -5], [8, r, -5], [8, r, 5])],
      ['h', line([8, y0 + 0.55, 5], [-8, y0 + 0.55, 5], [-8, y0 + 0.55, -5])],
    ];
  }
  const sill = y0 + (j === 1 ? 2.3 : 0.9), top = y1 - 0.32;
  const it: Item[] = [
    // B1은 땅속이라 칠하지 않는다(앞 광장 선이 보여야 한다).
    ...(j ? [['f', `${line(...at(y0), ...at(y1).reverse())}Z`] as Item] : [['ah', line(...at(y0))] as Item]),
    ...posts('av', OUT, y0, y1),
    // 커튼월 멀리언 — 앞면 1.6m 간격, 왼쪽 면 둘, 코어 패널 줄눈 둘
    ...posts('v', [1, 2, 3, 4, 5, 6, 7, 8, 9].map((k): [number, number] => [-8 + 1.6 * k, 5]), y0, top),
    ...posts('v', [[-8, 3.67], [-8, 2.33], [-9.3, 1], [-10.6, -1]], y0, top),
    ['h', line([8, sill, 5], [-8, sill, 5], [-8, sill, 1])], // 창턱
    ['h', line(...at(top))], // 슬래브 아랫선
    ['ah', line(...at(y1))],
  ];
  if (j === 1) {
    // 1층 — 공동현관 문틀 · 캐노피
    it.push(
      ...posts('v', [[-2.3, 5], [0.3, 5], [-1, 5]], y0, y0 + 2.3),
      ['f', `${line([1.4, y0 + 2.9, 5], [1.4, y0 + 2.9, 7.2], [-3.4, y0 + 2.9, 7.2], [-3.4, y0 + 2.7, 7.2], [-3.4, y0 + 2.7, 5])}Z`],
      ...posts('v', [[-3.4, 7.2], [1.4, 7.2]], y0, y0 + 2.7),
      ['h', line([1.4, y0 + 2.7, 5], [1.4, y0 + 2.7, 7.2], [-3.4, y0 + 2.7, 7.2], [-3.4, y0 + 2.7, 5])],
      ['h', line([1.4, y0 + 2.9, 7.2], [-3.4, y0 + 2.9, 7.2], [-3.4, y0 + 2.7, 7.2])],
    );
  }
  return it;
}

/** 대지 — 광장 · 보도 · 도로(중앙선 · 횡단보도) · 현관 길 */
const SITE: Item[] = [
  ['ah', line([-14, 0, -9], [12, 0, -9], [12, 0, 10.4], [-14, 0, 10.4], [-14, 0, -9])],
  ['h', line([-16, 0, 11.4], [16, 0, 11.4])],
  ['h', line([-16, 0, 17], [16, 0, 17])],
  ['h', `${line([-2.3, 0, 5], [-2.3, 0, 10.4])}${line([0.3, 0, 5], [0.3, 0, 10.4])}`],
  ...[-16, -13, -10, -7, 3, 6, 9, 12].map((x): Item => ['h', line([x, 0, 14.2], [x + 1.6, 0, 14.2])]),
  ...[11.8, 12.6, 13.4, 14.2, 15, 15.8].map((z): Item => ['h', `${line([-2.2, 0, z], [0.4, 0, z], [0.4, 0, z + 0.4], [-2.2, 0, z + 0.4])}Z`]),
];
/** 가로수 — 건물 앞·왼쪽에만 둬서 마지막에 그려도 건물 뒤로 숨을 일이 없다. 머리는 화면에서 둥근 원. */
const TREES: Item[] = [[-12, 9.4], [-7, 9.4], [5, 9.4], [10, 9.4], [-14, 3], [-14, -4], [-11, 18.6], [-5, 18.6], [4, 18.6], [10, 18.6]].flatMap(([x, z]): Item[] => {
  const [cx, cy] = iso([x, 3, z]).split(' ').map(Number), r = 1.1;
  const c = `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  return [['v', line([x, 0, z], [x, 2, z])], ['f', c], ['h', c]];
});

// 칸 0 = 대지(가로수는 맨 위에 겹치게 따로), 칸 1..N = B1..RF
const WIRE: { i: number; it: Item[] }[] = [{ i: 0, it: SITE }, ...FL.map((_, j) => ({ i: j + 1, it: level(j) })), { i: 0, it: TREES }];

function Wire({ ref }: { ref: React.Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} className={s.wire} viewBox="-22 -48 53 66" aria-hidden="true" style={{ '--p': 0 } as React.CSSProperties}>
      {WIRE.map((G, n) => (
        <g key={n} style={{ '--i': G.i } as React.CSSProperties}>
          {G.it.map(([c, d], k) => (
            <path key={k} d={d} pathLength={c === 'f' ? undefined : 1} className={s[c]} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** 단계마다 앱·관리자 화면에 뜨는 알림 카드 */
function UiCard({ ui }: { ui: Ui }) {
  return (
    <div className={`${s.ui} liquid`} style={{ '--t': TONE[ui.tone ?? 'info'] } as React.CSSProperties}>
      <small>{ui.app}</small>
      <b>{ui.title}</b>
      {ui.lines?.map((l, i) => <span key={i}>{l}</span>)}
      {ui.btn ? <em>{ui.btn}</em> : null}
    </div>
  );
}

/** SF Symbols처럼 둥근 선 아이콘(16px 격자). fill은 재생·일시정지처럼 속이 찬 기호. */
const PATH = {
  back: 'M10 3 5 8l5 5',
  next: 'M6 3l5 5-5 5',
  up: 'M3 10l5-5 5 5',
  down: 'M3 6l5 5 5-5',
  check: 'M3.5 8.5l3 3 6-7',
  play: 'M5 3.5v9l7-4.5z',
  pause: 'M4.5 3.5h2v9h-2zM9.5 3.5h2v9h-2z',
  restart: 'M3.5 8a4.5 4.5 0 1 0 1.3-3.2M3.3 2.6v2.6h2.6',
} as const;
function Ico({ d, fill }: { d: keyof typeof PATH; fill?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATH[d]} />
    </svg>
  );
}

/** 목록 둘째 줄: 솔루션 · 모델 · 크기(mm). */
function specLine(d: Device) {
  const sp = spec(d.id);
  return `${SOL[d.s].n} · ${sp.model || sp.name} · ${sp.size.map((v) => +v.toFixed(1)).join('×')}mm`;
}
