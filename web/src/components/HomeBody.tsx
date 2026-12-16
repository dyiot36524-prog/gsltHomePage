import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from '@/components/Icon';
import { SIOT_HOME } from '@/lib/site';
import { fmt, localePath, type Locale } from '@/i18n/config';
import { common, solutionsFor } from '@/i18n/messages/common';
import { home } from '@/i18n/messages/home';

/**
 * 히어로 다음에 이어지는 구축 분야 판.
 *
 * 처음에는 흰 지면에 긴 본문을 붙였다. 검색엔진이 홈을 읽을 근거는 생겼지만
 * 어두운 히어로 뒤에 흰 문서가 툭 붙어 보였고, 무엇보다 **읽히지 않는 글**이었다.
 * 방문자는 히어로에서 이미 무엇을 하는 회사인지 알았는데 같은 말을 문단으로 다시 읽는다.
 *
 * 다시 짰다. 문단 대신 **분야 카드**를 세운다. 카드 제목이 곧 이 회사가 잡히고 싶은
 * 검색어다 — 스마트오피스 구축, 커스텀 스마트빌딩, 무인 자동화, AI 빌딩(BMS) 같은 말이 h3로 서면 검색엔진에는
 * 문단 속에 묻힌 같은 단어보다 강한 신호가 되고, 사람에게는 훑기 좋은 목록이 된다.
 *
 * 키워드를 숨기지 않는다. 전부 화면에 보이고, 각 문장은 실제로 이 회사가 하는 일이다.
 * 지어낸 수치는 넣지 않는다.
 *
 * 글래스 테마(DESIGN.md '빛이 드는 유리')로 옮기며 어두운 바닥을 걷었다. 판 자체는 투명해 body의
 * 빛 웅덩이가 비치고, 카드는 glass, 솔루션 목록은 RecordList와 같은 glass-strong 그룹이다.
 * 시옷 띠만 어두운 판으로 남는다 — 흰 공식 로고와 어두운 대시보드 화면을 그대로 쓰는 문이라서다.
 * 글자색은 유리 판 위의 사다리를 따른다: 제목 slate-900 · 본문 slate-600 · 링크 gslt-700, slate-500은
 * 더 불투명한 glass-strong 목록 안에서만(globals.css 유리 판 설명). 시옷 띠(#0a0a0f) 글자는 예전 그대로다.
 *
 * 글자는 그 페이지 언어의 사전(messages/home)에서 — 여섯 분야(제목·설명·주소)도 거기 body.fields에 있다.
 * 링크는 localePath로 그 언어의 주소로 간다.
 */

export default function HomeBody({ locale }: { locale: Locale }) {
  const t = home[locale].body;
  const solutions = solutionsFor(locale);
  const newWindow = common[locale].header.newWindow;
  return (
    <section className="text-slate-900 px-4 sm:px-6 lg:px-8 pt-4 pb-20 md:pt-6 md:pb-28">
      <div className="max-w-6xl mx-auto">
        {/* 넓은 자간·대문자 흉내의 라벨 모양은 걷고(DESIGN.md) 글만 남긴다 — 이 판이 무엇인지 말하는 문구다. */}
        <p className="text-sm font-semibold text-gslt-700 mb-4">{t.eyebrow}</p>
        <h2 className="text-3xl md:text-5xl font-bold tracking-[-0.03em] leading-[1.15] break-keep">
          {t.title[0]}
          <br />
          {t.title[1]}
        </h2>
        <p className="mt-5 max-w-[62ch] text-base md:text-lg text-slate-600 leading-relaxed break-keep">
          {t.intro}
        </p>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* 카드가 곧 각 분야 전용 페이지(/solutions/*)로 가는 문이다. 검색어가 h3로 서 있는
              이 판에서 그 검색어를 깊게 다룬 페이지로 이어져야 검색엔진도 둘을 한 묶음으로 본다. */}
          {t.fields.map((f) => (
            <li key={f.href}>
              <Link
                href={localePath(locale, f.href)}
                className="glass group flex h-full flex-col rounded-2xl p-6 transition-[background-color,scale] duration-300 ease-out hover:bg-white/80 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gslt-600"
              >
                <h3 className="text-lg font-semibold text-slate-900 break-keep">{f.title}</h3>
                <p className="mt-3 text-sm text-slate-600 leading-[1.75] break-keep">{f.desc}</p>
                <span className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gslt-700">
                  {t.more}
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* 시옷으로 잇는 띠. 위 여섯 분야는 모두 시옷으로 운영한다(fields.ts의 product가 전부 시옷) —
            카드를 다 훑은 자리에서 그 공통분모를 로고와 실제 대시보드로 보여 주고 시옷 홈페이지로 보낸다.
            헤더 솔루션 패널의 시옷 카드와 같은 문법(공식 로고·대시보드·siothome 주황 단추)이다.
            밝은 유리 판들 사이에서 이 띠만 어두운 판으로 둔다 — 흰 로고와 어두운 대시보드가 그대로 산다.
            화면 이미지는 아래쪽이라 기본 지연 로딩으로 스크롤이 닿을 때 받는다. */}
        <a
          href={SIOT_HOME}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative mt-6 block overflow-hidden rounded-3xl bg-[#0a0a0f] text-white px-6 pt-8 pb-0 sm:px-10 sm:pt-10 lg:min-h-[23rem] lg:pb-10 shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_24px_48px_-20px_rgb(15_23_42/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gslt-600"
        >
          <span className="relative z-10 block lg:max-w-[26rem]">
            <Image
              src="/img/siot-home-logo-white.png"
              alt={t.siot.logoAlt}
              width={377}
              height={96}
              sizes="220px"
              className="h-11 md:h-14 w-auto"
            />
            <h3 className="mt-7 text-2xl md:text-[1.75rem] font-bold tracking-[-0.03em] leading-[1.3] text-white break-keep text-balance">
              {t.siot.title}
            </h3>
            <span className="mt-3 block text-base text-white/70 leading-relaxed break-keep">
              {fmt(t.siot.body, { lead: solutions[0].lead })}
            </span>
            <span className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-siothome-500 px-6 py-3 text-sm font-semibold text-slate-900 transition-[background-color,scale] duration-300 ease-out group-hover:bg-siothome-400 group-active:scale-[0.97]">
                {t.siot.cta}
                <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              <span className="text-sm font-medium text-white/55">siot-home.gslt.kr</span>
              <span className="sr-only">{newWindow}</span>
            </span>
          </span>

          {/* 휴대폰·태블릿: 글 아래로 흘러 카드 바닥과 오른쪽 밖으로 잘린다. lg부터: 오른쪽에 걸려 위·왼쪽만 보인다.
              옆으로 거는 것을 md(768)부터 하면 화면이 제목 밑으로 파고들어 글자가 대시보드 위에 얹혔다. */}
          <span
            aria-hidden="true"
            className="pointer-events-none relative mt-8 -mr-10 sm:-mr-16 block overflow-hidden rounded-tl-xl shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/10 transition-transform duration-700 ease-out group-hover:-translate-x-2 group-hover:-translate-y-1.5 motion-reduce:transition-none lg:absolute lg:mt-0 lg:mr-0 lg:-right-16 lg:top-12 lg:w-[38rem] lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]"
          >
            <Image
              src="/img/siot-home-dashboard.webp"
              alt=""
              width={1440}
              height={1000}
              sizes="(min-width: 1024px) 608px, 100vw"
              className="block h-auto w-full"
            />
          </span>
        </a>

        {/* 솔루션으로 가는 내부 링크. 히어로에서 목록을 뺐으므로 여기가 홈의 유일한 경로다.
            목록은 RecordList와 같은 그룹 문법(흰 유리 한 장 + 가는 괘선 + 행 hover)이다. */}
        <ul className="mt-16 glass-strong rounded-3xl overflow-hidden divide-y divide-slate-900/[0.07]">
          {solutions.map((s) => (
            <li key={s.href}>
              <Link
                href={localePath(locale, s.href)}
                className="group grid grid-cols-[1fr_auto] md:grid-cols-[11rem_1fr_auto] gap-x-6 gap-y-1.5 items-start py-5 px-5 md:px-8 transition-colors duration-300 hover:bg-white/80 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gslt-600"
              >
                {/* 외국어 판은 이름이 곧 영문 이름(SIOT)이라 옆에 다시 적지 않는다(SolutionsMenu와 같다). */}
                <span className="font-semibold text-slate-900 group-hover:text-gslt-700 transition-colors">
                  {s.name}
                  {locale === 'ko' ? <span className="ml-2 text-sm font-medium text-slate-500">{s.en}</span> : null}
                </span>
                <span className="col-span-2 md:col-span-1 md:col-start-2 text-sm text-slate-600 leading-relaxed break-keep">
                  {s.desc}
                </span>
                <ArrowUpRight className="col-start-2 md:col-start-3 row-start-1 w-5 h-5 shrink-0 text-slate-400 group-hover:text-gslt-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
