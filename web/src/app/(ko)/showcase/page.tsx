import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SmartBuilding3D from '@/components/building3d/SmartBuilding3D';

/**
 * 구축 예시 — 3D 스마트빌딩. 아직 시험 중이라 메뉴·사이트맵에 넣지 않고 검색에서도 뺀다.
 * 주소를 아는 사람만 들어온다. 공개할 때 robots를 지우고 Header 메뉴·sitemap.ts에 더한다.
 */
export const metadata: Metadata = {
  title: '구축 예시 — 스마트빌딩 3D',
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function ShowcasePage() {
  return (
    <>
      <Header active="" />
      <main>
        <SmartBuilding3D />
      </main>
      <Footer />
    </>
  );
}
