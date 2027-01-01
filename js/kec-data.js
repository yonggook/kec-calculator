// ===== [04] KEC_DATA: 규정 표 · 상수 · 인용 · 조회함수 (SSOT · 향후 js/kec-data.js) =====
const KEC_DATA = {
  meta: {
    version: "2.75",
    basis: "ambient_40C_ground_30C",
    basisLabel: "구리 도체 전용 · 기중 40℃ · 지중 30℃ (KEC핸드북·KESC 기준)",
    disclaimer: "본 계산서는 KEC 실무 참고용 약식 산출서이며, 최종 설계·시공 및 검사는 KEC 원문·설계도서·제조사 특성곡선을 우선합니다.",
    copyright: "© 2026 Spring 블로그 (unicyberdog.blogspot.com). All Rights Reserved.",
    usage: "현장 실무·개인 학습용 무료 사용 가능 | 소스 코드 무단 복제·수정 및 타 사이트 재배포 금지 (KEC 규정 및 표 수치는 원 출처 기준)"
  },
  citations: {
    overload: "KEC 212.4 (식 212.4-1·212.4-2)",
    shortCircuit: "KEC 212.5 (단락 보호 · 표 212.5-1 k=143/115)",
    trImpedance: "KS C IEC 60076-5 (변압기 용량별 표준 최소 %Z)",
    minSize: "KEC 231.3.1",
    neutralHarmonic: "KEC 231.3.2 · KEC핸드북 표 H232.5-1",
    wiringMethod: "KEC 232.2 · 표 232.2-2 · 표 232.2-3 · KEC핸드북 표 230-1-1",
    voltageDrop: "KEC 232.3.9 · 표 232.3-1",
    ampacity2cPVC:  "KEC핸드북 표 230-1-2-1(PVC 2도체) · KEC핸드북(2024) 부록 230-2 (표 A230-2-1)",
    ampacity2cXLPE: "KEC핸드북 표 230-1-2-2(XLPE 2도체) · KEC핸드북(2024) 부록 230-2 (표 A230-2-2)",
    ampacity3cPVC:  "KEC핸드북 표 230-1-2-3(PVC 3도체) · KEC핸드북(2024) 부록 230-2 (표 A230-2-3)",
    ampacity3cXLPE: "KEC핸드북 표 230-1-2-4(XLPE 3도체) · KEC핸드북(2024) 부록 230-2 (표 A230-2-4)",
    ampacityTray:   "KEC핸드북 표 230-1-2-10(PVC E·F) · 표 230-1-2-11(XLPE E·F) · 부록 230-2 (표 A230-2-10·11)",
    handbook2024: "KEC핸드북(2024) 부록 230-2 (기중 40℃·지중 30℃ 국내 기준 적용)",
    tempGroup: "KEC핸드북 표 230-1-3-1(주위온도) · 표 230-1-3-b(집합감소)",
    groundTemp: "KESC Ⅰ 표 240-3 · KS C IEC 60364-5-52 표 B.52.15 (지중 토양온도 30℃ 환산)",
    soilRes: "KESC Ⅰ 표 240-5 · KS C IEC 60364-5-52 표 B.52.16 (토양 열저항률)",
    groundGroupD2: "KS C IEC 60364-5-52 표 B.52.18 (지중 직접 매설 집합감소)",
    groundGroupD1A: "KS C IEC 60364-5-52 표 B.52.19 A (지중 관로·다심 집합감소)",
    groundGroupD1B: "KS C IEC 60364-5-52 표 B.52.19 B (지중 비자성 관로·단심 집합감소)",
    peSize: "KEC 142.3.2 (표 142.3-1 · 보호도체)",
    bonding: "KEC 143",
    ttRcd: "KEC 211.2.6 3 · KEC 시공 가이드북(2022) 8.10 표 8-7",
    guidebookCase: "KEC 시공 가이드북(2022) 6.3 표 6-6 (소수점 절사 적용 시 B2 10·16·25㎟는 54·72·95A)",
    largeCert: "KEC 시공 가이드북(2022) 2.4 (95㎟ 초과 전선 제조사 자체시험성적서 원본 확인)",
    wireColor: "KEC 121.2 · KS C IEC 60445"
  },
  cableGroups: [
    { label: "① 옥내 배선용 절연전선 (배관 전용 · 단심)", keys: ["HFIX","PVC_WIRE","KIV"] },
    { label: "② 전력용 케이블 — 난연 · 일반 (0.6/1kV)", keys: ["FCV_MULTI","FCV_SINGLE","CV_MULTI","CV_SINGLE","FVV_MULTI","VV_MULTI","VVF_MULTI"] },
    { label: "③ 소방용 내화 · 내열 케이블 (0.6/1kV)", keys: ["TFR8_MULTI","NFR8_MULTI","TFR3_MULTI","NFR3_MULTI"] },
    { label: "④ 저독성(무할로겐 · LSZH) 전력 · 제어 케이블", keys: ["HFCO_MULTI","HFCO_SINGLE","HFCCO_MULTI"] },
    { label: "⑤ 제어 · 계장 · 이동용 케이블", keys: ["FCVV_MULTI","CVV_MULTI","VCT_MULTI","PNCT_MULTI"] }
  ],
  cables: {
    HFIX: {
      name: "HFIX (저독성 난연전선 · 450/750V)",
      shortName: "HFIX",
      optLabel: "HFIX — 저독성 난연전선 (450/750V, KS C 3341)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (XLPO 포함 · 도체 허용온도 90℃)",
      usage: "일반 건물과 다중이용시설의 전선관 배선(전등·콘센트·감지기)에 씁니다. 화재 시 유독가스가 적고 반드시 전선관 안에 넣어 시공합니다.",
      coreType: "single", flameRetardant: true, allowUnderground: false, allowDirectTray: false, odExtra: 0
    },
    PVC_WIRE: {
      name: "450/750V 비닐절연전선 (구 IV·HIV)",
      shortName: "비닐절연전선",
      optLabel: "450/750V 비닐절연전선 (구 IV · HIV, KS C IEC 60227-3)",
      insulation: "PVC",
      insulNote: "PVC 절연 (도체 허용온도 70℃)",
      usage: "일반 옥내 전선관 배선용 단심 전선입니다. 현행 70℃ 기준을 적용하며, 반드시 전선관 안에 넣어 시공합니다.",
      coreType: "single", flameRetardant: false, allowUnderground: false, allowDirectTray: false, odExtra: 0
    },
    KIV: {
      name: "KIV (기기배선용 비닐절연전선 · 연선)",
      shortName: "KIV",
      optLabel: "KIV — 기기배선용 비닐절연전선 (연선, 450/750V)",
      insulation: "PVC",
      insulNote: "PVC 절연 (도체 허용온도 70℃)",
      usage: "분전반·제어반 안쪽 결선이나 기계 내부의 유연한 배선에 씁니다. 전선관이나 덕트 안에 넣어 사용합니다.",
      coreType: "single", flameRetardant: false, allowUnderground: false, allowDirectTray: false, odExtra: 0
    },
    FCV_MULTI: {
      name: "F-CV / TFR-CV 난연 전력 다심케이블",
      shortName: "F-CV/TFR-CV",
      optLabel: "F-CV / TFR-CV / FR-CV — 난연 가교폴리에틸렌 다심케이블 (트레이·배관·지중 겸용)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "공장·빌딩·상가의 주간선과 동력·모터 배선에 널리 쓰는 난연 다심 케이블입니다. 트레이·전선관·지중 모두 쓸 수 있으나 소방 내화배선(FR-8)과는 다릅니다.",
      coreType: "multi", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 0
    },
    FCV_SINGLE: {
      name: "F-CV / TFR-CV 난연 전력 단심케이블",
      shortName: "F-CV 단심",
      optLabel: "F-CV / TFR-CV / FR-CV — 난연 가교폴리에틸렌 단심케이블 (트레이·배관·지중 겸용)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "대용량 간선이나 변압기 2차측, 트레이 단심 포설에 쓰는 난연 케이블입니다. 트레이 단심(방법 F)은 25㎟ 이상부터 적용합니다.",
      coreType: "single_cable", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 0
    },
    CV_MULTI: {
      name: "CV 일반 전력 다심케이블 (비난연)",
      shortName: "CV 다심",
      optLabel: "CV — 일반 가교폴리에틸렌 다심케이블 (비난연)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "전선관이나 땅속(관로·직접 매설)에 쓰는 일반 전력 다심 케이블입니다. 비난연 제품이므로 케이블트레이에는 난연(F-CV) 제품을 써야 합니다.",
      coreType: "multi", flameRetardant: false, allowUnderground: true, allowDirectTray: true, trayFix: "FCV_MULTI", odExtra: 0
    },
    CV_SINGLE: {
      name: "CV 일반 전력 단심케이블 (비난연)",
      shortName: "CV 단심",
      optLabel: "CV — 일반 가교폴리에틸렌 단심케이블 (비난연)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "땅속 관로나 전선관에 넣는 대용량 일반 단심 케이블입니다. 비난연 제품이므로 케이블트레이에는 난연(F-CV 단심) 제품을 써야 합니다.",
      coreType: "single_cable", flameRetardant: false, allowUnderground: true, allowDirectTray: true, trayFix: "FCV_SINGLE", odExtra: 0
    },
    FVV_MULTI: {
      name: "F-VV / TFR-VV 난연 비닐외장 다심케이블",
      shortName: "F-VV",
      optLabel: "F-VV / TFR-VV — 난연 비닐외장 다심케이블 (트레이·배관·지중 겸용)",
      insulation: "PVC",
      insulNote: "PVC 절연 (도체 허용온도 70℃)",
      usage: "소용량 간선·분기나 이중 천장·트레이에 쓰는 난연 비닐 케이블입니다. XLPE(F-CV)보다 허용전류가 낮습니다.",
      coreType: "multi", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 0
    },
    VV_MULTI: {
      name: "VV 일반 비닐외장 다심케이블 (비난연)",
      shortName: "VV 다심",
      optLabel: "VV — 일반 비닐외장 다심케이블 (비난연)",
      insulation: "PVC",
      insulNote: "PVC 절연 (도체 허용온도 70℃)",
      usage: "이중 천장·벽면 직접 고정·전선관에 쓰는 소용량 일반 비닐 케이블입니다. 비난연 제품이므로 케이블트레이에는 직접 깔 수 없습니다.",
      coreType: "multi", flameRetardant: false, allowUnderground: true, allowDirectTray: true, trayFix: "FCV_MULTI", odExtra: 0
    },
    VVF_MULTI: {
      name: "VVF (로맥스) 평형 비닐외장 케이블",
      shortName: "VVF(로맥스)",
      optLabel: "VVF (로맥스) — 평형 비닐외장 케이블 (옥내 고정용)",
      insulation: "PVC",
      insulNote: "PVC 절연 (도체 허용온도 70℃)",
      usage: "주택이나 소규모 상가의 벽·천장 고정 배선에 쓰는 납작한 비닐 케이블입니다. 케이블트레이와 땅속 매설에는 쓸 수 없습니다.",
      coreType: "multi", flameRetardant: false, allowUnderground: false, allowDirectTray: false, trayFix: "FCV_MULTI", odExtra: 0
    },
    TFR8_MULTI: {
      name: "TFR-8 / FR-8 난연 내화케이블 (다심)",
      shortName: "TFR-8 내화",
      optLabel: "TFR-8 / FR-8 — 난연 내화케이블 (다심 · 소방 전원 · 트레이·배관·지중 겸용)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "소화펌프·제연설비·비상콘센트·비상조명 등 소방 비상전원용 난연 내화 케이블입니다. 트레이에 깔 수 있으며, 75℃ PE 사양은 제조사 자료를 확인합니다.",
      coreType: "multi", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 2
    },
    NFR8_MULTI: {
      name: "NFR-8 / HFR-8 저독성 난연 내화케이블 (다심)",
      shortName: "NFR-8 내화",
      optLabel: "NFR-8 / HFR-8 — 저독성(무할로겐) 난연 내화케이블 (다심)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "병원·지하철·터널 등 다중이용시설의 소방 비상전원용 저독성 난연 내화 케이블입니다. 화재 시 유독가스가 적고 트레이에 깔 수 있습니다.",
      coreType: "multi", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 2
    },
    TFR3_MULTI: {
      name: "TFR-3 / FR-3 난연 내열케이블 (다심)",
      shortName: "TFR-3 내열",
      optLabel: "TFR-3 / FR-3 — 난연 내열케이블 (다심 · 소방 신호·제어 · 트레이·배관·지중 겸용)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "화재경보·표시등·비상방송·유도등 제어 등 소방 내열배선용 난연 케이블입니다. 트레이에 깔 수 있으며, 75℃ PE 사양은 제조사 자료를 확인합니다.",
      coreType: "multi", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 1
    },
    NFR3_MULTI: {
      name: "NFR-3 / HFR-3 저독성 난연 내열케이블 (다심)",
      shortName: "NFR-3 내열",
      optLabel: "NFR-3 / HFR-3 — 저독성(무할로겐) 난연 내열케이블 (다심)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "병원·지하철·다중이용시설의 소방 경보·제어·비상방송용 저독성 난연 내열 케이블입니다. 화재 시 유독가스가 적고 트레이에 깔 수 있습니다.",
      coreType: "multi", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 1
    },
    HFCO_MULTI: {
      name: "HFCO 저독성 난연 전력 다심케이블",
      shortName: "HFCO 다심",
      optLabel: "HFCO — 저독성(무할로겐) 난연 폴리올레핀 전력케이블 (다심)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "병원·학교·지하철·백화점 등 저독성(무할로겐) 지정 현장의 일반 전력·간선용 다심 케이블입니다. 트레이·전선관·지중 모두 쓸 수 있습니다.",
      coreType: "multi", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 0
    },
    HFCO_SINGLE: {
      name: "HFCO 저독성 난연 전력 단심케이블",
      shortName: "HFCO 단심",
      optLabel: "HFCO — 저독성(무할로겐) 난연 폴리올레핀 전력케이블 (단심)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "저독성(무할로겐) 지정 현장의 대용량 간선·트레이 단심 포설용 케이블입니다. 트레이 단심(방법 F)은 25㎟ 이상부터 적용합니다.",
      coreType: "single_cable", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 0
    },
    HFCCO_MULTI: {
      name: "HFCCO 저독성 난연 제어케이블 (다심)",
      shortName: "HFCCO 제어",
      optLabel: "HFCCO — 저독성(무할로겐) 난연 제어케이블 (다심)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (도체 허용온도 90℃)",
      usage: "병원·지하철·다중이용시설의 자동제어·계장·신호 회로에 쓰는 저독성 난연 제어 케이블입니다. 트레이에 깔 수 있습니다.",
      coreType: "multi", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 0
    },
    FCVV_MULTI: {
      name: "F-CVV / TFR-CVV 난연 제어용 케이블",
      shortName: "F-CVV 제어",
      optLabel: "F-CVV / TFR-CVV — 난연 제어용 비닐케이블 (차폐 S·SB 포함)",
      insulation: "PVC",
      insulNote: "PVC 절연 (도체 허용온도 70℃)",
      usage: "공장·빌딩의 제어반·자동제어·신호 회로에 쓰는 난연 제어 케이블입니다. 트레이와 전선관 모두 쓸 수 있고, 노이즈 차폐형(S/SB)을 포함합니다.",
      coreType: "multi", flameRetardant: true, allowUnderground: true, allowDirectTray: true, odExtra: 0
    },
    CVV_MULTI: {
      name: "CVV / CVV-S 일반 제어용 케이블 (비난연)",
      shortName: "CVV 제어",
      optLabel: "CVV / CVV-S — 일반 제어용 비닐케이블 (비난연)",
      insulation: "PVC",
      insulNote: "PVC 절연 (도체 허용온도 70℃)",
      usage: "전선관이나 금속덕트 안에 넣는 일반 제어·신호 케이블입니다. 비난연 제품이므로 케이블트레이에는 난연(F-CVV) 제품을 써야 합니다.",
      coreType: "multi", flameRetardant: false, allowUnderground: true, allowDirectTray: true, trayFix: "FCVV_MULTI", odExtra: 0
    },
    VCT_MULTI: {
      name: "VCT / VCTF 비닐캡타이어 케이블",
      shortName: "VCT/VCTF",
      optLabel: "VCT / VCTF — 비닐캡타이어 케이블 (이동 · 기기 접속용)",
      insulation: "PVC",
      insulNote: "PVC 절연 (도체 허용온도 70℃)",
      usage: "이동식 기계·공구·가전·임시전원 등 유연한 접속이 필요한 곳에 쓰는 비닐 캡타이어 케이블입니다. 트레이 간선과 땅속 매설에는 쓸 수 없습니다.",
      coreType: "multi", flameRetardant: false, allowUnderground: false, allowDirectTray: false, trayFix: "FCV_MULTI", odExtra: 0
    },
    PNCT_MULTI: {
      name: "2PNCT / 3PNCT 고무(EPR) 캡타이어 케이블",
      shortName: "2PNCT/3PNCT",
      optLabel: "2PNCT / 3PNCT — 고무(EPR) 캡타이어 케이블 (중부하 · 이동용)",
      insulation: "XLPE",
      insulNote: "XLPE·EPR 절연 (EP고무 · 도체 허용온도 90℃)",
      usage: "크레인·호이스트·항만·공장의 중부하 이동용 전원에 쓰는 고무 캡타이어 케이블입니다. 90℃ 기준이며 80℃ 사양은 제조사를 확인하고, 땅속에는 묻을 수 없습니다.",
      coreType: "multi", flameRetardant: false, allowUnderground: false, allowDirectTray: false, trayFix: "FCV_MULTI", odExtra: 1
    }
  },
  getAmpacityTableInfo(cable, cond, method) {
    const structLabel = cable.coreType === "single"
      ? "단심 절연전선"
      : (cable.coreType === "single_cable" ? "단심 케이블" : "다심 케이블");
    const tblNo = cond === 2
      ? (cable.insulation === "PVC" ? "표 230-1-2-1" : "표 230-1-2-2")
      : (cable.insulation === "PVC" ? "표 230-1-2-3" : "표 230-1-2-4");
    const traySub = (method === "E" || method === "F")
      ? (cable.insulation === "PVC" ? " · 표 230-1-2-10" : " · 표 230-1-2-11")
      : "";
    const trayNo = (method === "E" || method === "F")
      ? (cable.insulation === "PVC" ? "표 230-1-2-10" : "표 230-1-2-11")
      : "";
    return {
      tblNo,
      trayNo,
      display: `구리 · ${cable.insulNote} · ${structLabel} (${cond}도체)`,
      citation: `KEC핸드북 ${tblNo}(${cable.insulation} ${cond}도체)${traySub} · KEC핸드북(2024) 부록 230-2`
    };
  },
  installPlaces: {
    insulated_wall: { label: "단열벽 속 배관", reportLabel: "단열벽 속 배관", map: { single:"A1", single_cable:"A1", multi:"A2" },
      example: "스티로폼·우레탄 등 단열재가 들어간 조립식 패널·목조·건식 벽체 내부 배관",
      rule: "공사방법 A1(단심)·A2(다심) 적용 · 방열이 가장 불리하며 이중 천장 통과 시 합성수지관(PVC·CD·PF관) 사용 금지" },
    wall_conduit: { label: "콘크리트 벽 매입·노출 배관", reportLabel: "콘크리트 벽 매입·노출 배관", map: { single:"B1", single_cable:"B1", multi:"B2" },
      example: "콘크리트 벽·바닥 매입 배관 또는 천장·벽면 노출 강제·합성수지 전선관",
      rule: "공사방법 B1(단심)·B2(다심) 적용 · 이중 천장(반자 속) 시공 시 합성수지관 사용 금지(1종·2종 금속제 가요전선관·강제 전선관 등 사용)" },
    metal_duct: { label: "금속덕트", reportLabel: "금속덕트 (레이스웨이·트렁킹)", map: { single:"B1", single_cable:"B1", multi:"B2" },
      example: "공장·기계실·상가·사무실 천장·벽면 금속덕트(레이스웨이·케이블트렁킹) 배선",
      rule: "공사방법 B1(단심)·B2(다심) 적용 · 덕트 폭 40mm 이상·판 두께 1.2mm 이상, 전선 총단면적은 덕트 내부 단면적의 20% 이하(제어·출구 전용 등 50% 이하, KEC 232.31)" },
    surface_clip: { label: "벽·천장 케이블 직접 고정", reportLabel: "벽·천장 케이블 직접 고정", map: { single:null, single_cable:"C", multi:"C" },
      example: "창고·기계실·천장 콘크리트면에 케이블을 새들·클리트로 직접 고정",
      rule: "공사방법 C 적용 · 전선관을 쓰지 않는 케이블 전용 공법(단심 절연전선 불가, 외상 우려 구간 부분 방호)" },
    ground_duct: { label: "땅 파고 관·덕트에 묻기", reportLabel: "지중 전선관·덕트", map: { single:null, single_cable:"D1", multi:"D1" },
      example: "건물 간 지중 인입, 주차장·도로 하부 ELP/FEP 지중 전선관 및 맨홀 덕트",
      rule: "공사방법 D1 적용 · 케이블 전용(단심 절연전선 불가), 지중 토양온도 30℃ 및 토양열저항률 보정 적용" },
    ground_direct: { label: "땅속에 케이블 직접 매설", reportLabel: "지중 직접 매설", map: { single:null, single_cable:"D2", multi:"D2" },
      example: "조경·외등·마당 등 땅속을 파고 케이블을 직접 묻는 직매설 구간",
      rule: "공사방법 D2 적용 · 매설 깊이(차량·중량물 1.0m / 기타 0.6m 이상) 확보, 일반 비닐외장 케이블은 트로프·보호판 및 매설 표시테이프 설치" },
    ladder_tray: { label: "트레이", reportLabel: "케이블트레이", map: { single:null, single_cable:"F", multi:"E" },
      example: "공장·기계실·EPS실·상가 천장 주간선 케이블트레이(사다리형·유공형·그물망형) 포설",
      rule: "공사방법 E(다심)·F(단심) 적용 · 난연 케이블(F-CV·TFR-CV 등) 전용이며, 단심(F)은 25㎟ 이상만 사용 가능" }
  },
  layoutLabels: {
    bundled:     "기중·벽면 묶음 · 매설 · 전선관 수납 (가장 보수적)",
    solidTray:   "벽 또는 막힘형 트레이 단일층",
    woodCeiling: "목재 천장면 아래 직접 고정 단일층",
    ventTray:    "환기형 수평·수직 트레이 단일층",
    ladder:      "사다리 지지대 · 클리트 단일층",
    d2_touch:    "케이블 접촉 (0m — 외피 밀착 · 가장 보수적)",
    d2_1d:       "케이블 1외경 (1D) 순이격 (외피 간격)",
    d2_125:      "순이격거리 0.125 m (외피 간격 125mm)",
    d2_250:      "순이격거리 0.25 m (외피 간격 250mm)",
    d2_500:      "순이격거리 0.5 m (외피 간격 500mm)",
    d1_touch:    "관로 접촉 (0m — 관 외벽 밀착 · 가장 보수적)",
    d1_250:      "관 외벽 순이격거리 0.25 m (250mm)",
    d1_500:      "관 외벽 순이격거리 0.5 m (500mm)",
    d1_1000:     "관 외벽 순이격거리 1.0 m (1000mm)"
  },
  layoutShortLabels: {
    bundled:     "묶음·관내",
    solidTray:   "막힘형 트레이",
    woodCeiling: "목재 천장면",
    ventTray:    "환기형 트레이",
    ladder:      "사다리 트레이",
    d2_touch:    "접촉(0m)",
    d2_1d:       "1외경(1D)",
    d2_125:      "0.125m 이격",
    d2_250:      "0.25m 이격",
    d2_500:      "0.5m 이격",
    d1_touch:    "관 접촉(0m)",
    d1_250:      "관 0.25m 이격",
    d1_500:      "관 0.5m 이격",
    d1_1000:     "관 1.0m 이격"
  },
  placeLayouts: {
    insulated_wall: { allowed: ["bundled"], defaultLayout: "bundled", hint: "단열벽 속 배관(A1·A2) — 전선관 수납(묶음) 고정" },
    wall_conduit:   { allowed: ["bundled"], defaultLayout: "bundled", hint: "벽 매입·노출 배관(B1·B2) — 전선관 수납(묶음) 고정" },
    surface_clip:   { allowed: ["bundled","solidTray","woodCeiling"], defaultLayout: "bundled", hint: "벽·천장 직접 고정(C) — 묶음·단일층·목재 천장면만 허용" },
    ladder_tray:    { allowed: ["ladder","ventTray","solidTray","bundled"], defaultLayout: "ladder", hint: "트레이(E·F) — 사다리/환기형 트레이 단일층 기본 (다단 시 다층 계수 적용)" },
    metal_duct:     { allowed: ["bundled"], defaultLayout: "bundled", hint: "금속덕트(B1·B2) — 덕트 내 다회로 묶음 감소계수 적용 (점유율 20% 이하)" },
    ground_duct:    { allowed: ["d1_touch","d1_250","d1_500","d1_1000"], defaultLayout: "d1_touch", hint: "지중 관로(D1 · 1관 1회로) — 관 외벽 간 순이격거리 (수평 1단 · 토양 2.5 K·m/W)" },
    ground_direct:  { allowed: ["d2_touch","d2_1d","d2_125","d2_250","d2_500"], defaultLayout: "d2_touch", hint: "지중 직접 매설(D2) — 케이블 외피 간 순이격거리 (수평 1단 · 토양 2.5 K·m/W)" }
  },
  sizes: [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300],
  ampacity: {
    2: {
      XLPE: {
        1.5:{A1:17,A2:16.8,B1:21,B2:20,C:22,D1:23,D2:25,E:24,F:null},
        2.5:{A1:24,A2:23,B1:28,B2:27,C:30,D1:31,D2:33,E:33,F:null},
        4:{A1:32,A2:30,B1:38,B2:36,C:41,D1:40,D2:43,E:45,F:null},
        6:{A1:41,A2:38,B1:49,B2:46,C:53,D1:49,D2:54,E:57,F:null},
        10:{A1:56,A2:52,B1:68,B2:63,C:73,D1:66,D2:72,E:78,F:null},
        16:{A1:74,A2:69,B1:91,B2:83,C:97,D1:85,D2:93,E:105,F:null},
        25:{A1:97,A2:90,B1:121,B2:108,C:126,D1:108,D2:120,E:135,F:146},
        35:{A1:119,A2:110,B1:149,B2:133,C:156,D1:129,D2:144,E:168,F:182},
        50:{A1:144,A2:132,B1:180,B2:159,C:190,D1:153,D2:170,E:205,F:220},
        70:{A1:182,A2:167,B1:230,B2:201,C:245,D1:189,D2:209,E:263,F:282},
        95:{A1:219,A2:200,B1:279,B2:241,C:299,D1:222,D2:251,E:320,F:343},
        120:{A1:253,A2:230,B1:322,B2:278,C:348,D1:252,D2:285,E:373,F:398},
        150:{A1:289,A2:264,B1:358,B2:304,C:401,D1:285,D2:319,E:430,F:459},
        185:{A1:329,A2:299,B1:409,B2:349,C:461,D1:319,D2:360,E:493,F:523},
        240:{A1:386,A2:351,B1:481,B2:418,C:545,D1:367,D2:417,E:583,F:618},
        300:{A1:442,A2:402,B1:549,B2:484,C:631,D1:415,D2:467,E:674,F:712}
      },
      PVC: {
        1.5:{A1:12.5,A2:12,B1:15,B2:14,C:17,D1:19.6,D2:19.5,E:19,F:null},
        2.5:{A1:17,A2:16,B1:21,B2:20,C:23,D1:26,D2:25,E:26,F:null},
        4:{A1:23,A2:22,B1:28,B2:26,C:31,D1:33,D2:34,E:35,F:null},
        6:{A1:30,A2:28,B1:36,B2:33,C:40,D1:41,D2:43,E:44,F:null},
        10:{A1:40,A2:37,B1:50,B2:45,C:55,D1:53,D2:57,E:61,F:null},
        16:{A1:53,A2:50,B1:66,B2:60,C:74,D1:69,D2:74,E:82,F:null},
        25:{A1:70,A2:65,B1:88,B2:78,C:97,D1:88,D2:98,E:104,F:114},
        35:{A1:86,A2:80,B1:109,B2:97,C:120,D1:106,D2:117,E:129,F:141},
        50:{A1:104,A2:96,B1:131,B2:116,C:146,D1:125,D2:139,E:157,F:171},
        70:{A1:131,A2:121,B1:167,B2:146,C:185,D1:154,D2:171,E:202,F:218},
        95:{A1:158,A2:145,B1:202,B2:175,C:224,D1:182,D2:205,E:245,F:264},
        120:{A1:183,A2:167,B1:234,B2:202,C:260,D1:206,D2:232,E:285,F:306},
        150:{A1:209,A2:191,B1:261,B2:224,C:299,D1:232,D2:261,E:330,F:353},
        185:{A1:238,A2:216,B1:297,B2:256,C:341,D1:260,D2:295,E:378,F:403},
        240:{A1:279,A2:253,B1:348,B2:299,C:401,D1:299,D2:340,E:447,F:475},
        300:{A1:319,A2:291,B1:398,B2:343,C:461,D1:337,D2:380,E:516,F:547}
      }
    },
    3: {
      XLPE: {
        1.5:{A1:15.5,A2:15,B1:18.2,B2:17.5,C:20,D1:19.5,D2:21,E:21,F:null},
        2.5:{A1:21,A2:20,B1:25,B2:24,C:27,D1:26,D2:28,E:29,F:null},
        4:{A1:28,A2:27,B1:34,B2:32,C:36,D1:33,D2:36,E:38,F:null},
        6:{A1:36,A2:35,B1:44,B2:40,C:47,D1:41,D2:46,E:49,F:null},
        10:{A1:49,A2:46,B1:60,B2:55,C:65,D1:54,D2:60,E:68,F:null},
        16:{A1:66,A2:62,B1:80,B2:73,C:87,D1:70,D2:78,E:91,F:null},
        25:{A1:87,A2:81,B1:106,B2:96,C:108,D1:89,D2:99,E:116,F:123},
        35:{A1:107,A2:99,B1:131,B2:116,C:134,D1:107,D2:120,E:144,F:154},
        50:{A1:128,A2:118,B1:159,B2:140,C:163,D1:126,D2:142,E:175,F:188},
        70:{A1:163,A2:149,B1:202,B2:176,C:208,D1:155,D2:175,E:224,F:244},
        95:{A1:197,A2:179,B1:245,B2:212,C:253,D1:183,D2:210,E:271,F:298},
        120:{A1:227,A2:207,B1:284,B2:244,C:293,D1:207,D2:239,E:315,F:348},
        150:{A1:259,A2:236,B1:311,B2:273,C:338,D1:233,D2:267,E:363,F:404},
        185:{A1:295,A2:268,B1:349,B2:309,C:386,D1:261,D2:301,E:415,F:464},
        240:{A1:346,A2:315,B1:410,B2:362,C:455,D1:301,D2:349,E:490,F:552},
        300:{A1:396,A2:360,B1:468,B2:414,C:524,D1:339,D2:390,E:565,F:640}
      },
      PVC: {
        1.5:{A1:11.7,A2:11.3,B1:13.5,B2:13,C:15,D1:16,D2:17,E:16,F:null},
        2.5:{A1:16,A2:15,B1:18,B2:17,C:21,D1:21,D2:21,E:22,F:null},
        4:{A1:21,A2:20,B1:24,B2:23,C:28,D1:27,D2:29,E:30,F:null},
        6:{A1:27,A2:25,B1:31,B2:30,C:36,D1:34,D2:36,E:37,F:null},
        10:{A1:37,A2:34,B1:44,B2:40,C:50,D1:45,D2:48,E:52,F:null},
        16:{A1:49,A2:45,B1:59,B2:54,C:66,D1:57,D2:62,E:70,F:null},
        25:{A1:64,A2:59,B1:77,B2:70,C:84,D1:73,D2:82,E:88,F:96},
        35:{A1:77,A2:72,B1:96,B2:86,C:104,D1:87,D2:98,E:110,F:119},
        50:{A1:94,A2:86,B1:117,B2:103,C:125,D1:103,D2:116,E:133,F:145},
        70:{A1:118,A2:109,B1:149,B2:130,C:160,D1:127,D2:144,E:172,F:188},
        95:{A1:143,A2:131,B1:180,B2:156,C:194,D1:150,D2:172,E:207,F:230},
        120:{A1:164,A2:150,B1:208,B2:179,C:225,D1:171,D2:196,E:242,F:268},
        150:{A1:188,A2:171,B1:228,B2:196,C:260,D1:193,D2:219,E:278,F:310},
        185:{A1:213,A2:194,B1:258,B2:222,C:297,D1:216,D2:247,E:317,F:356},
        240:{A1:249,A2:227,B1:301,B2:258,C:351,D1:249,D2:285,E:374,F:422},
        300:{A1:285,A2:259,B1:343,B2:295,C:404,D1:281,D2:320,E:432,F:488}
      }
    }
  },
  ug20BaseDiv: { PVC: 0.89, XLPE: 0.93 },
  tempFactor(ins, t, isUnderground = false, ug20Mode = false) {
    if (isUnderground) {
      if (ug20Mode) {
        // KESC Ⅰ 표 240-3 지중 20℃ 원표 기준 보정계수 (20℃ = 1.00)
        const mg20 = {
          XLPE: {10:1.07, 15:1.04, 20:1.00, 25:0.96, 30:0.93, 35:0.89, 40:0.85, 45:0.80, 50:0.76, 55:0.71, 60:0.65, 65:0.60},
          PVC:  {10:1.10, 15:1.05, 20:1.00, 25:0.95, 30:0.89, 35:0.84, 40:0.77, 45:0.71, 50:0.63, 55:0.55, 60:0.45}
        };
        return mg20[ins] && mg20[ins][t] !== undefined ? mg20[ins][t] : null;
      }
      if (t <= 30) return 1.00;
      // KESC Ⅰ 표 240-3(10~50℃) · KS C IEC 60364-5-52 표 B.52.15(55~65℃ 포함) 20℃ 기준값을 지중 30℃ 기준(XLPE 0.93 / PVC 0.89)으로 환산 후 안전측 소수 2자리 버림
      const mg = {
        XLPE: {35:0.95, 40:0.91, 45:0.86, 50:0.81, 55:0.76, 60:0.69, 65:0.64},
        PVC:  {35:0.94, 40:0.86, 45:0.79, 50:0.70, 55:0.61, 60:0.50}
      };
      return mg[ins] && mg[ins][t] !== undefined ? mg[ins][t] : null;
    }
    if (t <= 40) return 1.00;
    const m = { XLPE:{45:0.95,50:0.90,55:0.83,60:0.78,65:0.71}, PVC:{45:0.90,50:0.81,55:0.70,60:0.57} };
    return m[ins] && m[ins][t] !== undefined ? m[ins][t] : null;
  },
  // KESC Ⅰ 표 240-5 (KS C IEC 60364-5-52 표 B.52.16) — 2.5 K·m/W 이하는 안전측 1.00 고정, 3.0 K·m/W 시 D2 0.90 / D1 0.96
  soilFactor(place, soilRes) {
    if (place !== "ground_direct" && place !== "ground_duct") return 1.00;
    if (String(soilRes) === "1.5") return place === "ground_direct" ? 1.28 : 1.10;
    if (String(soilRes) === "3.0") return place === "ground_direct" ? 0.90 : 0.96;
    return 1.00;
  },
  groupFactor: {
    bundled:     {1:1.00,2:0.80,3:0.70,4:0.65,5:0.60,6:0.57,7:0.54,8:0.52,9:0.50,12:0.45,16:0.41,20:0.38},
    solidTray:   {1:0.97,2:0.84,3:0.78,4:0.75,5:0.73,6:0.71,7:0.70,8:0.69,9:0.68},
    woodCeiling: {1:0.95,2:0.81,3:0.72,4:0.68,5:0.66,6:0.64,7:0.63,8:0.62,9:0.61},
    ventTray:    {1:1.00,2:0.88,3:0.82,4:0.77,5:0.75,6:0.73,7:0.73,8:0.72,9:0.72},
    ladder:      {1:1.00,2:0.87,3:0.82,4:0.80,5:0.80,6:0.79,7:0.79,8:0.78,9:0.78}
  },
  // KESC 표 240-9 (IEC 60364-5-52 표 B.52.20) — 다심 케이블 다단 트레이(수평 접촉)
  trayMultiTables: {
    ventTray: {
      2: {1:1.00,2:0.87,3:0.80,4:0.77,5:0.73,6:0.73,7:0.68,8:0.68,9:0.68},
      3: {1:1.00,2:0.86,3:0.79,4:0.76,5:0.71,6:0.71,7:0.66,8:0.66,9:0.66},
      6: {1:1.00,2:0.84,3:0.77,4:0.73,5:0.68,6:0.68,7:0.64,8:0.64,9:0.64}
    },
    ladder: {
      2: {1:1.00,2:0.86,3:0.80,4:0.78,5:0.76,6:0.76,7:0.73,8:0.73,9:0.73},
      3: {1:1.00,2:0.85,3:0.79,4:0.76,5:0.73,6:0.73,7:0.70,8:0.70,9:0.70},
      6: {1:1.00,2:0.84,3:0.77,4:0.73,5:0.68,6:0.68,7:0.64,8:0.64,9:0.64}
    },
    solidTray: {
      2: {1:0.97,2:0.83,3:0.76,4:0.72,5:0.68,6:0.68,7:0.63,8:0.63,9:0.63},
      3: {1:0.97,2:0.82,3:0.75,4:0.71,5:0.66,6:0.66,7:0.61,8:0.61,9:0.61},
      6: {1:0.97,2:0.81,3:0.73,4:0.69,5:0.63,6:0.63,7:0.58,8:0.58,9:0.58}
    }
  },
  // KESC 표 240-10 (IEC 60364-5-52 표 B.52.21) — 단심 케이블 다단 트레이(접촉)
  traySingleTables: {
    ventTray: {
      1: {1:0.98,2:0.91,3:0.87},
      2: {1:0.96,2:0.87,3:0.81},
      3: {1:0.95,2:0.85,3:0.78}
    },
    ladder: {
      1: {1:1.00,2:0.97,3:0.96},
      2: {1:0.98,2:0.93,3:0.89},
      3: {1:0.97,2:0.90,3:0.86}
    }
  },
  // KS C IEC 60364-5-52 표 B.52.18 — 지중 직접 매설(D2), 수평 1단, 토양열저항률 2.5 K·m/W
  // (16회로·0.5m: IEC 60364-5-52:2009 오기 0.38 → 2011 정오표/HD 60364-5-52:2011 정식 수치 0.68 반영)
  groundGroupD2: {
    d2_touch: {1:1.00,2:0.75,3:0.65,4:0.60,5:0.55,6:0.50,7:0.45,8:0.43,9:0.41,12:0.36,16:0.32,20:0.29},
    d2_1d:    {1:1.00,2:0.80,3:0.70,4:0.60,5:0.55,6:0.55,7:0.51,8:0.48,9:0.46,12:0.42,16:0.38,20:0.35},
    d2_125:   {1:1.00,2:0.85,3:0.75,4:0.70,5:0.65,6:0.60,7:0.59,8:0.57,9:0.55,12:0.51,16:0.47,20:0.44},
    d2_250:   {1:1.00,2:0.90,3:0.80,4:0.75,5:0.70,6:0.70,7:0.67,8:0.65,9:0.63,12:0.59,16:0.56,20:0.53},
    d2_500:   {1:1.00,2:0.90,3:0.85,4:0.80,5:0.80,6:0.80,7:0.76,8:0.75,9:0.74,12:0.71,16:0.68,20:0.66}
  },
  // KS C IEC 60364-5-52 표 B.52.19 A — 지중 단일 관로·덕트 내 다심 케이블(D1 · 1관 1회로)
  groundGroupD1Multi: {
    d1_touch: {1:1.00,2:0.85,3:0.75,4:0.70,5:0.65,6:0.60,7:0.57,8:0.54,9:0.52,10:0.49,11:0.47,12:0.45,13:0.44,14:0.42,15:0.41,16:0.39,17:0.38,18:0.37,19:0.35,20:0.34},
    d1_250:   {1:1.00,2:0.90,3:0.85,4:0.80,5:0.80,6:0.80,7:0.76,8:0.74,9:0.73,10:0.72,11:0.70,12:0.69,13:0.68,14:0.68,15:0.67,16:0.66,17:0.65,18:0.65,19:0.64,20:0.63},
    d1_500:   {1:1.00,2:0.95,3:0.90,4:0.85,5:0.85,6:0.80,7:0.80,8:0.78,9:0.77,10:0.76,11:0.75,12:0.74,13:0.73,14:0.72,15:0.72,16:0.71,17:0.70,18:0.70,19:0.69,20:0.68},
    d1_1000:  {1:1.00,2:0.95,3:0.95,4:0.90,5:0.90,6:0.90,7:0.88,8:0.88,9:0.87,10:0.86,11:0.86,12:0.85,13:0.85,14:0.84,15:0.84,16:0.83,17:0.83,18:0.83,19:0.82,20:0.82}
  },
  // KS C IEC 60364-5-52 표 B.52.19 B — 지중 비자성 단일 관로·덕트 내 단심 케이블(D1 · 1관 1회로)
  groundGroupD1Single: {
    d1_touch: {1:1.00,2:0.80,3:0.70,4:0.65,5:0.60,6:0.60,7:0.53,8:0.50,9:0.47,10:0.45,11:0.43,12:0.41,13:0.39,14:0.37,15:0.35,16:0.34,17:0.33,18:0.31,19:0.30,20:0.29},
    d1_250:   {1:1.00,2:0.90,3:0.80,4:0.75,5:0.70,6:0.70,7:0.66,8:0.63,9:0.61,10:0.59,11:0.57,12:0.56,13:0.54,14:0.53,15:0.52,16:0.51,17:0.50,18:0.49,19:0.48,20:0.47},
    d1_500:   {1:1.00,2:0.90,3:0.85,4:0.80,5:0.80,6:0.80,7:0.76,8:0.74,9:0.73,10:0.72,11:0.70,12:0.69,13:0.68,14:0.68,15:0.67,16:0.66,17:0.65,18:0.65,19:0.64,20:0.63},
    d1_1000:  {1:1.00,2:0.95,3:0.90,4:0.90,5:0.90,6:0.90,7:0.87,8:0.87,9:0.86,10:0.85,11:0.85,12:0.84,13:0.84,14:0.83,15:0.83,16:0.83,17:0.82,18:0.82,19:0.82,20:0.81}
  },
  getEffectivePlaceLayoutRule(place, circuits, conduitGrouping, coreType) {
    const isSharedGroundDuct = place === "ground_duct" && Number(circuits) >= 2 && conduitGrouping === "shared";
    if (isSharedGroundDuct) {
      return {
        mode: "air",
        allowed: ["bundled"],
        defaultLayout: "bundled",
        title: "다회로 배치 형태 (1관 다회로 묶음)",
        hint: "1관에 여러 회로를 함께 넣으므로 관내 묶음 기준으로 자동 전환"
      };
    }
    if (place === "ground_direct") {
      return {
        mode: "d2",
        allowed: ["d2_touch","d2_1d","d2_125","d2_250","d2_500"],
        defaultLayout: "d2_touch",
        title: "지중 케이블 순이격거리 (외피 간격)",
        hint: "지중 직접 매설(D2) — 케이블 외피 간 순이격거리 (수평 1단 · 토양 2.5 K·m/W)"
      };
    }
    if (place === "ground_duct") {
      const part = coreType === "single_cable" ? "단심 비자성 관로" : "다심 케이블";
      return {
        mode: "d1",
        allowed: ["d1_touch","d1_250","d1_500","d1_1000"],
        defaultLayout: "d1_touch",
        title: `지중 관로 순이격거리 (${part})`,
        hint: "지중 관로(D1 · 1관 1회로) — 관 외벽 간 순이격거리 (수평 1단 · 토양 2.5 K·m/W)"
      };
    }
    const base = this.placeLayouts[place] || this.placeLayouts.wall_conduit;
    return {
      mode: "air",
      allowed: base.allowed,
      defaultLayout: base.defaultLayout,
      title: "다회로 배치 형태",
      hint: base.hint
    };
  },
  lookupTableCount(tableRow, n) {
    const num = Number(n) || 1;
    if (tableRow[num] !== undefined) return tableRow[num];
    const keys = Object.keys(tableRow).map(Number).sort((a, b) => a - b);
    const ge = keys.find(k => k >= num);
    return tableRow[ge !== undefined ? ge : keys[keys.length - 1]];
  },
  getGroupFactor(layout, n) {
    const t = this.groupFactor[layout] || this.groupFactor.bundled;
    return this.lookupTableCount(t, n);
  },
  resolveGroupFactor(place, coreType, layout, circuits, conduitGrouping, trayTiers = 1) {
    const n = Math.max(1, Number(circuits) || 1);
    const tier = Math.max(1, Number(trayTiers) || 1);
    const maxKeyOf = row => { const ks = Object.keys(row || {}).map(Number); return ks.length ? Math.max(...ks) : 1; };
    const isSharedDuct = place === "ground_duct" && n >= 2 && conduitGrouping === "shared";
    if (place === "ground_direct") {
      const key = this.groundGroupD2[layout] ? layout : "d2_touch";
      const maxCount = maxKeyOf(this.groundGroupD2[key]);
      const val = this.lookupTableCount(this.groundGroupD2[key], n);
      return {
        mode: "d2",
        key,
        factor: val,
        maxCount,
        outOfTable: n > maxCount,
        tableShort: "표 B.52.18",
        tableFull: "KS C IEC 60364-5-52 표 B.52.18 (지중 직접 매설)",
        citation: this.citations.groundGroupD2,
        label: this.layoutLabels[key],
        shortLabel: this.layoutShortLabels[key],
        tableObj: this.groundGroupD2
      };
    }
    if (place === "ground_duct" && !isSharedDuct) {
      const isSingle = coreType === "single_cable";
      const tbl = isSingle ? this.groundGroupD1Single : this.groundGroupD1Multi;
      const key = tbl[layout] ? layout : "d1_touch";
      const maxCount = maxKeyOf(tbl[key]);
      const val = this.lookupTableCount(tbl[key], n);
      return {
        mode: isSingle ? "d1_single" : "d1_multi",
        key,
        factor: val,
        maxCount,
        outOfTable: n > maxCount,
        tableShort: isSingle ? "표 B.52.19 B" : "표 B.52.19 A",
        tableFull: isSingle
          ? "KS C IEC 60364-5-52 표 B.52.19 B (지중 비자성 관로·단심)"
          : "KS C IEC 60364-5-52 표 B.52.19 A (지중 관로·다심)",
        citation: isSingle ? this.citations.groundGroupD1B : this.citations.groundGroupD1A,
        label: this.layoutLabels[key],
        shortLabel: this.layoutShortLabels[key],
        tableObj: tbl
      };
    }
    const plRule = this.placeLayouts && this.placeLayouts[place];
    const allowedLayout = !plRule || !plRule.allowed || plRule.allowed.includes(layout);
    const key = isSharedDuct ? "bundled" : (allowedLayout && this.groupFactor[layout] ? layout : "bundled");
    const isTrayPlace = place === "ladder_tray" && (key === "ladder" || key === "ventTray" || key === "solidTray");
    if (isTrayPlace && coreType === "single_cable" && this.traySingleTables[key]) {
      const sTier = Math.min(3, tier);
      const tbl = this.traySingleTables[key][sTier] || this.traySingleTables[key][1];
      const singleVal = this.lookupTableCount(tbl, n);
      const outOfRange = (n > 3 || tier > 3);
      if (outOfRange) {
        const mTier = tier > 1 ? (this.trayMultiTables[key] && this.trayMultiTables[key][tier] ? tier : (tier >= 6 ? 6 : (tier >= 3 ? 3 : 2))) : 1;
        const multiTbl = (tier > 1 && this.trayMultiTables[key]) ? this.trayMultiTables[key][mTier] : this.groupFactor[key];
        const multiVal = multiTbl ? this.lookupTableCount(multiTbl, n) : singleVal;
        const val = Math.min(singleVal, multiVal);
        return {
          mode: "air",
          key,
          trayTiers: tier,
          factor: val,
          singleTrayOutOfRange: true,
          isSharedGroundDuctFallback: false,
          tableShort: tier > 1 ? "표 240-9 (보수)" : "표 230-1-3-b (보수)",
          tableFull: `KESC 표 240-10 범위(3회로·3단) 초과 — ${tier > 1 ? `표 240-9(${mTier}단)` : "표 230-1-3-b"} 보수 적용`,
          citation: `KESC 표 240-10 범위 초과(${tier > 1 ? `표 240-9 ${mTier}단` : "표 230-1-3-b"} 보수 적용)`,
          label: this.layoutLabels[key],
          shortLabel: `${this.layoutShortLabels[key]} ${tier === 6 ? "4~6" : tier}단 (보수)`,
          tableObj: (tier > 1 && this.trayMultiTables[key]) ? this.trayMultiTables[key] : this.groupFactor
        };
      }
      return {
        mode: "air",
        key,
        trayTiers: sTier,
        factor: singleVal,
        singleTrayOutOfRange: false,
        isSharedGroundDuctFallback: false,
        tableShort: "표 240-10",
        tableFull: `KESC 표 240-10 (단심 케이블 트레이 ${sTier}단)`,
        citation: `KESC 표 240-10(${sTier}단)`,
        label: this.layoutLabels[key],
        shortLabel: `${this.layoutShortLabels[key]} ${sTier}단`,
        tableObj: this.traySingleTables[key]
      };
    }
    if (isTrayPlace && tier > 1 && this.trayMultiTables[key]) {
      const mTier = this.trayMultiTables[key][tier] ? tier : (tier >= 6 ? 6 : (tier >= 3 ? 3 : 2));
      const tbl = this.trayMultiTables[key][mTier];
      const maxCount = maxKeyOf(tbl);
      const val = this.lookupTableCount(tbl, n);
      return {
        mode: "air",
        key,
        trayTiers: mTier,
        factor: val,
        maxCount,
        outOfTable: n > maxCount,
        isSharedGroundDuctFallback: false,
        tableShort: "표 240-9",
        tableFull: `KESC 표 240-9 (다심 케이블 트레이 ${mTier}단)`,
        citation: `KESC 표 240-9(${mTier}단)`,
        label: this.layoutLabels[key],
        shortLabel: `${this.layoutShortLabels[key]} ${mTier}단`,
        tableObj: this.trayMultiTables[key]
      };
    }
    const maxCount = maxKeyOf(this.groupFactor[key]);
    const val = this.lookupTableCount(this.groupFactor[key], n);
    return {
      mode: "air",
      key,
      trayTiers: isTrayPlace ? 1 : 0,
      factor: val,
      maxCount,
      outOfTable: n > maxCount,
      isSharedGroundDuctFallback: isSharedDuct,
      tableShort: "표 230-1-3-b",
      tableFull: "KEC핸드북 표 230-1-3-b (집합감소계수)",
      citation: "KEC핸드북 표 230-1-3-b(집합감소)",
      label: this.layoutLabels[key],
      shortLabel: this.layoutShortLabels[key],
      tableObj: this.groupFactor
    };
  },
  vdropRule: {
    single2w: { coeff: 35.6, k: 2, kLabel: "2", baseV: 220, loadedCond: 2, wiresWithPE: 3, label: "단상 2선식 (220V)" },
    single3w: { coeff: 17.8, k: 1, kLabel: "1", baseV: 110, loadedCond: 2, wiresWithPE: 4, label: "단상 3선식 (상전압 110V)" },
    three3w:  { coeff: 30.8, k: Math.sqrt(3), kLabel: "√3", baseV: 380, loadedCond: 3, wiresWithPE: 4, label: "3상 3선식 (선간 380V)" },
    three4w:  { coeff: 17.8, k: 1, kLabel: "1", baseV: 220, loadedCond: 3, wiresWithPE: 5, label: "3상 4선식 (상전압 220V)" }
  },
  // KS C IEC 60228 Class 2 연동선 20℃ 최대 직류저항 [Ω/km] 및 60Hz 대표 리액턴스 (IEC 60364-5-52 0.08×60/50)
  wireR20: {
    1.5:12.1, 2.5:7.41, 4:4.61, 6:3.08, 10:1.83, 16:1.15, 25:0.727, 35:0.524,
    50:0.387, 70:0.268, 95:0.193, 120:0.153, 150:0.124, 185:0.0991, 240:0.0754, 300:0.0601
  },
  wireSkin60: { 120:1.004, 150:1.007, 185:1.011, 240:1.019, 300:1.030 },
  getImpedance(ins, size) {
    const r20 = this.wireR20[size] || (17.8 / size);
    const tempMult = ins === "PVC" ? 1.1965 : 1.2751; // 구리 운전온도 70℃ / 90℃ 보정 (α20=0.00393)
    const skinMult = this.wireSkin60[size] || 1.0;
    return { R: Number((r20 * tempMult * skinMult).toFixed(4)), X: 0.096 };
  },
  maxVdropPercent(supply, load, len) {
    const base = { LV:{lighting:3.0,other:5.0,control:5.0}, HV:{lighting:6.0,other:8.0,control:8.0} }[supply][load];
    const bonus = len > 100 ? Math.min(0.5, (len - 100) * 0.005) : 0;
    return Number((base + bonus).toFixed(3));
  },
  breakers: {
    mccb_ks:  { label: "산업용 MCCB (국내 KS 관용)", i2Factor: 1.3,
      ratings: [15,20,30,40,50,60,75,100,125,150,175,200,225,250,300,400,500,600,800,1000,1250,1600,2000,2500,3200] },
    mccb_iec: { label: "산업용 MCCB (IEC 표준)", i2Factor: 1.3,
      ratings: [16,20,25,32,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3200] },
    mcb:      { label: "주택용 MCB (세대·객실용)", i2Factor: 1.45,
      ratings: [6,8,10,13,15,16,20,25,30,32,40,50,63,80,100,125] }
  },
  // KS C IEC 60076-5 배전·전력용 변압기 용량별 표준 최소 퍼센트 임피던스 (%Z)
  trZTable: [
    { maxKva: 630,   label: "10 ~ 630 kVA (IEC 25kVA~)", minZ: 4.0, refRange: "유입·몰드 보통 4.0 ~ 5.5 %" },
    { maxKva: 1250,  label: "631 ~ 1,250 kVA",           minZ: 5.0, refRange: "유입·몰드 보통 5.0 ~ 6.5 %" },
    { maxKva: 2500,  label: "1,251 ~ 2,500 kVA",         minZ: 6.0, refRange: "유입·몰드 보통 6.0 ~ 7.5 %" },
    { maxKva: 6300,  label: "2,501 ~ 6,300 kVA",         minZ: 7.0, refRange: "대용량 수변전 7.0 % 이상" },
    { maxKva: 25000, label: "6,301 ~ 25,000 kVA",        minZ: 8.0,  refRange: "특고압 전력용 8.0 ~ 12.0 %" },
    { maxKva: 40000, label: "25,001 ~ 40,000 kVA",       minZ: 10.0, refRange: "초고압 전력용 10.0 ~ 14.0 %" },
    { maxKva: 63000, label: "40,001 ~ 63,000 kVA",       minZ: 11.0, refRange: "초고압 전력용 11.0 ~ 15.0 %" },
    { maxKva: Infinity, label: "63,001 ~ 100,000 kVA",   minZ: 12.5, refRange: "초고압 전력용 12.5 ~ 16.0 %" }
  ],
  icuRatings: [6, 10, 15, 25, 35, 50, 65, 85, 100, 125, 150],
  defaultTrZ(kva) {
    const k = Math.max(10, Number(kva) || 500);
    const row = this.trZTable.find(r => k <= r.maxKva) || this.trZTable[this.trZTable.length - 1];
    return row.minZ;
  },
  peMinSize(S, separatePE = true, unprotectedPE = false) {
    const rawMin = S <= 16 ? S : S <= 35 ? 16 : S / 2;
    // KEC 142.3.2 1.다 · KESC 표 320-5: 별도 포설 PE는 기계적 보호 시 최소 2.5㎟, 비보호 시 최소 4㎟
    const minFloorPE = separatePE ? (unprotectedPE ? 4 : 2.5) : 0;
    const floorRaised = Boolean(minFloorPE > 0 && rawMin < minFloorPE);
    const calcMin = floorRaised ? minFloorPE : rawMin;
    const over300 = calcMin > 300;
    const std = over300 ? 300 : (this.sizes.find(x => x >= calcMin) || calcMin);
    return { calcMin, std, over300, rawMin, floorRaised, unprotectedPE: Boolean(separatePE && unprotectedPE), mainMin: 6 };
  },
  // KESC 표 240-14 · 240-15 · 240-18 — TN 계통 자동전원차단 허용 최대 루프임피던스 Zs (Zs × Ia ≤ U0)
  getTnLoopLimit(phase, breakerType, mcbCurve, In) {
    const U0 = phase === "single3w" ? 110 : 220;
    const maxSec = U0 <= 120 ? 0.8 : 0.4;
    let mult = 15, typeLabel = "산업용 MCCB (15×In)";
    if (breakerType === "mcb") {
      if (mcbCurve === "B") { mult = 5; typeLabel = "MCB B형 (5×In)"; }
      else if (mcbCurve === "D") { mult = 20; typeLabel = "MCB D형 (20×In)"; }
      else { mult = 10; typeLabel = "MCB C형 (10×In)"; }
    }
    const Ia = Math.round(Number(In) * mult);
    const rawZs = Ia > 0 ? (U0 / Ia) : null;
    const zsMax = rawZs !== null ? Number(rawZs.toFixed(rawZs < 0.01 ? 4 : (rawZs < 0.1 ? 3 : 2))) : null;
    return { U0, maxSec, mult, typeLabel, Ia, zsMax };
  },
  ttEarthLimit: { 15:3333, 30:1666, 50:1000, 100:500, 300:166, 500:100 },
  // 대표 전선 완성 외경 [mm] (KS C 3341 HFIX 상한값 · KECG 1702-2019 표 5-23/5-26 · KS C IEC 60502-1 0.6/1kV CV·VCT·PNCT 개산외경 — 전선관 1/3 산정용)
  wireOD: {
    single:      {1.5:3.4,2.5:4.1,4:4.7,6:5.4,10:7.0,16:8.0,25:10.1,35:11.3,50:13.2,70:15.1,95:17.6,120:19.4,150:21.6,185:24.1,240:27.5,300:30.6},
    singleCable: {1.5:6.3,2.5:6.7,4:7.2,6:7.8,10:9.4,16:10.0,25:12.0,35:13.0,50:14.5,70:16.0,95:18.5,120:20.0,150:22.0,185:24.0,240:27.0,300:30.0},
    multi3:      {1.5:11.5,2.5:12.5,4:13.5,6:14.5,10:18.0,16:19.5,25:23.0,35:25.0,50:29.0,70:33.0,95:37.0,120:41.0,150:46.0,185:50.0,240:57.0,300:62.0},
    multi4:      {1.5:12.5,2.5:13.5,4:14.5,6:16.0,10:20.0,16:22.0,25:26.0,35:28.0,50:32.0,70:36.0,95:42.0,120:46.0,150:51.0,185:56.0,240:63.0,300:70.0},
    // 0.6/1kV VCT (KS C IEC 60502-1 · 제조사 카탈로그 개산외경, mm)
    vct: {
      multi2: {4:13.5,6:15.5,10:17.5,16:20.0,25:23.5,35:26.5,50:30.5,70:35.5,95:40.5},
      multi3: {4:14.0,6:16.0,10:19.0,16:21.5,25:25.0,35:28.0,50:33.0,70:38.0,95:43.5},
      multi4: {2.5:13.0,4:15.0,6:17.5,10:20.5,16:23.5,25:28.0,35:31.0,50:36.5,70:42.0,95:48.5}
    },
    // 0.6/1kV PNCT (KS C IEC 60502-1 · 대명전선·기성전선 카탈로그 개산외경, mm · PNCT-R은 이중시스 구조로 추가 여유 필요)
    pnct: {
      multi2: {1.5:12.3,2.5:13.3,4:14.5,6:17.0,10:19.8,16:22.4,25:26.4,35:29.2,50:33.8,70:38.2,95:43.6,120:47.4,150:52.6},
      multi3: {1.5:12.9,2.5:14.2,4:15.2,6:18.2,10:21.2,16:23.7,25:28.2,35:31.2,50:36.3,70:40.8,95:46.8,120:50.9,150:56.6},
      multi4: {1.5:14.1,2.5:15.3,4:16.7,6:19.9,10:23.2,16:26.3,25:31.2,35:34.5,50:40.2,70:45.4,95:52.0,120:56.7,150:62.8}
    }
  },
  // 국내 KS 표준 전선관 전체 마스터 규격표 (KS C 8401 · 8431 · 8454 · 8422 · 8455) 및 현장 호칭 매칭
  conduitGroups: [
    { id: "steel", label: "① 강제 전선관 (KS C 8401)", shortLabel: "강제관", keys: ["G", "C", "E"] },
    { id: "resin", label: "② 합성수지 전선관 (KS C 8431 · 8454)", shortLabel: "합성수지관", keys: ["HI_VE", "CD", "PF"] },
    { id: "flex",  label: "③ 금속제 가요전선관 (KS C 8422)", shortLabel: "가요관", keys: ["FLEX1", "FLEX2"] },
    { id: "ug",    label: "④ 지중 매설 전용 전선관 (KS C 8455)", shortLabel: "지중관", keys: ["ELP"] }
  ],
  embedConduitLimits: {
    citation: "KCS 31 65 10 · KCS 41 34 01",
    rules: [
      { id: "rc120",  label: "얇은 콘크리트 벽·슬래브 (120mm) · 데크", maxOd: 40.0, rcRestrict36: true,  stdMax: "28관 (데크 16~22관)", note: "36관 이상은 두께의 1/3을 넘어 매입할 수 없음" },
      { id: "rc150",  label: "일반 콘크리트 벽·슬래브 (150~210mm)", maxOd: 50.0, maxOdWide: 70.0, rcRestrict36: true,  stdMax: "원칙 28관 (승인 시 36~54관)", note: "36관 이상은 감리 승인 필요, 관 나란히 배치 시 30mm 이상 띄움" },
      { id: "brick05",label: "벽돌벽 0.5B (90mm) / 1.0B (190mm)", maxOd: 30.0, maxOdWide: 63.3, rcRestrict36: false, stdMax: "0.5B: 22관 / 1.0B: 36~42관", note: "가로 홈파기는 깊이 1/3 이하, 길이 3m 이하로 제한" },
      { id: "drywall",label: "단열벽 · 경량스터드 (50~75mm)", maxOd: 34.0, maxOdWide: 42.0, rcRestrict36: false, stdMax: "50mm: 22~28관 / 65mm+: 36관", note: "가로 관통 시 스터드 보강 또는 천장 우회 권장" }
    ]
  },
  conduits: {
    G: {
      optLabel: "후강 전선관 (G)",
      standard: "KS C 8401",
      stdTitle: "후강 전선관 (G)",
      fieldTitle: "후강 전선관",
      group: "steel",
      isResin: false,
      undergroundOnly: false,
      rangeHint: "호칭 G16~G104 (1/2\"~4\") · 표 7-6 기준 내경 · 콘크리트 매입·기계적 충격 보호",
      fillRuleText: "관내 단면적 1/3(33.3%) 이하 · 가이드북 표 7-7 병행",
      kecRule: "콘크리트에 묻을 때는 관 두께 1.2mm 이상(노출·기타는 1.0mm 이상) 제품을 쓰고, 금속 관로 전체를 접지(본딩)로 연결하며, 습기 많은 곳은 물이 차지 않게 방습 처리합니다.",
      sizes: [
        { code:"G16",  stdLabel:"G16",  fieldLabel:"후강 G16 (1/2\")",     id:16.4, od:21.0,  thick:2.3 },
        { code:"G22",  stdLabel:"G22",  fieldLabel:"후강 G22 (3/4\")",     id:21.9, od:26.5,  thick:2.3 },
        { code:"G28",  stdLabel:"G28",  fieldLabel:"후강 G28 (1\")",       id:28.3, od:33.3,  thick:2.5 },
        { code:"G36",  stdLabel:"G36",  fieldLabel:"후강 G36 (1-1/4\")",   id:36.9, od:41.9,  thick:2.5 },
        { code:"G42",  stdLabel:"G42",  fieldLabel:"후강 G42 (1-1/2\")",   id:42.8, od:47.8,  thick:2.5 },
        { code:"G54",  stdLabel:"G54",  fieldLabel:"후강 G54 (2\")",       id:54.0, od:59.6,  thick:2.8 },
        { code:"G70",  stdLabel:"G70",  fieldLabel:"후강 G70 (2-1/2\")",   id:69.6, od:75.2,  thick:2.8 },
        { code:"G82",  stdLabel:"G82",  fieldLabel:"후강 G82 (3\")",       id:82.3, od:87.9,  thick:2.8 },
        { code:"G92",  stdLabel:"G92",  fieldLabel:"후강 G92 (3-1/2\")",   id:93.7, od:100.7, thick:3.5 },
        { code:"G104", stdLabel:"G104", fieldLabel:"후강 G104 (4\")",      id:106.4,od:113.4, thick:3.5 }
      ]
    },
    C: {
      optLabel: "박강 전선관 (C)",
      standard: "KS C 8401",
      stdTitle: "박강 전선관 (C)",
      fieldTitle: "박강 전선관",
      group: "steel",
      isResin: false,
      undergroundOnly: false,
      rangeHint: "호칭 C19~C75 (외경 기준 · C25≈G22급) · 노출·은폐 일반 금속 배관",
      fillRuleText: "관내 단면적 1/3(33.3%) 이하",
      kecRule: "후강보다 얇은 금속관으로 외경 기준 홀수 호칭(C25≈G22급)을 씁니다. 콘크리트 매입 시 관 두께 1.2mm 이상을 쓰고, 금속 관로 전체를 접지(본딩)로 연결합니다.",
      sizes: [
        { code:"C19", stdLabel:"C19", fieldLabel:"박강 C19 (G16급)",     id:15.9, od:19.1, thick:1.6 },
        { code:"C25", stdLabel:"C25", fieldLabel:"박강 C25 (G22급)",     id:22.2, od:25.4, thick:1.6 },
        { code:"C31", stdLabel:"C31", fieldLabel:"박강 C31 (G28급)",     id:28.6, od:31.8, thick:1.6 },
        { code:"C39", stdLabel:"C39", fieldLabel:"박강 C39 (G36급)",     id:34.9, od:38.1, thick:1.6 },
        { code:"C51", stdLabel:"C51", fieldLabel:"박강 C51 (G42~54급)",  id:47.6, od:50.8, thick:1.6 },
        { code:"C63", stdLabel:"C63", fieldLabel:"박강 C63 (G54급)",     id:59.5, od:63.5, thick:2.0 },
        { code:"C75", stdLabel:"C75", fieldLabel:"박강 C75 (G70급)",     id:72.2, od:76.2, thick:2.0 }
      ]
    },
    E: {
      optLabel: "나사없는 전선관 (E)",
      standard: "KS C 8401",
      stdTitle: "나사없는 전선관 (E)",
      fieldTitle: "무나사 전선관",
      group: "steel",
      isResin: false,
      undergroundOnly: false,
      rangeHint: "호칭 E19~E75 (외경 기준 · E25≈G22급) · 나사 가공 없는 경량 시공",
      fillRuleText: "관내 단면적 1/3(33.3%) 이하",
      kecRule: "나사를 내지 않고 끼워 시공하는 경량 금속관입니다. 박강관과 바깥지름은 같고 안지름이 약간 넓으며, 콘크리트 매입 시 관 두께 1.2mm 이상과 관로 접지를 확인합니다.",
      sizes: [
        { code:"E19", stdLabel:"E19", fieldLabel:"무나사 E19 (G16급)",    id:16.7, od:19.1, thick:1.2 },
        { code:"E25", stdLabel:"E25", fieldLabel:"무나사 E25 (G22급)",    id:23.0, od:25.4, thick:1.2 },
        { code:"E31", stdLabel:"E31", fieldLabel:"무나사 E31 (G28급)",    id:29.0, od:31.8, thick:1.4 },
        { code:"E39", stdLabel:"E39", fieldLabel:"무나사 E39 (G36급)",    id:35.3, od:38.1, thick:1.4 },
        { code:"E51", stdLabel:"E51", fieldLabel:"무나사 E51 (G42~54급)", id:48.0, od:50.8, thick:1.4 },
        { code:"E63", stdLabel:"E63", fieldLabel:"무나사 E63 (G54급)",    id:60.3, od:63.5, thick:1.6 },
        { code:"E75", stdLabel:"E75", fieldLabel:"무나사 E75 (G70급)",    id:72.6, od:76.2, thick:1.8 }
      ]
    },
    HI_VE: {
      optLabel: "HI관 · PVC관 (HI-VE / VE)",
      standard: "KS C 8431",
      stdTitle: "경질 비닐관 (HI-VE / VE)",
      fieldTitle: "HI관 · PVC관",
      group: "resin",
      isResin: true,
      undergroundOnly: false,
      rangeHint: "호칭 14~100 (표 7-3 기준 내경 · HI16=18mm, HI54=51mm) · 이중 천장 금지",
      fillRuleText: "관내 단면적 1/3(33.3%) 이하 · 가이드북 표 7-5 병행",
      kecRule: "이중 천장(반자 속)에는 사용할 수 없습니다. 무거운 물건이나 충격·고온을 피하고, 관이 처지지 않게 1.5m 이하 간격으로 고정합니다.",
      sizes: [
        { code:"14",  stdLabel:"HI-VE 14",  fieldLabel:"HI관 14",            id:14.0,  od:18.0,  thick:2.0 },
        { code:"16",  stdLabel:"HI-VE 16",  fieldLabel:"HI관 16 (1/2\"급)",  id:18.0,  od:22.0,  thick:2.0 },
        { code:"22",  stdLabel:"HI-VE 22",  fieldLabel:"HI관 22 (3/4\"급)",  id:22.0,  od:26.0,  thick:2.0 },
        { code:"28",  stdLabel:"HI-VE 28",  fieldLabel:"HI관 28 (1\"급)",    id:28.0,  od:34.0,  thick:3.0 },
        { code:"36",  stdLabel:"HI-VE 36",  fieldLabel:"HI관 36 (1-1/4\"급)",id:35.0,  od:42.0,  thick:3.5 },
        { code:"42",  stdLabel:"HI-VE 42",  fieldLabel:"HI관 42 (1-1/2\"급)",id:40.0,  od:48.0,  thick:4.0 },
        { code:"54",  stdLabel:"HI-VE 54",  fieldLabel:"HI관 54 (2\"급)",    id:51.0,  od:60.0,  thick:4.5 },
        { code:"70",  stdLabel:"HI-VE 70",  fieldLabel:"HI관 70 (2-1/2\"급)",id:67.0,  od:76.0,  thick:4.5 },
        { code:"82",  stdLabel:"HI-VE 82",  fieldLabel:"HI관 82 (3\"급)",    id:77.0,  od:89.0,  thick:5.9 },
        { code:"100", stdLabel:"HI-VE 100", fieldLabel:"HI관 100 (4\"급)",   id:101.0, od:114.0, thick:6.5 }
      ]
    },
    CD: {
      optLabel: "CD관 (CD)",
      standard: "KS C 8454",
      stdTitle: "합성수지 가요전선관 (CD)",
      fieldTitle: "CD관",
      group: "resin",
      isResin: true,
      undergroundOnly: false,
      rangeHint: "호칭 14~42 (표 7-3 기준 내경) · 콘크리트 직접 매입 원칙 (이중 천장·단열벽 불가)",
      fillRuleText: "관내 단면적 1/3(33.3%) 이하 · 가이드북 표 7-4 병행",
      kecRule: "콘크리트에 직접 묻어 쓰는 전용 관입니다. 이중 천장과 단열벽 속에는 쓸 수 없고, 실내 노출 시에는 불연 마감재나 전용 불연관 안에 넣어야 합니다.",
      sizes: [
        { code:"14", stdLabel:"CD 14", fieldLabel:"CD관 14", id:14.0, od:19.0, thick:null },
        { code:"16", stdLabel:"CD 16", fieldLabel:"CD관 16", id:16.0, od:21.0, thick:null },
        { code:"18", stdLabel:"CD 18", fieldLabel:"CD관 18", id:18.0, od:23.0, thick:null },
        { code:"22", stdLabel:"CD 22", fieldLabel:"CD관 22", id:22.0, od:27.5, thick:null },
        { code:"28", stdLabel:"CD 28", fieldLabel:"CD관 28", id:28.0, od:34.0, thick:null },
        { code:"36", stdLabel:"CD 36", fieldLabel:"CD관 36", id:36.0, od:42.0, thick:null },
        { code:"42", stdLabel:"CD 42", fieldLabel:"CD관 42", id:42.0, od:48.0, thick:null }
      ]
    },
    PF: {
      optLabel: "난연 CD관 (PF)",
      standard: "KS C 8454",
      stdTitle: "난연 합성수지 가요관 (PF)",
      fieldTitle: "난연 CD관",
      group: "resin",
      isResin: true,
      undergroundOnly: false,
      rangeHint: "호칭 14~42 (표 7-3 기준 내경) · 난연 합성수지 가요 배관 (이중 천장 금지)",
      fillRuleText: "관내 단면적 1/3(33.3%) 이하",
      kecRule: "불이 잘 붙지 않는 난연 합성수지관이지만 이중 천장(반자 속)에는 사용할 수 없습니다. 열원 근처와 외부 충격이 닿는 곳은 보호 시공합니다.",
      sizes: [
        { code:"14", stdLabel:"PF 14", fieldLabel:"난연 CD 14 (PF)", id:14.0, od:21.5, thick:null },
        { code:"16", stdLabel:"PF 16", fieldLabel:"난연 CD 16 (PF)", id:16.0, od:23.0, thick:null },
        { code:"18", stdLabel:"PF 18", fieldLabel:"난연 CD 18 (PF)", id:18.0, od:25.5, thick:null },
        { code:"22", stdLabel:"PF 22", fieldLabel:"난연 CD 22 (PF)", id:22.0, od:30.5, thick:null },
        { code:"28", stdLabel:"PF 28", fieldLabel:"난연 CD 28 (PF)", id:28.0, od:36.5, thick:null },
        { code:"36", stdLabel:"PF 36", fieldLabel:"난연 CD 36 (PF)", id:36.0, od:45.5, thick:null },
        { code:"42", stdLabel:"PF 42", fieldLabel:"난연 CD 42 (PF)", id:42.0, od:52.0, thick:null }
      ]
    },
    FLEX1: {
      optLabel: "후렉시블 (1종 가요관)",
      standard: "KS C 8422",
      stdTitle: "1종 금속제 가요전선관",
      fieldTitle: "후렉시블 (1종)",
      group: "flex",
      isResin: false,
      undergroundOnly: false,
      rangeHint: "호칭 10~104 (최소 안지름 9.7~101.6mm) · 이중 천장·은폐(충격 無) 및 전개 장소 (현장 보편)",
      fillRuleText: "관내 1/3 이하 권장 (KS C 8422 표 2 최소 안지름)",
      kecRule: "눈에 보이거나 점검할 수 있는 곳과 충격 우려가 없는 이중 천장·은폐 장소에 쓸 수 있습니다. 물기 있는 곳은 비닐피복 제품을 쓰고, 관 길이가 4m를 넘으면 2.5㎟ 이상 나연동선을 관 전체에 넣어 양끝을 연결합니다.",
      sizes: [
        { code:"10",  stdLabel:"1종 10",  fieldLabel:"후렉시블 10",          id:9.7,   od:13.1,  thick:null },
        { code:"12",  stdLabel:"1종 12",  fieldLabel:"후렉시블 12",          id:12.2,  od:15.3,  thick:null },
        { code:"16",  stdLabel:"1종 16",  fieldLabel:"후렉시블 16 (1/2\")",  id:15.8,  od:19.1,  thick:null },
        { code:"22",  stdLabel:"1종 22",  fieldLabel:"후렉시블 22 (3/4\")",  id:20.8,  od:24.1,  thick:null },
        { code:"28",  stdLabel:"1종 28",  fieldLabel:"후렉시블 28 (1\")",    id:26.4,  od:30.8,  thick:null },
        { code:"36",  stdLabel:"1종 36",  fieldLabel:"후렉시블 36 (1-1/4\")",id:35.0,  od:39.0,  thick:null },
        { code:"42",  stdLabel:"1종 42",  fieldLabel:"후렉시블 42 (1-1/2\")",id:40.0,  od:44.8,  thick:null },
        { code:"54",  stdLabel:"1종 54",  fieldLabel:"후렉시블 54 (2\")",    id:51.3,  od:56.0,  thick:null },
        { code:"70",  stdLabel:"1종 70",  fieldLabel:"후렉시블 70 (2-1/2\")",id:62.9,  od:69.0,  thick:null },
        { code:"82",  stdLabel:"1종 82",  fieldLabel:"후렉시블 82 (3\")",    id:77.9,  od:84.7,  thick:null },
        { code:"92",  stdLabel:"1종 92",  fieldLabel:"후렉시블 92 (3-1/2\")",id:88.9,  od:95.3,  thick:null },
        { code:"104", stdLabel:"1종 104", fieldLabel:"후렉시블 104 (4\")",   id:101.6, od:108.6, thick:null }
      ]
    },
    FLEX2: {
      optLabel: "방수 후렉시블 · 프리까 (2종 가요관)",
      standard: "KS C 8422",
      stdTitle: "2종 금속제 가요전선관",
      fieldTitle: "방수 후렉시블 · 프리까",
      group: "flex",
      isResin: false,
      undergroundOnly: false,
      rangeHint: "호칭 10~101 (표 3 최소 안지름 9.2~100.2mm · 24≈G22급) · KEC 원칙 가요관",
      fillRuleText: "관내 1/3 이하 권장 · 가이드북 표 7-8 병행",
      kecRule: "강도가 높은 금속 가요전선관입니다. 길이가 4m를 넘으면 관로 접지 연결을 확인하고, 물기나 옥외 노출 구간은 비닐피복 2종관과 방수 커넥터를 사용합니다.",
      sizes: [
        { code:"10",  stdLabel:"2종 10",  fieldLabel:"프리까 10",                        id:9.2,   od:13.3,  thick:null },
        { code:"12",  stdLabel:"2종 12",  fieldLabel:"프리까 12",                        id:11.4,  od:16.1,  thick:null },
        { code:"15",  stdLabel:"2종 15",  fieldLabel:"방수 후렉시블 15 (C19·G16급)",      id:14.1,  od:19.0,  thick:null },
        { code:"17",  stdLabel:"2종 17",  fieldLabel:"방수 후렉시블 17 (G16급 · 1/2\")",  id:16.6,  od:21.5,  thick:null },
        { code:"24",  stdLabel:"2종 24",  fieldLabel:"방수 후렉시블 24 (G22·C25급)",      id:23.8,  od:28.8,  thick:null },
        { code:"30",  stdLabel:"2종 30",  fieldLabel:"방수 후렉시블 30 (G28·C31급)",      id:29.3,  od:34.9,  thick:null },
        { code:"38",  stdLabel:"2종 38",  fieldLabel:"방수 후렉시블 38 (G36·C39급)",      id:37.1,  od:42.9,  thick:null },
        { code:"50",  stdLabel:"2종 50",  fieldLabel:"방수 후렉시블 50 (G42·C51급)",      id:49.1,  od:54.9,  thick:null },
        { code:"63",  stdLabel:"2종 63",  fieldLabel:"방수 후렉시블 63 (G54·C63급)",      id:62.6,  od:69.1,  thick:null },
        { code:"76",  stdLabel:"2종 76",  fieldLabel:"방수 후렉시블 76 (G70·C75급)",      id:76.0,  od:82.9,  thick:null },
        { code:"83",  stdLabel:"2종 83",  fieldLabel:"방수 후렉시블 83 (G82급 · 3\")",    id:81.0,  od:88.1,  thick:null },
        { code:"101", stdLabel:"2종 101", fieldLabel:"방수 후렉시블 101 (G104급 · 4\")",  id:100.2, od:107.3, thick:null }
      ]
    },
    ELP: {
      optLabel: "ELP관 (FEP)",
      standard: "KS C 8455",
      stdTitle: "파상형 경질 폴리에틸렌관 (FEP)",
      fieldTitle: "ELP관",
      group: "ug",
      isResin: true,
      undergroundOnly: true,
      rangeHint: "호칭 30~200 (내경 기준) · 지중 관로식(D1) 매설 전용",
      fillRuleText: "관내 단면적 1/3(33.3%) 이하 (KEC 시공 가이드북 권고)",
      kecRule: "땅속 관로 매설 전용 관입니다. 차량 등 무거운 하중이 지나가는 곳은 1.0m 이상, 일반 구간은 0.6m 이상 깊이로 묻고, 케이블 1줄을 넣을 때는 관 안지름이 케이블 외경의 1.5배 이상인지 함께 확인합니다.",
      sizes: [
        { code:"30",  stdLabel:"FEP 30",  fieldLabel:"ELP 30",  id:30.0,  od:40.0,  thick:null },
        { code:"40",  stdLabel:"FEP 40",  fieldLabel:"ELP 40",  id:40.0,  od:53.5,  thick:null },
        { code:"50",  stdLabel:"FEP 50",  fieldLabel:"ELP 50",  id:50.0,  od:64.5,  thick:null },
        { code:"65",  stdLabel:"FEP 65",  fieldLabel:"ELP 65",  id:65.0,  od:84.5,  thick:null },
        { code:"80",  stdLabel:"FEP 80",  fieldLabel:"ELP 80",  id:80.0,  od:105.0, thick:null },
        { code:"100", stdLabel:"FEP 100", fieldLabel:"ELP 100", id:100.0, od:130.0, thick:null },
        { code:"125", stdLabel:"FEP 125", fieldLabel:"ELP 125", id:125.0, od:160.0, thick:null },
        { code:"150", stdLabel:"FEP 150", fieldLabel:"ELP 150", id:150.0, od:188.0, thick:null },
        { code:"175", stdLabel:"FEP 175", fieldLabel:"ELP 175", id:175.0, od:230.0, thick:null },
        { code:"200", stdLabel:"FEP 200", fieldLabel:"ELP 200", id:200.0, od:260.0, thick:null }
      ]
    }
  },
  // KEC 시공 가이드북 굵기 선정표 (450/750V 비닐절연전선 · HFIX, 접지선 포함 1~10본 최소 관 호칭)
  // 1/3 면적 계산과 가이드북 표 중 더 큰(안전측) 관경을 적용한다.
  conduitGuideTables: {
    CD: {
      tableName: "표 7-4",
      rows: {
        1.5: ["14","14","14","14","16","16","22","22","22","22"],
        2.5: ["14","14","14","16","22","22","22","22","28","28"],
        4:   ["14","14","16","22","22","22","28","28","28","28"],
        6:   ["14","16","16","22","22","22","28","28","28","36"],
        10:  ["14","22","22","28","28","36","36","36","36","42"],
        16:  ["14","22","28","28","36","36","42","42",null,null],
        25:  ["16","28","36","36","42",null,null,null,null,null],
        35:  ["22","36","36",null,null,null,null,null,null,null],
        50:  ["28","42",null,null,null,null,null,null,null,null],
        70:  ["28","42",null,null,null,null,null,null,null,null],
        95:  ["36",null,null,null,null,null,null,null,null,null]
      }
    },
    HI_VE: {
      tableName: "표 7-5",
      rows: {
        1.5: ["14","14","14","16","16","22","22","22","28","28"],
        2.5: ["14","14","16","16","22","22","22","28","28","28"],
        4:   ["14","16","16","16","22","22","28","28","28","28"],
        6:   ["14","16","22","22","22","28","28","28","36","36"],
        10:  ["14","16","22","28","28","36","36","36","42","42"],
        16:  ["14","22","28","28","36","36","42","42","54","54"],
        25:  ["16","28","36","36","42","54","54","54","70","70"],
        35:  ["22","28","36","42","54","54","54","70","70","70"],
        50:  ["28","36","42","54","54","70","70","70","82","82"],
        70:  ["28","42","54","70","70","70","82","82",null,null],
        95:  ["36","54","70","70","82","82",null,null,null,null],
        120: ["36","54","70","70","82",null,null,null,null,null],
        150: ["42","70","70","82",null,null,null,null,null,null],
        185: ["42","70","82",null,null,null,null,null,null,null]
      }
    },
    G: {
      tableName: "표 7-7",
      rows: {
        1.5: ["G16","G16","G16","G16","G22","G22","G22","G22","G28","G28"],
        2.5: ["G16","G16","G16","G16","G22","G22","G22","G28","G28","G28"],
        4:   ["G16","G16","G16","G22","G22","G22","G28","G28","G28","G36"],
        6:   ["G16","G16","G22","G22","G22","G28","G28","G28","G36","G36"],
        10:  ["G16","G22","G22","G28","G28","G36","G36","G36","G42","G42"],
        16:  ["G16","G22","G28","G28","G36","G36","G36","G42","G42","G54"],
        25:  ["G22","G28","G36","G36","G42","G42","G54","G54","G54","G54"],
        35:  ["G22","G28","G36","G42","G54","G54","G54","G70","G70","G70"],
        50:  ["G28","G36","G42","G54","G54","G70","G70","G70","G70","G82"],
        70:  ["G28","G42","G54","G54","G70","G70","G70","G82","G82","G82"],
        95:  ["G36","G54","G54","G70","G70","G82","G82","G92","G92","G104"],
        120: ["G36","G54","G70","G70","G82","G82","G92","G104",null,null],
        150: ["G36","G70","G70","G82","G92","G92","G104","G104",null,null],
        185: ["G42","G70","G82","G92","G92","G104",null,null,null,null],
        240: ["G54","G82","G82","G104","G104",null,null,null,null,null]
      }
    },
    FLEX2: {
      tableName: "표 7-8",
      rows: {
        1.5: ["10","15","15","17","17","24","24","24","24","24"],
        2.5: ["10","15","17","17","24","24","24","24","30","30"],
        4:   ["10","15","17","24","24","24","24","30","30","30"],
        6:   ["12","15","17","24","24","24","30","30","30","38"],
        10:  ["15","24","24","30","30","38","38","38","38","50"],
        16:  ["15","24","24","30","38","38","38","50","50","50"],
        25:  ["24","30","38","38","50","50","50","50","63","63"],
        35:  ["24","38","38","50","50","50","63","63","63","63"],
        50:  ["24","38","50","50","63","63","63","76","76","76"],
        70:  ["30","50","50","63","63","76","76","76","83","101"],
        95:  ["38","50","63","63","76","76","83","101","101","101"],
        120: ["38","63","63","76","76","83","101","101",null,null],
        150: ["38","63","76","101","101","101",null,null,null,null],
        185: ["50","76","76","101","101","101",null,null,null,null], // 가이드북 표 7-8 원문 2본 "70"은 KS C 8422 미존재 호칭으로 "76" 유지
        240: ["50","76","101","101",null,null,null,null,null,null]
      }
    }
  },
  normalizeConduitKey(k) {
    if (k === "metal") return "G";
    if (k === "pvc") return "HI_VE";
    if (k === "flex") return "FLEX2";
    return this.conduits[k] ? k : "G";
  },
  glossary: [
    ['"기계가 몇 암페어(A)나 먹어?"','설계전류 (IB)','모터나 조명이 정상 운전할 때 평상시 끌어 쓰는 실제 전류'],
    ['"차단기 몇짜리 달 거야?"','정격전류 (In)','차단기 앞면에 적힌 숫자 (20A, 32A, 50A, 63A...)'],
    ['"선 몇 스퀘어 깔아? 불 안 나?"','허용전류 (IZ)','전선 피복이 녹거나 타지 않고 연속 버틸 수 있는 체력 한계선'],
    ['"사고 나면 차단기가 몇 A에 떨어져?"','규약동작전류 (I2)','규약시간(63A 이하 1시간 · 63A 초과 2시간) 안에 반드시 떨어지는 전류 (MCCB 1.3×In, MCB 1.45×In)'],
    ['"파이프야, 트레이야, 단열벽이야?"','공사방법 (A1~F)','열이 얼마나 잘 빠져나가는지 나누는 시공 조건'],
    ['"뜨겁고 선을 묶어가면?"','보정계수','더위·다회로 뭉침 때문에 줄어드는 전선 체력을 깎아 주는 계수'],
    ['"저 끝에 100m나 먼데 힘 딸리지?"','전압 강하 (e)','전선 저항으로 말단 전압이 떨어지는 현상 (저압 3·5%, 고압 6·8%)'],
    ['"선이 타기 전에 차단기가 떨어져야지!"','보호협조','IB ≤ In ≤ IZ 및 I2 ≤ 1.45×IZ (기계 < 차단기 < 전선 체력)'],
    ['"땅에 박으면 몇 옴 나와야 해?"','접지저항 (Ra)','TT 계통에서 Ra × IΔn ≤ 50V를 만족해야 감전을 막음 (100Ω 권장)']
  ]
};

// ============================================================================
// PURE CALCULATION ENGINE (Used by UI, PDF Report & 16-Item Self Verification)
// ============================================================================
function isSinglePhase(phase) { return phase === "single2w" || phase === "single3w"; }

function calcKwToAmp(kw, phase, pf = 0.85, eff = 0.90) {
  const k = Math.max(0.1, Number(kw) || 0.1);
  const p = (Number(pf) > 0 && Number(pf) <= 1) ? Number(pf) : 0.85;
  const e = (Number(eff) > 0 && Number(eff) <= 1) ? Number(eff) : 0.90;
  const est = isSinglePhase(phase)
    ? (k * 1000) / (220 * p * e)
    : (k * 1000) / (Math.sqrt(3) * 380 * p * e);
  return Math.max(0.5, Number(est.toFixed(1)));
}

function calcTransformerSc(kva, zPct, phase) {
  const ptKva = Math.max(10, Number(kva) || 500);
  const z = Math.max(1, Number(zPct) || KEC_DATA.defaultTrZ(ptKva));
  const isSingle = isSinglePhase(phase);
  // 3상 4선식도 3상 대칭 단락전류(Isc) 산정 시에는 선간전압(380V)을 적용
  const vLine = isSingle ? 220 : 380;
  const itA = isSingle
    ? (ptKva * 1000) / vLine
    : (ptKva * 1000) / (Math.sqrt(3) * vLine);
  const iscA = (100 / z) * itA;
  const iscKA = Number((iscA / 1000).toFixed(2));
  const psMVA = Number(((100 / z) * (ptKva / 1000)).toFixed(2));
  const recIcu = KEC_DATA.icuRatings.find(r => r >= iscKA) || null;
  const minZ = KEC_DATA.defaultTrZ(ptKva);
  return {
    kva: ptKva,
    zPct: Number(z.toFixed(2)),
    minZ,
    isSingle,
    vLine,
    itA: Number(itA.toFixed(1)),
    iscA: Math.round(iscA),
    iscKA,
    psMVA,
    recIcu
  };
}

function getRecommendedConduit(placeKey, ceiling) {
  if (placeKey === "ground_duct") return "ELP";
  if (placeKey === "wall_conduit" || placeKey === "insulated_wall") {
    return ceiling ? "FLEX1" : "HI_VE";
  }
  return "G";
}


/* === #7 전선 자재 DB (내장 기본본 + 외부 db/wire.json Fail-safe 검증 갱신) === */
const KEC_WIRE_DB_SCHEMA_MAJOR = "1";
const WIRE_BLOCK_FALLBACK = {
  VVF_MULTI: 10, TFR3_MULTI: 50, NFR3_MULTI: 50,
  CVV_MULTI: 16, FCVV_MULTI: 16, HFCCO_MULTI: 16,
  VCT_MULTI: 120, PNCT_MULTI: 185
};
const KEC_WIRE_DB_EMBEDDED = {"_meta":{"schema_version":"1.0","updated_at":"2026-12-24","owner":"Spring(용국)","single_source_of_truth":"repo db/wire.json (index.html 내장 KEC_WIRE_DB_EMBEDDED 동기화)","sizes":[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300],"availability_tier_values":{"stock":"상시 시판(시중 재고)","order":"주문제작·희귀(수배 필요)","verify":"근거 부족(추가 조사 전 차단 금지)","blocked":"미생산·미확인(차단)"},"usage_stat_basis_values":{"confirmed_stat":"공공조달 통계 직접 확인","proxy_stat":"유사 품목 통계 대리 지표","estimate":"통계 미확인·카탈로그/실무 추정"},"usage_stat_snapshot":{"FCV":{"name":"난연전력케이블(세부품명 2612162909)","suppliers":311,"orders":2834,"amount":"32억원","median_unit":"4,600원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612162909","grade":"confirmed_stat","agencies":741,"checked_at":"2026-12-24 16:05 KST","rank_in_1044":339,"limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외"},"CVV":{"name":"제어케이블(2612160301)","suppliers":91,"orders":275,"amount":"2억원","median_unit":"2,640원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612160301","grade":"confirmed_stat","agencies":149,"checked_at":"2026-12-24 16:05 KST","rank_in_1044":371,"limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외"},"KIV":{"name":"450/750V 일반용유연성단심비닐절연전선(2612152408)","suppliers":142,"orders":614,"amount":"2억원","median_unit":"2,150원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612152408","grade":"proxy_stat","agencies":262,"checked_at":"2026-12-24 16:05 KST","rank_in_1044":357,"limitation":"대리 지표(KIV류 유연성 단심 PVC) — HFIX(저독성난연 2612162902)는 종합쇼핑몰 미수록·나라장터 총액계약은 고압 위주라 저압 HFIX 직접 실적 통계 아님"},"FGV":{"name":"난연접지용비닐절연전선(2612152405)","suppliers":227,"orders":1397,"amount":"2억원","median_unit":"2,050원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612152405","grade":"confirmed_stat","agencies":417,"checked_at":"2026-12-24 16:05 KST","rank_in_1044":345,"limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외"}},"stat_limits":"조달청 종합쇼핑몰 최근 1년(2026-12-24 16:05 KST 시프티드 live 집계) 세부품명 단위. 민간 현장 물량 제외. HFIX·HFCO(2612162902)·VCT(2612161321)·PNCT·TFR/NFR 계열(26121640)은 종합쇼핑몰 최근 1년 미수록(404)으로 단독 통계 없음.","main_ledger_file":"work/kec-change-ledger.md","main_ledger_rule":"메인 장부(work/kec-change-ledger.md)에는 번호·커밋·내용·관련 법령/규정·변환 전후·검증 결과만 기록하고, 전선 세부 규격·외경·대안 수치는 이 파일을 참조(참조: db/wire.json #<code>)로만 링크한다. 두 파일을 섞지 않는다.","human_view":"db/wire.json (JSON 단일 원본)","related":{"ledger":"work/kec-change-ledger.md #7","image_links":"GUIDE_MEDIA / 블로그 wire-01..21"},"availability_tier_note":"availability_tier는 최소 굵기 기준 대표 등급(stock/order/verify). 굵기별 판정은 size_limits·block_from_sq를 사용한다.","verified_at":"2026-12-24 16:05 KST","verification_method":"공개 제조사 카탈로그·KS/KC 인증 현황·조달 통계를 감독이 직접 대조. 확인 일시는 감독 확정 시각(2026-12-23 16:53 KST). 통계 스냅샷 기준일은 usage_stat_snapshot.rows[].as_of(2026-12-21~22).","storage":{"repo":"yonggook/kec-calculator","ssot_path":"db/wire.json","human_view_path":"db/wire.json","fallback":"index.html 내 KEC_WIRE_DB_EMBEDDED(빌드 시 이 파일 인라인) + WIRE_BLOCK_FALLBACK(8종 차단 경계). 외부 fetch는 1.5초 타임아웃·스키마 검증·최신 verified_at 통과 시에만 덮어씀"}},"cables":[{"code":"HFIX","name":"HFIX (저독성 난연전선 · 450/750V)","short_name":"HFIX","media_key":"HFIX","blog_wire_id":"wire-01","insulation":"XLPE(저독성 난연)","ks_standard":"KS C 3341 / KS C IEC 60227-3(01)","voltage":"450/750V","core_type":"single","core_counts":[1],"min_sq":1.5,"max_stock_sq":10,"max_order_sq":300,"max_any_sq":300,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"옥내 배선·전선관","allow_underground":false,"allow_direct_tray":false,"flame_retardant":true,"od_table_ref":"wireOD.single","availability_note":"단선 1.5~4, 연선 1.5~10, 16~300 원형압축연선","source_urls":"http://seoulcable.co.kr/qm/certificate02.php · https://www.dcord.com/product/cor/vin/vinyl.htm (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db HFIX)","alternatives":[],"alternatives_note":null,"basis":["KS C 3341 / KS C IEC 60227-3(01) 1.5~300㎟","단선 1.5~4, 연선 1.5~10, 원형압축 16~300"],"limitation":"16~300㎟는 제조사별 원형압축연선 생산·재고 확인 필요","evidence_urls":["http://seoulcable.co.kr/qm/certificate02.php","https://www.dcord.com/product/cor/vin/vinyl.htm"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-01"},{"code":"PVC_WIRE","name":"450/750V 비닐절연전선 (구 IV·HIV)","short_name":"비닐절연전선","media_key":"PVC_WIRE","blog_wire_id":"wire-02","insulation":"PVC","ks_standard":"KS C IEC 60227-3 (01=IV, 07=HIV)","voltage":"450/750V","core_type":"single","core_counts":[1],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":400,"max_any_sq":400,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"옥내 단심 배선(구형)","allow_underground":false,"allow_direct_tray":false,"flame_retardant":false,"od_table_ref":"wireOD.single","availability_note":"IV 1.5~400. HIV(60227 IEC 07)는 0.5~2.5만 — 계산기 표기 'IV·HIV' 혼용 주의","source_urls":"http://seoulcable.co.kr/qm/certificate02.php · https://www.dcord.com/product/cor/vin/vinyl.htm · http://ww.koryocable.co.kr/default/quality/quality04.php?sub=03 (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db PVC_WIRE)","alternatives":[],"alternatives_note":null,"basis":["IV(60227 IEC 01) 1.5~400㎟ · HIV(60227 IEC 07) 0.5~2.5㎟"],"limitation":"3~4㎟ 이상 HIV 존재 여부 확인 안 됨(표준·인증상 2.5㎟ 상한)","evidence_urls":["http://seoulcable.co.kr/qm/certificate02.php","https://www.dcord.com/product/cor/vin/vinyl.htm","http://ww.koryocable.co.kr/default/quality/quality04.php?sub=03"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-02"},{"code":"KIV","name":"KIV (기기배선용 비닐절연전선 · 연선)","short_name":"KIV","media_key":"KIV","blog_wire_id":"wire-03","insulation":"PVC(5등급 연선)","ks_standard":"KS C IEC 60227-3 (60227 KS IEC 02)","voltage":"450/750V","core_type":"single","core_counts":[1],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":300,"max_any_sq":300,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"판넬·기기 내부 배선","allow_underground":false,"allow_direct_tray":false,"flame_retardant":false,"od_table_ref":"wireOD.single","availability_note":"0.5~1.0은 VSF(60227 IEC 06)로 별도","source_urls":"https://www.dcord.com/product/cor/vin/kiv.htm · https://www.kiseong.co.kr/product/pro01_01.html · https://www.yhcable.co.kr/kiv (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db KIV)","alternatives":[],"alternatives_note":null,"basis":["60227 KS IEC 02 · 1.5~300㎟(5등급 연선)","0.5~1.0㎟은 VSF(60227 IEC 06) 별도"],"limitation":"300㎟ 초과(400㎟ 등) 취급 여부 미확인","evidence_urls":["https://www.dcord.com/product/cor/vin/kiv.htm","https://www.kiseong.co.kr/product/pro01_01.html","https://www.yhcable.co.kr/kiv"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-03"},{"code":"FCV_MULTI","name":"F-CV / TFR-CV 난연 전력 다심케이블","short_name":"F-CV/TFR-CV","media_key":"FCV_MULTI","blog_wire_id":"wire-04","insulation":"XLPE","ks_standard":"KS C IEC 60502-1 (TFR-CV는 단체표준 SPS-KWS 등)","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":300,"max_any_sq":300,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"간선·동력 전력","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.multi3/multi4","availability_note":"2·3·4심 1.5~300, 상시 시판","source_urls":"https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf · http://daeshincable.com/quality/certification3/ (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db FCV_MULTI)","alternatives":[],"alternatives_note":null,"basis":["KS C IEC 60502-1 · 2·3·4심 1.5~300㎟"],"limitation":"5심 이상 F-CV 다심은 이번 조사에서 확인 안 함(통상 2~4심)","evidence_urls":["https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf","http://daeshincable.com/quality/certification3/"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-04"},{"code":"FCV_SINGLE","name":"F-CV / TFR-CV 난연 전력 단심케이블","short_name":"F-CV 단심","media_key":"FCV_SINGLE","blog_wire_id":"wire-05","insulation":"XLPE","ks_standard":"KS C IEC 60502-1","voltage":"0.6/1kV","core_type":"single_cable","core_counts":[1],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":630,"max_any_sq":630,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"간선·동력(단심)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.singleCable","availability_note":"단심 1.5~630(계산기 범위 300)","source_urls":"https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf · http://daeshincable.com/quality/certification3/ (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db FCV_SINGLE)","alternatives":[],"alternatives_note":null,"basis":["KS C IEC 60502-1 · 단심 1.5~630㎟(계산기 300까지)"],"limitation":"계산기 범위 300㎟까지 검증, 400·500·630은 카탈로그 확인","evidence_urls":["https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf","http://daeshincable.com/quality/certification3/"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-05"},{"code":"CV_MULTI","name":"CV 일반 전력 다심케이블 (비난연)","short_name":"CV 다심","media_key":"CV_MULTI","blog_wire_id":"wire-06","insulation":"XLPE","ks_standard":"KS C IEC 60502-1","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":300,"max_any_sq":300,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"전력(비난연)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":false,"od_table_ref":"wireOD.multi3/multi4","availability_note":"비난연(트레이 불가). 2~4심 1.5~300 카탈로그","source_urls":"http://prokcssmedia.blob.core.windows.net/sys-master-images/hd7/h17/9213986701342/Catalogue(Koryo%20Cable).compressed.pdf · http://www.drcable.co.kr/product2_1/327 · http://daeshincable.com/quality/certification3/ (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db CV_MULTI)","alternatives":[],"alternatives_note":null,"basis":["KS C IEC 60502-1 · 2~4심 1.5~300㎟ 카탈로그"],"limitation":"대신전선 KS 인증은 1.5~10로 좁음 — 제조사별 인증 범위 차이 있음","evidence_urls":["http://prokcssmedia.blob.core.windows.net/sys-master-images/hd7/h17/9213986701342/Catalogue(Koryo%20Cable).compressed.pdf","http://www.drcable.co.kr/product2_1/327","http://daeshincable.com/quality/certification3/"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-06"},{"code":"CV_SINGLE","name":"CV 일반 전력 단심케이블 (비난연)","short_name":"CV 단심","media_key":"CV_SINGLE","blog_wire_id":"wire-07","insulation":"XLPE","ks_standard":"KS C IEC 60502-1","voltage":"0.6/1kV","core_type":"single_cable","core_counts":[1],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":630,"max_any_sq":630,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"전력(비난연·단심)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":false,"od_table_ref":"wireOD.singleCable","availability_note":"단심 1.5~630","source_urls":"http://daeshincable.com/quality/certification3/ · https://www.hanmicable.com/ko/ (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db CV_SINGLE)","alternatives":[],"alternatives_note":null,"basis":["KS C IEC 60502-1 · 단심 1.5~630㎟"],"limitation":"계산기 범위 300㎟까지 검증","evidence_urls":["http://daeshincable.com/quality/certification3/","https://www.hanmicable.com/ko/"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-07"},{"code":"FVV_MULTI","name":"F-VV / TFR-VV 난연 비닐외장 다심케이블","short_name":"F-VV","media_key":"FVV_MULTI","blog_wire_id":"wire-08","insulation":"PVC(난연)","ks_standard":"단체표준/확인 필요","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4],"min_sq":1.5,"max_stock_sq":6,"max_order_sq":null,"max_any_sq":null,"availability_tier":"verify","size_limits":[],"block_from_sq":null,"usage_category":"전력(난연 비닐)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.multi3/multi4","availability_note":"확인 한계: 명성전선 KC 파생모델 TFR-VV 2C-4C×1.5~6만 확인. 8~300 근거 미확인 → 추가 조사 전 차단 금지","source_urls":"https://pairfacto.com/factories/8ded52ae-%EB%AA%85%EC%84%B1%EC%A0%84%EC%84%A0 (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db FVV_MULTI)","alternatives":[],"alternatives_note":null,"basis":["명성전선 KC 파생모델 TFR-VV 2C-4C×1.5~6㎟만 확인"],"limitation":"8~300㎟ 근거 미확인, 'F-VV' 별도 표기 제품 확인 안 됨 → 차단 금지(verify)","evidence_urls":["https://pairfacto.com/factories/8ded52ae-%EB%AA%85%EC%84%B1%EC%A0%84%EC%84%A0"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-08"},{"code":"VV_MULTI","name":"VV 일반 비닐외장 다심케이블 (비난연)","short_name":"VV 다심","media_key":"VV_MULTI","blog_wire_id":"wire-09","insulation":"PVC","ks_standard":"KS C IEC 60502-1","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":300,"max_any_sq":300,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"전력(비난연)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":false,"od_table_ref":"wireOD.multi3/multi4","availability_note":"비난연. 고려전선 카탈로그 2심 1.5~300. 제조사별 KS 인증 범위는 1.5~10로 좁은 곳도 있음","source_urls":"http://prokcssmedia.blob.core.windows.net/sys-master-images/hd7/h17/9213986701342/Catalogue(Koryo%20Cable).compressed.pdf · http://www.drcable.co.kr/product2_1/327 · http://daeshincable.com/quality/certification3/ (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db VV_MULTI)","alternatives":[],"alternatives_note":null,"basis":["KS C IEC 60502-1 · 2~4심 1.5~300㎟(고려전선 카탈로그·대륭전선)"],"limitation":"제조사별 KS 인증 범위 1.5~10(대신전선) vs 카탈로그 300 — 인증 범위 차이","evidence_urls":["http://prokcssmedia.blob.core.windows.net/sys-master-images/hd7/h17/9213986701342/Catalogue(Koryo%20Cable).compressed.pdf","http://www.drcable.co.kr/product2_1/327","http://daeshincable.com/quality/certification3/"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-09"},{"code":"VVF_MULTI","name":"VVF (로맥스) 평형 비닐외장 케이블","short_name":"VVF(로맥스)","media_key":"VVF_MULTI","blog_wire_id":"wire-10","insulation":"PVC","ks_standard":"국내 평형 VVF 단체·안전인증 기준(KS 표준번호 미확인)","voltage":"600V(450/750V급)","core_type":"multi","core_counts":[2,3],"min_sq":1.5,"max_stock_sq":4,"max_order_sq":6,"max_any_sq":6,"availability_tier":"stock","size_limits":[{"from_sq":1.5,"to_sq":4,"tier":"stock"},{"from_sq":6,"to_sq":6,"tier":"order"},{"from_sq":10,"to_sq":300,"tier":"blocked"}],"block_from_sq":10,"usage_category":"옥내 고정 소용량 배선","allow_underground":false,"allow_direct_tray":false,"flame_retardant":false,"od_table_ref":"wireOD.multi3/multi4","availability_note":"상시 1.5~4(2·3심). 6은 일부 도매·제조사/주문. 10~300 미확인 → 10부터 차단","source_urls":"http://xn--9w3bi2l.net/shop/item.php?it_id=1494823585 · https://damoda.kr/goods/view?no=10978 · https://hmelec.tistory.com/69 (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db VVF_MULTI)","alternatives":[{"tag":"A","priority_order":1,"target_cable":"FCV_MULTI","label":"F-CV","trait":"난연 전력 다심(XLPE·90℃)","reason":"국내 유통·조달 실적 1위, 전선관·트레이·지중 모두 가능","caution":"납작형이 아님→전선관/새들 필요, 굴곡반경·원형 외경 확인","require_route_change":false,"usage_stat_basis":{"name":"난연전력케이블(세부품명 2612162909)","suppliers":311,"orders":2834,"amount":"32억원","median_unit":"4,600원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612162909","grade":"confirmed_stat","basis_note":"난연전력케이블 2,834건·32억원(최근 1년, 확인 통계)","checked_at":"2026-12-24 16:05 KST","limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외, 세부품명 단위(규격별 구분 없음)","stat_source_url":"https://www.shifted.co.kr/items/2612162909","agencies":741},"stat_source_url":"https://www.shifted.co.kr/items/2612162909","verified_at":"2026-12-24 16:05 KST"},{"tag":"B","priority_order":2,"target_cable":"HFIX","label":"HFIX+관","trait":"저독성 난연 단심(450/750V·90℃)","reason":"옥내 배선 현행 기본, 전선관 경유","caution":"전선관 공사로 변경 필요, 3~4가닥+PE, 10㎟↑ 원형압축연선","require_route_change":true,"usage_stat_basis":{"name":"450/750V 일반용유연성단심비닐절연전선(2612152408)","suppliers":142,"orders":614,"amount":"2억원","median_unit":"2,150원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612152408","grade":"proxy_stat","basis_note":"유사 단심 절연전선(KIV류 PVC) 614건·2억원(대리 지표) + 제조사 보급도(추정)","checked_at":"2026-12-24 16:05 KST","limitation":"대리 지표(2612152408)는 KIV류 PVC 단심 실적이며, HFIX(저독성난연케이블 2612162902)는 종합쇼핑몰 최근 1년 미수록·나라장터 총액계약은 고압(HFCO-W·FR CN/CO) 위주 — 저압 HFIX 직접 실적 통계 아님","stat_source_url":"https://www.shifted.co.kr/items/2612152408","agencies":262},"stat_source_url":"https://www.shifted.co.kr/items/2612152408","verified_at":"2026-12-24 16:05 KST"},{"tag":"C","priority_order":3,"target_cable":"HFCO_MULTI","label":"HFCO","trait":"저독성 난연 다심(XLPE·90℃)","reason":"무할로겐(저독성) 요구 현장","caution":"F-CV보다 고가·수급 제한, 일반 현장엔 과사양","require_route_change":false,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"공공조달 세부품명 실적 미확인 — 제조사 카탈로그 보급도 근거(추정)","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-23 16:53 KST"}],"alternatives_note":"우선순위: priority_order 1→2→3, usage_stat_basis.grade가 confirmed_stat/proxy_stat/estimate 순. UI 버튼은 label만 표시(tag는 내부 식별자).","basis":["국내 평형 VVF(로맥스) 상시 유통 1.5·2.5·4㎟(2·3심)","6㎟는 일부 도매·주문 수준, 10~300㎟ 국내 근거 없음"],"limitation":"국내 평형 VVF KS 표준번호 미확인, 6㎟ 상시 재고(제조사·도매) 추가 확인 필요","evidence_urls":["http://xn--9w3bi2l.net/shop/item.php?it_id=1494823585","https://damoda.kr/goods/view?no=10978","https://hmelec.tistory.com/69"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-10"},{"code":"TFR8_MULTI","name":"TFR-8 / FR-8 난연 내화케이블 (다심)","short_name":"TFR-8 내화","media_key":"TFR8_MULTI","blog_wire_id":"wire-11","insulation":"XLPE","ks_standard":"KS C IEC 60502-1 + 소방 내화 단체표준","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":300,"max_any_sq":300,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"소방 동력·전원(내화)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.multi3/multi4","availability_note":"내화 750℃/90min, 2~4심 1.5~300","source_urls":"https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db TFR8_MULTI)","alternatives":[],"alternatives_note":null,"basis":["KS C IEC 60502-1 + 소방 내화 단체표준 · 2~4심 1.5~300㎟(LS F-FR-8)"],"limitation":"5심 이상 내화 다심은 미확인","evidence_urls":["https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-11"},{"code":"NFR8_MULTI","name":"NFR-8 / HFR-8 저독성 난연 내화케이블 (다심)","short_name":"NFR-8 내화","media_key":"NFR8_MULTI","blog_wire_id":"wire-12","insulation":"XLPE(저독성)","ks_standard":"KS C IEC 60502-1 + 소방 내화 단체표준","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":300,"max_any_sq":300,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"소방 동력·전원(저독성 내화)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.multi3/multi4","availability_note":"저독성 내화, 2~4심 1.5~300","source_urls":"https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db NFR8_MULTI)","alternatives":[],"alternatives_note":null,"basis":["KS C IEC 60502-1 + 소방 내화 단체표준 · 2~4심 1.5~300㎟(LS NFR-8)"],"limitation":"5심 이상 저독성 내화 다심은 미확인","evidence_urls":["https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-12"},{"code":"TFR3_MULTI","name":"TFR-3 / FR-3 난연 내열케이블 (다심)","short_name":"TFR-3 내열","media_key":"TFR3_MULTI","blog_wire_id":"wire-13","insulation":"XLPE","ks_standard":"KS C IEC 60502-1 (제조사 사양)","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4,5],"min_sq":1.5,"max_stock_sq":4,"max_order_sq":35,"max_any_sq":35,"availability_tier":"stock","size_limits":[{"from_sq":1.5,"to_sq":4,"tier":"stock"},{"from_sq":6,"to_sq":35,"tier":"order"},{"from_sq":50,"to_sq":300,"tier":"blocked"}],"block_from_sq":50,"usage_category":"화재경보·비상방송(내열)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.multi3/multi4","availability_note":"상시 1.5~4. 6~35는 강원전선·명성전선 안전인증·대륭전선 카탈로그(주문제작 성격). 50~300 미확인","source_urls":"https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf · http://www.kangwoncable.com/mobile/certifi/certifi_01_1.php · https://pairfacto.com/factories/8ded52ae-%EB%AA%85%EC%84%B1%EC%A0%84%EC%84%A0 · http://www.drcable.co.kr/product3_10/392 (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db TFR3_MULTI)","alternatives":[{"tag":"A","priority_order":1,"target_cable":"TFR8_MULTI","label":"TFR-8","trait":"난연 내화 다심(750℃/90min)","reason":"6㎟↑ 다심을 즉시 수급 가능한 소방 내화 표준","caution":"내화 케이블은 굵고 고가, 굴곡반경·함체 크기 확인","require_route_change":false,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"공공조달 세부품명 실적 미확인 — LS·Nexans 카탈로그 1.5~300(확인), 사용량 추정","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-23 16:53 KST"},{"tag":"B","priority_order":2,"target_cable":"NFR8_MULTI","label":"NFR-8","trait":"저독성 난연 내화 다심","reason":"무할로겐(저독성) 요구 소방 현장","caution":"F-CV보다 고가, 저독성 요구 조건에서만 권장","require_route_change":false,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"실적 미확인 — 추정","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-23 16:53 KST"},{"tag":"C","priority_order":3,"target_cable":"FCV_MULTI","label":"F-CV","trait":"난연 전력 다심(내열 없음)","reason":"동력·일반 제어 회로일 때만","caution":"조달 통계 1위(2,834건·32억)이나 내열·내화 성능 없음 → 화재경보·비상방송 대체 불가(동력·일반제어 한정)","require_route_change":false,"usage_stat_basis":{"name":"난연전력케이블(세부품명 2612162909)","suppliers":311,"orders":2834,"amount":"32억원","median_unit":"4,600원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612162909","grade":"confirmed_stat","basis_note":"난연전력케이블 2,834건·32억원(확인 통계 · 단 내열 없음, 동력·일반제어 한정)","checked_at":"2026-12-24 16:05 KST","limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외, 세부품명 단위(규격별 구분 없음)","stat_source_url":"https://www.shifted.co.kr/items/2612162909","agencies":741},"stat_source_url":"https://www.shifted.co.kr/items/2612162909","verified_at":"2026-12-24 16:05 KST"}],"alternatives_note":"우선순위: priority_order 1→2→3, usage_stat_basis.grade가 confirmed_stat/proxy_stat/estimate 순. UI 버튼은 label만 표시(tag는 내부 식별자).","basis":["LS F-FR-3 2~30심 1.5·2.5·4㎟(주류)","강원전선 인증 TFR-3 2C~50C 1.5~6·1C 10~35","명성전선 KC TFR-3 2C-30C 10~35","대륭전선 2~15심 1.5~10"],"limitation":"6~35㎟는 일부 제조사 인증·카탈로그(주문제작). 대륭 표는 페이지 내 타 표 혼재 가능성 있어 교차 확인 필요. 50~300㎟ 미확인","evidence_urls":["https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf","http://www.kangwoncable.com/mobile/certifi/certifi_01_1.php","https://pairfacto.com/factories/8ded52ae-%EB%AA%85%EC%84%B1%EC%A0%84%EC%84%A0","http://www.drcable.co.kr/product3_10/392"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-13"},{"code":"NFR3_MULTI","name":"NFR-3 / HFR-3 저독성 난연 내열케이블 (다심)","short_name":"NFR-3 내열","media_key":"NFR3_MULTI","blog_wire_id":"wire-14","insulation":"XLPE(저독성)","ks_standard":"KS C IEC 60502-1 (제조사 사양)","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4,5],"min_sq":1.5,"max_stock_sq":4,"max_order_sq":35,"max_any_sq":35,"availability_tier":"stock","size_limits":[{"from_sq":1.5,"to_sq":4,"tier":"stock"},{"from_sq":6,"to_sq":35,"tier":"order"},{"from_sq":50,"to_sq":300,"tier":"blocked"}],"block_from_sq":50,"usage_category":"화재경보·비상방송(저독성 내열)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.multi3/multi4","availability_note":"상시 1.5~4. 6~35는 강원전선 안전인증(2C~15C 10~35)·dcord 주문품. 50~300 미확인","source_urls":"https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf · https://www.nexans.co.kr/ko/products/Building/NFR-3--0.623341.html · http://www.kangwoncable.com/mobile/certifi/certifi_01_1.php · http://www.dcord.com/product/cor/fr/nfr-3.htm (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db NFR3_MULTI)","alternatives":[{"tag":"A","priority_order":1,"target_cable":"NFR8_MULTI","label":"NFR-8","trait":"저독성 난연 내화 다심","reason":"저독성 요구 화재경보·소방 회로","caution":"고가·굵음, 굴곡반경 확인","require_route_change":false,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"실적 미확인 — 카탈로그 1.5~300(확인), 사용량 추정","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-23 16:53 KST"},{"tag":"B","priority_order":2,"target_cable":"TFR8_MULTI","label":"TFR-8","trait":"난연 내화 다심","reason":"일반 소방 내화 표준","caution":"저독성 요구에는 부족(PVC 시스)","require_route_change":false,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"실적 미확인 — 추정","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-23 16:53 KST"},{"tag":"C","priority_order":3,"target_cable":"FCV_MULTI","label":"F-CV","trait":"난연 전력 다심(내열 없음)","reason":"동력·일반 제어 회로일 때만","caution":"조달 통계 1위(2,834건·32억)이나 내열·내화 성능 없음 → 화재경보·비상방송 대체 불가(동력·일반제어 한정) · 저독성 요구 불가","require_route_change":false,"usage_stat_basis":{"name":"난연전력케이블(세부품명 2612162909)","suppliers":311,"orders":2834,"amount":"32억원","median_unit":"4,600원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612162909","grade":"confirmed_stat","basis_note":"난연전력케이블 2,834건·32억원(확인 통계 · 단 내열 없음, 동력·일반제어 한정)","checked_at":"2026-12-24 16:05 KST","limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외, 세부품명 단위(규격별 구분 없음)","stat_source_url":"https://www.shifted.co.kr/items/2612162909","agencies":741},"stat_source_url":"https://www.shifted.co.kr/items/2612162909","verified_at":"2026-12-24 16:05 KST"}],"alternatives_note":"우선순위: priority_order 1→2→3, usage_stat_basis.grade가 confirmed_stat/proxy_stat/estimate 순. UI 버튼은 label만 표시(tag는 내부 식별자).","basis":["LS NFR-3·Nexans 1.5~4㎟(주류)","강원전선 인증 NFR-3 2C~15C 10~35·1C 10~35","dcord NFR-3 주문품 1.5~4"],"limitation":"6~35㎟는 강원전선 인증 등 일부 제조사(주문제작). 50~300㎟ 미확인","evidence_urls":["https://premiumemart.com/cdn/shop/files/pem-f-9f90a71b11bf83b8.pdf","https://www.nexans.co.kr/ko/products/Building/NFR-3--0.623341.html","http://www.kangwoncable.com/mobile/certifi/certifi_01_1.php","http://www.dcord.com/product/cor/fr/nfr-3.htm"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-14"},{"code":"HFCO_MULTI","name":"HFCO 저독성 난연 전력 다심케이블","short_name":"HFCO 다심","media_key":"HFCO_MULTI","blog_wire_id":"wire-15","insulation":"XLPE(저독성)","ks_standard":"KS C IEC 60502-1","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":300,"max_any_sq":300,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"전력(저독성)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.multi3/multi4","availability_note":"2~4심 1.5~300","source_urls":"https://www.nexans.co.kr/ko/products/Building/HFCO--0.6-23308.html · http://seoulcable.co.kr/qm/certificate02.php (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db HFCO_MULTI)","alternatives":[],"alternatives_note":null,"basis":["KS C IEC 60502-1 · 2~4심 1.5~300㎟"],"limitation":"5심 이상 HFCO 다심 미확인","evidence_urls":["https://www.nexans.co.kr/ko/products/Building/HFCO--0.6-23308.html","http://seoulcable.co.kr/qm/certificate02.php"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-15"},{"code":"HFCO_SINGLE","name":"HFCO 저독성 난연 전력 단심케이블","short_name":"HFCO 단심","media_key":"HFCO_SINGLE","blog_wire_id":"wire-16","insulation":"XLPE(저독성)","ks_standard":"KS C IEC 60502-1","voltage":"0.6/1kV","core_type":"single_cable","core_counts":[1],"min_sq":1.5,"max_stock_sq":300,"max_order_sq":630,"max_any_sq":630,"availability_tier":"stock","size_limits":[],"block_from_sq":null,"usage_category":"전력(저독성·단심)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.singleCable","availability_note":"단심 1.5~630","source_urls":"https://www.nexans.co.kr/ko/products/Building/HFCO--0.6-23308.html · http://seoulcable.co.kr/qm/certificate02.php (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db HFCO_SINGLE)","alternatives":[],"alternatives_note":null,"basis":["KS C IEC 60502-1 · 단심 1.5~630㎟"],"limitation":"계산기 범위 300㎟까지 검증","evidence_urls":["https://www.nexans.co.kr/ko/products/Building/HFCO--0.6-23308.html","http://seoulcable.co.kr/qm/certificate02.php"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-16"},{"code":"HFCCO_MULTI","name":"HFCCO 저독성 난연 제어케이블 (다심)","short_name":"HFCCO 제어","media_key":"HFCCO_MULTI","blog_wire_id":"wire-17","insulation":"XLPE(저독성)","ks_standard":"KS C IEC 60502-1","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4,5,6,7,8,10,12,15,20,30],"min_sq":1.5,"max_stock_sq":10,"max_order_sq":10,"max_any_sq":10,"availability_tier":"stock","size_limits":[{"from_sq":1.5,"to_sq":10,"tier":"stock"},{"from_sq":16,"to_sq":300,"tier":"blocked"}],"block_from_sq":16,"usage_category":"제어(저독성)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.multi3/multi4","availability_note":"2~12심 1.5~10, 15·20심 1.5~6, 30심 1.5~4","source_urls":"https://www.nexans.co.kr/ko/products/Building/HFCCO-0.6-23311.html · http://seoulcable.co.kr/qm/certificate02.php · http://www.drcable.co.kr/product3_13/400 (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db HFCCO_MULTI)","alternatives":[{"tag":"A","priority_order":1,"target_cable":"HFCO_MULTI","label":"HFCO","trait":"저독성 난연 전력 다심","reason":"같은 무할로겐 계열, 1.5~300","caution":"2~4심·제어 신호 심수 부족 시 회로 분리","require_route_change":false,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"실적 미확인 — HFCO 카탈로그 보급도 근거(추정)","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-23 16:53 KST"},{"tag":"B","priority_order":2,"target_cable":"FCV_MULTI","label":"F-CV","trait":"난연 전력 다심","reason":"일반 난연 현장·수급 용이","caution":"무할로겐 요구에는 부적합(PVC 시스)","require_route_change":false,"usage_stat_basis":{"name":"난연전력케이블(세부품명 2612162909)","suppliers":311,"orders":2834,"amount":"32억원","median_unit":"4,600원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612162909","grade":"confirmed_stat","basis_note":"난연전력케이블 2,834건·32억원(확인 통계)","checked_at":"2026-12-24 16:05 KST","limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외, 세부품명 단위(규격별 구분 없음)","stat_source_url":"https://www.shifted.co.kr/items/2612162909","agencies":741},"stat_source_url":"https://www.shifted.co.kr/items/2612162909","verified_at":"2026-12-24 16:05 KST"},{"tag":"C","priority_order":3,"target_cable":"HFCCO_MULTI","label":"2병렬","trait":"같은 HFCCO 10㎟ 이하 2조","reason":"저독성 제어 성능 유지","caution":"병렬 등장·단자·전압강하 재계산","require_route_change":false,"usage_stat_basis":{"name":"제어케이블(2612160301)","suppliers":91,"orders":275,"amount":"2억원","median_unit":"2,640원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612160301","grade":"estimate","basis_note":"제어케이블 범주 275건·2억원은 참고치일 뿐 2병렬 제품 통계 아님(추정)","checked_at":"2026-12-24 16:05 KST","limitation":"2병렬 시공 방식은 별도 조달 제품 통계 없음(제어케이블 범주 275건 참고치, 추정 등급)","stat_source_url":"https://www.shifted.co.kr/items/2612160301","agencies":149},"stat_source_url":"https://www.shifted.co.kr/items/2612160301","verified_at":"2026-12-24 16:05 KST"}],"alternatives_note":"우선순위: priority_order 1→2→3, usage_stat_basis.grade가 confirmed_stat/proxy_stat/estimate 순. UI 버튼은 label만 표시(tag는 내부 식별자).","basis":["KS C IEC 60502-1 · Nexans 2~15심 1.5~10(12×10·15×6)","서울전선 KS 1.5~10㎟ · 대륭전선 HF-CCO 1.5~10㎟"],"limitation":"심수별 상한(15·20심 6, 30심 4). 가온전선 FR-CVV-S 1C×50~95는 차폐 단심으로 계산기 HFCCO(다심)와 별개","evidence_urls":["https://www.nexans.co.kr/ko/products/Building/HFCCO-0.6-23311.html","http://seoulcable.co.kr/qm/certificate02.php","http://www.drcable.co.kr/product3_13/400"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-17"},{"code":"FCVV_MULTI","name":"F-CVV / TFR-CVV 난연 제어용 케이블","short_name":"F-CVV 제어","media_key":"FCVV_MULTI","blog_wire_id":"wire-18","insulation":"PVC(난연)","ks_standard":"KS C IEC 60502-1 / KWS 411","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4,5,6,7,8,10,12,15,20,30],"min_sq":1.5,"max_stock_sq":10,"max_order_sq":10,"max_any_sq":10,"availability_tier":"stock","size_limits":[{"from_sq":1.5,"to_sq":10,"tier":"stock"},{"from_sq":16,"to_sq":300,"tier":"blocked"}],"block_from_sq":16,"usage_category":"제어(난연)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":true,"od_table_ref":"wireOD.multi3/multi4","availability_note":"2~12심 1.5~10, 15·20심 1.5~6, 30심 1.5~4. 16부터 차단","source_urls":"https://www.nexans.co.kr/ko/products/Building/TFR-CVV-0.23185.html · http://www.ycec.kr/static/img/catalog_ko.pdf · https://www.bye21.co.kr/bye21/cable-cvv01.htm (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db FCVV_MULTI)","alternatives":[{"tag":"A","priority_order":1,"target_cable":"FCV_MULTI","label":"F-CV","trait":"난연 전력 다심","reason":"난연 제어의 상위 호환 전력 표준","caution":"2~4심·차폐 없음·제어 신호 재검토","require_route_change":false,"usage_stat_basis":{"name":"난연전력케이블(세부품명 2612162909)","suppliers":311,"orders":2834,"amount":"32억원","median_unit":"4,600원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612162909","grade":"confirmed_stat","basis_note":"난연전력케이블 2,834건·32억원(확인 통계)","checked_at":"2026-12-24 16:05 KST","limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외, 세부품명 단위(규격별 구분 없음)","stat_source_url":"https://www.shifted.co.kr/items/2612162909","agencies":741},"stat_source_url":"https://www.shifted.co.kr/items/2612162909","verified_at":"2026-12-24 16:05 KST"},{"tag":"B","priority_order":2,"target_cable":"HFCO_MULTI","label":"HFCO","trait":"저독성 난연 다심","reason":"무할로겐 요구 현장","caution":"고가·2~4심","require_route_change":false,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"실적 미확인 — 추정","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-23 16:53 KST"},{"tag":"C","priority_order":3,"target_cable":"FCVV_MULTI","label":"2병렬","trait":"같은 TFR-CVV 10㎟ 이하 2조","reason":"난연 제어 성능 유지","caution":"병렬 등장·단자·전압강하 재계산","require_route_change":false,"usage_stat_basis":{"name":"제어케이블(2612160301)","suppliers":91,"orders":275,"amount":"2억원","median_unit":"2,640원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612160301","grade":"estimate","basis_note":"제어케이블 범주 275건·2억원은 참고치일 뿐 2병렬 제품 통계 아님(추정)","checked_at":"2026-12-24 16:05 KST","limitation":"2병렬 시공 방식은 별도 조달 제품 통계 없음(제어케이블 범주 275건 참고치, 추정 등급)","stat_source_url":"https://www.shifted.co.kr/items/2612160301","agencies":149},"stat_source_url":"https://www.shifted.co.kr/items/2612160301","verified_at":"2026-12-24 16:05 KST"}],"alternatives_note":"우선순위: priority_order 1→2→3, usage_stat_basis.grade가 confirmed_stat/proxy_stat/estimate 순. UI 버튼은 label만 표시(tag는 내부 식별자).","basis":["KS C IEC 60502-1 / KWS 411 · 2~12심 1.5~10, 15·20심 1.5~6, 30심 1.5~4"],"limitation":"심수별 상한은 CVV KS 인증 기준 준용, TFR-CVV 제조사별 심수 상한은 추가 확인 필요","evidence_urls":["https://www.nexans.co.kr/ko/products/Building/TFR-CVV-0.23185.html","http://www.ycec.kr/static/img/catalog_ko.pdf","https://www.bye21.co.kr/bye21/cable-cvv01.htm"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-18"},{"code":"CVV_MULTI","name":"CVV / CVV-S 일반 제어용 케이블 (비난연)","short_name":"CVV 제어","media_key":"CVV_MULTI","blog_wire_id":"wire-19","insulation":"PVC","ks_standard":"KS C IEC 60502-1 (구 KS C 3330 폐지 2006-12)","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4,5,6,7,8,10,12,15,20,30],"min_sq":1.5,"max_stock_sq":10,"max_order_sq":10,"max_any_sq":10,"availability_tier":"stock","size_limits":[{"from_sq":1.5,"to_sq":10,"tier":"stock"},{"from_sq":16,"to_sq":300,"tier":"blocked"}],"block_from_sq":16,"usage_category":"제어(일반)","allow_underground":true,"allow_direct_tray":true,"flame_retardant":false,"od_table_ref":"wireOD.multi3/multi4","availability_note":"2~12심 1.5~10, 15·20심 1.5~6, 30심 1.5~4. 비난연(트레이 불가). 16부터 차단","source_urls":"https://excone.co.kr/cvv-cable-spec-ks-c-3330/ · http://www.drcable.co.kr/product4_1/409 · http://daeshincable.com/quality/certification3/ · http://seoulcable.co.kr/qm/certificate02.php (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db CVV_MULTI)","alternatives":[{"tag":"A","priority_order":1,"target_cable":"FCV_MULTI","label":"F-CV","trait":"난연 전력 다심","reason":"16㎟↑ 제어선은 실무상 동력선 오입력이 대부분, 전력 표준","caution":"2~4심만 제작·차폐 없음, 제어 신호면 회로 재검토","require_route_change":false,"usage_stat_basis":{"name":"난연전력케이블(세부품명 2612162909)","suppliers":311,"orders":2834,"amount":"32억원","median_unit":"4,600원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612162909","grade":"confirmed_stat","basis_note":"난연전력케이블 2,834건·32억원 vs 제어케이블 275건·2억원(확인 통계)","checked_at":"2026-12-24 16:05 KST","limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외, 세부품명 단위(규격별 구분 없음)","stat_source_url":"https://www.shifted.co.kr/items/2612162909","agencies":741},"stat_source_url":"https://www.shifted.co.kr/items/2612162909","verified_at":"2026-12-24 16:05 KST"},{"tag":"B","priority_order":2,"target_cable":"HFCO_MULTI","label":"HFCO","trait":"저독성 난연 다심","reason":"무할로겐 요구 현장","caution":"고가·2~4심·차폐 별도","require_route_change":false,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"실적 미확인 — 추정","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-23 16:53 KST"},{"tag":"C","priority_order":3,"target_cable":"CVV_MULTI","label":"2병렬","trait":"같은 제어케이블 10㎟ 이하 2조","reason":"제어 성능·차폐 유지","caution":"병렬 등장·단자대·전압강하 재계산, 제어 신호는 회로 분할 우선","require_route_change":false,"usage_stat_basis":{"name":"제어케이블(2612160301)","suppliers":91,"orders":275,"amount":"2억원","median_unit":"2,640원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612160301","grade":"estimate","basis_note":"제어케이블 범주 275건·2억원은 참고치일 뿐 2병렬 제품 통계 아님(추정)","checked_at":"2026-12-24 16:05 KST","limitation":"2병렬 시공 방식은 별도 조달 제품 통계 없음(제어케이블 범주 275건 참고치, 추정 등급)","stat_source_url":"https://www.shifted.co.kr/items/2612160301","agencies":149},"stat_source_url":"https://www.shifted.co.kr/items/2612160301","verified_at":"2026-12-24 16:05 KST"}],"alternatives_note":"우선순위: priority_order 1→2→3, usage_stat_basis.grade가 confirmed_stat/proxy_stat/estimate 순. UI 버튼은 label만 표시(tag는 내부 식별자).","basis":["KS C IEC 60502-1(구 KS C 3330 폐지 2006-12) · 2~12심 1.5~10, 15·20심 1.5~6, 30심 1.5~4"],"limitation":"제조사별 심수·굵기 조합 일부 차이 가능","evidence_urls":["https://excone.co.kr/cvv-cable-spec-ks-c-3330/","http://www.drcable.co.kr/product4_1/409","http://daeshincable.com/quality/certification3/","http://seoulcable.co.kr/qm/certificate02.php"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-19"},{"code":"VCT_MULTI","name":"VCT / VCTF 비닐캡타이어 케이블","short_name":"VCT/VCTF","media_key":"VCT_MULTI","blog_wire_id":"wire-20","insulation":"PVC","ks_standard":"KS C IEC 60502-1 (구 KS C 3317 계열)","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4],"min_sq":1.0,"max_stock_sq":95,"max_order_sq":95,"max_any_sq":95,"availability_tier":"stock","size_limits":[{"from_sq":1.5,"to_sq":95,"tier":"stock"},{"from_sq":120,"to_sq":300,"tier":"blocked"}],"block_from_sq":120,"usage_category":"이동용 기기 전원(비닐)","allow_underground":false,"allow_direct_tray":false,"flame_retardant":false,"od_table_ref":"wireOD.vct","availability_note":"2·3·4심 1.0~95(계산기 1.5~95). 5심 16~95, 12심 이상은 더 작음. 1심은 300까지 별도. 120부터 차단","source_urls":"http://www.dcord.com/product/cor/vico/vct.htm · https://www.kiseong.co.kr/product/pro03_01.html · http://www.daemyungcable.com/kr/pdf/Movable%20Cable.pdf (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db VCT_MULTI)","alternatives":[{"tag":"A","priority_order":1,"target_cable":"PNCT_MULTI","label":"PNCT","trait":"고무 캡타이어 다심(EPR·90℃)","reason":"이동용 유연성 유지, 3·4심 최대 150㎟","caution":"이동용 유지 가능하나 고부하 시 PNCT 다심 150㎟ 상한 초과로 185~240㎟ 차단(부적합) — 185㎟↑은 1심만 생산","require_route_change":false,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"공공조달 세부품명 실적 미확인 — 기성선·대명 카탈로그·유통 관행 근거(추정)","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-24 16:05 KST"},{"tag":"B","priority_order":2,"target_cable":"FCV_MULTI","label":"F-CV","trait":"고정용 난연 전력 다심","reason":"고정 배선으로 전환 시 표준","caution":"유연성 없음→이동 기기에 부적합, 공사방법 변경","require_route_change":true,"usage_stat_basis":{"name":"난연전력케이블(세부품명 2612162909)","suppliers":311,"orders":2834,"amount":"32억원","median_unit":"4,600원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612162909","grade":"confirmed_stat","basis_note":"난연전력케이블 2,834건·32억원(확인 통계)","checked_at":"2026-12-24 16:05 KST","limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외, 세부품명 단위(규격별 구분 없음)","stat_source_url":"https://www.shifted.co.kr/items/2612162909","agencies":741},"stat_source_url":"https://www.shifted.co.kr/items/2612162909","verified_at":"2026-12-24 16:05 KST"},{"tag":"C","priority_order":3,"target_cable":"HFCO_MULTI","label":"HFCO","trait":"고정용 저독성 난연 다심","reason":"무할로겐 요구 고정 현장","caution":"유연성 없음·고가","require_route_change":true,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"실적 미확인 — 추정","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-23 16:53 KST"}],"alternatives_note":"우선순위: priority_order 1→2→3, usage_stat_basis.grade가 confirmed_stat/proxy_stat/estimate 순. UI 버튼은 label만 표시(tag는 내부 식별자).","basis":["dcord·기성전선 2~4심 1.0~95㎟(5심 16~95, 12심 이상 축소)","대명전선 PNCT/VCT 카탈로그","서울전선 KS VCT 1.0~16㎟"],"limitation":"대명전선 VCT 표는 PDF 이미지로 텍스트 검증 불가 → 기성전선·dcord 표로 대체 검증. 1심 1.0~300㎟는 다심과 별도","evidence_urls":["http://www.dcord.com/product/cor/vico/vct.htm","https://www.kiseong.co.kr/product/pro03_01.html","http://www.daemyungcable.com/kr/pdf/Movable%20Cable.pdf"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-20"},{"code":"PNCT_MULTI","name":"2PNCT / 3PNCT 고무(EPR) 캡타이어 케이블","short_name":"2PNCT/3PNCT","media_key":"PNCT_MULTI","blog_wire_id":"wire-21","insulation":"EPR(고무)","ks_standard":"KS C IEC 60502-1","voltage":"0.6/1kV","core_type":"multi","core_counts":[2,3,4,5],"min_sq":1.5,"max_stock_sq":150,"max_order_sq":150,"max_any_sq":150,"availability_tier":"stock","size_limits":[{"from_sq":1.5,"to_sq":150,"tier":"stock"},{"from_sq":185,"to_sq":300,"tier":"blocked"}],"block_from_sq":185,"usage_category":"이동용 기기 전원(고무)","allow_underground":false,"allow_direct_tray":false,"flame_retardant":false,"od_table_ref":"wireOD.pnct","availability_note":"2~4심 1.5~150(5심 1.0~95). 1심 185~400 별도. 185부터 차단","source_urls":"http://www.daemyungcable.com/kr/pdf/Movable%20Cable.pdf · http://www.kiseong.co.kr/product/pro04_03.html · http://www.dcord.com/product/cor/vct/pnct.htm · http://www.knjsystem.co.kr/cable/pnct.php (확인 2026-12-23 16:53 KST)","verified_at":"2026-12-23 16:53 KST","verified_by":"새싹(감독, 읽기 전용 검토)","ledger_ref":"work/kec-change-ledger.md #7 (참조: kec-wire-spec-db PNCT_MULTI)","alternatives":[{"tag":"A","priority_order":1,"target_cable":"FCV_MULTI","label":"F-CV","trait":"고정용 난연 전력 다심","reason":"185㎟↑ 이동용 다심은 생산 없음→고정 배선 전환","caution":"고정배선 전환 전용(이동기기·크레인 사용 불가) · 유연성 없음→이동 기기 불가, 공사방법 변경","require_route_change":true,"usage_stat_basis":{"name":"난연전력케이블(세부품명 2612162909)","suppliers":311,"orders":2834,"amount":"32억원","median_unit":"4,600원/m","as_of":"2026-12-24","url":"https://www.shifted.co.kr/items/2612162909","grade":"confirmed_stat","basis_note":"난연전력케이블 2,834건·32억원(확인 통계)","checked_at":"2026-12-24 16:05 KST","limitation":"조달청 종합쇼핑몰 최근 1년(공공기관) 집계 — 민간 현장 물량 제외, 세부품명 단위(규격별 구분 없음)","stat_source_url":"https://www.shifted.co.kr/items/2612162909","agencies":741},"stat_source_url":"https://www.shifted.co.kr/items/2612162909","verified_at":"2026-12-24 16:05 KST"},{"tag":"B","priority_order":2,"target_cable":"HFCO_MULTI","label":"HFCO","trait":"고정용 저독성 난연 다심","reason":"무할로겐 요구 고정 현장","caution":"고정배선 전환 전용(이동기기·크레인 사용 불가) · 유연성 없음·고가","require_route_change":true,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"실적 미확인 — 추정","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-24 16:05 KST"},{"tag":"C","priority_order":3,"target_cable":"PNCT_MULTI","label":"2회로 분할","trait":"같은 PNCT 150 이하 2회로","reason":"이동용 성능 유지(회로 분할)","caution":"2조 배선·단자·전압강하·보호협조 재계산","require_route_change":false,"usage_stat_basis":{"name":"공공조달 세부품명 단위 실적 미확인","grade":"estimate","basis_note":"실적 미확인 — 실무 관행 근거(추정)","checked_at":"2026-12-23 16:53 KST","limitation":"공공조달 세부품명 단독 실적 미확인 — 제조사 카탈로그 보급도·실무 관행 기반 추정"},"stat_source_url":"","verified_at":"2026-12-23 16:53 KST"}],"alternatives_note":"우선순위: priority_order 1→2→3, usage_stat_basis.grade가 confirmed_stat/proxy_stat/estimate 순. UI 버튼은 label만 표시(tag는 내부 식별자).","basis":["대명전선·기성전선·dcord 2~4심 1.5~150㎟, 5심 1.0~95㎟","단심 185·240·300·400㎟(서울전선 KS 1.0~400, KNJ 400)"],"limitation":"단심 185~400은 다심 차단과 별개로 존재(안내문에 명시 필요)","evidence_urls":["http://www.daemyungcable.com/kr/pdf/Movable%20Cable.pdf","http://www.kiseong.co.kr/product/pro04_03.html","http://www.dcord.com/product/cor/vct/pnct.htm","http://www.knjsystem.co.kr/cable/pnct.php"],"order_url":"","blog_url":"https://unicyberdog.blogspot.com/2026/12/21.html#wire-21"}],"schema_version":"1.0"};
let KEC_WIRE_DB = KEC_WIRE_DB_EMBEDDED;
let _wireDbWarned = false;

function sanitizeWireDb(obj) {
  const meta = {
    schema_version: String(obj._meta.schema_version || obj.schema_version || "1.0"),
    updated_at: String(obj._meta.updated_at || ""),
    verified_at: String(obj._meta.verified_at || "")
  };
  const cables = obj.cables.map(c => ({
    code: String(c.code),
    short_name: String(c.short_name || c.code),
    min_sq: c.min_sq != null ? Number(c.min_sq) : null,
    max_stock_sq: c.max_stock_sq != null ? Number(c.max_stock_sq) : null,
    max_order_sq: c.max_order_sq != null ? Number(c.max_order_sq) : null,
    max_any_sq: c.max_any_sq != null ? Number(c.max_any_sq) : null,
    availability_tier: String(c.availability_tier || "stock"),
    block_from_sq: c.block_from_sq != null ? Number(c.block_from_sq) : null,
    size_limits: Array.isArray(c.size_limits) ? c.size_limits.map(r => ({
      from_sq: Number(r.from_sq), to_sq: Number(r.to_sq), tier: String(r.tier)
    })) : [],
    blog_url: /^https?:\/\//i.test(String(c.blog_url || "")) ? String(c.blog_url) : "",
    order_url: /^https?:\/\//i.test(String(c.order_url || "")) ? String(c.order_url) : "",
    alternatives: Array.isArray(c.alternatives) ? c.alternatives.map(a => ({
      tag: String(a.tag),
      priority_order: Number(a.priority_order),
      target_cable: String(a.target_cable),
      label: String(a.label),
      trait: String(a.trait || ""),
      reason: String(a.reason || ""),
      caution: String(a.caution || ""),
      require_route_change: Boolean(a.require_route_change),
      stat_source_url: String(a.stat_source_url || "")
    })) : []
  }));
  return { schema_version: meta.schema_version, _meta: meta, cables };
}

function validateWireDb(obj) {
  if (!obj || typeof obj !== "object") return null;
  const sv = String((obj._meta && obj._meta.schema_version) || obj.schema_version || "");
  if (sv.split(".")[0] !== KEC_WIRE_DB_SCHEMA_MAJOR) return null;
  if (!obj._meta || !obj._meta.verified_at) return null;
  if (!Array.isArray(obj.cables) || obj.cables.length < 21) return null;
  const known = Object.keys(KEC_DATA.cables);
  const seen = new Set();
  const validTiers = new Set(["stock", "order", "blocked"]);
  for (const c of obj.cables) {
    if (!c || typeof c !== "object" || !known.includes(c.code) || seen.has(c.code)) return null;
    if (!Array.isArray(c.alternatives)) return null;
    if (c.block_from_sq != null && !KEC_DATA.sizes.includes(Number(c.block_from_sq))) return null;
    if (c.blog_url && !/^https?:\/\//i.test(String(c.blog_url))) return null;
    const seq = [c.min_sq, c.max_stock_sq, c.max_order_sq, c.max_any_sq].filter(v => v != null).map(Number);
    for (let i = 1; i < seq.length; i++) if (seq[i] < seq[i - 1]) return null;
    if (Array.isArray(c.size_limits)) {
      let prevTo = -1;
      for (const r of c.size_limits) {
        if (!r || !validTiers.has(r.tier)) return null;
        const f = Number(r.from_sq), t = Number(r.to_sq);
        if (!Number.isFinite(f) || !Number.isFinite(t) || t < f || f <= prevTo) return null;
        prevTo = t;
      }
    }
    const prioSeen = new Set();
    for (const a of c.alternatives) {
      if (!a || !known.includes(a.target_cable) || !["A", "B", "C"].includes(a.tag)) return null;
      if (typeof a.priority_order !== "number" || prioSeen.has(a.priority_order)) return null;
      prioSeen.add(a.priority_order);
      if (a.stat_source_url && !/^https?:\/\//i.test(String(a.stat_source_url))) return null;
    }
    seen.add(c.code);
  }
  if (seen.size !== known.length) return null;
  return sanitizeWireDb(obj);
}

function getWireSpec(code) {
  const db = KEC_WIRE_DB || KEC_WIRE_DB_EMBEDDED;
  return db && Array.isArray(db.cables) ? (db.cables.find(c => c.code === code) || null) : null;
}

function wireSizeState(code, size) {
  const sz = Number(size);
  const spec = getWireSpec(code);
  if (spec) {
    if (spec.availability_tier === "verify") return "verify";
    if (Array.isArray(spec.size_limits) && spec.size_limits.length) {
      const hit = spec.size_limits.find(r => sz >= Number(r.from_sq) && sz <= Number(r.to_sq));
      if (hit) return hit.tier;
    }
    if (spec.block_from_sq != null && sz >= Number(spec.block_from_sq)) return "blocked";
    return "stock";
  }
  const fb = WIRE_BLOCK_FALLBACK[code];
  return (fb != null && sz >= fb) ? "blocked" : "stock";
}

function getWireAvailMsg(code, size, tier) {
  const sz = Number(size);
  if (code === "VVF_MULTI") {
    return tier === "order"
      ? `VVF ${sz}㎟는 주문해야 합니다. 납기를 확인하세요.`
      : `VVF ${sz}㎟는 시중에서 구할 수 없습니다.`;
  }
  if (code === "TFR3_MULTI" || code === "NFR3_MULTI") {
    const nm = code === "TFR3_MULTI" ? "TFR-3" : "NFR-3";
    return tier === "order"
      ? `${nm} ${sz}㎟는 일부 제조사만 만들어 주문해야 합니다.`
      : `${nm} ${sz}㎟는 국내에서 구할 수 없습니다.`;
  }
  if (code === "CVV_MULTI" || code === "FCVV_MULTI" || code === "HFCCO_MULTI") {
    return `제어케이블은 10㎟까지만 나옵니다. (15·20심 6㎟, 30심 4㎟)`;
  }
  if (code === "VCT_MULTI") {
    return `VCT 다심은 95㎟까지입니다. (1심은 300㎟까지)`;
  }
  if (code === "PNCT_MULTI") {
    return `PNCT ${sz}㎟는 다심으로 구할 수 없습니다. 1심만 나옵니다.`;
  }
  return tier === "order"
    ? `선택한 ${sz}㎟ 규격은 주문제작입니다. 납기를 확인하세요.`
    : `선택한 ${sz}㎟ 규격은 국내에서 구할 수 없습니다.`;
}

const KEC_PIPE_DB_EMBEDDED = {"schema_version":"1.0","_meta":{"schema_version":"1.0","updated_at":"2026-12-24","verified_at":"2026-12-24 17:15 KST","owner":"Spring(용국)","single_source_of_truth":"repo db/pipe.json (index.html 내장 KEC_PIPE_DB_EMBEDDED 동기화)","note":"배관 9종 + 트레이 + 금속덕트 총 11종 자재 메타데이터 · 공식 출처 · 향후 주문 링크(order_url) 관리용 DB","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)"},"pipes":[{"code":"G","name":"후강 전선관 (G)","short_name":"후강관(G)","group":"steel","ks_standard":"KS C 8401","kec_ref":"KEC 232.12 (금속관공사)","is_resin":false,"underground_only":false,"allow_ceiling":true,"allow_underground":true,"sizes":["G16","G22","G28","G36","G42","G54","G70","G82","G92","G104"],"media_key":"G","blog_pipe_id":"pipe-01","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-01","order_url":"","availability_note":"G16~G104 상시 유통 (G70 이상은 현장 수배 확인)","limitation":"KS C 8401 호칭·안지름 기준, 제조사별 나사 가공 부속 호환 확인","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-01"]},{"code":"C","name":"박강 전선관 (C)","short_name":"박강관(C)","group":"steel","ks_standard":"KS C 8401","kec_ref":"KEC 232.12 (금속관공사)","is_resin":false,"underground_only":false,"allow_ceiling":true,"allow_underground":false,"sizes":["C19","C25","C31","C39","C51","C63","C75"],"media_key":"C","blog_pipe_id":"pipe-02","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-02","order_url":"","availability_note":"C19~C75 상시 유통 (실내 노출·천장 표준)","limitation":"지중 직접 매설 불가, 콘크리트 매립 시 방청·이음 확인","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-02"]},{"code":"E","name":"나사없는 전선관 (E)","short_name":"E관(전선관)","group":"steel","ks_standard":"KS C 8401","kec_ref":"KEC 232.12 (금속관공사)","is_resin":false,"underground_only":false,"allow_ceiling":true,"allow_underground":false,"sizes":["E19","E25","E31","E39","E51","E63","E75"],"media_key":"E","blog_pipe_id":"pipe-03","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-03","order_url":"","availability_note":"E19~E75 상시 유통 (이중천장 4m 초과 표준)","limitation":"방수·옥외 노출 장소 부적합, 나사없는 커플링 체결 확인","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-03"]},{"code":"HI_VE","name":"HI관 · PVC관 (HI-VE / VE)","short_name":"HI관","group":"resin","ks_standard":"KS C 8431","kec_ref":"KEC 232.11 (합성수지관공사)","is_resin":true,"underground_only":false,"allow_ceiling":false,"allow_underground":true,"sizes":["HI-VE 14","HI-VE 16","HI-VE 22","HI-VE 28","HI-VE 36","HI-VE 42","HI-VE 54","HI-VE 70","HI-VE 82","HI-VE 100"],"media_key":"HI_VE","blog_pipe_id":"pipe-04","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-04","order_url":"","availability_note":"16~100 상시 유통 (이중천장 불가, 65℃ 이상 고온 주의)","limitation":"이중천장(반자 속) 시설 금지(KEC 232.11.1)","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-04"]},{"code":"CD","name":"CD관 (CD)","short_name":"CD관","group":"resin","ks_standard":"KS C 8454","kec_ref":"KEC 232.11 (합성수지관공사 · 콘크리트 매입 전용)","is_resin":true,"underground_only":false,"allow_ceiling":false,"allow_underground":false,"sizes":["CD 14","CD 16","CD 18","CD 22","CD 28","CD 36","CD 42"],"media_key":"CD","blog_pipe_id":"pipe-05","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-05","order_url":"","availability_note":"16·22·28 주력 유통, 36·42 수배 확인 (콘크리트 매입 전용)","limitation":"노출·이중천장·단열벽 불가, 최소 안지름(#11) 별도 검토 예정","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-05"]},{"code":"PF","name":"난연 CD관 (PF)","short_name":"PF관","group":"resin","ks_standard":"KS C 8454","kec_ref":"KEC 232.11 (합성수지관공사)","is_resin":true,"underground_only":false,"allow_ceiling":false,"allow_underground":false,"sizes":["PF 14","PF 16","PF 18","PF 22","PF 28","PF 36","PF 42"],"media_key":"PF","blog_pipe_id":"pipe-06","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-06","order_url":"","availability_note":"16·22·28 주력 유통 (단열벽·은폐장소 난연용)","limitation":"이중천장(반자 속) 합성수지관 제한 확인 필요","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-06"]},{"code":"FLEX1","name":"후렉시블 (1종 가요관)","short_name":"1종 가요관","group":"flex","ks_standard":"KS C 8422","kec_ref":"KEC 232.13 (금속제가요전선관공사)","is_resin":false,"underground_only":false,"allow_ceiling":true,"allow_underground":false,"sizes":["1종 10","1종 12","1종 16","1종 22","1종 28","1종 36","1종 42","1종 54","1종 70","1종 82","1종 92","1종 104"],"media_key":"FLEX1","blog_pipe_id":"pipe-07","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-07","order_url":"","availability_note":"16·22·28 주력 유통, 4m 초과 시 2.5㎟ 나연동선 삽입 의무","limitation":"습기·물기 장소는 비닐피복 1종 또는 2종 사용","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-07"]},{"code":"FLEX2","name":"방수 후렉시블 · 프리까 (2종 가요관)","short_name":"2종 가요관","group":"flex","ks_standard":"KS C 8422","kec_ref":"KEC 232.13 (금속제가요전선관공사)","is_resin":false,"underground_only":false,"allow_ceiling":true,"allow_underground":false,"sizes":["2종 10","2종 12","2종 15","2종 17","2종 24","2종 30","2종 38","2종 50","2종 63","2종 76","2종 83","2종 101"],"media_key":"FLEX2","blog_pipe_id":"pipe-08","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-08","order_url":"","availability_note":"15~50 상시 유통 (옥외·습기·모터 말단 방수용)","limitation":"50㎟ 이상 굵은 전선은 짧은 말단 접속 외 입선 곤란","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-08"]},{"code":"ELP","name":"ELP관 (FEP)","short_name":"ELP관","group":"ug","ks_standard":"KS C 8455","kec_ref":"KEC 232.51 / 334 (지중전선로 관로식)","is_resin":true,"underground_only":true,"allow_ceiling":false,"allow_underground":true,"sizes":["FEP 30","FEP 40","FEP 50","FEP 65","FEP 80","FEP 100","FEP 125","FEP 150","FEP 175","FEP 200"],"media_key":"ELP","blog_pipe_id":"pipe-09","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-09","order_url":"","availability_note":"30~200 지중 관로식 표준 (옥내 사용 불가)","limitation":"지중 매설 전용 규격","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://www.kcsc.re.kr/standardCode/search?searchType=0&kcsc_cd=%EC%A0%84%EA%B8%B0","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-09"]},{"code":"ladder_tray","name":"케이블 트레이 (사다리형)","short_name":"케이블트레이","group":"raceway","ks_standard":"KS C IEC 61537","kec_ref":"KEC 232.41 (케이블트레이공사)","is_resin":false,"underground_only":false,"allow_ceiling":true,"allow_underground":false,"sizes":["100W","200W","300W","400W","500W","600W","800W","900W"],"media_key":"ladder_tray","blog_pipe_id":"pipe-10","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-10","order_url":"","availability_note":"난연 케이블(F-CV·HFCO·TFR-8 등) 전용, 단심 25㎟ 이상","limitation":"트레이 내측폭 검토 기능(#10) 별도 구현 예정","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://www.kcsc.re.kr/standardCode/search?searchType=0&kcsc_cd=%EC%A0%84%EA%B8%B0","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-10"]},{"code":"metal_duct","name":"금속덕트 (레이스웨이)","short_name":"금속덕트","group":"raceway","ks_standard":"KS C 8459","kec_ref":"KEC 232.31 (금속덕트공사)","is_resin":false,"underground_only":false,"allow_ceiling":true,"allow_underground":false,"sizes":["100x50","100x100","150x100","200x100","300x100","400x100","500x100","600x100"],"media_key":"metal_duct","blog_pipe_id":"pipe-11","blog_url":"https://unicyberdog.blogspot.com/2026/12/11.html#pipe-11","order_url":"","availability_note":"내부 유효 단면적 20% 이하(제어·전송 전용 50%), 판두께 1.2~2.3mm 차감 적용","limitation":"강판 두께는 KEC 232.31.2 최소 기준 적용","verified_at":"2026-12-24 17:15 KST","verified_by":"제미나이 · 새싹 독립 검증(2026-12-24)","source_urls":["https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000270772","https://standard.go.kr/","https://www.kcsc.re.kr/standardCode/search?searchType=0&kcsc_cd=%EC%A0%84%EA%B8%B0","https://unicyberdog.blogspot.com/2026/12/11.html#pipe-11"]}]};
let KEC_PIPE_DB = KEC_PIPE_DB_EMBEDDED;

function sanitizePipeDb(obj) {
  const meta = {
    schema_version: String((obj._meta && obj._meta.schema_version) || obj.schema_version || "1.0"),
    updated_at: String((obj._meta && obj._meta.updated_at) || ""),
    verified_at: String((obj._meta && obj._meta.verified_at) || "")
  };
  const pipes = obj.pipes.map(p => ({
    code: String(p.code),
    name: String(p.name || p.code),
    short_name: String(p.short_name || p.code),
    group: String(p.group || ""),
    ks_standard: String(p.ks_standard || ""),
    kec_ref: String(p.kec_ref || ""),
    is_resin: Boolean(p.is_resin),
    underground_only: Boolean(p.underground_only),
    allow_ceiling: Boolean(p.allow_ceiling),
    allow_underground: Boolean(p.allow_underground),
    sizes: Array.isArray(p.sizes) ? p.sizes.map(String) : [],
    media_key: String(p.media_key || p.code),
    blog_pipe_id: String(p.blog_pipe_id || ""),
    blog_url: /^https?:\/\//i.test(String(p.blog_url || "")) ? String(p.blog_url) : "",
    order_url: /^https?:\/\//i.test(String(p.order_url || "")) ? String(p.order_url) : "",
    availability_note: String(p.availability_note || ""),
    limitation: String(p.limitation || "")
  }));
  return { schema_version: meta.schema_version, _meta: meta, pipes };
}

function validatePipeDb(obj) {
  if (!obj || typeof obj !== "object") return null;
  const sv = String((obj._meta && obj._meta.schema_version) || obj.schema_version || "");
  if (sv.split(".")[0] !== KEC_WIRE_DB_SCHEMA_MAJOR) return null;
  if (!obj._meta || !obj._meta.verified_at) return null;
  if (!Array.isArray(obj.pipes) || obj.pipes.length < 11) return null;
  const known = [...Object.keys(KEC_DATA.conduits), "ladder_tray", "metal_duct"];
  const seen = new Set();
  for (const p of obj.pipes) {
    if (!p || typeof p !== "object" || !known.includes(p.code) || seen.has(p.code)) return null;
    if (!Array.isArray(p.sizes) || !p.sizes.length) return null;
    if (p.order_url && !/^https?:\/\//i.test(String(p.order_url))) return null;
    if (p.blog_url && !/^https?:\/\//i.test(String(p.blog_url))) return null;
    if (p.source_urls !== undefined) {
      if (!Array.isArray(p.source_urls) || !p.source_urls.length || !p.source_urls.every(u => /^https?:\/\//i.test(String(u)))) return null;
    }
    seen.add(p.code);
  }
  if (seen.size !== known.length) return null;
  return sanitizePipeDb(obj);
}

function getPipeSpec(code) {
  const db = KEC_PIPE_DB || KEC_PIPE_DB_EMBEDDED;
  return db && Array.isArray(db.pipes) ? (db.pipes.find(p => p.code === code) || null) : null;
}

function getMaterialOrderUrl(kind, code) {
  const item = kind === "pipe" ? getPipeSpec(code) : getWireSpec(code);
  const url = item && item.order_url ? String(item.order_url) : "";
  return /^https?:\/\//i.test(url) ? url : "";
}

async function _fetchJsonSafe(url, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { cache: "no-store", signal: ctrl.signal });
    if (!res.ok) return { ok: false, data: null };
    const text = await res.text();
    const byteLen = (typeof TextEncoder !== "undefined") ? new TextEncoder().encode(text).length : text.length * 2;
    if (byteLen > 512 * 1024) return { ok: false, data: null };
    return { ok: true, data: JSON.parse(text) };
  } catch (_) {
    return { ok: false, data: null };
  } finally {
    clearTimeout(timer);
  }
}

async function refreshMaterialDbs() {
  const warnOnce = () => {
    if (!_wireDbWarned && typeof console !== "undefined" && console.warn) {
      _wireDbWarned = true;
      console.warn("[KEC] 외부 db/wire.json · db/pipe.json 로드 생략 — 내장 기본 DB로 정상 동작합니다.");
    }
  };
  try {
    if (typeof location === "undefined" || !/^https?:$/.test(location.protocol)) return;
    if (typeof fetch !== "function" || typeof AbortController !== "function") return;
    const [wRes, pRes] = await Promise.all([
      _fetchJsonSafe("db/wire.json", 1500),
      _fetchJsonSafe("db/pipe.json", 1500)
    ]);
    let changed = false;
    let anyFailed = !wRes.ok || !pRes.ok;
    if (wRes.ok && wRes.data) {
      const okW = validateWireDb(wRes.data);
      if (okW) {
        if (String(okW._meta.verified_at || "") >= String(KEC_WIRE_DB_EMBEDDED._meta.verified_at || "")) {
          KEC_WIRE_DB = okW;
          changed = true;
        }
      } else {
        anyFailed = true;
      }
    }
    if (pRes.ok && pRes.data) {
      const okP = validatePipeDb(pRes.data);
      if (okP) {
        if (String(okP._meta.verified_at || "") >= String(KEC_PIPE_DB_EMBEDDED._meta.verified_at || "")) {
          KEC_PIPE_DB = okP;
          changed = true;
        }
      } else {
        anyFailed = true;
      }
    }
    if (anyFailed) warnOnce();
    if (changed && typeof syncUI === "function") syncUI();
  } catch (_) {
    warnOnce();
  }
}
