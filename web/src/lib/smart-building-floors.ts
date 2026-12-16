import type { Device, Floor } from './smart-building';

/**
 * 구축 예시 건물 — 제안서 솔루션 18가지를 층마다 하나씩(B1은 주차관제 + 전기차 화재감지 둘).
 * 좌표는 층 바닥 기준 m: x -8 ~ 8(왼쪽 = 엘리베이터 코어), z -5(뒤) ~ 5(앞, 도로 쪽), y 위로. 벽 두께 0.12.
 * 장비 at = 부착면 위의 점, f = 앞면 방향(smart-building.ts Face). 사람 face는 도(0 = +z, 90 = +x).
 * 문·조명 구역·차단기 같은 이름(set)과 화면 이름(scr)은 building3d/interiors.ts가 짓는다.
 */

const E1: [number, number] = [-7.6, -1.95];
const E2: [number, number] = [-7.6, -0.25];
const GW: Device = { s: 'gw', id: 'C013', n: '스마트 스테이션 (게이트웨이)', at: [1.0, 2.5, 0.625], f: '+z', k: 'gw' };

export const FL: Floor[] = [
  // ───────── B1 ─────────
  {
    lv: 'B1', nm: '주차장', kind: 'parking', s: ['guard', 'fire'],
    lead: '방문 차량이 도어폰으로 경비실을 부르면 영상으로 확인하고 차단기를 원격으로 엽니다. EV 충전 구역은 3in1 카메라와 열화상 카메라가 지켜봅니다.',
    d: [
      { s: 'guard', id: 'C048', n: '차량 도어폰', at: [6.0, 1.25, 4.38], f: '-z', k: 'dp' },
      { s: 'guard', id: 'C040', n: '번호 인식 카메라', at: [7.2, 2.4, 4.86], f: '-z', tilt: 0.35, k: 'cam' },
      { s: 'guard', id: 'C029', n: '차단기 제어기', at: [3.8, 1.0, 4.45], f: 'up', k: 'bar' },
      { s: 'guard', id: 'C053', n: 'IP 비디오 경비폰', at: [-4.85, 0.74, 3.1], f: '-x', k: 'r49' },
      { s: 'guard', id: 'X02', n: 'CCTV 돔 카메라', at: [4.5, 2.9, 2.0], f: 'dn', k: 'cctv' },
      { s: 'fire', id: 'X01', n: '3in1 화재감지 카메라', at: [-2.6, 2.4, -0.03], f: '-z', tilt: 0.3, k: 'x01' },
      { s: 'fire', id: 'C041', n: '열화상 카메라', at: [-7.83, 2.3, -2.6], f: '+x', tilt: 0.3, k: 'th' },
      { s: 'fire', id: 'C037', n: 'DEFED 사이렌', at: [-3.7, 2.9, -1.2], f: 'dn', k: 'siren' },
      { s: 'fire', id: 'C060', n: '연기·화재 감지 경보기', at: [-1.1, 2.9, -2.6], f: 'dn', k: 'smoke' },
      { s: 'fire', id: 'C029', n: '충전기 전원 제어기', at: [-3.7, 0.6, -4.67], f: '+z', k: 'evc' },
      { ...GW },
    ],
    people: [
      { k: 'guard', at: [-5.85, 3.6], face: 90, pose: 'type', look: 'guard' },
      { k: 'drv', at: [-2.25, -2.0], hide: true, look: 'casual' },
    ],
    sc: [
      {
        n: '주차관제 · 방문 차량',
        steps: [
          { t: '방문 차량 진입', d: '진입로 번호 인식 카메라가 차량 번호를 읽고, 차량은 차단기 앞 도어폰에 멈춥니다.', set: { car: 1 }, dev: ['cam'], dur: 4.5 },
          {
            t: '도어폰으로 경비실 호출', dev: ['dp'], say: [['dev:dp', '딩동 — 경비실 호출']],
            ui: { app: 'R25A 차량 도어폰', title: '경비실 호출 중', lines: ['등록되지 않은 차량 · 12가 3456', '영상 통화 연결 중'], tone: 'info' },
          },
          {
            t: '경비원 응답 · 영상 확인', acts: [{ k: 'guard', pose: 'reach' }], dev: ['r49', 'dp'],
            say: [['guard', '어느 세대 방문이세요?']],
            ui: { app: 'IP 비디오 경비폰', title: '정문 도어폰 영상', lines: ['차량번호 12가 3456', '방문 세대 1503호 · 세대 확인 완료'], tone: 'info', btn: '차단기 열기' },
          },
          {
            t: '차단기 원격 개방', set: { gate: 1 }, dev: ['r49', 'bar'], dur: 7,
            ui: { app: 'IP 비디오 경비폰', title: '차단기 열림', lines: ['원격 개방 · 14:02:11', '통과 후 자동 닫힘'], tone: 'ok' },
            later: [{ at: 1.2, set: { car: 2 } }, { at: 5.5, set: { gate: 0 }, acts: [{ k: 'guard', pose: 'type' }] }],
          },
          {
            t: '주차 · 출입 기록 저장', dev: ['cctv'], dur: 6,
            acts: [{ k: 'drv', show: true, at: [-2.25, -2.0], go: [[-2.2, -0.15], [-7.6, -0.15], E2], hide: true }],
            ui: { app: '관리자 웹', title: '출입 기록 저장', lines: ['14:02 방문 차량 12가 3456 → 1503호', '도어폰 통화 영상 30초 보관'], tone: 'ok' },
          },
        ],
      },
      {
        n: 'EV 충전 화재 감시',
        steps: [
          {
            t: 'EV 충전 중 · 상시 감시', dev: ['x01', 'th'],
            ui: { app: '화재감지 관제', title: 'B1 EV 충전 구역', lines: ['충전기 2번 · 충전 중', '배터리 표면 31℃ · 정상'], tone: 'ok' },
          },
          {
            t: '온도 급상승 감지 — 주의', set: { heat: 0.45 }, dev: ['th'], say: [['dev:th', '68℃ ↑']],
            ui: { app: '관리자 앱', title: '온도 급상승 — 주의', lines: ['배터리 하부 68℃ · 1분 새 +22℃', '관리자 · 경비실 알림 발송'], tone: 'warn' },
          },
          {
            t: '불꽃 감지 → 사이렌 · 화재 경보', set: { fire: 1, heat: 1, alarm: 1 }, dev: ['x01', 'siren', 'smoke'],
            say: [['dev:siren', '화재 경보 — 대피하세요']],
            ui: { app: '관리자 앱', title: 'FIRE WATCH · 화재 경보', lines: ['3in1 카메라: 불꽃 + 연기 + 열 동시 감지', '사이렌 작동 · 119 신고 안내'], tone: 'alert' },
          },
          {
            t: '경비원 출동 · 충전 차단', dev: ['evc', 'x01'], dur: 6,
            acts: [{ k: 'guard', go: [[-4.9, 2.75], [-3.9, 2.75], [-3.3, 1.0], [-3.2, 0.1]], face: 180, pose: 'reach', run: true }],
            ui: { app: '관리자 앱', title: '충전 전원 원격 차단 · 초기 진압', lines: ['충전기 2번 전원 차단', '경비원 현장 도착 1분 40초'], tone: 'warn' },
            later: [{ at: 4.5, set: { fire: 0 } }],
          },
          {
            t: '경보 해제 · 영상 기록', set: { alarm: 0, heat: 0 }, dur: 6,
            acts: [{ k: 'guard', go: [[-3.3, 1.0], [-3.9, 2.75], [-4.9, 2.75], [-5.85, 3.6]], face: 90, pose: 'type' }],
            ui: { app: '관리자 웹', title: '경보 해제 · 기록 저장', lines: ['감지 전후 15초 영상 클립 저장', '조치 보고서 자동 작성'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 1F ─────────
  {
    lv: '1F', nm: '로비', kind: 'lobby', s: ['lobby'],
    lead: '방문객은 공동현관 클라우드 인터콤(X915)으로 세대를 부르고, 입주민은 월패드·휴대폰·관리실 어디서든 받아 문을 엽니다. 입주민은 얼굴만으로 들어갑니다.',
    d: [
      { s: 'lobby', id: 'C043', n: '클라우드 인터콤 X915', at: [1.1, 1.35, 5.56], f: '+z', k: 'x915' },
      { s: 'lobby', id: 'C044', n: '안면인식 로비폰 S535', at: [-3.4, 1.35, 5.56], f: '+z', k: 's535' },
      { s: 'lobby', id: 'X09', n: '공동현관 전기정', at: [-1.0, 2.15, 4.88], f: '-z', k: 'lock' },
      { s: 'lobby', id: 'C053', n: '관리실 IP 경비폰', at: [4.6, 0.77, -3.3], f: '+z', k: 'r49' },
      { s: 'lobby', id: 'X02', n: 'CCTV 돔 카메라', at: [-1.0, 2.9, 3.0], f: 'dn', k: 'cctv' },
      { ...GW },
    ],
    people: [
      { k: 'con', at: [-1.0, -3.0], face: 0, pose: 'sit', look: 'staff' },
      { k: 'mgr', at: [5.2, -2.4], face: 180, pose: 'type', look: 'guard' },
      { k: 'l1', at: [-6.95, 2.6], face: 90, pose: 'sit', look: 'senior' },
      { k: 'l2', at: [-5.6, 4.05], face: 180, pose: 'sit', look: 'casual4' },
      { k: 'vis', at: [4.5, 9.0], hide: true, look: 'casual2' },
      { k: 'res', at: [-5.0, 9.0], hide: true, look: 'suit' },
      { k: 'dlv', at: [4.5, 9.5], hide: true, look: 'delivery' },
    ],
    sc: [
      {
        n: '방문객 호출 → 앱으로 문 열기',
        steps: [
          { t: '방문객 도착', d: '공동현관 앞 클라우드 인터콤으로 걸어옵니다.', acts: [{ k: 'vis', show: true, go: [[1.1, 6.3]], face: 180 }], dev: ['x915'], dur: 4 },
          {
            t: '1503호 호출 — 월패드 · 앱 · 관리실 동시 연결', acts: [{ k: 'vis', pose: 'reach' }], dev: ['x915', 'r49'],
            say: [['vis', '1503호 호출']], later: [{ at: 1.5, acts: [{ k: 'vis', pose: 'stand' }] }],
            ui: { app: '시옷 앱 · 1503호', title: '방문자 영상 통화', lines: ['공동현관 X915 · 오후 2:14', '월패드 · 휴대폰 · 관리실 동시 연결'], tone: 'info', btn: '문 열기' },
          },
          {
            t: '입주민이 앱에서 문 열기', set: { door: 1 }, dev: ['x915', 'lock'], dur: 7,
            ui: { app: '시옷 앱', title: '공동현관 열림', lines: ['원격 개방 · 5초 뒤 자동 잠김'], tone: 'ok' },
            later: [
              { at: 0.8, acts: [{ k: 'vis', go: [[-1.0, 6.0], [-1.0, 3.8], [-5.0, 0.8], E2], hide: true }] },
              { at: 5.5, set: { door: 0 } },
            ],
          },
          {
            t: '엘리베이터 15층 자동 호출 · 방문 기록', dev: ['cctv'],
            ui: { app: '관리자 웹', title: '출입 기록', lines: ['14:14 방문객 · 1503호 원격 개방', '통화 영상 저장 · 엘리베이터 15층 호출'], tone: 'info' },
          },
        ],
      },
      {
        n: '입주민 얼굴 인식 · 택배 1회 출입',
        steps: [
          { t: '입주민 도착', acts: [{ k: 'res', show: true, go: [[-3.4, 6.3]], face: 180 }], dev: ['s535'], dur: 4 },
          {
            t: '얼굴 인식 — 손대지 않고 통과', set: { door: 1 }, dev: ['s535', 'lock'], dur: 7,
            say: [['dev:s535', '인증 완료 · 1503호']],
            ui: { app: 'S535 안면인식 로비폰', title: '얼굴 인증 성공', lines: ['0.3초 · 마스크 착용도 인식', '엘리베이터 15층 자동 호출'], tone: 'ok' },
            later: [
              { at: 0.8, acts: [{ k: 'res', go: [[-1.6, 6.0], [-1.4, 3.8], [-5.0, 0.8], E1], hide: true }] },
              { at: 5.5, set: { door: 0 } },
            ],
          },
          {
            t: '택배 기사 — 세대 호출', acts: [{ k: 'dlv', show: true, go: [[1.1, 6.3]], face: 180, pose: 'reach' }], dev: ['x915'], dur: 5,
            ui: { app: '시옷 앱 · 1503호', title: '택배 도착', lines: ['영상 확인 후 1회 출입 허용'], tone: 'info', btn: '1회 출입 허용' },
          },
          {
            t: '1회 출입 → 무인 택배함', set: { door: 1 }, dev: ['lock', 'cctv'], dur: 8,
            acts: [{ k: 'dlv', go: [[-1.0, 6.0], [-1.0, 3.5], [6.9, 2.6]], face: 90, pose: 'reach' }],
            later: [{ at: 5, set: { door: 0 } }],
            ui: { app: '관리자 웹', title: '택배 1회 출입', lines: ['14:20 택배 · 1503호 허용 · 출입증 1회용'], tone: 'info' },
          },
          {
            t: '택배 기사 퇴장 · 출입증 만료', dur: 7,
            acts: [{ k: 'dlv', go: [[-0.6, 3.8], [-1.0, 5.6]] }],
            later: [
              { at: 3.2, set: { door: 1 } },
              { at: 3.6, acts: [{ k: 'dlv', go: [[-1.0, 6.2], [4.5, 9.5]], hide: true }] },
              { at: 7, set: { door: 0 } },
            ],
            ui: { app: '관리자 웹', title: '출입증 자동 만료', lines: ['체류 4분 · 1회 출입 완료'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 2F ─────────
  {
    lv: '2F', nm: '무인샵', kind: 'shop', s: ['shop'],
    lead: '신용카드나 얼굴로 들어오고 키오스크로 셀프 결제합니다. 냉동고 전원이 끊기면 점주 앱에 바로 알리고 원격으로 다시 켭니다.',
    d: [
      { s: 'shop', id: 'X05', n: '신용카드 출입통제기', at: [-5.06, 1.15, 1.3], f: '-x', k: 'x05' },
      { s: 'shop', id: 'C047', n: '클라우드 도어벨 E12', at: [-5.06, 1.35, 1.75], f: '-x', k: 'e12' },
      { s: 'shop', id: 'C052', n: '얼굴 인식 출입 (회원)', at: [-5.06, 1.4, -0.9], f: '-x', k: 'a05' },
      { s: 'shop', id: 'C057', n: '문열림 감지 센서', at: [-4.94, 2.15, 0.95], f: '+x', k: 'c057' },
      { s: 'shop', id: 'C035', n: 'DEFED 동작 감지 센서', at: [-4.94, 2.4, 1.6], f: '+x', tilt: 0.3, k: 'pir' },
      { s: 'shop', id: 'X04', n: '무인 키오스크', at: [5.0, 0, 1.6], f: '-x', k: 'x04' },
      { s: 'shop', id: 'C078', n: '냉동고 스마트 플러그', at: [7.5, 0.35, -4.83], f: '+z', k: 'plug' },
      { s: 'shop', id: 'C069', n: '냉동고 온도 센서', at: [-3.6, 0.85, -4.2], f: 'up', k: 'env' },
      { s: 'shop', id: 'C037', n: 'DEFED 사이렌', at: [1.5, 2.9, -0.4], f: 'dn', k: 'siren' },
      { s: 'shop', id: 'X02', n: 'CCTV 돔 카메라 1', at: [-2.5, 2.9, -2.6], f: 'dn', k: 'cam1' },
      { s: 'shop', id: 'X02', n: 'CCTV 돔 카메라 2', at: [4.0, 2.9, 2.2], f: 'dn', k: 'cam2' },
      { ...GW },
    ],
    people: [
      { k: 'c1', at: E2, hide: true, look: 'casual' },
      { k: 'c2', at: [-1.4, 0.0], face: 180, look: 'pink' },
    ],
    sc: [
      {
        n: '카드로 출입 → 셀프 결제',
        steps: [
          {
            t: '카드를 대면 문이 열립니다', acts: [{ k: 'c1', show: true, at: E2, go: [[-5.7, 1.3]], face: 90, pose: 'reach' }], dev: ['x05', 'e12'], dur: 7,
            ui: { app: 'X05 신용카드 출입통제기', title: '성인 인증 · 출입 승인', lines: ['카드 실물 인증 · 22:41', '미성년자 야간 출입 제한'], tone: 'ok' },
            later: [
              { at: 3.0, set: { door: 1 }, acts: [{ k: 'c1', go: [[-5.6, 0.2], [-4.2, 0.2], [-3.6, -0.3], [-3.6, -3.5]], face: 180, pose: 'reach' }] },
              { at: 6.5, set: { door: 0 } },
            ],
          },
          {
            t: '냉동고에서 상품 고르기', dev: ['env', 'cam1'],
            ui: { app: '점주 앱', title: '실시간 매장 영상', lines: ['손님 1명 · 체류 1분', '냉동고 -19.2℃ 정상'], tone: 'info' },
          },
          {
            t: '키오스크 셀프 결제', acts: [{ k: 'c1', go: [[-3.6, -0.3], [0.6, -0.3], [4.3, 1.6]], face: 90, pose: 'reach' }], dev: ['x04'],
            ui: { app: 'X04 무인 키오스크', title: '결제 완료', lines: ['아이스크림 2개 · 3,800원', '영수증 문자 발송'], tone: 'ok' },
          },
          { t: '출구로', acts: [{ k: 'c1', go: [[0.6, -0.3], [-4.3, 0.2]], face: -90 }], dev: ['c057'] },
          {
            t: '퇴장 — 문은 자동 잠김', set: { door: 1 }, dev: ['c057', 'cam2'], dur: 6,
            acts: [{ k: 'c1', go: [[-5.8, 0.2], E2], hide: true }], later: [{ at: 3.5, set: { door: 0 } }],
            ui: { app: '관리자 웹', title: '출입 · 결제 기록', lines: ['22:41 입장 → 22:45 퇴장', '결제 1건 매칭 완료'], tone: 'ok' },
          },
        ],
      },
      {
        n: '냉동고 전원 이상 → 원격 복구',
        init: { acts: [{ k: 'c2', hide: true }] },
        steps: [
          {
            t: '냉동고 소비전력 0W 감지', set: { fz: 1 }, dev: ['plug'], say: [['dev:plug', '0W · 전원 끊김']],
            ui: { app: '점주 앱', title: '⚠ 냉동고 3 전원 이상', lines: ['소비전력 0W · 3분째', '내부 온도 -12℃ ↑'], tone: 'alert', btn: '원격 재시작' },
          },
          {
            t: '앱에서 전원 OFF → ON', dev: ['plug'], later: [{ at: 2.5, set: { fz: 0.35 } }],
            ui: { app: '점주 앱', title: '원격 재시작', lines: ['스마트 플러그 OFF → 10초 → ON'], tone: 'warn' },
          },
          {
            t: '정상 복구 확인', set: { fz: 0 }, dev: ['plug', 'env'],
            ui: { app: '점주 앱', title: '정상 복구', lines: ['소비전력 180W · 온도 회복 중'], tone: 'ok' },
          },
          {
            t: '영업 종료 후 경비 모드', set: { ls: 0.12 }, dev: ['pir', 'siren', 'cam2'],
            ui: { app: '점주 앱', title: '경비 모드 ON', lines: ['02:00 동작 감지 시 사이렌 + 영상 알림'], tone: 'info' },
          },
        ],
      },
    ],
  },

  // ───────── 3F ─────────
  {
    lv: '3F', nm: '키즈카페', kind: 'kids', s: ['kids'],
    lead: '보호자는 알림톡 QR로 입장하고, 아이는 등록된 보호자 얼굴이 확인될 때만 퇴장 게이트를 나갈 수 있습니다. 입장 인원은 현황판에 실시간으로 뜹니다.',
    d: [
      { s: 'kids', id: 'C051', n: '입장 게이트 QR 리더 A08', at: [-5.56, 1.25, -0.95], f: '-x', k: 'a08' },
      { s: 'kids', id: 'C052', n: '퇴장 게이트 · 보호자 얼굴 인증 A05', at: [-5.44, 1.4, 0.35], f: '+x', k: 'a05' },
      { s: 'kids', id: 'X06', n: '입장 현황 태블릿', at: [-5.56, 1.15, 0.2], f: '-x', k: 'x06' },
      { s: 'kids', id: 'C064', n: '이산화탄소 감지기', at: [-5.44, 2.0, -3.5], f: '+x', k: 'co2' },
      { s: 'kids', id: 'X02', n: 'CCTV 돔 카메라 1', at: [1.5, 2.9, -1.0], f: 'dn', k: 'cam1' },
      { s: 'kids', id: 'X02', n: 'CCTV 돔 카메라 2', at: [-2.0, 2.9, 2.4], f: 'dn', k: 'cam2' },
      { ...GW },
    ],
    people: [
      { k: 'mom', at: E1, hide: true, look: 'pink' },
      { k: 'k1', at: E1, hide: true, kid: true, look: 'kid' },
      { k: 'k2', at: [0.4, -3.0], y: 0.15, kid: true, anim: 'bounce', look: 'kid2' },
      { k: 'k3', at: [2.0, -3.4], y: 0.15, kid: true, anim: 'bounce', look: 'kid3' },
      { k: 'k4', at: [5.6, -1.0], kid: true, face: 180, look: 'kid' },
      { k: 'p2', at: [-4.0, 3.2], face: 90, pose: 'sit', look: 'casual4' },
      { k: 'p3', at: [-0.8, 3.6], face: -90, pose: 'sit', look: 'shirt' },
      { k: 'st', at: [6.2, 3.4], face: 180, look: 'staff' },
    ],
    sc: [
      {
        n: '보호자 QR 입장 → 혼자 나가려는 아이 차단',
        steps: [
          {
            t: '보호자 알림톡 QR로 입장', dev: ['a08', 'x06'], dur: 8,
            acts: [
              { k: 'mom', show: true, at: E1, go: [[-6.3, -1.9]], face: 90, pose: 'reach' },
              { k: 'k1', show: true, at: E2, go: [[-6.3, -1.2]], face: 90 },
            ],
            ui: { app: '카카오 알림톡', title: '키즈카페 입장 QR', lines: ['보호자 1 · 아이 1 · 2시간권', '보호자 얼굴 등록 완료'], tone: 'info' },
            later: [
              { at: 3.2, set: { gin: 1, inside: 40 }, acts: [
                { k: 'mom', go: [[-4.6, -1.7], [-3.2, 1.4], [-2.0, 3.6]], face: 90, pose: 'sit' },
                { k: 'k1', go: [[-4.6, -1.6], [-1.0, -1.2], [0.8, -2.4]], y: 0.15, anim: 'bounce' },
              ] },
              { at: 7, set: { gin: 0 } },
            ],
          },
          {
            t: '놀이 중 — 실시간 인원 관리', dev: ['cam1', 'co2'],
            ui: { app: '관리자 웹', title: '입장 현황', lines: ['이용 중 40/60명 · 입장 대기 0팀', 'CO₂ 780ppm 정상'], tone: 'ok' },
          },
          {
            t: '종료 10분 전 알림', set: { soon: 4 }, say: [['mom', '알림톡: 10분 남았어요']],
            ui: { app: '카카오 알림톡', title: '이용 종료 10분 전', lines: ['16:50 종료 · 연장은 키오스크에서'], tone: 'warn' },
          },
          {
            t: '아이 혼자 퇴장 시도 → 게이트 잠김', set: { alert: 1 }, dev: ['a05', 'cam2'], dur: 6,
            acts: [
              { k: 'k1', go: [[-1.0, -0.8], [-3.6, -0.4], [-4.9, 1.1]], face: -90, run: true },
              { k: 'st', go: [[5.0, 1.6], [-3.0, 1.6], [-4.2, 1.4]], face: -90 },
            ],
            say: [['dev:a05', '보호자 인증이 필요해요']],
            ui: { app: '관리자 앱', title: '⚠ 보호자 없이 퇴장 시도', lines: ['아이 1명 · 퇴장 게이트 잠금 유지', '직원 알림 발송'], tone: 'alert' },
          },
          {
            t: '보호자 얼굴 인증 → 함께 퇴장', dev: ['a05'], dur: 9,
            acts: [{ k: 'mom', go: [[-3.2, 2.0], [-4.6, 1.5]], face: -90 }],
            ui: { app: 'A05 출입 제어기', title: '보호자 인증 완료', lines: ['등록 보호자 얼굴 일치 · 아이 1명 동반'], tone: 'ok' },
            later: [
              { at: 3.2, set: { gout: 1, alert: 0, inside: 38, soon: 3 }, acts: [
                { k: 'mom', go: [[-6.3, 1.1], E2], hide: true },
                { k: 'k1', go: [[-6.3, 1.4], E1], hide: true },
                { k: 'st', go: [[5.0, 1.6], [6.2, 3.4]], face: 180 },
              ] },
              { at: 7.5, set: { gout: 0 } },
            ],
          },
        ],
      },
    ],
  },

  // ───────── 4F ─────────
  {
    lv: '4F', nm: '스포츠시설', kind: 'sports', s: ['sports'],
    lead: '예약 5분 전 코트 조명이 켜지고, 문자로 받은 QR로 입장합니다. 예약하고 안 온 코트는 자동으로 풀어 현장 이용자에게 엽니다.',
    d: [
      { s: 'sports', id: 'C051', n: '코트 출입 QR 리더 A08', at: [-5.66, 1.3, 0.25], f: '-x', k: 'a08' },
      { s: 'sports', id: 'X06', n: '코트 예약 현황 태블릿', at: [-5.66, 1.35, 0.85], f: '-x', k: 'x06' },
      { s: 'sports', id: 'C091', n: '코트 조명 디머 (A·B 2채널)', at: [-5.54, 2.5, -3.0], f: '+x', k: 'dim' },
      { s: 'sports', id: 'C056', n: '코트 A 재실 감지', at: [-2.0, 2.9, 0], f: 'dn', k: 'pa' },
      { s: 'sports', id: 'C056', n: '코트 B 재실 감지', at: [4.6, 2.9, 0], f: 'dn', k: 'pb' },
      { s: 'sports', id: 'X02', n: 'CCTV 돔 카메라', at: [1.3, 2.9, -4.0], f: 'dn', k: 'cctv' },
      { ...GW, at: [-5.66, 2.4, 2.5], f: '-x' },
    ],
    people: [
      { k: 'a1', at: E1, hide: true, look: 'sport' },
      { k: 'a2', at: E2, hide: true, look: 'sport2' },
      { k: 'w1', at: E1, hide: true, look: 'casual' },
      { k: 'w2', at: E2, hide: true, look: 'casual3' },
    ],
    sc: [
      {
        n: '예약 → QR 입장 → 노쇼 해제',
        init: { set: { la: 0, lb: 0 } },
        steps: [
          {
            t: '예약 5분 전 — 조명 · 냉난방 자동 ON', set: { la: 1, lb: 1 }, dev: ['dim'],
            ui: { app: '시설 예약', title: '코트 A · B 19:00 예약', lines: ['18:55 조명 자동 ON', '냉난방 예열 시작'], tone: 'info' },
          },
          {
            t: '문자로 받은 QR로 입장', dev: ['a08', 'x06'], dur: 8,
            acts: [
              { k: 'a1', show: true, at: E1, go: [[-6.2, -0.9]], face: 90, pose: 'reach' },
              { k: 'a2', show: true, at: E2, go: [[-6.4, -0.2]], face: 90 },
            ],
            ui: { app: '문자 메시지', title: '입장 QR (19:00~21:00)', lines: ['코트 A · 2명 · 1회용 QR'], tone: 'info' },
            later: [
              { at: 3.0, set: { door: 1 }, acts: [
                { k: 'a1', go: [[-5.25, -0.7], [-5.25, 0.6], [-2.0, 3.0]], face: 180 },
                { k: 'a2', go: [[-5.25, -0.7], [-2.0, -3.0]], face: 0 },
              ] },
              { at: 7, set: { door: 0 } },
            ],
          },
          {
            t: '경기 중 — 재실 감지', dev: ['pa'], acts: [{ k: 'a1', anim: 'swing' }, { k: 'a2', anim: 'swing' }],
            ui: { app: '관리자 웹', title: '코트 A 사용 중', lines: ['재실 2명 · 19:03 입장'], tone: 'ok' },
          },
          {
            t: '코트 B 노쇼 — 15분 무재실 → 예약 해제', set: { lb: 0.3 }, dev: ['pb'], dur: 10,
            ui: { app: '관리자 웹', title: '코트 B 노쇼 해제', lines: ['19:15까지 재실 0명', '예약 자동 취소 → 현장 대기자에게 개방'], tone: 'warn' },
            later: [
              { at: 2.5, set: { door: 1, lb: 1 }, acts: [
                { k: 'w1', show: true, at: E1, go: [[-6.2, -0.6], [-5.25, -0.7], [-5.25, 0.6], [4.6, 0.6], [4.6, 3.0]], face: 180 },
                { k: 'w2', show: true, at: E2, go: [[-6.2, -0.4], [-5.25, -0.7], [4.6, -0.7], [4.6, -3.0]], face: 0 },
              ] },
              { at: 7, set: { door: 0 } },
              { at: 9.5, acts: [{ k: 'w1', anim: 'swing' }, { k: 'w2', anim: 'swing' }] },
            ],
          },
          {
            t: '이용 종료 → 5분 뒤 자동 OFF', dev: ['pa', 'dim'], dur: 9,
            acts: [
              { k: 'a1', go: [[-5.25, 0.6], [-5.25, -0.7]], face: -90 },
              { k: 'a2', go: [[-5.25, -0.7]], face: -90 },
            ],
            later: [
              { at: 3.2, set: { door: 1 }, acts: [{ k: 'a1', go: [[-6.4, -0.7], E2], hide: true }, { k: 'a2', go: [[-6.4, -0.9], E1], hide: true }] },
              { at: 7, set: { door: 0, la: 0 } },
            ],
            ui: { app: '관리자 웹', title: '코트 A 자동 OFF', lines: ['퇴실 5분 뒤 조명 · 냉난방 OFF', '이용 기록 저장'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 5F ─────────
  {
    lv: '5F', nm: '커뮤니티센터', kind: 'comm', s: ['comm'],
    lead: 'GX룸은 수업 시간표에 맞춰 조명·음향이 켜지고, 덥거나 공기가 나쁘면 냉방·환기가 돌고, 사람이 없으면 스스로 꺼집니다. 운동기구 전력도 따로 봅니다.',
    d: [
      { s: 'comm', id: 'C030', n: '스팟 IR 리모컨 (에어컨)', at: [-6.6, 1.59, -4.8], f: 'up', k: 'spot' },
      { s: 'comm', id: 'C068', n: '벽부형 공기질 측정기', at: [-0.36, 1.5, -2.0], f: '-x', k: 'aq' },
      { s: 'comm', id: 'C022', n: '디머 & 동작 감지 스위치', at: [-0.36, 1.2, -0.6], f: '-x', k: 'sw' },
      { s: 'comm', id: 'C029', n: '음향·조명 릴레이 제어기', at: [-0.36, 2.2, -3.6], f: '-x', k: 'relay' },
      { s: 'comm', id: 'C056', n: 'GX룸 재실 감지', at: [-4.0, 2.9, -2.5], f: 'dn', k: 'pir' },
      { s: 'comm', id: 'C078', n: '러닝머신 스마트 플러그', at: [-0.24, 0.35, -3.6], f: '+x', k: 'plug' },
      { s: 'comm', id: 'X02', n: 'CCTV 돔 카메라', at: [3.9, 2.9, 0.9], f: 'dn', k: 'cctv' },
      { ...GW },
    ],
    people: [
      { k: 'ins', at: [-4.0, -4.0], face: 0, look: 'sport2' },
      { k: 'g1', at: E1, hide: true, look: 'casual' },
      { k: 'g2', at: E2, hide: true, look: 'pink' },
      { k: 'g3', at: E1, hide: true, look: 'casual2' },
      { k: 'g4', at: E2, hide: true, look: 'casual3' },
      { k: 't1', at: [2.3, -3.6], y: 0.2, face: 180, anim: 'jog', look: 'sport' },
      { k: 't2', at: [3.6, -3.6], y: 0.2, face: 180, anim: 'jog', look: 'casual4' },
      { k: 'bk', at: [2.6, 3.1], y: 0.36, face: 0, pose: 'sit', look: 'shirt' },
      { k: 'rc', at: [-5.2, 2.6], face: 180, look: 'staff' },
    ],
    sc: [
      {
        n: 'GX 수업 → 자동 냉방 → 무재실 OFF',
        init: { set: { lgx: 0.1 } },
        steps: [
          {
            t: '수업 10분 전 — 조명 · 음향 자동 ON', set: { lgx: 1, gd: 1 }, dev: ['relay', 'sw'], dur: 9,
            acts: [
              { k: 'g1', show: true, at: E1, go: [[-7.0, 1.0], [-1.05, 1.0], [-1.05, -0.6], [-5.6, -2.0]], face: 180 },
              { k: 'g2', show: true, at: E2, go: [[-7.0, 1.0], [-1.05, 1.0], [-1.05, -0.6], [-4.4, -2.0]], face: 180 },
            ],
            later: [
              { at: 1.8, acts: [
                { k: 'g3', show: true, at: E1, go: [[-7.0, 1.0], [-1.05, 1.0], [-1.05, -0.6], [-3.2, -2.0]], face: 180 },
                { k: 'g4', show: true, at: E2, go: [[-7.0, 1.0], [-1.05, 1.0], [-1.05, -0.6], [-2.0, -2.0]], face: 180 },
              ] },
              { at: 11, set: { gd: 0 } },
            ],
            ui: { app: '시설 예약', title: 'GX룸 19:30 줌바', lines: ['19:20 조명 · 앰프 자동 ON', '수강 4명 예약'], tone: 'info' },
          },
          {
            t: '수업 중 — 28℃ 넘으면 냉방 ON', set: { cool: 1, gd: 0 }, dev: ['aq', 'spot'], dur: 7,
            acts: ['ins', 'g1', 'g2', 'g3', 'g4'].map((k) => ({ k, anim: 'gx' as const })),
            say: [['dev:aq', '28.4℃ · CO₂ 1,050ppm']],
            ui: { app: '관리자 웹', title: 'GX룸 냉방 자동 ON', lines: ['28.4℃ → 에어컨 24℃ 설정 (IR)', '환기 팬 동작'], tone: 'warn' },
          },
          {
            t: '수업 끝 — 모두 퇴실', set: { gd: 1 }, dev: ['pir'], dur: 7,
            acts: ['g1', 'g2', 'g3', 'g4', 'ins'].map((k, i) => ({ k, go: [[-1.05 - i * 0.1, -0.6], [-1.05, 1.0], [-7.0, 1.0], i % 2 ? E1 : E2] as [number, number][], hide: true })),
            later: [{ at: 9, set: { gd: 0 } }],
          },
          {
            t: '5분 무재실 → 조명 · 냉방 · 음향 OFF', set: { lgx: 0.05, cool: 0 }, dev: ['pir', 'relay', 'spot'],
            ui: { app: '관리자 웹', title: 'GX룸 자동 OFF', lines: ['20:35 재실 0명 5분', '조명 · 에어컨 · 앰프 OFF'], tone: 'ok' },
          },
          {
            t: '운동기구 전력 확인', dev: ['plug'],
            ui: { app: '관리자 웹', title: '운동기구 전력', lines: ['러닝머신 1 · 사용 중 410W', '러닝머신 4 · 대기 12W → 퇴근 후 차단'], tone: 'info' },
          },
          {
            t: '22:00 운영 종료 — 전체 OFF', dev: ['plug', 'cctv'], dur: 7,
            acts: [
              { k: 't1', go: [[2.3, -2.0], [0.4, 1.0], [-7.0, 1.0], E1], hide: true },
              { k: 't2', go: [[3.6, -2.0], [0.4, 1.2], [-7.0, 1.2], E2], hide: true },
              { k: 'bk', go: [[2.0, 2.0], [-7.0, 1.4], E2], hide: true },
            ],
            later: [{ at: 6, set: { lfit: 0.05 } }],
            ui: { app: '관리자 웹', title: '운영 종료 일괄 OFF', lines: ['조명 · 콘센트 대기전력 차단 · 출입문 잠금'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 6F ─────────
  {
    lv: '6F', nm: '스마트 강의실', kind: 'edu', s: ['edu'],
    lead: '학사 시간표에 맞춰 강의실이 미리 켜지고, 발표 모드는 버튼 하나로, 수업이 끝나 비면 5분 뒤 스스로 꺼집니다. 복도는 사람이 지날 때만 밝힙니다.',
    d: [
      { s: 'edu', id: 'C091', n: '2채널 디머 (앞줄 · 뒷줄)', at: [0.0, 2.9, -2.5], f: 'dn', k: 'dim' },
      { s: 'edu', id: 'C056', n: '강의실 재실 감지', at: [-4.5, 2.9, -2.5], f: 'dn', k: 'pir' },
      { s: 'edu', id: 'C019', n: '네이쳐 장면 패널', at: [2.9, 1.2, -0.06], f: '-z', k: 'scene' },
      { s: 'edu', id: 'C079', n: '프로젝터 스마트 콘센트', at: [-1.0, 0.3, -0.06], f: '-z', k: 'outlet' },
      { s: 'edu', id: 'C030', n: '스팟 IR 리모컨 (프로젝터)', at: [0.4, 1.05, -0.7], f: 'up', k: 'spot' },
      { s: 'edu', id: 'C055', n: '복도 큐브 동작 감지', at: [-1.5, 2.9, 2.5], f: 'dn', k: 'cube' },
      { ...GW },
    ],
    people: [
      { k: 'tc', at: [6.5, -3.7], face: 0, pose: 'sit', look: 'suit2' },
      ...([[-4.9, -1.9], [-3.0, -1.9], [-1.1, -1.9], [-3.95, -3.0], [-2.05, -3.0], [-3.0, -4.1]] as [number, number][]).map((_, i) => ({
        k: `s${i + 1}`, at: (i % 2 ? E1 : E2) as [number, number], hide: true, look: ['casual', 'pink', 'casual2', 'sport', 'casual3', 'shirt'][i],
      })),
      { k: 'pw', at: E1, hide: true, look: 'casual4' },
    ],
    sc: [
      {
        n: '시간표 연동 → 발표 모드 → 자동 OFF',
        init: { set: { lc1: 0, lc2: 0 } },
        steps: [
          {
            t: '시간표 연동 — 수업 10분 전 조명 ON', set: { lc1: 1, lc2: 1 }, dev: ['dim'],
            ui: { app: '학사 시간표', title: '6-1 강의실 13:00 데이터분석', lines: ['12:50 조명 · 냉난방 자동 ON'], tone: 'info' },
          },
          {
            t: '학생 입실 · 재실 감지', set: { door: 1 }, dev: ['pir'], dur: 9,
            acts: [
              ...([[-4.9, -1.9], [-3.0, -1.9], [-1.1, -1.9], [-3.95, -3.0], [-2.05, -3.0], [-3.0, -4.1]] as [number, number][]).map(([x, z], i) => ({
                k: `s${i + 1}`, show: true, at: (i % 2 ? E1 : E2) as [number, number],
                go: [[-7.0 + i * 0.15, 1.2 + (i % 3) * 0.3], [3.9, 1.2 + (i % 3) * 0.3], [3.9, -0.6], [0.9, -0.6 - i * 0.05], [0.9, z + 0.15], [x, z + 0.15], [x, z]] as [number, number][],
                face: 0, pose: 'sit' as const,
              })),
              { k: 'tc', go: [[5.4, -3.7], [5.4, 0.8], [3.9, 0.8], [3.9, -0.6], [-5.2, -0.6]], face: 180 },
            ],
            later: [{ at: 14, set: { door: 0 } }],
            ui: { app: '관리자 웹', title: '재실 감지', lines: ['6-1 강의실 재실 23명'], tone: 'ok' },
          },
          {
            t: '발표 모드 — 앞줄 30% · 프로젝터 ON', set: { lc1: 0.3, proj: 1 }, dev: ['scene', 'dim', 'spot', 'outlet'], dur: 6,
            acts: [{ k: 'tc', anim: 'talk' }],
            ui: { app: '네이쳐 장면 패널', title: '발표 모드', lines: ['앞줄 조명 30% · 스크린 ON', '프로젝터 콘센트 ON (IR 전원)'], tone: 'info' },
          },
          {
            t: '수업 종료 — 모두 퇴실, 5분 뒤 OFF', set: { door: 1 }, dev: ['pir', 'outlet'], dur: 10,
            acts: [
              ...([[-4.9, -1.9], [-3.0, -1.9], [-1.1, -1.9], [-3.95, -3.0], [-2.05, -3.0], [-3.0, -4.1]] as [number, number][]).map(([x, z], i) => ({
                k: `s${i + 1}`, go: [[x, z + 0.15], [0.9, z + 0.15], [0.9, -0.6], [3.9, -0.6], [3.9, 1.2 + (i % 3) * 0.3], [-7.0, 1.2], i % 2 ? E1 : E2] as [number, number][], hide: true,
              })),
              { k: 'tc', go: [[3.9, -0.6], [3.9, 0.8], [5.4, 0.8], [5.4, -3.7], [6.5, -3.7]], face: 0, pose: 'sit' },
            ],
            later: [{ at: 12, set: { lc1: 0, lc2: 0, proj: 0, door: 0 } }],
            ui: { app: '관리자 웹', title: '무재실 5분 → 자동 OFF', lines: ['조명 · 프로젝터 · 콘센트 대기전력 차단'], tone: 'ok' },
          },
          {
            t: '복도 — 사람이 지날 때만 밝게', set: { lcor: 1 }, dev: ['cube'], dur: 7,
            acts: [{ k: 'pw', show: true, at: E1, go: [[-7.0, 1.6], [4.6, 1.6], [5.6, 0.6]], face: 180, hide: true }],
            later: [{ at: 8, set: { lcor: 0.25 } }],
            ui: { app: '관리자 웹', title: '복도 조명 연동', lines: ['동작 감지 시 100% · 1분 뒤 25%'], tone: 'info' },
          },
          {
            t: '22:00 — 층 전체 OFF', set: { lcor: 0 }, dev: ['dim'],
            ui: { app: '관리자 웹', title: '22:00 일괄 소등', lines: ['층 전체 조명 · 콘센트 OFF'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 7F ─────────
  {
    lv: '7F', nm: '출입관제', kind: 'access', s: ['acc'],
    lead: '방문객은 알림톡으로 받은 1회용 QR로, 직원은 얼굴만으로 드나듭니다. 등록되지 않은 얼굴은 서버실 앞에서 막히고 관리자에게 바로 알립니다.',
    d: [
      { s: 'acc', id: 'C051', n: '방문객 QR 리더 A08', at: [-4.86, 1.3, -0.2], f: '-x', k: 'a08' },
      { s: 'acc', id: 'C052', n: '직원 얼굴 인식 A05', at: [-4.86, 1.4, 2.45], f: '-x', k: 'a05f' },
      { s: 'acc', id: 'X09', n: '전기정 (EM락)', at: [-4.74, 2.5, -0.15], f: '+x', k: 'lock' },
      { s: 'acc', id: 'X10', n: '퇴실 버튼', at: [-4.74, 1.1, 0.2], f: '+x', k: 'exit' },
      { s: 'acc', id: 'C036', n: '문열림 감지 센서', at: [-4.74, 2.1, 2.4], f: '+x', k: 'dsens' },
      { s: 'acc', id: 'C052', n: '서버실 얼굴 인식 A05', at: [4.54, 1.4, -3.2], f: '-x', k: 'a05s' },
      { s: 'acc', id: 'X02', n: 'CCTV 돔 카메라', at: [3.6, 2.9, -2.4], f: 'dn', k: 'cctv' },
      { ...GW },
    ],
    people: [
      { k: 'host', at: [0.25, -1.5], face: 180, pose: 'type', look: 'shirt' },
      { k: 'w1', at: [-3.35, 1.5], face: 180, pose: 'type', look: 'suit2' },
      { k: 'w2', at: [1.75, 3.7], face: 0, pose: 'type', look: 'casual2' },
      { k: 'w3', at: [5.35, 1.5], face: 180, pose: 'type', look: 'pink' },
      { k: 'vis', at: E2, hide: true, look: 'casual' },
      { k: 'emp', at: E1, hide: true, look: 'suit' },
      { k: 'unk', at: E2, hide: true, look: 'casual3' },
    ],
    sc: [
      {
        n: 'QR 방문객 출입',
        steps: [
          {
            t: '방문 등록 → 알림톡 QR 발송', dev: [],
            ui: { app: '방문 예약 웹', title: '방문 등록 완료', lines: ['김민수 · 14:00 · 개발팀 박지은', '알림톡으로 1회용 QR 발송'], tone: 'info' },
          },
          {
            t: '로비 → 엘리베이터 7층 자동 배정', acts: [{ k: 'vis', show: true, at: E2, go: [[-5.6, -1.0]], face: 90 }], dev: ['a08'],
            ui: { app: '카카오 알림톡', title: 'QR 출입증', lines: ['로비 게이트 · 엘리베이터 7층 자동 배정', '유효 14:00 ~ 15:00'], tone: 'info' },
          },
          {
            t: 'A08에 QR 스캔 → 문 열림', acts: [{ k: 'vis', pose: 'reach' }], dev: ['a08', 'lock'], dur: 7,
            say: [['dev:a08', '방문객 확인 · 박지은님께 알림']],
            later: [
              { at: 1.5, set: { dq: 1 }, acts: [{ k: 'vis', go: [[-4.2, -1.0], [-3.6, -2.2], [-3.3, -2.8]], face: 90, pose: 'sit' }] },
              { at: 6, set: { dq: 0 } },
            ],
          },
          {
            t: '담당자 마중 · 상담', acts: [{ k: 'host', go: [[-0.5, -0.9], [-1.4, -2.2], [-1.9, -2.8]], face: -90, pose: 'sit' }],
            dur: 6,
            ui: { app: '담당자 앱', title: '방문객 도착', lines: ['김민수님 7층 입장 · 14:02'], tone: 'ok' },
          },
          {
            t: '방문 종료 → QR 자동 만료', dev: ['exit', 'lock'], dur: 9,
            acts: [
              { k: 'vis', go: [[-3.6, -2.2], [-4.2, -1.0]], face: -90 },
              { k: 'host', go: [[-1.4, -2.2], [-0.5, -0.9], [0.25, -1.5]], face: 180, pose: 'type' },
            ],
            later: [
              { at: 3.2, set: { dq: 1 }, acts: [{ k: 'vis', go: [[-5.6, -1.0], E2], hide: true }] },
              { at: 7, set: { dq: 0 } },
            ],
            ui: { app: '관리자 웹', title: 'QR 만료', lines: ['14:48 퇴장 · 출입증 자동 폐기'], tone: 'ok' },
          },
        ],
      },
      {
        n: '안면인식 직원 출입 · 서버실 차단',
        init: { acts: [{ k: 'host', hide: true }, { k: 'w1', hide: true }, { k: 'w2', hide: true }, { k: 'w3', hide: true }], set: { lo: 0 } },
        steps: [
          {
            t: '첫 출근 — 얼굴 인식 (핸즈프리)', dev: ['a05f'], dur: 8,
            acts: [{ k: 'emp', show: true, at: E1, go: [[-5.5, 1.6]], face: 90 }],
            later: [
              { at: 2.6, set: { df: 1 }, say: [['dev:a05f', '인증 0.3초 · 출입 허용']], acts: [{ k: 'emp', go: [[-4.2, 1.6], [-3.35, 1.5]], face: 180, pose: 'type' }] },
              { at: 6.5, set: { df: 0 } },
            ],
          },
          {
            t: '첫 출근자 → 사무실 조명 · 냉난방 ON', set: { lo: 1 }, dev: ['dsens'],
            ui: { app: '관리자 웹', title: '출근 모드', lines: ['08:12 첫 출근 · 조명 · 냉난방 ON'], tone: 'ok' },
          },
          {
            t: '미등록자 서버실 접근 → 거부', dev: ['a05s', 'cctv'], dur: 7,
            acts: [{ k: 'unk', show: true, at: [-4.2, -0.2], go: [[2.6, -0.2], [3.9, -2.4]], face: 90, pose: 'reach' }],
            later: [{ at: 6.5, say: [['dev:a05s', '미등록 얼굴 — 출입 거부']] }],
            ui: { app: '관리자 앱', title: '⚠ 서버실 출입 거부', lines: ['미등록 얼굴 · 14:31', '스냅샷 · CCTV 영상 첨부'], tone: 'alert' },
          },
          {
            t: '관리자 확인 · 퇴실 안내', dur: 10,
            acts: [{ k: 'unk', go: [[2.6, -0.2], [-4.3, -1.0]], face: -90 }],
            later: [
              { at: 6.8, set: { dq: 1 }, acts: [{ k: 'unk', go: [[-5.6, -1.0], E2], hide: true }] },
              { at: 10, set: { dq: 0 } },
            ],
            ui: { app: '관리자 앱', title: '조치 완료', lines: ['보안 담당 확인 · 방문 등록 안내'], tone: 'info' },
          },
          {
            t: '마지막 퇴근 → 보안 모드', dev: ['a05f', 'dsens'], dur: 8,
            acts: [{ k: 'emp', go: [[-4.2, 1.6]], face: -90 }],
            later: [
              { at: 2, set: { df: 1 }, acts: [{ k: 'emp', go: [[-5.5, 1.6], E1], hide: true }] },
              { at: 5.5, set: { df: 0 } },
              { at: 6.5, set: { lo: 0 } },
            ],
            ui: { app: '관리자 웹', title: '보안 모드 ON', lines: ['19:40 재실 0명 · 조명 OFF · 출입문 잠금'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 8F ─────────
  {
    lv: '8F', nm: '전력관제', kind: 'power', s: ['pwr'],
    lead: '층 전체 전력을 실시간으로 보고, 창가 조명은 햇빛만큼 줄이고, 피크에 가까워지면 냉방을 조정하고, 빈 구역과 퇴근 후 대기전력은 끕니다.',
    d: [
      { s: 'pwr', id: 'X11', n: '전력 대시보드 DID', at: [7.85, 1.55, 1.5], f: '-x', k: 'pw' },
      { s: 'pwr', id: 'C080', n: '스마트 전력미터', at: [6.8, 1.1, -4.47], f: '+z', k: 'meter' },
      { s: 'pwr', id: 'C028', n: 'RS485 컨버터', at: [7.4, 1.5, -4.47], f: '+z', k: 'rs485' },
      { s: 'pwr', id: 'C066', n: '센트럴 AC 게이트웨이', at: [7.1, 1.8, -4.47], f: '+z', k: 'acgw' },
      { s: 'pwr', id: 'C091', n: '창가 조명 디머', at: [-0.8, 2.9, 4.2], f: 'dn', k: 'dim' },
      { s: 'pwr', id: 'C056', n: 'A구역 재실 감지', at: [-2.6, 2.9, -2.4], f: 'dn', k: 'pirA' },
      { s: 'pwr', id: 'C056', n: 'B구역 재실 감지', at: [2.8, 2.9, -2.4], f: 'dn', k: 'pirB' },
      { s: 'pwr', id: 'C079', n: '벽부형 스마트 콘센트', at: [5.94, 0.3, -3.0], f: '-x', k: 'outlet' },
      { ...GW },
    ],
    people: [
      { k: 'a1', at: [-5.15, -1.3], face: 180, pose: 'type', look: 'shirt' },
      { k: 'a2', at: [-0.05, -3.5], face: 0, pose: 'type', look: 'casual2' },
      { k: 'late', at: [3.55, -1.3], face: 180, pose: 'type', look: 'suit' },
      { k: 'f1', at: [-3.65, 3.7], face: 0, pose: 'type', look: 'pink' },
      { k: 'f2', at: [-1.55, 1.5], face: 180, pose: 'type', look: 'casual' },
      { k: 'f3', at: [2.05, 3.7], face: 0, pose: 'type', look: 'suit2' },
    ],
    sc: [
      {
        n: '실시간 전력 → 디밍 · 피크 · 대기전력',
        init: { set: { kw: 312, peak: 0 } },
        steps: [
          {
            t: '실시간 전력 대시보드', dev: ['pw', 'meter', 'rs485'],
            ui: { app: '전력관제 웹', title: '8층 실시간 312kW', lines: ['조명 22% · 냉난방 51% · 콘센트 27%'], tone: 'info' },
          },
          {
            t: '창가 조명 — 햇빛만큼 50% 디밍', set: { lw: 0.5 }, dev: ['dim'],
            ui: { app: '전력관제 웹', title: '창가 조명 50%', lines: ['조도 820lx 충분 → 자동 디밍', '시간당 -3.2kW'], tone: 'ok' },
          },
          {
            t: '피크 관리 — 목표 전력 근접', set: { peak: 1, kw: 345 }, dev: ['acgw', 'pw'],
            ui: { app: '전력관제 웹', title: '⚠ 피크 92% 도달', lines: ['14:10 냉방 설정 +1℃ 자동 조정', '비필수 부하 순차 차단'], tone: 'warn' },
          },
          {
            t: '빈 구역 자동 소등 (1명 남은 구역은 유지)', set: { peak: 0, kw: 300 }, dev: ['pirA', 'pirB'], dur: 8,
            acts: [
              { k: 'a1', go: [[-5.15, -0.5], E2], hide: true },
              { k: 'a2', go: [[1.0, -3.5], [1.0, -0.5], [-6.0, -0.5], E1], hide: true },
            ],
            later: [{ at: 8, set: { la: 0 } }],
            ui: { app: '전력관제 웹', title: '무재실 구역 OFF', lines: ['A구역 재실 0명 → 조명 OFF', 'B구역 1명 재실 → 유지'], tone: 'ok' },
          },
          {
            t: '퇴근 후 대기전력 차단', dev: ['outlet'], dur: 9,
            acts: [
              { k: 'late', go: [[3.55, -0.5], [-6.0, -0.5], E1], hide: true },
              { k: 'f1', go: [[-6.3, 3.7], [-6.3, 0.95], E2], hide: true },
              { k: 'f2', go: [[-1.55, 0.95], [-6.6, 0.95], E2], hide: true },
              { k: 'f3', go: [[4.6, 3.7], [4.6, 0.95], [-6.6, 0.95], E1], hide: true },
            ],
            later: [{ at: 9, set: { lb: 0, lw: 0, kw: 120 } }],
            ui: { app: '전력관제 웹', title: '대기전력 차단', lines: ['19:30 콘센트 42개 OFF', '하루 18kWh 절감'], tone: 'ok' },
          },
          {
            t: '월간 리포트', dev: ['pw'],
            ui: { app: '전력관제 웹', title: '11월 리포트', lines: ['전월 대비 -14.2% · 412만 원 절감', '피크 초과 0회'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 9F ─────────
  {
    lv: '9F', nm: '실내 공기질', kind: 'air', s: ['air'],
    lead: '사람이 몰려 CO₂가 오르면 전열교환기·환기팬이, 산소가 모자라면 산소발생기가, 미세먼지가 오르면 공기청정기가 알아서 돌고 좋아지면 멈춥니다.',
    d: [
      { s: 'air', id: 'C064', n: '이산화탄소 감지기', at: [1.74, 1.6, -2.6], f: '-x', k: 'co2' },
      { s: 'air', id: 'C068', n: '벽부형 공기질 측정기 (PM · VOC)', at: [1.74, 1.5, -4.0], f: '-x', k: 'aq' },
      { s: 'air', id: 'C029', n: '전열교환기 · 환기팬 제어기', at: [-1.8, 2.9, -1.0], f: 'dn', k: 'erv' },
      { s: 'air', id: 'C078', n: '산소발생기 스마트 플러그', at: [-5.34, 0.3, -1.4], f: '+x', k: 'plug' },
      { s: 'air', id: 'C030', n: '스팟 IR 리모컨 (공기청정기)', at: [1.4, 1.0, -4.5], f: 'up', k: 'spot' },
      { ...GW },
    ],
    people: [
      { k: 'o1', at: [4.05, -1.3], face: 180, pose: 'type', look: 'shirt' },
      { k: 'o2', at: [-3.65, 3.7], face: 0, pose: 'type', look: 'pink' },
      { k: 'o3', at: [2.25, 1.5], face: 180, pose: 'type', look: 'casual2' },
      ...['casual', 'suit', 'casual3', 'suit2', 'casual4', 'sport'].map((look, i) => ({ k: `m${i + 1}`, at: (i % 2 ? E1 : E2) as [number, number], hide: true, look })),
    ],
    sc: [
      {
        n: '붐비는 세미나실 → 환기 · 산소 · 청정',
        init: { set: { co2: 0 } },
        steps: [
          {
            t: '평소 — 공기질 좋음', dev: ['aq', 'co2'],
            ui: { app: '공기질 관제', title: '9층 공기질 좋음', lines: ['CO₂ 520ppm · PM2.5 8㎍ · 23.4℃'], tone: 'ok' },
          },
          {
            t: '세미나 시작 — 인원이 몰리며 CO₂ 상승', set: { sd: 1, co2: 1 }, dev: ['co2'], dur: 10,
            acts: ([[-3.8, -1.55, 180], [-2.8, -1.55, 180], [-0.8, -1.55, 180], [-2.8, -3.65, 0], [-1.8, -3.65, 0], [-0.8, -3.65, 0]] as [number, number, number][]).map(([x, z, f], i) => ({
              k: `m${i + 1}`, show: true, at: (i % 2 ? E1 : E2) as [number, number],
              go: (f === 180
                ? [[-6.5, 1.0], [-1.1 - i * 0.05, 1.0], [-1.1, -0.6], [x, -0.9], [x, z]]
                : [[-6.5, 1.0], [-1.1 - i * 0.05, 1.0], [-1.1, -0.6], [1.0, -0.9], [1.0, -4.2], [x, -4.2], [x, z]]) as [number, number][],
              face: f, pose: 'sit' as const,
            })),
            later: [{ at: 12, set: { sd: 0 }, say: [['dev:co2', 'CO₂ 1,240ppm']] }],
            ui: { app: '공기질 관제', title: '⚠ 세미나실 CO₂ 1,240ppm', lines: ['재실 12명 · 20분 새 +700ppm'], tone: 'warn' },
          },
          {
            t: '전열교환기 · 환기팬 자동 가동', set: { vent: 1, co2: 0.55 }, dev: ['erv'], dur: 6,
            ui: { app: '공기질 관제', title: '환기 자동 ON', lines: ['전열교환기 강풍 · 외기 유입', 'CO₂ 1,240 → 900ppm'], tone: 'info' },
          },
          {
            t: '산소발생기 ON', set: { o2: 1, co2: 0.35 }, dev: ['plug'],
            ui: { app: '공기질 관제', title: '산소발생기 가동', lines: ['O₂ 20.9% 유지 · 스마트 플러그 ON'], tone: 'info' },
          },
          {
            t: '미세먼지 ↑ → 공기청정기 강풍', set: { pm: 1 }, dev: ['aq', 'spot'], dur: 6,
            later: [{ at: 4, set: { pm: 0.4 } }],
            ui: { app: '공기질 관제', title: 'PM2.5 41㎍ → 공기청정기 강풍', lines: ['IR 리모컨으로 강풍 · 15분 뒤 12㎍'], tone: 'warn' },
          },
          {
            t: '세미나 종료 · 공기 회복 → 설비 OFF', set: { sd: 1 }, dev: ['co2', 'erv'], dur: 10,
            acts: ([[-3.8, -1.55, 180], [-2.8, -1.55, 180], [-0.8, -1.55, 180], [-2.8, -3.65, 0], [-1.8, -3.65, 0], [-0.8, -3.65, 0]] as [number, number, number][]).map(([x, , f], i) => ({
              k: `m${i + 1}`,
              go: (f === 180 ? [[x, -0.9], [-1.1, -0.6], [-1.1, 1.0], [-6.5, 1.0], i % 2 ? E1 : E2] : [[x, -4.2], [1.0, -4.2], [1.0, -0.9], [-1.1, -0.6], [-1.1, 1.0], [-6.5, 1.0], i % 2 ? E1 : E2]) as [number, number][],
              hide: true,
            })),
            later: [{ at: 12, set: { sd: 0, vent: 0, o2: 0, pm: 0, co2: 0 } }],
            ui: { app: '공기질 관제', title: '공기질 좋음 · 설비 OFF', lines: ['CO₂ 560ppm 회복 → 환기 · 청정기 · 산소발생기 OFF'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 10F ─────────
  {
    lv: '10F', nm: '스마트회의실', kind: 'meet', s: ['meet'],
    lead: '앱으로 예약하고 문 옆 QR로 체크인하면 문이 열리고 조명·냉난방이 켜집니다. 문 옆 현황판과 명판이 예약 상태를 보여 주고, 퇴실하면 모두 꺼진 뒤 UV-C로 살균합니다.',
    d: [
      { s: 'meet', id: 'X12', n: '10-1 명판 (전자라벨)', at: [-3.3, 1.62, 0.78], f: '+z', k: 'p1' },
      { s: 'meet', id: 'X06', n: '10-1 예약 현황판', at: [-2.9, 1.3, 0.78], f: '+z', k: 'b1' },
      { s: 'meet', id: 'C051', n: '10-1 QR 체크인 A08', at: [-2.2, 1.3, 0.78], f: '+z', k: 'a08' },
      { s: 'meet', id: 'X12', n: '10-2 명판', at: [2.9, 1.62, 0.78], f: '+z', k: 'p2' },
      { s: 'meet', id: 'X06', n: '10-2 예약 현황판', at: [3.3, 1.3, 0.78], f: '+z', k: 'b2' },
      { s: 'meet', id: 'X12', n: '10-3 명판', at: [5.9, 1.62, 0.78], f: '+z', k: 'p3' },
      { s: 'meet', id: 'X06', n: '10-3 예약 현황판', at: [6.3, 1.3, 0.78], f: '+z', k: 'b3' },
      { s: 'meet', id: 'C019', n: '네이쳐 장면 패널', at: [-2.4, 1.2, 0.62], f: '-z', k: 'scene' },
      { s: 'meet', id: 'C074', n: '사일런트 커튼 모터', at: [-4.85, 2.45, -4.78], f: '+z', k: 'curtain' },
      { s: 'meet', id: 'C071a', n: 'UV-C 정화 장치', at: [-0.2, 2.9, -3.4], f: 'dn', k: 'uv' },
      { s: 'meet', id: 'C058', n: '재실 감지 센서 (레이더)', at: [-3.4, 2.9, -2.2], f: 'dn', k: 'radar' },
      { s: 'meet', id: 'C030', n: '스팟 IR 리모컨 (디스플레이 · 에어컨)', at: [-0.9, 0.78, -2.2], f: 'up', k: 'spot' },
      { s: 'meet', id: 'C079', n: '디스플레이 스마트 콘센트', at: [-4.94, 0.3, -4.0], f: '+x', k: 'outlet' },
      { ...GW, at: [-5.06, 2.4, -2.0], f: '-x' },
    ],
    people: [
      { k: 'host', at: E2, hide: true, look: 'suit' },
      { k: 'a1', at: E1, hide: true, look: 'shirt' },
      { k: 'a2', at: E2, hide: true, look: 'suit2' },
      { k: 'a3', at: E1, hide: true, look: 'pink' },
      { k: 'r1', at: [2.25, -2.4], face: 90, pose: 'sit', look: 'casual2' },
      { k: 'r2', at: [3.95, -2.4], face: -90, pose: 'sit', look: 'casual4' },
      { k: 'hd1', at: [-3.75, 4.7], face: 0, pose: 'type', look: 'casual' },
      { k: 'hd2', at: [1.35, 2.5], face: 180, pose: 'type', look: 'casual3' },
      { k: 'l1', at: [6.0, 3.95], face: 180, pose: 'sit', look: 'senior' },
    ],
    sc: [
      {
        n: '예약 → QR 체크인 → 발표 → 자동 종료',
        init: { scr: { b1: 'free' }, set: { l1: 0.08 } },
        steps: [
          {
            t: '앱으로 회의실 예약', scr: { b1: 'wait' }, dev: ['b1', 'p1'],
            ui: { app: '시옷 회의실 앱', title: '10-1 대회의실 예약', lines: ['14:00 ~ 15:00 · 홍길동 외 3명', '체크인 코드 148080'], tone: 'info' },
          },
          { t: '회의실 앞 도착', acts: [{ k: 'host', show: true, at: E2, go: [[-6.0, 1.5], [-2.25, 1.55]], face: 180 }], dev: ['a08', 'b1'], dur: 4 },
          {
            t: 'QR 체크인 → 문 열림 · 조명 ON · 사용 중', acts: [{ k: 'host', pose: 'reach' }], dev: ['a08', 'b1', 'p1'], dur: 8,
            say: [['dev:b1', '체크인 완료 → 사용 중']],
            later: [
              { at: 1.2, set: { d1: 1, l1: 1 }, scr: { b1: 'busy' } },
              { at: 1.6, acts: [{ k: 'host', go: [[-1.5, 1.4], [-1.5, 0.2], [0.6, -0.8], [0.55, -2.2]], face: -90, pose: 'sit' }] },
              { at: 7, set: { d1: 0 } },
            ],
            ui: { app: '회의실 현황판', title: '체크인 → 사용 중', lines: ['도어락 해제 · 조명 · 냉난방 ON', '예약 시간 끝나면 10분 전 알림'], tone: 'ok' },
          },
          {
            t: '참석자 입장', set: { d1: 1 }, dur: 9,
            acts: [
              { k: 'a1', show: true, at: E1, go: [[-6.0, 1.3], [-1.6, 1.3], [-1.6, 0.2], [-3.3, -0.6], [-3.3, -1.2]], face: 180, pose: 'sit' },
              { k: 'a2', show: true, at: E2, go: [[-6.0, 1.7], [-1.4, 1.7], [-1.4, 0.2], [-2.3, -0.6], [-2.3, -1.2]], face: 180, pose: 'sit' },
              { k: 'a3', show: true, at: E1, go: [[-6.2, 2.0], [-1.5, 2.0], [-1.5, 0.2], [-4.2, -0.5], [-4.3, -3.9], [-1.3, -3.9], [-1.3, -3.2]], face: 0, pose: 'sit' },
            ],
            later: [{ at: 11, set: { d1: 0 } }],
          },
          {
            t: '발표 모드 — 커튼 · 조명 35% · 화면 ON', set: { curtain: 1, l1: 0.35, disp: 1 }, dev: ['scene', 'curtain', 'spot', 'outlet'], dur: 8,
            acts: [{ k: 'host', go: [[0.6, -3.9], [-3.2, -3.9]], face: 20, anim: 'talk' }],
            ui: { app: '네이쳐 장면 패널', title: '발표 모드', lines: ['커튼 닫힘 · 조명 35% · 디스플레이 ON'], tone: 'info' },
          },
          {
            t: '회의 종료 — 퇴실하면 모두 OFF · 비어 있음', set: { d1: 1 }, dev: ['radar', 'b1'], dur: 9,
            acts: [
              { k: 'host', go: [[-4.3, -3.9], [-4.2, -0.5], [-1.5, 0.2], [-1.5, 1.4], [-6.0, 1.5], E2], hide: true },
              { k: 'a1', go: [[-3.3, -0.6], [-1.6, 0.2], [-1.6, 1.3], [-6.0, 1.3], E1], hide: true },
              { k: 'a2', go: [[-2.3, -0.6], [-1.4, 0.2], [-1.4, 1.7], [-6.0, 1.7], E2], hide: true },
              { k: 'a3', go: [[-1.3, -3.9], [0.6, -3.9], [0.6, -0.8], [-1.5, 0.2], [-1.5, 2.0], [-6.2, 2.0], E1], hide: true },
            ],
            later: [{ at: 10, set: { d1: 0, l1: 0.08, curtain: 0, disp: 0 }, scr: { b1: 'free' } }],
            ui: { app: '회의실 현황판', title: '퇴실 감지 → 자동 체크아웃', lines: ['조명 · 냉난방 · 디스플레이 OFF', '다음 예약 16:00 강다솜'], tone: 'ok' },
          },
          {
            t: 'UV-C 살균 10분', set: { uv: 1 }, dev: ['uv', 'radar'], dur: 6,
            later: [{ at: 5, set: { uv: 0 } }],
            ui: { app: '관리자 웹', title: 'UV-C 살균', lines: ['무재실 확인 후 10분 살균 · 완료'], tone: 'info' },
          },
        ],
      },
    ],
  },

  // ───────── 11F ─────────
  {
    lv: '11F', nm: '릴렉스룸 · 화장실', kind: 'relax', s: ['relax'],
    lead: '화장실 칸마다, 안마의자 방마다 사용 여부를 감지해 엘리베이터 홀 현황판에 바로 띄웁니다. 움직임 없이 잠든 사람도 레이더가 재실로 봅니다.',
    d: [
      { s: 'relax', id: 'X11', n: '재실 현황 DID (55")', at: [-6.06, 1.6, -2.6], f: '-x', k: 'relax' },
      ...[-4.15, -3.25, -2.35, -1.45].map((x, i) => ({ s: 'relax' as const, id: 'C057' as const, n: `남자 화장실 ${i + 1}칸 문 센서`, at: [x + 0.28, 1.85, -3.39] as [number, number, number], f: '+z' as const, k: `sm${i + 1}` })),
      ...[-0.35, 0.55, 1.45, 2.35, 3.25].map((x, i) => ({ s: 'relax' as const, id: 'C057' as const, n: `여자 화장실 ${i + 1}칸 문 센서`, at: [x + 0.28, 1.85, -3.39] as [number, number, number], f: '+z' as const, k: `sw${i + 1}` })),
      ...[0, 1, 2, 3].flatMap((i) => {
        const x0 = -6 + i * 1.6;
        return [
          { s: 'relax' as const, id: 'C057' as const, n: `안마의자실 ${i + 1} 문 센서`, at: [x0 + 1.5, 2.0, 0.94] as [number, number, number], f: '-z' as const, k: `md${i + 1}` },
          { s: 'relax' as const, id: 'C078' as const, n: `안마의자 ${i + 1} 스마트 플러그`, at: [x0 + 1.3, 0.35, 1.06] as [number, number, number], f: '+z' as const, k: `mp${i + 1}` },
        ];
      }),
      { s: 'relax', id: 'C058', n: '릴렉스룸 레이더 재실 감지', at: [3.2, 2.9, 3.2], f: 'dn', k: 'radar' },
      { s: 'relax', id: 'C056', n: '릴렉스룸 동작 감지', at: [6.4, 2.9, 2.6], f: 'dn', k: 'pir' },
      { s: 'relax', id: 'C068', n: '공기질 측정기', at: [5.0, 1.5, 1.06], f: '+z', k: 'aq' },
      { ...GW },
    ],
    people: [
      { k: 'mas', at: E1, hide: true, look: 'casual' },
      { k: 'pm', at: E2, hide: true, look: 'shirt' },
      { k: 'r1', at: [-5.2, 3.3], face: 0, pose: 'recline', look: 'suit' },
      { k: 'r2', at: [-3.6, 3.3], face: 0, pose: 'recline', look: 'pink' },
      { k: 'r4', at: [-0.4, 3.3], face: 0, pose: 'recline', look: 'senior' },
      { k: 'sl', at: [1.6, 3.3], y: 0.55, face: 180, pose: 'lie', look: 'casual2' },
      { k: 's2', at: [3.2, 3.3], y: 0.55, face: 180, pose: 'lie', look: 'suit2' },
      { k: 's3', at: [6.4, 3.35], face: 0, pose: 'recline', look: 'casual4' },
      { k: 's4', at: [7.4, 3.35], face: 0, pose: 'recline', look: 'casual3' },
    ],
    sc: [
      {
        n: '현황판 확인 → 안마의자 · 화장실 · 수면',
        init: { set: { m1: 1, m3: 1, w2: 1, w4: 1, c1: 1, ct1: 1039, c2: 1, ct2: 620, c4: 2, ct4: 2046, rx: 7 } },
        steps: [
          {
            t: '엘리베이터 홀 현황판으로 빈자리 확인', dev: ['relax'], dur: 6,
            acts: [{ k: 'mas', show: true, at: E1, go: [[-7.15, -2.6]], face: 90 }],
            later: [{ at: 3.6, say: [['mas', '3번 안마의자가 비었네']] }],
          },
          {
            t: '안마의자실 3 입장 → 30분 타이머', set: { d3: 1 }, dev: ['md3', 'mp3'], dur: 9,
            acts: [{ k: 'mas', go: [[-6.8, -0.3], [-2.0, -0.3], [-2.0, 0.6], [-2.0, 2.4], [-2.0, 3.3]], face: 0, pose: 'recline' }],
            later: [{ at: 6.5, set: { d3: 0 } }, { at: 7.5, set: { c3: 1, ct3: 1800 } }],
            ui: { app: '재실 현황판', title: '안마의자 3 사용 중', lines: ['문 닫힘 + 전원 사용 → 재실 판단', '남은 시간 30:00'], tone: 'info' },
          },
          {
            t: '화장실 칸 사용 — 현황판 즉시 반영', dev: ['sm2', 'relax'], dur: 8,
            acts: [{ k: 'pm', show: true, at: E2, go: [[-6.8, -0.3], [-5.0, -0.3], [-5.0, -1.6], [-3.25, -2.9], [-3.25, -4.1]], hide: true }],
            later: [{ at: 6.5, set: { m2: 1 } }],
            ui: { app: '재실 현황판', title: '남자 화장실 빈 칸 1/4', lines: ['칸 문 잠김 감지 → 사용 중'], tone: 'info' },
          },
          {
            t: '릴렉스룸 — 잠든 사람도 재실 유지 (레이더)', dev: ['radar', 'pir'], say: [['dev:radar', '호흡 감지 · 재실 유지']],
            ui: { app: '관리자 웹', title: '릴렉스룸 7/12명', lines: ['움직임 없이 잠들어도 레이더로 재실 판단', '동작 센서만 쓰면 10분 뒤 꺼지던 문제 해결'], tone: 'ok' },
          },
          {
            t: '안마의자 4 시간 초과 알림', dev: ['mp4', 'md4'], say: [['dev:mp4', '시간 초과 +34분']],
            ui: { app: '관리자 앱', title: '⚠ 안마의자 4 시간 초과', lines: ['30분 이용 기준 +34분', '다음 이용자 대기 1명 · 안내 방송'], tone: 'warn' },
          },
          {
            t: '이용 종료 → 현황판 즉시 갱신', set: { d4: 1 }, dev: ['md4', 'sm2', 'relax'], dur: 9,
            acts: [{ k: 'r4', go: [[-0.4, 2.0], [-0.4, 0.5], [-0.4, -0.3], [-6.8, -0.3], E2], hide: true }],
            later: [
              { at: 2.5, set: { c4: 0, ct4: 0 } },
              { at: 3.5, set: { m2: 0 }, acts: [{ k: 'pm', show: true, at: [-3.25, -3.0], go: [[-5.0, -1.6], [-5.0, -0.3], [-6.8, -0.3], E1], hide: true }] },
              { at: 5.5, set: { d4: 0 } },
            ],
            ui: { app: '재실 현황판', title: '실시간 갱신', lines: ['안마의자 4 → 이용 가능', '남자 화장실 빈 칸 2/4'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 12F ─────────
  {
    lv: '12F', nm: 'AI 코파일럿 관제실', kind: 'copilot', s: ['copilot'],
    lead: '(개발 중인 개념) 말로 묻고 시키면 건물 전체 데이터로 답하고 제어합니다 — 출근 브리핑, 질의, 일괄 제어, 자동화 규칙, 고장·에너지 제안.',
    d: [
      { s: 'copilot', id: 'C096', n: 'SUBLIME 통합 패널 (음성 명령)', at: [-2.6, 1.3, 0.625], f: '+z', k: 'panel' },
      { s: 'copilot', id: 'X02', n: 'CCTV 돔 카메라', at: [3.0, 2.9, 2.6], f: 'dn', k: 'cctv' },
      { ...GW },
    ],
    people: [
      { k: 'mgr', at: [0.6, -3.3], face: 180, look: 'suit' },
      { k: 'op1', at: [-2.0, -1.25], face: 180, pose: 'type', look: 'shirt' },
      { k: 'op2', at: [2.2, -1.25], face: 180, pose: 'type', look: 'casual2' },
      { k: 'op3', at: [0.0, 0.55], face: 180, pose: 'type', look: 'pink' },
      { k: 'g1', at: [4.2, 2.6], face: 0, pose: 'sit', look: 'suit2' },
      { k: 'g2', at: [5.8, 4.2], face: 180, pose: 'sit', look: 'casual' },
    ],
    sc: [
      {
        n: '말로 묻고 시키는 관제',
        init: { scr: { cop: 'brief' } },
        steps: [
          {
            t: '출근 브리핑', scr: { cop: 'brief' }, dev: ['panel'], dur: 6,
            acts: [{ k: 'mgr', anim: 'talk' }], say: [['mgr', '출근 브리핑 들려줘']],
            later: [{ at: 2.5, say: [['dev:panel', '안전 이슈 0건 · 8층 오후 피크 예상']] }],
            ui: { app: 'AI 코파일럿 (개념)', title: '출근 브리핑', lines: ['밤사이 안전 이슈 0건', '오늘 8층 전력 피크 예상 → 냉방 1℃ 상향 제안'], tone: 'info' },
          },
          {
            t: '질의 — 어제 전력을 제일 많이 쓴 층은?', scr: { cop: 'query' }, dev: ['panel'], dur: 6,
            say: [['mgr', '어제 전력 제일 많이 쓴 층은?']],
            later: [{ at: 2.5, say: [['dev:panel', '8층 480kWh — 평균의 2.1배']] }],
            ui: { app: 'AI 코파일럿 (개념)', title: '질의 응답', lines: ['8층 480kWh · 19시 이후 대기전력 38%'], tone: 'info' },
          },
          {
            t: '일괄 제어 — 10층 회의실 기기 전부 꺼 줘', scr: { cop: 'control' }, dev: ['panel'], dur: 6,
            say: [['mgr', '10층 회의실 기기 전부 꺼 줘']],
            later: [{ at: 2.5, say: [['dev:panel', '회의실 3곳 · 기기 14개 OFF']] }],
            ui: { app: 'AI 코파일럿 (개념)', title: '일괄 제어 완료', lines: ['10층 회의실 3곳 조명 · 냉난방 · 콘센트 14개 OFF'], tone: 'ok' },
          },
          {
            t: '자동화 — 말로 규칙 만들기', scr: { cop: 'auto' }, dev: ['panel'], dur: 6,
            say: [['mgr', '평일 저녁 7시에 1층 조명 꺼 줘']],
            later: [{ at: 2.5, say: [['dev:panel', '규칙 초안 — 승인하시겠어요?']] }],
            ui: { app: 'AI 코파일럿 (개념)', title: '자동화 규칙 초안', lines: ['평일 19:00 → 1층 조명 OFF (재실 시 제외)'], tone: 'info', btn: '승인' },
          },
          {
            t: '제안 센터 — 고장 징후 · 에너지', scr: { cop: 'suggest' }, dev: ['panel', 'cctv'], dur: 6,
            acts: [{ k: 'mgr', anim: 'none' }],
            say: [['dev:panel', 'B1 충전기 2번 온도 3일째 상승']],
            ui: { app: 'AI 코파일럿 (개념)', title: '제안 3건', lines: ['안전: B1 EV 충전기 2번 점검 예약', '에너지: 8층 퇴근 후 대기전력 차단 규칙'], tone: 'warn' },
          },
        ],
      },
    ],
  },

  // ───────── 13F ─────────
  {
    lv: '13F', nm: '요양병원', kind: 'care', s: ['care'],
    lead: '병실 레이더가 영상 없이 낙상과 재실을 알아채고, 호출 버튼과 병동 출입문 감지가 간호사 앱으로 바로 이어집니다. 야간 병동 시나리오입니다.',
    d: [
      { s: 'care', id: 'C058', n: '301호 레이더 (낙상 · 재실)', at: [-4.0, 2.9, -3.0], f: 'dn', k: 'r301' },
      { s: 'care', id: 'C058', n: '302호 레이더 (낙상 · 재실)', at: [0.25, 2.9, -3.0], f: 'dn', k: 'r302' },
      { s: 'care', id: 'C058', n: '303호 레이더 (낙상 · 재실)', at: [5.25, 2.9, -3.0], f: 'dn', k: 'r303' },
      { s: 'care', id: 'C058', n: '305호 레이더', at: [3.4, 2.9, 3.0], f: 'dn', k: 'r305' },
      { s: 'care', id: 'C058', n: '306호 레이더', at: [6.5, 2.9, 3.0], f: 'dn', k: 'r306' },
      { s: 'care', id: 'C027', n: '303호 호출 버튼 (클릭커)', at: [4.0, 0.66, -3.1], f: 'up', k: 'click' },
      { s: 'care', id: 'C036', n: '병동 출입문 열림 감지', at: [-5.94, 2.1, -1.15], f: '+x', k: 'door' },
      { s: 'care', id: 'X12', n: '301호 전자 명패', at: [-3.9, 1.5, -0.94], f: '+z', k: 'lb1' },
      { s: 'care', id: 'X12', n: '302호 전자 명패', at: [0.1, 1.5, -0.94], f: '+z', k: 'lb2' },
      { s: 'care', id: 'X12', n: '303호 전자 명패', at: [4.6, 1.5, -0.94], f: '+z', k: 'lb3' },
      { s: 'care', id: 'C060', n: '연기·화재 감지 경보기', at: [-2.0, 2.9, 0.25], f: 'dn', k: 'smoke' },
      { s: 'care', id: 'X02', n: 'CCTV 돔 카메라 (복도)', at: [-5.0, 2.9, 0.25], f: 'dn', k: 'cctv' },
      { ...GW },
    ],
    people: [
      { k: 'ns', at: [-4.4, 2.8], face: 180, pose: 'sit', look: 'nurse' },
      { k: 'ns2', at: [-3.4, 3.6], face: 180, look: 'nurse' },
      { k: 'pt', at: [1.4, -3.3], y: 0.62, face: 0, pose: 'lie', look: 'patient' },
      { k: 'p1', at: [-4.9, -3.3], y: 0.62, face: 0, pose: 'lie', look: 'patient' },
      { k: 'p2', at: [-3.1, -3.3], y: 0.62, face: 0, pose: 'lie', look: 'patient' },
      { k: 'p4', at: [-0.9, -3.3], y: 0.62, face: 0, pose: 'lie', look: 'patient' },
      { k: 'p3', at: [3.6, -3.3], y: 0.62, face: 0, pose: 'lie', look: 'patient' },
      { k: 'p5', at: [6.9, -3.3], y: 0.62, face: 0, pose: 'lie', look: 'patient' },
      { k: 'p6', at: [3.4, 3.6], y: 0.62, face: 180, pose: 'lie', look: 'patient' },
      { k: 'wd', at: [-0.4, 4.15], face: 180, pose: 'sit', look: 'senior' },
    ],
    sc: [
      {
        n: '야간 병동 — 낙상 · 호출 · 배회',
        steps: [
          {
            t: '야간 — 간호사실에서 병동 전체 확인', dev: ['r301', 'r302', 'r303'],
            ui: { app: '병동 관제', title: '야간 모드 02:10', lines: ['병실 5곳 재실 9명 · 이상 없음'], tone: 'ok' },
          },
          {
            t: '302호 낙상 감지', dev: ['r302', 'lb2'], dur: 6,
            acts: [{ k: 'pt', at: [2.15, -3.5], pose: 'stand', y: 0, face: 0 }],
            later: [
              { at: 1.6, acts: [{ k: 'pt', pose: 'fallen' }] },
              { at: 2.2, set: { r302: 1, fall: 1 }, say: [['dev:r302', '낙상 감지']] },
            ],
            ui: { app: '간호사 앱', title: '🚨 302호 낙상 감지', lines: ['레이더 · 02:14:32 · 2번 침대 옆', '영상 없이 사생활 보호'], tone: 'alert' },
          },
          {
            t: '간호사 출동 · 조치', dev: ['r302'], dur: 9,
            acts: [{ k: 'ns', go: [[-2.7, 2.8], [-1.9, 1.2], [-0.75, -0.3], [-0.75, -1.6], [1.6, -2.4]], face: 90, pose: 'kneel', run: true }],
            later: [{ at: 8, set: { fall: 0, r302: 0 }, acts: [{ k: 'pt', at: [1.95, -3.2], pose: 'sit', y: 0.12, face: 90 }, { k: 'ns', pose: 'stand' }] }],
            ui: { app: '간호사 앱', title: '출동 · 42초 만에 도착', lines: ['조치 기록 자동 작성'], tone: 'warn' },
          },
          {
            t: '303호 호출 버튼 (클릭커)', set: { r303: 3, call: 1 }, dev: ['click', 'lb3'], dur: 8,
            acts: [{ k: 'ns2', go: [[-2.7, 3.6], [-1.9, 1.2], [-1.9, -0.3], [3.75, -0.3], [3.75, -1.6], [4.4, -2.6]], face: -90 }],
            later: [{ at: 8, set: { call: 0, r303: 0 } }],
            ui: { app: '간호사 앱', title: '303호 호출', lines: ['클릭커 1회 · 물 요청'], tone: 'info' },
          },
          {
            t: '배회 — 병동 출입문 이탈 시도', dev: ['door', 'cctv'], dur: 8,
            acts: [{ k: 'wd', go: [[-1.9, 1.2], [-3.2, 1.2], [-5.4, 0.3]], face: -90, pose: 'reach' }],
            later: [{ at: 6, set: { exit: 0.6, rex: 2, wander: 1 }, say: [['dev:door', '출입문 열림 · 배회 경고']] }],
            ui: { app: '간호사 앱', title: '⚠ 출입문 이탈 시도', lines: ['02:20 병동 출입문 열림 · 보호자 미동반'], tone: 'warn' },
          },
          {
            t: '병실로 안내 · 야간 기록', dev: ['door'], dur: 10,
            acts: [{ k: 'ns2', go: [[3.75, -1.6], [3.75, -0.3], [-1.9, -0.3], [-4.6, 0.6]], face: -90, run: true }],
            later: [
              { at: 1, set: { exit: 0 } },
              { at: 6, set: { rex: 0, wander: 0 }, acts: [
                { k: 'wd', go: [[-3.2, 1.2], [-1.9, 1.2], [-0.4, 4.15]], face: 180, pose: 'sit' },
                { k: 'ns2', go: [[-3.0, 1.2], [-2.7, 3.6], [-3.4, 3.6]], face: 180 },
              ] },
            ],
            ui: { app: '병동 관제', title: '조치 완료', lines: ['야간 이벤트 3건 · 보고서 자동 작성'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 14F ─────────
  {
    lv: '14F', nm: '호텔', kind: 'hotel', s: ['hotel'],
    lead: '웹으로 체크인하고 카드키를 꽂으면 객실이 깨어나고, 외출하면 레이더가 빈 방을 확인해 절전하고, 체크아웃하면 하우스키핑을 부릅니다.',
    d: [
      { s: 'hotel', id: 'X13', n: '객실 카드키 홀더', at: [-0.7, 1.2, 1.26], f: '+z', k: 'holder' },
      { s: 'hotel', id: 'C009', n: '네이쳐 미니 프로 (객실 패널)', at: [-5.94, 0.9, 2.1], f: '+x', k: 'panel' },
      { s: 'hotel', id: 'C058', n: '객실 레이더 재실 감지', at: [-3.0, 2.9, 3.0], f: 'dn', k: 'radar' },
      { s: 'hotel', id: 'C036', n: '객실 문열림 감지', at: [-2.3, 2.2, 1.26], f: '+z', k: 'door' },
      { s: 'hotel', id: 'C074', n: '사일런트 커튼 모터', at: [-5.85, 2.45, 4.78], f: '-z', k: 'curtain' },
      { s: 'hotel', id: 'C030', n: '스팟 IR 리모컨 (에어컨 · TV)', at: [-1.8, 0.74, 4.45], f: 'up', k: 'spot' },
      { s: 'hotel', id: 'C027', n: '하우스키핑 클릭커', at: [5.4, 1.0, 0.4], f: 'up', k: 'click' },
      { s: 'hotel', id: 'C060', n: '연기·화재 감지 경보기', at: [1.0, 2.9, 0.9], f: 'dn', k: 'smoke' },
      { ...GW },
    ],
    people: [
      { k: 'gs', at: E1, hide: true, look: 'casual2' },
      { k: 'hk', at: [4.8, 0.4], face: 90, look: 'house' },
      { k: 'g2', at: [3.8, 3.4], y: 0.55, face: 90, pose: 'lie', look: 'shirt' },
    ],
    sc: [
      {
        n: '체크인 → 외출 절전 → 체크아웃',
        init: { set: { lr: 0.05, cur: 0 } },
        steps: [
          {
            t: '웹 체크인 — 모바일 키 발급', dur: 6,
            acts: [{ k: 'gs', show: true, at: E1, go: [[-6.6, 0.9], [-1.55, 0.9]], face: 0 }],
            ui: { app: '호텔 웹 체크인', title: '체크인 완료 · 1405호', lines: ['15:02 · 1박 · 모바일 키 발급', '대면 프런트 없이 바로 객실로'], tone: 'ok' },
          },
          {
            t: '카드키 꽂으면 — 조명 · 냉난방 · 커튼', set: { door: 1 }, dev: ['holder', 'panel', 'curtain'], dur: 8,
            acts: [{ k: 'gs', go: [[-1.55, 1.9], [-0.8, 1.75]], face: 180, pose: 'reach' }],
            later: [
              { at: 3, set: { lr: 1, cur: 1 } },
              { at: 4, set: { door: 0 }, acts: [{ k: 'gs', go: [[-3.0, 2.0], [-4.6, 2.2]], face: 180, pose: 'sit', y: 0.05 }] },
            ],
            ui: { app: '객실 제어', title: '웰컴 모드', lines: ['카드키 감지 → 조명 · 에어컨 24℃', '커튼 열림 · TV 웰컴 화면'], tone: 'info' },
          },
          {
            t: '외출 — 레이더로 무재실 확인', dev: ['radar', 'door'], dur: 8,
            acts: [{ k: 'gs', go: [[-3.0, 2.0], [-1.55, 1.9]], face: 0 }],
            later: [
              { at: 2.6, set: { door: 1 }, acts: [{ k: 'gs', go: [[-1.55, 0.9], [-6.6, 0.9], E2], hide: true }] },
              { at: 5.5, set: { door: 0 } },
            ],
            ui: { app: '객실 제어', title: '무재실 확인', lines: ['문 닫힘 + 레이더 재실 0 → 외출 판단'], tone: 'info' },
          },
          {
            t: '1단계 절전 — 조명 OFF · 냉난방 완화', set: { lr: 0.05, cur: 0.4 }, dev: ['panel', 'spot'],
            ui: { app: '객실 제어', title: '1단계 절전', lines: ['에어컨 26℃ · 조명 OFF · 콘센트 유지', '시간당 0.6kWh 절감'], tone: 'ok' },
          },
          {
            t: '귀실 — 원래 상태로 복귀', dev: ['door', 'radar'], dur: 10,
            acts: [{ k: 'gs', show: true, at: E2, go: [[-6.6, 0.9], [-1.55, 0.9]], face: 0 }],
            later: [
              { at: 5.4, set: { door: 1, lr: 1, cur: 1 } },
              { at: 5.8, acts: [{ k: 'gs', go: [[-1.55, 1.9], [-3.0, 2.0], [-4.6, 2.2]], face: 180, pose: 'sit', y: 0.05 }] },
              { at: 9, set: { door: 0 } },
            ],
            ui: { app: '객실 제어', title: '귀실 감지 → 복귀', lines: ['조명 · 24℃ 즉시 복귀'], tone: 'info' },
          },
          {
            t: '체크아웃 → 하우스키핑 호출', dev: ['click', 'door'], dur: 10,
            acts: [{ k: 'gs', go: [[-3.0, 2.0], [-1.55, 1.9]], face: 0 }],
            later: [
              { at: 2.6, set: { door: 1 }, acts: [{ k: 'gs', go: [[-1.55, 0.9], [-6.6, 0.9], E1], hide: true }] },
              { at: 4.5, acts: [{ k: 'hk', go: [[2.8, 0.9], [-1.55, 0.9], [-1.55, 2.2]], face: 180 }] },
              { at: 7.5, set: { lr: 1 } },
            ],
            ui: { app: '하우스키핑 앱', title: '1405호 청소 요청', lines: ['11:02 체크아웃 → 청소 배정', '완료는 클릭커 한 번으로 보고'], tone: 'ok' },
          },
        ],
      },
    ],
  },

  // ───────── 15F ─────────
  {
    lv: '15F', nm: '공동주택 스마트홈', kind: 'home', s: ['home'],
    lead: '아침엔 커튼과 조명이 깨우고, 외출하면 월패드 버튼 하나로 집이 잠들고, 퇴근길에 난방을 켜 두고, 현관을 열면 집이 맞아 줍니다.',
    d: [
      { s: 'home', id: 'C007', n: '세대 월패드 S565W', at: [-5.94, 1.45, 1.4], f: '+x', k: 'wallpad' },
      { s: 'home', id: 'C047', n: '현관 도어벨 E12', at: [-6.06, 1.35, 0.9], f: '-x', k: 'e12' },
      { s: 'home', id: 'C036', n: '현관문 열림 감지', at: [-5.94, 2.1, -0.75], f: '+x', k: 'door' },
      { s: 'home', id: 'C019', n: '장면 패널 (외출 · 귀가)', at: [-4.6, 1.2, -1.44], f: '+z', k: 'scene' },
      { s: 'home', id: 'C074', n: '거실 커튼 모터', at: [-2.9, 2.45, 4.78], f: '-z', k: 'curtain' },
      { s: 'home', id: 'C082a', n: '침실 HCL 다운라이트', at: [5.4, 2.9, 2.6], f: 'dn', k: 'hcl' },
      { s: 'home', id: 'C065', n: '네이쳐 온도 조절기', at: [2.74, 1.4, 1.6], f: '-x', k: 'thermo' },
      { s: 'home', id: 'C067', n: '난방 밸브 제어기', at: [-2.94, 0.5, -2.2], f: '+x', k: 'valve' },
      { s: 'home', id: 'C062', n: '주방 가스 감지 센서', at: [0.8, 2.9, -4.2], f: 'dn', k: 'gas' },
      { ...GW },
    ],
    people: [
      { k: 'dad', at: [5.6, 3.3], y: 0.55, face: 180, pose: 'lie', look: 'shirt' },
      { k: 'mom', at: [-0.3, -3.7], face: 180, look: 'pink' },
      { k: 'kid', at: [6.6, -3.2], y: 0.55, face: -90, pose: 'lie', kid: true, look: 'kid' },
      { k: 'dl', at: E1, hide: true, look: 'delivery' },
    ],
    sc: [
      {
        n: '아침 → 외출 → 퇴근길 난방 → 귀가',
        init: { set: { cur: 0, bd: 0.05, lv: 0.1, kt: 0.6 } },
        steps: [
          {
            t: '아침 7시 — 커튼 열림 · HCL 기상 조명', set: { cur: 1, bd: 0.8, lv: 1 }, dev: ['curtain', 'hcl'], dur: 7,
            later: [
              { at: 3.5, acts: [{ k: 'dad', at: [4.7, 3.0], pose: 'stand', y: 0, face: -90 }] },
              { at: 4.5, acts: [{ k: 'kid', at: [6.0, -2.2], pose: 'stand', y: 0, face: 180 }] },
            ],
            ui: { app: '아파트모아 앱', title: '굿모닝 모드', lines: ['07:00 커튼 열림 · 5,000K 조명 서서히 ON', '오늘 미세먼지 좋음'], tone: 'info' },
          },
          {
            t: '가족 외출 준비 — 현관으로', dur: 6,
            acts: [
              { k: 'dad', go: [[4.1, 1.4], [4.1, -0.1], [-4.8, -0.1], [-5.45, 1.2]], face: -90 },
              { k: 'mom', go: [[-2.0, -3.7], [-2.0, -0.1], [-4.8, 0.1]], face: -90 },
              { k: 'kid', go: [[6.1, -1.0], [6.1, -0.1], [-4.5, 0.3]], face: -90 },
            ],
          },
          {
            t: '월패드 외출 모드 — 집이 잠듭니다', acts: [{ k: 'dad', pose: 'reach' }], dev: ['wallpad', 'gas', 'valve'], dur: 8,
            later: [
              { at: 1.5, set: { lv: 0, kt: 0, bd: 0, cur: 0 } },
              { at: 3, set: { door: 1 }, acts: [
                { k: 'dad', go: [[-5.3, 0.0], [-6.6, 0.0], E2], hide: true },
                { k: 'mom', go: [[-5.3, 0.1], [-6.6, 0.2], E1], hide: true },
                { k: 'kid', go: [[-5.3, 0.3], [-6.6, 0.4], E2], hide: true },
              ] },
              { at: 7, set: { door: 0 } },
            ],
            ui: { app: '월패드 S565W', title: '외출 모드', lines: ['조명 일괄 OFF · 가스 밸브 잠금', '난방 외출 · 대기전력 차단'], tone: 'ok' },
          },
          {
            t: '택배 — 앱으로 현관 방문자 확인', dev: ['e12'], dur: 7,
            acts: [{ k: 'dl', show: true, at: E1, go: [[-6.6, 0.6]], face: 90, pose: 'reach' }],
            later: [
              { at: 3.2, say: [['dev:e12', '딩동 — 택배입니다']] },
              { at: 5.5, acts: [{ k: 'dl', go: [E2], hide: true }] },
            ],
            ui: { app: '아파트모아 앱', title: '현관 방문자', lines: ['E12 도어벨 영상', '"문 앞에 두고 가 주세요" 음성 응답'], tone: 'info', btn: '응답' },
          },
          {
            t: '퇴근길 — 도착 30분 전 난방 ON', set: { heat: 1 }, dev: ['thermo', 'valve'],
            ui: { app: '아파트모아 앱', title: '난방 미리 켜기', lines: ['18:30 거실 22℃ 예약 · 현재 18.5℃'], tone: 'info' },
          },
          {
            t: '귀가 — 현관을 열면 조명 · 장면 ON', dev: ['door', 'scene'], dur: 10,
            acts: [
              { k: 'dad', show: true, at: E2, go: [[-6.6, 0.0]], face: 90 },
              { k: 'mom', show: true, at: E1, go: [[-6.8, -0.6]], face: 90 },
              { k: 'kid', show: true, at: E2, go: [[-6.8, 0.5]], face: 90 },
            ],
            later: [
              { at: 2.8, set: { door: 1, lv: 1, kt: 1, heat: 0.5 }, acts: [
                { k: 'dad', go: [[-5.3, 0.0], [-3.3, 1.3], [-1.9, 3.6], [-1.2, 4.05]], face: 180, pose: 'sit' },
                { k: 'mom', go: [[-5.3, -0.2], [-2.0, -0.1], [-2.0, -3.7], [-0.3, -3.7]], face: 180 },
                { k: 'kid', go: [[-5.3, 0.2], [-3.3, 1.6], [0.4, 3.6], [0.0, 4.05]], face: 180, pose: 'sit' },
              ] },
              { at: 7.5, set: { door: 0 } },
            ],
            ui: { app: '아파트모아 앱', title: '귀가 모드', lines: ['현관 열림 감지 → 조명 · 환기 ON', '거실 21.8℃'], tone: 'ok' },
          },
          {
            t: '저녁 — 앱으로 에너지 · 관리비 확인', set: { cur: 0, bd: 0.3 }, dev: ['curtain'],
            acts: [{ k: 'mom', pose: 'phone' }],
            ui: { app: '아파트모아 앱', title: '이번 달 에너지', lines: ['전기 212kWh · 난방 -9%', '관리비 예상 21만 원'], tone: 'info' },
          },
        ],
      },
    ],
  },

  // ───────── RF ─────────
  {
    lv: 'RF', nm: '옥상 스마트 쉼터', kind: 'roof', s: ['shelter'],
    lead: '사람이 들어오면 조명과 냉방이 켜지고, 폭염엔 미리 식혀 두고, 공기가 나쁘면 청정기를 돌리고, 너무 오래 머물면 관리자에게 알립니다.',
    d: [
      { s: 'shelter', id: 'C056', n: '쉼터 재실 감지', at: [3.6, 2.6, 2.3], f: 'dn', k: 'pir' },
      { s: 'shelter', id: 'C091', n: '쉼터 조명 디머', at: [2.0, 2.6, 2.3], f: 'dn', k: 'dim' },
      { s: 'shelter', id: 'C068', n: '공기질 측정기', at: [0.68, 1.5, 3.4], f: '+x', k: 'aq' },
      { s: 'shelter', id: 'C030', n: '스팟 IR 리모컨 (냉방기)', at: [5.5, 0.52, 3.6], f: 'up', k: 'spot' },
      { s: 'shelter', id: 'C078', n: '공기청정기 스마트 플러그', at: [6.55, 0.35, 3.3], f: '-x', k: 'plug' },
      { s: 'shelter', id: 'X02', n: 'CCTV 돔 카메라', at: [1.2, 2.6, 0.8], f: 'dn', k: 'cctv' },
      { ...GW, at: [0.0, 0.7, -4.8], f: '+z' },
    ],
    people: [
      { k: 'p1', at: [-7.5, -1.2], hide: true, look: 'senior' },
      { k: 'p2', at: [-7.5, -1.2], hide: true, look: 'casual' },
      { k: 'p3', at: [-7.5, -1.2], hide: true, look: 'sport' },
    ],
    sc: [
      {
        n: '재실 냉방 → 폭염 → 공기질 → 장시간 체류',
        init: { set: { ls: 0.1 } },
        steps: [
          {
            t: '사람이 들어오면 조명 · 냉방 ON', dev: ['pir', 'spot'], dur: 10,
            acts: [{ k: 'p1', show: true, at: [-7.5, -1.2], go: [[-4.0, 0.5], [0.0, 2.15], [1.4, 2.15], [3.0, 1.1]], face: 0, pose: 'sit', y: 0.02 }],
            later: [{ at: 6.6, set: { door: 1 } }, { at: 8.5, set: { ls: 1, ac: 1 } }, { at: 10.5, set: { door: 0 } }],
            ui: { app: '쉼터 관제', title: '재실 감지 → 냉방 ON', lines: ['14:05 · 바깥 34℃ → 쉼터 26℃'], tone: 'info' },
          },
          {
            t: '폭염 경보 — 미리 냉방', dev: ['spot'], dur: 10,
            acts: [
              { k: 'p2', show: true, at: [-7.5, -1.2], go: [[-4.0, 0.7], [0.0, 2.15], [1.4, 2.15], [4.6, 3.1], [4.6, 3.55]], face: 180, pose: 'sit', y: 0.02 },
            ],
            later: [
              { at: 1.2, acts: [{ k: 'p3', show: true, at: [-7.5, -1.2], go: [[-4.0, 0.3], [0.0, 2.1], [1.4, 2.1], [2.6, 3.1], [2.6, 3.55]], face: 180, pose: 'sit', y: 0.02 }] },
              { at: 6.6, set: { door: 1 } },
              { at: 11, set: { door: 0 } },
            ],
            ui: { app: '쉼터 관제', title: '폭염 경보 연동', lines: ['기상청 폭염경보 → 10:00부터 사전 냉방'], tone: 'warn' },
          },
          {
            t: '공기질 나쁨 → 공기청정기 ON', set: { pur: 1 }, dev: ['aq', 'plug'],
            ui: { app: '쉼터 관제', title: 'PM2.5 52㎍ · CO₂ 1,100ppm', lines: ['공기청정기 · 환기팬 자동 ON'], tone: 'warn' },
          },
          {
            t: '장시간 체류 알림 · CCTV 확인', dev: ['cctv', 'pir'],
            acts: [{ k: 'p1', at: [3.3, 1.0], pose: 'lie', y: 0.4, face: 90 }],
            ui: { app: '관리자 앱', title: '⚠ 장시간 체류 2시간', lines: ['움직임 적음 · CCTV 확인 요청', '필요하면 119 · 보건소 연계'], tone: 'warn' },
          },
          {
            t: '모두 떠나고 10분 무재실 → OFF', dev: ['pir', 'dim'], dur: 10,
            acts: [
              { k: 'p1', go: [[1.4, 2.15], [0.0, 2.15], [-4.0, 0.5], [-7.5, -1.2]], hide: true },
              { k: 'p2', go: [[4.6, 3.1], [1.4, 2.3], [0.0, 2.3], [-4.0, 0.7], [-7.5, -1.2]], hide: true },
              { k: 'p3', go: [[2.6, 3.1], [1.4, 2.0], [0.0, 2.0], [-4.0, 0.3], [-7.5, -1.2]], hide: true },
            ],
            later: [{ at: 0.8, set: { door: 1 } }, { at: 5.5, set: { door: 0 } }, { at: 9, set: { ls: 0.2, ac: 0, pur: 0 } }],
            ui: { app: '쉼터 관제', title: '무재실 10분 → 디밍 · 냉방 OFF', lines: ['야간엔 20% 보안등 유지'], tone: 'ok' },
          },
        ],
      },
    ],
  },
];
