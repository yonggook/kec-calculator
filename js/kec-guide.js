const GUIDE = {
  bldg: {
    biz: "빌딩 기본값을 채워줍니다. 바꾼 항목은 파랗게 표시되며, 다시 누르면 처음 값으로 돌아갑니다.",
    shop: "상가 기본값을 채워줍니다. 바꾼 항목은 파랗게 표시되며, 다시 누르면 처음 값으로 돌아갑니다.",
    motor: "공장 기본값을 채워줍니다. 바꾼 항목은 파랗게 표시되며, 다시 누르면 처음 값으로 돌아갑니다.",
    home: "주택 기본값을 채워줍니다. 바꾼 항목은 파랗게 표시되며, 다시 누르면 처음 값으로 돌아갑니다."
  },
  supply: {
    HV: "건물에 자체 변압기(전기실)가 있을 때 고르세요. 전압 강하 여유 한도가 더 넉넉하게 적용됩니다.",
    LV: "자체 변압기 없이 한전 전봇대·저압선을 바로 받을 때 고르세요. 전압 강하 한도가 더 엄격합니다."
  },
  phase: {
    single2w: "일반 가정집·사무실의 기본 220V 회로일 때 고르세요.",
    single3w: "110/220V 겸용 특수 회로일 때만 고르세요. 국내 일반 현장은 단상2선이나 3상4선을 씁니다.",
    three4w: "빌딩·공장 표준(380/220V)입니다. 380V 동력과 220V 조명·콘센트를 함께 쓸 때 고르세요.",
    three3w: "중성선 없이 380V만 쓰는 모터·동력 전용 회로일 때 고르세요."
  },
  breaker: {
    mccb_ks: "국내 가정집·건물·공장에서 가장 흔히 쓰는 기본 차단기입니다. 특수 수입 장비가 아니면 이걸 고르세요.",
    mccb_iec: "유럽·수입 장비용 IEC 규격(16·25·32A) 차단기일 때 고르세요. 국내 일반 현장은 KS가 기본입니다.",
    mcb: "DIN 레일에 끼우는 소형 차단기(주로 63A 이하)입니다. 제어반·태양광·EV충전기처럼 실제 MCB일 때 고르세요."
  },
  curve: {
    B: "전열기·난방·긴 배선처럼 켤 때 전류가 안 튀는 곳에 씁니다. (3~5배 동작 · 가장 민감)",
    C: "조명·콘센트·소형 모터 등 일반 회로 기본형입니다. 잘 모르면 C형을 고르세요. (5~10배 동작)",
    D: "모터·변압기·용접기처럼 켤 때 전류가 크게 튀는 설비에 씁니다. (10~20배 동작)"
  },
  sys: {
    TN: "국내 대부분 건물에 쓰는 표준 접지입니다. 잘 모르면 TN을 그대로 두세요.",
    TT: "건물이나 설비마다 땅에 독립 접지봉을 따로 박아 쓰는 현장일 때 고르세요.",
    IT: "병원 수술실이나 특수 공장처럼 전원을 접지하지 않고 운전하는 특수 현장일 때만 고르세요."
  },
  zone: {
    air: "선이 건물 안이나 바깥의 공기 중(배관·덕트·트레이)을 지나갈 때 고르세요. (기본 주위온도 40℃)",
    ug: "선이 땅속(ELP관·직접 매설)을 지나갈 때 고르세요. (기본 지중온도 20℃ · 토양 기준 적용)"
  },
  bundle: { multi: "<b>같이:</b> 다회로 발열 감소계수를 적용합니다.", single: "<b>혼자:</b> 1회로 단독 포설(감소 없음)입니다." },
  soil: {
    wet: "연중 물기가 젖은 특수 땅에만 고르세요. 방열이 잘 돼 선이 가늘어지므로 일반 현장은 '보통'을 씁니다.",
    normal: "일반 땅속 공사의 기본값입니다. 별도 지반 조사가 없다면 이걸 그대로 두세요.",
    dry: "물기가 거의 없는 마른 모래·자갈 땅일 때 고르세요. 열이 잘 안 빠져 선이 더 굵어집니다."
  },
  len: "분전반에서 기기까지 선이 지나가는 실제 편도 길이를 넣으세요. (왕복 아님 · 오르내림 포함)",
  vd: {
    simple: "일반 분기회로와 중소형 간선의 기본 계산 방식입니다. 잘 모르면 간략식을 그대로 두세요.",
    impedance: "70㎟ 이상 굵은 간선이나 장거리·대용량 회로를 더 정밀하게 계산할 때 고르세요."
  },
  load: {
    power: "콘센트·전열기·분전반 간선·UPS 등 일반 전기 부하일 때 고르세요. (역률 0.90 · 효율 1.00 기본)",
    motor: "펌프·팬 등 단독 모터 회로일 때 고르세요. 모터 기동 검토가 자동으로 켜지고 표준 용량표도 쓸 수 있습니다.",
    light: "LED·형광등 전등 회로일 때 고르세요. 일반보다 깐깐한 조명 전압 강하(저압 3%·고압 6%)가 적용됩니다.",
    ctrl: "스위치·센서·계측 같은 신호·조작 회로일 때 고르세요. (최소 1.5㎟ · 제어 덕트 50% 기준)"
  },
  capMode: {
    kw: "장비 소비전력(kW)을 입력할 때 고르세요. 1,000W = 1kW이며 전압·역률·효율을 모두 반영합니다.",
    hp: "모터 명판에 적힌 마력(HP)을 그대로 넣을 때 고르세요. 1HP = 0.746kW로 자동 계산합니다.",
    kva: "명판에 kW 대신 kVA가 적힌 변압기·용접기·UPS를 넣을 때 고르세요. (전류 계산 시 역률·효율 제외)",
    amp: "명판 정격전류나 후크미터 실측 전류(A)를 바로 넣을 때 고르세요. (전류 계산 시 역률·효율 제외)"
  }
};

const RCD_GUIDE = {
  "0": "감전 보호 없이 과부하·합선만 막습니다. 일반 콘센트·옥외는 30mA, 욕실은 15mA를 고르세요.",
  "15": "물기 있는 곳의 감전을 막는 가장 민감한 누전차단기입니다. 욕실·화장실·세탁실 콘센트에 고르세요.",
  "30": "사람 감전을 막는 표준 누전차단기입니다. 일반 콘센트(20A 이하)·옥외(32A 이하)는 이걸 고르세요.",
  "50": "30mA에서 자주 떨어지는 설비의 누전·화재용입니다. 일반 콘센트는 30mA, 욕실은 15mA를 고르세요.",
  "100": "사람 감전용이 아닌 간선·화재 방지용입니다. 일반 콘센트는 30mA, 욕실은 15mA를 고르세요.",
  "300": "건물 메인·큰 간선의 화재 방지용입니다. 아래쪽 30mA보다 늦게 떨어지게 맞출 때 고르세요.",
  "500": "대형 동력·주간선 화재 방지용입니다. 감전 보호가 안 되므로 아래 분기엔 30·15mA를 따로 다세요."
};

const _BLOG_BASE = "https://unicyberdog.blogspot.com/2026/12/";
const _GH_SPRING = "https://yonggook.github.io/kec-calculator/spring/";
const _SPRING_BLOG_PIPE = _BLOG_BASE + "11.html#";
const _SPRING_BLOG_WIRE = _BLOG_BASE + "21.html#";
const _SPRING_GH_PIPE = _GH_SPRING + "pipe/";
const _SPRING_GH_WIRE = _GH_SPRING + "wire/";
const _SPRING_BLOG_BRK = _BLOG_BASE + "blog-post_23.html#";
const _SPRING_GH_BRK = _GH_SPRING + "breaker/";
const _SPRING_BLOG_ROUTE = _BLOG_BASE + "kec-a1f-7.html#";
const _SPRING_GH_ROUTE = _GH_SPRING + "route/";
const _SPRING_BLOG_SUPPLY = _BLOG_BASE + "kec-3_01664070277.html#";
const _SPRING_GH_SUPPLY = _GH_SPRING + "supply/";
const _SPRING_BLOG_GND = _BLOG_BASE + "kec-tnttit-tt.html#";
const _SPRING_GH_GND = _GH_SPRING + "grounding/";
const _SPRING_BLOG_SC = _BLOG_BASE + "kec.html#";
const _SPRING_BLOG_SC2 = _BLOG_BASE + "2-500-kva-top-down.html#sc2-feeder";
const _SPRING_GH_SC = _GH_SPRING + "sc/";
const _SPRING_BLOG_MOTOR = _BLOG_BASE + "3-y-vfd.html#";
const _SPRING_BLOG_ROUTE1 = _BLOG_BASE + "3-1-kec-1.html";
const _SPRING_BLOG_ROUTE2 = _BLOG_BASE + "1-vs-kec-2.html";
const _SPRING_BLOG_ROUTE3 = _BLOG_BASE + "elp-kec-3.html";
const _SPRING_GH_MOTOR = _GH_SPRING + "motor/";
const _SPRING_GH_THUMB = _GH_SPRING + "thumbnail/";
const _SPRING_GH_RUX = _GH_SPRING + "route_ux/";
const _SPRING_GH_PUX=_GH_SPRING+"power_ux/",_SPRING_GH_M3D=_GH_SPRING+"motor_3d/";
const _SPRING_IMG = {
  s_hv: [_SPRING_GH_PUX + "supply_hv_web.webp", _SPRING_GH_SUPPLY + "supply-01_hv_web.webp"],
  s_lv: [_SPRING_GH_PUX + "supply_lv_web.webp", _SPRING_GH_SUPPLY + "supply-02_lv_web.webp"],
  p_3p4w: [_SPRING_GH_PUX + "phase_3p4w_web.webp", _SPRING_GH_SUPPLY + "supply-03_3p4w_web.webp"],
  p_3p3w: [_SPRING_GH_PUX + "phase_3p3w_web.webp", _SPRING_GH_SUPPLY + "supply-04_3p3w_web.webp"],
  p_1p2w: [_SPRING_GH_PUX + "phase_1p2w_web.webp", _SPRING_GH_SUPPLY + "supply-05_1p2w_web.webp"],
  p_1p3w: [_SPRING_GH_PUX + "phase_1p3w_web.webp", _SPRING_GH_SUPPLY + "supply-06_1p3w_web.webp"],
  g_tn: [_SPRING_GH_PUX + "gnd_tn_web.webp", _SPRING_GH_GND + "grounding-01_tn_web.webp"],
  g_tt: [_SPRING_GH_PUX + "gnd_tt_web.webp", _SPRING_GH_GND + "grounding-02_tt_web.webp"],
  g_it: [_SPRING_GH_PUX + "gnd_it_web.webp", _SPRING_GH_GND + "grounding-03_it_web.webp"],
  g_pe: [_SPRING_GH_PUX + "gnd_pe_web.webp", _SPRING_GH_GND + "grounding-04_pe_exposed_web.webp"],
  sc_vector: [_SPRING_GH_PUX + "sc_what_web.webp", _SPRING_GH_SC + "sc_vector_web.webp"],
  sc_topdown: [_SPRING_GH_PUX + "sc_tr_web.webp", _SPRING_GH_SC + "sc_topdown_web.webp"],
  sc_3p1p: [_SPRING_GH_PUX + "sc_decay_web.webp", _SPRING_GH_SC + "sc_3p1p_web.webp"],
  sc_why: [_SPRING_GH_PUX + "sc_why_web.webp", _SPRING_GH_THUMB + "sc_why_thumb.webp"],
  sc_solution: [_SPRING_GH_PUX + "sc_solution_web.webp", _SPRING_GH_THUMB + "sc_solution_thumb.webp"],
  m_dol:[_SPRING_GH_M3D+"motor_start_dol_web.webp",_SPRING_GH_MOTOR+"motor-01_dol_web.webp"],
  m_yd:[_SPRING_GH_M3D+"motor_start_yd_web.webp",_SPRING_GH_MOTOR+"motor-02_yd_web.webp"],
  m_compare:[_SPRING_GH_THUMB+"motor_compare_thumb.webp",_SPRING_GH_THUMB+"motor_compare_thumb.webp"],
  m_yd_sec:[_SPRING_GH_M3D+"motor_yd_6wire58_web.webp",_SPRING_GH_THUMB+"motor_yd_sec_thumb.webp"],
  m_vfd:[_SPRING_GH_M3D+"motor_start_vfd_web.webp",_SPRING_GH_MOTOR+"motor-04_vfd_web.webp"],
  r1: [_SPRING_GH_THUMB + "r1.webp", _SPRING_GH_ROUTE + "route-01_insulated_wall_web.webp"],
  r2: [_SPRING_GH_THUMB + "r2.webp", _SPRING_GH_ROUTE + "route-02_wall_conduit_web.webp"],
  r3: [_SPRING_GH_THUMB + "r3.webp", _SPRING_GH_ROUTE + "route-03_metal_duct_web.webp"],
  r4: [_SPRING_GH_THUMB + "r4.webp", _SPRING_GH_ROUTE + "route-04_surface_clip_web.webp"],
  r5: [_SPRING_GH_THUMB + "r5.webp", _SPRING_GH_ROUTE + "route-05_ladder_tray_web.webp"],
  r6: [_SPRING_GH_THUMB + "r6.webp", _SPRING_GH_ROUTE + "route-06_ground_duct_web.webp"],
  r7: [_SPRING_GH_THUMB + "r7.webp", _SPRING_GH_ROUTE + "route-07_ground_direct_web.webp"],
  rt1: [_SPRING_GH_ROUTE + "route1_thumb_common_web.webp", _SPRING_GH_ROUTE + "route1_thumb_common_web.webp"],
  rt2: [_SPRING_GH_ROUTE + "route2_thumb_air_indoor_tray_ceiling_web.webp", _SPRING_GH_ROUTE + "route2_thumb_air_indoor_tray_ceiling_web.webp"],
  rt3: [_SPRING_GH_ROUTE + "route3_thumb_ug_elp_duct_direct_web.webp", _SPRING_GH_ROUTE + "route3_thumb_ug_elp_duct_direct_web.webp"],
  p1: [_SPRING_GH_THUMB + "p1.webp", _SPRING_GH_PIPE + "01_g_rigid_steel_conduit.png"],
  p2: [_SPRING_GH_THUMB + "p2.webp", _SPRING_GH_PIPE + "02_c_thin_steel_conduit.png"],
  p3: [_SPRING_GH_THUMB + "p3.webp", _SPRING_GH_PIPE + "03_e_screwless_conduit.png"],
  p4: [_SPRING_GH_THUMB + "p4.webp", _SPRING_GH_PIPE + "04_hi_ve_rigid_pvc_conduit.png"],
  p5: [_SPRING_GH_THUMB + "p5.webp", _SPRING_GH_PIPE + "05_cd_flexible_conduit.png"],
  p6: [_SPRING_GH_THUMB + "p6.webp", _SPRING_GH_PIPE + "06_pf_flame_retardant_conduit.png"],
  p7: [_SPRING_GH_THUMB + "p7.webp", _SPRING_GH_PIPE + "07_flexible_metal_conduit_type1.png"],
  p8: [_SPRING_GH_THUMB + "p8.webp", _SPRING_GH_PIPE + "08_waterproof_flexible_conduit_type2.png"],
  p9: [_SPRING_GH_THUMB + "p9.webp", _SPRING_GH_PIPE + "09_elp_corrugated_pe_conduit.png"],
  p10: [_SPRING_GH_THUMB + "p10.webp", _SPRING_GH_PIPE + "10_ladder_cable_tray.png"],
  p11: [_SPRING_GH_THUMB + "p11.webp", _SPRING_GH_PIPE + "11_metal_duct_raceway.png"],
  w1: [_SPRING_GH_THUMB + "w1.webp", _SPRING_GH_WIRE + "01_hfix_iv_single_core_wire.png"],
  w2: [_SPRING_GH_THUMB + "w2.webp", _SPRING_GH_WIRE + "02_kiv_fine_strand_wire.png"],
  w3: [_SPRING_GH_THUMB + "w3.webp", _SPRING_GH_WIRE + "03_fcv_tfr_cv_hfco_multicore_cable.png"],
  w4: [_SPRING_GH_THUMB + "w4.webp", _SPRING_GH_WIRE + "04_fcv_tfr_cv_hfco_single_core_cable.png"],
  w5: [_SPRING_GH_THUMB + "w5.webp", _SPRING_GH_WIRE + "05_fvv_vv_multicore_cable.png"],
  w6: [_SPRING_GH_THUMB + "w6.webp", _SPRING_GH_WIRE + "06_vvf_flat_cable.png"],
  w7: [_SPRING_GH_THUMB + "w7.webp", _SPRING_GH_WIRE + "07_tfr8_nfr8_tfr3_nfr3_fire_resistant_cable.png"],
  w8: [_SPRING_GH_THUMB + "w8.webp", _SPRING_GH_WIRE + "08_hfcco_fcvv_cvv_control_cable.png"],
  w9: [_SPRING_GH_THUMB + "w9.webp", _SPRING_GH_WIRE + "09_vct_pnct_rubber_cable.png"],
  b2: [_SPRING_GH_THUMB + "b2.webp", _SPRING_GH_BRK + "02_ks_elb_ls_32grc.png"],
  b3: [_SPRING_GH_THUMB + "b3.webp", _SPRING_GH_BRK + "03_ks_mccb_ls_abs.png"],
  b4: [_SPRING_GH_THUMB + "b4.webp", _SPRING_GH_BRK + "04_iec_mccb_schneider_nsx.png"],
  b5: [_SPRING_GH_THUMB + "b5.webp", _SPRING_GH_BRK + "05_mcb_ls_bk63h.png"],
  b6: [_SPRING_GH_THUMB + "b6.webp", _SPRING_GH_BRK + "06_mcb_type_b_legrand_b16.png"],
  b7: [_SPRING_GH_THUMB + "b7.webp", _SPRING_GH_BRK + "07_mcb_type_c_legrand_c16.png"],
  b8: [_SPRING_GH_THUMB + "b8.webp", _SPRING_GH_BRK + "08_mcb_type_d_siemens_d16.png"]
};
const GUIDE_MEDIA = {
  G: { img: _SPRING_IMG.p1, url: _SPRING_BLOG_PIPE + "pipe-01", alt: "후강 전선관 (G)" },
  C: { img: _SPRING_IMG.p2, url: _SPRING_BLOG_PIPE + "pipe-02", alt: "박강 전선관 (C)" },
  E: { img: _SPRING_IMG.p3, url: _SPRING_BLOG_PIPE + "pipe-03", alt: "나사없는 전선관 (E)" },
  HI_VE: { img: _SPRING_IMG.p4, url: _SPRING_BLOG_PIPE + "pipe-04", alt: "HI관 · PVC관 (HI-VE)" },
  CD: { img: _SPRING_IMG.p5, url: _SPRING_BLOG_PIPE + "pipe-05", alt: "CD관 (CD)" },
  PF: { img: _SPRING_IMG.p6, url: _SPRING_BLOG_PIPE + "pipe-06", alt: "난연 CD관 (PF)" },
  FLEX1: { img: _SPRING_IMG.p7, url: _SPRING_BLOG_PIPE + "pipe-07", alt: "후렉시블 (1종)" },
  FLEX2: { img: _SPRING_IMG.p8, url: _SPRING_BLOG_PIPE + "pipe-08", alt: "방수 후렉시블 (2종)" },
  ELP: { img: _SPRING_IMG.p9, url: _SPRING_BLOG_PIPE + "pipe-09", alt: "ELP관" },
  insulated_wall: { img: _SPRING_IMG.r1, url: _SPRING_BLOG_ROUTE + "route-01", alt: "단열재 속 (A1·A2)" },
  wall_conduit: { img: _SPRING_IMG.r2, url: _SPRING_BLOG_ROUTE + "route-02", alt: "일반 배관 (B1·B2)" },
  metal_duct: { img: _SPRING_IMG.r3, url: _SPRING_BLOG_ROUTE + "route-03", alt: "금속덕트 (B1·B2)" },
  surface_clip: { img: _SPRING_IMG.r4, url: _SPRING_BLOG_ROUTE + "route-04", alt: "직접고정 (C)" },
  ladder_tray: { img: _SPRING_IMG.r5, url: _SPRING_BLOG_ROUTE + "route-05", alt: "트레이 (E·F)" },
  ground_duct: { img: _SPRING_IMG.r6, url: _SPRING_BLOG_ROUTE + "route-06", alt: "지중 관로 (D1)" },
  ground_direct: { img: _SPRING_IMG.r7, url: _SPRING_BLOG_ROUTE + "route-07", alt: "지중 직접 매설 (D2)" },
  HFIX: { img: _SPRING_IMG.w1, url: _SPRING_BLOG_WIRE + "wire-01", alt: "HFIX" },
  PVC_WIRE: { img: _SPRING_IMG.w1, url: _SPRING_BLOG_WIRE + "wire-02", alt: "비닐절연전선 (IV)" },
  KIV: { img: _SPRING_IMG.w2, url: _SPRING_BLOG_WIRE + "wire-03", alt: "KIV" },
  FCV_MULTI: { img: _SPRING_IMG.w3, url: _SPRING_BLOG_WIRE + "wire-04", alt: "F-CV / TFR-CV (다심)" },
  FCV_SINGLE: { img: _SPRING_IMG.w4, url: _SPRING_BLOG_WIRE + "wire-05", alt: "F-CV / TFR-CV (단심)" },
  CV_MULTI: { img: _SPRING_IMG.w3, url: _SPRING_BLOG_WIRE + "wire-06", alt: "CV (다심)" },
  CV_SINGLE: { img: _SPRING_IMG.w4, url: _SPRING_BLOG_WIRE + "wire-07", alt: "CV (단심)" },
  FVV_MULTI: { img: _SPRING_IMG.w5, url: _SPRING_BLOG_WIRE + "wire-08", alt: "F-VV / TFR-VV (다심)" },
  VV_MULTI: { img: _SPRING_IMG.w5, url: _SPRING_BLOG_WIRE + "wire-09", alt: "VV (다심)" },
  VVF_MULTI: { img: _SPRING_IMG.w6, url: _SPRING_BLOG_WIRE + "wire-10", alt: "VVF (로맥스)" },
  TFR8_MULTI: { img: _SPRING_IMG.w7, url: _SPRING_BLOG_WIRE + "wire-11", alt: "TFR-8 / FR-8 (다심)" },
  NFR8_MULTI: { img: _SPRING_IMG.w7, url: _SPRING_BLOG_WIRE + "wire-12", alt: "NFR-8 / HFR-8 (다심)" },
  TFR3_MULTI: { img: _SPRING_IMG.w7, url: _SPRING_BLOG_WIRE + "wire-13", alt: "TFR-3 / FR-3 (다심)" },
  NFR3_MULTI: { img: _SPRING_IMG.w7, url: _SPRING_BLOG_WIRE + "wire-14", alt: "NFR-3 / HFR-3 (다심)" },
  HFCO_MULTI: { img: _SPRING_IMG.w3, url: _SPRING_BLOG_WIRE + "wire-15", alt: "HFCO (다심)" },
  HFCO_SINGLE: { img: _SPRING_IMG.w4, url: _SPRING_BLOG_WIRE + "wire-16", alt: "HFCO (단심)" },
  HFCCO_MULTI: { img: _SPRING_IMG.w8, url: _SPRING_BLOG_WIRE + "wire-17", alt: "HFCCO (다심)" },
  FCVV_MULTI: { img: _SPRING_IMG.w8, url: _SPRING_BLOG_WIRE + "wire-18", alt: "F-CVV / TFR-CVV (다심)" },
  CVV_MULTI: { img: _SPRING_IMG.w8, url: _SPRING_BLOG_WIRE + "wire-19", alt: "CVV / CVV-S (다심)" },
  VCT_MULTI: { img: _SPRING_IMG.w9, url: _SPRING_BLOG_WIRE + "wire-20", alt: "VCT / VCTF (다심)" },
  PNCT_MULTI: { img: _SPRING_IMG.w9, url: _SPRING_BLOG_WIRE + "wire-21", alt: "2PNCT / 3PNCT (다심)" },
  mccb_ks: { img: _SPRING_IMG.b3, url: _SPRING_BLOG_BRK + "breaker-03-01", alt: "MCCB (KS)" },
  mccb_iec: { img: _SPRING_IMG.b4, url: _SPRING_BLOG_BRK + "breaker-03-02", alt: "MCCB (IEC)" },
  mcb: { img: _SPRING_IMG.b5, url: _SPRING_BLOG_BRK + "breaker-04", alt: "MCB (소형 차단기)" },
  curve_B: { img: _SPRING_IMG.b6, url: _SPRING_BLOG_BRK + "breaker-05", alt: "MCB B형" },
  curve_C: { img: _SPRING_IMG.b7, url: _SPRING_BLOG_BRK + "breaker-05", alt: "MCB C형" },
  curve_D: { img: _SPRING_IMG.b8, url: _SPRING_BLOG_BRK + "breaker-05", alt: "MCB D형" },
  rcd_elb: { img: _SPRING_IMG.b2, url: _SPRING_BLOG_BRK + "breaker-01", alt: "누전차단기 (ELB)" },
  supply_HV: { img: _SPRING_IMG.s_hv, url: _SPRING_BLOG_SUPPLY + "hv", alt: "고압수전 건물 (HV)" },
  supply_LV: { img: _SPRING_IMG.s_lv, url: _SPRING_BLOG_SUPPLY + "lv", alt: "저압수전 건물 (LV)" },
  phase_three4w: { img: _SPRING_IMG.p_3p4w, url: _SPRING_BLOG_SUPPLY + "3p4w", alt: "3상 4선 (3P 4W)" },
  phase_three3w: { img: _SPRING_IMG.p_3p3w, url: _SPRING_BLOG_SUPPLY + "3p3w", alt: "3상 3선 (3P 3W)" },
  phase_single2w: { img: _SPRING_IMG.p_1p2w, url: _SPRING_BLOG_SUPPLY + "1p2w", alt: "단상 2선 (1P 2W)" },
  phase_single3w: { img: _SPRING_IMG.p_1p3w, url: _SPRING_BLOG_SUPPLY + "1p3w", alt: "단상 3선 (1P 3W)" },
  sys_TN: { img: _SPRING_IMG.g_tn, url: _SPRING_BLOG_GND + "tn", alt: "TN 접지 계통" },
  sys_TT: { img: _SPRING_IMG.g_tt, url: _SPRING_BLOG_GND + "tt", alt: "TT 접지 계통" },
  sys_IT: { img: _SPRING_IMG.g_it, url: _SPRING_BLOG_GND + "it", alt: "IT 접지 계통" },
  pe_unprot: { img: _SPRING_IMG.g_pe, url: _SPRING_BLOG_GND + "pe-exposed", alt: "PE 단독노출 (보호도체)" },
  sc_what: { img: _SPRING_IMG.sc_vector, url: _SPRING_BLOG_SC + "sc-what", alt: "KEC 단락 검토" },
  sc_tr: { img: _SPRING_IMG.sc_topdown, url: _SPRING_BLOG_SC + "sc-tr", alt: "변압기 직하 단락전류 계산" },
  sc_decay: { img: _SPRING_IMG.sc_3p1p, url: _SPRING_BLOG_SC + "sc-decay", alt: "단락전류 감쇠 · 말단 분전반 적용(1부)" },
  sc_up_trunk: { img: _SPRING_IMG.sc_3p1p, url: _SPRING_BLOG_SC2, alt: "2·3차 앞쪽 간선 추가 (단락전류 감쇄)" },
  sc_why: { img: _SPRING_IMG.sc_why, url: _SPRING_BLOG_SC + "sc-why", alt: "차단용량(Icu) 선정" },
  sc_solution: { img: _SPRING_IMG.sc_solution, url: _SPRING_BLOG_SC + "sc-solution", alt: "단락 차단시간 · 후비보호" },
  motor_compare: { img: _SPRING_IMG.m_compare, url: _SPRING_BLOG_MOTOR + "compare", alt: "전동기 기동방식 3종 비교" },
  motor_dol: { img: _SPRING_IMG.m_dol, url: _SPRING_BLOG_MOTOR + "dol", alt: "직입 기동 (DOL)" },
  motor_yd: { img: _SPRING_IMG.m_yd, url: _SPRING_BLOG_MOTOR + "yd", alt: "Y-Δ 기동" },
  motor_yd_sec: { img: _SPRING_IMG.m_yd_sec, url: _SPRING_BLOG_MOTOR + "yd-principle", alt: "Y-Δ 6선 구간 원리" },
  motor_vfd: { img: _SPRING_IMG.m_vfd, url: _SPRING_BLOG_MOTOR + "vfd", alt: "인버터 기동 (VFD)" },
  route_circuits: { img: _SPRING_IMG.rt1, url: _SPRING_BLOG_ROUTE1 + "#route1-circ", alt: "회로 수 · 배관 수 · 병렬 포설 (1편·공통)" },
  route_parallel: { img: _SPRING_IMG.rt1, url: _SPRING_BLOG_ROUTE1 + "#route1-when", alt: "병렬 포설 적용 기준 (1편·공통)" },
  route_pipe_common: { img: _SPRING_IMG.rt1, url: _SPRING_BLOG_ROUTE1 + "#route1-pipe", alt: "1관 합입 vs 관당 1회로 (1편·공통)" },
  route_pipe_air: { img: _SPRING_IMG.rt2, url: _SPRING_BLOG_ROUTE2 + "#route2-combo", alt: "지상 배선 — 1관 합입 vs 관 분리 (2편·지상)" },
  route_ceil: { img: [_SPRING_GH_RUX + "route_ceil_web.webp", _SPRING_GH_RUX + "route_ceil_web.webp"], url: _SPRING_BLOG_ROUTE2 + "#route2-ceiling", alt: "이중 천장 · 합성수지관 제한 (2편·지상)" },
  route_tray: { img: _SPRING_IMG.rt2, url: _SPRING_BLOG_ROUTE2 + "#route2-3step", alt: "트레이 배치 형태 · 단수 방열 순서 (2편·지상)" },
  route_ug_space: { img: _SPRING_IMG.rt3, url: _SPRING_BLOG_ROUTE3 + "#route3-elp", alt: "지중 관로 간격과 방열 (3편·지중)" },
  route_ug_direct: { img: _SPRING_IMG.rt3, url: _SPRING_BLOG_ROUTE3 + "#route3-soil", alt: "지중 직매 케이블 간격과 방열 (3편·지중)" },
  route_ug_soil: { img: _SPRING_IMG.rt3, url: _SPRING_BLOG_ROUTE3 + "#route3-soil", alt: "지중 토양 상태별 방열 보정 (3편·지중)" }
};
(() => {
  const B = [_SPRING_BLOG_ROUTE1 + "#route1-circ", _SPRING_BLOG_ROUTE1 + "#route1-when", _SPRING_BLOG_ROUTE1 + "#route1-pipe", _SPRING_BLOG_ROUTE2 + "#route2-3step", _SPRING_BLOG_ROUTE2 + "#route2-combo", _SPRING_BLOG_ROUTE2 + "#route2-ceiling", _SPRING_BLOG_ROUTE3 + "#route3-elp", _SPRING_BLOG_ROUTE3 + "#route3-soil", _SPRING_BLOG_ROUTE3 + "#route3-parallel"];
  const add = (k, f, bi, alt) => { const u = _SPRING_GH_RUX + f + "_web.webp"; GUIDE_MEDIA[k] = { img: [u, u], url: B[bi], alt }; };
  [["route_zone_air",3,"지상 배선"],["route_zone_ug",6,"지중 배선"],["route_circ_1",0,"1회로 단독"],["route_circ_2",0,"2회로 다회로"],["route_circ_3p",0,"3회로 이상 다회로"],["route_par_toggle",1,"병렬 포설 (내 회로 분할)"],["route_pipe_multi_shared",2,"다회로 · 1관 합입"],["route_pipe_multi_sep",4,"다회로 · 관당 1회로"],["route_pipe_par1_shared",2,"단독 병렬 · 1관 합입"],["route_pipe_par1_sep",4,"단독 병렬 · 관 분리"],["route_pipe_par_multi_sep",4,"다회로 병렬 · 관 분리"],["route_tray_bundled",3,"트레이 묶음 포설"],["route_ug_duct_touch",6,"지중 관로 · 붙여 매설"],["route_ug_duct_space",6,"지중 관로 · 이격 매설"],["route_ug_dir_touch",7,"지중 직매 · 붙여 매설"],["route_ug_dir_space",7,"지중 직매 · 이격 매설"],["route_ug_soil_wet",7,"지중 토양 · 습윤"],["route_ug_soil_normal",7,"지중 토양 · 보통"],["route_ug_soil_dry",7,"지중 토양 · 건조"]].forEach(([k,bi,a]) => add(k, k, bi, a));
  add("route_par_toggle_ug", "route_par_toggle", 8, "지중 병렬 포설 (내 회로 분할)");
  [1,2,3].forEach(c => [2,3,4].forEach(p => add(`route_par_c${c}_${p}`, `route_par_c${c}_${p}`, 1, `${c===1?"단독 1회로":(c===2?"2회로":"3회로 이상")} · 내 회로 ${p}병렬`)));
  [["ladder","사다리형"],["vent","환기형"],["solid","막힘형"]].forEach(([t,l]) => [1,2,3,4].forEach(n => add(`route_tray_${t}_${n}`, `route_tray_${t}_${n}`, 3, `${l} 트레이 ${n===4?"4~6":n}단`)));
  [1,2,3].forEach(c => [1,2,3,4].forEach(p => { if (c === 1 && p === 1) return; const cl = c === 1 ? "1회로 단독" : (c === 2 ? "2회로" : "3회로 이상"); const pl = p === 1 ? "" : ` · ${p}병렬`; add(`route_pipe_c${c}_p${p}_sep`, `route_pipe_c${c}_p${p}_sep`, 4, `${cl}${pl} · 관 분리`); if (c === 1 || p === 1) add(`route_pipe_c${c}_p${p}_shared`, `route_pipe_c${c}_p${p}_shared`, 2, `${cl}${pl} · 1관 합입`); }));
  const GH = "https://yonggook.github.io/kec-calculator/spring/", BL = "https://unicyberdog.blogspot.com/2026/12/";
  const add2 = (k, dir, f, slug, alt) => { const u = GH + dir + "/" + f + "_web.webp"; GUIDE_MEDIA[k] = { img: [u, u], url: BL + slug, alt }; };
  [["motor_std","motor_std_nameplate","compare","표준 용량표 (kW·HP)"],["motor_duty_3s","motor_duty_3s","dol","일반 3초 기동"],["motor_duty_10s","motor_duty_10s","dol","중부하 10초 기동"],["motor_yd_main","motor_yd_main100","yd-principle","Y-Δ 주회로 (100%)"],["motor_yd_branch","motor_yd_6wire58","yd-principle","Y-Δ 6선 (58%)"]].forEach(([k,f,s,a])=>{const u=_SPRING_GH_M3D+f+"_web.webp";GUIDE_MEDIA[k]={img:[u,u],url:_SPRING_BLOG_MOTOR+s,alt:a};});
  const BL_PRESET = "https://unicyberdog.blogspot.com/2027/01/kec.html#";
  [["preset_biz","thumb_preset_biz","preset-biz","빌딩 현장 북마크"],["preset_shop","thumb_preset_shop","preset-shop","상가 현장 북마크"],["preset_motor","thumb_preset_motor","preset-motor","공장 현장 북마크"],["preset_home","thumb_preset_home","preset-home","주택 현장 북마크"]].forEach(([k,f,a,alt])=>{const u=GH+"preset/"+f+"_web.webp";GUIDE_MEDIA[k]={img:[u,u],url:BL_PRESET+a,alt};});
  [["load_power","load_ux","thumb_load_power","22-kw-kec-4.html#load-power","전력 부하"],["load_motor","load_ux","thumb_load_motor","22-kw-kec-4.html#load-motor","전동기 부하"],["load_light","load_ux","thumb_load_lighting","22-kw-kec-4.html#load-lighting","조명 부하"],["load_ctrl","load_ux","thumb_load_control","22-kw-kec-4.html#load-control","제어 부하"],["load_pf","load_ux","thumb_load_pf","15-kw-1-60-60.html#load-pf","역률"],["load_eff","load_ux","thumb_load_eff","15-kw-1-60-60.html#load-eff","효율"],["load_harm","load_ux","thumb_load_harm","15-kw-1-60-60.html#load-harm","고조파"],["route_temp","route_temp_vdrop","thumb_route_temp","blog-post_29.html#route-temp","주위·지중 온도"],["route_len","route_temp_vdrop","thumb_route_len","1_01975160450.html#route-len","전선 길이"],["route_vdrop","route_temp_vdrop","thumb_route_vdrop","1_01975160450.html#route-vdrop","전압 강하 (간략식·일반식)"],["route_updrop","route_temp_vdrop","thumb_route_updrop","1_01975160450.html#route-updrop","전단 전압 강하"],["route_mixed","mixed_cap","thumb_route_mixed","13333-23.html#mixed-why","혼합 입선과 점유율 1/3"],["route_mixed_calc","mixed_cap","thumb_route_mixed","13333-23.html#mixed-calc","혼합 입선 단면적 계산"],["cap_kw","mixed_cap","thumb_cap_kw","4kw-hp-kva.html#cap-kw","부하 용량 (kW)"],["cap_hp","mixed_cap","thumb_cap_hp","4kw-hp-kva.html#cap-hp","모터 마력 (HP)"],["cap_kva","mixed_cap","thumb_cap_kva","4kw-hp-kva.html#cap-kva","입력 피상전력 (kVA)"],["cap_amp","mixed_cap","thumb_cap_amp","4kw-hp-kva.html#cap-amp","정격전류 (A)"]].forEach(a => add2(...a));
})();
function getRouteZoneMedia(v) { return v === "ug" ? "route_zone_ug" : "route_zone_air"; }
function getRouteCircMedia(n) { const k = Number(n) || 1; return k <= 1 ? "route_circ_1" : (k === 2 ? "route_circ_2" : "route_circ_3p"); }
function getRouteParToggleMedia() { return st.zone === "ug" ? "route_par_toggle_ug" : "route_par_toggle"; }
function getRouteParMedia(p) { const c = Math.min(3, Math.max(1, Number(st.circuits) || 1)); const pn = Math.min(4, Math.max(2, Number(p || st.parallel) || 2)); return `route_par_c${c}_${pn}`; }
function getRoutePipeMedia(cg) { const m = cg || st.cg; const c = Math.min(3, Math.max(1, Number(st.circuits) || 1)); const par = !!document.getElementById("chkParallel")?.checked; const p = par ? Math.min(4, Math.max(2, Number(st.parallel) || 2)) : 1; if (c === 1 && p === 1) return m === "shared" ? "route_pipe_multi_shared" : "route_pipe_multi_sep"; if (m === "shared") return (c === 1 || p === 1) ? `route_pipe_c${c}_p${p}_shared` : "route_pipe_multi_shared"; return `route_pipe_c${c}_p${p}_sep`; }
function getRouteTrayMedia(lay, tiers) { const l = lay || st.layout; if (l === "bundled") return "route_tray_bundled"; const tp = l === "ventTray" ? "vent" : (l === "solidTray" ? "solid" : "ladder"); const tn = Math.min(4, Math.max(1, Number(tiers || st.tiers) || 1)); return `route_tray_${tp}_${tn}`; }
function getRouteUgLayoutMedia(lay) { const l = lay || st.layout; if (st.route === "ground_direct") return l === "d2_touch" ? "route_ug_dir_touch" : "route_ug_dir_space"; if (st.route === "ground_duct") return l === "d1_touch" ? "route_ug_duct_touch" : "route_ug_duct_space"; return null; }
function getRouteSoilMedia(v) { return (v === "wet" || v === "dry") ? `route_ug_soil_${v}` : "route_ug_soil_normal"; }
const GUIDE_OVERVIEW = "";
function setGuide(id, payload, mediaKey) { const isObj = payload && typeof payload === "object"; const txt = (isObj ? payload.html : payload) || ""; const mKey = isObj ? payload.media : (mediaKey || null); const has = Boolean(String(txt).replace(/<[^>]*>/g, "").trim()); const el = document.getElementById("globalGuideTxt"); if (el) el.innerHTML = txt; const mob = document.getElementById("mobileGuideDrop"); if (mob) mob.innerHTML = txt; const box = document.getElementById("globalGuide"); if (box) { box.classList.toggle("is-empty", !has); box.scrollTop = 0; } if (has && typeof showMobFloatGuide === "function" && mobGuideOpen && _appBooted && !(typeof isDeskHoverMode === "function" && isDeskHoverMode())) showMobFloatGuide(txt, _lastGuideAnchor, 0, mKey); else if (!has && typeof hideMobFloatGuide === "function") hideMobFloatGuide(); }
