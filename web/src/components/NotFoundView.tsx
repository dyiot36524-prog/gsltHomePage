import Link from 'next/link';
import { localePath, type Locale } from '@/i18n/config';
import { common } from '@/i18n/messages/common';

/**
 * 404 화면 — app/(ko)/not-found(한국어)와 app/[lang]/not-found(영어·중국어·일본어)가 함께 쓴다.
 * 바탕은 body의 빛 웅덩이 그대로 두고(섹션 색을 깔지 않는다), 가운데 흰 유리 판 한 장에 담는다.
 */
export default function NotFoundView({ locale }: { locale: Locale }) {
  const t = common[locale].notFound;
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-16 text-center">
      <div className="glass-strong rounded-3xl w-full max-w-lg px-6 py-12 sm:px-12 sm:py-14">
        {/* 제목 뒤에 깔리는 워터마크. 1.2:1 남짓이라 읽히는 글자가 아니고, 같은 뜻은 아래 h1이
            온전한 대비로 지고 있다. 보조기기에서도 장식으로 취급해 두 경험을 맞춘다. */}
        <p
          aria-hidden="true"
          className="text-[6rem] md:text-[8rem] font-bold leading-none tracking-[-0.05em] text-slate-900/[0.07] select-none"
        >
          404
        </p>
        <h1 className="text-2xl md:text-3xl font-bold tracking-[-0.03em] text-slate-900 break-keep text-balance mb-3 -mt-6">
          {t.title}
        </h1>
        <p className="text-slate-500 break-keep mb-10">{t.body}</p>
        <Link
          href={localePath(locale, '/')}
          className="inline-flex items-center px-7 py-3.5 rounded-full bg-gslt-500 hover:bg-gslt-400 text-slate-900 font-semibold text-sm transition-[background-color,transform] duration-200 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gslt-700"
        >
          {t.home}
        </Link>
        {/* 홈으로 돌려보내는 것만으로는 원래 찾던 것에 닿지 못한다 — 사람에게 묻는 길을 하나 남긴다.
            유리 판 안이라 보조 알약은 유리를 겹치지 않고 옅은 면으로 둔다. */}
        <p className="mt-3 text-sm">
          <Link
            href={localePath(locale, '/contact')}
            className="inline-flex items-center px-6 py-3 rounded-full bg-slate-900/[0.05] hover:bg-slate-900/[0.08] text-slate-700 font-medium transition-[background-color,transform] duration-200 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gslt-700"
          >
            {t.contact}
          </Link>
        </p>
      </div>
    </main>
  );
}
