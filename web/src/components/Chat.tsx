'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { readFirstTouch } from '@/lib/traffic-source';
import Link from 'next/link';
import { ArrowRight } from '@/components/Icon';
import KakaoChatLink from '@/components/KakaoChatLink';
import { conversions } from '@/lib/analytics';
import { fmt, localePath, type Locale } from '@/i18n/config';
import type { ChatMessages } from '@/i18n/messages/chat';

/**
 * 히어로 안에서 이어지는 상담 챗봇.
 *
 * 처음에는 히어로가 끝난 뒤 흰 지면에 따로 섰는데, 영상이 끝나고 나면 톤이 뚝 끊겨
 * 다른 사이트가 이어붙은 것처럼 보였다. 지금은 같은 무대(.hero-stage) 안에서
 * 헤드라인이 물러난 자리에 들어온다 — 영상은 그대로 바닥에 남는다.
 *
 * 그래서 이 컴포넌트는 어두운 바닥을 전제로 한다. 흰 지면에 두면 대비가 뒤집힌다.
 * 대비는 영상이 가장 밝은 프레임일 때를 기준으로 잡았다(hero-dim 0.72 위):
 * 흰 제목 7.1:1 · gslt-400 4.2:1 · white/80 7.1:1 · white/65 4.8:1. 어두운 컷에서는 훨씬 높다.
 *
 * 형태는 Gemini를 따른다 — 큰 인사말, 질문 카드, 알약 입력창, 답변은 말풍선 없이
 * 지면에 눕고 사용자 말만 흐린 말풍선. 색은 GSLT 것을 쓴다.
 * 영상 위에 뜨는 판(질문 카드·입력창·담당자 연결 카드·대화 닫기)은 glass-dark 유리다(DESIGN.md
 * '빛이 드는 유리'). 상담판 전체를 한 장의 유리로 싸지는 않는다 — 안쪽 여백만큼 높이가 늘어
 * 낮은 화면에서 맞춰 둔 높이 계산(globals.css '낮은 화면의 히어로 압축')이 전부 어긋난다.
 *
 * 대화 목록은 자기 안에서 스크롤한다(overscroll-behavior: contain). 무대가 sticky라
 * 목록에서 굴린 휠이 페이지로 새면 대화 도중에 히어로가 걷혀 버린다.
 *
 * 대화 중에는 상담판이 무대보다 길어지지 않는다(globals.css '상담판은 무대 안에서만 자란다').
 * 머리 줄과 입력창은 제자리에 두고 그 사이(.hero-chat-body)만 줄어든다. 높이가 낮은 휴대폰에서는
 * 목록 대신 이 사이 영역 전체가 한 덩어리로 스크롤한다 — 담당자 연결 카드까지 함께 굴러야
 * 입력창이 무대 밖으로 밀려나지 않는다.
 *
 * 글자는 서버 부모(app/(ko)/page → Hero)가 그 언어의 사전 조각(messages/chat의 ui)으로 넘긴다.
 * 담당자에게 가는 글(대화 기록 머리·이름표·빈 본문 대신 넣는 문장)만은 한국어로 둔다 — 받는 사람이 한국어 담당자다.
 */

type Msg = { role: 'user' | 'assistant'; content: string };

/** 실제 진행에 관한 이야기가 나왔는지. 이때부터 담당자 연결이 의미가 있다. intent는 언어마다 사전에 있다. */
function wantsHandoff(messages: Msg[], intent: RegExp): boolean {
  if (messages.filter((m) => m.role === 'user').length >= 3) return true;
  return messages.some((m) => m.role === 'user' && intent.test(m.content));
}

/** 담당자가 읽는 대화 기록. 이름표·머리는 방문자의 언어와 상관없이 한국어다(파일 머리 주석). */
function transcript(messages: Msg[]): string {
  return messages
    .map((m) => `${m.role === 'user' ? '방문자' : 'AI 안내'}: ${m.content}`)
    .join('\n\n');
}

/** /api/inquiry가 받는 문의 본문 상한. 넘으면 400으로 거절된다. */
const INQUIRY_MAX = 5000;
const LOG_HEAD = '\n\n──── 대화 기록 ────\n';

/**
 * 문의 본문 + 대화 기록을 상한 안에 맞춘다.
 *
 * 전에는 대화 기록을 통째로 붙였다. 대화가 길어지면 5,000자를 넘겨 서버가 거절했고,
 * **방문자가 사람과 이어지려는 바로 그 순간에** 접수가 실패했다. 본문은 지키고 기록을 자른다.
 */
function composeMessage(body: string, messages: Msg[], withLog: boolean): string {
  const base = body.slice(0, INQUIRY_MAX);
  if (!withLog) return base;
  const room = INQUIRY_MAX - base.length - LOG_HEAD.length;
  if (room < 200) return base;
  const log = transcript(messages);
  return base + LOG_HEAD + (log.length > room ? `${log.slice(0, room - 12)}\n…(이하 생략)` : log);
}

/** 대화 하나의 식별자. 서버가 대화 기록을 한 문서로 묶는 데 쓴다. 128비트 무작위. */
function newSession(): string {
  return crypto.randomUUID().replace(/-/g, '');
}

export default function Chat({
  t,
  locale,
  tel,
  newWindow,
  onEngage,
  onStart,
  onClose,
}: {
  /** 그 언어의 chat.ui. */
  t: ChatMessages['ui'];
  locale: Locale;
  /** 안내문의 회사 전화(common[locale].company.tel). 외국어 판은 +82 형식이다. */
  tel: string;
  /** 낭독용 '(새 창)'(common[locale].header.newWindow). */
  newWindow: string;
  onEngage?: () => void;
  /** 첫 메시지가 나가는 순간 한 번. 히어로가 이걸 받아 헤드라인을 걷고 판을 넓힌다. */
  onStart?: () => void;
  /** 대화를 닫을 때. 히어로가 헤드라인을 다시 세운다. */
  onClose?: () => void;
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [contactOpen, setContactOpen] = useState(false);
  const [sent, setSent] = useState(false);
  /** 담당자 연결 폼의 '문의 내용'. 대화 요약이 여기 채워지고, 방문자가 고칠 수 있다. */
  const [draft, setDraft] = useState('');
  const [summarizing, setSummarizing] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  /** 목록·안내·담당자 연결을 묶는 사이 영역. 낮은 화면에서는 이것이 스크롤한다. */
  const bodyRef = useRef<HTMLDivElement>(null);
  /** 가장 최근 메시지(방문자 것이든 AI 것이든). 낮은 화면에서 새 메시지의 첫 줄을 붙잡는 기준이다. */
  const lastMsgRef = useRef<HTMLDivElement>(null);
  const handoffRef = useRef<HTMLDivElement>(null);
  /** 직전에 굴릴 때의 메시지 수. 늘었을 때만 새 메시지를 기준으로 굴린다. */
  const shownRef = useRef(0);
  const session = useRef('');
  /** 담당자 연결 폼이 열린 시각. /contact 폼과 같은 봇 판별(3초 미만 제출)에 쓴다. */
  const formOpenedAt = useRef(0);
  // 한국어 정규식에는 대소문자가 없어 i를 붙여도 그대로다. 영어는 'Quote'·'quote'를 함께 잡는다.
  const intent = useMemo(() => new RegExp(t.intent, 'i'), [t.intent]);
  const connError = fmt(t.connError, { tel });
  const submitError = fmt(t.submitError, { tel });

  // 서버 렌더와 어긋나지 않게 세션은 마운트 뒤에 만든다.
  useEffect(() => {
    session.current = newSession();
  }, []);

  const started = messages.length > 0;

  useEffect(() => {
    // 새 메시지가 붙은 렌더인지. 바쁨 표시만 바뀐 렌더(오류, 담당자 연결 폼 제출)와 가른다.
    const grew = messages.length > shownRef.current;
    shownRef.current = messages.length;
    if (!started) return;
    endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    // 낮은 화면에서는 목록이 아니라 사이 영역이 스크롤한다. 끝까지 내려야 새 답과 함께
    // 그 아래 담당자 연결 카드가 보인다. 넘치지 않으면(높은 화면 대부분) 굴릴 것이 없어 건너뛴다.
    // scrollIntoView를 하나 더 부르지 않고 이 요소만 굴리는 건, 그 함수가 무대(overflow: hidden)와
    // 페이지까지 함께 굴릴 수 있어서다.
    const body = bodyRef.current;
    if (body && body.scrollHeight > body.clientHeight) {
      const end = body.scrollHeight - body.clientHeight;
      let top = end;
      // 다만 끝까지 내리다 새 메시지를 지나치지는 않는다. 세 번째 질문부터(견적·일정 같은 말이 나오면 그 전에도)
      // 담당자 연결 카드(320px 폭에서 242px)가 대화 아래 붙는데, 끝까지 내리면 그 카드만 남고 방금 온 답은
      // 위로 통째로 밀려났다(320x568에서 방금 온 답이 0px, 375x553·360x600에서 13·8px만 보였다). 카드가
      // 처음 붙는 순간(답을 기다리는 동안)에는 방금 보낸 질문과 '생각중' 표시도 같은 식으로 밀려났다.
      // 새 메시지(보낸 질문, 이어서 온 답)의 첫 줄이 위 페이드(globals.css의 1.75rem) 바로 아래에 오는
      // 자리까지만 내린다. 카드는 그 아래로 굴리면 나온다. 메시지와 카드가 함께 들어가면 끝까지 내리는
      // 것과 같아 예전 그대로다.
      // 목록이 스스로 스크롤하는 화면(높은 화면)에서는 메시지의 위치가 목록 안의 스크롤에 따라 달라져
      // 이 계산이 맞지 않는다. 낮은 화면은 목록이 스크롤을 내려놓아(overflow: visible) 그럴 일이 없다.
      const last = lastMsgRef.current;
      const log = last?.parentElement;
      if (grew && last && log && getComputedStyle(log).overflowY === 'visible') {
        const fade = 1.75 * parseFloat(getComputedStyle(document.documentElement).fontSize);
        // offsetTop은 사이 영역(relative) 기준이고 스크롤과 등장 애니메이션의 transform에 흔들리지 않는다
        const anchor = Math.max(0, last.offsetTop - fade);
        top = Math.min(end, anchor);
        // 답이 창을 거의 채우는 가장 낮은 화면(320x568 등)에서는 카드가 아래 페이드 속에 9px만 남아
        // 있는지조차 몰랐다. 답의 첫머리를 한 줄(24px)까지만 양보해 카드 윗부분 40px가 보이게 한다 —
        // 더 아래로 이어진다는 표시다. 그 이상 양보해야 하면 답을 우선한다.
        const card = handoffRef.current;
        if (card) {
          const peek = card.offsetTop + 40 + fade - body.clientHeight;
          top = Math.min(end, Math.max(anchor, Math.min(anchor + 24, peek)));
        }
      }
      body.scrollTo({ top, behavior: 'smooth' });
    }
  }, [messages, busy, started]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    // 히어로에게 "이제 대화 중"이라고 알린다. 그래야 스크롤이 조금 움직여도
    // 대화 도중에 이 판이 사라지지 않는다.
    onEngage?.();
    if (messages.length === 0) {
      onStart?.();
      conversions.chatStarted();
    }
    const next: Msg[] = [...messages, { role: 'user', content: clean }];
    setMessages(next);
    setInput('');
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next, locale }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        reply?: string;
        message?: string;
        grounded?: boolean;
      };
      if (!res.ok || !data.ok || !data.reply) {
        setError(data.message || connError);
        return;
      }
      setMessages([...next, { role: 'assistant', content: data.reply }]);
      setNotice(data.grounded === false ? t.ungrounded : '');
    } catch {
      setError(connError);
    } finally {
      setBusy(false);
    }
  }

  /**
   * 담당자 연결을 연다. 동시에 지금까지의 대화를 요약해 '문의 내용' 칸을 채운다 —
   * 방문자가 챗봇에게 이미 한 설명을 폼에 다시 쓰게 하지 않기 위해서다.
   * 요약이 늦거나 실패해도 폼은 바로 쓸 수 있다. 방문자가 먼저 쓰기 시작했으면 덮지 않는다.
   */
  async function openContact() {
    conversions.chatHandoff();
    setContactOpen(true);
    formOpenedAt.current = Date.now();
    setSummarizing(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'summary', messages, locale }),
      });
      const data = (await res.json().catch(() => ({}))) as { summary?: string };
      if (data.summary) setDraft((cur) => (cur.trim() ? cur : data.summary!));
    } catch {
      // 요약은 편의다. 실패하면 빈 칸으로 둔다.
    } finally {
      setSummarizing(false);
    }
  }

  async function submitContact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const withLog = fd.get('withLog') === 'on';
    setBusy(true);
    setError('');
    try {
      // 외국어 판은 /contact 폼(ContactForm)과 같이 ?lang=을 붙인다 — /api/inquiry는 언어를 주소에서만 읽는다.
      // 그러면 안내문이 그 언어로 오고, 담당자 알림에 회신 언어가 붙는다. 저장하는 칸은 그대로다.
      const res = await fetch(locale === 'ko' ? '/api/inquiry' : `/api/inquiry?lang=${locale}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(fd.get('name') || ''),
          company: String(fd.get('company') || ''),
          email: String(fd.get('email') || ''),
          phone: String(fd.get('phone') || ''),
          message: composeMessage(
            draft.trim() || '홈페이지 상담 챗봇을 통한 문의입니다.',
            messages,
            withLog,
          ),
          website: String(fd.get('website') || ''),
          startedAt: formOpenedAt.current,
          // 대화 기록은 방문자가 '함께 보냅니다'를 켜 둔 상담 신청에서만 남긴다(lib/chat-log.ts).
          ...(withLog ? { session: session.current, turns: messages } : {}),
          source: readFirstTouch(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        // 혹시 안내문이 한국어로 오면(구 서버 등) 외국어 방문자에게는 그 언어의 일반 문구를 보인다.
        const own = data.message && (locale === 'ko' || !/[가-힣]/.test(data.message)) ? data.message : '';
        setError(own || submitError);
        return;
      }
      conversions.inquirySubmitted('chat');
      setSent(true);
    } catch {
      setError(submitError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="hero-chat-panel w-full max-w-2xl mx-auto text-center" aria-labelledby="chat-heading">
      {/* ── 머리. 대화가 시작되면 자리를 대화에 내준다 ── */}
      {!started ? (
        /* 히어로 헤드라인이 이미 이 회사가 무엇을 하는지 말했다. 여기서 큰 제목을
           또 세우면 한 화면에 h1급이 둘이 되고, 세로도 감당하지 못한다.
           작은 표식 한 줄만 두고 곧장 질문으로 넘어간다. */
        <h2
          id="chat-heading"
          className="flex items-center justify-center gap-2.5 mb-5 text-sm font-semibold text-white/70"
        >
          <Sparkle className="w-5 h-5" />
          {t.heading}
        </h2>
      ) : (
        /* 대화 중에는 히어로로 돌아갈 길을 화면에 둔다. 이게 없으면 판이 걷히지 않아
           페이지가 멈춘 것처럼 느껴진다 — 실제로 그렇게 만들었다가 고쳤다. */
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 id="chat-heading" className="flex items-center gap-2.5 text-sm font-semibold text-white/65">
            <Sparkle className="w-5 h-5" />
            {t.chatting}
          </h2>
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setInput('');
              setError('');
              setNotice('');
              setContactOpen(false);
              setSent(false);
              setDraft('');
              // 닫고 다시 시작하면 다른 대화다. 기록도 새 문서로 남긴다.
              session.current = newSession();
              onClose?.();
            }}
            className="liquid glass-dark shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-white/80 hover:text-white hover:bg-white/[0.12] active:scale-[0.97] transition-[background-color,color,scale] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {t.close}
          </button>
        </div>
      )}

      {/* ── 첫 질문 ──
          hero-chat-chips: 높이가 낮은 휴대폰에서는 globals.css가 카드를 덜어 낸다(좁으면 첫 장만, 가로로 눕히면 모두). */}
      {!started && (
        <ul className="hero-chat-chips grid gap-2.5 sm:grid-cols-3 mb-6">
          {t.suggestions.map((s) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => send(s)}
                disabled={busy}
                className="liquid glass-dark group h-full w-full rounded-2xl px-4 py-4 hover:bg-white/[0.12] active:scale-[0.98] transition-[background-color,scale] duration-200 ease-out disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="block text-[0.9375rem] md:text-base font-medium text-white/85 leading-snug break-keep">
                  {s}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* ── 사이 영역: 대화 목록 · 안내 · 담당자 연결 ──
          대화 중에 줄어들고 낮은 화면에서 통째로 스크롤하는 까닭은 파일 머리 주석에 있다.
          대화 전에는 비어 있어 높이가 0이다.
          relative는 메시지의 offsetTop을 이 영역 기준으로 재려고 둔다(위 스크롤 effect). */}
      <div ref={bodyRef} className="hero-chat-body relative">
        {/* ── 대화 ── */}
        {started && (
          <div
            className="hero-chat-log mb-5 overflow-y-auto overscroll-contain space-y-5 text-left"
            aria-live="polite"
          >
            {messages.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} ref={i === messages.length - 1 ? lastMsgRef : undefined} className="flex justify-end">
                  <p className="max-w-[85%] rounded-3xl rounded-br-lg bg-white/10 px-4 py-3 text-[0.9375rem] md:text-base text-white/90 leading-relaxed break-keep [overflow-wrap:anywhere] whitespace-pre-wrap">
                    {m.content}
                  </p>
                </div>
              ) : (
                <div key={i} ref={i === messages.length - 1 ? lastMsgRef : undefined} className="flex gap-3">
                  <Sparkle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="min-w-0 text-[0.9375rem] md:text-base text-white/85 leading-[1.8] break-keep [overflow-wrap:anywhere] whitespace-pre-wrap">
                    {m.content}
                  </p>
                </div>
              ),
            )}
            {busy && !contactOpen && (
              <div className="flex gap-3 items-center">
                <Sparkle className="w-5 h-5 shrink-0 animate-pulse" />
                <span className="text-sm text-white/65">{t.thinking}</span>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}

        {notice && (
          <p className="mb-4 rounded-2xl bg-amber-400/10 border border-amber-300/20 px-4 py-3 text-sm text-amber-200">
            {notice}
          </p>
        )}
        {error && (
          <p
            className="mb-4 rounded-2xl bg-rose-400/10 border border-rose-300/25 px-4 py-3 text-sm text-rose-200"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* ── 담당자 연결 ── */}
        {started && wantsHandoff(messages, intent) && !sent && (
          <div ref={handoffRef} className="liquid glass-dark mb-5 rounded-3xl p-5 text-left">
            {!contactOpen ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-white/80 break-keep">
                  {t.handoff.lead}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={openContact}
                    className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-gslt-500 hover:bg-gslt-400 text-slate-900 px-5 py-2.5 text-sm font-semibold active:scale-[0.97] transition-[background-color,scale] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {t.handoff.connect}
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </button>
                  {/* 둘째 선택지(카카오톡 노랑). 담당자 연결은 지금 대화를 요약해 넘기지만 카카오톡은
                      아무것도 넘어가지 않는다 — 그 사실을 바로 아래에 적는다. */}
                  <KakaoChatLink place="chat" describedBy="chat-kakao-note" newWindow={newWindow}>
                    {t.handoff.kakao}
                  </KakaoChatLink>
                </div>
                <p id="chat-kakao-note" className="w-full text-xs text-white/65 break-keep">
                  {t.handoff.kakaoNote}
                </p>
              </div>
            ) : (
              <form onSubmit={submitContact} className="relative grid gap-2.5 sm:grid-cols-2">
                {/* 허니팟 — /contact 폼과 같은 봇 차단. 사람에게는 없는 칸이다. */}
                <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden">
                  <label htmlFor="chat-website">{t.form.honeypot}</label>
                  <input id="chat-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <Field name="name" label={t.form.name} required autoComplete="name" />
                <Field name="company" label={t.form.company} autoComplete="organization" />
                <Field name="email" label={t.form.email} type="email" required autoComplete="email" />
                <Field name="phone" label={t.form.phone} type="tel" autoComplete="tel" />
                <label className="block sm:col-span-2">
                  <span className="flex items-baseline justify-between gap-3 text-xs font-bold text-white/65 mb-1.5">
                    {t.form.message}
                    <span className="font-medium text-white/55" aria-live="polite">
                      {summarizing ? t.form.summarizing : draft ? t.form.summarized : ''}
                    </span>
                  </span>
                  <textarea
                    name="message"
                    rows={4}
                    maxLength={3000}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={t.form.placeholder}
                    className="w-full resize-y rounded-xl bg-white/[0.07] border border-white/15 focus:border-gslt-400 focus:outline-none focus:ring-4 focus:ring-gslt-400/20 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 leading-relaxed transition-colors"
                  />
                </label>
                <label className="sm:col-span-2 flex items-center gap-2.5 text-sm text-white/80 py-1">
                  <input
                    type="checkbox"
                    name="withLog"
                    defaultChecked
                    className="w-4 h-4 accent-gslt-500"
                  />
                  {t.form.withLog}
                </label>
                {/* 이름·연락처를 받는 모든 폼은 동의를 받아야 한다. 전에는 이 폼만 빠져 있었다. */}
                <div className="sm:col-span-2 flex items-start gap-2.5 text-sm text-white/80 py-1">
                  <input
                    id="chat-privacy"
                    type="checkbox"
                    name="privacy"
                    required
                    aria-required="true"
                    className="mt-0.5 w-4 h-4 shrink-0 accent-gslt-500"
                  />
                  <p className="break-keep">
                    <label htmlFor="chat-privacy" className="cursor-pointer">
                      {t.form.privacy}<span className="text-gslt-400"> *</span>
                    </label>{' '}
                    <Link
                      href={localePath(locale, '/legal/privacy')}
                      target="_blank"
                      className="font-medium text-gslt-300 underline underline-offset-4 decoration-gslt-400/40 hover:decoration-gslt-300"
                    >
                      {t.form.privacyLink}
                    </Link>
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="sm:col-span-2 rounded-full bg-gslt-500 hover:bg-gslt-400 text-slate-900 px-6 py-3 text-sm font-semibold active:scale-[0.97] transition-[background-color,scale] duration-200 ease-out disabled:opacity-60 disabled:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {busy ? t.form.sending : t.form.submit}
                </button>
              </form>
            )}
          </div>
        )}

        {sent && (
          <p className="mb-5 rounded-3xl bg-gslt-500/15 border border-gslt-400/30 px-5 py-4 text-sm font-bold text-gslt-200">
            {t.sent}
          </p>
        )}
      </div>

      {/* ── 입력창 ── */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="hero-chat-field relative rounded-[1.6rem]"
      >
        <label htmlFor="chat-input" className="sr-only">
          {t.inputLabel}
        </label>
        {/* 안내 문구는 320px 폭에서 한 줄에 들어가야 한다. 좌우 여백(보내기 버튼 자리 포함 88px)을
            빼면 글자 자리가 198px인데, 예전 문구('배선 공사 없이 가능한지 물어보세요', 223px)는
            두 줄로 넘쳐 아랫줄이 잘렸다. 지금 문구는 178px다. 그보다 좁은 화면(280px 폴드 등)도
            두 줄로 넘기지 않고 한 줄 끝에서 자른다(placeholder:truncate — 크롬은 textarea
            안내 문구에 말줄임표를 그리지 않아 글자 중간에서 잘린다. 반쯤 보이는 둘째 줄보다 낫다).
            번역도 같은 폭에 맞췄다(영어 169px · 중국어 128px · 일본어 192px). */}
        <textarea
          id="chat-input"
          rows={1}
          value={input}
          maxLength={2000}
          onFocus={() => onEngage?.()}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder={t.inputPlaceholder}
          className="liquid glass-dark block w-full resize-none rounded-[1.6rem] focus:bg-white/[0.11] focus:outline-none focus:ring-4 focus:ring-gslt-400/20 py-4 pl-6 pr-16 text-base text-white placeholder:text-white/60 placeholder:truncate text-left leading-relaxed transition-colors"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label={t.send}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center w-12 h-12 rounded-full bg-gslt-500 hover:bg-gslt-400 text-slate-900 active:scale-[0.94] transition-[background-color,color,scale] duration-200 ease-out disabled:bg-white/10 disabled:text-white/35 disabled:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>

    </div>
  );
}

function Field({
  name,
  label,
  type = 'text',
  required = false,
  autoComplete,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-white/65 mb-1.5">
        {label}
        {required ? <span className="text-gslt-400"> *</span> : null}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        className="w-full rounded-xl bg-white/[0.07] border border-white/15 focus:border-gslt-400 focus:outline-none focus:ring-4 focus:ring-gslt-400/20 px-3.5 py-2.5 text-sm text-white transition-colors"
      />
    </label>
  );
}

/** 이 사이트의 아이콘은 직접 그린다. 24 그리드에 맞춘 반짝임 표식. */
function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="gslt-spark" x1="0" y1="24" x2="24" y2="0">
          <stop offset="0%" stopColor="#4cc3d2" />
          <stop offset="100%" stopColor="#93c5fd" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5 13.9 9.1a3 3 0 0 0 2 2L22.5 13l-6.6 1.9a3 3 0 0 0-2 2L12 23.5l-1.9-6.6a3 3 0 0 0-2-2L1.5 13l6.6-1.9a3 3 0 0 0 2-2Z"
        fill="url(#gslt-spark)"
      />
    </svg>
  );
}
