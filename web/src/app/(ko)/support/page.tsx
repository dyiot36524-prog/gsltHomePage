import type { Metadata } from 'next';
import { pageSeo } from '@/lib/seo';
import { jsonLd, breadcrumbSchema } from '@/lib/schema';
import { Fragment } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHead from '@/components/PageHead';
import { ArrowRight, ArrowUpRight } from '@/components/Icon';
import { NoBreak } from '@/lib/nobreak';
import { COMPANY } from '@/lib/site';
import { localePath } from '@/i18n/config';
import { getLocale } from '@/i18n/server';
import { common, telHref } from '@/i18n/messages/common';
import { support } from '@/i18n/messages/support';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = support[locale];
  return pageSeo({ locale, title: t.meta.title, description: t.meta.description, path: '/support' });
}

/**
 * 연락 수단 한 줄. 왼쪽에 항목 이름, 오른쪽에 값이 서는 표 구조다. 행은 유리 판 안쪽 여백(px)을 직접 갖는다 —
 * 280px에서도 'gs7078103107@' 덩어리가 칸 안에 들도록 휴대폰은 px-4로 줄인다.
 * 전화·이메일은 사이트 밖(전화 앱·메일 앱)으로 넘어가므로 ArrowUpRight를 붙이고,
 * 이 글리프가 '여기서 나간다'를 혼자 말하므로 slate-500(4.76:1)로 둔다.
 *
 * 값은 정해 둔 자리(<wbr/>)에서만 줄을 바꾼다. 이메일은 @ 뒤, 전화번호는 하이픈 뒤다. 마지막
 * 덩어리와 화살표는 한 줄로 묶는다. 예전에는 링크가 inline-flex에 break-all이라 'gmail.co / m'처럼
 * 글자 단위로 끊기고 화살표가 행 오른쪽 끝으로 밀려났다. 전화번호를 통째로 한 덩어리로 묶었더니
 * 280px 폭에서 18px '070-4659-4804'+화살표가 칸보다 넓어 페이지가 옆으로 밀렸다.
 * 그래서 sm 미만은 16px로 내리고, 그래도 모자라면 '070-4659-' 뒤에서 넘긴다 — 번호 덩어리가
 * 갈릴 뿐 숫자 중간은 끊기지 않는다.
 * 링크는 inline-block에 줄 높이 28px(leading-7)로 둔다. 그냥 inline이면 누를 수 있는 높이가 글자
 * 높이(16px 글씨에서 19px)뿐이라, inline-flex였을 때의 28px보다 작아졌다. inline-block 안에서도
 * <wbr/> 자리에서 줄이 바뀌고, 폭은 칸을 넘지 않는다.
 * 링크가 없는 값(주소)은 NoBreak로 그려 '3차 501호' 같은 끝부분이 갈라지지 않게 한다.
 * 외국어 판의 번호(+82-70-4659-4804)도 같은 규칙으로 하이픈 뒤에서만 넘긴다.
 */
function ContactRow({
  term,
  href,
  value,
  note,
}: {
  term: string;
  href?: string;
  value: string;
  note?: string;
}) {
  // '070-4659-4804' → ['070', '4659'] + '4804', 'a@b.com' → ['a'] + 'b.com'.
  const sep = value.includes('@') ? '@' : '-';
  const heads = value.split(sep);
  const tail = heads.pop();
  return (
    <div className="grid grid-cols-[4.5rem_1fr] min-[300px]:grid-cols-[5rem_1fr] md:grid-cols-[7.5rem_1fr] gap-x-4 min-[300px]:gap-x-5 md:gap-x-6 py-6 px-4 sm:px-6 md:px-8">
      <dt className="text-sm text-slate-500 pt-1">{term}</dt>
      <dd className="min-w-0">
        {href ? (
          <a
            href={href}
            className="group inline-block text-base sm:text-lg md:text-xl leading-7 font-semibold text-slate-900 tabular-nums transition-colors duration-300 hover:text-gslt-700"
          >
            {heads.map((h, i) => (
              <Fragment key={i}>
                {h}
                {sep}
                <wbr />
              </Fragment>
            ))}
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              {tail}
              <ArrowUpRight className="w-5 h-5 shrink-0 text-slate-500 transition-all duration-300 group-hover:text-gslt-700 group-hover:translate-x-0.5" />
            </span>
          </a>
        ) : (
          <p className="text-slate-700 leading-relaxed break-keep">
            <NoBreak>{value}</NoBreak>
          </p>
        )}
        {note ? <p className="mt-1.5 text-sm text-slate-500 tabular-nums">{note}</p> : null}
      </dd>
    </div>
  );
}

export default async function SupportPage() {
  const locale = await getLocale();
  const t = support[locale];
  const c = common[locale];
  return (
    <>
      {/* 검색 결과의 경로 표시와 AI의 사이트 구조 이해에 함께 쓰인다. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbSchema([
              { name: c.nav.home, path: localePath(locale, '/') },
              { name: t.title, path: localePath(locale, '/support') },
            ]),
          ),
        }}
      />
      <Header />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageHead title={t.title} lead={t.lead} />

        {/* 연락처 표도 컨테이너를 가로지른다. 뉴스·자료실·FAQ와 같은 자다 —
            이 페이지만 오른쪽이 비어 다른 사이트처럼 보였다. */}
        <section>
          <h2 className="text-sm font-semibold text-slate-900 mb-3 px-1">{t.contacts}</h2>
          {/* 연락처는 흰 유리 한 장에 묶고 행 사이만 가는 괘선으로 나눈다(Record 목록과 같은 그룹 문법). */}
          <dl className="glass-strong rounded-3xl divide-y divide-slate-900/[0.07]">
            {/* 보이는 번호·주소는 그 언어의 표기다. tel: 링크는 외국어 판에서 국제 형식이다(telHref). */}
            <ContactRow term={t.phone} href={telHref(locale, `tel:${COMPANY.tel}`)} value={c.company.tel} note={t.phoneNote} />
            <ContactRow
              term={t.email}
              href={`mailto:${COMPANY.email}`}
              value={COMPANY.email}
              note={t.emailNote}
            />
            <ContactRow term={t.address} value={c.company.address} />
          </dl>
        </section>

        <aside className="mt-16 rounded-3xl bg-slate-900 text-white p-8 md:p-12">
          <p className="text-xl md:text-3xl font-bold tracking-[-0.03em] break-keep mb-2">{t.cta.title}</p>
          <p className="max-w-[62ch] text-white/60 break-keep mb-7">{t.cta.body}</p>
          <Link
            href={localePath(locale, '/contact')}
            className="group inline-flex items-center gap-2 rounded-full bg-gslt-500 hover:bg-gslt-400 text-slate-900 px-6 py-3 text-sm font-semibold active:scale-[0.97] transition-[background-color,transform] duration-200 ease-out"
          >
            {t.cta.button}
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </aside>
      </main>
      <Footer />
    </>
  );
}
