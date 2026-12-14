/* =============================================================================
 * Copyright (c) 2026 Spring 블로그 (https://unicyberdog.blogspot.com/). All Rights Reserved.
 * - 허용: 개인·현장 실무자의 무료 사용, 계산서 PDF 출력 및 결과 공유, 원 블로그 링크 공유
 * - 금지: 본 HTML/CSS/JS 소스 코드의 무단 복제, 상업적 재배포, 타 블로그·웹사이트 무단 iframe 삽입
 * - 비고: 본 도구에 인용된 KEC 규정 및 표준 수치는 관련 규정 원문을 따릅니다.
 * ========================================================================== */
/* =============================================================================
 * kec-data.js — 기중 40℃ 단일 기준 데이터 모듈 (v2.2)
 * -----------------------------------------------------------------------------
 * 기준: 구리 도체 · 기중 40℃ · 지중 30℃ (KEC핸드북) — 이 파일 밖에서 허용전류를 만지지 않는다.
 *
 * 수록 범위: 1.5 ~ 300㎟ 전 구간 · 2도체/3도체 · 공사방법 A1·A2·B1·B2·C·D1·D2·E·F
 *
 * 출처
 *   - KEC핸드북 표 230-1-2-1(PVC 2도체) · 230-1-2-2(XLPE 2도체) · 230-1-2-4(XLPE 3도체)
 *     · 230-1-2-11(트레이 E·F) · 230-1-3-1(주위온도) · 230-1-3-b(집합감소) · H252-5-1(고조파)
 *   - 70~300㎟ 3도체·E·F 및 PVC 3도체는 KS C IEC 60364-5-52 부속서 B 원표에 KEC 표준
 *     온도보정계수를 적용한 40℃ 환산치(*) — 인쇄본과 끝자리 ±1A 차이가 날 수 있다.
 *   - KEC 시공 가이드북(2022): 6.3 표 6-6(22kW 사례) · 7장 표 7-3~7-7(전선관) · 8.10 표 8-7(TT)
 *   - 전선 완성 외경: 제조사 카탈로그 대표값(F-CV 3심/1심, HFIX 연선) — 제조사별 ±1~2㎜ 차이
 *
 * 절대 규칙
 *   1) 40℃ 이하 주위온도 보정계수는 1.00 고정(원표의 1.28·1.18·1.05 등 사용 금지).
 *   2) 기중 30℃ 기준표를 섞지 않는다(이중 감액 금지).
 *   3) 표에 없는 칸은 null. 추정치로 채우지 않는다.
 *   4) 인용은 CITE 화이트리스트만 출력한다(KEC 8.10 같은 오기 금지).
 * ========================================================================== */
(function (root) {
  'use strict';

  /** 표준 공칭 단면적 (㎟) */
  var SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];

  /** 공사방법 이름 */
  var METHOD_LABEL = {
    A1: '단열벽 속 배관 · 단심',
    A2: '단열벽 속 배관 · 다심',
    B1: '벽 매입·노출 배관 · 단심',
    B2: '벽 매입·노출 배관 · 다심',
    C: '벽·천장 노출 고정',
    D1: '지중 관·덕트',
    D2: '지중 직접 매설',
    E: '사다리 트레이 · 다심',
    F: '사다리 트레이 · 단심(25㎟~)'
  };

/** AMP: 허용전류 [A] — 행 순서는 SIZES(1.5→300㎟) */
var AMP = {
  2: {
    XLPE: {
      A1: [17, 24, 32, 41, 56, 74, 97, 119, 144, 182, 219, 253, 289, 329, 386, 442],
      A2: [16.8, 23, 30, 38, 52, 69, 90, 110, 132, 167, 200, 230, 264, 299, 351, 402],
      B1: [21, 28, 38, 49, 68, 91, 121, 149, 180, 230, 279, 322, 358, 409, 481, 549],
      B2: [20, 27, 36, 46, 63, 83, 108, 133, 159, 201, 241, 278, 304, 349, 418, 484],
      C: [22, 30, 41, 53, 73, 97, 126, 156, 190, 245, 299, 348, 401, 461, 545, 631],
      D1: [23, 31, 40, 49, 66, 85, 108, 129, 153, 189, 222, 252, 285, 319, 367, 415],
      D2: [25, 33, 43, 54, 72, 93, 120, 144, 170, 209, 251, 285, 319, 360, 417, 467],
      E: [24, 33, 45, 57, 78, 105, 135, 168, 205, 263, 320, 373, 430, 493, 583, 674],
      F: [null, null, null, null, null, null, 146, 182, 220, 282, 343, 398, 459, 523, 618, 713]
    },
    PVC: {
      A1: [12.5, 17, 23, 30, 40, 53, 70, 86, 104, 131, 158, 183, 209, 238, 279, 319],
      A2: [12, 16, 22, 28, 37, 50, 65, 80, 96, 121, 145, 167, 191, 216, 253, 291],
      B1: [15, 21, 28, 36, 50, 66, 88, 109, 131, 167, 202, 234, 261, 297, 348, 398],
      B2: [14, 20, 26, 33, 45, 60, 78, 97, 116, 146, 175, 202, 224, 256, 299, 343],
      C: [17, 23, 31, 40, 55, 74, 97, 120, 146, 185, 224, 260, 299, 341, 401, 461],
      D1: [19.6, 26, 33, 41, 53, 69, 88, 106, 125, 154, 182, 206, 232, 260, 299, 337],
      D2: [19.5, 25, 34, 43, 57, 74, 98, 117, 139, 171, 205, 232, 261, 295, 340, 380],
      E: [19, 26, 35, 44, 61, 82, 104, 129, 157, 202, 245, 285, 330, 378, 447, 516],
      F: [null, null, null, null, null, null, 114, 141, 171, 218, 264, 306, 353, 403, 475, 547]
    }
  },
  3: {
    XLPE: {
      A1: [15.5, 21, 28, 36, 49, 66, 87, 107, 128, 163, 197, 227, 259, 295, 346, 396],
      A2: [15, 20, 27, 35, 46, 62, 81, 99, 118, 149, 179, 207, 236, 268, 315, 360],
      B1: [18.2, 25, 34, 44, 60, 80, 106, 131, 159, 202, 245, 284, 311, 349, 410, 468],
      B2: [17.5, 24, 32, 40, 55, 73, 96, 116, 140, 177, 212, 244, 273, 309, 362, 414],
      C: [20, 27, 36, 47, 65, 87, 108, 134, 163, 208, 253, 293, 338, 386, 455, 524],
      D1: [19.5, 26, 33, 41, 54, 70, 89, 107, 126, 155, 183, 207, 233, 261, 301, 339],
      D2: [21, 28, 36, 46, 60, 78, 99, 120, 142, 175, 210, 239, 267, 301, 349, 390],
      E: [21, 29, 38, 49, 68, 91, 116, 144, 175, 224, 271, 315, 363, 415, 490, 565],
      F: [null, null, null, null, null, null, 123, 154, 188, 244, 298, 349, 404, 464, 552, 640]
    },
    PVC: {
      A1: [11.7, 16, 21, 27, 37, 49, 64, 77, 94, 118, 143, 164, 188, 213, 249, 285],
      A2: [11.3, 15, 20, 25, 34, 45, 59, 72, 86, 109, 131, 150, 171, 194, 227, 259],
      B1: [13.5, 18, 24, 31, 44, 59, 77, 96, 117, 149, 180, 208, 228, 258, 301, 343],
      B2: [13, 17, 23, 30, 40, 54, 70, 86, 103, 130, 156, 179, 196, 222, 258, 295],
      C: [15, 21, 28, 36, 50, 66, 84, 104, 125, 160, 194, 225, 260, 297, 351, 404],
      D1: [16, 21, 27, 34, 45, 57, 73, 87, 103, 127, 150, 171, 193, 216, 249, 281],
      D2: [17, 21, 29, 36, 48, 62, 82, 98, 116, 144, 172, 196, 219, 247, 285, 320],
      E: [16, 22, 30, 37, 52, 70, 88, 110, 133, 172, 207, 242, 278, 317, 374, 432],
      F: [null, null, null, null, null, null, 96, 119, 145, 188, 230, 268, 310, 356, 422, 488]
    }
  }
};

  /* ------------------------------------------------------ 주위온도 보정계수
   * 표 230-1-3-1. 40℃ 이하 1.00 고정은 tempFactor가 강제한다. */
  var TEMP = {
    XLPE: { 45: 0.95, 50: 0.90, 55: 0.83, 60: 0.78, 65: 0.71 },
    PVC: { 45: 0.90, 50: 0.81, 55: 0.70, 60: 0.57, 65: null }
  };
  var AMBIENTS = [35, 40, 45, 50, 55];

  /* --------------------------------------- 집합 감소계수 (표 230-1-3-b) */
  var GROUP = {
    bundled: { 1: 1.00, 2: 0.80, 3: 0.70, 4: 0.65, 5: 0.60, 6: 0.57, 7: 0.54, 8: 0.52, 9: 0.50, 12: 0.45, 16: 0.41, 20: 0.38 },
    solidTray: { 1: 1.00, 2: 0.85, 3: 0.79, 4: 0.75, 5: 0.73, 6: 0.72, 7: 0.72, 8: 0.71, 9: 0.70 },
    woodCeiling: { 1: 0.95, 2: 0.81, 3: 0.72, 4: 0.68, 5: 0.66, 6: 0.64, 7: 0.63, 8: 0.62, 9: 0.61 },
    ventTray: { 1: 1.00, 2: 0.88, 3: 0.82, 4: 0.77, 5: 0.75, 6: 0.73, 7: 0.73, 8: 0.72, 9: 0.72 },
    ladder: { 1: 1.00, 2: 0.87, 3: 0.82, 4: 0.80, 5: 0.80, 6: 0.79, 7: 0.79, 8: 0.78, 9: 0.78 }
  };
  var CIRCUITS = [1, 2, 3, 4, 6, 9, 12];

  /* --------------------------------- 전압강하 (계수·분모 쌍 고정) */
  var VDROP = {
    '1P2W': { coef: 35.6, base: 220, label: '단상 2선식', unit: '상–중성선 220V', wires: 3 },
    '3P3W': { coef: 30.8, base: 380, label: '3상 3선식', unit: '선간 380V', wires: 4 },
    '3P4W': { coef: 17.8, base: 220, label: '3상 4선식', unit: '상–중성선 220V', wires: 5 }
  };
  var VDROP_LIMIT = { low: { light: 3, power: 5 }, high: { light: 6, power: 8 } };
  var VDROP_EXTRA_PER_M = 0.005, VDROP_EXTRA_CAP = 0.5;

  /* ---------------------------------------------- 차단기 정격 (IEC 기본 · KS 옵션) */
  var BREAKERS = {
    mccb_iec: { label: '산업용 MCCB (IEC)', i2Factor: 1.3, maxCurrent: 800, maxVoltage: 690,
      ratings: [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800] },
    mccb_ks: { label: '산업용 MCCB (국내 KS 관용)', i2Factor: 1.3, maxCurrent: 800, maxVoltage: 690,
      ratings: [15, 20, 30, 40, 50, 60, 75, 100, 125, 150, 175, 200, 225, 250, 300, 400, 500, 600, 800] },
    mcb: { label: '주택용 MCB', i2Factor: 1.45, maxCurrent: 125, maxVoltage: 380,
      curves: { B: '3~5 In · 난방·온수기', C: '5~10 In · 조명·콘센트', D: '10~20 In · 돌입전류 큰 부하' },
      ratings: [6, 10, 15, 16, 20, 25, 30, 32, 40, 50, 63, 80, 100, 125] }
  };

  /* ------------------------------------------ 보호도체(PE) 최소 단면적 */
  function peFor(phaseSize) {
    var calcMin = phaseSize <= 16 ? phaseSize : (phaseSize <= 35 ? 16 : phaseSize / 2);
    var standard = null;
    for (var i = 0; i < SIZES.length; i++) { if (SIZES[i] >= calcMin - 1e-9) { standard = SIZES[i]; break; } }
    if (standard == null) standard = Math.ceil(calcMin);
    return { calcMin: calcMin, standard: standard, mainMin: 6 }; // 주 접지도체 최소 6㎟(LPS 접속 시 16㎟)
  }

  /* ------------------------------------------ 대구경(70㎟~) 현장 규칙 */
  var LARGE_RULES = [
    { from: 70, text: '70㎟ 이상은 도체 리액턴스 비중이 커집니다. 간략식 외 일반식(임피던스) 전압강하 검토를 권장합니다.' },
    { from: 95.1, text: '95㎟ 초과 전선은 KC·KS 인증마크가 없으면 KS 표준에 따른 제조사 자체시험성적서 원본을 검사 때 확인해야 합니다.' },
    { from: 240, text: '240㎟ 이상은 굽힘·포설이 어렵습니다. 같은 굵기·같은 길이 병렬 포설(4가닥 이상은 버스덕트)을 함께 검토하세요.' }
  ];

  /* ---------------------------------------------- TT 계통 접지저항 한계 */
  var TT_EARTH = { 30: 1667, 50: 1000, 100: 500, 300: 167, 500: 100 };

  /* ------------------------------------------------------------------ 전선
   * coreType: single(절연전선) · single_cable(단심케이블) · multi(다심케이블)
   * allowUnderground / allowTray: 지중·트레이 직접 포설 가능 여부 */
  var CABLES = {
    hfix: {
      name: 'HFIX', label: 'HFIX 단심', insulation: 'XLPE', coreType: 'single',
      fullName: '450/750V 저독성 난연폴리올레핀절연전선 (KS C 3341) · 절연체 XLPO 90℃',
      allowUnderground: false, allowTray: false
    },
    vinyl: {
      name: '450/750V 비닐절연전선', label: '비닐 단심', insulation: 'PVC', coreType: 'single',
      fullName: '450/750V 비닐절연전선 (KS C IEC 60227-3) · PVC 70℃',
      allowUnderground: false, allowTray: false
    },
    fcv: {
      name: 'F-CV', label: 'F-CV 다심', insulation: 'XLPE', coreType: 'multi',
      fullName: '0.6/1kV 가교폴리에틸렌 절연 비닐 외장 케이블(다심) · XLPE 90℃',
      allowUnderground: true, allowTray: true
    },
    fcv1: {
      name: 'F-CV 단심', label: 'F-CV 단심', insulation: 'XLPE', coreType: 'single_cable',
      fullName: '0.6/1kV 가교폴리에틸렌 절연 비닐 외장 케이블(단심) · XLPE 90℃',
      allowUnderground: true, allowTray: true
    },
    vv: {
      name: 'VV', label: 'VV 다심(PVC)', insulation: 'PVC', coreType: 'multi',
      fullName: '0.6/1kV 비닐절연 비닐외장 케이블(다심) · PVC 70℃',
      allowUnderground: true, allowTray: true
    }
  };

  /* ------------------------------------------------- 공사방법 6가지 (D1·D2 분리) */
  var PLACES = {
    insulated_wall: { label: '단열벽 속 배관', desc: '단열재 벽 속 파이프 · 열이 갇혀 체력이 가장 낮음',
      map: { single: 'A1', single_cable: 'A1', multi: 'A2' } },
    wall_conduit: { label: '콘크리트 벽 매입·노출 배관', desc: '가장 흔한 공사 · 쇠관·PVC관',
      map: { single: 'B1', single_cable: 'B1', multi: 'B2' } },
    surface_clip: { label: '벽·천장 노출 고정', desc: '새들로 케이블을 벽에 바로 고정',
      map: { single: 'C', single_cable: 'C', multi: 'C' } },
    ladder_tray: { label: '사다리 트레이', desc: '바람이 통해 유리 · 절연전선은 관에 넣어야 함',
      map: { single: null, single_cable: 'F', multi: 'E' } },
    ground_duct: { label: '땅 파고 관·덕트에 묻기', desc: '지중 전선관·덕트 · 케이블 전용',
      map: { single: null, single_cable: 'D1', multi: 'D1' } },
    ground_direct: { label: '땅속에 직접 매설', desc: '지중 직접 매설용 케이블 · 케이블 전용',
      map: { single: null, single_cable: 'D2', multi: 'D2' } }
  };

  /* ---------------------------------------------------------------- 전선관
   * 표 7-4(CD) · 7-5(PVC) · 7-7(금속 후강): 전선 굵기·본수별 최소 관 굵기
   * 표 7-3 · 7-6: 관 내부 단면적의 1/3 (㎟) */
  var CONDUIT = {
    cd: {
      label: '합성수지 가요관(CD·PF)', short: 'CD관', table: '표 7-4', plastic: true,
      third: [[14, 51], [16, 67], [18, 85], [22, 127], [28, 205], [36, 339], [42, 461]],
      rows: {
        1.5: [14, 14, 14, 14, 16, 16, 22, 22, 22, 22],
        2.5: [14, 14, 14, 16, 22, 22, 22, 22, 28, 28],
        4: [14, 14, 16, 22, 22, 22, 28, 28, 28, 28],
        6: [14, 16, 16, 22, 22, 22, 28, 28, 28, 36],
        10: [14, 22, 22, 28, 28, 36, 36, 36, 36, 42],
        16: [14, 22, 28, 28, 36, 36, 42, 42, null, null],
        25: [16, 28, 36, 36, 42, null, null, null, null, null],
        35: [22, 36, 36, null, null, null, null, null, null, null],
        50: [28, 42, null, null, null, null, null, null, null, null],
        70: [28, 42, null, null, null, null, null, null, null, null],
        95: [36, null, null, null, null, null, null, null, null, null]
      }
    },
    pvc: {
      label: '경질 비닐관(PVC)', short: 'PVC관', table: '표 7-5', plastic: true,
      third: [[14, 51], [16, 67], [18, 85], [22, 127], [28, 205], [36, 339], [42, 461], [54, 680], [70, 1173], [82, 1550], [100, 2667]],
      rows: {
        1.5: [14, 14, 14, 16, 16, 22, 22, 22, 28, 28],
        2.5: [14, 14, 16, 16, 22, 22, 22, 28, 28, 28],
        4: [14, 16, 16, 16, 22, 22, 28, 28, 28, 28],
        6: [14, 16, 22, 22, 22, 28, 28, 28, 36, 36],
        10: [14, 16, 22, 28, 28, 36, 36, 36, 42, 42],
        16: [14, 22, 28, 28, 36, 36, 42, 42, 54, 54],
        25: [16, 28, 36, 36, 42, 54, 54, 54, 70, 70],
        35: [22, 28, 36, 42, 54, 54, 54, 70, 70, 70],
        50: [28, 36, 42, 54, 54, 70, 70, 70, 82, 82],
        70: [28, 42, 54, 70, 70, 70, 82, 82, null, null],
        95: [36, 54, 70, 70, 82, 82, null, null, null, null],
        120: [36, 54, 70, 70, 82, null, null, null, null, null],
        150: [42, 70, 70, 82, null, null, null, null, null, null],
        185: [42, 70, 82, null, null, null, null, null, null, null]
      }
    },
    metal: {
      label: '금속관(후강)', short: '금속관', table: '표 7-7', plastic: false,
      third: [[16, 70], [22, 125], [28, 209], [36, 356], [42, 479], [54, 762], [70, 1266], [82, 1770], [92, 2295], [104, 2959]],
      rows: {
        1.5: [16, 16, 16, 16, 22, 22, 22, 22, 28, 28],
        2.5: [16, 16, 16, 16, 22, 22, 22, 28, 28, 28],
        4: [16, 16, 16, 22, 22, 22, 28, 28, 28, 36],
        6: [16, 16, 22, 22, 22, 28, 28, 28, 36, 36],
        10: [16, 22, 22, 28, 28, 36, 36, 36, 42, 42],
        16: [16, 22, 28, 28, 36, 36, 36, 42, 42, 54],
        25: [22, 28, 36, 36, 42, 42, 54, 54, 54, 54],
        35: [22, 28, 36, 42, 54, 54, 54, 70, 70, 70],
        50: [28, 36, 42, 54, 54, 70, 70, 70, 70, 82],
        70: [28, 42, 54, 54, 70, 70, 70, 82, 82, 82],
        95: [36, 54, 54, 70, 70, 82, 82, 92, 92, 104],
        120: [36, 54, 70, 70, 82, 82, 92, 104, null, null],
        150: [36, 70, 70, 82, 92, 92, 104, 104, null, null],
        185: [42, 70, 82, 92, 92, 104, null, null, null, null]
      }
    }
  };

  /* -------------------------------------------------- 전선 완성 외경 (㎜)
   * 제조사 카탈로그 대표값(연선 기준 · 보수적으로 상한 적용). 제조사별 ±1~2㎜ 차이. */
  var OD = {
    hfix: { 1.5: 3.4, 2.5: 4.1, 4: 4.7, 6: 5.4, 10: 7.0, 16: 8.0, 25: 10.1, 35: 11.3, 50: 13.2, 70: 15.1, 95: 17.6, 120: 19.4, 150: 21.6, 185: 24.1, 240: 27.5, 300: 30.6 },
    fcv3: { 1.5: 11.5, 2.5: 12.5, 4: 13.5, 6: 14.5, 10: 18.0, 16: 19.5, 25: 23.0, 35: 25.0, 50: 29.0, 70: 33.0, 95: 37.0, 120: 41.0, 150: 46.0, 185: 50.0, 240: 57.0, 300: 62.0 },
    fcv1: { 1.5: 6.3, 2.5: 6.7, 4: 7.2, 6: 7.8, 10: 9.4, 16: 10.0, 25: 12.0, 35: 13.0, 50: 14.5, 70: 16.0, 95: 18.5, 120: 20.0, 150: 22.0, 185: 24.0, 240: 27.0, 300: 30.0 }
  };

  /* -------------------------------------------------------- 고조파 (표 H252-5-1) */
  var HARMONIC = [
    { max: 15, line: 1.0, neutral: 1.0, note: '중성선 주의 없음' },
    { max: 33, line: 0.86, neutral: 1.0, note: '중성선은 선도체 이상으로' },
    { max: 45, line: 0.86, neutral: 0.86, note: '중성선 전류 기준 0.86' },
    { max: 100, line: 1.0, neutral: 1.0, note: '중성선 전류 기준 1.0' }
  ];

  /* ------------------------------------------------------------------ 인용
   * 화면·인쇄·복사가 모두 이 상수만 참조한다. */
  var CITE = {
    overload: 'KEC 212.4 (식 212.4-1·212.4-2)',
    minSize: 'KEC 231.3.1',
    neutral: 'KEC 231.3.2 · KEC핸드북 표 H252-5-1',
    method: 'KEC 232.3 · 표 232.2-3 · KEC핸드북 표 A230-1-1',
    vdrop: 'KEC 232.16 · 표 232.3-1',
    amp2c: 'KEC핸드북 표 230-1-2-1(PVC) · 230-1-2-2(XLPE)',
    amp3c: 'KEC핸드북 표 230-1-2-4(XLPE) · IEC 60364-5-52 B.52.4 40℃ 환산(PVC)',
    tray: 'KEC핸드북 표 230-1-2-11(XLPE E·F) · IEC 60364-5-52 B.52.10/B.52.12 40℃ 환산',
    tempGroup: 'KEC핸드북 표 230-1-3-1 · 표 230-1-3-b',
    pe: 'KEC 142.3.1 · 142.3.2 (표 142.3-1)',
    bonding: 'KEC 143',
    tt: 'KEC 211.2.4 · KEC 시공 가이드북(2022) 8.10 표 8-7',
    guidebookCase: 'KEC 시공 가이드북(2022) 6.3 표 6-6 — B2 10·16·25㎟는 소수점 절사로 54·72·95A',
    largeCert: 'KEC 시공 가이드북(2022) 2.4 (95㎟ 초과 자체시험성적서)',
    parallel: 'KEC 시공 가이드북(2022) 4.3.2 (구리 50㎟ 초과 병렬·4가닥 이상 버스덕트)',
    conduit: 'KEC 232.11·232.12 · 가이드북 표 7-3·7-4·7-5·7-6·7-7',
    color: 'KEC 121.2 · KS C IEC 60445'
  };

  var DISCLAIMER = '본 계산서는 KEC 실무 참고용 약식 산출서이며, 최종 설계·시공 및 검사는 KEC 원문·설계도서·제조사 특성곡선을 우선합니다.';

  var BLOG = {
    1: 'https://unicyberdog.blogspot.com/2026/12/kec-1.html',
    2: 'https://unicyberdog.blogspot.com/2026/12/kec-2-kec.html',
    3: 'https://unicyberdog.blogspot.com/2026/12/kec-3.html',
    4: 'https://unicyberdog.blogspot.com/2026/12/kec-4.html',
    5: 'https://unicyberdog.blogspot.com/2026/12/kec-5.html',
    6: 'https://unicyberdog.blogspot.com/2026/12/kec-6.html',
    7: 'https://unicyberdog.blogspot.com/2026/12/kec-7.html',
    8: 'https://unicyberdog.blogspot.com/2026/12/kec-8.html',
    9: 'https://unicyberdog.blogspot.com/2026/12/kec-9.html',
    10: 'https://unicyberdog.blogspot.com/2026/12/kec-10.html',
    11: 'https://unicyberdog.blogspot.com/2026/12/kec-11.html',
    12: 'https://unicyberdog.blogspot.com/2026/12/kec-12.html',
    13: 'https://unicyberdog.blogspot.com/2026/12/kec-13.html',
    14: 'https://unicyberdog.blogspot.com/2026/12/kec-14.html',
    15: 'https://unicyberdog.blogspot.com/2026/12/kec-15.html',
    16: 'https://unicyberdog.blogspot.com/2026/12/kec-16.html',
    17: 'https://unicyberdog.blogspot.com/2026/12/kec-17.html'
  };

  /* KEC 전선 식별색 (KS C IEC 60445) */
  var COLORS = {
    L1: { name: 'L1', hex: '#8a5a2b', label: '갈색' },
    L2: { name: 'L2', hex: '#1b1b1b', label: '흑색' },
    L3: { name: 'L3', hex: '#8d949c', label: '회색' },
    N: { name: 'N', hex: '#2f6fd0', label: '청색' },
    PE: { name: 'PE', hex: '#3fae5a', label: '녹/황' }
  };

  var DATA = {
    SIZES: SIZES, METHOD_LABEL: METHOD_LABEL, AMP: AMP,
    TEMP: TEMP, AMBIENTS: AMBIENTS, GROUP: GROUP, CIRCUITS: CIRCUITS,
    VDROP: VDROP, VDROP_LIMIT: VDROP_LIMIT,
    VDROP_EXTRA_PER_M: VDROP_EXTRA_PER_M, VDROP_EXTRA_CAP: VDROP_EXTRA_CAP,
    BREAKERS: BREAKERS, peFor: peFor, LARGE_RULES: LARGE_RULES, TT_EARTH: TT_EARTH,
    CABLES: CABLES, PLACES: PLACES, CONDUIT: CONDUIT, OD: OD, HARMONIC: HARMONIC,
    CITE: CITE, DISCLAIMER: DISCLAIMER, BLOG: BLOG, COLORS: COLORS,

    /* 허용전류 조회 (기중 40℃ 원표값). 표에 없으면 null. */
    ampacityOf: function (conductors, insulation, size, method) {
      var row = AMP[conductors] && AMP[conductors][insulation] && AMP[conductors][insulation][method];
      if (!row) return null;
      var i = SIZES.indexOf(Number(size));
      if (i < 0) return null;
      var v = row[i];
      return (v == null) ? null : v;
    },

    /* 40℃ 이하 1.00 고정 */
    tempFactor: function (insulation, t) {
      var key = insulation === 'PVC' ? 'PVC' : 'XLPE';
      if (t <= 40) return 1.0;
      var v = TEMP[key][t];
      return (v == null) ? null : v;
    },

    groupFactor: function (layout, circuits) {
      var row = GROUP[layout] || GROUP.bundled;
      if (row[circuits] != null) return row[circuits];
      var keys = Object.keys(row).map(Number).sort(function (a, b) { return a - b; });
      var best = keys[0];
      keys.forEach(function (k) { if (k <= circuits) best = k; });
      return row[best];
    },

    /* IEC 60364-5-52 원표를 40℃로 환산한 칸인지(*) — 인쇄본과 ±1A 차이 가능 */
    isConverted: function (insulation, conductors, size, method) {
      if (insulation === 'PVC' && conductors === 3) return true;          // PVC 3도체 전 구간
      if (method === 'E' || method === 'F') {
        return insulation === 'PVC' || conductors === 2 || Number(size) >= 70;
      }
      return insulation === 'XLPE' && conductors === 3 && Number(size) >= 70;
    },

    maxVdrop: function (supply, loadType, length) {
      var base = VDROP_LIMIT[supply === 'high' ? 'high' : 'low'][loadType === 'light' ? 'light' : 'power'];
      var bonus = length > 100 ? Math.min(VDROP_EXTRA_CAP, (length - 100) * VDROP_EXTRA_PER_M) : 0;
      return { base: base, bonus: Math.round(bonus * 1000) / 1000, total: Math.round((base + bonus) * 1000) / 1000 };
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  root.KECDATA = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
