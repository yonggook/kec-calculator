// ===== [04-C] KEC_RULES: 중앙 검증·추천 규칙 사전 (Single Source of Truth → db/rules.md 자동 생성) =====
const KEC_RULES = {
  _meta: {
    schema_version: "1.0",
    updated_at: "2026-12-24",
    owner: "Spring(용국)",
    single_source_of_truth: "index.html 내장 KEC_RULES (db/rules.md는 이 사전에서 자동 출력)",
    levels: { err: "부적합·차단 (err)", check: "확인 필요 (check)", tip: "권장 안내 (tip)" }
  },
  items: {
    // 1. 계산 핵심 · 전선 규격
    "W-01": {
      category: "계산·전선규격", level: "err", title: "수동 차단기 정격 < 설계전류",
      condition: "수동 지정 차단기 정격(In) < 설계전류(IB)",
      msg: "수동 지정 차단기({manualIn}A)가 설계전류({ib}A)보다 작아 정상 운전 중 차단됩니다.",
      actions: ["차단기 자동 복원"], basis: "KEC 212.4 (과부하 보호)", updated_at: "2026-12-24"
    },
    "W-02": {
      category: "계산·전선규격", level: "err", title: "미시판·비생산 전선 규격 차단",
      condition: "선택 전선 굵기가 db/wire.json 기준 blocked(국내 미생산)",
      msg: "[런타임 동적 생성 · db/wire.json] {전선} {굵기}㎟는 국내 미생산 규격 안내 + 대안 버튼 제시",
      actions: ["대안 버튼 (db/wire.json)", "전선 자동 복원"], basis: "db/wire.json (제조사 카탈로그·조달청)", updated_at: "2026-12-24"
    },
    "W-03": {
      category: "계산·전선규격", level: "check", title: "주문제작(비상시) 전선 규격 주의",
      condition: "계산 적합이나 선택 전선 굵기가 db/wire.json 기준 order(주문제작)",
      msg: "[런타임 동적 생성 · db/wire.json] {전선} {굵기}㎟는 주문제작 규격 안내 + 대안 버튼 제시",
      actions: ["대안 버튼 (db/wire.json)"], basis: "db/wire.json (제조사 카탈로그·조달청)", updated_at: "2026-12-24"
    },
    "W-04": {
      category: "계산·전선규격", level: "err", title: "최대 규격(300㎟) 전압강하 초과",
      condition: "단일 300㎟에서도 전압강하가 허용 한도를 초과",
      msg: "최대 규격(300㎟)에서도 전압 강하가 허용 한도를 초과합니다. 전선 길이 단축·전단 전압 강하 확인 또는 병렬 포설을 검토하세요.",
      actions: ["전선 자동 복원", "2~4병렬 전환", "용량 ½ 분할"], basis: "KEC 232.3.9 (전압강하 · 표 232.3-1)", updated_at: "2026-12-24"
    },
    "W-05": {
      category: "계산·전선규격", level: "err", title: "차단기 정격 < 설계전류",
      condition: "선택 차단기 계열 최대 정격이 설계전류(IB) 미만",
      msg: "차단기 정격이 설계전류보다 작아 정상 운전 중 차단됩니다. 차단기 정격 상향 또는 MCCB 전환을 검토하세요.",
      actions: ["MCCB(KS) 변경", "3상 4선 변경", "용량 ½ 분할"], basis: "KEC 212.4", updated_at: "2026-12-24"
    },
    "W-06": {
      category: "계산·전선규격", level: "err", title: "최대 규격(300㎟) 단락 열적내량 미달",
      condition: "단일 300㎟에서도 단락 열적내량(√I²t÷k) 미달",
      msg: "최대 규격(300㎟)에서도 단락 열적 내량에 미달합니다. 차단시간·단락전류 확인 또는 병렬 포설을 검토하세요.",
      actions: ["전선 자동 복원", "2~4병렬 전환", "용량 ½ 분할"], basis: "KEC 212.5.5.2 · 식 212.5-1 (단락 열적내량)", updated_at: "2026-12-25"
    },
    "W-07": {
      category: "계산·전선규격", level: "err", title: "단일 전선 최대 규격(300㎟) 초과",
      condition: "허용전류 등 종합 조건에서 300㎟ 단일 포설 불가",
      msg: "단일 전선 최대 규격(300㎟)을 초과합니다. 병렬 포설·트레이 전환 또는 회로 분할을 검토하세요.",
      actions: ["전선 자동 복원", "2~4병렬 전환", "용량 ½ 분할", "F-CV 전환 복합 조치"], basis: "KEC 232.3 (허용전류)", updated_at: "2026-12-24"
    },
    "W-08": {
      category: "계산·전선규격", level: "err", title: "단락 열적내량 최소 굵기 미달",
      condition: "단락 검토 ON이고 선택 전선이 √I²t÷k 최소 굵기 미만",
      msg: "단락 시 전선 열적 내량(√I²t÷k) 최소 굵기({minSize}㎟)에 미달합니다.",
      actions: ["전선 자동 복원", "2~4병렬 전환", "용량 ½ 분할"], basis: "KEC 212.5.5.2 · 식 212.5-1", updated_at: "2026-12-25"
    },
    "W-09": {
      category: "계산·전선규격", level: "err", title: "전압강하 허용 한도 초과",
      condition: "선택 전선의 총 전압강하율 > 허용 한도",
      msg: "전압 강하({vdPct}%)가 허용 한도({maxVdrop}%)를 초과합니다.",
      actions: ["전선 자동 복원", "2~4병렬 전환", "용량 ½ 분할"], basis: "KEC 232.3.9 (표 232.3-1)", updated_at: "2026-12-24"
    },
    "W-10": {
      category: "계산·전선규격", level: "tip", title: "수동 전선 과대 지정 (2단계 이상)",
      condition: "수동 지정 전선이 자동 추천 규격보다 2단계 이상 굵음",
      msg: "수동 지정 전선({manualSize}㎟)이 자동 추천 규격보다 {steps}단계 이상 큽니다. 여유·시공 목적의 상향이 맞는지 확인하세요.",
      actions: ["전선 자동 복원"], basis: "실무 권장", updated_at: "2026-12-24"
    },

    // 2. 보호도체(PE) · 접지 · 누전(RCD) · 계통
    "G-01": {
      category: "접지·누전·계통", level: "err", title: "단독노출 PE 최소 4㎟ 미달",
      condition: "PE 단독노출 ON + 직접고정/트레이 + 산출 PE < 4㎟",
      msg: "단독노출(비보호) 보호도체(PE)는 최소 4㎟ 이상이어야 합니다. (현재 산출 {peStd}㎟)",
      actions: ["PE노출 해제"], basis: "KEC 142.3.2 (비보호 PE 최소 4㎟)", updated_at: "2026-12-24"
    },
    "G-02": {
      category: "접지·누전·계통", level: "tip", title: "단독노출 PE 4㎟ 자동 상향 안내",
      condition: "PE 단독노출 ON + 표 기준 < 4㎟ → 4㎟로 자동 상향 적용",
      msg: "단독노출(비보호) 조건으로 보호도체(PE)를 최소 4㎟로 자동 상향 적용했습니다. (표 기준 {rawMin}㎟ → {peStd}㎟)",
      actions: ["PE노출 해제"], basis: "KEC 142.3.2", updated_at: "2026-12-24"
    },
    "G-03": {
      category: "접지·누전·계통", level: "check", title: "배관·덕트 내 PE 단독노출 오설정",
      condition: "PE 단독노출 ON이나 배관/금속덕트 내부 포설",
      msg: "배관이나 금속덕트 안에 함께 넣는 접지선은 단독노출이 아닙니다. 접지선만 밖으로 노출될 때만 켜세요.",
      actions: ["단독노출 해제"], basis: "KEC 142.3.2", updated_at: "2026-12-24"
    },
    "G-04": {
      category: "접지·누전·계통", level: "check", title: "IT 특수 접지 계통 확인",
      condition: "접지방식 = IT",
      msg: "IT 접지는 병원 수술실 등 특수 계통입니다. 절연감시장치(IMD) 필수 및 주 접지선 6㎟ 이상 기준을 확인하세요.",
      actions: ["TN 접지 변경", "TT(30mA) 변경"], basis: "KEC 211.2.7 (IT 계통)", updated_at: "2026-12-24"
    },
    "G-05": {
      category: "접지·누전·계통", level: "check", title: "단상 3선(110/220V) 특수 배전 확인",
      condition: "상/전압 = 단상 3선(single3w)",
      msg: "단상 3선은 110/220V 겸용 특수 계통입니다. 실제 현장 배전방식을 확인하세요. (국내 일반 현장은 단상 2선·3상 4선)",
      actions: ["단상2선 변경", "3상4선 변경"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "G-06": {
      category: "접지·누전·계통", level: "check", title: "3상 3선 중성선 없음 확인",
      condition: "3상 3선 + (조명 부하 또는 누전 15mA)",
      msg: "3상 3선은 중성선이 없는 380V 계통입니다. 실제 380V 전용 부하인지, 220V 부하(단상 2선·3상 4선)인지 확인하세요.",
      actions: ["3상4선 변경", "단상2선 변경"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "G-07": {
      category: "접지·누전·계통", level: "tip", title: "단상 2선 대용량(15kW 초과) 3상 검토",
      condition: "단상 2선(220V) + 부하 > 15kW",
      msg: "단상 2선(220V)에 대용량({estKw}kW) 부하는 전류가 매우 큽니다. 가능하면 3상 4선 배전 검토를 권장합니다.",
      actions: ["3상 4선 변경", "15kW로 조정"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "G-08": {
      category: "접지·누전·계통", level: "check", title: "저압수전 75kW 이상 고압수전 확인",
      condition: "저압수전(LV) + 부하 ≥ 75kW",
      msg: "75kW 이상 부하는 건물 전체 수전설비(고압수전 여부)와 한전 공급 조건을 확인하세요.",
      actions: ["고압수전 변경", "70kW로 축소"], basis: "한전 전기공급약관·KEC", updated_at: "2026-12-24"
    },
    "G-09": {
      category: "접지·누전·계통", level: "tip", title: "TT 접지저항 Ra ≤ 50V/IΔn 기준 안내",
      condition: "접지방식 = TT",
      msg: "TT 접지는 누전 {rcd}mA 기준 접지저항 Ra ≤ {ttLim}Ω(Ra×IΔn ≤ 50V, 현장 100Ω 이하 권장)을 확보해야 합니다.",
      actions: [], basis: "KEC 211.2.6 (TT 계통)", updated_at: "2026-12-24"
    },
    "G-10": {
      category: "접지·누전·계통", level: "check", title: "TT 소형 분기회로(32A 이하) 300mA+ 부적합",
      condition: "TT 접지 + 분기 ≤ 32A + 누전 ≥ 300mA",
      msg: "TT 접지 소형 분기회로(32A 이하)에 {rcd}mA는 일반 콘센트·옥외 이동기기일 경우 감전 보호 기준(30mA 이하)에 부적합합니다. 콘센트·욕실 회로 여부를 확인하세요.",
      actions: ["30mA 변경"], basis: "KEC 211.2.6 · 211.2.3", updated_at: "2026-12-24"
    },
    "G-11": {
      category: "접지·누전·계통", level: "tip", title: "TT 일반 회로 30mA 누전 권장",
      condition: "TT 접지 + 누전 > 30mA + 차단기 < 100A",
      msg: "TT 계통 일반 회로는 30mA 누전차단기를 권장합니다.",
      actions: ["30mA 변경"], basis: "KEC 211.2.6", updated_at: "2026-12-24"
    },
    "G-12": {
      category: "접지·누전·계통", level: "check", title: "3상 4선에 누전 15mA 선택",
      condition: "3상 4선 + 누전 ON + 15mA",
      msg: "누전 15mA는 단상 220V 욕실·물기 구역 콘센트 전용입니다. 단상 2선으로 바꾸거나 30mA 이상을 선택하세요.",
      actions: ["30mA 변경", "단상2선 변경"], basis: "KEC 211.2.3 · 실무 권장", updated_at: "2026-12-24"
    },
    "G-13": {
      category: "접지·누전·계통", level: "check", title: "15mA 누전 대용량·모터·트레이·지중 오적용",
      condition: "누전 15mA(3상4선 제외) + (30A 초과 / 모터 / 지중 / 트레이)",
      msg: "누전 15mA는 욕실 등 소형 콘센트 전용입니다. 대용량·모터·트레이·지중 회로는 30mA 이상{tnSuffix}을 권장합니다.",
      actions: ["30mA 변경", "누전 해제(TN)"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "G-14": {
      category: "접지·누전·계통", level: "tip", title: "TN 소형 분기회로 300mA+ 화재보호용 구분",
      condition: "TN 접지 + 분기 ≤ 32A + 누전 ≥ 300mA",
      msg: "누전 {rcd}mA는 대용량 간선·메인 분전반 화재 보호용입니다. 소형 분기회로(콘센트·욕실·옥외)는 30mA 이하 누전차단기를 사용하세요.",
      actions: ["30mA 변경"], basis: "KEC 211.2.3", updated_at: "2026-12-24"
    },
    "G-15": {
      category: "접지·누전·계통", level: "check", title: "인버터(VFD) 회로 고주파 대응형 ELB 안내",
      condition: "누전 ON + 전동기 ON + 인버터(VFD)",
      msg: "인버터(VFD) 회로는 고주파 누설전류로 오동작할 수 있으니 고주파 대응형(인버터용) 누전차단기를 사용하세요.",
      actions: [], basis: "실무 권장 (고주파 누설전류)", updated_at: "2026-12-24"
    },
    "G-16": {
      category: "접지·누전·계통", level: "check", title: "내화 케이블(소방·비상) 누전차단기 주의",
      condition: "누전 ON + 내화 케이블(TFR-8/NFR-8/TFR-3/NFR-3)",
      msg: "내화 케이블(소방·비상전원)에 누전차단기를 달면 화재 시 전원이 끊길 수 있으므로 누전경보기(ELD) 적용을 확인하세요.",
      actions: ["누전 해제(ELD)", "F-CV 변경"], basis: "소방시설 설치 및 관리에 관한 법령", updated_at: "2026-12-24"
    },
    "G-17": {
      category: "접지·누전·계통", level: "check", title: "100A 이상 대용량 30mA 오동작 우려",
      condition: "누전 ON + 차단기 ≥ 100A + 30mA",
      msg: "100A 이상 대용량 회로에 30mA 누전차단기는 오동작 우려가 있습니다. 100mA 이상{tnSuffix} 검토하세요.",
      actions: ["100mA 변경", "300mA 변경", "누전 해제(TN)"], basis: "실무 권장", updated_at: "2026-12-24"
    },

    // 3. 차단기 · 전동기 · 단락
    "B-01": {
      category: "차단기·전동기·단락", level: "check", title: "63A 초과 대용량 회로 소형 MCB 사용",
      condition: "차단기 = MCB + 유효 정격 > 63A",
      msg: "63A를 넘는 대용량 회로는 소형 MCB 대신 배선용차단기(MCCB)를 사용합니다.",
      actions: ["MCCB(KS) 변경", "MCCB(KS) + 2병렬"], basis: "KS C IEC 60898-1 · 실무 기준", updated_at: "2026-12-24"
    },
    "B-02": {
      category: "차단기·전동기·단락", level: "check", title: "소형 MCB(RCBO) 300~500mA 미지원",
      condition: "차단기 = MCB + 누전 ON + 누전 ≥ 300mA",
      msg: "소형 MCB(RCBO)는 보통 15mA·30mA(일부 100mA) 규격입니다. 300~500mA는 MCCB형 누전차단기를 사용하세요.",
      actions: ["30mA 변경", "MCCB(KS) 변경"], basis: "제조사 시판 규격", updated_at: "2026-12-24"
    },
    "B-03": {
      category: "차단기·전동기·단락", level: "check", title: "중부하·Y-Δ 모터 기동 소형 MCB 부적합",
      condition: "전동기 ON + MCB + (직입 중부하 10초 또는 Y-Δ)",
      msg: "중부하(10초)·Y-Δ 모터 기동은 소형 MCB 대신 배선용차단기(MCCB)와 EOCR 조합을 사용합니다.",
      actions: ["MCCB(KS) 변경"], basis: "KEC 212 · 실무 기준", updated_at: "2026-12-24"
    },
    "B-04": {
      category: "차단기·전동기·단락", level: "err", title: "모터 직입 기동 B형 MCB 순시 트립",
      condition: "전동기 ON + 직입(DOL) + MCB + B형",
      msg: "모터 직입 기동 시 B형 MCB(3~5배)는 켜자마자 바로 떨어집니다. C형·D형 또는 MCCB를 사용하세요.",
      actions: ["MCCB(KS) 변경", "D형 변경", "C형 변경"], basis: "KS C IEC 60898-1 (B형 3~5In)", updated_at: "2026-12-24"
    },
    "B-05": {
      category: "차단기·전동기·단락", level: "check", title: "인버터(VFD) B형 MCB 돌입전류 오동작",
      condition: "전동기 ON + VFD + MCB + B형",
      msg: "인버터(VFD)는 전원 투입 시 콘덴서 충전 돌입전류로 B형 MCB가 오동작할 수 있습니다. C형 이상을 권장합니다.",
      actions: ["C형 변경", "MCCB(KS) 변경"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "B-06": {
      category: "차단기·전동기·단락", level: "tip", title: "조명·제어 회로 D형 MCB 과둔감",
      condition: "조명 또는 제어 부하 + MCB + D형",
      msg: "조명·제어 회로에 D형(10~20배)은 순시 차단이 둔감합니다. C형(표준) 또는 B형을 권장합니다.",
      actions: ["C형 변경", "B형 변경"], basis: "KS C IEC 60898-1", updated_at: "2026-12-24"
    },
    "B-07": {
      category: "차단기·전동기·단락", level: "check", title: "3.7kW(5HP) 초과 단상 모터 확인",
      condition: "단상 + 전동기 ON + 부하 > 3.7kW",
      msg: "3.7kW(5마력) 초과 단상 모터({estKw}kW)는 드뭅니다. 일반적으로 3상 전동기를 사용합니다.",
      actions: ["3상4선 변경", "3상3선 변경", "3.7kW로 축소"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "B-08": {
      category: "차단기·전동기·단락", level: "tip", title: "5.5kW 이하 소형 모터 Y-Δ 과다설계",
      condition: "전동기 ON + Y-Δ + 부하 ≤ 5.5kW",
      msg: "5.5kW 이하 소형 모터는 보통 직입 기동(DOL)을 사용합니다.",
      actions: ["직입 변경"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "B-09": {
      category: "차단기·전동기·단락", level: "tip", title: "15kW 초과 대형 모터 직입 기동 충격",
      condition: "전동기 ON + 직입(DOL) + 부하 > 15kW",
      msg: "15kW 초과 대형 모터의 직입 기동은 시동 충격·전압 강하가 큽니다. Y-Δ 또는 인버터를 검토하세요.",
      actions: ["Y-Δ 기동 변경", "인버터 변경"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "B-10": {
      category: "차단기·전동기·단락", level: "err", title: "예상 단락전류 > 단일 차단기 한계(150kA)",
      condition: "단락 검토 ON + 예상 단락전류 > 150kA",
      msg: "예상 단락전류(약 {estIsc}kA)가 표준 단일 차단기 한계(150kA)를 초과합니다. 변압기 용량·%Z 또는 상위 차단기 협조를 확인하세요.",
      actions: [], basis: "KEC 212.5 (단락 보호)", updated_at: "2026-12-24"
    },
    "B-11": {
      category: "차단기·전동기·단락", level: "err", title: "예상 단락전류 > 차단기 차단용량(Icu)",
      condition: "단락 검토 ON + 예상 단락전류 > 차단용량(Icu)",
      msg: "예상 단락전류(약 {estIsc}kA)가 차단용량({icuVal}kA)보다 커서 단락 시 부적합합니다.",
      actions: ["상위 kA 상향 / MCCB(KS) 전환"], basis: "KEC 212.5", updated_at: "2026-12-24"
    },
    "B-12": {
      category: "차단기·전동기·단락", level: "err", title: "MCB 차단용량 4.5kA 미만",
      condition: "단락 검토 ON + MCB + Icu < 4.5kA",
      msg: "MCB 차단용량이 4.5kA 미만으로 시판 표준 규격(보통 6~10kA)보다 낮습니다.",
      actions: ["6kA 변경", "10kA 변경"], basis: "KS C IEC 60898-1", updated_at: "2026-12-24"
    },
    "B-13": {
      category: "차단기·전동기·단락", level: "check", title: "MCB 차단용량 15kA 초과 입력",
      condition: "단락 검토 ON + MCB + Icu > 15kA",
      msg: "일반 소형 MCB의 차단용량은 보통 6~10kA급입니다. 차단용량(kA)을 확인하세요.",
      actions: ["10kA 변경", "MCCB(KS) 변경"], basis: "제조사 시판 규격", updated_at: "2026-12-24"
    },
    "B-14": {
      category: "차단기·전동기·단락", level: "check", title: "차단용량 표준 상한(150kA) 초과",
      condition: "단락 검토 ON + Icu > 150kA",
      msg: "차단용량이 표준 목록(최대 150kA)을 초과합니다. 실제 차단기 정격을 확인하세요.",
      actions: [], basis: "KS C IEC 60947-2", updated_at: "2026-12-24"
    },
    "B-15": {
      category: "차단기·전동기·단락", level: "check", title: "MCCB 차단용량 6kA 미만",
      condition: "단락 검토 ON + 비-MCB + Icu < 6kA",
      msg: "차단용량이 6 kA 미만입니다. 실제 차단기 표준 규격(Icu)을 확인하세요.",
      actions: [], basis: "KS C IEC 60947-2", updated_at: "2026-12-24"
    },
    "B-16": {
      category: "차단기·전동기·단락", level: "err", title: "TN 분기회로(32A 이하) 차단시간 0.4초 초과",
      condition: "단락 ON + 비누전 + TN + 분기 ≤ 32A + 차단시간 > 0.4초",
      msg: "32A 이하 분기회로는 TN 접지 기준 0.4초 이내 차단이 필요합니다. 실제 차단기 동작특성을 확인하세요.",
      actions: ["0.1초 변경", "0.02초 변경"], basis: "KEC 211.2.5 (TN 230V 0.4초)", updated_at: "2026-12-24"
    },
    "B-17": {
      category: "차단기·전동기·단락", level: "err", title: "TN 간선(32A 초과) 차단시간 5.0초 초과",
      condition: "단락 ON + 비누전 + TN + 분기 > 32A + 차단시간 > 5.0초",
      msg: "TN 간선은 감전보호 기준 5.0초 이내 차단이 필요합니다. 실제 차단기 동작특성을 확인하세요.",
      actions: ["0.1초 변경", "0.02초 변경"], basis: "KEC 211.2.5 (TN 간선 5초)", updated_at: "2026-12-24"
    },
    "B-18": {
      category: "차단기·전동기·단락", level: "check", title: "TN 간선 단락 차단시간 0.5초 초과 과대 굵기",
      condition: "단락 ON + TN + 분기 > 32A + 차단시간 > 0.5초",
      msg: "감전보호 기준(TN 간선 5.0초 이하)과 별개로, 합선 시 전선이 열에 버티는 시간은 0.5초를 넘으면 전선이 과도하게 굵어집니다. 실제 차단기 동작시간을 확인하세요. (일반 MCCB 0.02~0.1초)",
      actions: ["0.1초 변경", "0.02초 변경"], basis: "KEC 212.5.5.2 · 식 212.5-1 · 실무 권장", updated_at: "2026-12-25"
    },
    "B-19": {
      category: "차단기·전동기·단락", level: "check", title: "ELB 회로 단락 열적내량 차단시간 0.5초 초과",
      condition: "단락 ON + 누전 ON + 차단시간 > 0.5초",
      msg: "지락 차단은 누전차단기(ELB)가 담당합니다. 다만 합선 시 전선 열적 내량 검토용 차단시간이 0.5초를 넘으면 전선이 과도하게 굵어질 수 있으니 확인하세요.",
      actions: ["0.1초 변경", "0.02초 변경"], basis: "KEC 212.5.5.2 · 식 212.5-1 · 실무 권장", updated_at: "2026-12-25"
    },
    "B-20": {
      category: "차단기·전동기·단락", level: "check", title: "변압기 %Z 표준 최소치 미달",
      condition: "단락 변압기 모드 + 입력 %Z < KS C IEC 60076-5 최소치",
      msg: "입력한 변압기 %Z({trZ}%)가 KS C IEC 60076-5 표준 최소 기준({stdZ}%)보다 낮아 단락전류가 과대 계산됩니다. 변압기 명판을 확인하세요.",
      actions: ["표준 %Z 적용"], basis: "KS C IEC 60076-5", updated_at: "2026-12-24"
    },
    "B-21": {
      category: "차단기·전동기·단락", level: "check", title: "저압수전 변압기 직하 단락전류 과대 안내",
      condition: "단락 변압기 모드 + 저압수전(LV)",
      msg: "저압수전·말단 회로는 변압기 직하보다 단락전류가 작을 수 있으므로, 확인된 단락전류가 있다면 직접입력을 사용하세요.",
      actions: [], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "B-22": {
      category: "차단기·전동기·단락", level: "check", title: "단상 220V 변압기 직하 단락 기준 안내",
      condition: "단락 변압기 모드 + 단상 + 고압수전",
      msg: "단상 220V 변압기 직하 기준(같은 kVA에서는 3상 380V보다 단락전류가 큼)으로 계산했습니다. 말단 분기회로는 직접입력을 사용하세요.",
      actions: [], basis: "실무 권장", updated_at: "2026-12-24"
    },

    // 4. 배관 · 포설 · 온도 · 전선 용도
    "P-01": {
      category: "배관·포설·온도", level: "err", title: "전선관·덕트 최대 표준 규격 초과",
      condition: "전선 총단면적이 ELP 200mm 또는 선택 관·덕트 최대 규격 초과",
      msg: "{pipeOverMsg}",
      actions: ["관로 분리 / 관 분리", "트레이 전환", "2병렬 전환", "용량 ½ 분할"], basis: "KEC 232.11~232.31 (점유율)", updated_at: "2026-12-24"
    },
    "P-02": {
      category: "배관·포설·온도", level: "check", title: "외경 36mm+ 굵은 관 콘크리트 매입 주의",
      condition: "벽·천장 배관 + 산출 관 외경 ≥ 38mm (36C 이상)",
      msg: "산출된 {spec}(외경 {od}mm)는 콘크리트 매입 시 최소 두께 {minThick}mm 이상이 필요합니다. 얇은 슬래브·벽체라면 관 분리나 트레이를 검토하세요.",
      actions: ["트레이 전환", "관 분리 / 2병렬 전환", "용량 축소"], basis: "KDS 14 20 50 (매입관 외경×3)", updated_at: "2026-12-24"
    },
    "P-03": {
      category: "배관·포설·온도", level: "check", title: "지중 직접 매설 깊이·방호 기준",
      condition: "공사방법 = 지중 직접 매설(ground_direct)",
      msg: "지중 직접 매설은 깊이(1.0m/0.6m)와 보호 트로프·덮개가 필요합니다.",
      actions: ["ELP 관로 전환"], basis: "KEC 334.1 (지중 매설 깊이)", updated_at: "2026-12-24"
    },
    "P-04": {
      category: "배관·포설·온도", level: "err", title: "기중 65℃ 이상 PVC 70℃ 전선 사용 불가",
      condition: "기중 + PVC 70℃ 전선 + 주위온도 ≥ 65℃",
      msg: "65℃ 고온 구역은 PVC 70℃ 전선을 사용할 수 없습니다. XLPE 90℃ 케이블(F-CV 등)로 변경하세요.",
      actions: ["F-CV 변경"], basis: "KEC 핸드북 표 230-1-2-14 (KS C IEC 60364-5-52 표 B.52.14 · 온도보정)", updated_at: "2026-12-24"
    },
    "P-05": {
      category: "배관·포설·온도", level: "tip", title: "기중 60℃ PVC 70℃ 전선 감률 급증",
      condition: "기중 + PVC 70℃ 전선 + 주위온도 = 60℃",
      msg: "60℃ 고온 구역은 PVC 70℃ 전선의 허용전류가 크게 줄어듭니다. XLPE 90℃ 케이블(F-CV 등)을 권장합니다.",
      actions: ["F-CV 변경"], basis: "KEC 핸드북 표 230-1-2-14 (KS C IEC 60364-5-52 표 B.52.14)", updated_at: "2026-12-24"
    },
    "P-06": {
      category: "배관·포설·온도", level: "tip", title: "지중 50℃ 이상 PVC 70℃ 전선 감률 급증",
      condition: "지중 + PVC 70℃ 전선 + 토양온도 ≥ 50℃",
      msg: "지중 50℃ 고온 조건은 PVC 70℃ 케이블의 허용전류가 크게 줄어듭니다. XLPE 90℃ 케이블(F-CV 등)을 권장합니다.",
      actions: ["F-CV 변경"], basis: "KEC 핸드북 표 230-1-2-15 (KS C IEC 60364-5-52 표 B.52.15)", updated_at: "2026-12-24"
    },
    "P-07": {
      category: "배관·포설·온도", level: "err", title: "단열벽 속 비난연 CD관 사용 불가",
      condition: "단열벽 배관(insulated_wall) + 비난연 CD관",
      msg: "비난연 CD관은 콘크리트 매입 전용입니다. 단열재 속에는 난연 CD관(PF) 또는 금속관을 사용하세요.",
      actions: ["HI관 / PF관 / C관 / E관 변경"], basis: "KEC 232.11.1 (합성수지관)", updated_at: "2026-12-24"
    },
    "P-08": {
      category: "배관·포설·온도", level: "check", title: "벽·천장 배관 비난연 CD관 노출 주의",
      condition: "벽·천장 배관(wall_conduit) + 비난연 CD관",
      msg: "비난연 CD관은 콘크리트 직접 매입 전용입니다. 벽·천장 노출 구간이라면 난연 CD관(PF)이나 금속관을 사용하세요.",
      actions: ["HI관 / PF관 / C관 / E관 변경"], basis: "KEC 232.11.1", updated_at: "2026-12-24"
    },
    "P-09": {
      category: "배관·포설·온도", level: "check", title: "60℃ 이상 고온 구역 합성수지관 열변형",
      condition: "기중 + 온도 ≥ 60℃(65℃ 이상 err) + 합성수지관(HI-VE/CD/PF)",
      msg: "{tempVal}℃ 고온 구역은 합성수지관(HI-VE·CD·PF)이 열변형될 수 있습니다. 금속관(G·C·E관)을 사용하세요.",
      actions: ["C관 변경", "G관 변경", "E관 변경"], basis: "KS C 8431 · KEC 232.11", updated_at: "2026-12-24"
    },
    "P-10": {
      category: "배관·포설·온도", level: "err", title: "전단 전압강하 ≥ 전체 허용 한도",
      condition: "전단 전압강하(upVd) ≥ 허용 한도(vdLim)",
      msg: "전단 전압 강하({upVdVal}%)가 전체 허용 한도({vdLim}%) 이상이어서 이 회로의 잔여 여유가 없습니다. 앞단 간선 전압 강하 값과 목표치 오입력 여부를 확인하세요.",
      actions: [], basis: "KEC 232.3.9 (표 232.3-1)", updated_at: "2026-12-24"
    },
    "P-11": {
      category: "배관·포설·온도", level: "check", title: "전단 전압강하 과다(허용 한도의 60% 이상)",
      condition: "전단 전압강하(upVd) ≥ 허용 한도 × 0.6",
      msg: "전단 전압 강하({upVdVal}%)가 큽니다. 목표치가 아니라 앞단 간선에서 이미 떨어진 %인지 확인하세요.",
      actions: [], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "P-12": {
      category: "배관·포설·온도", level: "check", title: "KIV 전선 건물 옥내배선 사용 주의",
      condition: "전선 = KIV",
      msg: "KIV는 배전반·기기 내부 배선 전용입니다. 건축 옥내배선은 HFIX 또는 F-CV를 사용하세요.",
      actions: ["HFIX 변경", "F-CV 변경"], basis: "KS C IEC 60227-3 · KESCO 실무", updated_at: "2026-12-24"
    },
    "P-13": {
      category: "배관·포설·온도", level: "tip", title: "IV(비닐절연전선) 구형 규격 안내",
      condition: "전선 = IV(PVC_WIRE)",
      msg: "IV(비닐절연전선)는 구형 규격입니다. 국내 일반 옥내배선 표준은 저독성 난연 HFIX입니다.",
      actions: ["HFIX 변경"], basis: "KEC 122 · KS C 3341", updated_at: "2026-12-24"
    },
    "P-14": {
      category: "배관·포설·온도", level: "check", title: "VCT·PNCT 이동용 케이블 고정배선 주의",
      condition: "전선 = VCT/PNCT + 고정배선(직접고정/배관/덕트)",
      msg: "VCT·PNCT는 이동용 캡타이어케이블입니다. 건물 고정 배선은 F-CV 또는 HFIX를 권장합니다.",
      actions: ["F-CV 변경"], basis: "KEC 122.3 · 실무 권장", updated_at: "2026-12-24"
    },
    "P-15": {
      category: "배관·포설·온도", level: "check", title: "전력·조명 회로에 제어용 케이블 선택",
      condition: "부하 = 전력/조명 + 제어용 케이블(CVV/F-CVV/HFCCO 등)",
      msg: "제어용 케이블이 선택되었습니다. 일반 전력·동력 회로는 F-CV 등 전력용 케이블을 사용하세요.",
      actions: ["F-CV 변경"], basis: "KEC 122 · 실무 권장", updated_at: "2026-12-24"
    },
    "P-16": {
      category: "배관·포설·온도", level: "tip", title: "1관 6회로 이상 합입 과밀",
      condition: "다회로 + 1관 합입(shared) + 6회로 이상 + 옥내 배관",
      msg: "1관 6회로 이상 합입은 관 분리 또는 트레이를 권장합니다. (분전반 전체 개수가 아니라 이 관 하나에 들어가는 회로 수 기준)",
      actions: ["관당 1회로 분리", "트레이 전환"], basis: "KEC 232.11 · 실무 권장", updated_at: "2026-12-24"
    },
    "P-17": {
      category: "배관·포설·온도", level: "err", title: "케이블 트레이 단심 케이블 25㎟ 미만",
      condition: "트레이 + 단심(F-CV/HFCO) + 25㎟ 미만",
      msg: "KEC핸드북 표 230-1-2-11(공사방법 F · 25㎟~) 기준상 케이블 트레이 단심 케이블은 25㎟ 이상부터 적용됩니다. 다심 난연 케이블로 변경하거나 25㎟ 이상으로 상향하세요.",
      actions: ["F-CV/HFCO 다심 변경", "25㎟ 상향"], basis: "KEC핸드북 표 230-1-2-11", updated_at: "2026-12-24"
    },
    "P-18": {
      category: "배관·포설·온도", level: "tip", title: "금속덕트 15회로 이상 과밀 포설",
      condition: "금속덕트 + 15회로 이상",
      msg: "금속덕트 15회로 이상 과밀 포설은 채움률(20%) 초과 및 발열 우려가 큽니다. 덕트 분리 또는 트레이 전환을 검토하세요.",
      actions: ["트레이 전환"], basis: "KEC 232.31 (금속덕트 20%)", updated_at: "2026-12-24"
    },
    "P-19": {
      category: "배관·포설·온도", level: "tip", title: "100A 미만 소형 회로 병렬 포설 주의",
      condition: "병렬 포설 ON + 차단기/부하 < 100A",
      msg: "병렬 포설은 보통 100A 이상 대형 간선에서 사용합니다. 소형 회로는 전류 불균형 우려로 단독 포설을 권장합니다.",
      actions: ["병렬 해제"], basis: "KEC 232.3.7 · 실무 권장", updated_at: "2026-12-24"
    },
    "P-20": {
      category: "배관·포설·온도", level: "check", title: "1종 가요관(FLEX1) 4m 초과 나연동선 필수",
      condition: "옥내 배관 + FLEX1 + 길이 > 4m",
      msg: "1종 후렉시블(FLEX1)이 4m를 초과({lenVal}m)하면 전 길이에 2.5㎟ 이상 나연동선 삽입이 필요합니다. 장거리 구간은 C관·2종 가요관을 권장합니다.",
      actions: ["C관 변경", "E관 변경", "2종 가요관 변경"], basis: "KEC 232.13 (1종 가요관 4m)", updated_at: "2026-12-24"
    },
    "P-21": {
      category: "배관·포설·온도", level: "check", title: "3상 회로에 VVF(로맥스) 선택",
      condition: "3상 + 전선 = VVF",
      msg: "VVF(로맥스)는 단상 220V 주택용 평형 케이블입니다. 3상 배선은 F-CV 등 3상용 케이블을 사용하세요.",
      actions: ["F-CV 변경"], basis: "KS C IEC 60227-4 · 실무 권장", updated_at: "2026-12-24"
    },
    "P-22": {
      category: "배관·포설·온도", level: "check", title: "금속관·가요관에 평형 VVF 입선 부적합",
      condition: "옥내 배관 + VVF + 금속관(G/C/E) 또는 가요관(FLEX1/2)",
      msg: "VVF(로맥스)는 납작한 평형 케이블로 금속관·후렉시블 입선 시 비틀림·걸림이 심해 실무 시공에 적합하지 않습니다. 배관 공사는 HFIX 또는 F-CV를 권장합니다.",
      actions: ["HFIX 변경", "F-CV 변경"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "P-23": {
      category: "배관·포설·온도", level: "check", title: "지중 직매에 제어·PVC 케이블 선택",
      condition: "지중 직접 매설 + 제어/VV/F-VV 케이블",
      msg: "지중 직접 매설은 수분과 기계적 외상 위험이 큽니다. 제어·PVC 케이블은 ELP 관로 포설로 전환하거나 XLPE 90℃(F-CV·CV) 케이블을 권장합니다.",
      actions: ["ELP관 전환", "F-CV 변경"], basis: "KEC 334.1 · 실무 권장", updated_at: "2026-12-24"
    },
    "P-24": {
      category: "배관·포설·온도", level: "tip", title: "장거리(100m 초과) 모터 직입 기동",
      condition: "전동기 ON + 직입(DOL) + 길이 > 100m",
      msg: "직입 기동(DOL)은 시동 전류가 커서 {lenVal}m 장거리에서는 기동 전압 강하로 시동 불량 우려가 있습니다. Y-Δ 또는 인버터를 검토하세요.",
      actions: ["Y-Δ 기동 변경", "인버터 변경"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "P-25": {
      category: "배관·포설·온도", level: "tip", title: "장거리(100m 초과) 인버터(VFD) 출력측",
      condition: "전동기 ON + VFD + 길이 > 100m",
      msg: "인버터(VFD) 출력측 {lenVal}m 이상 장거리 배선은 고주파 서지·누설전류 우려가 있으므로 출력 리액터(필터) 설치를 확인하세요.",
      actions: [], basis: "실무 권장 (서지·리액터)", updated_at: "2026-12-24"
    },
    "P-26": {
      category: "배관·포설·온도", level: "tip", title: "전선 길이 300m 초과 편도 확인",
      condition: "전선 길이 > 300m",
      msg: "전선 길이({lenVal}m)가 매우 깁니다. 왕복 길이나 mm 단위가 아닌 편도 전선 길이(m)인지 확인하세요.",
      actions: [], basis: "입력 실수 방지", updated_at: "2026-12-24"
    },
    "P-27": {
      category: "배관·포설·온도", level: "check", title: "지중 토양 '습윤' 과소설계 주의",
      condition: "지중 + 토양 = 습윤(1.5 K·m/W)",
      msg: "토양 '습윤'은 연중 물기가 유지되는 특수 지반용입니다. 일반 현장은 과소 설계 방지를 위해 '보통' 기준을 권장합니다.",
      actions: ["보통 변경"], basis: "KEC 핸드북 표 230-1-2-16 (KS C IEC 60364-5-52 표 B.52.16 · 토양열저항률)", updated_at: "2026-12-24"
    },

    // 5. 입력 검증 · 용량 · 역률 · 효율
    "I-01": {
      category: "입력·용량·역률", level: "check", title: "W(와트) ↔ kW 오입력 의심",
      condition: "kW 모드 + (3상 ≥ 500kW 또는 단상 ≥ 50kW)",
      msg: "부하 용량({capVal}kW)이 매우 큽니다. 혹시 W(와트)를 그대로 입력하셨나요? (1,000W = 1kW)",
      actions: ["1/1000 kW 변환"], basis: "입력 실수 방지", updated_at: "2026-12-24"
    },
    "I-02": {
      category: "입력·용량·역률", level: "check", title: "모터 역률 1.00 오설정",
      condition: "(전동기 ON 또는 HP 모드) + 역률 = 1.00",
      msg: "모터(전동기)는 유도성 부하로 역률이 1.00이 될 수 없습니다. 일반 모터는 0.85를 선택하세요.",
      actions: ["역률 0.85 변경"], basis: "전기공학 기본·실무", updated_at: "2026-12-24"
    },
    "I-03": {
      category: "입력·용량·역률", level: "check", title: "전열(역률 1.00) 효율 < 1.00 과대계산",
      condition: "비모터 + 전력 + kW + 역률 = 1.00 + 효율 < 1.00",
      msg: "역률 1.00(히터·전열) 부하는 효율도 1.00을 사용합니다. 0.90을 그대로 두면 전류가 과대 계산됩니다.",
      actions: ["효율 1.00 변경"], basis: "전기공학 기본·실무", updated_at: "2026-12-24"
    },
    "I-04": {
      category: "입력·용량·역률", level: "check", title: "모터 효율 1.00 오설정",
      condition: "(전동기 ON 또는 HP 모드) + 전력 + kW/HP + 효율 ≥ 1.00",
      msg: "모터(전동기)는 기계 손실이 있어 효율이 1.00(100%)일 수 없습니다. 일반 모터는 0.90(소형 0.85)을 선택하세요.",
      actions: ["효율 0.90 변경"], basis: "전기공학 기본·실무", updated_at: "2026-12-24"
    },
    "I-05": {
      category: "입력·용량·역률", level: "tip", title: "HP(마력) 단위 선택 시 전동기 옵션 OFF",
      condition: "용량 단위 = HP + 전동기 OFF",
      msg: "HP(마력)는 모터 전용 단위입니다. 시동 전류 검토를 위해 1단계 '전동기'를 켜는 것을 권장합니다.",
      actions: ["전동기 켜기"], basis: "입력 실수 방지", updated_at: "2026-12-24"
    },
    "I-06": {
      category: "입력·용량·역률", level: "check", title: "조명 1회로 30kW 초과 과다 입력",
      condition: "부하 = 조명 + 용량 > 30kW",
      msg: "조명 1회로 용량({estKw}kW)이 매우 큽니다. W(와트) 오입력이나 여러 분전반 합산이 아닌지 확인하세요.",
      actions: [], basis: "입력 실수 방지", updated_at: "2026-12-24"
    },
    "I-07": {
      category: "입력·용량·역률", level: "check", title: "제어 회로 5kW / 20A 초과",
      condition: "부하 = 제어 + (용량 > 5kW 또는 전류 > 20A)",
      msg: "제어 회로 용량이 매우 큽니다. 일반 동력·전열 부하라면 '전력'을 선택하세요.",
      actions: ["전력 변경"], basis: "KEC 232.31 (제어회로 예외 오적용 방지)", updated_at: "2026-12-24"
    },
    "I-08": {
      category: "입력·용량·역률", level: "tip", title: "3상 4선 VFD 고조파 미적용",
      condition: "3상 4선 + 전동기 ON + VFD + 고조파 = 0%",
      msg: "3상 4선 인버터(VFD) 회로는 중성선 발열 방지를 위해 고조파 15~33% 이상 적용을 권장합니다.",
      actions: ["15~33% 변경"], basis: "KEC 231.3.2 · 232.5.4 (고조파 전류 · 표 H232.5-1)", updated_at: "2026-12-24"
    },
    "I-09": {
      category: "입력·용량·역률", level: "check", title: "600A 초과 단독 포설 시공 한계",
      condition: "병렬 OFF + 1회로 전류 > 600A",
      msg: "{cktScope}(약 {estLoadA}A)가 600A를 초과해 단일 케이블 시공이 어렵습니다. 병렬 포설 또는 버스덕트를 검토하세요.",
      actions: ["2병렬 전환"], basis: "실무 권장", updated_at: "2026-12-24"
    },

    // 6. 계산 엔진 보완 규칙 (calculateKEC 내부 warnings → 중복 제거 후 병합)
    "E-01": {
      category: "엔진 보완 규칙", level: "err", title: "이중 천장(반자 속) 합성수지관 불가",
      condition: "이중 천장 ON + 합성수지관(HI-VE/CD/PF)",
      msg: "이중 천장(반자 속)에는 합성수지관을 시설할 수 없습니다. E관·FLEX1 또는 케이블트레이로 변경하세요.",
      actions: ["E관 / FLEX1 / 트레이 전환"], basis: "KEC 232.11.1", updated_at: "2026-12-24"
    },
    "E-02": {
      category: "엔진 보완 규칙", level: "err", title: "옥내 배관에 지중 전용 ELP관 사용 불가",
      condition: "옥내 배관 + ELP관",
      msg: "ELP관(FEP)은 지중 관로식 매설 전용 규격입니다. 옥내 표준 배관(HI-VE/E/FLEX1)으로 변경하세요.",
      actions: ["HI관 / E관 / FLEX1 변경"], basis: "KEC 334.1 · KS C 8455", updated_at: "2026-12-24"
    },
    "E-03": {
      category: "엔진 보완 규칙", level: "err", title: "지중 관로(D1)에 비표준 배관 사용 불가",
      condition: "지중 관로 + ELP/HI-VE 외 배관",
      msg: "선택한 배관은 지중 관로(D1)에 시설할 수 없습니다. 지중 표준 배관인 ELP관(FEP)으로 바꾸세요.",
      actions: ["ELP관 변경"], basis: "KEC 334.1", updated_at: "2026-12-24"
    },
    "E-04": {
      category: "엔진 보완 규칙", level: "check", title: "단심 케이블 지중 금속관 단독 입선 발열",
      condition: "지중 관로 + 단심 케이블 + 금속관",
      msg: "단심 케이블을 땅속 관로에 따로 넣을 때는 ELP·HI관 같은 비금속 관을 써야 합니다. 금속관에 1가닥씩 넣으면 열이 많이 발생합니다.",
      actions: [], basis: "KEC 232.12 (와전류 발열 방지)", updated_at: "2026-12-24"
    },
    "E-05": {
      category: "엔진 보완 규칙", level: "check", title: "70㎟ 이상 간략식 전압강하 오차",
      condition: "선정 전선 ≥ 70㎟ + 간략식 전압강하",
      msg: "70㎟ 이상 굵은 전선은 간략식 오차가 커지므로 일반식(임피던스) 전압 강하로 확인하는 것을 권장합니다.",
      actions: ["일반식 전환"], basis: "KEC 232.3.9 (리액턴스 영향)", updated_at: "2026-12-24"
    },
    "E-06": {
      category: "엔진 보완 규칙", level: "check", title: "95㎟ 초과 전선 시험성적서 확인",
      condition: "선정 전선 > 95㎟",
      msg: "95㎟ 초과 전선은 KC·KS 인증마크가 없으면 제조사 시험성적서 원본을 검사 시 확인해야 합니다.",
      actions: [], basis: "KESCO 사용전검사 실무", updated_at: "2026-12-24"
    },
    "E-07": {
      category: "엔진 보완 규칙", level: "check", title: "240㎟ 이상 포설 난이도·병렬 검토",
      condition: "선정 전선 ≥ 240㎟",
      msg: "240㎟ 이상은 굴곡·포설이 어려우므로 동일 규격·동일 길이 병렬 포설(4가닥 이상은 버스덕트)을 함께 검토하세요.",
      actions: ["2병렬 전환"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "E-08": {
      category: "엔진 보완 규칙", level: "check", title: "1관 4회로 이상 입선 난이도",
      condition: "1관 합입(shared) + 4회로 이상",
      msg: "전선관 하나에 4회로 이상을 한꺼번에 넣으면 입선 시 피복 손상·막힘 우려가 큽니다. 1관 1회로 분리 또는 트레이 시공을 권장합니다.",
      actions: ["관당 1회로 분리", "트레이 전환"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "E-09": {
      category: "엔진 보완 규칙", level: "check", title: "벽·슬래브 6관 이상 병렬 매입",
      condition: "옥내 배관 + 관당 1회로 + 6회로 이상",
      msg: "벽이나 슬래브 속에 전선관 6개 이상을 나란히 묻으면 배관 간격(30mm 이상) 확보가 어렵고 구조체 강도가 약해질 수 있습니다.",
      actions: ["트레이 전환"], basis: "KDS 14 20 50 · 실무", updated_at: "2026-12-24"
    },
    "E-10": {
      category: "엔진 보완 규칙", level: "check", title: "옥내 전선관 50m 이상 중간 풀박스",
      condition: "옥내 배관 + 길이 ≥ 50m",
      msg: "옥내 전선관 길이가 50m 이상으로 길어 한 번에 입선하기 어렵습니다. 30m 이내 또는 굴곡 3개소마다 중간 풀박스를 설치하세요.",
      actions: [], basis: "표준시방서(KCS 31 65 10)", updated_at: "2026-12-24"
    },
    "E-11": {
      category: "엔진 보완 규칙", level: "check", title: "50㎟ 이상 굵은 전선 후렉시블 입선",
      condition: "가요전선관(FLEX1/2) + 선정 전선 ≥ 50㎟",
      msg: "선정된 전선(50㎟ 이상)이 굵어 후렉시블 관에 길게 입선하기 어렵습니다. 짧은 말단 접속이 아니라면 트레이나 덕트로 시공하세요.",
      actions: ["트레이 전환"], basis: "실무 권장", updated_at: "2026-12-24"
    },
    "E-12": {
      category: "엔진 보완 규칙", level: "check", title: "TN 대형 차단기 고장루프 임피던스 한계(Zs ≤ 0.05Ω)",
      condition: "TN 비누전 + 허용 고장루프 임피던스 Zs ≤ 0.05Ω",
      msg: "차단기 용량이 커서 누전 시 0.4초 이내 차단을 위한 허용 루프 저항(Zs)이 0.05Ω 이하로 매우 작습니다. 누전차단기(ELCB)나 지락보호장치(GR)를 검토하세요.",
      actions: ["누전 100mA 적용"], basis: "KEC 211.2.5 (Zs ≤ Uo/Ia)", updated_at: "2026-12-24"
    },
    "E-13": {
      category: "엔진 보완 규칙", level: "check", title: "고조파 중성선 전류 초과 차단기 정격 상향",
      condition: "3상 4선 고조파 > 33%로 중성선 전류 > 차단기 정격",
      msg: "제3고조파로 중성선 전류가 상전류를 초과하므로 차단기 정격 상향이 필요합니다.",
      actions: ["차단기 정격 상향"], basis: "KEC 231.3.2 · 212.4.1 4항 (중성선 제3고조파)", updated_at: "2026-12-24"
    }
  }
};
function renderRuleMsg(tpl, vars) {
  if (!vars) return String(tpl || "");
  return String(tpl || "").replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) =>
    (vars[k] !== undefined && vars[k] !== null) ? String(vars[k]) : `{${k}}`
  );
}
function ruleAlert(id, vars, extra) {
  const r = KEC_RULES.items[id];
  const base = r
    ? { ruleId: id, type: (extra && extra.type) || r.level, msg: renderRuleMsg(r.msg, vars) }
    : { ruleId: id, type: (extra && extra.type) || "check", msg: "" };
  return extra ? { ...base, ...extra } : base;
}
function exportRulesMarkdown() {
  const meta = KEC_RULES._meta;
  const items = Object.entries(KEC_RULES.items);
  const byCat = new Map();
  for (const [id, r] of items) {
    if (!byCat.has(r.category)) byCat.set(r.category, []);
    byCat.get(r.category).push({ id, ...r });
  }
  const lvlBadge = (l) => l === "err" ? "부적합(err)" : (l === "check" ? "확인(check)" : "권장(tip)");
  const esc = (s) => String(s || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
  const lines = [
    "# KEC 저압 배선 검증·추천 규칙표 (`db/rules.md`)",
    "",
    "> **자동 생성 문서**: 이 파일은 `index.html` 내부의 중앙 규칙 사전(`KEC_RULES`)에서 자동 출력된 읽기용 기준표입니다.",
    "> 규칙을 추가·수정할 때는 `index.html`의 `KEC_RULES`를 수정한 뒤 `window.KEC_DB.exportRulesMd()`로 이 문서를 재생성하세요.",
    "",
    `- **스키마 버전**: \`${meta.schema_version}\``,
    `- **최종 갱신일**: \`${meta.updated_at}\``,
    `- **관리 주체**: ${meta.owner}`,
    `- **총 등록 규칙 수**: **${items.length}개** (${byCat.size}개 분류)`,
    ""
  ];
  let idx = 1;
  for (const [cat, list] of byCat.entries()) {
    lines.push(`## ${idx}. ${cat} (${list.length}개)`, "");
    if (cat === "엔진 보완 규칙") {
      lines.push("> ※ 아래 `E-01~E-13`은 `calculateKEC()` 엔진 내부에서 조건별 수치(길이·관경·굵기 등)를 넣어 런타임 동적 생성하는 경고의 **요약 목록**입니다.", "");
    }
    lines.push("| ID | 등급 | 규칙명 | 발동 조건 | 안내 문구 템플릿 | 추천 버튼 | 근거 | 갱신일 |");
    lines.push("|---|---|---|---|---|---|---|---|");
    for (const r of list) {
      const acts = (r.actions && r.actions.length) ? r.actions.join(", ") : "-";
      lines.push(`| \`${r.id}\` | ${lvlBadge(r.level)} | ${esc(r.title)} | ${esc(r.condition)} | ${esc(r.msg)} | ${esc(acts)} | ${esc(r.basis)} | ${esc(r.updated_at)} |`);
    }
    lines.push("");
    idx++;
  }
  return lines.join("\n");
}

if (typeof window !== "undefined") {
  window.KEC_DB = {
    getWire: () => KEC_WIRE_DB,
    getPipe: () => KEC_PIPE_DB,
    getWireSpec,
    getPipeSpec,
    wireSizeState,
    getMaterialOrderUrl,
    rules: KEC_RULES,
    getRule: (id) => KEC_RULES.items[id] || null,
    exportRulesMd: exportRulesMarkdown
  };
  if (typeof document !== "undefined") {
    if (document.readyState === "complete") setTimeout(refreshMaterialDbs, 0);
    else if (window.addEventListener) window.addEventListener("load", () => setTimeout(refreshMaterialDbs, 0), { once: true });
  }
}
