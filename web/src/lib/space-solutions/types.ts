/** 공간별 IoT 솔루션 본문의 모양 — 분류별 파일(office.ts …)이 이 모양으로 쓴다. 설명은 index.ts 머리말. */

import type { GlyphName } from '@/components/space/glyphs';

/** 문장 하나 — title은 굵게, body는 설명, meta는 시각 같은 꼬리표. fig는 제안서 노드 id. icon은 그림 속 선 아이콘. */
export type SpaceItem = { title: string; body?: string; meta?: string; fig: string; icon?: GlyphName };
/**
 * 묶음을 어떤 그림으로 그릴지(components/space/viz.tsx). 없으면 아이콘 목록.
 * permission·tablets·quotes·caps·floorplan·tiers는 시범 세 쪽의 내용에 맞춰 그린 전용 그림이고,
 * 아래 다섯은 여러 솔루션이 나눠 쓰는 그림이다.
 * - steps   차례 카드가 선으로 이어지며 하나씩 켜진다 — title 단계, body 설명, meta 꼬리표(선택)
 * - stats   큰 숫자 — title 숫자(제안서에 있는 것만), body 무엇의 숫자인지, meta 단서(예: '실측 후 확정')
 * - compare 바뀌기 전 → 뒤 — title 항목, meta 전, body 후
 * - alerts  폰 알림이 차례로 들어온다 — title 알림 제목, body 내용, meta 받는 사람·시각
 * - board   현황판 칸들이 상태를 바꾼다 — 묶음의 items가 상태 범례(title 상태 이름, body 뜻)
 */
export type SpaceViz =
  | 'icons'
  | 'refs'
  | 'permission'
  | 'tablets'
  | 'quotes'
  | 'caps'
  | 'floorplan'
  | 'tiers'
  | 'steps'
  | 'stats'
  | 'compare'
  | 'alerts'
  | 'board';
export type SpaceGroup = { heading?: string; lead?: string; items: readonly SpaceItem[]; note?: string; viz?: SpaceViz };

/**
 * 첫 화면의 움직이는 장면(components/space/scenes.tsx). 시범 세 쪽은 전용 장면이 있고, 나머지는 아래 넷 중 하나로 그린다.
 * 장면 아래 자막은 모두 flow.items(해결 방식의 단계)를 차례로 돌리고, 캡션은 flow.note다.
 * 장면 속 글자는 화면 읽기에서 숨기므로(aria-hidden) **본문 어딘가에 같은 말이 있어야 한다.**
 * - signal   왼쪽 감지(inputs)의 신호가 가운데(core)로 모이고, 오른쪽 동작(outputs)이 차례로 켜진다
 * - gate     출입 수단(methods)이 하나씩 켜질 때마다 문(gate)이 열리고 출입 기록이 한 줄씩 쌓인다
 * - board    공간 칸(rooms)이 상태(states — title 상태 이름)를 바꿔 가며 현황판이 돈다
 * - converge 흩어진 창구(problems.items)의 선이 앱(target) 하나로 모이고, 앱 안 타일(flow.items)이 켜진다
 */
export type SpaceHero =
  | { kind: 'signal'; inputs: readonly SpaceItem[]; core: string; outputs: readonly SpaceItem[] }
  | { kind: 'gate'; methods: readonly SpaceItem[]; gate: string }
  | { kind: 'board'; rooms: readonly string[]; states: readonly SpaceItem[] }
  | { kind: 'converge'; target: string; caption?: readonly [string, string] };

/**
 * 제안서 장표 한 장 — 머리글(소제목·제목·부제)은 글로, 본문 인포그래픽은 그림으로 옮긴 것.
 * text는 그림 속 글자(화면 읽기·검색용). fig는 장표 노드 id. 데이터는 slides.ts.
 */
export type SpaceSlide = { src: string; width: number; height: number; eyebrow: string; title: string; sub?: string; text: string; fig: string };

export type SpaceSolution = {
  slug: string;
  /** <title> 앞부분 — 틀이 ' | 지에스엘티'를 붙여 30자 이하 */
  title: string;
  /** 검색 설명 60~85자 */
  description: string;
  /** 맨 위 한 줄 소개와 그 출처 */
  lead: string;
  leadFig: string;
  /** 첫 화면 장면 — 전용 장면이 없는 솔루션에만 */
  hero?: SpaceHero;
  /** 2 현장 과제 */
  problems?: SpaceGroup;
  /**
   * 3 해결 방식 — 대표 그림 1. heading은 솔루션마다(감지 → 판단 → 제어 …).
   * hub가 있으면 한 곳으로 모이는 그림, loop면 끝이 다시 처음이 되는 고리, 둘 다 없으면 차례 레일.
   */
  flow: SpaceGroup & { heading: string; hub?: string; loop?: true };
  /** 4 주요 기능·시나리오 */
  features: readonly SpaceGroup[];
  /** 5 화면·구성 — 대표 그림 2. phone이면 화면만 있는 그림에 CSS 폰 틀을 두른다. 그림이 없으면 항목만, 둘 다 없으면 구역을 뺀다 */
  screen?: SpaceGroup & { image?: { src: string; width: number; height: number; alt: string; phone?: true } };
  /** 6 도입 효과·구축 사례 — 제안서에 있을 때만 */
  outcomes?: SpaceGroup;
  /** 서로 잇는 분야·시옷 장면 페이지. 상대 페이지도 이 목록을 거꾸로 읽어 이 솔루션을 건다 */
  related: readonly string[];
};
