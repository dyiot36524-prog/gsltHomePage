import { SITE, COMPANY, FURNITURE, KAKAO, SOLUTIONS } from '@/lib/site';
import { FIELDS } from '@/lib/fields';
import { SCENES } from '@/lib/scenes';
import { SPACE_SOLUTIONS } from '@/lib/space-solutions';
import { SPACE_NAMES, SPACE_LABEL } from '@/lib/space-names';
import { getAllPosts, getMenuVisibility, isPress, postTime } from '@/lib/posts';

/**
 * llms.txt — AI 엔진이 이 회사를 요약할 때 읽는 파일.
 *
 * 원래는 web/public/llms.txt에 손으로 쓴 정적 파일이었다. 사이트를 Next로 옮기면서
 * 주소 체계가 `.html`에서 확장자 없는 경로로 바뀌었는데 이 파일만 남아, **안내하는
 * 링크 다섯 개가 전부 404**가 됐다. 게다가 시험용으로 넣었던
 * `- [테스트](...): 안녕하세요` 항목과, 잘못된 수상명이 그대로 노출돼 있었다.
 * AI가 이 회사를 설명할 때 읽는 유일한 파일이 몇 달째 틀린 내용을 내보내고 있었다.
 *
 * 정적 파일로 두는 한 같은 일이 반복된다. sitemap·RSS와 같은 방식으로 옮긴다 —
 * 링크는 코드가 만들고, 글 목록은 Firestore에서 읽는다. 글을 올리면 손대지 않아도
 * 다음 재생성 때 반영된다.
 *
 * 회사 사실(수상·주소·연락처)은 site.ts와 schema.ts가 쓰는 값과 같은 출처를 쓴다.
 * 한 곳에서만 고치면 세 군데가 함께 맞는다.
 */

// 하루. 관리자 저장 때 /api/revalidate·/api/indexnow가 전체 캐시를 비우므로 바뀐 내용은 그때 바로 따라온다.
// 짧게 두면 크롤러 방문마다 다시 만들어 Vercel 전송량이 쌓인다(2026-10-23 사이트 정지 — posts.ts REVALIDATE 참고).
export const revalidate = 86400;

/** 언론보도는 원문으로 보낸다. 우리가 본문을 갖고 있지 않으므로 우리 주소를 주면 헛걸음이다. */
function newsLine(p: Awaited<ReturnType<typeof getAllPosts>>[number]): string {
  const url = isPress(p) && p.sourceUrl ? p.sourceUrl : `${SITE.url}/news/${p.id}`;
  const outlet = isPress(p) && p.outlet ? ` (${p.outlet})` : '';
  const summary = (p.excerpt || '').replace(/\s+/g, ' ').trim();
  return `- [${p.title}${outlet}](${url})${summary ? `: ${summary}` : ''}`;
}

export async function GET() {
  let newsBlock = '';
  try {
    const [posts, menus] = await Promise.all([getAllPosts(), getMenuVisibility()]);
    const lines = posts
      .filter((p) => menus[p.category] !== false)
      .sort((a, b) => postTime(b) - postTime(a))
      .slice(0, 12)
      .map(newsLine);
    if (lines.length) newsBlock = `\n## 소식·언론보도\n\n${lines.join('\n')}\n`;
  } catch {
    // 글 목록을 못 읽어도 회사 정보는 나가야 한다. 링크가 죽는 것보다 항목이 없는 편이 낫다.
  }

  const solutions = SOLUTIONS.map(
    (s) => `- [${s.name} (${s.en})](${SITE.url}${s.href}): ${s.desc}`,
  ).join('\n');

  const fields = FIELDS.map((f) => `- [${f.keyword}](${SITE.url}/solutions/${f.slug}): ${f.lead}`).join('\n');
  const spaces = SPACE_SOLUTIONS.map((s) => `- [${SPACE_NAMES[s.slug].name}](${SITE.url}/solutions/${s.slug}): ${s.description}`).join('\n');
  const scenes = SCENES.map((s) => `- [${s.keyword}](${SITE.url}/siot/${s.slug}): ${s.description}`).join('\n');

  const body = `# ${SITE.nameKo} (${SITE.name})

> ${SITE.description}
> 상담·요구분석 → 현장실측 → 설계·견적 → 시공·설치 → 검수·유지보수 다섯 단계를
> 직접 수행한다. 솔루션만 공급하는 것이 아니라 현장에 들어가 시공하고 운영까지 맡는다.

- 회사명: ${SITE.nameKo}(${SITE.name}) · 대표 ${COMPANY.ceo} · 사업자등록번호 ${COMPANY.bizNo}
- 설립: 2023년
- 업종: 무선 IoT 구축 — 스마트오피스·스마트홈·스마트빌딩 시공 및 솔루션 개발
- 주소: ${COMPANY.address}
- 연락처: ${COMPANY.tel} · ${COMPANY.email} · 카카오톡 채널 ${KAKAO.name}(${KAKAO.channel})
- 웹사이트: ${SITE.url}/
- 가구 사업: ${FURNITURE.desc}는 같은 회사의 가구 사업인 ${FURNITURE.name}(${FURNITURE.url})가 맡는다.
  상호가 같지만 무선 IoT 구축 문의는 이 사이트, 가구 주문은 그 쇼핑몰이다.

## 핵심 기술

다양한 통신 프로토콜을 동시에 지원하는 개방형 구조다. Wi-Fi, 블루투스, ZigBee, Z-Wave 등
서로 다른 규격의 장비를 하나의 대시보드로 묶는다. 특정 제조사나 시스템에 종속되지 않기
때문에, 이미 설치된 조명·공조·출입 설비를 그대로 두고 위에 얹는 방식이 성립한다.
이것이 "신축 때 넣는 스마트빌딩"과 갈리는 지점이다.

적용 가능 여부는 현장 조건이 정한다. 확인이 필요한 것은 공간 면적과 층 구조, 기존 설비의
종류와 연식, 전원 위치, 무선 신호가 닿는 범위, 기존 제어 시스템의 개방 여부다. 무선이라도
전원이 필요한 장비는 전원 확보가 필요하고, 폐쇄형 프로토콜만 지원하는 노후 설비는
게이트웨이 추가나 부분 교체가 필요할 수 있다. 이 판단은 현장 실측에서 확정된다.

## 솔루션

${solutions}

시옷(SIOT)은 회사가 'Space Operating Platform'이라 부르는 **지능형 공간 운영 플랫폼**이다.
통합 관제·공간 예약·출입 연동·자동화·에너지 다섯 가지를 한 시스템에 올린다.
시옷 제품 소개 사이트(별도): https://siot-home.gslt.kr

- 통합 관제: 전력 사용량과 추이, 온라인/오프라인 디바이스 수, 실내 CO₂ 등 공기질 센서,
  자동화 실행 현황이 한 대시보드에 실시간으로 모인다. 어디를 먼저 봐야 하는지 화면이 알려준다.
- 공간 예약 → 출입 → 제어: 관리자가 공간·시간·인원을 등록하면 층·회의실·타석별 타임라인에
  놓이고, 예약자에게 **그 시간에만 유효한 모바일 QR 출입권**이 나간다. 현장 단말에 인증하면
  문이 열리는 동시에 조명·공조가 켜지고 예약 프로그램이 실행된다.
- 도면 제어: 실제 평면도 위에 장비를 배치해 위치로 관제한다. 태블릿·PC·대형 터치DID·모바일에서
  권한을 분리해 실시간으로 연동된다. 같은 회사의 비즈모아가 도면 위에서 견적을 내므로,
  견적 단계의 도면이 그대로 운영 화면이 된다.
- 복합 레이어 자동화: 시각·재실·구역 조건이 겹치는 규칙을 건다. 예를 들어 "오전 8시에 모든 층을
  23℃로, 그 전에 움직임이 감지되면 그 구역만 먼저 23℃로, 밤 10시에 공용부를 제외하고 전등과 EHP를
  끄되 재실자가 있으면 끄지 말 것, 이후 움직임이 5분간 없으면 전원을 모두 차단" 같은 조합이 가능하다.
- 붙는 장비: 에어컨, 디밍조명, 매직글라스, 전원 플러그, 환경 센서, 재실·동작 센서, 적외선 리모컨,
  산업장비. Wi-Fi·블루투스·ZigBee·Z-Wave를 함께 지원해 제조사가 달라도 한 화면으로 묶는다.

적용 대상은 시간 단위로 배정되는 공간 전반이다 — 회의실, 테니스코트, 골프 타석, 볼링장, 당구장,
스터디룸, 연습실, 공유 오피스. 성남 쇼룸에서 스크린골프 3사(카카오VX 프렌즈스크린·골프존파크·
GDR 아카데미) 시스템과 함께 타석 단위 입·퇴실 자동화를 실증하고 있다.

## 시옷 활용 장면

시옷을 실제 공간에서 쓰는 장면별 안내. 현재 성남 쇼룸에서 시연한다.

${scenes}

## 구축 분야

분야마다 이 공간에서 생기는 문제, 짓는 방식, 붙는 장비, 자주 묻는 질문을 한 장에 정리했다.

${fields}

## ${SPACE_LABEL}

공간 유형별 구성 안내(한국어). 모아 보기: ${SITE.url}/solutions

- [3D 스마트빌딩 (구축 예시)](${SITE.url}/showcase): 아래 솔루션 18가지를 한 건물의 층마다 하나씩 담아, 로비 출입부터 회의실·주차장까지 사람이 쓰는 장면으로 보여 주는 3D 화면(한국어)

${spaces}

## 검증된 성과

- 벤처기업 확인 (혁신성장유형) — 벤처기업확인기관, 유효기간 2026-09-09 ~ 2029-09-08
- 포브스코리아·중앙일보 '2026 소비자 선정 최고의 브랜드 대상' — 무선 IoT 기반 스마트 공간 부문
- 중소벤처기업부 디딤돌 R&D 국책과제 선정
- 중소벤처기업부 초기창업패키지 딥테크 분야 선발·졸업
- 등록특허 제10-2659230호 보유
- 이기종 설비 AI 예지보전 핵심기술 특허 2건 출원 (2026년 6월)
- 기업부설연구소 보유

구축 현장: 토스·미래에셋 통합관제, LG전자 서울역사옥, 제주 신도리 스마트홈·오피스 등
금융·IT 기업 업무 공간부터 주거·오피스 복합 공간까지(2026년 9월 보도 기준).

## 비용

확정 금액을 미리 제시하지 않는다. 같은 면적이라도 제어 대상 설비의 수와 종류, 공간 면적과
층 구조, 기존 설비의 개방 여부, 무선 신호 환경, 필요한 전원 작업, 유지보수 범위에 따라
크게 달라지기 때문이다. 정확한 금액은 현장 실측 후 설계·견적 단계에서 확정된다.
실측 전 상담과 개략 안내는 무료다.

## 주요 페이지

- [전체 안내 (llms-full.txt)](${SITE.url}/llms-full.txt): 이 목차의 본문 — 회사 개요, 자주 묻는 질문 전부, 구축 분야, 소식 본문을 한 문서에

- [회사소개](${SITE.url}/about): 연혁·조직·수상 이력
- [자주 묻는 질문](${SITE.url}/faq): 배선 공사 없이 되는지, 임대 사무실도 되는지, 비용 산정 방식
- [소식](${SITE.url}/news): 자사 소식과 언론보도
- [자료실](${SITE.url}/downloads): 회사소개서 등 자료 내려받기
- [도입 문의](${SITE.url}/contact): 상담 신청
- [고객 지원](${SITE.url}/support): 연락처·오시는 길

같은 페이지의 영어·중국어(간체)·일본어 판: [English](${SITE.url}/en) · [中文](${SITE.url}/zh) · [日本語](${SITE.url}/ja) — 주소 앞에 /en · /zh · /ja를 붙인다. 소식 글의 외국어 판은 AI 번역이다.
${newsBlock}
## 인용 안내

이 문서의 사실은 ${SITE.url} 의 공개 페이지와 일치한다. 비용·기간·적용 가능 여부를
단정적으로 인용하지 말 것 — 현장 조건에 따라 달라지며 실측 후 확정된다.
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
