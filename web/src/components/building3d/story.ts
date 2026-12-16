import * as THREE from 'three';
import type { Act, ActorDef, Floor, Step, Ui } from '@/lib/smart-building';
import type { Crowd, Person } from './people';
import type { Screen } from './screens';

/**
 * 층 하나의 시나리오 재생기. 단계마다 사람을 움직이고(acts), 문·조명·차단기 같은 움직이는 것(props)의 목표값을 바꾸고,
 * 화면(screens) 상태를 바꾼다. 단계 시간이 다 되고 걷던 사람이 다 도착하면 다음 단계로, 마지막 단계 뒤엔 다음 시나리오로 돈다.
 */

/** 움직이는 것 하나 — v가 goal로 초당 rate만큼 다가가며 apply(v)를 부른다. rate가 Infinity면 바로 바뀐다(숫자 데이터). */
export type Prop = { v: number; goal: number; init: number; rate: number; apply(v: number): void };

export type StoryView = { sc: number; step: number; dur: number; playing: boolean; ui?: Ui; key: number };

const rad = THREE.MathUtils.degToRad;
const DUR = 5;
const HOLD = 2.5;

export function createPlayer(F: Floor, crowd: Crowd, people: Map<string, Person>, props: Map<string, Prop>, screens: Map<string, Screen>) {
  const defs = new Map<string, ActorDef>(F.people.map((d) => [d.k, d]));
  let sc = 0, step = 0, el = 0, hold = -1, li = 0, playing = true, key = 0;
  /** 지금 단계에서 일하는 장비 k · 말풍선 */
  const dev = new Set<string>();
  let say: [string, string][] = [];
  /** 말풍선이 바뀔 때마다 1씩 — 장면이 DOM을 다시 만든다. */
  let sayRev = 0;
  let onChange: (() => void) | null = null;

  function reset() {
    for (const p of people.values()) {
      const d = defs.get(p.k)!;
      p.x = d.at[0];
      p.z = d.at[1];
      p.yaw = rad(d.face ?? 0);
      p.y = p.yGoal = d.y ?? 0;
      p.path = [];
      p.face = null;
      p.run = false;
      p.hideAfter = false;
      p.vis = !d.hide;
      p.anim = d.anim ?? 'none';
      crowd.setPose(p, d.pose ?? 'stand');
      Object.assign(p.p, p.goal);
    }
    for (const pr of props.values()) {
      pr.v = pr.goal = pr.init;
      pr.apply(pr.v);
    }
  }

  function act(a: Act, instant: boolean) {
    const p = people.get(a.k);
    if (!p) return;
    if (a.show) p.vis = true;
    if (a.at) {
      p.x = a.at[0];
      p.z = a.at[1];
      p.path = [];
    }
    if (a.go) {
      p.path = a.go.map(([x, z]) => [x, z] as [number, number]);
      p.run = !!a.run;
      p.hideAfter = !!a.hide;
      if (!a.pose) crowd.setPose(p, 'stand');
    } else if (a.hide) p.vis = false;
    if (a.face !== undefined) {
      p.face = rad(a.face);
      if (!a.go) p.path = [];
    }
    if (a.pose) crowd.setPose(p, a.pose);
    // 걸어서 옮겨 가면 바닥에 선다(침대·러닝머신에서 내려올 때) — y를 주면 그 높이로.
    if (a.y !== undefined) p.yGoal = a.y;
    else if (a.go || a.at) p.yGoal = 0;
    if (a.anim) p.anim = a.anim;
    else if (a.go || a.pose) p.anim = 'none';
    if (instant) {
      const end = p.path[p.path.length - 1];
      if (end) {
        p.x = end[0];
        p.z = end[1];
        if (p.hideAfter) p.vis = false;
      }
      p.path = [];
      if (p.face !== null) p.yaw = p.face;
      Object.assign(p.p, p.goal);
      p.y = p.yGoal;
    }
  }

  function setAll(set: Record<string, number> | undefined, scr: Record<string, string> | undefined, instant: boolean) {
    if (set)
      for (const [k, v] of Object.entries(set)) {
        const pr = props.get(k);
        if (!pr) continue;
        pr.goal = v;
        if (instant || pr.rate === Infinity) {
          pr.v = v;
          pr.apply(v);
        }
      }
    if (scr) for (const [k, v] of Object.entries(scr)) screens.get(k)?.set(v);
  }

  /** 단계 적용. instant면 걷기·문 열림을 건너뛰고 끝 상태로(앞 단계로 건너뛸 때). */
  function apply(s: Step, instant: boolean) {
    s.acts?.forEach((a) => act(a, instant));
    setAll(s.set, s.scr, instant);
    if (instant) s.later?.forEach((l) => {
      l.acts?.forEach((a) => act(a, true));
      setAll(l.set, l.scr, true);
    });
  }

  function begin() {
    const s = F.sc[sc].steps[step];
    el = 0;
    li = 0;
    hold = -1;
    key++;
    apply(s, false);
    dev.clear();
    s.dev?.forEach((k) => dev.add(k));
    say = s.say ?? [];
    sayRev++;
    onChange?.();
  }

  function start(n: number, k = 0) {
    sc = ((n % F.sc.length) + F.sc.length) % F.sc.length;
    reset();
    const S = F.sc[sc];
    if (S.init) {
      S.init.acts?.forEach((a) => act(a, true));
      setAll(S.init.set, S.init.scr, true);
    }
    for (let i = 0; i < k; i++) apply(S.steps[i], true);
    step = Math.min(k, S.steps.length - 1);
    begin();
  }

  function busy() {
    for (const p of people.values()) if (p.path.length) return true;
    return false;
  }

  function tick(dt: number) {
    for (const pr of props.values()) {
      if (pr.v === pr.goal) continue;
      const d = pr.goal - pr.v, m = pr.rate * dt;
      pr.v = Math.abs(d) <= m ? pr.goal : pr.v + Math.sign(d) * m;
      pr.apply(pr.v);
    }
    const S = F.sc[sc], s = S.steps[step];
    el += dt;
    // 단계 안에서 시간 맞춰 일어나는 일
    while (s.later && li < s.later.length && el >= s.later[li].at) {
      const l = s.later[li++];
      l.acts?.forEach((a) => act(a, false));
      setAll(l.set, l.scr, false);
      if (l.say) {
        say = l.say;
        sayRev++;
      }
    }
    if (!playing) return;
    const dur = s.dur ?? DUR;
    if (hold >= 0) {
      hold += dt;
      if (hold > HOLD) start(sc + 1);
      return;
    }
    if (el >= dur && (!busy() || el > dur + 8)) {
      if (step + 1 < S.steps.length) {
        step++;
        begin();
      } else hold = 0;
    }
  }

  return {
    start,
    tick,
    dev,
    get say() {
      return say;
    },
    get sayRev() {
      return sayRev;
    },
    view(): StoryView {
      const s = F.sc[sc].steps[step];
      return { sc, step, dur: s.dur ?? DUR, playing, ui: s.ui, key };
    },
    setPlaying(v: boolean) {
      playing = v;
      onChange?.();
    },
    listen(fn: (() => void) | null) {
      onChange = fn;
    },
  };
}
export type Player = ReturnType<typeof createPlayer>;
