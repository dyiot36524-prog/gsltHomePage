import { FIELDS } from '@/lib/fields';

/**
 * solutions/[slug]의 영어·중국어·일본어 판 — 한국어 페이지(app/(ko)/solutions/[slug]/page.tsx)를 그대로 다시 내보낸다.
 * 같은 주소 아래의 공간별 IoT 솔루션(lib/space-solutions.ts)은 한국어판만 있어, 외국어로는 분야 여섯 장만 만든다(나머지는 404).
 */
export { default, generateMetadata } from '@/app/(ko)/solutions/[slug]/page';
export const dynamicParams = false;

export function generateStaticParams() {
  return FIELDS.map((f) => ({ slug: f.slug }));
}
