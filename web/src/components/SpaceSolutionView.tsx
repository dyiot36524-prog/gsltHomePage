import Link from 'next/link';
import Image from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ArrowRight } from '@/components/Icon';
import Live from '@/components/space/Live';
import HeroScene from '@/components/space/scenes';
import Flow from '@/components/space/flows';
import VizGroup, { IconList } from '@/components/space/viz';
import Slides from '@/components/space/Slides';
import { SPACE_SLIDES } from '@/lib/space-solutions/slides';
import css from '@/components/space/space.module.css';
import { localeUrl } from '@/lib/seo';
import { jsonLd, breadcrumbSchema, ORG_ID } from '@/lib/schema';
import { fieldBySlug } from '@/lib/fields';
import { sceneBySlug } from '@/lib/scenes';
import { NoBreak } from '@/lib/nobreak';
import { SPACE_SOLUTIONS, type SpaceSolutionPage } from '@/lib/space-solutions';
import { SPACE_LABEL, SPACE_NAMES } from '@/lib/space-names';
import { fields } from '@/i18n/messages/fields';

/**
 * 공간별 IoT 솔루션 한 장(/solutions/[slug]) — 한국어 전용. 본문은 lib/space-solutions.ts.
 *
 * 일곱 구역이 같은 차례로 선다: 1 소개·문의(움직이는 장면) → 2 현장 과제 → 3 해결 방식(대표 그림 1) →
 * 4 주요 기능 → 5 화면·구성(대표 그림 2) → 6 도입 효과·사례 → 7 문의·같은 분류. 제안서에 출처가 없는 구역은 그리지 않는다.
 *
 * 글래스 테마(DESIGN.md '빛이 드는 유리')를 따른다 — 구역은 투명하게 두어 바탕 빛이 비치고, 첫 화면(장면)과 화면·구성은
 * 시옷 페이지처럼 어두운 방에서 켜지는 rounded-3xl 판으로, 해결 방식은 유리 판 위에 그린다. 목록은 glass-strong 판 한 장에 가는 괘선.
 * 그림은 모두 components/space/의 HTML·SVG라 검색에 잡히고 휴대폰에서 줄이 바뀐다.
 * 분류색 하나(--dot·--ink·--glow)만 쓴다.
 */

// 유리 판(overflow-hidden) 안의 행은 바깥으로 그은 포커스 테두리가 잘리므로 안쪽으로 긋는다.
const FOCUS = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gslt-700';
const WRAP = 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8';
const LIST = 'glass-strong rounded-3xl overflow-hidden divide-y divide-slate-900/[0.07]';
const ROW_LINK = `group flex items-baseline justify-between gap-6 px-6 py-5 md:px-8 transition-colors duration-300 hover:bg-white/80 ${FOCUS}`;
const PILL = 'inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-[background-color,filter,scale] duration-200 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

const inquiryHref = (slug: string) => `/contact?solution=${slug}#contact-email`;

function SectionHead({ id, children, dark }: { id: string; children: ReactNode; dark?: boolean }) {
  return (
    <h2 id={id} className={`text-3xl md:text-5xl font-bold tracking-[-0.03em] break-keep text-balance ${dark ? 'text-white' : 'text-slate-900'}`}>
      {children}
    </h2>
  );
}

function Lead({ children, dark }: { children?: string; dark?: boolean }) {
  if (!children) return null;
  return (
    <p className={`mt-4 max-w-[64ch] text-base md:text-lg leading-relaxed break-keep ${dark ? 'text-white/70' : 'text-slate-600'}`}>
      <NoBreak>{children}</NoBreak>
    </p>
  );
}

/** 대표 그림 2 — 제품 화면. 어두운 방에서 판이 켜지고 한 줄기 빛이 지나간다. 폰 화면만 있는 그림은 CSS 폰 틀을 두른다. */
function Screen({ image }: { image: NonNullable<NonNullable<SpaceSolutionPage['screen']>['image']> }) {
  return (
    <Live className={`${css.lit} mt-10`}>
      <div className={css.bloom} aria-hidden="true" />
      {image.phone ? (
        <div className={`${css.panel} mx-auto w-full max-w-[280px]`}>
          <div className={`${css.float} overflow-hidden rounded-[2.5rem] border-[10px] border-slate-800 bg-white shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]`}>
            <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="280px" className="block h-auto w-full" />
          </div>
        </div>
      ) : (
        <div className={`${css.panel} overflow-hidden rounded-2xl border border-white/10 bg-white`}>
          <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 1152px) 1100px, 100vw" className="block h-auto w-full" />
        </div>
      )}
    </Live>
  );
}

/** 이 주소(분야·시옷 장면 페이지)를 related에 둔 공간별 솔루션 — 그 페이지에서 거꾸로 잇는다. 한국어 화면에서만 부른다. */
export function RelatedSpaceSolutions({ path }: { path: string }) {
  const list = SPACE_SOLUTIONS.filter((s) => s.related.includes(path));
  if (!list.length) return null;
  return (
    <section aria-labelledby="space-related">
      {/* 분야·장면 페이지의 다른 구역 제목과 같은 크기로 */}
      <h2 id="space-related" className="text-3xl md:text-5xl font-bold tracking-[-0.03em] text-slate-900 break-keep text-balance">
        {SPACE_LABEL}
      </h2>
      <ul className={`mt-6 ${LIST}`}>
        {list.map((s) => (
          <li key={s.slug}>
            <Link href={`/solutions/${s.slug}`} className={ROW_LINK}>
              <span className="min-w-0">
                <span className="font-semibold text-slate-900 group-hover:text-gslt-700 transition-colors">{SPACE_NAMES[s.slug].name}</span>
                <span className="mt-0.5 block text-sm text-slate-500 break-keep"><NoBreak>{s.description}</NoBreak></span>
              </span>
              <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-gslt-700 transition-colors" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** related 주소 → 화면에 쓸 이름·설명. 분야 페이지는 검색어, 시옷 장면은 '쇼룸 시연'으로 읽힌다. */
function relatedLink(href: string) {
  const [, section, slug] = href.split('/');
  if (section === 'solutions') {
    const f = fieldBySlug(slug);
    return f && { href, name: f.keyword, desc: f.lead };
  }
  const sc = sceneBySlug(slug);
  return sc && { href, name: `${sc.keyword} — 쇼룸 시연`, desc: sc.description };
}

export default function SpaceSolutionView({ s }: { s: SpaceSolutionPage }) {
  const t = fields.ko;
  const path = `/solutions/${s.slug}`;
  const url = localeUrl('ko', path);
  const siblings = SPACE_SOLUTIONS.filter((x) => x.slug !== s.slug && SPACE_NAMES[x.slug].category === s.category.key);
  const related = s.related.map(relatedLink).filter((x) => x !== undefined);
  const accent = { '--dot': s.category.dot, '--ink': s.category.text, '--glow': s.category.glow } as CSSProperties;
  // 제안서 장표가 있으면 2~6구역(과제·해결·기능·화면·효과)을 장표가 대신한다 — 같은 내용이 장표 그림에 다 있다
  const slides = SPACE_SLIDES[s.slug];

  const service = {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: s.name,
    serviceType: SPACE_LABEL,
    description: s.description,
    url,
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: t.ld.country },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(service, breadcrumbSchema([{ name: t.ld.home, path: '/' }, { name: SPACE_LABEL, path: '/solutions' }, { name: s.name, path }])),
        }}
      />
      {/* 영어·중국어·일본어 판이 없다 — 언어 고르기는 그 언어의 홈으로 보낸다. */}
      <Header active="" koOnly />

      <main style={accent}>
        {/* 1 — 소개 · 문의, 그리고 이 솔루션이 하는 일을 한 바퀴 도는 장면. 장면이 어두운 방에서 켜지는 그림이라
            판은 어둡게 두고, 화면 끝까지 깔지 않고 페이지 폭 안의 rounded-3xl 판으로 세워 둘레로 바탕 빛이 비치게 한다.
            위 여백은 고정 헤더 높이를 따른다 — lg 아래에서는 헤더가 두 줄(약 105px)이라 더 띄운다. */}
        <div className={`${WRAP} pt-[7.5rem] lg:pt-24`}>
          <section className="relative overflow-hidden rounded-3xl bg-[#0a0a0f] text-white shadow-[0_30px_60px_-30px_rgb(15_23_42/0.5)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-40 -top-40 h-[42rem] w-[42rem] rounded-full"
              style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--glow) 22%, transparent), transparent)' }}
            />
            <div className="relative grid gap-12 px-5 py-10 sm:px-8 md:px-12 md:py-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-12">
              <div>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold">
                  <span className="glass-dark inline-flex items-center gap-2 rounded-full px-3 py-1.5" style={{ color: 'var(--glow)' }}>
                    <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: 'var(--glow)' }} />
                    {s.category.name}
                  </span>
                  <Link href="/siot" className="px-1 text-white/70 underline underline-offset-4 decoration-white/30 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                    시옷(SIOT) 플랫폼 기반
                  </Link>
                  {s.dev ? <span className="rounded-full border border-white/40 px-2.5 py-1 text-xs text-white">개발 중</span> : null}
                </p>
                <h1 className="mt-6 text-4xl md:text-6xl font-bold tracking-[-0.035em] break-keep text-balance">
                  <NoBreak>{s.name}</NoBreak>
                </h1>
                <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-white/75 break-keep">
                  <NoBreak>{s.lead}</NoBreak>
                </p>
                <Link
                  href={inquiryHref(s.slug)}
                  className={`mt-9 ${PILL} text-slate-950 hover:brightness-110`}
                  style={{ background: 'var(--glow)' }}
                >
                  {s.name} 문의하기
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <HeroScene s={s} />
            </div>
          </section>
        </div>

        {slides ? (
          <div className={`${WRAP} pt-20 md:pt-28`}>
            <section aria-labelledby="sp-slides">
              <SectionHead id="sp-slides">주요 기능 · 화면</SectionHead>
              <div className="mt-12 md:mt-16">
                <Slides slides={slides} />
              </div>
            </section>
          </div>
        ) : null}

        {!slides && s.problems ? (
          <div className={`${WRAP} pt-20 md:pt-28`}>
            <section aria-labelledby="sp-problems">
              <SectionHead id="sp-problems">현장 과제</SectionHead>
              {s.problems.heading ? (
                <p className="mt-3 text-lg font-semibold text-slate-500 break-keep">
                  <NoBreak>{s.problems.heading}</NoBreak>
                </p>
              ) : null}
              <IconList items={s.problems.items} tone="before" />
            </section>
          </div>
        ) : null}

        {slides ? null : (
          <>
            {/* 3 — 해결 방식: 유리 판 위의 대표 그림 */}
            <section aria-labelledby="sp-flow" className={`${WRAP} mt-20 md:mt-28`}>
              <div className="glass rounded-3xl px-5 py-10 sm:px-8 md:px-12 md:py-14">
                <SectionHead id="sp-flow">
                  <NoBreak>{s.flow.heading}</NoBreak>
                </SectionHead>
                <Lead>{s.flow.lead}</Lead>
                <div className="mt-12">
                  <Flow s={s} />
                </div>
                {s.flow.note ? (
                  <p className="mt-8 text-sm text-slate-500 break-keep">
                    ※ <NoBreak>{s.flow.note}</NoBreak>
                  </p>
                ) : null}
              </div>
            </section>

            <div className={`${WRAP} py-20 md:py-28`}>
              <section aria-labelledby="sp-features">
                <SectionHead id="sp-features">주요 기능 · 시나리오</SectionHead>
                {s.features.map((g, i) => (
                  <VizGroup key={g.heading} g={g} first={i === 0} />
                ))}
              </section>
            </div>

            {/* 5 — 화면 · 구성: 어두운 방에서 켜지는 제품 화면. 페이지 폭 안의 rounded-3xl 판이다(첫 화면과 같은 결) */}
            {s.screen && (s.screen.image || s.screen.items.length) ? (
              <section aria-labelledby="sp-screen" className={WRAP}>
                <div className="overflow-hidden rounded-3xl bg-[#0a0a0f] px-5 py-14 text-white sm:px-8 md:px-12 md:py-20">
                  <SectionHead id="sp-screen" dark>
                    화면 · 구성
                  </SectionHead>
                  {s.screen.heading ? (
                    <p className="mt-3 text-lg font-semibold text-white/60 break-keep">
                      <NoBreak>{s.screen.heading}</NoBreak>
                    </p>
                  ) : null}
                  <Lead dark>{s.screen.lead}</Lead>
                  {s.screen.image ? <Screen image={s.screen.image} /> : null}
                  {s.screen.items.length ? <IconList items={s.screen.items} tone="dark" /> : null}
                  {s.screen.note ? (
                    <p className="mt-8 text-sm text-white/55 break-keep">
                      ※ <NoBreak>{s.screen.note}</NoBreak>
                    </p>
                  ) : null}
                </div>
              </section>
            ) : null}
          </>
        )}

        <div className={`${WRAP} space-y-20 pt-20 md:space-y-28 md:pt-28`}>
          {!slides && s.outcomes ? (
            <section aria-labelledby="sp-outcomes">
              <SectionHead id="sp-outcomes">도입 효과 · 구축 사례</SectionHead>
              <VizGroup g={{ ...s.outcomes, viz: s.outcomes.viz ?? 'refs' }} first />
            </section>
          ) : null}

          {/* 7 — 같은 분류의 다른 솔루션과, 같은 주제를 다른 각도로 다룬 분야·시옷 장면 페이지 */}
          {siblings.length + related.length > 0 && (
            <section aria-labelledby="sp-more">
              <SectionHead id="sp-more">함께 보기</SectionHead>
              <ul className={`mt-6 ${LIST}`}>
                {siblings.map((x) => (
                  <li key={x.slug}>
                    <Link href={`/solutions/${x.slug}`} className={ROW_LINK}>
                      <span className="min-w-0">
                        <span className="font-semibold text-slate-900 group-hover:text-gslt-700 transition-colors">
                          {SPACE_NAMES[x.slug].name}
                          <span className="ml-2 text-sm font-medium" style={{ color: s.category.text }}>{s.category.name}</span>
                        </span>
                        <span className="mt-0.5 block text-sm text-slate-500 break-keep"><NoBreak>{x.description}</NoBreak></span>
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-gslt-700 transition-colors" />
                    </Link>
                  </li>
                ))}
                {related.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className={ROW_LINK}>
                      <span className="min-w-0">
                        <span className="font-semibold text-slate-900 group-hover:text-gslt-700 transition-colors">{r.name}</span>
                        <span className="mt-0.5 block text-sm text-slate-500 break-keep"><NoBreak>{r.desc}</NoBreak></span>
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-gslt-700 transition-colors" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="rounded-3xl bg-slate-900 text-white p-8 md:p-12">
            <p className="text-2xl md:text-3xl font-bold tracking-[-0.03em] break-keep">{t.cta.title}</p>
            <p className="mt-3 max-w-[62ch] text-sm md:text-base text-white/70 break-keep leading-relaxed">{t.cta.body}</p>
            <Link href={inquiryHref(s.slug)} className={`mt-7 ${PILL} bg-gslt-500 text-slate-900 hover:bg-gslt-400`}>
              {s.name} 문의하기
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
