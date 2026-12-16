import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SmartBuilding3D from '@/components/building3d/SmartBuilding3D';
import { pageSeo } from '@/lib/seo';

/**
 * 3D 스마트빌딩(구축 예시) — 한국어판만 있다. 헤더 탭(Header의 'showcase')과 sitemap.ts의 한국어 전용 목록에 걸려 있다.
 */
export const metadata: Metadata = pageSeo({
  title: '3D 스마트빌딩 구축 예시',
  description:
    '솔루션 18가지를 층마다 하나씩 담은 3D 스마트빌딩입니다. 로비 출입부터 회의실·주차장까지 사람이 쓰는 장면으로 구축 예시를 둘러보세요.',
  path: '/showcase',
  koOnly: true,
});

export default function ShowcasePage() {
  return (
    <>
      <Header active="showcase" koOnly />
      <main>
        <SmartBuilding3D />
      </main>
      <Footer />
    </>
  );
}
