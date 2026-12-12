import type { SpaceSolution } from './types';

/** 오피스·빌딩 — 제안서 행 순서. */
export const OFFICE: readonly SpaceSolution[] = [
  {
    slug: 'ai-copilot-building',
    title: 'AI 코파일럿 빌딩 — 말로 묻는 관제',
    description:
      '관리자 웹과 시옷 앱에서 말로 묻고 목소리로 듣는 빌딩 관제. 이상 징후와 자동화는 빌딩이 먼저 제안하고, 승인은 담당자가 합니다(개발 중).',
    lead: '말로 묻고, 목소리로 듣고, 빌딩이 먼저 제안합니다. 관리자 웹과 시옷 앱 어디서나 시옷 인텔리전스를 불러 조회·제어·자동화·보고를 말 한 마디로 끝냅니다.',
    leadFig: '1154:62845',
    flow: {
      heading: '감지 → 판단 → 제안 → 승인 → 실행',
      loop: true,
      lead: '센서와 사용 패턴을 24시간 지켜보다가 이슈와 자동화를 먼저 제안합니다. 판단과 승인은 사람이, 실행은 시옷이 맡습니다.',
      items: [
        { title: '감지', body: '전력·온습도·재실·예약·날씨 데이터를 상시 수집', fig: '531:24417' },
        { title: '판단', body: '평소 패턴과 비교해 이상 징후와 낭비를 발견', fig: '531:24426' },
        { title: '제안', body: '음성과 알림으로 담당자에게 먼저 말을 건넴', fig: '531:24438' },
        { title: '승인', meta: '사람', body: '담당자가 한 번에 승인하거나 보류', fig: '531:24449' },
        { title: '실행·학습', body: '자동화를 실행하고, 결과가 다음 판단의 기준이 됨', fig: '1154:63057' },
      ],
      note: '시옷 인텔리전스는 개발 중인 기능입니다.',
    },
    features: [
      {
        heading: '말 한 마디로 끝나는 관제 업무',
        viz: 'quotes',
        lead: '메뉴를 찾아 들어가던 일을 말 한 마디로 끝내고, 결과는 관리자 웹 화면에 바로 띄웁니다.',
        items: [
          { title: '조회', meta: '“어제 전력을 제일 많이 쓴 층은?”', body: '3층이 412kWh로 가장 많았어요. 공조기 가동이 평소보다 2시간 길었어요.', fig: '538:24520' },
          { title: '제어', meta: '“3층 회의실 기기 전부 꺼줘”', body: '3층 회의실 기기 7대를 모두 껐어요. 내일 첫 예약 10분 전에 다시 켤게요.', fig: '538:24560' },
          { title: '자동화', meta: '“평일 저녁 7시에 1층 조명 끄는 규칙 만들어줘”', body: '규칙 초안을 만들었어요. 저장하면 오늘 저녁부터 적용돼요.', fig: '538:24591' },
          { title: '보고', meta: '“이번 달 에너지 리포트 요약해줘”', body: '이번 달 전력은 지난달보다 6% 줄었어요. 리포트를 관리자 메일로 보냈어요.', fig: '538:24627' },
        ],
        note: '답변은 개념 화면의 예시이고, 수치도 예시입니다.',
      },
      {
        heading: '관제 화면 어디서나 부르는 시옷 인텔리전스',
        viz: 'caps',
        items: [
          { title: '어디서나 호출', body: '관제 화면 어느 페이지에서나 마이크 버튼 한 번. 보던 화면을 떠나지 않고 묻습니다.', fig: '536:24540', icon: 'mic' },
          { title: '음성 인식(STT)', body: '말한 내용을 자막으로 바로 보여주고, 층·구역·설비 이름으로 해당 기기를 찾아갑니다.', fig: '536:24546', icon: 'caption' },
          { title: '음성 답변(TTS)', body: '핵심은 목소리로 읽어 주고, 숫자와 근거는 화면에 남겨 다시 확인할 수 있습니다.', fig: '536:24552', icon: 'speaker' },
          { title: '화면 연동·바로 제어', body: '답변의 근거가 된 위젯을 하이라이트하고, 그 자리에서 점검 예약과 기기 제어까지 이어집니다.', fig: '536:24558', icon: 'target' },
        ],
        note: '센서·정비 이력·매뉴얼을 근거로 답합니다.',
      },
    ],
    screen: {
      heading: '관리자 웹의 제안 센터',
      lead: '빌딩이 보낸 제안을 근거와 함께 모아 보여줍니다. 승인하면 자동화로 등록되고, 보류하면 다음 판단에 반영됩니다.',
      image: {
        src: '/img/solutions/ai-copilot-building-screen.png',
        width: 1059,
        height: 738,
        alt: '노트북에 띄운 시옷 관리자 웹 통합 관제 화면 — 전력 사용량, 디바이스 연결, 환경센서, 자동화 로그 위젯',
      },
      items: [
        { title: '우선순위 정렬', body: '안전, 고장 징후, 에너지 순으로 급한 제안부터 보여줍니다.', fig: '539:24599', icon: 'sort' },
        { title: '근거 첨부', body: '제안마다 그래프와 이력을 붙여, 왜 이 제안을 했는지 바로 확인합니다.', fig: '539:24605', icon: 'clip' },
        { title: '승인 한 번', body: '승인하면 자동화 규칙이나 점검 일정으로 등록되고, 보류하면 다음 판단에 반영합니다.', fig: '539:24611', icon: 'check' },
        { title: '음성 브리핑', body: '출근하면 오늘의 제안을 목소리로 요약해 들려줍니다. 앱 알림으로도 함께 받습니다.', fig: '539:24617', icon: 'speaker' },
      ],
      note: '시옷 인텔리전스는 개발 중인 기능이며, 화면은 개념 화면 · 수치는 예시입니다.',
    },
    related: ['/solutions/ai-building-bms', '/solutions/ai-office'],
  },
  {
    slug: 'smart-meeting-room',
    title: '스마트회의실 — 예약·IoT 제어 통합',
    description:
      '회의실 예약과 문·조명·냉난방·화면 제어를 하나로. 예약한 시간에만 내 폰이 열쇠이자 리모컨이 되고, 퇴실하면 기기가 자동으로 꺼집니다.',
    lead: '예약한 시간 동안, 내 폰이 회의실 열쇠이자 리모컨. 회의실 예약과 공간 IoT 제어를 하나로 묶은 솔루션입니다.',
    leadFig: '866:41783',
    problems: {
      heading: '사람이 준비하는 회의실',
      items: [
        { title: '메신저·엑셀로 주고받는 회의실 예약', fig: '197:5898', icon: 'chat' },
        { title: '문 앞에서 알 수 없는 사용 여부', fig: '197:5900', icon: 'door' },
        { title: '누구나 만질 수 있는 회의실 기기', fig: '197:5902', icon: 'hand' },
        { title: '회의 끝난 뒤 켜진 채 남는 장비', fig: '197:5904', icon: 'plug' },
      ],
    },
    flow: {
      heading: '예약 → 입실 → 발표 → 퇴실',
      lead: '사람은 예약만, 시옷이 문·조명·냉난방·화면을 예약 시간에 맞춰 움직입니다.',
      items: [
        { title: '예약', meta: '13:00', body: '앱에서 빈 회의실을 골라 예약', fig: '867:41805' },
        { title: '입실', meta: '14:00', body: 'QR을 찍으면 문이 열리고 조명·냉난방 ON', fig: '867:41894' },
        { title: '발표', meta: '14:05', body: '버튼 하나로 발표 모드 — 커튼·조명·화면', fig: '867:41978' },
        { title: '퇴실', meta: '15:00', body: '퇴실하면 자동으로 조명·냉난방·콘센트 OFF', fig: '867:42061' },
      ],
      note: '시각은 예시이고, 자동화 내용은 현장 설정에 따라 다릅니다.',
    },
    features: [
      {
        heading: '내 예약 시간에만, 내 폰이 리모컨',
        viz: 'permission',
        items: [
          { title: '예약자', body: '예약 시간 동안 회의실 기기를 제어할 수 있습니다.', fig: '868:42042', icon: 'unlock' },
          { title: '다른 사람', body: '예약자가 아니거나 예약 시간 밖이면 기기가 잠깁니다.', fig: '868:42052', icon: 'lock' },
          { title: '자율석 예약자', body: '내 자리 기기만 제어합니다.', fig: '868:42065', icon: 'seat' },
          { title: '예약 종료', body: '예약이 끝나면 권한이 자동으로 해제되고 기기가 꺼집니다.', fig: '868:42074', icon: 'power' },
        ],
      },
      {
        heading: '문 앞에서 바로 보는 공간 상태',
        viz: 'tablets',
        items: [
          { title: '명판', body: '문 옆 벽 태블릿에 회의실 이름과 층을 크게 표시. 관리자 웹에서 문구를 고치면 바로 반영됩니다.', fig: '889:42154' },
          { title: '예약 현황판', body: '문 옆 태블릿에 지금 상태(사용 중·입실 대기·비어 있음·점검 중)와 오늘 예약, QR 입실.', fig: '889:42166' },
          { title: '좌석 지도', body: '자율석 입구 태블릿에 빈 좌석과 좌석별 사용 현황. 입구에서 QR로 체크인합니다.', fig: '889:42186' },
        ],
      },
    ],
    screen: {
      heading: '관리자는 자리에서 모든 회의실을 한눈에',
      image: {
        src: '/img/solutions/smart-meeting-room-screen.png',
        width: 1576,
        height: 992,
        alt: '관리자 웹 회의실 예약 보드 — 회의실별로 시간대 예약이 가로 막대로 놓인 화면',
      },
      items: [
        { title: '예약 관리', body: '등록 · 30분 연장 · 강제 취소', fig: '870:42084', icon: 'calendar' },
        { title: '원격 제어', body: '문 열기 · 입실 · 퇴실 · 발표 모드 버튼', fig: '870:42098', icon: 'remote' },
        { title: '권한 규칙', body: '부서·직급별 예약 · 운영 시간 · 최대 사용', fig: '870:42106', icon: 'shield' },
        { title: '이용 통계', body: '회의실별 가동률 · 시간대별 이용 · 엑셀', fig: '870:42115', icon: 'chart' },
      ],
      note: '예약 보드 그림은 실제 화면을 단순화한 예시입니다.',
    },
    outcomes: {
      heading: '관련 레퍼런스',
      items: [
        {
          title: '미래에셋 공덕 사옥',
          body: '20층 규모 스마트 회의실과 전용 예약 앱 「미담」 구축. 예약 정보로 설비를 미리 가동하고, 재실 감지로 쓰지 않는 회의실을 자동으로 되돌립니다.',
          fig: '197:5927',
          icon: 'building',
        },
        {
          title: 'LG전자 서울역 본사',
          body: '컨퍼런스룸 스마트 회의실 IoT 솔루션과 앱 구축. 원터치 VIP 모드 · 스마트 글라스(PDLC) · 조명 디밍 · 스크린·프로젝터 연동.',
          fig: '197:5931',
          icon: 'building',
        },
      ],
    },
    related: ['/siot/meeting-room', '/solutions/smart-office'],
  },  {
    slug: 'power-monitoring',
    title: '전력관제 — 회로별 계측·자동 절감',
    description:
      '분전반부터 콘센트까지 전력을 계측하고 재실·조도·시간에 맞춰 자동 절감합니다. BEMS가 부담스러운 중소 공간을 위한 무선 에너지 관리입니다.',
    lead: '고지서 한 장 대신, 회로별로 보고 자동으로 줄입니다. 분전반부터 콘센트까지 계측하고, 재실·조도·시간에 맞춰 자동 절감합니다.',
    leadFig: '1158:63062',
    hero: {
      kind: 'signal',
      inputs: [
        { title: '전력미터', fig: '197:5970', icon: 'power' },
        { title: '스마트 플러그', fig: '197:5971', icon: 'plug' },
        { title: '재실 감지 센서', fig: '197:5997', icon: 'seat' },
      ],
      core: '시옷',
      outputs: [
        { title: '소등', fig: '1158:63132', icon: 'lamp' },
        { title: '공조 OFF', fig: '1158:63132', icon: 'fan' },
        { title: '디밍', fig: '1158:63137', icon: 'lamp' },
        { title: '월간 리포트', fig: '1158:63115', icon: 'chart' },
      ],
    },
    flow: {
      heading: '계측 → 분석 → 제어 → 리포트',
      loop: true,
      lead: '계측 → 분석 → 제어 → 리포트를 한 바퀴로. BEMS가 부담스러운 중소 공간을 위한 무선 에너지 관리입니다.',
      items: [
        { title: '계측', body: '분전반 회로별, 콘센트·기기별 전력을 실시간으로 수집', fig: '1158:63067' },
        { title: '분석', body: '구역·시간대·기기별 패턴에서 대기전력·야간 낭비를 탐지', fig: '1158:63081' },
        { title: '제어', body: '재실·조도·스케줄·피크 기준으로 냉난방·조명을 자동 절감', fig: '1158:63097' },
        { title: '리포트', body: '월간 사용량, 전월 대비 변화, 탄소 배출 환산을 리포트로', fig: '1158:63111' },
      ],
      note: '절감 기준은 현장에 맞춰 설정합니다(예시).',
    },
    features: [
      {
        heading: '사람이 잊어도, 자동으로 줄이는 6가지',
        items: [
          { title: '재실 기반 소등·공조 OFF', body: 'N분간 재실이 없으면 구역 단위로 OFF. 호흡까지 감지하는 레이더로 착석 중 소등을 막습니다.', fig: '1158:63133', icon: 'seat' },
          { title: '주광 연동 디밍', body: '창가 조도가 충분하면 창측 조명 감광. 조명 최대 50개 그룹을 0-10V로 디밍합니다.', fig: '1158:63138', icon: 'lamp' },
          { title: '피크 전력 관리', body: '피크 임계에 다가가면 공용부 디밍부터, 다음 단계로 냉방 설정 온도 1℃ 상향.', fig: '1158:63143', icon: 'chart' },
          { title: '스케줄 일괄 제어', body: '영업 시작·종료에 맞춘 일괄 ON/OFF. 기존 스위치 뒤 모듈 장착만으로 스마트화합니다.', fig: '1158:63148', icon: 'calendar' },
          { title: '대기전력 차단', body: '퇴근·영업 종료 시 콘센트 전원 차단. 냉장고·서버 등 상시 전원 기기는 예외 처리합니다.', fig: '1158:63153', icon: 'plug' },
          { title: '고부하·난방 운전', body: '온수기 같은 고부하 기기를 시간대별로 운전. 난방 밸브 8회로를 구역별로 개별 제어합니다.', fig: '1158:63158', icon: 'power' },
        ],
      },
      {
        heading: '무엇이 달라지나',
        viz: 'compare',
        items: [
          { title: '전기 사용량', meta: '월말 고지서로 보는 전기 — 총액만 알고 새는 곳은 모름', body: '회로·기기별 사용량 실시간 확인', fig: '1158:63166' },
          { title: '소등·절감', meta: '사람이 돌며 소등, 놓치면 밤새 점등', body: '재실·스케줄 기반 자동 차단·절감', fig: '1158:63168' },
          { title: '절감 기록', meta: '절감 노력이 기록으로 남지 않음', body: '월간 리포트로 개선 효과 확인', fig: '1158:63170' },
        ],
      },
      {
        heading: '고지서 대신 회로별로 보는 전기',
        lead: '계측 · 판단 · 제어 · 연동 장비로 구성합니다.',
        items: [
          { title: '스마트 전력미터', meta: 'PMM-300', body: '계측', fig: '197:6103', icon: 'power' },
          { title: '스마트 플러그', meta: 'LS159', body: '계측', fig: '197:6107', icon: 'plug' },
          { title: '벽부형 스마트 콘센트', meta: 'LS075', body: '계측', fig: '197:6111', icon: 'plug' },
          { title: '재실 감지 센서', meta: 'MSA201 Z', body: '판단', fig: '197:6117', icon: 'seat' },
          { title: '디머·동작감지 스위치', meta: 'LS174', body: '판단', fig: '197:6121', icon: 'lamp' },
          { title: '센트럴 AC 게이트웨이', meta: 'LS175', body: '제어', fig: '197:6127', icon: 'remote' },
          { title: '온도 조절기 (24V)', meta: 'LS220-WT2', body: '제어', fig: '197:6131', icon: 'fan' },
          { title: 'IoT 밸브 제어기', meta: 'UL-V8P', body: '제어', fig: '197:6135', icon: 'fan' },
          { title: '고용량 스위치', meta: 'LS220-GRH', body: '제어', fig: '197:6139', icon: 'power' },
          { title: '2채널 디머 (0-10V)', meta: 'LS255', body: '제어', fig: '197:6143', icon: 'lamp' },
          { title: 'RS485 컨버터', meta: 'LS080HV', body: '연동', fig: '197:6149', icon: 'merge' },
        ],
        note: '단상 분전반은 PMM-300을 차단기에 부착, 3상 분전반은 RS485 전력량계를 RS485 컨버터로 연동합니다.',
      },
    ],
    related: ['/solutions/smart-building', '/solutions/ai-building-bms'],
  },
  {
    slug: 'access-control',
    title: '출입관제 — 단말 3안, 운영은 하나',
    description:
      '카드·PIN·얼굴·휴대폰 인증 단말 3종 중 문에 맞게 고르면, 권한·기록·자동화는 시옷이 맡습니다. 방문객은 QR 하나로 출입합니다.',
    lead: '문에 맞는 단말을 고르면, 권한·기록·자동화는 시옷이 맡습니다. 카드·PIN·얼굴·휴대폰 인증 단말 3종 중 현장에 맞게 고릅니다.',
    leadFig: '1161:63056',
    hero: {
      kind: 'gate',
      methods: [
        { title: '카드', fig: '415:11641', icon: 'card' },
        { title: 'PIN', fig: '415:11641', icon: 'lock' },
        { title: '얼굴', fig: '415:11696', icon: 'face' },
        { title: 'QR', fig: '415:11696', icon: 'qr' },
        { title: '폰', fig: '415:11641', icon: 'phone' },
      ],
      gate: '문',
    },
    flow: {
      heading: '출입 단말 → 게이트웨이 → 클라우드 → 자동화',
      lead: '단말이 바뀌어도 운영 화면·권한·기록·자동화는 그대로입니다.',
      items: [
        { title: '출입 단말', body: '3안 중 현장에 맞게 택 1', fig: '410:11625' },
        { title: '게이트웨이', body: '단말·문·조명·공조 연결', fig: '410:11650' },
        { title: '클라우드', body: '이벤트 수집, 권한·로그·자동화 규칙', fig: '410:11652' },
        { title: '자동화', body: '출입 → 조명·공조·경비 모드·사이렌', fig: '410:11671' },
      ],
    },
    features: [
      {
        heading: '어떤 문에 어떤 단말: A08 · S535 · A05',
        items: [
          { title: 'A08 — 기존 카드 그대로', body: '카드·PIN·QR·모바일 키로 사무실·회의실·실별 문에. 사원증 교체 없이 도입하고, 동의서·얼굴 등록이 없습니다.', fig: '415:11622', icon: 'card' },
          { title: 'S535 — 로비 한 대로 인증과 방문객 응대', body: '얼굴·카드·QR·폰 인증에 방문객 호출까지. 영상 응대 후 관리실·담당자 스마트폰에서 개방합니다.', fig: '415:11678', icon: 'gate' },
          { title: 'A05 — 손 안 대고 열리는 실내 문', body: '얼굴(핸즈프리)·카드·QR·폰. 얼굴은 빌려줄 수 없어 보안구역에 적합하고, 미등록자는 QR·카드로 같은 문을 씁니다.', fig: '415:11734', icon: 'face' },
        ],
        note: '혼합 구성을 권장합니다: 로비는 S535, 실별 문은 A08·A05.',
      },
      {
        heading: '방문 예약부터 퇴실까지, 안내 데스크 없는 방문객 관리',
        viz: 'steps',
        lead: '그룹웨어·ERP 연동 사전 등록, 시간과 층이 정해진 QR 하나로 출입합니다.',
        items: [
          { title: '사전 등록', body: '담당자가 방문 일시·층·인원 등록. 그룹웨어·ERP 연동.', fig: '197:6267' },
          { title: '알림톡 QR 발송', body: '방문 시간에만 열리는 QR 알림톡 발송', fig: '197:6309' },
          { title: '로비 인증·층 제한', body: '로비에서 QR 인증 시 지정 층만 엘리베이터 운행', fig: '197:6319' },
          { title: '자동 만료·기록', body: '방문 종료 시 QR 자동 만료, 출입 이력 저장', fig: '197:6334' },
        ],
        note: '무인 방문객 응대와 자동 출입 기록, 카드 발급·회수 업무 제로. 화면은 예시입니다.',
      },
      {
        heading: '출입이 곧 자동화 신호',
        lead: '어느 단말을 골라도 같은 시옷 연동 구조입니다.',
        items: [
          { title: '조명·공조 ON', body: '첫 출근에 불·공조 ON', fig: '415:11673', icon: 'lamp' },
          { title: '경비 모드', body: '마지막 퇴실에 경비 모드', fig: '415:11661', icon: 'shield' },
          { title: '사이렌', body: '출입 → 조명·공조·경비 모드·사이렌', fig: '410:11671', icon: 'alarm' },
          { title: 'CCTV 15초 녹화', body: '출입 이벤트와 연동한 CCTV 15초 녹화', fig: '410:11677', icon: 'cam' },
          { title: '관리자 알림', body: '출입 이벤트와 연동한 관리자 알림', fig: '410:11676', icon: 'megaphone' },
        ],
      },
    ],
    related: ['/solutions/smart-office', '/solutions/smart-building'],
  },
  {
    slug: 'indoor-air-quality',
    title: '실내 공기질 — 측정이 곧 제어',
    description:
      '벽부형 측정기 하나로 CO₂·미세먼지·온습도를 재고, 기준을 넘으면 환기·산소·청정 장비를 자동으로 켭니다. 답답해지기 전에 공기가 바뀝니다.',
    lead: '측정기 하나가 환기·산소·청정 장비를 움직입니다. CO₂·미세먼지·온습도를 실시간으로 측정하고, 기준을 넘으면 환기·공조를 자동으로 가동합니다.',
    leadFig: '1200:63388',
    hero: {
      kind: 'signal',
      inputs: [
        { title: 'CO₂', fig: '1200:63400', icon: 'wind' },
        { title: '미세먼지', fig: '1200:63500', icon: 'wind' },
        { title: '온습도', fig: '1200:63412', icon: 'thermo' },
      ],
      core: '시옷',
      outputs: [
        { title: '환풍기', fig: '1200:63450', icon: 'fan' },
        { title: '전열교환기', fig: '1200:63472', icon: 'merge' },
        { title: '산소발생기', fig: '1200:63495', icon: 'plug' },
        { title: '공기청정기', fig: '1200:63513', icon: 'remote' },
      ],
    },
    flow: {
      heading: '측정 → 판단 → 제어',
      lead: '기준 아래로 내려오면 자동 OFF, 필요할 때만 가동합니다.',
      items: [
        { title: '측정', body: '벽부형 공기질 측정기로 9가지를 동시에 실시간 측정', fig: '1200:63417' },
        { title: '판단', body: '기준값을 넘으면 시옷이 자동 실행', fig: '1200:63426' },
        { title: '제어', body: '기준을 넘으면 알맞은 장비가 켜집니다', fig: '1200:63391' },
      ],
      note: '기준값·연동 방식은 현장 장비에 맞춰 설정합니다(예시).',
    },
    features: [
      {
        heading: '자동화 예시',
        viz: 'steps',
        items: [
          { title: 'CO₂ ↑', body: '환풍기 환기 ON, 전열교환기 급·배기 ON', fig: '898:42273' },
          { title: 'CO₂ ↑ 계속', body: '산소발생기 산소 공급 ON', fig: '898:42276' },
          { title: '미세먼지 ↑', body: '공기청정기 청정 모드 ON', fig: '898:42279' },
          { title: '기준 아래', body: '자동 OFF', fig: '898:42282' },
        ],
        note: '기준값·연동 방식은 현장 장비에 맞춰 설정합니다(예시).',
      },
      {
        heading: '구역마다 측정기, 장비 옆에 제어기',
        items: [
          { title: '공기질 측정기', meta: 'C068', body: '구역마다 벽 매립 · ZigBee · 86 규격', fig: '898:42262', icon: 'thermo' },
          { title: '환풍기', meta: 'C029', body: '제너럴 컨트롤러', fig: '898:42214', icon: 'fan' },
          { title: '전열교환기', meta: 'C028', body: 'RS485 컨버터', fig: '898:42229', icon: 'merge' },
          { title: '산소발생기', meta: 'C078', body: '스마트 플러그', fig: '898:42245', icon: 'plug' },
          { title: '공기청정기', meta: 'C030', body: '스팟 IR 리모컨', fig: '898:42256', icon: 'remote' },
          { title: '게이트웨이', meta: 'C013', body: '스마트 스테이션', fig: '898:42268', icon: 'building' },
        ],
        note: '배치는 실제 도면과 기존 공조 설비 확인 후 설계합니다. 가전 그림은 예시 이미지입니다.',
      },
      {
        heading: '답답해지기 전에 바뀌는 공기',
        viz: 'compare',
        items: [
          { title: 'CO₂ 농도', meta: '오후 내내 기준 초과, 답답함을 느낀 뒤에야 창문 개방', body: '기준 아래로 유지, 기준 도달 전 환기 자동 가동', fig: '197:6614' },
        ],
        note: '함께 남는 것: 구역별 측정 이력, 대시보드·알림으로 관리 근거 축적. CO₂ 그래프는 예시입니다.',
      },
    ],
    screen: {
      image: {
        src: '/img/solutions/indoor-air-quality-screen.png',
        width: 1920,
        height: 706,
        alt: '시옷 공기질 대시보드 예시 화면 — 층 평면의 구역별 상태, CO₂·PM2.5·온도·습도 측정값, CO₂ 추이와 자동화 규칙',
      },
      heading: '시옷 공기질 대시보드',
      lead: '측정에서 끝나지 않는, 측정값이 곧 제어 신호가 되는 공기질 자동화.',
      items: [
        { title: '구역별 상태', body: '평면에서 구역마다 좋음·보통·나쁨을 한눈에', fig: '197:6518', icon: 'board' },
        { title: '실시간 측정값', body: 'CO₂·PM2.5·온도·습도', fig: '197:6539', icon: 'chart' },
        { title: '자동화 규칙', body: 'CO₂가 기준값 이상이면 환기팬·공조 ON, 산소발생기 가동, 담당자 알림', fig: '197:6569', icon: 'check' },
      ],
      note: '예시 화면입니다.',
    },
    outcomes: {
      heading: '구축 사례',
      items: [
        { title: '토스 신논현 사옥', body: '공기질측정기·산소발생기 연동 자동화 구축', fig: '197:6586', icon: 'building' },
      ],
    },
    related: ['/solutions/smart-office', '/solutions/smart-building'],
  },
];
