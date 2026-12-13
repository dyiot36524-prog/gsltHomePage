import Image from 'next/image';
import type { CSSProperties, ReactNode } from 'react';

/**
 * HTML로 다시 그린 제안서 장표(Figma 1280×720)의 공통 조각.
 * 좌표·색·글자 크기는 장표 값 그대로 쓴다 — 카드·목록·띠는 HTML로 흐르고, 그림은 SVG(viewBox = 장표 좌표)로 줄어든다.
 * 본보기: SmartMeetingRoom.tsx
 */

export const TEAL = '#0a7683';
export const INK = '#0e1519';
export const BODY = '#54626a';
/** 장표의 옅은 회색(#93a1a7)은 흰 바탕에서 글자 대비가 모자라 한 단계 진하게 — 글자에만 쓴다(선·점은 원래 색) */
export const MUTED = '#66757e';

/** 솔루션별 그림 조각 폴더(img/solutions/slides/<dir>/)에 묶인 경로와 SVG 그림 조각 */
export function slideAssets(dir: string) {
  const base = `/img/solutions/slides/${dir}/`;
  /** 이름만 주면 .svg, 확장자를 주면 그대로 */
  const src = (n: string) => base + (n.includes('.') ? n : `${n}.svg`);
  /** SVG 안의 그림 조각 — x·y·w·h는 장표 좌표 */
  function Pic({ n, x, y, w, h = w }: { n: string; x: number; y: number; w: number; h?: number }) {
    return <image href={src(n)} x={x} y={y} width={w} height={h} preserveAspectRatio="none" />;
  }
  return { src, Pic };
}

/** SVG 안의 글 — y는 장표 글 상자의 위끝(줄 높이 1.448), cy를 주면 그 높이가 글 가운데 */
export function Txt({ x, y = 0, cy, s, c, w = 700, a = 'start', children }: {
  x: number; y?: number; cy?: number; s: number; c: string; w?: number; a?: 'start' | 'middle' | 'end'; children: ReactNode;
}) {
  return (
    <text x={x} y={cy ?? y + s * 0.724} dominantBaseline="central" fontSize={s} fill={c} fontWeight={w} textAnchor={a}>
      {children}
    </text>
  );
}

/** 위·아래 모서리 둥글기가 다른 사각형(사람 몸통 등) SVG path */
export const torso = (x: number, y: number, w: number, h: number, t: number, b: number) =>
  `M${x + t} ${y}H${x + w - t}A${t} ${t} 0 0 1 ${x + w} ${y + t}V${y + h - b}A${b} ${b} 0 0 1 ${x + w - b} ${y + h}H${x + b}A${b} ${b} 0 0 1 ${x} ${y + h - b}V${y + t}A${t} ${t} 0 0 1 ${x + t} ${y}Z`;

/** 장표 밑 ※ 단서 */
export function Note({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`mt-6 text-xs break-keep ${className}`} style={{ color: MUTED }}>{children}</p>;
}

/** 휴대폰에서 옆으로 밀어 보는 그림 아래 안내 */
export function SwipeHint() {
  return <p aria-hidden="true" className="mt-1 text-xs sm:hidden" style={{ color: MUTED }}>옆으로 밀어 보기</p>;
}

/** 흰 알약 칩(ul 안의 li) — dot은 앞에 붙는 8px 점 그림 경로 */
export function Chip({ children, dot, strong }: { children: ReactNode; dot?: string; strong?: boolean }) {
  return (
    <li
      className={`inline-flex items-center gap-[5px] rounded-full border border-[#dce5e8] bg-white py-[3px] text-xs font-bold whitespace-nowrap ${dot ? 'pl-2 pr-[9px]' : strong ? 'px-[9px]' : 'px-2'}`}
      style={{ color: strong || dot ? INK : BODY }}
    >
      {dot ? <Image src={dot} alt="" width={8} height={8} /> : null}
      {children}
    </li>
  );
}

/** 그림자까지 든 SVG 조각을 감싼 상자 바깥으로 번지게 놓는다 — inset은 장표의 음수 inset 비율 [위, 오른쪽, 아래, 왼쪽] */
export function Bleed({ src, size, inset, className = '' }: { src: string; size: number; inset: [number, number, number, number]; className?: string }) {
  const [t, r, b, l] = inset;
  return (
    <Image
      src={src}
      alt=""
      width={Math.round(size * (1 + l + r))}
      height={Math.round(size * (1 + t + b))}
      className={`absolute max-w-none ${className}`}
      style={{ left: `${-l * 100}%`, top: `${-t * 100}%`, width: `${(1 + l + r) * 100}%`, height: `${(1 + t + b) * 100}%` }}
    />
  );
}

/** 옆으로 넓은 그림(설치 위치·평면도 등) — 휴대폰에서는 minWidth로 두고 옆으로 밀어 본다 */
export function Wide({ minWidth, children, className = '' }: { minWidth: number; children: ReactNode; className?: string }) {
  return (
    <>
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:overflow-visible sm:px-0 sm:pb-0">
        <div className={`min-w-(--mw) sm:min-w-0 ${className}`} style={{ '--mw': `${minWidth}px` } as CSSProperties}>{children}</div>
      </div>
      <SwipeHint />
    </>
  );
}
