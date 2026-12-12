'use client';

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';

/**
 * 움직이는 그림의 스위치. 화면에 처음 들어오면 .on(한 번 도는 등장)을 붙이고,
 * 보이는 동안만 data-play(되풀이 애니메이션)를 단다 — 화면 밖의 반복은 멈춘다.
 *
 * 둘 다 없을 때(스크립트 없음 · 모션 최소화)의 모습이 곧 정지 화면이다. 그래서 CSS는
 * '켜지기 전에 숨기기'를 .js-reveal 문서에서만 하고, 정지 상태를 그림의 대표 장면으로 그린다.
 */
export default function Live({
  as: Tag = 'div',
  className = '',
  style,
  children,
}: {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
      el.classList.add('on');
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('on');
          el.dataset.play = '';
        } else {
          delete el.dataset.play;
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}
