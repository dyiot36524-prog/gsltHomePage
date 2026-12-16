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

  useEffect(() => {
    let gone = false;
    let timer = 0;
    import('./scene')
      .then(({ createBuildingScene }) => {
        if (gone || !canvas.current || !wrap.current || !labels.current || !tip.current) return;
        api.current = createBuildingScene({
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
          onReady: () => {
            setStatus('ready');
            // 로딩 직후 층 사이가 카드처럼 벌어진다.
            timer = window.setTimeout(() => setExploded(true), 450);
          },
        });
      })
      .catch(() => !gone && setStatus('error'));
    return () => {
      gone = true;
      clearTimeout(timer);
      api.current?.dispose();
      api.current = null;
    };
  }, []);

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
        <p className={s.cap} aria-live="polite">
          <b>
            {story.step + 1}/{S.steps.length}
          </b>
          {step.t}
        </p>
      ) : null}
      {step?.ui ? <UiCard ui={step.ui} key={story?.key} /> : null}

      <aside className={s.side}>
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
        <button type="button" className={s.main} onClick={() => setExploded((x) => !x)}>
          {exploded ? '건물 접기' : '건물 펼치기'}
        </button>
        <button
          type="button"
          onClick={() => {
            go(-1);
            api.current?.resetView();
          }}
        >
          전체 보기
        </button>
      </div>

      <div className={`${s.load} ${status === 'ready' ? s.gone : ''}`} role="status">
        {status === 'error' ? '이 브라우저에서는 3D를 표시할 수 없습니다.' : '스마트빌딩을 짓는 중…'}
      </div>
    </section>
  );
}

/** 단계마다 앱·관리자 화면에 뜨는 알림 카드 */
function UiCard({ ui }: { ui: Ui }) {
  return (
    <div className={s.ui} style={{ '--t': TONE[ui.tone ?? 'info'] } as React.CSSProperties}>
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
