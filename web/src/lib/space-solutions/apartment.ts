import type { SpaceSolution } from './types';

/** 아파트·공동주택 — 제안서 행 순서. */
export const APARTMENT: readonly SpaceSolution[] = [
  {
    slug: 'apartment-smart-home',
    title: '공동주택 스마트홈 — 입주민 앱 하나로',
    description:
      '커뮤니티 시설 예약·관리비·세대 기기 제어·공동현관 출입까지 입주민 앱 하나로 연결하는 공동주택 스마트홈. Entry부터 단계적으로 확장합니다.',
    lead: '단지 커뮤니티와 세대를 하나의 앱으로. 커뮤니티 시설 예약·관리비·세대 기기 제어·출입까지 입주민 앱 하나로 연결해, 관리사무소에 묻던 일을 앱에서 해결합니다.',
    leadFig: '1193:63173',
    problems: {
      heading: '입주민이 찾아가야 하는 창구 5곳',
      items: [
        { title: '관리사무소 전화', fig: '197:6766', icon: 'phone' },
        { title: '게시판 공지', fig: '197:6769', icon: 'board' },
        { title: '안내 방송', fig: '197:6772', icon: 'megaphone' },
        { title: '종이 고지서', fig: '197:6775', icon: 'bill' },
        { title: '현장 방문 예약', fig: '197:6778', icon: 'visit' },
      ],
    },
    flow: {
      heading: '입주민 앱 하나에 모이는 네 가지',
      hub: '입주민 앱 · 아파트모아',
      items: [
        { title: '단지 커뮤니티', body: '피트니스·독서실 예약 · 공지·게시판 · 게스트룸 대기', fig: '197:6706', icon: 'community' },
        { title: '관리사무소', body: '관리비 조회·자동납부 · 민원 접수 · 방송·공지 발송', fig: '197:6717', icon: 'office' },
        { title: '세대(우리 집)', body: '조명·난방 원격 제어 · 대기전력 콘센트 · 외출 모드 일괄 OFF', fig: '197:6728', icon: 'home' },
        { title: '단지 출입', body: '공동현관 앱 출입 · 커뮤니티 시설 게이트 · 방문객 출입 이력', fig: '197:6739', icon: 'gate' },
      ],
    },
    features: [
      {
        heading: '세대 안: 방마다 필요한 기기만',
        viz: 'floorplan',
        lead: '33평형(115㎡) 한 세대 구축 예시 — 침실 3 · 거실 1 · 욕실 2 · 주방 1 · 발코니 기준.',
        items: [
          { title: '스마트 조명', body: 'HCL LED 조명 · 스마트 스위치 · 디밍', fig: '197:6845', icon: 'lamp' },
          { title: '커튼 · 블라인드', body: '조도·태양 주기 연동 자동 개폐', fig: '197:6849', icon: 'curtain' },
          { title: '냉난방 · 환기', body: 'HVAC · 환기 시스템 원격·자동 제어', fig: '197:6853', icon: 'fan' },
          { title: '안전 · 보안', body: '누수 감지 · 동작 감지 · 문열림 센서', fig: '197:6857', icon: 'alarm' },
          { title: '엔터테인먼트', body: '스피커 · TV · 월패드 장면 제어', fig: '197:6861', icon: 'tv' },
        ],
        note: '구성은 예시입니다.',
      },
      {
        heading: '필요한 만큼 고르는 세 가지 단계',
        viz: 'tiers',
        items: [
          { title: 'Entry 패키지', meta: '기본', body: '스마트 월패드 중심의 조명·환기 시스템 원격 제어와 자동화', fig: '197:6813' },
          { title: 'Advanced 패키지', meta: '확장', body: 'Entry 전체 + 조명 밝기·색온도, 커튼·블라인드의 조도·태양 주기 연동 자동 제어', fig: '197:6822' },
          { title: 'Premier 패키지', meta: '전체', body: '스마트홈의 모든 기능을 담은 최상위 구성. 세대 전체를 하나의 자동화로', fig: '197:6831' },
        ],
        note: 'Entry에서 시작해 Advanced · Premier로, 같은 시옷 플랫폼 위에서 단계적으로 확장합니다.',
      },
    ],
    screen: {
      heading: '입주민 앱 · 아파트모아',
      lead: '커뮤니티 · 관리비 · 우리 집 · 출입이 한 화면에 모입니다.',
      image: {
        src: '/img/solutions/apartment-smart-home-screen.png',
        width: 468,
        height: 1012,
        alt: '입주민 앱 첫 화면 — 커뮤니티, 방문차량, 공동현관문, 아파트민원, 일정, 선거, 관리비 아이콘과 관리비 안내 카드',
        phone: true,
      },
      items: [],
    },
    outcomes: {
      heading: '관리사무소에 묻던 일을 앱에서',
      items: [
        {
          title: '창구 5곳 → 앱 하나',
          body: '전화·게시판·방송·고지서 대신 커뮤니티 예약 · 관리비 · 공지·알림 · 세대 제어 · 출입을 앱에서.',
          fig: '197:6760',
          icon: 'merge',
        },
        {
          title: '운영 경험',
          body: '서초그랑자이 · 과천자이 커뮤니티 솔루션과 아파트모아 앱 운영 경험을 세대 IoT까지 확장한 입주민 통합 서비스입니다.',
          fig: '197:6752',
          icon: 'building',
        },
      ],
    },
    related: ['/solutions/smart-home'],
  },
  {
    slug: 'community-center',
    title: '커뮤니티센터 시설관리 — 한 앱으로',
    description:
      'GX·피트니스·골프연습장·수영장 등 시설별 전등·냉난방·전자제품을 유선 공사 없이 스마트폰·PC로 원격 제어하는 커뮤니티센터 솔루션.',
    lead: '시설마다 다른 설비를, 한 앱에서. 관리사무소에서 커뮤니티센터까지 유선 공사 없이, 스마트폰 · PC로 모든 시설의 전등 · 냉난방 · 전자제품을 제어합니다.',
    leadFig: '1194:63166',
    hero: {
      kind: 'board',
      rooms: ['GX', '피트니스', '골프연습장', '수영장', '사우나', '독서실', '회의실'],
      states: [
        { title: 'ON', fig: '1194:63212' },
        { title: 'OFF', fig: '1194:63212' },
      ],
    },
    problems: {
      heading: '커뮤니티센터의 세 가지 고민',
      items: [
        { title: '인건비 부담', body: '시설마다 관리 인력이 따로 필요', fig: '197:6943', icon: 'bill' },
        { title: '에너지 비효율', body: '이용자 없는 시간에도 조명 · 냉난방 가동', fig: '197:6956', icon: 'power' },
        { title: '안전 관리', body: '수동 점검 · 고장 시 초기 대응 지연', fig: '197:6969', icon: 'shield' },
      ],
    },
    flow: {
      heading: '원격 관리 → 자동 소등 → 모니터링',
      items: [
        { title: '원격 관리', body: '관리사무소 한 곳에서 전 시설 원격 관리', fig: '197:6949', icon: 'office' },
        { title: '자동 소등', body: '이용 시간 외 자동 소등 · 냉난방 차단', fig: '197:6962', icon: 'lamp' },
        { title: '모니터링', body: '상태 모니터링 · 이상 시 즉시 알림', fig: '197:6975', icon: 'alarm' },
      ],
    },
    features: [
      {
        heading: '시설마다 필요한 제어가 다릅니다',
        lead: 'ON/OFF · 작동 상태 · 전력 사용 확인, 그룹 제어 · 자동화를 스마트폰과 관리자 PC에서.',
        items: [
          { title: 'GX', body: '전등 · 냉난방 · 음향 · 재실 관리', fig: '197:6902', icon: 'speaker' },
          { title: '피트니스', body: '전등 · 냉난방 · 운동기구 전원', fig: '197:6906', icon: 'power' },
          { title: '골프연습장', body: '전등 · 냉난방 · 빔프로젝터 · PC', fig: '197:6910', icon: 'tv' },
          { title: '수영장', body: '전등 · 환기 · 수온 모니터링', fig: '197:6914', icon: 'drop' },
          { title: '사우나', body: '전등 · 환기 · 수전 · 냉난방', fig: '197:6918', icon: 'fan' },
          { title: '독서실', body: '전등 · 냉난방 · 재실 관리', fig: '197:6922', icon: 'book' },
          { title: '회의실', body: '전등 · 냉난방 · AV 장비', fig: '197:6926', icon: 'office' },
          { title: '시설 확장', body: '스위치 교체만으로 추가', fig: '1194:63200', icon: 'plug' },
        ],
      },
      {
        heading: '자동화 규칙 예시',
        items: [
          { title: '22시 전체 OFF', fig: '1194:63264', icon: 'power' },
          { title: '재실 미감지 5분 후 OFF', fig: '1194:63264', icon: 'seat' },
          { title: '28℃ 초과 시 에어컨 ON', fig: '1194:63264', icon: 'fan' },
        ],
        note: '자동화 규칙은 예시입니다.',
      },
      {
        heading: '커뮤니티센터 전체를 무선으로',
        lead: 'CoSS 무선 통신(Sub-GHz 대역 자체 무선 프로토콜)으로 다층 · 대규모 건물도 안정적으로 연결합니다.',
        items: [
          { title: '게이트웨이', body: '인터넷 단절 시에도 자동화 유지 · 자동화 규칙 게이트웨이에 저장', fig: '377:7130', icon: 'wifi' },
          { title: '스마트 스위치', body: '기존 전등 스위치 교체만으로 전등 전원 제어', fig: '376:7198', icon: 'lamp' },
          { title: '스마트 플러그', body: '전자제품 전원 제어 · 실시간 전력 측정', fig: '376:7203', icon: 'plug' },
          { title: '멀티 리모컨', body: 'IR 리모컨 가전 일괄 제어', fig: '376:7208', icon: 'remote' },
          { title: '재실 센서', body: '미세 움직임 감지 · 재실 연동 자동화', fig: '376:7213', icon: 'seat' },
          { title: '환경 센서', body: '온도 · 습도 기반 자동화', fig: '376:7218', icon: 'thermo' },
        ],
        note: '별도 배선 · 배관 공사 없이 설치 즉시 사용, 시설을 추가해도 같은 방식으로 확장합니다.',
      },
    ],
    screen: {
      heading: '커뮤니티센터 시설 지도',
      image: {
        src: '/img/solutions/community-center-screen.png',
        width: 1920,
        height: 752,
        alt: '관리사무실·관제실에서 커뮤니티센터의 GX·피트니스·골프연습장·수영장·사우나·독서실·회의실을 제어하는 구성도',
      },
      items: [],
      note: '화면은 예시입니다.',
    },
    outcomes: {
      heading: '반복 점검과 제어는 시스템으로',
      items: [{ title: '관리 인력은 입주민 서비스에 집중', fig: '197:6936', icon: 'community' }],
    },
    related: [],
  },
  {
    slug: 'cloud-lobby-phone',
    title: '클라우드 로비폰 — 어디서든 받는 호출',
    description:
      '공동현관 로비폰을 클라우드에 연결해 세대 월패드·입주민 스마트폰·관리실이 같은 방문자 호출을 받는 교체형 솔루션입니다.',
    lead: '어디서든 받는 공동현관 호출. 공동현관 로비폰을 클라우드에 연결해, 세대 월패드 · 입주민 스마트폰 · 관리실이 같은 호출을 받습니다.',
    leadFig: '1195:63160',
    hero: {
      kind: 'gate',
      methods: [
        { title: '방문자 호출', fig: '1195:63168', icon: 'phone' },
        { title: '비밀번호', fig: '1195:63168', icon: 'lock' },
        { title: '카드', fig: '1195:63168', icon: 'card' },
      ],
      gate: '공동현관',
    },
    flow: {
      heading: '공동현관 로비폰 → 시옷 클라우드 → 세 곳이 같은 호출',
      hub: '시옷 클라우드',
      items: [
        { title: '공동현관 로비폰', body: '방문자 호출 · 비밀번호 · 카드', fig: '197:7027', icon: 'door' },
        { title: '세대 월패드', body: '집 안에서 영상 확인 · 문 열림', fig: '197:7038', icon: 'tv' },
        { title: '입주민 스마트폰', body: '외출 중에도 방문자 응대', fig: '197:7043', icon: 'phone' },
        { title: '관리실 PC', body: '공용부 호출 · 출입 기록 관리', fig: '197:7048', icon: 'office' },
      ],
      lead: '시옷 클라우드가 호출을 중계하고 기록을 저장합니다.',
    },
    features: [
      {
        heading: '방문자가 누르면, 세 곳이 같은 호출을 받습니다',
        items: [
          { title: '영상 호출', meta: '세대 월패드', body: 'HD 영상통화', fig: '197:7050', icon: 'tv' },
          { title: '원격 개방', meta: '입주민 스마트폰', body: '앱에서 바로 문 열기', fig: '197:7053', icon: 'unlock' },
          { title: '출입 기록', meta: '관리실 PC', body: '클라우드 보관', fig: '197:7056', icon: 'clip' },
        ],
      },
      {
        heading: '구축 방식',
        items: [
          { title: '교체 방식', body: '기존 로비폰 · 세대 월패드 교체', fig: '1195:63214', icon: 'merge' },
          { title: '배선 최소화', body: '공용부 배선 최소화', fig: '1195:63216', icon: 'plug' },
          { title: '하나로 연결', body: '입주민 앱까지 하나로 연결', fig: '1195:63218', icon: 'phone' },
        ],
        note: '기존 로비폰 · 세대 월패드를 교체하는 방식이라 공용부 배선을 최소화합니다 · 출입 기록은 클라우드에 보관',
      },
    ],
    outcomes: {
      heading: '실제 단지에서 운영 중',
      items: [
        { title: '마포 도화현대홈타운 2차', body: '클라우드 로비폰', fig: '1195:63203', icon: 'building' },
        { title: '용인 정석 베르데파크', body: '클라우드 로비폰', fig: '1195:63206', icon: 'building' },
        { title: '광교 레이크 스위첸', body: '502세대 · 공동현관 로비폰 + 세대 월패드 교체', fig: '1195:63210', icon: 'building' },
      ],
    },
    related: [],
  },
  {
    slug: 'guard-phone-parking',
    title: '경비폰·주차관제 — 관리실 한 곳으로',
    description:
      '호출벨·경비폰을 인터넷에 연결하면 바로 사용합니다. 주간엔 모든 경비실이, 야간엔 경비실 한 곳이 모든 게이트 호출에 응대합니다.',
    lead: '초소 세 곳의 일을 관리실 한 곳에서. 호출벨 · 경비폰을 인터넷에 연결하면 바로 사용합니다.',
    leadFig: '1196:63160',
    hero: {
      kind: 'signal',
      inputs: [
        { title: '정문 도어폰', fig: '1196:63192', icon: 'door' },
        { title: '북문 도어폰', fig: '1196:63195', icon: 'door' },
        { title: '남문 도어폰', fig: '1196:63198', icon: 'door' },
      ],
      core: '통합 응대',
      outputs: [
        { title: '관리실 경비폰', fig: '1196:63201', icon: 'office' },
        { title: '스마트폰', fig: '1196:63202', icon: 'phone' },
        { title: '출입 기록', fig: '1196:63213', icon: 'clip' },
      ],
    },
    problems: {
      heading: '게이트마다 초소 · 24시간 상주',
      items: [
        { title: '정문 초소', body: '경비원 상주', fig: '1196:63172', icon: 'gate' },
        { title: '북문 초소', body: '경비원 상주', fig: '1196:63177', icon: 'gate' },
        { title: '남문 초소', body: '경비원 상주', fig: '1196:63182', icon: 'gate' },
      ],
    },
    flow: {
      heading: '도어폰 호출 → 관리실 응대 → 출입 기록',
      items: [
        { title: '도어폰 호출', body: '정문 · 북문 · 남문 도어폰', fig: '1196:63192', icon: 'door' },
        {
          title: '관리실 응대',
          body: '관리실 경비폰으로, 순찰 중엔 스마트폰으로 통합 응대',
          fig: '1196:63190',
          icon: 'phone',
        },
        { title: '출입 기록', body: '모든 기록을 클라우드에 암호화 저장', fig: '1196:63214', icon: 'clip' },
      ],
    },
    features: [
      {
        heading: '주간엔 모든 경비실, 야간엔 한 곳',
        viz: 'steps',
        items: [
          { title: '주간 운영', body: '게이트마다 경비실이 호출에 응대', fig: '1196:63210' },
          { title: '야간 운영', body: '경비실 한 곳이 모든 게이트 호출에 응대', fig: '1196:63212' },
        ],
      },
      {
        heading: '핵심 기능',
        items: [
          { title: '통합 응대', body: '관리자 1명이 모든 게이트 통합 응대', fig: '1143:63584', icon: 'headset' },
          { title: '영상통화 · 차단기', body: '스마트폰 영상통화 · 원격 차단기 제어', fig: '1143:63587', icon: 'phone' },
          { title: '간편한 설치', body: '기존 인터넷 연결, 배선공사 불필요', fig: '1143:63590', icon: 'wifi' },
        ],
      },
      {
        heading: '달라지는 것',
        items: [
          { title: '인건비 절감', body: '게이트별 상주 인력을 관리실 1곳으로', fig: '1196:63235', icon: 'bill' },
          { title: '보안 · 안전 강화', body: '출입 기록 암호화 저장 · 비상시 일괄 잠금/개방 · 장애 즉시 알림', fig: '1196:63239', icon: 'shield' },
          { title: '단지 가치 상승', body: '인근 단지 대비 차별화된 스마트 아파트', fig: '1196:63243', icon: 'building' },
        ],
      },
    ],
    screen: {
      heading: '경비폰 운영 구조',
      image: {
        src: '/img/solutions/guard-phone-parking-screen.png',
        width: 1920,
        height: 1010,
        alt: '경비폰 운영 구조 — 정문·북문·남문 도어폰과 차단기, 관리사무실, 스마트폰이 클라우드로 연결된 구성도',
      },
      items: [],
    },
    outcomes: {
      heading: '3년이면 1억 5천만 원',
      lead: '경비 인력 2명 절감 시 누적 인건비',
      viz: 'stats',
      items: [
        { title: '5,000만원', body: '1년', fig: '1196:63220' },
        { title: '1억원', body: '2년', fig: '1196:63223' },
        { title: '1.5억원', body: '3년', fig: '1196:63226' },
      ],
      note: '평균 연봉 2,500만원 × 2인 = 연 5,000만원 기준 · 통계청 경제활동인구조사(2024년 8월): 이전 서비스소개서 산출. 절감액은 위 가정에 따른 산출 예시이며 단지 조건에 따라 달라집니다.',
    },
    related: [],
  },
];
