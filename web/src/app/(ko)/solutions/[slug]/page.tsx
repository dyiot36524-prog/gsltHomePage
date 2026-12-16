import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHead from '@/components/PageHead';
import { ArrowRight } from '@/components/Icon';
import { pageSeo, localeUrl } from '@/lib/seo';
import { jsonLd, breadcrumbSchema, ORG_ID } from '@/lib/schema';
import { FIELDS, fieldBySlugFor, fieldsFor } from '@/lib/fields';
import { SCENES_FOR_FIELD, scenesFor } from '@/lib/scenes';
import { NoBreak } from '@/lib/nobreak';
import { getLocale } from '@/i18n/server';
import { localePath } from '@/i18n/config';
import { fields } from '@/i18n/messages/fields';
import { SPACE_SOLUTIONS, spaceSolutionBySlug } from '@/lib/space-solutions';
import SpaceSolutionView, { RelatedSpaceSolutions } from '@/components/SpaceSolutionView';

/**
 * 구축 분야 랜딩 — 검색어 하나에 한 장.
 *
 * 홈의 분야 카드는 검색어를 세웠고, 이 페이지는 그 검색어를 **깊게** 다룬다. 검색엔진은
 * 한 주제를 다룬 페이지를 올린다. 구성은 방문자가 실제로 묻는 순서다 — 우리 공간에서
 * 무슨 문제가 생기나 → 어떻게 짓나 → 무엇이 붙나 → 그걸 받치는 제품 → 흔한 질문 → 상담.
 *
 * 글래스 테마(DESIGN.md '빛이 드는 유리')를 따른다 — 구역은 투명하게 두어 바탕 빛이 비치고, 글이 빽빽한
 * 본문·목록은 glass-strong 판 한 장 위에 가는 괘선으로 나눈다. 읽는 페이지라 /faq·/contact와 같은 세계다.
 * 내용은 lib/fields.ts 한 곳에 있고, 모든 문장이 이미 공개된 사실에서 왔다.
 *
 * 본문 문장은 NoBreak로 그린다 — 'Wi-Fi'·'Z-Wave'가 하이픈에서, '·'가 줄 첫머리에서 끊기지
 * 않게. 원문은 구조화 데이터에도 쓰이므로 보이지 않는 문자는 화면에만 넣는다.
 *
 * 영어·중국어·일본어 판(app/[lang]/solutions/[slug])도 이 파일이 그린다. 분야 본문은 fieldBySlugFor()가
 * 그 언어로 입혀 주고, 화면 글자는 i18n/messages/fields에 있다. 구조화 데이터도 그 언어 글자로 나간다.
 *
 * 같은 주소 아래 공간별 IoT 솔루션(lib/space-solutions.ts)도 있다 — slug가 그쪽이면 SpaceSolutionView가 그린다.
 * 그쪽은 한국어판만 있어 외국어 판(app/[lang]/solutions/[slug])은 분야 여섯 장만 만든다.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return [...FIELDS, ...SPACE_SOLUTIONS].map((f) => ({ slug: f.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const s = locale === 'ko' ? spaceSolutionBySlug(slug) : undefined;
  if (s) return pageSeo({ title: s.title, description: s.description, path: `/solutions/${s.slug}`, koOnly: true });
  const f = fieldBySlugFor(locale, slug);
  if (!f) return {};
  return pageSeo({ locale, title: f.title, description: f.description, path: `/solutions/${f.slug}` });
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

export default async function FieldPage({ params }: Props) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = fields[locale];
  const s = locale === 'ko' ? spaceSolutionBySlug(slug) : undefined;
  if (s) return <SpaceSolutionView s={s} />;
  const f = fieldBySlugFor(locale, slug);
  if (!f) notFound();

  const path = `/solutions/${f.slug}`;
  const url = localeUrl(locale, path);
  const others = fieldsFor(locale).filter((x) => x.slug !== f.slug);
  const scenes = scenesFor(locale).filter((x) => (SCENES_FOR_FIELD[f.slug] ?? []).includes(x.slug));

  const service = {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: f.keyword,
    serviceType: f.keyword,
    description: f.description,
    url,
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: t.ld.country },
  };
  const faq = {
    '@type': 'FAQPage',
    mainEntity: f.faq.map((x) => ({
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
              { name: t.ld.home, path: localePath(locale, '/') },
              { name: f.keyword, path: localePath(locale, path) },
            ]),
          ),
        }}
      />
      <Header active="" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageHead title={f.keyword} lead={f.lead} />

        <div className="space-y-16 md:space-y-24 pb-8">
          <section aria-labelledby="f-problem">
            <SectionHead id="f-problem">{t.sections.problem}</SectionHead>
            <div className={`mt-6 ${PANEL} p-6 md:p-10`}>
              <p className="max-w-[68ch] text-base md:text-lg text-slate-600 leading-relaxed break-keep">
                <NoBreak>{f.problem}</NoBreak>
              </p>
            </div>
          </section>

          <section aria-labelledby="f-approach">
            <SectionHead id="f-approach">{t.sections.approach}</SectionHead>
            <dl className={`mt-6 ${LIST}`}>
              {f.approach.map(([k, v]) => (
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

          <section aria-labelledby="f-features">
            <SectionHead id="f-features">{t.sections.features}</SectionHead>
            <p className="mt-3 text-sm text-slate-600 break-keep">
              <NoBreak>{f.featuresLead}</NoBreak>
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {f.features.map((x) => (
                <li key={x} className="glass rounded-2xl px-5 py-4 text-[15px] font-semibold text-slate-900 break-keep">
                  <NoBreak>{x}</NoBreak>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="f-product">
            <SectionHead id="f-product">{t.sections.product}</SectionHead>
            {/* 유리 판은 감싸는 div가 지고, 링크는 판 안을 꽉 채워 hover 바탕만 바꾼다. 아래 목록들과 같은 짜임이다. */}
            <div className={`mt-6 ${PANEL} overflow-hidden`}>
              <Link
                href={localePath(locale, f.product.href)}
                className={`group flex items-baseline justify-between gap-6 px-6 py-6 md:px-8 transition-colors duration-300 hover:bg-white/80 ${FOCUS}`}
              >
                <span className="min-w-0">
                  <span className="block text-lg font-semibold text-slate-900 group-hover:text-gslt-700 transition-colors">
                    {f.product.name}
                  </span>
                  <span className="mt-1 block text-[15px] text-slate-600 leading-relaxed break-keep">
                    <NoBreak>{f.product.why}</NoBreak>
                  </span>
                </span>
                <ArrowRight className="w-5 h-5 shrink-0 text-slate-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-gslt-700" />
              </Link>
            </div>
          </section>

          {/* 이 분야에서 시옷이 실제로 쓰이는 장면. 회의실·휴게공간·화장실은 장면마다 한 장씩 있고,
              끝에서 쇼룸 시연을 신청한다(/siot/*). 관련 없는 분야에는 그리지 않는다. */}
          {scenes.length > 0 && (
            <section aria-labelledby="f-scenes">
              <SectionHead id="f-scenes">{t.sections.scenes}</SectionHead>
              <ul className={`mt-6 ${LIST}`}>
                {scenes.map((sc) => (
                  <li key={sc.slug}>
                    <Link
                      href={localePath(locale, `/siot/${sc.slug}`)}
                      className={`group flex items-baseline justify-between gap-6 px-6 py-5 md:px-8 transition-colors duration-300 hover:bg-white/80 ${FOCUS}`}
                    >
                      <span className="min-w-0">
                        <span className="font-semibold text-slate-900 group-hover:text-gslt-700 transition-colors">{sc.keyword}</span>
                        <span className="mt-0.5 block text-sm text-slate-500 break-keep">
                          <NoBreak>{sc.description}</NoBreak>
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-gslt-700 transition-colors" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="f-faq">
            <SectionHead id="f-faq">{t.sections.faq}</SectionHead>
            <dl className={`mt-6 ${LIST}`}>
              {f.faq.map((x) => (
                <div key={x.q} className="px-6 py-6 md:px-8 md:py-7">
                  {/* 두 줄 질문의 끝에 '하나요?'·'있나요?'만 남지 않게 줄 길이를 고른다. */}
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

          {/* 이 분야를 구체 솔루션으로 다룬 공간별 IoT 솔루션 — 한국어판만 있어 한국어 화면에서만 잇는다. */}
          {locale === 'ko' && <RelatedSpaceSolutions path={path} />}

          {/* 다른 분야로. 검색으로 한 장에 들어온 사람이 이 회사의 나머지 범위를 보는 길이고,
              검색엔진에게는 여섯 장이 한 묶음이라는 신호다. */}
          <section aria-labelledby="f-others">
            <SectionHead id="f-others">{t.sections.others}</SectionHead>
            <ul className={`mt-6 ${LIST}`}>
              {others.map((o) => (
                <li key={o.slug}>
                  <Link
                    href={localePath(locale, `/solutions/${o.slug}`)}
                    className={`group flex items-baseline justify-between gap-6 px-6 py-5 md:px-8 transition-colors duration-300 hover:bg-white/80 ${FOCUS}`}
                  >
                    <span className="min-w-0">
                      <span className="font-semibold text-slate-900 group-hover:text-gslt-700 transition-colors">{o.keyword}</span>
                      <span className="mt-0.5 block text-sm text-slate-500 break-keep">
                        <NoBreak>{o.lead}</NoBreak>
                      </span>
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-gslt-700 transition-colors" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-16 md:mt-24 rounded-3xl bg-slate-900 text-white p-8 md:p-12">
          <p className="text-2xl md:text-3xl font-bold tracking-[-0.03em] break-keep">{t.cta.title}</p>
          <p className="mt-3 max-w-[62ch] text-sm md:text-base text-white/70 break-keep leading-relaxed">
            {t.cta.body}
          </p>
          <Link
            href={localePath(locale, '/contact')}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-gslt-500 hover:bg-gslt-400 text-slate-900 px-6 py-3 text-sm font-semibold transition-[background-color,scale] duration-200 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {t.cta.button}
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}
