import Link from 'next/link';
import type { ReactNode } from 'react';
import { NoBreak } from '@/lib/nobreak';

/**
 * 목록 페이지 머리.
 * 제목 위에 작은 라벨(아이브로)을 두지 않는다 — 제목이 스스로 버틴다.
 * 대신 오른쪽에 총 기록 수를 둬서, 이 페이지가 무엇을 얼마나 담고 있는지를 먼저 알린다.
 */
export default function PageHead({
  title,
  lead,
  count,
  totalTemplate = '총 {n}건',
  children,
}: {
  title: string;
  lead: string;
  count?: number;
  /** 총 건수 문구. {n}에 숫자가 굵게 들어간다. 외국어 페이지는 common[locale].list.total을 넘긴다. */
  totalTemplate?: string;
  /** 필터 등 제목 아래 붙는 조작 영역 */
  children?: ReactNode;
}) {
  return (
    <div className="pt-16 md:pt-24 pb-10 md:pb-14">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-6">
        {/* text-balance: 두 줄로 넘어갈 때 마지막 줄에 어절 하나만 남지 않게 줄 길이를 고르게 맞춘다
            ('휴게실 예약 · 재실 / 현황판' → '휴게실 예약 · / 재실 현황판'). 제목도 NoBreak로 그린다 —
            balance만 주면 '휴게실 예약 / · 재실 현황판'처럼 '·'가 줄 첫머리로 내려갔다. */}
        <h1 className="text-4xl md:text-6xl font-bold tracking-[-0.035em] break-keep text-balance text-slate-900">
          <NoBreak>{title}</NoBreak>
        </h1>
        {typeof count === 'number' ? (
          <p className="shrink-0 text-sm text-slate-600 tabular-nums sm:pb-2">
            {totalTemplate.split('{n}').map((part, i) =>
              i ? (
                <span key={i}>
                  <span className="font-bold text-slate-900">{count}</span>
                  {part}
                </span>
              ) : (
                part
              ),
            )}
          </p>
        ) : null}
      </div>
      {/* 리드도 NoBreak로 그린다 — '·'가 줄 첫머리에 오거나 전화번호가 하이픈 뒤에서 갈리지 않게. */}
      <p className="text-lg text-slate-600 leading-relaxed break-keep max-w-[62ch]">
        <NoBreak>{lead}</NoBreak>
      </p>
      {children ? <div className="mt-10">{children}</div> : null}
    </div>
  );
}

/**
 * 필터. 알약 칩 대신 밑줄 텍스트 버튼 — 기록부의 표머리와 같은 결로 읽힌다.
 * URL 쿼리로 동작해 서버에서 걸러지고, 링크를 공유하면 그 상태가 그대로 열린다.
 */
export function FilterBar({
  items,
  current,
  basePath,
  param = 'type',
  label = '목록 필터',
}: {
  items: { value: string; label: string; count: number }[];
  current: string;
  basePath: string;
  param?: string;
  /** 필터 묶음의 이름(낭독용). 외국어 페이지는 common[locale].list.filter를 넘긴다. */
  label?: string;
}) {
  // 값이 있는 갈래가 하나뿐이면 '전체'와 결과가 같아 컨트롤이 둘 다 무의미해진다.
  const usable = items.filter((it) => it.count > 0 || it.value === current);
  if (usable.filter((it) => it.value !== 'all').length < 2) return null;

  return (
    <nav className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[1.25rem] glass-tray text-sm" aria-label={label}>
      {usable.map((it) => {
        const on = it.value === current;
        const href = it.value === 'all' ? basePath : `${basePath}?${param}=${encodeURIComponent(it.value)}`;
        // aria-current는 URL을 바꿔 '지금 보고 있는 목록'을 표현하므로 page가 정확한 값이다.
        // true도 유효하지만 "현재 항목"이라는 뜻만 남고 무엇의 현재인지가 빠진다.
        return (
          <Link
            key={it.value}
            href={href}
            aria-current={on ? 'page' : undefined}
            className={`inline-flex items-baseline gap-1.5 px-4 py-2 rounded-full transition-[background-color,box-shadow,color] duration-200 ${
              on
                ? 'bg-white text-slate-900 font-semibold shadow-[0_3px_8px_rgb(0_0_0/0.12),0_3px_1px_rgb(0_0_0/0.04)]'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            {it.label}
            {/* 건수는 0.75rem 본문 글자다. gslt-600은 흰 바탕 3.66:1이라 아이콘·큰 글자 전용이므로
                (DESIGN.md '대비 사다리는 바탕을 따른다') 한 단계 내린 gslt-700(5.30:1)을 쓴다. */}
            <span className={`text-xs tabular-nums ${on ? 'text-gslt-700' : 'text-slate-600'}`}>
              {it.count}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
