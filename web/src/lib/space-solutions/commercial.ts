import type { SpaceSolution } from './types';

/** 상업·숙박·여가 — 제안서 행 순서. */
export const COMMERCIAL: readonly SpaceSolution[] = [
  {
    slug: 'unmanned-shop',
    title: '무인샵 — 문 열기부터 마감까지',
    description:
      '출입·결제·냉동고·보안을 게이트웨이 1대에 묶어 공사 없이 하루에 설치하는 무인샵 솔루션. 문제가 생기면 점주 앱이 먼저 압니다.',
    lead: '문 여는 순간부터 마감까지, 매장이 스스로 운영됩니다. 출입 · 결제 · 냉동고 · 보안을 게이트웨이 1대에 묶어 공사 없이 하루에 설치합니다. 문제가 생기면 점주 앱이 먼저 압니다.',
    leadFig: '1167:63062',
    hero: {
      kind: 'signal',
      inputs: [
        { title: '출입문', fig: '197:3734', icon: 'door' },
        { title: '냉동고', fig: '197:3741', icon: 'thermo' },
        { title: '카드', fig: '197:3982', icon: 'card' },
        { title: '동작 감지', fig: '197:4139', icon: 'cam' },
      ],
      core: '게이트웨이',
      outputs: [
        { title: '앱 알림', fig: '197:4075', icon: 'bell' },
        { title: '사이렌', fig: '197:4140', icon: 'alarm' },
        { title: '조명', fig: '197:3727', icon: 'lamp' },
        { title: '대기전력', fig: '197:3755', icon: 'power' },
      ],
    },
    flow: {
      heading: '오픈 자동화 → 문 열림 방치 → 전원 감시 → 심야 회원제 → 마감 · 경비 모드',
      items: [
        { title: '오픈 자동화', body: '간판 · 조명 · 에어컨 점등, 경비 해제', meta: '07:00', fig: '197:3727', icon: 'unlock' },
        { title: '문 열림 방치', body: '문이 5분 넘게 열려 있으면 점주 앱으로 바로 알림', meta: '영업 중', fig: '197:3734', icon: 'door' },
        { title: '전원 감시', body: '냉동고 전원이 비정상이면 점주 앱으로 알림', meta: '24시간', fig: '197:3741', icon: 'thermo' },
        { title: '심야 회원제', body: '등록 회원만 얼굴 · QR 출입. 폐점 후 문 열림 · 동작 감지 시 사이렌 작동', meta: '23:00', fig: '197:3748', icon: 'face' },
        { title: '마감 · 경비', body: '간판 · 냉난방 OFF, 대기전력 차단 후 경비 모드 전환', meta: '마감', fig: '197:3755', icon: 'lock' },
      ],
      lead: '아이스크림이 녹기 전, 문이 열리는 순간. 점주 앱이 먼저 아는 매장',
    },
    features: [
      {
        heading: '손님은 혼자 들어와 결제합니다',
        items: [
          { title: '신용카드 출입통제기', body: '카드를 넣으면 문 열림, 15초 영상 기록 · 회원 가입 없이', fig: '1167:63166', icon: 'card' },
          { title: '무인 키오스크', body: '바코드 스캔 후 카드 · 삼성페이 · 현금 · 포인트로 결제', fig: '1167:63176', icon: 'cart' },
          { title: '스마트 도어벨', body: '점주가 앱으로 영상통화, 원격으로 문 개폐', fig: '1167:63181', icon: 'bell' },
        ],
      },
      {
        heading: '업종에 맞는 모듈만 더합니다',
        items: [
          { title: '아이스크림 · 밀키트', body: '냉동고 전원 · 문 감시 + 심야 회원 출입', fig: '1167:63187', icon: 'thermo' },
          { title: '코인빨래방', body: '누수 감지 센서 · 세탁기 전력 감시', fig: '1167:63191', icon: 'drop' },
          { title: '스터디카페', body: '재실 감지 센서 · CO₂ 감지기', fig: '1167:63195', icon: 'book' },
          { title: '무인 사진관', body: '장면 패널로 촬영 조명 장면 전환', fig: '1167:63199', icon: 'cam' },
          { title: '셀프 테니스 · 연습장', body: '예약 QR 출입 · 코트 조명 · 냉난방 자동 ON/OFF', fig: '1167:63203', icon: 'ball' },
        ],
        note: '장애 접수부터 현장 출동까지 36524 콜센터와 전국 지사가 전담 · 구성과 화면은 매장에 맞춰 조정 (예시)',
      },
      {
        heading: '무인 매장 자동화 시나리오',
        lead: '플러그는 켜고 끄고 전력을 잴 뿐: 그 둘로 12가지 규칙이 돌아가고, 점주는 알림만 받음',
        viz: 'alerts',
        items: [
          { title: '소비 전력 0W · 10분', body: '긴급 푸시 + 전화 알림', meta: '긴급', fig: '197:4067', icon: 'alarm' },
          { title: '냉동고 문 3분 열림', body: '앱 알림 + "문 닫아주세요" 안내음', meta: '알림', fig: '197:4074', icon: 'bell' },
          { title: '출입문 5분 열림', body: '앱 알림 + 냉방 OFF', meta: '알림', fig: '197:4091', icon: 'door' },
          { title: '폐점 후 문 열림', body: '사이렌 + 푸시 + 보안업체 호출', meta: '긴급', fig: '197:4098', icon: 'shield' },
          { title: '야간 동작 감지', body: '사이렌 + 전등 + 푸시', meta: '긴급', fig: '197:4139', icon: 'cam' },
        ],
      },
    ],
    screen: {
      heading: '키오스크 한 대와 매장 관리 서버',
      lead: '무인 매장에 필요한 고객 화면과 관리 프로그램을 한 벌로 납품합니다. 운영자는 서버 한 곳에서 상품 · 재고 · 회원 · 매출을 함께 관리합니다.',
      items: [
        { title: '4종 결제 수단', body: '신용카드 · 삼성페이 · 현금 · 포인트 충전', fig: '197:3897', icon: 'cart' },
        { title: '상품 등록', body: '바코드 · 상품명 검색과 자동 바코드 등록, 입고가 · 판매가 · 적정재고를 한 표에서 관리', fig: '197:3947', icon: 'clip' },
        { title: '회원 관리', body: '회원번호 · 연락처 · 회원구분과 거래내역, 입장내역까지 한 화면에서 조회', fig: '197:3951', icon: 'user' },
        { title: '매출 분석', body: '영업일보 · 합계 · 리스트로 일자별 매출과 상품별 판매를 바로 집계', fig: '197:3955', icon: 'chart' },
      ],
      note: '화면 문구와 상품 구성, 봉투 · 보냉백 추가 주문 항목은 매장에 맞춰 조정합니다.',
    },
    outcomes: {
      heading: '새벽 00~08시 전력: 상시 가동 대비 기대효과',
      lead: '재실 센서가 10분 넘게 사람을 못 보면 조명을 낮추고 냉난방을 줄이고, 손님이 들어오는 순간 원래대로 돌립니다.',
      viz: 'stats',
      items: [
        { title: '−65%', body: '조명', meta: '예시', fig: '197:4397' },
        { title: '−45%', body: '냉난방', meta: '예시', fig: '197:4401' },
        { title: '−80%', body: '사이니지 · TV', meta: '예시', fig: '197:4405' },
      ],
      note: '8시간 기준 약 −45% (조명 · 공조 · 사이니지 합산, 냉동고 제외): 현장 실측 후 확정',
    },
    related: ['/solutions/unmanned-automation'],
  },
  {
    slug: 'sports-facility',
    title: '스포츠시설 — 예약 한 건으로',
    description:
      '예약 한 건으로 코트·타석의 조명·냉난방·장비 전원이 켜지고 꺼지며, 알림톡 QR로 입장하는 스포츠시설 무인화 솔루션.',
    lead: '관리자 화면의 예약 한 건으로 켜지고 꺼지는 코트 · 타석. 화면에서 정한 기준대로 현장 장비가 저절로 움직입니다.',
    leadFig: '1262:67635',
    hero: {
      kind: 'board',
      rooms: ['2층 1코트', '2층 2코트', '2층 3코트', '5층 4코트', '5층 5코트', '5층 6코트'],
      states: [
        { title: '예약', fig: '1270:67687' },
        { title: 'ON', body: '예약 5분 전 ~ 종료 5분 뒤 전원 ON', fig: '1270:67800' },
        { title: 'QR 입장', fig: '1271:67647' },
        { title: 'OFF', body: '예약 없는 코트는 전원 차단', fig: '1270:67802' },
      ],
    },
    flow: {
      heading: '예약 → 자동 ON → QR 입장 → 자동 OFF → 노쇼 · 회원',
      items: [
        { title: '예약', body: '그 순간 QR 출입권이 나가고 코트 전원 일정이 잡힙니다', meta: '14:00', fig: '1270:67636', icon: 'calendar' },
        { title: '자동 ON', body: '전원 · 조명 · 냉난방 ON', meta: '13:55', fig: '1270:67710', icon: 'power' },
        { title: 'QR 입장', body: '문자로 받은 QR을 예약 시작 시각부터 사용, 입장 기록', meta: '14:00', fig: '1271:67667', icon: 'qr' },
        { title: '자동 OFF', body: '종료 5분 뒤 전원 OFF', meta: '16:05', fig: '1270:67711', icon: 'lock' },
        { title: '노쇼 · 회원', body: '노쇼면 시간대 해제, 회원별 방문 · 노쇼 기록', meta: '14:15', fig: '1262:67784', icon: 'user' },
      ],
      note: '5분 · 15분 등 시간 기준은 이 현장의 설정값이며 현장마다 바꿀 수 있습니다',
    },
    features: [
      {
        heading: '예약 한 건에 함께 잡히는 일정',
        lead: '예: 2층 1코트 14:00 – 16:00. 앞뒤 5분은 현장 설정값입니다.',
        viz: 'steps',
        items: [
          { title: '전원 · 조명 · 냉난방 ON', meta: '13:55', fig: '1270:67710' },
          { title: '입장 QR 유효', body: '스캔은 입장 기록', meta: '14:00', fig: '1270:67712' },
          { title: '예약 종료', meta: '16:00', fig: '1270:67713' },
          { title: '전원 OFF', meta: '16:05', fig: '1270:67711' },
        ],
      },
      {
        heading: '코트 · 타석마다 입실 · 퇴실 자동화',
        lead: '공간 관리에서 코트별 자동화를 연결하고, 시옷 플랫폼에서 장비 동작을 정합니다. 코트를 늘려도 같은 방식: 공간을 추가하고 입실 · 퇴실 자동화만 연결하면 됩니다.',
        items: [
          { title: '입실 자동화', body: '예약 5분 전 자동 또는 관리자 입실 버튼. 조명 · 냉난방 · 기타 장비 ON, 출입 단말 QR 유효', fig: '1272:67686', icon: 'power' },
          { title: '퇴실 자동화', body: '종료 5분 뒤 자동 또는 관리자 퇴실 버튼. 조명 · 냉난방 OFF, 게이트웨이 대기전력 0W', fig: '1272:67711', icon: 'lock' },
          { title: '원격 입실 · 퇴실', body: "관리자가 버튼으로 바로 처리하고, 기록에는 '직접 조작'으로 남습니다", fig: '1272:67677', icon: 'hand' },
          { title: '장비 제어', body: '에어컨 · 디밍 조명 · 빔프로젝터 등 제조사가 달라도 한 화면에서 제어하고, 시간 · 예약 · 재실 조건을 겹쳐 자동화를 만듭니다', fig: '1272:67739', icon: 'remote' },
          { title: '스크린 · 빔프로젝터', body: '타석 장비 전원 자동 ON · OFF', fig: '1262:67747', icon: 'tv' },
        ],
      },
      {
        heading: '노쇼 때 다시 열리는 시간대',
        lead: '노쇼 판정은 자동(시작 후 15분)과 관리자 수동 중 현장이 고릅니다. 전원은 예약 종료(16:00)까지 유지합니다.',
        viz: 'steps',
        items: [
          { title: '입장 기록 없음', body: '15분 안에 입장 없음', meta: '시작 후 15분', fig: '1271:67701' },
          { title: '노쇼 판정', body: '자동(15분) 또는 관리자 수동', fig: '1271:67712' },
          { title: '다시 예약 가능', body: '남은 시간대는 자동으로 풀려 다른 예약을 받습니다', meta: '14:15 – 16:00', fig: '1271:67721' },
          { title: '회원 기록', body: '회원별 노쇼 횟수 +1 누적', fig: '1271:67734' },
        ],
        note: '예: 2층 1코트 예약 14:00 – 16:00',
      },
    ],
    screen: {
      image: {
        src: '/img/solutions/sports-facility-screen.png',
        width: 1920,
        height: 1123,
        alt: '시옷 통합 관제 대시보드 예시 화면 — 전력 사용량, 디바이스 연결, 환경 센서, 재실·출입, 자동화 로그',
      },
      heading: '한 플랫폼에서 보는 회원 이력과 현장 상태',
      lead: '회원 관리에 방문 · 노쇼가 쌓이고, 시옷 통합 관제 · 도면 화면에서 코트별 전력과 장비 상태를 확인합니다. 직원이 없어도 누가 언제 썼는지, 지금 어디가 켜져 있는지 압니다.',
      items: [
        { title: '오늘 전력 사용량', body: '코트 · 시간대별 사용량과 추이를 한눈에 봅니다', fig: '1272:67790', icon: 'chart' },
        { title: '장비 상태 · 바로 제어', body: '켜져 있는 조명 · 냉난방을 도면 위에서 확인하고 끕니다', fig: '1272:67794', icon: 'remote' },
        { title: '이상 알림', body: '장비 이상이나 상태 변화를 관리자에게 바로 알립니다', fig: '1272:67798', icon: 'alarm' },
        { title: '회원 관리', body: '회원별 방문 · 노쇼 횟수와 태그 · 메모를 함께 관리', fig: '1272:67777', icon: 'user' },
      ],
    },
    outcomes: {
      heading: '실제 예약 하루치로 본, 예약된 시간에만 켜지는 코트 전원',
      lead: '2층 1코트 · 2층 2코트 · 2층 3코트 · 5층 4코트 · 5층 5코트 · 5층 6코트, 코트 6면의 전원 일정을 그렸습니다. 예약 5분 전 ON, 종료 5분 뒤 OFF (현장 설정). 예약이 없는 코트와 시간에는 전원이 들어가지 않습니다.',
      viz: 'stats',
      items: [
        { title: '48시간', body: '09–24시 예약, 코트 6면 합계', fig: '1270:67806' },
        { title: '49시간 20분', body: '전원이 켜진 시간 (예약 앞뒤 5분 포함)', meta: '영업시간 내내 켰다면 90시간', fig: '1270:67810' },
        { title: '약 45%', body: '켜진 시간 줄어듦 (15시간 × 6면 기준)', fig: '1270:67817' },
      ],
      note: '계산은 이날 예약 화면 기준 예시',
    },
    related: ['/solutions/unmanned-automation'],
  },
  {
    slug: 'relax-room',
    title: '릴렉스룸 — 빈자리가 보이는 휴게실',
    description:
      '안마의자는 전력으로, 수면 베드는 레이더로 자리별 재실을 판단해 빈자리 · 남은 시간 · 빈 방 에너지 · 예약을 한 번에 관리합니다.',
    lead: '문을 열어 보지 않아도, 빈자리와 남은 시간이 보입니다. 자리별 재실 데이터 하나로 빈자리 · 이용 시간 · 빈 방 에너지 · 예약을 한 번에 관리합니다.',
    leadFig: '1187:62996',
    hero: {
      kind: 'signal',
      inputs: [
        { title: '재실 감지', fig: '573:24755', icon: 'seat' },
        { title: '작동 전력', fig: '1187:63010', icon: 'plug' },
        { title: '문열림', fig: '1187:63015', icon: 'door' },
      ],
      core: '시옷',
      outputs: [
        { title: '현황판', fig: '573:25065', icon: 'board' },
        { title: '앱 알림', fig: '573:25117', icon: 'bell' },
        { title: '전원 OFF', fig: '573:25198', icon: 'power' },
        { title: '조명 · 공조', fig: '573:24775', icon: 'lamp' },
      ],
    },
    problems: {
      heading: '쉬러 온 사람이 자리를 찾느라 쉬지 못하는 휴게실',
      items: [
        { title: '문을 열어 봐야 아는 빈자리', fig: '573:24749', icon: 'door' },
        { title: '안마의자 · 베드 장시간 점유', fig: '573:24759', icon: 'seat' },
        { title: '아무도 없는데 조명 · 냉난방', fig: '573:24769', icon: 'power' },
        { title: '예약만 하고 비워 둔 자리', fig: '573:24779', icon: 'calendar' },
        { title: '이용 기록 없이 감으로 운영', fig: '573:24789', icon: 'chart' },
      ],
    },
    flow: {
      heading: '빈자리 확인 → 입실 확인 → 이용 중 → 자동 종료 → 퇴실 · 정리',
      lead: '직원이 없어도 순서는 그대로: 확인 · 입실 · 이용 · 종료 · 정리가 자동으로.',
      items: [
        { title: '빈자리 확인', body: '자리별 빈자리 실시간 확인 · 원하는 자리 바로 예약', meta: 'STEP 1', fig: '573:25156', icon: 'seat' },
        { title: '입실 확인', body: '예약 자리 착석 시 자동 입실 · 미입실 시 예약 자동 반납', meta: 'STEP 2', fig: '573:25168', icon: 'check' },
        { title: '이용 중', body: '자는 동안에도 재실 유지 · 종료 10분 전 앱 알림', meta: 'STEP 3', fig: '573:25180', icon: 'bed' },
        { title: '자동 종료', body: '종료 시 안마의자 전원 OFF · 연장은 앱에서 바로', meta: 'STEP 4', fig: '573:25198', icon: 'power' },
        { title: '퇴실 · 정리', body: '빈 방 조명 · 공조 자동 OFF · 이용 기록 자동 저장', meta: 'STEP 5', fig: '573:25213', icon: 'lamp' },
      ],
    },
    features: [
      {
        heading: '자리마다 맞는 방식으로 감지',
        lead: '안마의자는 전력으로, 수면 베드는 레이더로 판단합니다.',
        items: [
          { title: '수면 베드', body: '정지 인체 레이더로 자는 동안에도 재실 유지', fig: '1187:63005', icon: 'bed' },
          { title: '안마의자', body: '스마트 플러그로 작동 전력 감지, 종료 시 전원 자동 OFF', fig: '1187:63010', icon: 'plug' },
          { title: '문열림 센서', body: '입실 · 퇴실 기록, 미입실 시 예약 자동 반납', fig: '1187:63017', icon: 'door' },
        ],
      },
      {
        heading: '공간마다 다른 기준으로, 확인이 필요한 순간만 알림',
        viz: 'alerts',
        items: [
          { title: '20분 이상 재실', body: '안전 확인 알림', meta: '화장실', fig: '605:31631', icon: 'alarm' },
          { title: '30분 초과', body: '시간 초과 안내', meta: '안마의자실', fig: '605:31640', icon: 'bell' },
          { title: '60분 이상 재실', body: '안전 확인 알림', meta: '안마의자실', fig: '605:31641', icon: 'alarm' },
          { title: 'CO₂ 1000ppm 이상', body: '환기 알림', meta: '릴렉스룸', fig: '605:31650', icon: 'wind' },
          { title: '센서 끊김', body: '점검 요청', meta: '관리자 대시보드', fig: '605:31617', icon: 'wifi' },
        ],
      },
      {
        heading: '공간마다 쉬는 방식이 다르기에, 구성도 다르게',
        items: [
          { title: '사옥 휴게실 · 안마의자 존', body: '스마트 플러그: 이용 종료 시 전원 OFF', fig: '573:25092', icon: 'sofa' },
          { title: '사옥 · 공유오피스 수면실', body: '재실 감지 센서: 베드별 빈자리 · 이용 시간', fig: '573:25097', icon: 'bed' },
          { title: '병원 · 요양시설 당직실', body: '재실 감지 센서: 근무자 수면 중 표시', fig: '573:25102', icon: 'user' },
          { title: '기숙사 · 연수원 수면실', body: '예약 연동: 정해진 시간만 이용', fig: '573:25107', icon: 'home' },
          { title: '찜질방 · 스파 수면실', body: '동작 · 재실 감지: 구역별 빈자리 표시', fig: '573:25112', icon: 'drop' },
          { title: '공항 · 터미널 라운지', body: '예약 연동: 시간제 이용 · 노쇼 자동 반납', fig: '573:25117', icon: 'gate' },
        ],
        note: '현황판 · 앱 화면은 예시 · 사옥 휴게실 · 안마의자 존, 수면실, 당직실, 라운지 등 공간에 맞춰 구성',
      },
    ],
    screen: {
      image: {
        src: '/img/solutions/relax-room-screen.png',
        width: 1920,
        height: 1080,
        alt: '휴게 공간 현황판 예시 화면 — 화장실 칸별 사용 여부, 안마의자 남은 시간, 릴렉스룸 혼잡도와 실내 환경',
      },
      heading: '이용자 앱 하나로 확인 · 예약 · 연장까지',
      lead: '문을 열어 보지 않아도: 빈자리는 앱에서, 남은 시간은 알림으로. 시옷 통합관제: 휴게 공간과 건물 설비를 같은 계정으로 관리합니다.',
      items: [
        { title: '자리별 빈자리 확인', body: '안마의자 · 수면 베드 앱 · 현황판 동시 표시', fig: '573:25264', icon: 'phone' },
        { title: '앱 예약 · 자동 입실', body: '원하는 자리 예약, 착석하면 자동 입실', fig: '573:25270', icon: 'calendar' },
        { title: '종료 알림 · 연장', body: '종료 10분 전 알림, 앱에서 바로 연장', fig: '573:25276', icon: 'bell' },
        { title: '노쇼 자동 반납', body: '시작 후 미입실 시 자리 자동 반납', fig: '573:25282', icon: 'unlock' },
        { title: '재실 현황판', body: '화장실 칸 · 안마의자 · 혼잡도 표시', fig: '573:25066', icon: 'board' },
        { title: '관리자 대시보드', body: '화장실 칸 · 안마의자 · 휴게실 인원을 층별로 확인', fig: '573:25380', icon: 'office' },
      ],
      note: '예시 화면',
    },
    related: ['/siot/lounge'],
  },
  {
    slug: 'hotel-smart-room',
    title: '호텔 스마트룸 — 빈 객실이 스스로 절전',
    description:
      '레이더 재실센서가 잠든 사람까지 감지해 빈 객실을 절전하고, 호텔은 한 화면으로 보고 투숙객은 앱으로 객실을 제어합니다.',
    lead: '사람이 조작하지 않아도 스스로 움직이는 객실. 레이더 재실센서가 잠든 사람까지 감지해, 카드키가 꽂혀 있어도 빈 객실이면 절전합니다. 호텔은 한 화면으로 보고, 투숙객은 앱으로 제어합니다.',
    leadFig: '1192:62978',
    hero: {
      kind: 'signal',
      inputs: [
        { title: '재실', fig: '666:32669', icon: 'seat' },
        { title: '창문', fig: '666:32669', icon: 'door' },
        { title: '온습도', fig: '666:32669', icon: 'thermo' },
      ],
      core: '시옷',
      outputs: [
        { title: '냉난방', fig: '666:32695', icon: 'fan' },
        { title: '조명', fig: '666:32695', icon: 'lamp' },
        { title: '전원', fig: '666:32695', icon: 'power' },
        { title: '알림', fig: '666:32695', icon: 'bell' },
      ],
    },
    flow: {
      heading: '감지 → 판단 → 반응',
      lead: '사람이 조작하지 않아도 스스로 움직이는 객실.',
      items: [
        { title: '감지', body: '재실 · 창문 · 온습도 · 에너지', fig: '666:32669', icon: 'cam' },
        { title: '판단', body: '(시옷)이 상황에 맞게 결정', fig: '666:32687', icon: 'merge' },
        { title: '반응', body: '냉난방 · 조명 · 전원 자동, 알림', fig: '666:32695', icon: 'bolt' },
      ],
    },
    features: [
      {
        heading: '카드키가 꽂혀 있어도, 빈 객실이면 절전',
        lead: '투숙객은 외출, 카드키는 꽂아 둔 채. 가만히 있거나 잠든 사람도 재실로 감지하고, 카드키를 꽂아 둔 외출도 공실로 판별합니다.',
        viz: 'compare',
        items: [
          { title: '판단', meta: '카드키 꽂힘 → 재실로 오판', body: '레이더 · 사람 없음 → 공실로 판단', fig: '683:32963', icon: 'cam' },
          { title: '냉방', meta: '18°C 냉방 유지', body: '25°C로 복귀', fig: '683:32976', icon: 'fan' },
          { title: '조명 · TV', meta: '켜짐', body: '끄기', fig: '683:32977', icon: 'tv' },
          { title: '결과', meta: '빈 객실 종일 냉방 · 조명 · TV, 전력 낭비', body: '빈 객실 자동 절전, 투숙객 귀가 시 즉시 복귀', fig: '683:33014', icon: 'power' },
        ],
      },
      {
        heading: '외출 시간에 따른 단계적 절전',
        viz: 'steps',
        items: [
          { title: '외출 감지', body: '카드키 꽂고 외출, 레이더로 공실 확인', meta: '외출', fig: '708:33156' },
          { title: '1단계 절전', body: '냉방 25°C · 난방 20°C, 조명 · TV 끄기', meta: '+1시간', fig: '708:33168' },
          { title: '2단계 절전', body: '송풍 · 정지로 빈 객실 냉난방 최소화', meta: '+3시간', fig: '708:33175' },
          { title: '귀가 · 복귀', body: '즉시 설정 온도 복귀, 앱으로 미리 가동 가능', meta: '귀가', fig: '708:33182' },
        ],
        note: '시간 · 온도 기준은 모두 호텔 운영 기준에 맞춰 변경 가능',
      },
      {
        heading: '상황별 자동 동작으로 막는 낭비 전력',
        viz: 'alerts',
        items: [
          { title: '에어컨 가동 중 창문 개방', body: '송풍으로 전환, 장시간 열려 있으면 알림', fig: '675:32741', icon: 'wind' },
          { title: '지나치게 낮은 설정 온도 (예: 18°C)', body: '1시간 이상 지나면 23°C로 자동 롤백', fig: '675:32753', icon: 'thermo' },
          { title: '카드키 제거 · 체크아웃', body: '객실 전체 소등 · 대기전력 차단, 공실 모드로 전환', fig: '675:32764', icon: 'key' },
          { title: '청소 완료', body: '객실 전체 소등 · 대기전력 차단', fig: '675:32774', icon: 'check' },
          { title: '전력 피크 시간대', body: '관리자가 관제 화면에서 전 객실 설정 온도를 일괄 조정', fig: '675:32783', icon: 'bolt' },
        ],
      },
    ],
    screen: {
      image: {
        src: '/img/solutions/hotel-smart-room-screen.png',
        width: 1920,
        height: 1175,
        alt: '호텔 관제 대시보드 예시 화면 — 층별 객실 현황(재실·공실·청소·요청)과 실시간 알림',
      },
      heading: '한 화면으로 보는 호텔, 간편하게 제어하는 투숙객',
      lead: '휴대폰 접속은 하루 단위로 관리해 이전 투숙객 접근을 차단합니다. 매일 15:00 세션 자동 초기화.',
      items: [
        { title: '객실 현황', body: '재실 객실 · 공실 · 절전 중 · 청소 진행 · 처리 대기 요청', fig: 'I730:33396;667:32697', icon: 'board' },
        { title: '투숙객 앱', body: '쾌적한 온 · 습도 자동 유지 · 누워서 객실 전체 제어 · 전화 없는 서비스 요청', fig: '1192:63409', icon: 'phone' },
        { title: '서비스 요청', body: '룸서비스 · 수건 · 생수는 프런트 연결, 인포메이션 번호로 바로', fig: '677:32909', icon: 'bell' },
        { title: '청소 시간 예약', body: '원하는 시각에 청소', fig: '677:32916', icon: 'calendar' },
        { title: '청소 자동 흐름', body: '모바일 청소 요청 → 담당자 앱 배정 · 완료 → 완료 후 자동 절전 → 관리자 완료 알림', fig: '676:32885', icon: 'clip' },
        { title: '접속 방식', body: '객실 TV QR · 프런트 태블릿 + 문자 · 객실 제어용 태블릿, 호텔 환경에 맞춰 고르거나 함께 운영', fig: '665:32752', icon: 'qr' },
      ],
      note: '시간 · 온도 기준은 호텔 운영 기준에 맞춰 변경 가능 · 화면은 예시',
    },
    outcomes: {
      heading: '전력 사용량을 바꾸는 설정온도 1℃',
      viz: 'stats',
      items: [
        { title: '약 4.7%', body: '냉방 설정온도 1°C 상향 시 전력 사용량 절감', meta: '서울신문, 2023', fig: '676:32693' },
      ],
    },
    related: ['/solutions/smart-building'],
  },
];
