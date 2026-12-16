import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHead from '@/components/PageHead';
import { ArrowRight } from '@/components/Icon';
import { localeUrl, pageSeo } from '@/lib/seo';
import { jsonLd, breadcrumbSchema, ORG_ID } from '@/lib/schema';
import { SCENES, sceneBySlugFor, scenesFor } from '@/lib/scenes';
import { NoBreak } from '@/lib/nobreak';
import { fmt, localePath } from '@/i18n/config';
import { getLocale } from '@/i18n/server';
import { common } from '@/i18n/messages/common';
import { scenes } from '@/i18n/messages/scenes';
import { RelatedSpaceSolutions } from '@/components/SpaceSolutionView';

/**
 * 시옷 활용 장면 — 회의실 예약·제어 / 휴게공간 예약·재실 현황판 / 화장실 재실 표시.
 *
 * 검색어 하나에 한 장이다. "회의실 예약 시스템", "화장실 재실 표시"를 찾는 담당자가 바로 이
 * 페이지에 닿고, 첫 문단에서 무엇인지 답을 얻고, 끝에서 **쇼룸 시연을 신청**한다.
 *
 * 구축 분야 페이지(/solutions/*)와 같은 글래스 테마(DESIGN.md '빛이 드는 유리')를 쓴다 — 구역은 투명하게 두고,
 * 글이 빽빽한 본문·목록은 glass-strong 판 한 장 위에 가는 괘선으로 나눈다. 읽는 페이지다.
 * 내용은 lib/scenes.ts(문장은 i18n/messages/scenes)에 있고, 지금은 쇼룸 시연 수준이라 고객 사례·수치를 쓰지 않는다.
 *
 * 본문 문장은 NoBreak로 그린다 — 320px에서 'Wi-/Fi'로 끊기고 '·'가 줄 첫머리에 오던 것을 막는다.
 * 원문은 구조화 데이터에도 쓰이므로 보이지 않는 문자는 화면에만 넣는다.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return SCENES.map((s) => ({ scene: s.slug }));
}

type Props = { params: Promise<{ scene: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ scene }, locale] = await Promise.all([params, getLocale()]);
  const s = sceneBySlugFor(locale, scene);
  if (!s) return {};
  return pageSeo({ locale, title: s.title, description: s.description, path: `/siot/${s.slug}` });
}

// 유리 판(overflow-hidden) 안의 행은 바깥으로 그은 포커스 테두리가 잘리므로 안쪽으로 긋는다.
const FOCUS = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gslt-700';
const PANEL = 'glass-strong rounded-3xl';
const LIST = `${PANEL} overflow-hidden divide-y divide-slate-900/[0.07]`;

function SectionHead({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-3xl md:text-5xl font-bold tracking-[-0.03em] text-slate-900 break-keep text-balance">
      {children}
    </h2>
  );
}

export default async function ScenePage({ params }: Props) {
  const [{ scene }, locale] = await Promise.all([params, getLocale()]);
  const s = sceneBySlugFor(locale, scene);
  if (!s) notFound();
  const t = scenes[locale].page;
  const c = common[locale];

  const url = localeUrl(locale, `/siot/${s.slug}`);
  const others = scenesFor(locale).filter((x) => x.slug !== s.slug);

  const service = {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: s.keyword,
    serviceType: s.name,
    description: s.description,
    url,
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: t.areaServed },
    isRelatedTo: { '@type': 'SoftwareApplication', name: t.siotName, url: localeUrl(locale, '/siot') },
  };
  const faq = {
    '@type': 'FAQPage',
    mainEntity: s.faq.map((x) => ({
      '@type': 'Question',
      name: x.q,
      acceptedAnswer: { '@type': 'Answer', text: x.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            service,
            faq,
            breadcrumbSchema([
              { name: c.nav.home, path: localePath(locale, '/') },
              { name: c.solutions.siot.name, path: localePath(locale, '/siot') },
              { name: s.keyword, path: localePath(locale, `/siot/${s.slug}`) },
            ]),
          ),
        }}
      />
      <Header active="" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageHead title={s.keyword} lead={s.lead} />

        <div className="space-y-16 md:space-y-24 pb-8">
          <section aria-labelledby="s-problem">
            <SectionHead id="s-problem">{t.problem}</SectionHead>
            <div className={`mt-6 ${PANEL} p-6 md:p-10`}>
              <p className="max-w-[68ch] text-base md:text-lg text-slate-600 leading-relaxed break-keep">
                <NoBreak>{s.problem}</NoBreak>
              </p>
            </div>
          </section>

          <section aria-labelledby="s-how">
            <SectionHead id="s-how">{t.how}</SectionHead>
            <dl className={`mt-6 ${LIST}`}>
              {s.how.map(([k, v]) => (
                <div
                  key={k}
                  className="grid gap-1.5 md:grid-cols-[13rem_1fr] md:gap-8 px-6 py-5 md:px-8 md:py-6"
                >
                  <dt className="font-semibold text-slate-900 break-keep">{k}</dt>
                  <dd className="max-w-[68ch] text-[15px] md:text-base text-slate-600 leading-relaxed break-keep">
                    <NoBreak>{v}</NoBreak>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="s-admin">
            <SectionHead id="s-admin">{t.admin}</SectionHead>
            <p className="mt-3 text-sm text-slate-600 break-keep">
              <NoBreak>{t.adminNote}</NoBreak>
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {s.admin.map((x) => (
                <li key={x} className="glass rounded-2xl px-5 py-4 text-[15px] font-semibold text-slate-900 break-keep">
                  <NoBreak>{x}</NoBreak>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="s-devices">
            <SectionHead id="s-devices">{t.devices}</SectionHead>
            <p className="mt-3 text-sm text-slate-600 break-keep">
              <NoBreak>{t.devicesNote}</NoBreak>
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {s.devices.map((x) => (
                <li key={x} className="glass rounded-2xl px-5 py-4 text-[15px] font-semibold text-slate-900 break-keep">
                  <NoBreak>{x}</NoBreak>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="s-faq">
            <SectionHead id="s-faq">{t.faq}</SectionHead>
            <dl className={`mt-6 ${LIST}`}>
              {s.faq.map((x) => (
                <div key={x.q} className="px-6 py-6 md:px-8 md:py-7">
                  {/* 두 줄 질문의 끝에 한 어절만 남지 않게 줄 길이를 고른다. */}
                  <dt className="text-lg md:text-xl font-semibold tracking-[-0.01em] text-slate-900 break-keep text-balance leading-snug">
                    <NoBreak>{x.q}</NoBreak>
                  </dt>
                  <dd className="mt-3 max-w-[68ch] text-[15px] md:text-base text-slate-600 break-keep leading-relaxed">
                    <NoBreak>{x.a}</NoBreak>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* 같은 공간을 솔루션으로 소개한 페이지(공간별 IoT 솔루션) — 한국어판만 있어 한국어 화면에서만 잇는다. */}
          {locale === 'ko' && <RelatedSpaceSolutions path={`/siot/${s.slug}`} />}

          {/* 다른 장면으로. 회의실을 찾아온 담당자가 휴게공간·화장실도 같은 화면에서 된다는 것을 보는 길이고,
              검색엔진에게는 세 장이 시옷이라는 한 제품의 묶음이라는 신호다. */}
          <section aria-labelledby="s-others">
            <SectionHead id="s-others">{t.others}</SectionHead>
            <ul className={`mt-6 ${LIST}`}>
              {others.map((o) => (
                <li key={o.slug}>
                  <Link
                    href={localePath(locale, `/siot/${o.slug}`)}
                    className={`group flex items-baseline justify-between gap-6 px-6 py-5 md:px-8 transition-colors duration-300 hover:bg-white/80 ${FOCUS}`}
                  >
                    <span className="min-w-0">
                      <span className="font-semibold text-slate-900 group-hover:text-gslt-700 transition-colors">{o.keyword}</span>
                      <span className="mt-0.5 block text-sm text-slate-500 break-keep">
                        <NoBreak>{o.description}</NoBreak>
                      </span>
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-gslt-700 transition-colors" />
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={localePath(locale, '/siot')}
                  className={`group flex items-baseline justify-between gap-6 px-6 py-5 md:px-8 transition-colors duration-300 hover:bg-white/80 ${FOCUS}`}
                >
                  <span className="min-w-0">
                    <span className="font-semibold text-slate-900 group-hover:text-gslt-700 transition-colors">{t.siotAll}</span>
                    <span className="mt-0.5 block text-sm text-slate-500 break-keep">
                      <NoBreak>{t.siotAllDesc}</NoBreak>
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-gslt-700 transition-colors" />
                </Link>
              </li>
            </ul>
          </section>
        </div>

        {/* 첫 행동은 쇼룸 시연이다. 고객 사례 대신 실제로 동작하는 모습을 보여 주는 것이 지금 가장 강한
            설득이다. 버튼은 문의 양식을 '쇼룸 시연 신청'으로 미리 채워 연다(저장 칸은 그대로). */}
        <div className="mt-16 md:mt-24 rounded-3xl bg-slate-900 text-white p-8 md:p-12">
          <p className="text-2xl md:text-3xl font-bold tracking-[-0.03em] break-keep">{t.ctaTitle}</p>
          <p className="mt-3 max-w-[62ch] text-sm md:text-base text-white/70 break-keep leading-relaxed">
            {fmt(t.ctaBody, { name: s.name })}
          </p>
          <Link
            href={localePath(locale, `/contact?demo=${s.slug}#contact-email`)}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-gslt-500 hover:bg-gslt-400 text-slate-900 px-6 py-3 text-sm font-semibold transition-[background-color,scale] duration-200 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {t.ctaButton}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}
