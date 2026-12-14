'use client';

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/**
 * 데스크톱(lg↑)에서 장표 본문을 Figma 본문 폭(dw, 1280 장표면 1142px)으로 짜고 틀 안쪽 폭에 맞게 zoom으로 줄인다.
 * Figma px 그대로 쓴 글자·여백이 장표와 같은 비율이 되어 줄바꿈·높이가 Figma와 같아진다. 휴대폰·태블릿은 그대로(세로로 쌓는 배치).
 * k의 처음 값은 1152px↑ 화면(틀 1088px) 기준 — 서버 그림에서도 맞고, 그보다 좁은 lg 화면은 화면에 뜬 뒤 재서 맞춘다.
 */
export default function SlideFit({ dw, k, className, children }: { dw: number; k: number; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      const cs = getComputedStyle(box);
      const inner = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      el.style.setProperty('--k', String(inner / dw));
    };
    fit(); // 그리기 전에 한 번 — 관찰 콜백은 렌더 단계에 오므로 늦거나(숨은 창) 한 프레임 어긋난다
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [dw]);
  return (
    <div ref={ref} className={`lg:w-(--dw) lg:[zoom:var(--k)] ${className}`} style={{ '--dw': `${dw}px`, '--k': k } as CSSProperties}>
      {children}
    </div>
  );
}
