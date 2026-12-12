import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import type { CSSProperties } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHead from '@/components/PageHead';
import { ArrowRight } from '@/components/Icon';
import { pageSeo } from '@/lib/seo';
import { jsonLd, breadcrumbSchema } from '@/lib/schema';
import { NoBreak } from '@/lib/nobreak';
import { SPACE_SOLUTIONS } from '@/lib/space-solutions';
import { SPACE_SLIDES } from '@/lib/space-solutions/slides';
import { SPACE_CATEGORIES, SPACE_LABEL, SPACE_NAMES } from '@/lib/space-names';

/**
 * 공간별 IoT 솔루션 모아 보기(/solutions) — 한국어 전용. 헤더 솔루션 판의 '전체 보기'와 휴대폰 메뉴 줄이 여기로 온다.
 * 분류 넷으로 묶고, 카드마다 그 솔루션의 첫 장표를 미리 보기로 건다. 장표가 아직 없는 솔루션은 분류색 판으로 둔다.
 * 기록 면의 문법(흰 지면·괘선)을 쓴다 — 고르는 페이지라 /faq·뉴스 목록과 같은 세계다.
 */

export const metadata: Metadata = pageSeo({
  title: `${SPACE_LABEL} ${SPACE_SOLUTIONS.length}종`,
  description: `오피스·아파트·호텔·병원·학교에 맞춘 IoT 솔루션 ${SPACE_SOLUTIONS.length}종. 회의실 예약, 출입·화재 관제, 객실 제어까지 시옷(SIOT) 기반으로 정리했습니다.`,
  path: '/solutions',
  koOnly: true,
});

export default function SpaceSolutionsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(breadcrumbSchema([{ name: '홈', path: '/' }, { name: SPACE_LABEL, path: '/solutions' }])),
        }}
      />
      {/* 영어·중국어·일본어 판이 없다 — 언어 고르기는 그 언어의 홈으로 보낸다. */}
      <Header active="" koOnly />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageHead
          title={SPACE_LABEL}
          lead="오피스부터 아파트, 호텔, 병원·학교까지 공간마다 필요한 IoT를 시옷(SIOT) 플랫폼 위에 묶었습니다. 솔루션을 누르면 주요 기능과 화면을 볼 수 있습니다."
          count={SPACE_SOLUTIONS.length}
          totalTemplate="총 {n}종"
        />

        <div className="space-y-20 md:space-y-24 pb-8">
          {SPACE_CATEGORIES.map((c) => {
            const list = SPACE_SOLUTIONS.filter((s) => SPACE_NAMES[s.slug].category === c.key);
            return (
              <section
                key={c.key}
                aria-labelledby={`sp-${c.key}`}
                className="border-t-2 border-slate-900 pt-8"
                style={{ '--dot': c.dot, '--glow': c.glow } as CSSProperties}
              >
                <h2 id={`sp-${c.key}`} className="flex items-center gap-3 text-2xl md:text-3xl font-black tracking-tight text-slate-900 break-keep">
                  <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ background: 'var(--dot)' }} />
                  {c.name}
                  <span className="text-base font-bold text-slate-500 tabular-nums">{list.length}</span>
                </h2>
                <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((s) => {
                    const meta = SPACE_NAMES[s.slug];
                    const thumb = SPACE_SLIDES[s.slug]?.[0];
                    return (
                      <li key={s.slug}>
                        <Link
                          href={`/solutions/${s.slug}`}
                          className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gslt-700"
                        >
                          <span className="relative block aspect-[2/1] overflow-hidden border border-slate-200 bg-[#0a0a0f]">
                            {thumb ? (
                              <Image
                                src={thumb.src}
                                alt=""
                                fill
                                sizes="(min-width: 1024px) 352px, (min-width: 640px) 50vw, 100vw"
                                className="bg-white object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                              />
                            ) : (
                              <span
                                aria-hidden="true"
                                className="absolute inset-0"
                                style={{ background: 'radial-gradient(circle at 80% 20%, color-mix(in srgb, var(--glow) 35%, transparent), transparent 60%)' }}
                              />
                            )}
                          </span>
                          <span className="mt-4 flex items-center gap-2">
                            <span className="text-lg font-black text-slate-900 break-keep transition-colors group-hover:text-gslt-700">{meta.name}</span>
                            {meta.dev ? <span className="border border-slate-400 px-1.5 py-0.5 text-[11px] font-bold text-slate-600">개발 중</span> : null}
                            <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-slate-400 transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-gslt-700" />
                          </span>
                          <span className="mt-1.5 block text-sm leading-relaxed text-slate-600 break-keep">
                            <NoBreak>{s.description}</NoBreak>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </main>

      <Footer />
    </>
  );
}
