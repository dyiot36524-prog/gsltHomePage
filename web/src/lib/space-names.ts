/**
 * 공간별 IoT 솔루션 18종의 이름표 — 이름·분류만. 본문은 space-solutions.ts에 있다.
 *
 * 문의 양식(브라우저에서 도는 컴포넌트)이 이 파일만 가져가도록 본문과 나눴다 — 18종 본문을 방문자
 * 브라우저로 보내지 않게. 출처는 통합 제안서 Figma(l6EQTSPGu2260mFna99UZr)의 솔루션 목록(202:104)과
 * 분류 간지. 제안서 목록의 '운영 공통' 2종(통합 예약·회원, 설비 예지보전)은 장표가 없어 뺐다(대표 결정, 2026-12-11).
 *
 * 한국어판만 있다(번역 전). i18n 사전 밖이라 사전 모양 검사 대상이 아니고, 외국어 화면에는 그리지 않는다.
 */

export type SpaceCategory = 'office' | 'apartment' | 'commercial' | 'care';

/**
 * 분류 — 색은 제안서 목록(202:104)의 색. 주황·빨강은 흰 바탕 작은 글자 대비가 4.5:1에 못 미쳐(3.3·4.0)
 * 점·막대에는 dot을, 글자에는 한 단계 어두운 text(5.4:1)를 쓴다. glow는 어두운 바탕(#0a0a0f) 위의 불빛·강조색.
 */
export const SPACE_CATEGORIES: readonly { key: SpaceCategory; name: string; dot: string; text: string; glow: string }[] = [
  { key: 'office', name: '오피스·빌딩', dot: '#0a7683', text: '#0a7683', glow: '#4cc3d2' },
  { key: 'apartment', name: '아파트·공동주택', dot: '#4f5bd5', text: '#4f5bd5', glow: '#8f97f5' },
  { key: 'commercial', name: '상업·숙박·여가', dot: '#c97a12', text: '#9a5c0a', glow: '#f5a524' },
  { key: 'care', name: '의료·돌봄·교육·공공', dot: '#d9534f', text: '#c0392b', glow: '#f0716c' },
];

/** 18종 — 제안서 행 순서. dev는 제안서에 '개발 중'으로 표시된 솔루션. */
export const SPACE_NAMES: Readonly<Record<string, { name: string; category: SpaceCategory; dev?: true }>> = {
  'ai-copilot-building': { name: 'AI 코파일럿 빌딩', category: 'office', dev: true },
  'smart-meeting-room': { name: '스마트회의실', category: 'office' },
  'power-monitoring': { name: '전력관제', category: 'office' },
  'access-control': { name: '출입관제', category: 'office' },
  'indoor-air-quality': { name: '실내 공기질', category: 'office' },
  'apartment-smart-home': { name: '공동주택 스마트홈', category: 'apartment' },
  'community-center': { name: '커뮤니티센터', category: 'apartment' },
  'cloud-lobby-phone': { name: '클라우드 로비폰', category: 'apartment' },
  'guard-phone-parking': { name: '경비폰·주차', category: 'apartment' },
  'unmanned-shop': { name: '무인샵', category: 'commercial' },
  'sports-facility': { name: '스포츠시설 무인화', category: 'commercial' },
  'relax-room': { name: '릴렉스룸 재실관제', category: 'commercial' },
  'hotel-smart-room': { name: '호텔·리조트 스마트룸', category: 'commercial' },
  'nursing-hospital-safety': { name: '요양병원 안전 IoT', category: 'care' },
  'fire-detection': { name: '화재감지', category: 'care' },
  'smart-classroom': { name: '스마트 강의실', category: 'care' },
  'smart-shelter': { name: '스마트 쉼터', category: 'care' },
  'kids-cafe': { name: '키즈카페', category: 'care' },
};

/** 메뉴·구역 이름. 한국어 화면에서만 쓴다. */
export const SPACE_LABEL = '공간별 IoT 솔루션';

/** 솔루션 페이지의 '문의하기'가 문의 양식 내용 칸에 미리 넣는 글. 문의함 저장 칸은 그대로다(message 하나). */
export const solutionInquiry = (name: string) => `[${name}] 문의드립니다`;
