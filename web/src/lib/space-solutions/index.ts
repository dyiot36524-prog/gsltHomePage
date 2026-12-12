/**
 * 공간별 IoT 솔루션 페이지(/solutions/[slug])의 본문 — 한국어 전용.
 *
 * **모든 문장은 통합 제안서 Figma(l6EQTSPGu2260mFna99UZr) PART 04에서 왔다.** fig는 그 문장이 있는
 * 노드 id다(화면에는 안 나온다). 제안서에 없는 문장·숫자·사례는 쓰지 않는다. 제안서가 붙인
 * '예시'·'개념 화면'·'개발 중'·'실측 후 확정' 같은 단서는 note로 함께 옮긴다.
 * 출처가 없는 구역은 비워 두면 화면에서 빠진다(대표 결정 2026-12-11).
 *
 * 페이지 틀은 components/SpaceSolutionView.tsx. 본문은 분류별 파일(office·apartment·commercial·care.ts), 모양은 types.ts. 이름·분류는 space-names.ts(문의 양식과 나눠 쓰려고 따로 있다).
 * 번역 전이라 i18n 사전 밖에 두고 외국어 판은 만들지 않는다. 공유 그림(lib/og.ts, 엣지)도 읽으므로 순수 데이터만.
 */

import { SPACE_CATEGORIES, SPACE_NAMES } from '../space-names';
import { OFFICE } from './office';
import { APARTMENT } from './apartment';
import { COMMERCIAL } from './commercial';
import { CARE } from './care';

export type * from './types';

const ORDER = Object.keys(SPACE_NAMES);

/** 18종 — 제안서 행 순서(space-names.ts의 차례)로 */
const SOLUTIONS = [...OFFICE, ...APARTMENT, ...COMMERCIAL, ...CARE].sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));

export const SPACE_SOLUTIONS = SOLUTIONS;

export function spaceSolutionBySlug(slug: string) {
  const s = SOLUTIONS.find((x) => x.slug === slug);
  if (!s) return undefined;
  const meta = SPACE_NAMES[slug];
  return { ...s, ...meta, category: SPACE_CATEGORIES.find((c) => c.key === meta.category)! };
}

export type SpaceSolutionPage = NonNullable<ReturnType<typeof spaceSolutionBySlug>>;
