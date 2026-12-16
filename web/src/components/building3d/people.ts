import * as THREE from 'three';
import type { ActorDef, Anim, Pose } from '@/lib/smart-building';

/**
 * 사람 — 머리·머리카락·몸통·팔·허벅지·정강이 6가지 도형을 건물 전체에서 InstancedMesh 하나씩으로 그린다
 * (사람이 몇 명이든 그리기 호출 7번). 관절 각도로 자세를 잡고, 자세가 바뀌면 각도를 보간해 자연스럽게 옮긴다.
 */

type PoseVec = { hip: number; tilt: number; lean: number; thL: number; thR: number; shL: number; shR: number; arL: number; arR: number; spread: number };
const KEYS = ['hip', 'tilt', 'lean', 'thL', 'thR', 'shL', 'shR', 'arL', 'arR', 'spread'] as const;
const P = (o: Partial<PoseVec>): PoseVec => ({ hip: 0.92, tilt: 0, lean: 0, thL: 0, thR: 0, shL: 0, shR: 0, arL: 0.05, arR: 0.05, spread: 0.07, ...o });
const SIT = { hip: 0.5, thL: -1.5, thR: -1.5, shL: 1.5, shR: 1.5 };
const POSES: Record<Pose, PoseVec> = {
  stand: P({}),
  sit: P({ ...SIT, lean: -0.06, arL: -0.45, arR: -0.45 }),
  type: P({ ...SIT, lean: 0.1, arL: -1.05, arR: -1.05 }),
  recline: P({ hip: 0.5, tilt: -0.8, thL: -0.9, thR: -0.9, shL: 0.5, shR: 0.5, arL: -0.1, arR: -0.1 }),
  // 누운 자세 — 몸 전체를 엉덩이 축으로 눕힌다. y(바닥면 높이)에 침대 윗면을 준다.
  lie: P({ hip: 0.12, tilt: -Math.PI / 2, arL: 0.08, arR: 0.08 }),
  fallen: P({ hip: 0.13, tilt: Math.PI / 2 - 0.08, thL: 0.15, shL: 0.7, arL: -2.7, arR: -0.5 }),
  reach: P({ arR: -1.3, arL: 0.1 }),
  phone: P({ arL: -1.0, arR: -1.1, spread: 0 }),
  raise: P({ arR: -2.9 }),
  kneel: P({ hip: 0.5, thL: -1.45, shL: 1.45, thR: 0, shR: 1.5, lean: 0.3, arR: -0.9, arL: -0.6 }),
};

const LOOKS: Record<string, [shirt: number, pants: number, hair: number]> = {
  suit: [0x2b3a55, 0x22262e, 0x1d1a18],
  suit2: [0x3a3f47, 0x2a2d33, 0x2a211b],
  shirt: [0xe9edf2, 0x323a46, 0x1d1a18],
  casual: [0x2f8f9d, 0x3b4b63, 0x3a2a20],
  casual2: [0xd9a13b, 0x2e3440, 0x1d1a18],
  casual3: [0xb24a4a, 0x4a5a70, 0x2a211b],
  casual4: [0x6f7f5a, 0x2e2f33, 0x1d1a18],
  pink: [0xe7a2b4, 0xe9e4da, 0x2a211b],
  guard: [0x1f3352, 0x1a2333, 0x1d1a18],
  nurse: [0x8fd0cf, 0x8fd0cf, 0x2a211b],
  patient: [0xbfd5ea, 0xbfd5ea, 0x8d8780],
  delivery: [0x9a6a3a, 0x3a3226, 0x1d1a18],
  staff: [0x28b8c5, 0x2a2d33, 0x1d1a18],
  house: [0x8a8f98, 0x3a3f47, 0x2a211b],
  sport: [0xf2f2f0, 0x23466e, 0x1d1a18],
  sport2: [0xe8562f, 0x22262e, 0x2a211b],
  kid: [0xf5c33b, 0x4f8ff0, 0x3a2a20],
  kid2: [0xef6f8e, 0xf2f2f0, 0x1d1a18],
  kid3: [0x58b86a, 0x23466e, 0x2a211b],
  senior: [0x9b8d7a, 0x4a4a4a, 0xbdb7ae],
};
const SKIN = [0xe8c4a2, 0xd9ab84, 0xc99872];

export type Person = {
  k: string;
  floor: THREE.Object3D;
  x: number; z: number; yaw: number; y: number; yGoal: number;
  p: PoseVec; goal: PoseVec; pose: Pose; anim: Anim;
  path: [number, number][]; face: number | null; run: boolean; hideAfter: boolean;
  vis: boolean; kid: number; ph: number; walk: number; t0: number;
};

const PART_GEO = () => {
  const cap = (r: number, len: number, seg = 8) => new THREE.CapsuleGeometry(r, len, 4, seg).translate(0, -(r + len / 2), 0);
  return {
    head: new THREE.SphereGeometry(0.105, 16, 12),
    hair: new THREE.SphereGeometry(0.114, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    torso: new THREE.CapsuleGeometry(0.15, 0.24, 4, 12),
    arm: cap(0.042, 0.52),
    thigh: cap(0.068, 0.31),
    shin: cap(0.055, 0.35),
  };
};
type Part = keyof ReturnType<typeof PART_GEO>;
const PARTS: Part[] = ['head', 'hair', 'torso', 'arm', 'thigh', 'shin'];
/** 팔·다리는 사람마다 두 개씩 */
const PER: Record<Part, number> = { head: 1, hair: 1, torso: 1, arm: 2, thigh: 2, shin: 2 };

export function createCrowd(list: { floor: THREE.Object3D; def: ActorDef }[]) {
  const geos = PART_GEO();
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.78 });
  const n = list.length;
  const meshes = {} as Record<Part, THREE.InstancedMesh>;
  for (const k of PARTS) {
    const m = new THREE.InstancedMesh(geos[k], mat, Math.max(1, n * PER[k]));
    m.frustumCulled = false; // 사람이 층과 함께 움직여 경계 구가 계속 바뀐다
    m.castShadow = false;
    m.receiveShadow = true;
    meshes[k] = m;
  }
  // 발밑 그림자(그림자 지도는 사람을 그리지 않는다 — 매 프레임 그림자를 다시 굽지 않으려고)
  const blob = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.3, 20).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }),
    Math.max(1, n),
  );
  blob.frustumCulled = false;

  const col = new THREE.Color();
  const people: Person[] = list.map(({ floor, def }, i) => {
    const look = LOOKS[def.look ?? ''] ?? Object.values(LOOKS)[i % 8];
    const skin = SKIN[i % SKIN.length];
    const set = (part: Part, c: number, j = 0) => meshes[part].setColorAt(i * PER[part] + j, col.setHex(c));
    set('head', skin);
    set('hair', look[2]);
    set('torso', look[0]);
    for (const j of [0, 1]) {
      set('arm', look[0], j);
      set('thigh', look[1], j);
      set('shin', look[1], j);
    }
    const pose = def.pose ?? 'stand';
    const yaw = THREE.MathUtils.degToRad(def.face ?? 0);
    return {
      k: def.k, floor,
      x: def.at[0], z: def.at[1], yaw, y: def.y ?? 0, yGoal: def.y ?? 0,
      p: { ...POSES[pose] }, goal: { ...POSES[pose] }, pose, anim: def.anim ?? 'none',
      path: [], face: null, run: false, hideAfter: false,
      vis: !def.hide, kid: def.kid ? 0.62 : 1, ph: i * 1.7, walk: 0, t0: i * 0.37,
    };
  });
  for (const k of PARTS) if (meshes[k].instanceColor) meshes[k].instanceColor!.needsUpdate = true;

  // 매 프레임 쓰는 임시 행렬
  const m0 = new THREE.Matrix4(), pel = new THREE.Matrix4(), up = new THREE.Matrix4(), tmp = new THREE.Matrix4(), out = new THREE.Matrix4();
  const thigh = new THREE.Matrix4(), hipM = new THREE.Matrix4();
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const rx = (a: number) => tmp.makeRotationX(a);
  const tr = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
  const T_TORSO = tr(0, 0.27, 0).multiply(new THREE.Matrix4().makeScale(1.18, 1, 0.72));
  const T_HEAD = tr(0, 0.66, 0), T_HAIR = tr(0, 0.678, -0.012);
  const T_SH = [tr(-0.215, 0.47, 0), tr(0.215, 0.47, 0)];
  const T_HIP = [tr(-0.095, 0, 0), tr(0.095, 0, 0)];
  const T_KNEE = tr(0, -0.44, 0);
  const rz = new THREE.Matrix4();

  /** 자세 바꾸기 — 걷는 중이면 도착한 뒤에 바뀐다. */
  function setPose(p: Person, pose: Pose) {
    p.pose = pose;
    Object.assign(p.goal, POSES[pose]);
  }

  function update(dt: number, t: number, shown: (floor: THREE.Object3D) => boolean) {
    const kk = Math.min(1, dt * 6);
    people.forEach((p) => {
      // 이동
      let moving = false;
      if (p.path.length) {
        const [tx, tz] = p.path[0];
        const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
        const sp = (p.run ? 2.6 : 1.25) * (p.kid < 1 ? 1.15 : 1) * dt;
        if (d <= sp) {
          p.x = tx;
          p.z = tz;
          p.path.shift();
          if (!p.path.length && p.hideAfter) p.vis = false;
        } else {
          p.x += (dx / d) * sp;
          p.z += (dz / d) * sp;
          moving = true;
          const want = Math.atan2(dx, dz);
          p.yaw += Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)) * Math.min(1, dt * 10);
          p.ph += sp * (p.run ? 4.2 : 5.2) / p.kid;
        }
      } else if (p.face !== null) {
        p.yaw += Math.atan2(Math.sin(p.face - p.yaw), Math.cos(p.face - p.yaw)) * Math.min(1, dt * 6);
      }
      p.walk += ((moving ? 1 : 0) - p.walk) * Math.min(1, dt * 8);
      // 걷는 동안은 선 자세로, 멈추면 목표 자세로
      const g = moving ? POSES.stand : p.goal;
      for (const k of KEYS) p.p[k] += (g[k] - p.p[k]) * kk;
      p.y += ((moving ? 0 : p.yGoal) - p.y) * kk;
    });

    people.forEach((p, i) => {
      const vis = p.vis && shown(p.floor);
      if (!vis) {
        for (const k of PARTS) for (let j = 0; j < PER[k]; j++) meshes[k].setMatrixAt(i * PER[k] + j, zero);
        blob.setMatrixAt(i, zero);
        return;
      }
      const q = { ...p.p };
      // 걷기·제자리 동작
      const w = p.walk, s = Math.sin(p.ph), tt = t + p.t0;
      if (w > 0.01) {
        q.thL += 0.5 * s * w;
        q.thR -= 0.5 * s * w;
        q.shL += 0.65 * Math.max(0, s) * w;
        q.shR += 0.65 * Math.max(0, -s) * w;
        q.arL -= 0.42 * s * w;
        q.arR += 0.42 * s * w;
      } else if (p.anim === 'jog') {
        const js = Math.sin(tt * 9);
        q.thL = 0.6 * js; q.thR = -0.6 * js; q.shL = 0.9 * Math.max(0, js); q.shR = 0.9 * Math.max(0, -js);
        q.arL = -0.9 - 0.5 * js; q.arR = -0.9 + 0.5 * js;
      } else if (p.anim === 'gx') {
        const a = 0.5 + 0.5 * Math.sin(tt * 4.2);
        q.spread = 0.1 + 2.5 * a;
        q.hip -= 0.06 * a;
      } else if (p.anim === 'swing') {
        q.arR = -1.6 - 1.1 * Math.sin(tt * 5);
        q.arL = -0.3;
      } else if (p.anim === 'bounce') {
        q.arL = q.arR = -2.6;
        q.hip += 0.22 * Math.abs(Math.sin(tt * 5.5));
      } else if (p.anim === 'talk') {
        q.arR = -0.55 - 0.3 * Math.sin(tt * 3.1);
      }
      const fy = p.floor.position.y;
      m0.makeRotationY(p.yaw).setPosition(p.x, fy + p.y, p.z);
      if (p.kid !== 1) m0.multiply(tmp.makeScale(p.kid, p.kid, p.kid));
      pel.copy(m0).multiply(hipM.makeTranslation(0, q.hip, 0)).multiply(rx(q.tilt));
      up.copy(pel).multiply(rx(q.lean));
      meshes.torso.setMatrixAt(i, out.copy(up).multiply(T_TORSO));
      meshes.head.setMatrixAt(i, out.copy(up).multiply(T_HEAD));
      meshes.hair.setMatrixAt(i, out.copy(up).multiply(T_HAIR));
      for (const j of [0, 1]) {
        const side = j ? 1 : -1;
        out.copy(up).multiply(T_SH[j]).multiply(rz.makeRotationZ(side * q.spread)).multiply(rx(j ? q.arR : q.arL));
        meshes.arm.setMatrixAt(i * 2 + j, out);
        thigh.copy(pel).multiply(T_HIP[j]).multiply(rx(j ? q.thR : q.thL));
        meshes.thigh.setMatrixAt(i * 2 + j, thigh);
        out.copy(thigh).multiply(T_KNEE).multiply(rx(j ? q.shR : q.shL));
        meshes.shin.setMatrixAt(i * 2 + j, out);
      }
      // 서 있거나 걸을 때만 발밑 그림자(앉거나 누우면 가구 그늘에 묻힌다)
      const standing = Math.abs(q.tilt) < 0.3 && q.hip > 0.8;
      blob.setMatrixAt(i, standing ? out.makeScale(p.kid, 1, p.kid).setPosition(p.x, fy + 0.012, p.z) : zero);
    });
    for (const k of PARTS) meshes[k].instanceMatrix.needsUpdate = true;
    blob.instanceMatrix.needsUpdate = true;
  }

  /** 말풍선 자리(머리 위) */
  function head(p: Person, v: THREE.Vector3) {
    const lying = Math.abs(p.p.tilt) > 1;
    return v.set(p.x, p.floor.position.y + p.y + (lying ? 0.6 : (p.p.hip + 0.9) * p.kid), p.z);
  }

  return {
    people,
    objects: [...PARTS.map((k) => meshes[k]), blob] as THREE.Object3D[],
    update,
    setPose,
    head,
    dispose() {
      Object.values(geos).forEach((g) => g.dispose());
      mat.dispose();
      blob.geometry.dispose();
      (blob.material as THREE.Material).dispose();
      for (const k of PARTS) meshes[k].dispose();
      blob.dispose();
    },
  };
}
export type Crowd = ReturnType<typeof createCrowd>;
