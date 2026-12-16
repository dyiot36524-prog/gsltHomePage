'use client';

import { useEffect, useRef } from 'react';
import Chat from '@/components/Chat';
import type { Locale } from '@/i18n/config';
import type { HomeMessages } from '@/i18n/messages/home';
import type { ChatMessages } from '@/i18n/messages/chat';

/**
 * 히어로 — 스크롤에 따라 재생되는 스마트빌딩 필름.
 *
 * #hero-track이 스크롤 구간을 만들고 .hero-stage가 그 안에 sticky로 고정된다.
 * 스크롤 진행도(0~1) 하나를 잡아 영상 currentTime과 텍스트 리빌을 함께 몰아준다.
 *
 * 영상은 짧은 GOP(-g 12, 30fps라 0.4초마다 키프레임)로 인코딩돼 있다. 예전에는 전 프레임을
 * 키프레임(-g 1)으로 두었는데, 그러면 10초짜리가 2560에서 14.2MB(12Mbps)까지 부풀어
 * 회선이 느린 곳에서는 스크롤해도 영상이 따라오지 못했다. 짧은 GOP로 바꿔 8.0MB로 줄이면서
 * 오히려 화질은 올라갔다(마스터 대비 SSIM 0.9752 → 0.9756). 탐색 시 최대 11프레임을
 * 더 디코딩하지만 H.264에서는 밀리초 단위다.
 *
 * 클라이언트 컴포넌트지만 마크업은 서버에서도 렌더되므로 크롤러는 헤드라인·본문을 그대로 본다.
 * 초기 은닉은 layout의 인라인 스크립트가 붙이는 .js-hero 클래스가 담당한다 —
 * 마운트 후 숨기면 텍스트가 한 번 번쩍이기 때문이다.
 *
 * 글자는 서버 부모(app/(ko)/page)가 그 언어의 사전 조각으로 넘긴다(home.hero · chat.ui).
 */

/** navigator.connection — 표준 DOM 타입에 없어 필요한 필드만 좁혀 받는다 */
type NetworkInfo = { saveData?: boolean; effectiveType?: string };

type Line = HomeMessages['hero']['title']['lines'][number];

/** 헤드라인 한 줄. 강조는 줄 전체가 아니라 accent 말에만 준다(한국어는 '딱 맞춘' 네 글자). */
function TitleLine({ pre, accent, post }: Line) {
  return (
    <>
      {pre}
      {accent ? <span className="text-gslt-400">{accent}</span> : null}
      {post || null}
    </>
  );
}

export default function Hero({
  t,
  chat,
  locale,
  tel,
  newWindow,
}: {
  t: HomeMessages['hero'];
  /** 상담판(Chat)의 글자 — 그대로 넘긴다. */
  chat: ChatMessages['ui'];
  locale: Locale;
  /** 회사 전화(common[locale].company.tel). */
  tel: string;
  /** 낭독용 '(새 창)'(common[locale].header.newWindow). */
  newWindow: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const kickerRef = useRef<HTMLSpanElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const hdRef = useRef<HTMLVideoElement>(null);
  /** 대화 중에는 스크롤이 흔들려도 상담판을 붙잡는다. ref로 두는 이유는 paint()가
      매 프레임 도는 rAF 루프 안에 있어 리렌더를 유발하면 안 되기 때문이다. */
  const engagedRef = useRef(false);
  /** 첫 메시지가 나가면 무대에 .hero-chatting을 건다. 헤드라인·설명이 스르르 물러나고
      상담판이 넓어지는 연출은 전부 CSS 전환이 진다 — JS는 클래스 하나만 바꾼다. */
  const chattingRef = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!track || !stage || !video) return;

    const veil = veilRef.current;
    const cue = cueRef.current;

    // ─── 영상 전체를 따로 받아, 스크럽을 네트워크에서 떼어낸다 ───
    // 스크럽은 매 프레임 currentTime을 바꾼다. 그때마다 브라우저는 진행 중이던 순차
    // 다운로드를 버리고 그 지점의 range를 새로 요청한다. 그래서 "진입하자마자 스크롤"하면
    // 버퍼가 0.35초에서 영원히 자라지 않고 탐색이 매번 네트워크로 나가 영상이 멈춘 것처럼
    // 보인다. 가만히 두면 1초 만에 9.93초가 차는 것과 정반대다 — 스크롤이 버퍼링을 스스로 막는다.
    // (배포본 실측: 대기 후 스크롤 = 버퍼 9.93s·탐색 15~26ms / 진입 직후 스크롤 = 버퍼 0.35s)
    //
    // 그래서 video 요소의 로딩에 맡기지 않고 fetch로 파일 전체를 따로 받는다. 이 다운로드는
    // 사용자가 아무리 스크럽해도 중단되지 않는다. 다 받은 파일만 Blob URL로 물려, 모든 탐색이
    // 메모리에서 끝난다(아래 '가벼운 영상 먼저' 참고).
    const controller = new AbortController();
    const hd = hdRef.current;
    /** 지금 스크럽하는 요소. 가벼운 영상을 물린 video에서, 선명한 영상이 준비되면 hd로 넘어간다. */
    let active: HTMLVideoElement = video;
    /** active의 파일이 메모리에 통째로 올라와 있는가. **아니면 탐색하지 않는다** — 네트워크로 나가는
        탐색 하나하나가 곧 끊김이다. 그동안 영상은 첫 장면(poster)에 머문다. */
    let memoryBacked = false;
    const blobs: string[] = [];

    const conn = (navigator as Navigator & { connection?: NetworkInfo }).connection;
    const stingy =
      conn?.saveData === true || conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g';

    /* ── 끊김 없는 스크럽: 가벼운 영상 먼저, 선명한 영상은 뒤에서 ──
       예전에는 원본(3~8MB)을 다 받을 때까지 전체 화면 로딩으로 막아 세웠다. 4G 데스크톱에서는
       6초를 세워 두고도 절반도 못 받은 채 열려, 결국 네트워크 탐색으로 끊겼다(2026-12 실측).
       지금은 같은 장면을 작게 다시 뽑은 가벼운 영상(640px 0.9MB · 854px 1.0MB, 15fps)을 먼저
       통째로 받아(4G 약 1초) 그것으로 스크럽하고, 원본은 뒤에서 받아 다 오면 두 번째 요소에 물려
       지금 장면에 맞춘 뒤 드러낸다. 처음 몇 초는 덜 선명하지만 어느 순간에도 끊기지 않는다.
       데이터 절약·2G에서는 가벼운 영상으로 끝낸다. */
    const LITE = window.matchMedia('(max-width: 767px)').matches
      ? '/img/hero-v3-lite-640.mp4'
      : '/img/hero-v3-lite-854.mp4';
    // <source>의 media 조건을 브라우저와 같은 규칙(위에서부터 처음 맞는 것)으로 고른다
    const full = [...video.querySelectorAll('source')].find((s) => !s.media || window.matchMedia(s.media).matches)?.src;

    const toUrl = (b: Blob) => {
      const blobUrl = URL.createObjectURL(b);
      blobs.push(blobUrl);
      return blobUrl;
    };
    const fetchWhole = async (url: string) => {
      // 우선순위를 낮추지 않는다. 이 영상이 곧 첫 화면의 내용이다.
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return toUrl(await res.blob());
    };
    /** 가벼운 영상. RootDocument의 첫 스크립트가 HTML을 읽는 순간 받기 시작해 둔 것을 이어 쓴다 —
        하이드레이션(4G 약 0.9초)까지 기다리면 그 뒤 Next의 페이지 미리받기 15건과 대역폭을 다툰다.
        (<link rel=preload>를 fetch로 이어 쓰는 방식은 하이드레이션 중 끊겨 'Failed to fetch'가 났다.) */
    const getLite = async () => {
      const boot = (window as Window & { __heroLite?: { url: string; blob: Promise<Blob> } }).__heroLite;
      if (boot?.url === LITE) {
        try {
          return toUrl(await boot.blob);
        } catch { /* 아래에서 직접 받는다 */ }
      }
      return fetchWhole(LITE).catch(() => fetchWhole(LITE)).catch(() => '');
    };
    /** el에 메모리의 파일을 물리고 메타데이터가 오면 끝난다. src는 <source> 목록보다 우선한다. */
    const attach = (el: HTMLVideoElement, url: string) =>
      new Promise<void>((resolve) => {
        el.addEventListener('loadedmetadata', () => resolve(), { once: true });
        el.src = url;
        el.load();
      });
    const seekTo = (el: HTMLVideoElement, t: number) =>
      new Promise<void>((resolve) => {
        el.addEventListener('seeked', () => resolve(), { once: true });
        el.currentTime = t;
      });

    const loadAll = async () => {
      try {
        // 1) 가벼운 영상. 실패하면 원본으로 바로 간다(오는 동안은 첫 장면에 머문다).
        const lite = await getLite();
        if (disposed) return;
        if (lite) {
          await attach(video, lite);
          if (disposed) return;
          duration = video.duration;
          memoryBacked = true;
          kick();
          if (stingy || !hd) return;
        }
        if (!full) return;
        // 2) 원본. 같은 요소의 src를 바꾸면 리셋되며 첫 장면이 한 번 비친다 — 그래서 뒤에 숨긴
        //    두 번째 요소에 물리고, 지금 스크롤 위치의 장면으로 맞춘 뒤에 드러낸다.
        const hdUrl = await fetchWhole(full);
        if (disposed) return;
        const el = lite && hd ? hd : video;
        await attach(el, hdUrl);
        if (disposed) return;
        duration = el.duration;
        // 맞추는 사이에도 스크롤은 움직인다. 맞춘 장면과 지금 장면이 거의 같아질 때까지 다시 맞춘다.
        for (let i = 0; i < 6; i++) {
          const t = vt;
          await seekTo(el, t);
          if (disposed) return;
          if (Math.abs(vt - t) < 0.02) break;
        }
        active = el;
        if (el === hd) hd.style.opacity = '1';
        memoryBacked = true;
        kick();
      } catch {
        /* 중단·실패 — 가벼운 영상(없으면 첫 장면)으로 남는다. 네트워크 탐색으로 돌아가지 않는다. */
      }
    };

    // 모션 최소화 설정: 스크럽 없이 마지막 장면 + 텍스트를 즉시 노출
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('hero-static');
      const toEnd = () => {
        try {
          video.currentTime = Math.max(0, video.duration - 0.05);
        } catch { /* 탐색 실패 무시 */ }
      };
      // 마크업은 preload="none"이다(가벼운 영상과 대역폭을 다투지 않게). 여기서는 메타데이터를 직접 청한다.
      video.addEventListener('loadedmetadata', toEnd, { once: true });
      video.preload = 'metadata';
      video.load();
      // 모션 최소화에서는 스크럽이 없으니 파일을 통째로 받을 이유도 없다.
      return () => {
        controller.abort();
        video.removeEventListener('loadedmetadata', toEnd);
        document.documentElement.classList.remove('hero-static');
      };
    }

    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    const SCRUB_END = 0.6; // 필름 구간 안에서 영상이 끝까지 재생되는 지점

    let duration = 0;

    const fade = (el: HTMLElement | null, t: number, dist: number) => {
      if (!el) return;
      const e = easeOut(t);
      el.style.setProperty('--o', e.toFixed(3));
      el.style.setProperty('--y', `${((1 - e) * dist).toFixed(1)}px`);
    };

    const maskUp = (el: HTMLElement | null, t: number) => {
      if (!el) return;
      el.style.setProperty('--y', `${((1 - easeOut(t)) * 110).toFixed(1)}%`);
    };

    /** 스크롤 진행도 p에 해당하는 영상 시각 */
    const timeAt = (p: number) => Math.min(duration - 0.03, seg(p, 0, SCRUB_END) * duration);

    /** 요소에 요청한 영상 시각. 가벼운 영상이 오기 전에 이미 스크롤했다면 0(첫 장면)에서 멀리 떨어져 있다. */
    let vt = 0;
    /** 멀리 떨어진 장면으로 따라붙는 중 — 끝날 때까지 루프를 세우지 않는다 */
    let catching = false;

    const paint = (p: number) => {
      if (duration && memoryBacked) {
        const t = timeAt(p);
        // 한 번에 뛰면 장면이 툭 끊겨 보인다. 0.5초 넘게 떨어져 있으면 빨리감기처럼 따라붙는다(약 0.1초).
        catching = Math.abs(t - vt) > 0.5;
        vt = catching ? vt + (t - vt) * 0.25 : t;
        // 미세한 차이까지 대입하면 탐색이 밀리므로 임계값을 둔다(메모리 탐색은 15~26ms 실측).
        if (Math.abs(active.currentTime - vt) > 0.01) {
          try {
            active.currentTime = vt;
          } catch { /* 탐색 실패 무시 */ }
        }
      }

      if (veil) veil.style.opacity = seg(p, 0.3, 0.6).toFixed(3);
      if (cue) cue.style.opacity = (1 - seg(p, 0.02, 0.14)).toFixed(3);

      // 조건절 → 결론 두 줄 → 설명 순으로 조금씩 어긋나게 올라온다
      maskUp(kickerRef.current, seg(p, 0.32, 0.5));
      maskUp(line1Ref.current, seg(p, 0.38, 0.58));
      maskUp(line2Ref.current, seg(p, 0.44, 0.64));
      fade(descRef.current, seg(p, 0.52, 0.68), 22);

      // 상담판은 헤드라인·설명에 이어 같은 리듬으로 올라온다. 예전에는 솔루션 링크 세 줄이
      // 이 자리를 썼는데, 그 목록을 빼고 상담을 바로 놓았다 — 히어로가 무엇을 하는 회사인지
      // 말한 직후의 질문은 늘 "우리 공간에도 되나"이고, 그 질문을 받는 자리가 여기다.
      //
      // 대화 중에는 스크롤이 흔들려도 붙잡는다. 필름 앞쪽으로 충분히 되돌아가면 놓아준다.
      if (engagedRef.current && p < 0.5) engagedRef.current = false;
      const reveal = engagedRef.current ? 1 : easeOut(seg(p, 0.56, 0.78));
      const chat = chatRef.current;
      if (chat) {
        chat.style.setProperty('--o', reveal.toFixed(3));
        chat.style.setProperty('--y', `${((1 - reveal) * 18).toFixed(1)}px`);
        chat.style.pointerEvents = reveal > 0.9 ? '' : 'none';
        chat.setAttribute('aria-hidden', reveal > 0.9 ? 'false' : 'true');
      }
      // 상담판이 드러나는 만큼 화면을 눌러 준다. 필름용 veil은 아래에서 위로 옅어지는
      // 그라디언트라 화면 중단이 밝게 남는데, 상담판은 그 높이까지 글자를 올린다.
      if (dimRef.current) dimRef.current.style.opacity = (reveal * 0.85).toFixed(3);
    };

    let target = 0;
    let current = 0;
    let raf = 0;
    let settled = 0;
    let disposed = false;

    const measure = () => {
      const span = track.offsetHeight - stage.offsetHeight;
      if (span <= 0) return 0;
      return clamp01(-track.getBoundingClientRect().top / span);
    };

    const frame = () => {
      if (disposed) return;
      const delta = target - current;
      if (Math.abs(delta) < 0.0006) {
        current = target;
        settled++;
      } else {
        current += delta * 0.2; // 살짝 뒤따라오게 해 탐색 요청이 몰리지 않도록
        settled = 0;
      }
      paint(current);
      const halting = settled > 3 && !catching;
      raf = halting ? 0 : requestAnimationFrame(frame);
    };

    const kick = () => {
      if (disposed) return;
      target = measure();
      settled = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // 페이지 load를 기다리지 않는다 — 그 사이에 사용자가 이미 스크롤을 시작해 버린다.
    loadAll();

    // iOS는 사용자 제스처 안에서 한 번 재생을 거쳐야 탐색이 안정적으로 먹는다
    const prime = () => {
      for (const el of [video, hd]) {
        if (!el) continue;
        const played = el.play();
        if (played && played.then) played.then(() => el.pause()).catch(() => {});
        else {
          try {
            el.pause();
          } catch { /* 무시 */ }
        }
      }
    };
    window.addEventListener('touchstart', prime, { once: true, passive: true });
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);

    current = target = measure();
    paint(current);

    return () => {
      disposed = true;
      controller.abort();
      // Blob URL을 놓아주지 않으면 영상 크기만큼(1~10MB) 메모리가 그대로 남는다.
      blobs.forEach((u) => URL.revokeObjectURL(u));
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('touchstart', prime);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
    };
  }, []);

  // ─── 히어로가 끝났음을 문서에 알린다 ───
  // 홈 헤더는 영상 위에 겹쳐 뜨느라 바탕이 투명하다(Header의 overlay). 무대가 걷힌 뒤에도 그대로면
  // 구축 분야 판·푸터의 글자가 헤더 글자와 겹친다. 무대가 풀리는 순간 <html>에 .hero-ended를 걸면
  // 헤더가 그걸 보고 어두운 바탕을 깐다. 헤더는 서버 컴포넌트라 스스로 스크롤을 볼 수 없어,
  // 무대를 쥔 이쪽이 신호를 낸다(.hero-static과 같은 자리).
  // 스크럽 루프(위 effect)와 따로 두는 건 모션 최소화에서도 돌아야 해서다 — 그쪽은 일찍 돌아간다.
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    const root = document.documentElement;

    const sync = () => {
      const t = track.getBoundingClientRect();
      const s = stage.getBoundingClientRect();
      // '맨 위로' 버튼(ScrollTop)과 같은 판정이다. 트랙 바닥이 무대 바닥보다 아래면 무대가 아직
      // 붙어 있다. 둘이 같은 순간에 바뀌어야 버튼만 뜨고 헤더는 투명한 틈이 생기지 않는다.
      const pinned = t.bottom - s.bottom > 1;
      // 모션 최소화(.hero-static)에서는 무대가 sticky가 아니라 위 판정이 처음부터 '풀림'이다.
      // 그대로 쓰면 첫 화면부터 헤더가 바탕을 깐다. 그때는 무대가 위로 밀려나기 시작한 뒤부터 끝으로 본다 —
      // 무대가 붙지 않으니 그때부터 헤드라인·상담판 글자가 헤더 밑으로 들어간다. '맨 위로' 버튼은 이 모드에서
      // 600px부터 뜨므로 헤더가 먼저 바뀐다.
      const sticky = getComputedStyle(stage).position === 'sticky';
      root.classList.toggle('hero-ended', !pinned && (sticky || s.top < 0));
    };

    sync();
    window.addEventListener('scroll', sync, { passive: true });
    // 회전·주소창으로 화면 높이가 바뀌면 트랙 길이와 무대 높이도 바뀐다
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      // 다른 페이지로 가면 신호를 거둔다. 그쪽 헤더는 흰 헤더라 상관없지만 남겨 둘 이유가 없다.
      root.classList.remove('hero-ended');
    };
  }, []);

  return (
    <section id="hero" className="relative">
      <noscript>
        <style>{`
          #hero-track { height: auto; }
          .hero-stage { position: relative; height: auto; min-height: 100svh; }
          .hero-veil { opacity: 1; }
          /* 겹쳐 두는 건 스크롤 인계가 있을 때만 뜻이 있다. JS가 없으면 세로로 쌓는다. */
          /* JS가 없으면 리빌이 돌지 않는다. 상담판을 처음부터 보이게 둔다. */
          .hero-fade { opacity: 1 !important; transform: none !important; }
          /* JS가 없으면 '히어로 끝' 신호(.hero-ended)도 오지 않는다. 겹친 헤더가 아래 본문·푸터 글자와
             겹치지 않게 처음부터 그 신호 뒤의 모습(어두운 바탕 + 헤어라인)으로 둔다. */
          header > nav { background-color: rgb(5 7 12 / .9); box-shadow: 0 1px 0 rgb(255 255 255 / .1); }
        `}</style>
      </noscript>

      <div id="hero-track" ref={trackRef} className="relative bg-[#05070c]">
        <div className="hero-stage" ref={stageRef}>
          {/*
            poster는 반드시 영상의 '첫 프레임'이어야 한다. 마지막 프레임을 쓰면 로드 직후
            끝 장면이 떠 있다가 스크럽이 t=0을 그리는 순간 첫 장면으로 튄다.
            파일명의 v2는 캐시 버전 — 같은 이름에 다른 내용을 덮어쓰면 재방문자가
            옛 영상을 계속 보게 되므로, 내용이 바뀌면 v3로 올린다.

            화면 크기별 3단. media는 로드 시점에 한 번만 평가된다.
            코덱은 전부 H.264 — 같은 화질의 VP9/WebM은 all-intra 디코딩이 무거워
            2560에서 탐색이 126ms까지 늘어져(H.264는 10ms) 스크럽이 끊긴다.
          */}
          <video
            id="hero-video"
            ref={videoRef}
            poster="/img/hero-v3-poster.jpg"
            muted
            playsInline
            preload="none"
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
          >
            <source src="/img/hero-v3-1280.mp4" type="video/mp4" media="(max-width: 767px)" />
            <source src="/img/hero-v3-1920.mp4" type="video/mp4" media="(max-width: 1439px)" />
            <source src="/img/hero-v3-2560.mp4" type="video/mp4" />
          </video>
          {/* 선명한 원본을 물릴 두 번째 요소. 다 받아 지금 장면에 맞춘 뒤에 드러난다(위 effect 설명). */}
          <video
            ref={hdRef}
            className="hero-video-hd"
            muted
            playsInline
            preload="none"
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
          />

          <div className="hero-grade" />
          <div className="hero-veil" ref={veilRef} />
          <div className="hero-dim" ref={dimRef} />

          {/* 화면 정중앙에 h1 → 문단 → 목록을 쌓는 대신 아래쪽에 앉힌다. 위를 비워
              빌딩 컷이 숨 쉬고, 글은 어두워진 바닥에 놓인다 — 스크롤로 재생되는 필름의
              자막판에 가까운 구조다. */}
          {/* 위 여백은 고정 헤더 높이를 넘어야 한다. lg 미만은 헤더가 로고 줄 + 메뉴 줄 두 단
              (105px)이라 7rem, lg부터는 한 줄(64px)이라 6rem. 예전에는 모바일도 6rem이라
              짧은 화면에서 헤드라인이 헤더 밑으로 들어갔다(320x568에서 77px).
              md 미만은 아래 여백도 7rem으로 위와 맞춘다. 내용이 무대에 들어가는 보통 화면(높이 844)
              에서는 가운데 자리가 예전(위·아래 6rem)과 같아 아무것도 움직이지 않는다. 이 여백은
              '맨 위로' 버튼(bottom-6, 48px)과의 안전 거리이기도 하다 — 버튼은 무대가 붙어 있는
              동안 숨고(ScrollTop), 무대가 걷혀 올라가는 동안은 이 거리가 입력창을 지킨다.
              대화 중 낮은 휴대폰에서는 globals.css가 아래 여백을 4.5rem으로 줄인다 — 그 거리로도
              보내기 버튼이 '맨 위로' 버튼에 닿지 않는다. */}
          {/* 가운데 정렬은 justify-center가 아니라 자식의 my-auto가 한다. justify-center는
              내용이 무대보다 길면 넘친 만큼을 위·아래로 나눠 헤드라인을 헤더 밑으로 밀어 올렸다.
              자동 여백은 남는 공간이 있을 때만 가운데로 모으고, 모자라면 0이 되어 위 여백부터
              아래로만 흐른다(justify-center-safe와 같은 동작). safe 키워드를 쓰지 않는 건 그걸
              모르는 구형 사파리가 선언을 통째로 버려 내용이 위로 붙기 때문이다.
              대화 중에는 아예 넘치지 않는다. hero-inner부터 상담판 안쪽까지 세로 flex로 이어, 무대
              안쪽보다 길어지면 머리 줄과 입력창 사이만 줄어든다(globals.css '상담판은 무대 안에서만 자란다').
              예전처럼 위·아래로 나눠 넘기면 '대화 닫기'가 헤더 밑에, 입력창이 무대 밖에 걸렸다. */}
          <div className="hero-body relative z-10 h-full flex flex-col px-4 sm:px-6 lg:px-8 pt-28 pb-28 md:pb-14 lg:pt-24">
            {/* 헤드라인과 상담판은 같은 자리를 나눠 쓴다. 스크롤이 필름을 다 지나면
                헤드라인이 위로 물러나고 그 자리에 상담판이 들어온다 — 영상은 바닥에
                그대로 남아 톤이 끊기지 않는다. 둘을 grid로 겹쳐 두면 전환 중에
                무대 높이가 흔들리지 않는다. */}
            <div className="hero-inner max-w-6xl mx-auto my-auto w-full hero-shadow text-center">
              {/* 결론 두 줄은 320px 폭(글자 자리 288px)에서 한 줄씩 들어가게 언어마다 끊어 둔다(messages/home).
                  Pretendard Black 1.9rem 실측: 한국어 197px · 영어 'spatial intelligence' 266px 이하,
                  중국어·일본어는 한 줄 9자(265px)까지. 글래스 테마에서 Bold로 내렸다(DESIGN.md — 위계는
                  무게가 아니라 크기로). Bold는 Black보다 좁으므로 위 실측이 그대로 상한이다. */}
              <h1 className="hero-title font-bold break-keep text-white">
                <span className="hero-line hero-line-setup">
                  <span className="hero-line-inner hero-title-setup text-white/75" ref={kickerRef}>
                    {t.title.setup}
                  </span>
                </span>
                <span className="hero-line">
                  <span className="hero-line-inner" ref={line1Ref}>
                    <TitleLine {...t.title.lines[0]} />
                  </span>
                </span>
                <span className="hero-line">
                  <span className="hero-line-inner" ref={line2Ref}>
                    <TitleLine {...t.title.lines[1]} />
                  </span>
                </span>
              </h1>

              <p
                className="hero-fade hero-desc max-w-xl mx-auto text-white/70 leading-relaxed break-keep"
                ref={descRef}
              >
                {t.desc}
              </p>

              {/* 예전에는 여기에 솔루션 링크 세 줄이 있었다. 목록을 빼고 상담을 바로 놓는다.
                  헤드라인이 무엇을 하는 회사인지 말한 직후의 질문은 늘 "우리 공간에도 되나"이고,
                  그 질문을 받는 자리가 여기다. 솔루션으로 가는 길은 헤더 드롭다운과 푸터에 있다. */}
              <div className="hero-fade hero-chat mt-8 md:mt-10" ref={chatRef} aria-hidden="true">
                <Chat
                  t={chat}
                  locale={locale}
                  tel={tel}
                  newWindow={newWindow}
                  onEngage={() => {
                    engagedRef.current = true;
                  }}
                  onStart={() => {
                    if (chattingRef.current) return;
                    chattingRef.current = true;
                    stageRef.current?.classList.add('hero-chatting');
                  }}
                  onClose={() => {
                    // 헤드라인이 되돌아온다. 같은 전환이 반대로 돌아 자연스럽게 이어진다.
                    chattingRef.current = false;
                    engagedRef.current = false;
                    stageRef.current?.classList.remove('hero-chatting');
                  }}
                />
              </div>
            </div>
          </div>

          <div
            id="hero-cue"
            ref={cueRef}
            className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 hero-shadow pointer-events-none"
          >
            {/* 영문 대문자 마이크로 라벨(tracking .35em)은 어느 템플릿에나 붙어 있는 장식이다.
                이 사이트는 그 페이지의 언어로 말하므로 그 언어로, 자간도 보통으로 둔다. */}
            <div className="flex flex-col items-center gap-3">
              <span className="text-xs font-semibold text-white/60">{t.scroll}</span>
              <span className="relative block w-px h-12 bg-white/15 overflow-hidden">
                <span className="scroll-dash" />
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* 무대가 걷히면 어두운 바닥이 본문 바탕으로 서서히 옅어진다 — 칼로 자른 경계 대신(globals.css). */}
      <div className="hero-fadeout" aria-hidden="true" />
    </section>
  );
}
