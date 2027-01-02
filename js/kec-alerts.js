let _cardScrollT = 0;
let _scrollAnimId = 0;
function cancelSmoothScroll() {
  if (_scrollAnimId && typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(_scrollAnimId);
  }
  _scrollAnimId = 0;
  clearTimeout(_cardScrollT);
}
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("wheel", cancelSmoothScroll, { passive: true });
  window.addEventListener("touchstart", cancelSmoothScroll, { passive: true });
}
function smoothScrollFollow(getTargetY, durMs, delayMs = 0) {
  cancelSmoothScroll();
  if (typeof window === "undefined" || typeof window.scrollTo !== "function") return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const y = getTargetY();
    if (typeof y === "number") window.scrollTo(0, y);
    return;
  }
  const run = () => {
    if (typeof requestAnimationFrame !== "function" || typeof performance === "undefined") {
      const y = getTargetY();
      if (typeof y === "number") window.scrollTo({ top: y, behavior: "smooth" });
      return;
    }
    const startY = window.scrollY || window.pageYOffset || 0;
    const startT = performance.now();
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    const step = now => {
      const targetY = getTargetY();
      if (typeof targetY !== "number") { _scrollAnimId = 0; return; }
      const p = Math.min(1, Math.max(0, (now - startT) / durMs));
      const curY = Math.round(startY + (targetY - startY) * easeOut(p));
      window.scrollTo(0, curY);
      if (p < 1) {
        _scrollAnimId = requestAnimationFrame(step);
      } else {
        _scrollAnimId = 0;
      }
    };
    _scrollAnimId = requestAnimationFrame(step);
  };
  if (delayMs > 0) _cardScrollT = setTimeout(run, delayMs);
  else run();
}
function scrollToOpenedCard(card) {
  if (!_appBooted || typeof window === "undefined" || !card) return;
  if ((window.innerWidth || 999) < 880 && typeof document !== "undefined" && document.querySelector(".top-glass.cdo-mob-hud-wrap")) return;
  const stepNum = Number(card.dataset && card.dataset.step);
  if (stepNum === 1) return;
  const getTopOff = () => {
    const deskNow = (window.innerWidth || 999) >= 880;
    if (deskNow) return 12;
    const live = document.querySelector(".top-glass") || document.getElementById("liveBar");
    const liveH = live && live.getBoundingClientRect ? live.getBoundingClientRect().height : 96;
    return liveH + 10;
  };
  if (card.getBoundingClientRect) {
    const r0 = card.getBoundingClientRect();
    const topOff0 = getTopOff();
    const head0 = card.querySelector ? card.querySelector(".card-head") : null;
    const inner0 = card.querySelector ? card.querySelector(".card-body-inner") : null;
    const estH0 = (head0 ? head0.offsetHeight : 56) + (inner0 ? inner0.scrollHeight : 280) + 18;
    const vh0 = window.innerHeight || 760;
    if (r0.top >= topOff0 && r0.top + estH0 <= vh0 - 16) return;
  }
  smoothScrollFollow(() => {
    if (!card.classList.contains("open") || !card.getBoundingClientRect) return null;
    const sy = window.scrollY || window.pageYOffset || 0;
    const r = card.getBoundingClientRect();
    const topOff = getTopOff();
    const head = card.querySelector ? card.querySelector(".card-head") : null;
    const inner = card.querySelector ? card.querySelector(".card-body-inner") : null;
    const estH = (head ? head.offsetHeight : 56) + (inner ? inner.scrollHeight : 280) + 18;
    const vh = window.innerHeight || 760;
    const curTop = r.top + sy;
    if (estH >= vh - topOff - 16 || r.top < topOff) return Math.max(0, Math.round(curTop - topOff));
    if (r.top + estH > vh - 16) return Math.max(0, Math.round(curTop + estH - (vh - 16)));
    return null;
  }, 480, 0);
}
function goStep(n) {
  let opened = null;
  document.querySelectorAll(".card").forEach(c => {
    const on = Number(c.dataset.step) === n;
    c.classList.toggle("open", on);
    if (on) opened = c;
  });
  if (opened) scrollToOpenedCard(opened);
}

let _appBooted = false;
function syncConduitAndCableOptions() {
  const ceilOn = document.getElementById("chkCeil").checked;
  const selC = document.getElementById("selConduit");
  let allowedC = [];
  if (st.route === "ground_duct") allowedC = ALL_CONDUITS.filter(([k]) => k === "ELP");
  else if (st.route === "wall_conduit" || st.route === "insulated_wall") allowedC = ALL_CONDUITS.filter(([k, , , isResin]) => k !== "ELP" && (!ceilOn || !isResin));
  if (allowedC.length) {
    if (!allowedC.some(([k]) => k === st.conduit)) {
      const nextC = st.route === "ground_duct" ? "ELP" : (ceilOn ? (Number(st.len) > 4 ? "FLEX2" : "FLEX1") : "HI_VE");
      st.conduit = nextC;
      if (_appBooted) {
        const nextLbl = (ALL_CONDUITS.find(x => x[0] === nextC) || [])[2] || nextC;
        showToast(ceilOn ? `이중 천장 규정으로 ${nextLbl} 배관으로 자동 전환` : `시공 규정으로 ${nextLbl} 배관으로 자동 전환`);
      }
    }
    selC.innerHTML = allowedC.map(([k, lbl]) => `<option value="${k}"${k === st.conduit ? " selected" : ""}>${lbl}</option>`).join("");
  }
  const selCab = document.getElementById("selCable");
  let allowedCab = ALL_CABLES;
  if (st.route === "ladder_tray") allowedCab = ALL_CABLES.filter(([, , , type, isFR]) => type !== "single" && isFR);
  else if (st.route === "ground_duct" || st.route === "ground_direct") allowedCab = ALL_CABLES.filter(([, , , type, , ugOk]) => type !== "single" && ugOk);
  else if (st.route === "surface_clip") allowedCab = ALL_CABLES.filter(([, , , type]) => type !== "single");
  if (!allowedCab.some(([k]) => k === st.cable)) {
    st.cable = allowedCab[0][0];
    if (_appBooted) {
      const cabLbl = allowedCab[0][2] || st.cable;
      const reason = st.route === "ladder_tray" ? "트레이 난연 규정" : (st.zone === "ug" ? "지중 매설 규정" : "시공 규정");
      showToast(`${reason}으로 ${cabLbl} 전선으로 자동 전환`);
    }
  }
  const cabGrpMap = {
    FCV_MULTI:"일반 전력용", FCV_SINGLE:"일반 전력용", HFIX:"일반 전력용", CV_MULTI:"일반 전력용", CV_SINGLE:"일반 전력용",
    PVC_WIRE:"일반 전력용", KIV:"일반 전력용", FVV_MULTI:"일반 전력용", VV_MULTI:"일반 전력용", VVF_MULTI:"일반 전력용",
    HFCO_MULTI:"일반 전력용", HFCO_SINGLE:"일반 전력용",
    TFR8_MULTI:"내화·내열 (소방)", NFR8_MULTI:"내화·내열 (소방)", TFR3_MULTI:"내화·내열 (소방)", NFR3_MULTI:"내화·내열 (소방)",
    HFCCO_MULTI:"제어·신호용", FCVV_MULTI:"제어·신호용", CVV_MULTI:"제어·신호용",
    VCT_MULTI:"이동기기용", PNCT_MULTI:"이동기기용"
  };
  const grpOrder = ["일반 전력용", "내화·내열 (소방)", "제어·신호용", "이동기기용"];
  selCab.innerHTML = grpOrder.map(g => {
    const items = allowedCab.filter(([k]) => cabGrpMap[k] === g);
    if (!items.length) return "";
    return `<optgroup label="${g}">` + items.map(([k, lbl]) => `<option value="${k}"${k === st.cable ? " selected" : ""}>${lbl}</option>`).join("") + `</optgroup>`;
  }).join("");
}

function syncLayoutOptions() {
  const sel = document.getElementById("selLayout");
  const opts = LAYOUT_OPTS[st.route];
  if (!opts) return;
  if (!opts.some(([v]) => v === st.layout)) st.layout = opts[0][0];
  sel.innerHTML = opts.map(([v, lbl]) => `<option value="${v}"${v === st.layout ? " selected" : ""}>${lbl}</option>`).join("");
}

function renderRoutes() {
  const sel = document.getElementById("selRoute");
  const list = ROUTES[st.zone];
  if (!list.some(r => r.val === st.route)) st.route = list[0].val;
  sel.innerHTML = list.map(r =>
    `<option value="${r.val}"${st.route === r.val ? " selected" : ""}>${r.label}</option>`
  ).join("");
  sel.value = st.route;
}
document.getElementById("selRoute").addEventListener("change", e => {
  const prevRoute = st.route;
  const list = ROUTES[st.zone];
  st.route = e.target.value;
  const isCondNow = (st.route === "wall_conduit" || st.route === "insulated_wall" || st.route === "ground_duct");
  const wasCondPrev = (prevRoute === "wall_conduit" || prevRoute === "insulated_wall" || prevRoute === "ground_duct");
  if (st.route === "ground_duct") st.conduit = "ELP";
  if (!isCondNow) st.cg = "shared";
  if (isCondNow && (!wasCondPrev || st.route === "ground_duct") && (Number(st.circuits) >= 2 || document.getElementById("chkParallel")?.checked)) {
    st.cg = "separate";
  }
  syncLayoutOptions();
  const found = list.find(r => r.val === st.route);
  if (found) setGuide("guide2", found.desc, found.val);
  syncUI();
});
document.getElementById("selRoute").addEventListener("focus", () => {
  const found = ROUTES[st.zone].find(r => r.val === st.route);
  if (found) setGuide("guide2", found.desc, found.val);
});

// Synced with db/breaker.json v1.2 (I-16 월초 점검 동시 대조 대상)
// 공식 카탈로그 원문 기준: LS ELECTRIC Metasol MCCB/ELCB 기종일람표 PDF (220/250V · 415/460V), 분전반용 ELB, BKN/RKJ-b MCB/RCBO
const SC_ICU_CATALOG = Object.freeze({
  version: "1.2",
  mcb_rcbo: { sym: "Icn", maxIn: 63, maxKa: 10, v220: [3, 4.5, 6, 10], v380: [3, 4.5, 6, 10] },
  elb_panel_220: { sym: "Icu", maxIn: 50, maxKa: 10, v220: [2.5, 5, 10] },
  elb_ind: [
    { af: 30,  v220: [30],              v220LowIn: [25], v380: [14],            v380LowIn: [10] },
    { af: 50,  v220: [30, 35, 100],     v380: [14, 18, 50] },
    { af: 60,  v220: [30, 35],          v380: [14, 18] },
    { af: 100, v220: [35],              v380: [18] },
    { af: 125, v220: [85, 100],         v380: [37, 50] },
    { af: 250, v220: [65, 85, 100],     v380: [26, 37, 50] },
    { af: 400, v220: [50, 75, 85, 125], v380: [37, 50, 65, 85] },
    { af: 630, v220: [50, 85, 125],     v380: [37, 65, 85], threePoleOnly: true },
    { af: 800, v220: [50, 85, 125],     v380: [37, 65, 85], threePoleOnly: true },
    { af: 1200,v220: [125],             v380: [85],         threePoleOnly: true }
  ],
  mccb_ks: [
    { af: 30,  v220: [30],              v220LowIn: [25], v380: [14],            v380LowIn: [10] },
    { af: 50,  v220: [30, 35, 100],     v380: [14, 18, 50] },
    { af: 60,  v220: [30, 35],          v380: [14, 18] },
    { af: 100, v220: [35, 50, 65],      v380: [18, 26, 31] },
    { af: 125, v220: [85, 100, 125],    v380: [37, 50, 60] },
    { af: 250, v220: [65, 85, 100, 125],v380: [26, 37, 50, 60] },
    { af: 400, v220: [50, 75, 85, 125], v380: [37, 50, 65, 85] },
    { af: 630, v220: [50, 85, 125],     v380: [37, 65, 85] },
    { af: 800, v220: [50, 85, 125],     v380: [37, 65, 85] },
    { af: 1200,v220: [100, 125],        v380: [65, 85] }
  ],
  mccb_iec: [
    { af: 250, v220: [85, 100, 150],    v380: [50, 85, 150] },
    { af: 630, v220: [85, 100, 150],    v380: [65, 85, 150] },
    { af: 800, v220: [85, 100, 150],    v380: [65, 100, 150] },
    { af: 1600,v220: [85, 100, 150],    v380: [50, 70, 150] }
  ]
});

function getScIcuCatalogPlan(stObj, resObj, iscKa) {
  const brk = (stObj && stObj.breaker) || "mccb_ks";
  const elbOn = Boolean(stObj && ((stObj.sys === "TT") || (stObj.sys === "TN" && String(stObj.rcd || "0") !== "0")));
  const ph = (stObj && stObj.phase) || "three4w";
  const is220 = (ph === "single2w" || ph === "single3w");
  const vKey = is220 ? "v220" : "v380";
  const voltLabel = is220 ? "220V" : "380V(460V보수)";
  const curIn = Math.max(1, Number((resObj && (resObj.In || (resObj.selected && resObj.selected.In))) || (stObj && stObj.manualIn) || 50));
  const isc = Math.max(0, Number(iscKa) || 0);

  const pickFrame = (arr, inA) => arr.find(f => inA <= f.af) || arr[arr.length - 1];
  const getStepsForFrame = (fr, inA) => {
    if (fr.af === 30 && inA <= 10) {
      return is220 ? (fr.v220LowIn || fr.v220) : (fr.v380LowIn || fr.v380);
    }
    return fr[vKey] || fr.v380;
  };

  // 1) MCB / RCBO (Icn: 3, 4.5, 6, 10 kA)
  if (brk === "mcb") {
    const steps = SC_ICU_CATALOG.mcb_rcbo[vKey];
    const valid = steps.filter(x => x >= Math.max(4.5, isc));
    const kindLbl = (elbOn && curIn <= 63) ? "RCBO" : "MCB";
    if (valid.length) {
      return {
        sym: "Icn", voltLabel, typeLabel: `${kindLbl} · ${voltLabel}`,
        af: 63, allSteps: steps, typeMax: 10, chips: valid.slice(0, 3), minStep: valid[0],
        needMccb: false, limitNote: ""
      };
    }
    // Over 10 kA -> suggest MCCB(KS) switch
    const mFr = pickFrame(SC_ICU_CATALOG.mccb_ks, curIn);
    const mSteps = getStepsForFrame(mFr, curIn);
    let mMin = mSteps.find(x => x >= isc) || null;
    let mAf = mFr.af;
    if (!mMin) {
      for (const f of SC_ICU_CATALOG.mccb_ks) {
        if (f.af < mFr.af) continue;
        const found = getStepsForFrame(f, curIn).find(x => x >= isc);
        if (found) { mMin = found; mAf = f.af; break; }
      }
    }
    return {
      sym: "Icn", voltLabel, typeLabel: `${kindLbl} · ${voltLabel}`,
      af: 63, allSteps: steps, typeMax: 10, chips: [], minStep: mMin,
      needMccb: true,
      limitNote: `${kindLbl} 시판 상한(Icn 10 kA) 초과 → 산업용 MCCB·ELB(${mMin ? `${mAf}AF · Icu ${mMin} kA 이상` : "고차단형"}) 전환 필요`
    };
  }

  // 2) Single-phase 220V ELB (In <= 50A): small panel ELB (<=10kA) vs industrial ELB (>10kA)
  if (elbOn && is220 && curIn <= 50 && brk !== "mccb_iec") {
    const pSteps = SC_ICU_CATALOG.elb_panel_220.v220;
    const pValid = pSteps.filter(x => x >= isc);
    if (pValid.length) {
      return {
        sym: "Icu", voltLabel, typeLabel: `분전반용 소형 ELB · 220V`,
        af: curIn <= 30 ? 30 : 50, allSteps: pSteps, typeMax: SC_ICU_CATALOG.elb_panel_220.maxKa, chips: pValid.slice(0, 3), minStep: pValid[0],
        needMccb: false, limitNote: ""
      };
    }
    // Over 10 kA on 220V -> pivot to industrial ELB
    const iFr = pickFrame(SC_ICU_CATALOG.elb_ind, curIn);
    const iSteps = getStepsForFrame(iFr, curIn);
    const iValid = iSteps.filter(x => x >= isc);
    if (iValid.length) {
      const iTypeMax = Math.max(...SC_ICU_CATALOG.elb_ind.filter(f => f.af >= iFr.af).map(f => { const s = getStepsForFrame(f, curIn); return s[s.length - 1] || 0; }));
      return {
        sym: "Icu", voltLabel, typeLabel: `산업용 ELB ${iFr.af}AF · 220V`,
        af: iFr.af, allSteps: iSteps, typeMax: iTypeMax, chips: iValid.slice(0, 3), minStep: iValid[0],
        needMccb: false,
        limitNote: `분전반용 소형 ELB 상한(10 kA) 초과 → 산업용 ELB(${iFr.af}AF · ${iValid[0]} kA 이상) 규격`
      };
    }
  }

  // 3) Industrial ELB (In <= 400A for 4P, or 3P) vs MCCB(KS) vs MCCB(IEC)
  const useElbTable = elbOn && brk !== "mccb_iec" && !(ph === "three4w" && curIn > 400);
  const tableKey = brk === "mccb_iec" ? "mccb_iec" : (useElbTable ? "elb_ind" : "mccb_ks");
  const table = SC_ICU_CATALOG[tableKey];
  const baseName = tableKey === "mccb_iec" ? "MCCB(IEC)" : (tableKey === "elb_ind" ? "산업용 ELB" : "MCCB(KS)");
  const fr = pickFrame(table, curIn);
  const steps = getStepsForFrame(fr, curIn);
  const typeMax = Math.max(...table.filter(f => f.af >= fr.af && !(useElbTable && ph === "three4w" && f.threePoleOnly)).map(f => { const s = getStepsForFrame(f, curIn); return s[s.length - 1] || 0; }));
  const valid = steps.filter(x => x >= isc);
  if (valid.length) {
    return {
      sym: "Icu", voltLabel, typeLabel: `${baseName} ${fr.af}AF · ${voltLabel}`,
      af: fr.af, allSteps: steps, typeMax, chips: valid.slice(0, 3), minStep: valid[0],
      needMccb: false, limitNote: ""
    };
  }
  // Exceeds current frame's max -> check larger frame in same table
  for (const up of table) {
    if (up.af <= fr.af) continue;
    if (useElbTable && ph === "three4w" && up.threePoleOnly) continue;
    const upValid = getStepsForFrame(up, curIn).filter(x => x >= isc);
    if (upValid.length) {
      const curMax = steps[steps.length - 1];
      return {
        sym: "Icu", voltLabel, typeLabel: `${baseName} ${fr.af}AF · ${voltLabel}`,
        af: fr.af, allSteps: steps, typeMax, chips: upValid.slice(0, 3), minStep: upValid[0],
        needMccb: false, frameUpAf: up.af,
        limitNote: `${baseName} ${fr.af}AF 시판 상한(${curMax} kA) 초과 → ${up.af}AF 이상(${upValid[0]} kA) 프레임 업 필요`
      };
    }
  }
  // Exceeds entire table -> recommend IEC high-breaking or MCCB+ZCT/ACB
  const curMax = steps[steps.length - 1];
  const iecFr = pickFrame(SC_ICU_CATALOG.mccb_iec, curIn);
  const iecMin = (iecFr[vKey] || iecFr.v380).find(x => x >= isc) || null;
  const fallbackNote = useElbTable
    ? `산업용 ELB 시판 상한(${curMax} kA) 초과 → MCCB(IEC) + ZCT·GFR 조합 검토 필요`
    : (iecMin ? `${baseName} 시판 상한(${curMax} kA) 초과 → MCCB(IEC) 고차단형(${iecMin} kA) 검토 필요` : `일반 MCCB 시판 상한(${curMax} kA) 초과 → ACB 또는 후비보호 검토 필요`);
  return {
    sym: "Icu", voltLabel, typeLabel: `${baseName} ${fr.af}AF · ${voltLabel}`,
    af: fr.af, allSteps: steps, typeMax, chips: [], minStep: iecMin,
    needMccb: false, needIec: Boolean(iecMin && tableKey !== "mccb_iec"),
    limitNote: fallbackNote
  };
}

// ===== [07] KEC_ALERTS: 경고·알림·자동해결 규칙 (향후 js/kec-alerts.js) =====
const clearManualLocks = () => { st.manualIn = ""; st.manualSize = ""; };
function fixSt(key, val) { return () => { clearManualLocks(); st[key] = val; syncUI(); }; }
function syncSeg(id, val) { document.querySelectorAll("#" + id + " .opt").forEach(x => x.classList.toggle("on", x.dataset.val === val)); }
let _lastClampToastKey = "";
function getEffectiveClampNotes() {
  const _elMap = [["inpCap","부하 용량"],["inpLen","전선 길이"],["inpUpVd","전단 전압 강하"],["inpMixedCount","혼합 입선"],["inpTrKva","변압기 용량"],["inpTrZ","변압기 %Z"],["inpIsc","예상 단락전류"],["inpScIcu","차단용량"],["inpScTime","단락 차단시간"]];
  const _emptyLbls = _elMap.filter(([id]) => { const e = document.getElementById(id); return e && String(e.value == null ? "" : e.value).trim() === ""; }).map(([, lbl]) => lbl);
  const _keep = arr => _emptyLbls.length ? arr.filter(n => !_emptyLbls.some(lbl => String(n || "").includes(lbl))) : arr;
  if (typeof LAST_CLAMP_NOTES !== "undefined" && Array.isArray(LAST_CLAMP_NOTES) && LAST_CLAMP_NOTES.length > 0) { const f = _keep(LAST_CLAMP_NOTES); if (f.length > 0) return f; }
  if (typeof BLUR_CLAMP_NOTES !== "undefined" && Array.isArray(BLUR_CLAMP_NOTES) && BLUR_CLAMP_NOTES.length > 0) { const f = _keep(BLUR_CLAMP_NOTES); if (f.length > 0) return f; }
  return [];
}
function normalizeAlertObj(a) {
  if (!a || typeof a !== "object") return { type: "tip", msg: String(a || "") };
  const t = (a.type === "err" || a.type === "check" || a.type === "tip") ? a.type : "tip";
  const m = String(a.msg !== undefined && a.msg !== null && a.msg !== "" ? a.msg : (a.title || ""));
  return (a.type === t && a.msg === m) ? a : Object.assign({}, a, { type: t, msg: m });
}

function getActiveAlerts() {
  const alerts = [];
  const nCktCur = Number(st.circuits);
  const canParallelNow =
    st.route === "metal_duct" || st.route === "ladder_tray" ||
    st.route === "ground_duct" || st.route === "ground_direct" ||
    (st.route === "wall_conduit" && (nCktCur <= 1 || st.cg === "separate"));
  const TRAY_OK_CABLES = new Set(["FCV_MULTI", "FVV_MULTI", "TFR8_MULTI", "NFR8_MULTI", "TFR3_MULTI", "NFR3_MULTI", "HFCO_MULTI", "HFCCO_MULTI", "FCVV_MULTI"]);
  const PAR_BAD_CABLES = new Set(["HFIX", "KIV", "PVC_WIRE", "CV_MULTI", "CV_SINGLE", "VV_MULTI", "VVF_MULTI", "VCT", "VCT_MULTI", "PNCT_MULTI", "2PNCT"]);
  const pvc70Set = new Set(["PVC_WIRE", "KIV", "FVV_MULTI", "VV_MULTI", "VVF_MULTI", "FCVV_MULTI", "CVV_MULTI", "VCT_MULTI"]);
  const ctrlCabSet = new Set(["CVV_MULTI", "FCVV_MULTI", "HFCCO_MULTI"]);

  const calcPhaseIsc = (ph, kva, z) => {
    const p3 = ph === "three4w" || ph === "three3w";
    return p3 ? (kva / (Math.sqrt(3) * 0.38 * (z / 100))) / 1000 : (kva / (0.22 * (z / 100))) / 1000;
  };
  const stdIcus = [6, 10, 15, 25, 35, 50, 65, 85, 100, 125, 150];

  // Dry-run KEC compliance verifier using exact buildCfgFromUI() schema
  const baseCfgNow = buildCfgFromUI();
  const normErrMsg = (m) => String(m || "").replace(/[0-9]+(?:\.[0-9]+)?/g, "#").slice(0, 42);
  const evalErrCats = (cfg, uiZone, uiCable, uiMotorMode) => {
    const cats = new Set();
    const r = calculateKEC(cfg);
    if (!r || !r.valid) { cats.add("invalid"); return cats; }
    const manualLow = Boolean(cfg.manualIn && Number(cfg.manualIn) < r.IB);
    if (manualLow) cats.add("manual_in_low");
    if (!r.calcPass || manualLow) cats.add("calc_fail");
    if (r.wireBlocked || r.failCause === "wire_blocked") cats.add("wire_blocked");
    if (cfg.peUnprot && (cfg.place === "surface_clip" || cfg.place === "ladder_tray") && r.pe && Number(r.pe.std) < 4) cats.add("pe_unprot");
    if (r.conduitRec && ((r.conduitRec.spec && (r.conduitRec.spec.includes("초과") || r.conduitRec.spec.includes("트레이 검토"))) || (cfg.place === "metal_duct" && r.selected && r.conduitRec.fillPct === null))) cats.add("conduit_over");
    if (r.sc && r.sc.enable && !r.sc.thermalPass) cats.add("sc_thermal");
    if (r.selected && r.selected.condVd === false) cats.add("vdrop");
    const elb = cfg.sys === "TT" || (cfg.sys === "TN" && Number(cfg.rcd) > 0);
    if (cfg.scEnable) {
      const est = cfg.scMode === "tr" ? calcPhaseIsc(cfg.phase, cfg.trKva || 500, cfg.trZ || 4.0) : (cfg.scIsc || 0);
      if (est > 150) cats.add("sc_limit");
      else if (est > cfg.scIcu && cfg.scIcu > 0) cats.add("sc_icu");
      if (cfg.breakerType === "mcb" && cfg.scIcu < 4.5) cats.add("mcb_icu_low");
      const refA = cfg.manualIn ? Number(cfg.manualIn) : (r.In || r.IB || 0);
      if (!elb && cfg.sys === "TN" && ((refA <= 32 && cfg.scTime > 0.4) || (refA > 32 && cfg.scTime > 5.0))) cats.add("tn_time");
    }
    const effMotorMode = uiMotorMode || st.motorMode;
    if (cfg.motorEnable && effMotorMode === "dol" && cfg.breakerType === "mcb" && cfg.mcbCurve === "B") cats.add("mcb_dol_b");
    const effZone = uiZone || st.zone;
    const effCable = uiCable || st.cable;
    if (effZone === "air" && pvc70Set.has(effCable) && cfg.temp >= 65) cats.add("pvc_65");
    if (cfg.place === "insulated_wall" && cfg.conduit === "CD") cats.add("cd_insul");
    if (cfg.place === "ladder_tray" && (effCable === "FCV_SINGLE" || effCable === "HFCO_SINGLE") && (!r || !r.selected || r.selected.size < 25 || r.selected.baseA == null)) cats.add("tray_single_25");
    if (effZone === "air" && cfg.temp >= 65 && (cfg.place === "wall_conduit" || cfg.place === "insulated_wall") && (cfg.conduit === "HI_VE" || cfg.conduit === "CD" || cfg.conduit === "PF")) cats.add("plastic_65");
    const vdBase = cfg.supply === "HV" ? (cfg.load === "lighting" ? 6 : 8) : (cfg.load === "lighting" ? 3 : 5);
    const vdAdd = (cfg.length || 0) > 100 ? Math.min(0.5, (cfg.length - 100) * 0.005) : 0;
    if ((cfg.upVdrop || 0) >= +(vdBase + vdAdd).toFixed(2)) cats.add("up_vd");
    if (Array.isArray(r.warnings)) {
      for (const w of r.warnings) {
        if (w.type === "err") {
          const m = String(w.msg || "");
          if (m.includes("차단기 용량(") && m.includes("단락전류(")) cats.add("sc_icu");
          else cats.add("eng:" + normErrMsg(m));
        }
      }
    }
    return cats;
  };
  let _baseErrCats = null;
  const getBaseErrCats = () => (_baseErrCats || (_baseErrCats = evalErrCats(baseCfgNow, st.zone, st.cable, st.motorMode)));
  const evalPatchErrCats = (patch) => {
    if (!patch) return new Set();
    const { _uiZone, _uiCable, _uiMotorMode, _keepManual, _strictWireAlt, _allowProgress, ...cfgPatch } = patch;
    const nextCfg = {
      ...baseCfgNow,
      ...(_keepManual ? {} : { manualIn: "", manualSize: "" }),
      ...cfgPatch
    };
    return evalErrCats(nextCfg, _uiZone, _uiCable, _uiMotorMode);
  };
  const isFixCfgSafe = (patch, opts) => {
    if (!patch) return true;
    const strictWireAlt = Boolean((opts && opts.strictWireAlt) || patch._strictWireAlt);
    const allowProgress = Boolean((opts && opts.allowProgress) || patch._allowProgress);
    const before = getBaseErrCats();
    const after = evalPatchErrCats(patch);
    if (before.has("invalid")) {
      const noNewBad = (!after.has("wire_blocked") || before.has("wire_blocked"))
        && (!after.has("pvc_65") || before.has("pvc_65"));
      if (!after.has("invalid") && noNewBad) return true;
      for (const c of after) {
        if (!before.has(c)) return false;
      }
      return after.size < before.size;
    }
    if (strictWireAlt) {
      if (after.has("invalid") || after.has("wire_blocked") || after.has("calc_fail")) return false;
      for (const c of after) {
        if (!before.has(c)) return false;
      }
      if (before.size > 0 && after.size >= before.size) return false;
      return true;
    }
    if (allowProgress) {
      if (after.has("invalid") || after.has("wire_blocked")) return false;
      return after.size < before.size || after.size === 0;
    }
    for (const c of after) {
      if (!before.has(c)) return false;
    }
    return true;
  };
  const filterSafeFixes = (list, opts) => list.filter(f => !f.dry || isFixCfgSafe(f.dry, opts)).slice(0, 3).map(({ label, fix, title, isPrimary }) => ({ label, fix, title: title || "", isPrimary: Boolean(isPrimary) }));
  const _capUnitLbl = () => ({ kw: "kW", hp: "HP", kva: "kVA", amp: "A" }[st.capMode] || "kW");
  const setCapExactSafe = (val, toastMsg) => {
    clearManualLocks();
    const cleanVal = Number(val) >= 10 ? Math.round(Number(val) * 10) / 10 : Math.round(Number(val) * 100) / 100;
    st.cap = String(cleanVal);
    const capEl = document.getElementById("inpCap");
    if (capEl) capEl.value = st.cap;
    syncUI();
    if (toastMsg) showToast(toastMsg);
  };
  const makeCapDryPatch = (v) => {
    if (st.capMode === "amp") return { ibMode: "amp", ib: v, kw: 0 };
    if (st.capMode === "hp") return { ibMode: "kw", kw: v * 0.746, ib: 0 };
    if (st.capMode === "kva") return { ibMode: "kw", kw: v * (Number(document.getElementById("selPf")?.value) || 0.85), ib: 0 };
    return { ibMode: "kw", kw: v, ib: 0 };
  };
  let _maxSafeCapCache = undefined;
  const findMaxSafeCap = () => {
    if (_maxSafeCapCache !== undefined) return _maxSafeCapCache;
    const cur = Number(st.cap) || 0;
    if (cur <= 0.2) { _maxSafeCapCache = null; return null; }
    const minTest = 0.1;
    if (evalPatchErrCats(makeCapDryPatch(minTest)).size > 0) {
      _maxSafeCapCache = null;
      return null;
    }
    let lo = minTest, hi = cur;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (evalPatchErrCats(makeCapDryPatch(mid)).size === 0) lo = mid;
      else hi = mid;
    }
    let cand = lo >= 10 ? Math.floor(lo) : Math.floor(lo * 10) / 10;
    if (cand < minTest || cand >= cur) { _maxSafeCapCache = null; return null; }
    if (evalPatchErrCats(makeCapDryPatch(cand)).size > 0) {
      cand = cand >= 10 ? cand - 1 : Math.floor((cand - 0.1) * 10) / 10;
      if (cand < minTest || evalPatchErrCats(makeCapDryPatch(cand)).size > 0) {
        _maxSafeCapCache = null;
        return null;
      }
    }
    _maxSafeCapCache = cand;
    return cand;
  };
  const buildCapSolveCands = () => {
    const cur = Number(st.cap) || 0;
    if (cur < 0.4) return [];
    const maxSafe = findMaxSafeCap();
    const u = _capUnitLbl();
    const out = [];
    if (maxSafe != null) {
      const splitN = Math.max(2, Math.ceil(cur / maxSafe));
      let splitCap = cur / splitN;
      splitCap = splitCap >= 10 ? Math.floor(splitCap * 10) / 10 : Math.floor(splitCap * 100) / 100;
      if (splitCap >= 0.1 && evalPatchErrCats(makeCapDryPatch(splitCap)).size === 0) {
        const splitStr = String(splitCap);
        out.push({
          label: `${splitN}회로 분할 (${splitStr}${u})`,
          fix: () => setCapExactSafe(splitCap, `${splitN}회로 균등 분할 적용 (회로당 ${splitStr}${u})`),
          dry: makeCapDryPatch(splitCap)
        });
      }
      const sameAsSplit = out.length > 0 && Math.abs(maxSafe - splitCap) < (maxSafe >= 10 ? 1 : 0.2);
      if (!sameAsSplit) {
        out.push({
          label: `최대 ${maxSafe}${u}로 조정`,
          fix: () => setCapExactSafe(maxSafe, `현재 조건 최대 허용 용량(${maxSafe}${u})으로 조정했습니다`),
          dry: makeCapDryPatch(maxSafe)
        });
      }
    }
    return out;
  };
  const setLenExactSafe = (val, toastMsg) => {
    clearManualLocks();
    const clean = Math.max(1, Math.floor(Number(val) || 1));
    st.len = String(clean);
    const inp = document.getElementById("inpLen");
    if (inp) inp.value = st.len;
    syncUI();
    _toastTriggered = true;
    showToast(`✓ ${toastMsg || ("전선 길이를 " + clean + "m로 조정했습니다")}`);
  };
  let _maxSafeLenCache = undefined;
  const findMaxSafeLen = () => {
    if (_maxSafeLenCache !== undefined) return _maxSafeLenCache;
    const curLen = Math.max(1, Math.floor(Number(st.len) || 0));
    if (curLen <= 2) { _maxSafeLenCache = null; return null; }
    if (evalPatchErrCats({ length: 1 }).size > 0) {
      _maxSafeLenCache = null;
      return null;
    }
    let lo = 1, hi = curLen;
    for (let i = 0; i < 14; i++) {
      const mid = Math.floor((lo + hi) / 2);
      if (mid <= lo) break;
      if (evalPatchErrCats({ length: mid }).size === 0) lo = mid;
      else hi = mid;
    }
    let cand = Math.floor(lo);
    if (cand < 1 || cand >= curLen) { _maxSafeLenCache = null; return null; }
    if (evalPatchErrCats({ length: cand }).size > 0) {
      cand -= 1;
      if (cand < 1 || evalPatchErrCats({ length: cand }).size > 0) {
        _maxSafeLenCache = null;
        return null;
      }
    }
    _maxSafeLenCache = cand;
    return cand;
  };

  const switchToTraySafe = () => {
    clearManualLocks();
    st.zone = "air";
    st.route = "ladder_tray";
    if (!TRAY_OK_CABLES.has(st.cable)) st.cable = "FCV_MULTI";
    syncLayoutOptions();
    renderRoutes();
    syncUI();
    const trObj = (ROUTES.air || []).find(x => x.val === "ladder_tray");
    if (trObj) setGuide("guide2", trObj.desc);
  };
  const dryTrayPatch = () => {
    const newCab = TRAY_OK_CABLES.has(st.cable) ? st.cable : "FCV_MULTI";
    return {
      _uiZone: "air",
      _uiCable: newCab,
      place: "ladder_tray",
      cable: mapCableToEngine(newCab),
      layout: LAYOUT_OPTS.ladder_tray ? LAYOUT_OPTS.ladder_tray[0][0] : "touch",
      ug20Mode: false
    };
  };

  const switchPhaseSafe = (ph) => {
    clearManualLocks();
    st.phase = ph;
    if ((ph === "three4w" || ph === "three3w") && st.cable === "VVF_MULTI") st.cable = "FCV_MULTI";
    if ((ph === "single2w" || ph === "single3w") && st.motorMode === "yd") st.motorMode = "dol";
    if (document.getElementById("chkSc").checked && st.scMode === "tr") {
      const est = calcPhaseIsc(ph, Number(document.getElementById("inpTrKva").value) || 500, Number(document.getElementById("inpTrZ").value) || 4.0);
      const curIcu = Number(document.getElementById("inpScIcu").value) || 0;
      if (est > curIcu && est <= 150) {
        const nxt = stdIcus.find(x => x >= est);
        if (nxt) {
          document.getElementById("inpScIcu").value = String(nxt);
          if (st.breaker === "mcb" && nxt > 15) st.breaker = "mccb_ks";
        }
      }
    }
    syncUI();
  };
  const dryPhasePatch = (ph) => {
    const p = { phase: ph };
    if ((ph === "three4w" || ph === "three3w") && st.cable === "VVF_MULTI") { p._uiCable = "FCV_MULTI"; p.cable = mapCableToEngine("FCV_MULTI"); }
    if ((ph === "single2w" || ph === "single3w") && st.motorMode === "yd") {
      p._uiMotorMode = "dol";
      p.ydBranch = false;
      if (baseCfgNow.motorEnable) {
        p.startSec = st.dolDuty === "heavy" ? 10 : 3;
        p.beta = st.dolDuty === "heavy" ? 7.0 : 6.0;
        p.delta = st.dolDuty === "heavy" ? 3.5 : 4.5;
      }
    }
    if (baseCfgNow.scEnable && st.scMode === "tr") {
      const est = calcPhaseIsc(ph, baseCfgNow.trKva || 500, baseCfgNow.trZ || 4.0);
      if (est > baseCfgNow.scIcu && est <= 150) {
        const nxt = stdIcus.find(x => x >= est);
        if (nxt) {
          p.scIcu = nxt;
          if (st.breaker === "mcb" && nxt > 15) p.breakerType = "mccb_ks";
        }
      }
    }
    return p;
  };

  const switchCapKwSafe = (kw) => {
    clearManualLocks();
    const v = String(Math.max(0.1, Number(Number(kw).toFixed(1))));
    st.capMode = "kw";
    st.cap = v;
    document.getElementById("inpCap").value = v;
    syncUI();
  };
  const dryCapKwPatch = (kw) => ({ ibMode: "kw", kw: Math.max(0.1, Number(Number(kw).toFixed(1))), ib: 0 });
  const getHalfCapVal = () => Math.max(0.1, Number(((Number(st.cap) || 0) * 0.5).toFixed(1)));
  const halveCapSafe = () => {
    clearManualLocks();
    const v = String(getHalfCapVal());
    st.cap = v;
    document.getElementById("inpCap").value = v;
    syncUI();
  };
  const dryHalveCapPatch = () => {
    const hv = getHalfCapVal();
    if (st.capMode === "amp") return { ibMode: "amp", ib: hv, kw: 0 };
    if (st.capMode === "hp") return { ibMode: "kw", kw: hv * 0.746, ib: 0 };
    if (st.capMode === "kva") return { ibMode: "kw", kw: hv * (Number(document.getElementById("selPf").value) || 0.85), ib: 0 };
    return { ibMode: "kw", kw: hv, ib: 0 };
  };

  const findSafeNon36Kw = () => {
    const curKwEst = (st.capMode === "amp" && LAST_RES && LAST_RES.IB)
      ? ((LAST_RES.IB * ((st.phase === "three4w" || st.phase === "three3w") ? Math.sqrt(3) * 380 : 220) * (Number(document.getElementById("selPf").value) || 0.85)) / 1000)
      : Number((LAST_RES && LAST_RES.kwInput) || st.cap || 10);
    const curKw = Math.max(0.5, curKwEst);
    let lo = 0.5, hi = curKw, best = null;
    for (let iter = 0; iter < 12; iter++) {
      const mid = Number(((lo + hi) / 2).toFixed(1));
      const testCfg = { ...baseCfgNow, manualIn: "", manualSize: "", ibMode: "kw", kw: mid, ib: 0 };
      const testRes = calculateKEC(testCfg);
      const ok = testRes && testRes.valid && testRes.calcPass && testRes.conduitRec && !(testRes.conduitRec.embedCheck && testRes.conduitRec.embedCheck.is36Plus);
      if (ok) { best = mid; lo = mid; } else { hi = mid; }
    }
    return best && best < curKw - 0.2 ? best : null;
  };

  const parFixLabel = (n = 2) => canParallelNow
    ? `${n}병렬 전환`
    : (st.route === "wall_conduit" ? `관 분리 + ${n}병렬` : `트레이 + ${n}병렬`);
  const dryParallelPatch = (n = 2) => {
    const p = { parallel: n, circuits: nCktCur === 1 ? n : nCktCur + n - 1 };
    if (st.route === "insulated_wall" || st.route === "surface_clip") {
      p.place = "ladder_tray";
      p.layout = LAYOUT_OPTS.ladder_tray ? LAYOUT_OPTS.ladder_tray[0][0] : "touch";
    } else if ((st.route === "wall_conduit" || st.route === "ground_duct") && nCktCur > 1 && st.cg !== "separate") {
      p.conduitGrouping = "separate";
    }
    if (PAR_BAD_CABLES.has(st.cable) || (p.place === "ladder_tray" && !TRAY_OK_CABLES.has(st.cable))) {
      p._uiCable = "FCV_MULTI";
      p.cable = mapCableToEngine("FCV_MULTI");
    }
    return p;
  };
  const dryParallel2Patch = () => dryParallelPatch(2);
  const enableParallelN = (n = 2) => {
    clearManualLocks();
    const changes = [];
    if (st.route === "insulated_wall" || st.route === "surface_clip") {
      st.route = "ladder_tray";
      syncLayoutOptions();
      renderRoutes();
      const trObj = (ROUTES.air || []).find(x => x.val === "ladder_tray");
      if (trObj) setGuide("guide2", trObj.desc);
      changes.push("트레이");
    } else if ((st.route === "wall_conduit" || st.route === "ground_duct") && Number(st.circuits) > 1 && st.cg !== "separate") {
      st.cg = "separate";
      changes.push("관 분리");
    }
    if (PAR_BAD_CABLES.has(st.cable) || (st.route === "ladder_tray" && !TRAY_OK_CABLES.has(st.cable))) {
      st.cable = "FCV_MULTI";
      changes.push("F-CV");
    }
    document.getElementById("chkParallel").checked = true;
    st.parallel = String(n);
    syncUI();
    const stillFail = LAST_RES && LAST_RES.valid && !LAST_RES.calcPass;
    const baseMsg = changes.length ? `${changes.join(" · ")} + ${n}병렬로 전환했습니다` : `${n}병렬 포설로 전환했습니다`;
    showToast(stillFail ? `${baseMsg} — 추가 증설(${n < 4 ? (n + 1) + "병렬·" : ""}회로 분할)이 필요합니다` : baseMsg);
  };
  const enableParallel2 = () => enableParallelN(2);
  const wireAutoOrParFix = () => {
    if (st.manualSize) return { fixLabel: "전선 자동 복원", fix: () => { st.manualSize = ""; syncUI(); } };
    const parOnNow = document.getElementById("chkParallel").checked;
    const curParN = Number(st.parallel) || 2;
    const cands = [];
    if (!parOnNow) {
      cands.push({ label: parFixLabel(2), fix: () => enableParallelN(2), dry: dryParallelPatch(2) });
    } else if (curParN < 4) {
      const nxtN = curParN + 1;
      cands.push({ label: `${nxtN}병렬 전환`, fix: () => enableParallelN(nxtN), dry: dryParallelPatch(nxtN) });
    }
    if (Number(st.cap) >= 0.4) {
      cands.push(...buildCapSolveCands());
    }
    let safe = filterSafeFixes(cands);
    if (!safe.length) {
      const specCur = getWireSpec(st.cable);
      const isLimitedCable = ctrlCabSet.has(st.cable) || pvc70Set.has(st.cable) || Boolean(specCur && specCur.block_from_sq != null);
      if (isLimitedCable && st.cable !== "FCV_MULTI") {
        const fcvBase = { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") };
        const compCands = [];
        if (st.route !== "ladder_tray") {
          compCands.push({
            label: "F-CV + 트레이",
            dry: { ...dryTrayPatch(), ...fcvBase },
            fix: () => { clearManualLocks(); st.cable = "FCV_MULTI"; switchToTraySafe(); }
          });
        }
        if (!(st.phase === "three4w" || st.phase === "three3w")) {
          compCands.push({
            label: "3상4선 + F-CV",
            dry: { ...dryPhasePatch("three4w"), ...fcvBase },
            fix: () => { clearManualLocks(); st.cable = "FCV_MULTI"; switchPhaseSafe("three4w"); }
          });
        }
        if (!parOnNow) {
          compCands.push({
            label: "F-CV + 2병렬",
            dry: { ...dryParallelPatch(2), ...fcvBase },
            fix: () => { clearManualLocks(); st.cable = "FCV_MULTI"; enableParallelN(2); }
          });
        }
        if (Number(st.cap) >= 0.4) {
          compCands.push({
            label: "F-CV + 용량 ½",
            dry: { ...dryHalveCapPatch(), ...fcvBase },
            fix: () => { clearManualLocks(); st.cable = "FCV_MULTI"; halveCapSafe(); }
          });
        }
        safe = filterSafeFixes(compCands);
      }
    }
    return safe.length ? { fixes: safe } : {};
  };

  if (LAST_RES && LAST_RES.valid) {
    const reqIbAlert = (LAST_RES.effectiveIB && LAST_RES.effectiveIB > LAST_RES.IB) ? LAST_RES.effectiveIB : LAST_RES.IB;
    const manualInTooLow = Boolean(st.manualIn && Number(st.manualIn) < reqIbAlert);
    if (manualInTooLow) {
      alerts.push(ruleAlert("W-01", { manualIn: st.manualIn, ib: reqIbAlert.toFixed(1) }, {
        fixLabel: "차단기 자동 복원",
        fix: () => { st.manualIn = ""; syncUI(); }
      }));
    }
    const buildWireAlts = (code) => {
      const spec = getWireSpec(code);
      if (!spec || !Array.isArray(spec.alternatives) || !spec.alternatives.length) return [];
      const sorted = [...spec.alternatives].sort((a, b) => a.priority_order - b.priority_order);
      const list = [];
      for (const alt of sorted) {
        const btnLabel = alt.label;
        const btnTitle = `${alt.label} · ${alt.trait}${alt.reason ? " — " + alt.reason : ""}`;
        const isPrimary = alt.priority_order === 1;
        if (alt.target_cable === code && alt.label.includes("병렬")) {
          if (!document.getElementById("chkParallel").checked) {
            list.push({ label: btnLabel, title: btnTitle, isPrimary, dry: dryParallelPatch(2), fix: () => enableParallelN(2) });
          }
          continue;
        }
        if (alt.target_cable === code && alt.label.includes("회로")) {
          if (Number(st.cap) >= 0.4) {
            list.push({ label: btnLabel, title: btnTitle, isPrimary, dry: dryHalveCapPatch(), fix: halveCapSafe });
          }
          continue;
        }
        const tgtCable = alt.target_cable;
        const needRoute = Boolean(alt.require_route_change && (st.route === "surface_clip" || st.zone === "ground" || (tgtCable === "HFIX" && st.route === "ladder_tray")));
        const nextRoute = needRoute ? "wall_conduit" : st.route;
        const nextZone = needRoute ? "air" : st.zone;
        const dryPatch = {
          _uiCable: tgtCable,
          _uiZone: nextZone,
          cable: mapCableToEngine(tgtCable),
          ...(needRoute ? { place: "wall_conduit", conduit: st.conduit || "HI_VE" } : {})
        };
        list.push({
          label: btnLabel,
          title: btnTitle,
          isPrimary,
          dry: dryPatch,
          fix: () => {
            clearManualLocks();
            st.cable = tgtCable;
            if (needRoute) {
              st.zone = "air";
              st.route = "wall_conduit";
              syncLayoutOptions();
              renderRoutes();
            }
            syncUI();
            const msg = needRoute
              ? `✓ ${alt.label} · 전선관 공사로 바꿨습니다`
              : `✓ ${alt.label}(으)로 바꿨습니다`;
            _toastTriggered = true;
            showToast(msg);
          }
        });
      }
      const passed = [];
      for (const item of list) {
        if (!item.dry) { passed.push({ item, after: new Set() }); continue; }
        if (!isFixCfgSafe(item.dry, { strictWireAlt: true })) continue;
        passed.push({ item, after: evalPatchErrCats(item.dry) });
      }
      let pool = passed;
      if (!pool.length) {
        for (const item of list) {
          if (!item.dry) continue;
          const aft = evalPatchErrCats(item.dry);
          if (!aft.has("invalid") && !aft.has("wire_blocked")) {
            pool.push({ item, after: aft });
          }
        }
      }
      const zeroErr = pool.filter(x => x.after.size === 0);
      const chosen = zeroErr.length
        ? zeroErr
        : (pool.filter(x => !x.after.has("conduit_over")).length ? pool.filter(x => !x.after.has("conduit_over")) : pool);
      return chosen.slice(0, 3).map(({ item: { label, fix, title, isPrimary } }) => ({ label, fix, title: title || "", isPrimary: Boolean(isPrimary) }));
    };
    const wireDocUrl = (typeof GUIDE_MEDIA !== "undefined" && GUIDE_MEDIA[st.cable] && /^https?:\/\//i.test(GUIDE_MEDIA[st.cable].url || ""))
      ? GUIDE_MEDIA[st.cable].url : "";

    if (!LAST_RES.calcPass && !manualInTooLow) {
      if (LAST_RES.wireBlocked || LAST_RES.failCause === "wire_blocked") {
        const reqSz = LAST_RES.blockedReqSize || (LAST_RES.selected && LAST_RES.selected.size) || "";
        const abcFixes = buildWireAlts(st.cable);
        alerts.push(ruleAlert("W-02", null, {
          msg: getWireAvailMsg(st.cable, reqSz, "blocked"),
          docUrl: wireDocUrl,
          isAbc: abcFixes.length > 0,
          ...(abcFixes.length ? { fixes: abcFixes } : (st.manualSize ? { fixLabel: "전선 자동 복원", fix: () => { st.manualSize = ""; syncUI(); } } : {}))
        }));
      } else {
        let calcFix = wireAutoOrParFix();
        if (LAST_RES.selected && LAST_RES.selected.dropReason) {
          alerts.push({ type: "err", msg: `계산 부적합: ${LAST_RES.selected.dropReason}`, ...calcFix });
        } else if (LAST_RES.failCause === "vdrop_only") {
          const _upVdNow = Math.max(0, Number(document.getElementById("inpUpVd")?.value) || 0);
          const _vdLimNow = Number(LAST_RES.maxVdrop || (st.supply === "HV" ? 8 : 5));
          let vdFix = {};
          if (_upVdNow < _vdLimNow) {
            if (st.manualSize) {
              vdFix = { fixLabel: "전선 자동 복원", fix: () => { st.manualSize = ""; syncUI(); } };
            } else {
              const vdCands = [];
              const specVd = getWireSpec(st.cable);
              if (st.cable !== "FCV_MULTI" && (ctrlCabSet.has(st.cable) || Boolean(specVd && specVd.block_from_sq != null))) {
                vdCands.push({
                  label: "F-CV 변경",
                  fix: fixSt("cable", "FCV_MULTI"),
                  dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") }
                });
              }
              if (!(st.phase === "three4w" || st.phase === "three3w")) {
                vdCands.push({
                  label: "3상 4선 변경",
                  fix: () => switchPhaseSafe("three4w"),
                  dry: { ...dryPhasePatch("three4w"), _strictWireAlt: true }
                });
              }
              const parOnVd = document.getElementById("chkParallel").checked;
              const curParVd = Number(st.parallel) || 2;
              if (!parOnVd) {
                vdCands.push({ label: parFixLabel(2), fix: () => enableParallelN(2), dry: { ...dryParallelPatch(2), _strictWireAlt: true } });
              } else if (curParVd < 4) {
                const nxtN = curParVd + 1;
                vdCands.push({ label: `${nxtN}병렬 전환`, fix: () => enableParallelN(nxtN), dry: { ...dryParallelPatch(nxtN), _strictWireAlt: true } });
              }
              const maxSafeLen = findMaxSafeLen();
              if (maxSafeLen != null) {
                vdCands.push({
                  label: `최대 ${maxSafeLen}m로 조정`,
                  fix: () => setLenExactSafe(maxSafeLen, `전압강하 허용 범위 내 최대 길이(${maxSafeLen}m)로 조정했습니다`),
                  dry: { length: maxSafeLen, _strictWireAlt: true }
                });
              }
              if (Number(st.cap) >= 0.4) {
                vdCands.push(...buildCapSolveCands().map(x => ({ ...x, dry: { ...x.dry, _strictWireAlt: true } })));
              }
              const vdSafe = filterSafeFixes(vdCands);
              vdFix = vdSafe.length ? { fixes: vdSafe } : {};
            }
          }
          alerts.push(ruleAlert("W-04", null, vdFix));
        } else if (LAST_RES.failCause === "breaker_low") {
          if (st.breaker !== "mccb_ks") {
            calcFix = { fixLabel: "MCCB(KS) 변경", fix: () => { clearManualLocks(); st.breaker = "mccb_ks"; if (Number(document.getElementById("inpScIcu").value) <= 10) document.getElementById("inpScIcu").value = "25"; syncUI(); } };
          } else {
            const w05Cands = [];
            if (!(st.phase === "three4w" || st.phase === "three3w")) w05Cands.push({ label: "3상 4선 변경", fix: () => switchPhaseSafe("three4w"), dry: { ...dryPhasePatch("three4w"), _allowProgress: true } });
            if (Number(st.cap) >= 0.4) { const _cs = buildCapSolveCands(); if (_cs.length) w05Cands.push(..._cs); else w05Cands.push({ label: "용량 ½ 분할", fix: halveCapSafe, dry: { ...dryHalveCapPatch(), _allowProgress: true } }); }
            const w05Safe = filterSafeFixes(w05Cands);
            const w05Final = w05Safe.length ? w05Safe : w05Cands.slice(0, 2).map(({ label, fix }) => ({ label, fix, title: "", isPrimary: false }));
            calcFix = w05Final.length ? { fixes: w05Final } : {};
          }
          alerts.push(ruleAlert("W-05", null, calcFix));
        } else if (LAST_RES.failCause === "sc_only") {
          const scTNow = Number(document.getElementById("inpScTime")?.value) || 0.1;
          const scCands = [];
          if (scTNow > 0.1) scCands.push({ label: "차단시간 0.1초", fix: () => { document.getElementById("inpScTime").value = "0.1"; syncUI(); }, dry: { scTime: 0.1 } });
          if (scTNow > 0.02) scCands.push({ label: "차단시간 0.02초", fix: () => { document.getElementById("inpScTime").value = "0.02"; syncUI(); }, dry: { scTime: 0.02 } });
          const scSafe = filterSafeFixes(scCands);
          const mergedScFix = (calcFix && calcFix.fixes)
            ? { fixes: [...calcFix.fixes, ...scSafe].slice(0, 3) }
            : (scSafe.length ? { fixes: scSafe } : calcFix);
          alerts.push(ruleAlert("W-06", null, mergedScFix));
        } else {
          alerts.push(ruleAlert("W-07", null, calcFix));
        }
      }
    } else if (LAST_RES.calcPass && LAST_RES.wireOrder) {
      const ordSz = LAST_RES.orderReqSize || (LAST_RES.selected && LAST_RES.selected.size) || "";
      const abcFixes = buildWireAlts(st.cable);
      alerts.push(ruleAlert("W-03", null, {
        msg: getWireAvailMsg(st.cable, ordSz, "order"),
        docUrl: wireDocUrl,
        isAbc: abcFixes.length > 0,
        ...(abcFixes.length ? { fixes: abcFixes } : {})
      }));
    }
    if (document.getElementById("chkPeUnprot").checked && (st.route === "surface_clip" || st.route === "ladder_tray") && LAST_RES.pe) {
      if (Number(LAST_RES.pe.std) < 4) {
        alerts.push(ruleAlert("G-01", { peStd: LAST_RES.pe.std }, {
          fixLabel: "PE노출 해제",
          fix: () => { document.getElementById("chkPeUnprot").checked = false; syncUI(); }
        }));
      } else if (LAST_RES.pe.floorRaised) {
        alerts.push(ruleAlert("G-02", { rawMin: LAST_RES.pe.rawMin, peStd: LAST_RES.pe.std }, {
          fixLabel: "PE노출 해제",
          fix: () => { document.getElementById("chkPeUnprot").checked = false; syncUI(); }
        }));
      }
    }
    if (LAST_RES.conduitRec && ((LAST_RES.conduitRec.spec && (LAST_RES.conduitRec.spec.includes("초과") || LAST_RES.conduitRec.spec.includes("트레이 검토"))) || (st.route === "metal_duct" && LAST_RES.selected && LAST_RES.conduitRec.fillPct === null))) {
      const pipeCands = st.route === "ground_duct"
        ? [
            ...(nCktCur > 1 && st.cg === "shared" ? [{ label: "관로 분리", fix: fixSt("cg", "separate"), dry: { conduitGrouping: "separate" } }] : []),
            ...(!document.getElementById("chkParallel").checked ? [{ label: "2병렬 전환", fix: enableParallel2, dry: dryParallel2Patch() }] : []),
            ...(Number(st.cap) >= 0.4 ? [{ label: "용량 ½ 분할", fix: halveCapSafe, dry: dryHalveCapPatch() }] : [])
          ]
        : [
            { label: "트레이 전환", fix: switchToTraySafe, dry: dryTrayPatch() },
            ...(st.route !== "metal_duct" && nCktCur > 1 && st.cg === "shared" ? [{ label: "관 분리", fix: fixSt("cg", "separate"), dry: { conduitGrouping: "separate" } }] : []),
            ...(Number(st.cap) >= 0.4 ? [{ label: "용량 ½ 분할", fix: halveCapSafe, dry: dryHalveCapPatch() }] : [])
          ];
      alerts.push(ruleAlert("P-01", {
        pipeOverMsg: st.route === "ground_duct" ? "전선 총단면적이 ELP 최대 관경(200mm)을 초과합니다. 관로를 분리(관당 1회로)하세요." : "전선 총단면적이 선택한 관·덕트의 최대 표준 규격을 초과합니다. 관을 분리하거나 트레이로 전환하세요."
      }, { fixes: filterSafeFixes(pipeCands) }));
    }
    if (st.route === "wall_conduit" && LAST_RES.conduitRec && LAST_RES.conduitRec.embedCheck && LAST_RES.conduitRec.embedCheck.is36Plus) {
      const emb = LAST_RES.conduitRec.embedCheck;
      const embCands = [{ label: "트레이 전환", fix: switchToTraySafe, dry: dryTrayPatch() }];
      if (nCktCur > 1 && st.cg === "shared") {
        embCands.push({ label: "관 분리", fix: fixSt("cg", "separate"), dry: { conduitGrouping: "separate" } });
      } else if (!document.getElementById("chkParallel").checked) {
        embCands.push({ label: "2병렬 전환", fix: enableParallel2, dry: dryParallel2Patch() });
      }
      const safeKw = findSafeNon36Kw();
      if (safeKw != null) {
        embCands.push({ label: `${safeKw}kW로 축소`, fix: () => switchCapKwSafe(safeKw), dry: dryCapKwPatch(safeKw) });
      }
      alerts.push(ruleAlert("P-02", { spec: LAST_RES.conduitRec.spec, od: emb.od, minThick: emb.minThick }, {
        fixes: filterSafeFixes(embCands)
      }));
    }
    if (LAST_RES.sc && LAST_RES.sc.enable && !LAST_RES.sc.thermalPass) {
      const w08Base = wireAutoOrParFix();
      const scT8 = Number(document.getElementById("inpScTime")?.value) || 0.1;
      const scT8Cands = [];
      if (scT8 > 0.1) scT8Cands.push({ label: "차단시간 0.1초", fix: () => { document.getElementById("inpScTime").value = "0.1"; syncUI(); }, dry: { scTime: 0.1 } });
      if (scT8 > 0.02) scT8Cands.push({ label: "차단시간 0.02초", fix: () => { document.getElementById("inpScTime").value = "0.02"; syncUI(); }, dry: { scTime: 0.02 } });
      const scT8Safe = filterSafeFixes(scT8Cands);
      const w08Fix = (w08Base && w08Base.fixes)
        ? { fixes: [...w08Base.fixes, ...scT8Safe].slice(0, 3) }
        : (scT8Safe.length ? { fixes: scT8Safe } : w08Base);
      alerts.push(ruleAlert("W-08", { minSize: LAST_RES.sc.minSize || "-" }, w08Fix));
    }
    if (LAST_RES.selected && LAST_RES.selected.condVd === false) {
      alerts.push(ruleAlert("W-09", { vdPct: Number(LAST_RES.selected.totalVdPct || LAST_RES.selected.ePct).toFixed(2), maxVdrop: LAST_RES.maxVdrop }, wireAutoOrParFix()));
    }
  }
  if (st.route === "ground_direct") {
    const elpDry = { place: "ground_duct", conduit: "ELP", ...(nCktCur > 1 ? { conduitGrouping: "separate" } : {}) };
    alerts.push(ruleAlert("P-03", null, {
      fixes: filterSafeFixes([{
        label: "ELP 관로 전환",
        fix: () => {
          clearManualLocks();
          st.route = "ground_duct";
          st.conduit = "ELP";
          if (nCktCur > 1) st.cg = "separate";
          renderRoutes();
          syncUI();
          const r = (ROUTES.ug || []).find(x => x.val === "ground_duct");
          if (r) setGuide("guide2", r.desc);
        },
        dry: elpDry
      }])
    }));
  }

  const elbOn = (st.sys === "TT") || (st.sys === "TN" && st.rcd !== "0");
  const motorOn = st.load === "motor";
  const scOn = document.getElementById("chkSc").checked;
  const peOn = document.getElementById("chkPeUnprot").checked;
  const capVal = Number(st.cap) || 0;
  const pfVal = Number(document.getElementById("selPf").value) || 0.85;
  const effVal = ((st.load === "power" || st.load === "motor") && (st.capMode === "kw" || st.capMode === "hp")) ? (Number(document.getElementById("selEff").value) || (st.load === "motor" ? 0.90 : 1.00)) : 1.00;
  const is3p = (st.phase === "three4w" || st.phase === "three3w");
  const nomV = is3p ? 380 : 220;
  const kwFromInput = st.capMode === "hp" ? capVal * 0.746 : capVal;
  const estLoadA = st.capMode === "amp"
    ? capVal
    : (st.capMode === "kva"
        ? (capVal * 1000) / ((is3p ? Math.sqrt(3) : 1) * nomV)
        : (kwFromInput * 1000) / ((is3p ? Math.sqrt(3) : 1) * nomV * pfVal * effVal));
  const estKw = (st.capMode === "kw" || st.capMode === "hp")
    ? kwFromInput
    : (st.capMode === "kva" ? capVal * pfVal : (estLoadA * (is3p ? Math.sqrt(3) : 1) * nomV * pfVal) / 1000);
  const curBrkA = Number(st.manualIn || (st.breaker === "mcb" ? "30" : "60"));
  const effBrkA = (LAST_RES && LAST_RES.In) ? Number(LAST_RES.In) : Math.max(curBrkA, estLoadA);
  const branchRefA = st.manualIn ? Number(st.manualIn) : ((LAST_RES && LAST_RES.In) ? Number(LAST_RES.In) : estLoadA);

  if (st.sys === "IT") {
    alerts.push(ruleAlert("G-04", null, {
      fixes: filterSafeFixes([
        { label: "TN 접지 변경", fix: () => { st.sys = "TN"; st.rcd = "0"; syncUI(); }, dry: { _keepManual: true, sys: "TN", rcd: 0 } },
        { label: "TT(30mA) 변경", fix: () => { st.sys = "TT"; st.rcd = "30"; syncUI(); }, dry: { _keepManual: true, sys: "TT", rcd: 30 } }
      ])
    }));
  }
  if (st.phase === "single3w") {
    alerts.push(ruleAlert("G-05", null, {
      fixes: filterSafeFixes([
        { label: "단상2선 변경", fix: () => switchPhaseSafe("single2w"), dry: dryPhasePatch("single2w") },
        { label: "3상4선 변경", fix: () => switchPhaseSafe("three4w"), dry: dryPhasePatch("three4w") }
      ])
    }));
  }
  if (st.phase === "three3w" && (st.load === "light" || (elbOn && st.rcd === "15"))) {
    alerts.push(ruleAlert("G-06", null, {
      fixes: filterSafeFixes([
        { label: "3상4선 변경", fix: () => { switchPhaseSafe("three4w"); setGuide("guide1", GUIDE.phase.three4w); }, dry: dryPhasePatch("three4w") },
        { label: "단상2선 변경", fix: () => { switchPhaseSafe("single2w"); setGuide("guide1", GUIDE.phase.single2w); }, dry: dryPhasePatch("single2w") }
      ])
    }));
  }
  if (st.phase === "single2w" && estKw > 15) {
    alerts.push(ruleAlert("G-07", { estKw: estKw.toFixed(1) }, {
      fixes: filterSafeFixes([
        { label: "3상 4선 변경", fix: () => switchPhaseSafe("three4w"), dry: dryPhasePatch("three4w") },
        { label: "15kW로 조정", fix: () => switchCapKwSafe(15), dry: dryCapKwPatch(15) }
      ])
    }));
  }
  if (st.supply === "LV" && estKw >= 75) {
    alerts.push(ruleAlert("G-08", null, {
      fixes: filterSafeFixes([
        { label: "고압수전 변경", fix: fixSt("supply", "HV"), dry: { supply: "HV" } },
        { label: "70kW로 축소", fix: () => switchCapKwSafe(70), dry: dryCapKwPatch(70) }
      ])
    }));
  }
  if (st.sys === "TT") {
    const ttLim = { "15": 3333, "30": 1666, "50": 1000, "100": 500, "300": 166, "500": 100 }[String(st.rcd)] || 1666;
    alerts.push(ruleAlert("G-09", { rcd: st.rcd, ttLim }));
  }
  if (st.sys === "TT" && Number(st.rcd) > 30) {
    if (branchRefA <= 32 && Number(st.rcd) >= 300) {
      alerts.push(ruleAlert("G-10", { rcd: st.rcd }, {
        fixLabel: "30mA 변경",
        fix: () => { st.rcd = "30"; syncUI(); }
      }));
    } else if (effBrkA < 100) {
      alerts.push(ruleAlert("G-11", null, {
        fixLabel: "30mA 변경",
        fix: () => { st.rcd = "30"; syncUI(); }
      }));
    }
  }
  if (st.breaker === "mcb" && effBrkA > 63) {
    const nxtIcu = Number(document.getElementById("inpScIcu").value) <= 10 ? 25 : Number(document.getElementById("inpScIcu").value);
    const mccbDry = { breakerType: "mccb_ks", scIcu: nxtIcu };
    const mccbFixes = isFixCfgSafe(mccbDry)
      ? [{
          label: "MCCB(KS) 변경",
          fix: () => { clearManualLocks(); st.breaker = "mccb_ks"; if (Number(document.getElementById("inpScIcu").value) <= 10) document.getElementById("inpScIcu").value = "25"; syncUI(); }
        }]
      : filterSafeFixes([{
          label: "MCCB(KS) + 2병렬",
          fix: () => { st.breaker = "mccb_ks"; if (Number(document.getElementById("inpScIcu").value) <= 10) document.getElementById("inpScIcu").value = "25"; enableParallelN(2); },
          dry: { ...mccbDry, ...dryParallelPatch(2) }
        }]);
    alerts.push(ruleAlert("B-01", null, { fixes: mccbFixes }));
  }
  if (st.breaker === "mcb" && elbOn && Number(st.rcd) >= 300) {
    alerts.push(ruleAlert("B-02", null, {
      fixes: filterSafeFixes([
        { label: "30mA 변경", fix: () => { st.rcd = "30"; syncUI(); }, dry: { _keepManual: true, rcd: 30 } },
        { label: "MCCB(KS) 변경", fix: fixSt("breaker", "mccb_ks"), dry: { breakerType: "mccb_ks" } }
      ])
    }));
  }
  if (motorOn && st.breaker === "mcb" && ((st.motorMode === "dol" && st.dolDuty === "heavy") || st.motorMode === "yd")) {
    const nxtIcu = Number(document.getElementById("inpScIcu").value) <= 10 ? 25 : Number(document.getElementById("inpScIcu").value);
    alerts.push(ruleAlert("B-03", null, {
      fixes: filterSafeFixes([{
        label: "MCCB(KS) 변경",
        fix: () => { clearManualLocks(); st.breaker = "mccb_ks"; if (Number(document.getElementById("inpScIcu").value) <= 10) document.getElementById("inpScIcu").value = "25"; syncUI(); },
        dry: { breakerType: "mccb_ks", scIcu: nxtIcu }
      }])
    }));
  }
  if (motorOn && st.motorMode === "dol" && st.breaker === "mcb" && st.curve === "B") {
    alerts.push(ruleAlert("B-04", null, {
      fixes: filterSafeFixes([
        { label: "MCCB(KS) 변경", fix: fixSt("breaker", "mccb_ks"), dry: { breakerType: "mccb_ks" } },
        { label: "D형 변경", fix: fixSt("curve", "D"), dry: { mcbCurve: "D" } },
        { label: "C형 변경", fix: fixSt("curve", "C"), dry: { mcbCurve: "C" } }
      ])
    }));
  }
  if (motorOn && st.motorMode === "vfd" && st.breaker === "mcb" && st.curve === "B") {
    alerts.push(ruleAlert("B-05", null, {
      fixes: filterSafeFixes([
        { label: "C형 변경", fix: fixSt("curve", "C"), dry: { mcbCurve: "C" } },
        { label: "MCCB(KS) 변경", fix: fixSt("breaker", "mccb_ks"), dry: { breakerType: "mccb_ks" } }
      ])
    }));
  }
  if ((st.load === "light" || st.load === "ctrl") && st.breaker === "mcb" && st.curve === "D") {
    alerts.push(ruleAlert("B-06", null, {
      fixes: filterSafeFixes([
        { label: "C형 변경", fix: fixSt("curve", "C"), dry: { mcbCurve: "C" } },
        { label: "B형 변경", fix: fixSt("curve", "B"), dry: { mcbCurve: "B" } }
      ])
    }));
  }
  if (!is3p && motorOn && estKw > 3.7) {
    alerts.push(ruleAlert("B-07", { estKw: estKw.toFixed(1) }, {
      fixes: filterSafeFixes([
        { label: "3상4선 변경", fix: () => switchPhaseSafe("three4w"), dry: dryPhasePatch("three4w") },
        { label: "3상3선 변경", fix: () => switchPhaseSafe("three3w"), dry: dryPhasePatch("three3w") },
        { label: "3.7kW로 축소", fix: () => switchCapKwSafe(3.7), dry: dryCapKwPatch(3.7) }
      ])
    }));
  }
  if (st.phase === "three4w" && elbOn && st.rcd === "15") {
    alerts.push(ruleAlert("G-12", null, {
      fixes: filterSafeFixes([
        { label: "30mA 변경", fix: () => { st.rcd = "30"; syncUI(); }, dry: { _keepManual: true, rcd: 30 } },
        { label: "단상2선 변경", fix: () => switchPhaseSafe("single2w"), dry: dryPhasePatch("single2w") }
      ])
    }));
  }
  if (motorOn && st.motorMode === "yd" && estKw > 0 && estKw <= 5.5) {
    alerts.push(ruleAlert("B-08", null, {
      fixes: filterSafeFixes([{
        label: "직입 변경",
        fix: fixSt("motorMode", "dol"),
        dry: { _uiMotorMode: "dol", ydBranch: false, startSec: st.dolDuty === "heavy" ? 10 : 3, beta: st.dolDuty === "heavy" ? 7.0 : 6.0, delta: st.dolDuty === "heavy" ? 3.5 : 4.5 }
      }])
    }));
  }
  if (motorOn && st.motorMode === "dol" && estKw > 15) {
    alerts.push(ruleAlert("B-09", null, {
      fixes: filterSafeFixes([
        ...(is3p ? [{
          label: "Y-Δ 기동 변경",
          fix: fixSt("motorMode", "yd"),
          dry: { _uiMotorMode: "yd", ydBranch: st.ydSec === "branch", startSec: 3, beta: 2.5, delta: 4.5 }
        }] : []),
        {
          label: "인버터 변경",
          fix: fixSt("motorMode", "vfd"),
          dry: { _uiMotorMode: "vfd", ydBranch: false, startSec: 0, beta: 0, delta: 0 }
        }
      ])
    }));
  }
  if (elbOn && st.rcd === "15" && st.phase !== "three4w" && (branchRefA > 30 || motorOn || st.zone === "ug" || st.route === "ladder_tray")) {
    alerts.push(ruleAlert("G-13", { tnSuffix: st.sys === "TT" ? "" : " 또는 누전 없음" }, {
      fixes: filterSafeFixes([
        { label: "30mA 변경", fix: () => { st.rcd = "30"; syncUI(); }, dry: { _keepManual: true, rcd: 30 } },
        ...(st.sys === "TN" ? [{ label: "누전 해제", fix: () => { st.rcd = "0"; syncUI(); }, dry: { _keepManual: true, rcd: 0 } }] : [])
      ])
    }));
  }
  if (st.sys === "TN" && branchRefA <= 32 && Number(st.rcd) >= 300) {
    alerts.push(ruleAlert("G-14", { rcd: st.rcd }, {
      fixLabel: "30mA 변경",
      fix: () => { st.rcd = "30"; syncUI(); }
    }));
  }
  if (elbOn && motorOn && st.motorMode === "vfd") {
    alerts.push(ruleAlert("G-15"));
  }
  if (elbOn && (st.cable === "TFR8_MULTI" || st.cable === "NFR8_MULTI" || st.cable === "TFR3_MULTI" || st.cable === "NFR3_MULTI")) {
    alerts.push(ruleAlert("G-16", null, {
      fixes: filterSafeFixes([
        ...(st.sys === "TN" ? [{ label: "누전 해제(ELD)", fix: () => { st.rcd = "0"; syncUI(); }, dry: { _keepManual: true, rcd: 0 } }] : []),
        { label: "F-CV 변경", fix: fixSt("cable", "FCV_MULTI"), dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") } }
      ])
    }));
  }
  if (elbOn && st.breaker !== "mcb" && effBrkA > 400) {
    const effBrkDisp = Number.isInteger(effBrkA) ? effBrkA : Math.round(effBrkA);
    alerts.push({
      type: "check",
      msg: `정격 ${effBrkDisp}A는 일체형 누전차단기(ELB, 4P 기준 400AF 이하) 시판 범위를 넘으므로, 실제 발주·시공 시 배선용차단기(MCCB/ACB) + 영상변류기(ZCT) + 지락계전기(GFR/SHT) 조합을 적용하세요.`,
      basis: "시판 규격 · KEC 211.2.5"
    });
  }
  if (elbOn && effBrkA >= 100 && Number(st.rcd) === 30) {
    alerts.push(ruleAlert("G-17", { tnSuffix: st.sys === "TT" ? "으로 변경을" : " 또는 누전 해제를" }, {
      fixes: filterSafeFixes([
        { label: "100mA 변경", fix: () => { st.rcd = "100"; syncUI(); }, dry: { _keepManual: true, rcd: 100 } },
        { label: "300mA 변경", fix: () => { st.rcd = "300"; syncUI(); }, dry: { _keepManual: true, rcd: 300 } },
        ...(st.sys === "TN" ? [{ label: "누전 해제", fix: () => { st.rcd = "0"; syncUI(); }, dry: { _keepManual: true, rcd: 0 } }] : [])
      ])
    }));
  }
  if (scOn) {
    const icuVal = Number(document.getElementById("inpScIcu").value) || 0;
    const scTimeVal = Number(document.getElementById("inpScTime").value) || 0.1;
    const trKva = Number(document.getElementById("inpTrKva").value) || 500;
    const trZ = Number(document.getElementById("inpTrZ").value) || 4.0;
    const _scUpNow = getCurrentScUpstream();
    const estIsc = _scUpNow.active
      ? _scUpNow.finalKa
      : (st.scMode === "tr"
        ? calcPhaseIsc(st.phase, trKva, trZ)
        : (Number(document.getElementById("inpIsc").value) || 0));
    if (estIsc > icuVal && icuVal > 0) {
      const _icuPlan = getScIcuCatalogPlan(st, LAST_RES, estIsc);
      const nextIcu = _icuPlan.minStep || stdIcus.find(x => x >= estIsc);
      if (!nextIcu) {
        alerts.push(ruleAlert("B-10", { estIsc: estIsc.toFixed(1) }));
      } else {
        const needMccb = Boolean(_icuPlan.needMccb || (st.breaker === "mcb" && nextIcu > 10));
        const needIec = Boolean(_icuPlan.needIec);
        const fixTargetBrk = needMccb ? "mccb_ks" : (needIec ? "mccb_iec" : null);
        const fixLbl = needMccb
          ? `MCCB(KS) ${nextIcu}kA 적용`
          : (needIec
            ? `MCCB(IEC) ${nextIcu}kA 적용`
            : (_icuPlan.frameUpAf ? `${_icuPlan.frameUpAf}AF급 ${nextIcu}kA 적용` : `시판 ${nextIcu}kA 적용`));
        const b11Al = ruleAlert("B-11", { estIsc: estIsc.toFixed(1), icuVal }, {
          fixes: filterSafeFixes([{
            label: fixLbl,
            fix: () => {
              clearManualLocks();
              if (fixTargetBrk) st.breaker = fixTargetBrk;
              document.getElementById("inpScIcu").value = String(nextIcu);
              syncUI();
            },
            dry: { ...(fixTargetBrk ? { breakerType: fixTargetBrk } : {}), scIcu: nextIcu }
          }])
        });
        const extraHint = _icuPlan.limitNote
          ? `${_icuPlan.limitNote} · 신규 선정 적용 · 기존 설비는 차단기 교체 필요`
          : `신규 선정 적용 · 기존 설비는 차단기 교체 필요`;
        b11Al.why = b11Al.why ? `${b11Al.why} · ${extraHint}` : extraHint;
        alerts.push(b11Al);
      }
    }
    const _curIcuPlan = getScIcuCatalogPlan(st, LAST_RES, estIsc);
    if (st.breaker === "mcb" && icuVal < 4.5) {
      alerts.push(ruleAlert("B-12", null, {
        fixes: filterSafeFixes([
          { label: "6kA 변경", fix: () => { document.getElementById("inpScIcu").value = "6"; syncUI(); }, dry: { _keepManual: true, scIcu: 6 } },
          { label: "10kA 변경", fix: () => { document.getElementById("inpScIcu").value = "10"; syncUI(); }, dry: { _keepManual: true, scIcu: 10 } }
        ])
      }));
    } else if (st.breaker === "mcb" && icuVal > 15) {
      alerts.push(ruleAlert("B-13", null, {
        fixes: filterSafeFixes([
          ...(estIsc <= 10 ? [{ label: "10kA 변경", fix: () => { document.getElementById("inpScIcu").value = "10"; syncUI(); }, dry: { _keepManual: true, scIcu: 10 } }] : []),
          { label: "MCCB(KS) 변경", fix: fixSt("breaker", "mccb_ks"), dry: { breakerType: "mccb_ks" } }
        ])
      }));
    } else if (icuVal > 150) {
      alerts.push(ruleAlert("B-14"));
    } else if (icuVal < 6 && st.breaker !== "mcb" && !(elbOn && isSinglePhase(st.phase) && branchRefA <= 50)) {
      alerts.push(ruleAlert("B-15"));
    } else if (_curIcuPlan.typeMax && icuVal > _curIcuPlan.typeMax) {
      const ovFixes = [];
      if (estIsc <= _curIcuPlan.typeMax) ovFixes.push({ label: `시판 ${_curIcuPlan.typeMax}kA 변경`, fix: () => { document.getElementById("inpScIcu").value = String(_curIcuPlan.typeMax); syncUI(); }, dry: { _keepManual: true, scIcu: _curIcuPlan.typeMax } });
      if (st.breaker === "mcb") ovFixes.push({ label: "MCCB(KS) 변경", fix: fixSt("breaker", "mccb_ks"), dry: { breakerType: "mccb_ks" } });
      else if (st.breaker !== "mccb_iec") ovFixes.push({ label: "MCCB(IEC) 변경", fix: fixSt("breaker", "mccb_iec"), dry: { breakerType: "mccb_iec" } });
      alerts.push({ type: "check", msg: `시판 차단용량 상한 초과 (${_curIcuPlan.typeLabel.split(" · ")[0]} 최대 ${_curIcuPlan.typeMax}kA) — 입력한 차단용량 ${icuVal}kA가 현재 차단기 종류의 시판 최대 정격(${_curIcuPlan.typeMax}kA)을 초과합니다.`, why: "고차단형 MCCB(IEC)·ACB 또는 후비보호 적용을 확인하세요.", fixes: filterSafeFixes(ovFixes) });
    }
    const scTimeFixes = filterSafeFixes([
      { label: "0.1초 변경", fix: () => { clearManualLocks(); document.getElementById("inpScTime").value = "0.1"; syncUI(); }, dry: { scTime: 0.1 } },
      { label: "0.02초 변경", fix: () => { clearManualLocks(); document.getElementById("inpScTime").value = "0.02"; syncUI(); }, dry: { scTime: 0.02 } }
    ]);
    if (!elbOn && branchRefA <= 32 && st.sys === "TN" && scTimeVal > 0.4) {
      alerts.push(ruleAlert("B-16", null, { fixes: scTimeFixes }));
    } else if (!elbOn && branchRefA > 32 && st.sys === "TN" && scTimeVal > 5.0) {
      alerts.push(ruleAlert("B-17", null, { fixes: scTimeFixes }));
    } else if (branchRefA > 32 && st.sys === "TN" && scTimeVal > 0.5) {
      alerts.push(ruleAlert("B-18", null, { fixes: scTimeFixes }));
    } else if (elbOn && scTimeVal > 0.5) {
      alerts.push(ruleAlert("B-19", null, { fixes: scTimeFixes }));
    }
    if (st.scMode === "tr" && typeof getStdTrZ === "function" && trZ < getStdTrZ(trKva)) {
      const stdZ = getStdTrZ(trKva);
      alerts.push(ruleAlert("B-20", { trZ, stdZ }, {
        fixes: filterSafeFixes([{
          label: `표준 ${stdZ}% 적용`,
          fix: () => { clearManualLocks(); trZManual = false; document.getElementById("inpTrZ").value = String(stdZ); syncUI(); },
          dry: { trZ: stdZ }
        }])
      }));
    }
    if (st.supply === "LV" && st.scMode === "tr") {
      alerts.push(ruleAlert("B-21"));
    } else if (!is3p && st.scMode === "tr") {
      alerts.push(ruleAlert("B-22"));
    }
  }
  if (peOn && (st.route === "wall_conduit" || st.route === "insulated_wall" || st.route === "ground_duct" || st.route === "metal_duct")) {
    alerts.push(ruleAlert("G-03", null, {
      fixLabel: "단독노출 해제",
      fix: () => { document.getElementById("chkPeUnprot").checked = false; syncUI(); }
    }));
  }
  const tempVal = Number(st.temp) || 40;
  const lenVal = Number(st.len) || 0;
  const upVdVal = Number(document.getElementById("inpUpVd").value) || 0;
  const vdBase = st.supply === "HV" ? (st.load === "light" ? 6 : 8) : (st.load === "light" ? 3 : 5);
  const vdAdd = lenVal > 100 ? Math.min(0.5, (lenVal - 100) * 0.005) : 0;
  const vdLim = +(vdBase + vdAdd).toFixed(2);
  const parChecked = document.getElementById("chkParallel").checked;

  if (st.zone === "air" && pvc70Set.has(st.cable) && tempVal >= 65) {
    const p04Btn = { label: "F-CV 변경", fix: fixSt("cable", "FCV_MULTI"), dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") } };
    const p04Safe = filterSafeFixes([p04Btn]);
    alerts.push(ruleAlert("P-04", null, {
      fixes: p04Safe.length ? p04Safe : [{ label: p04Btn.label, fix: p04Btn.fix, title: "", isPrimary: true }]
    }));
  } else if (st.zone === "air" && pvc70Set.has(st.cable) && tempVal === 60) {
    alerts.push(ruleAlert("P-05", null, {
      fixes: filterSafeFixes([{ label: "F-CV 변경", fix: fixSt("cable", "FCV_MULTI"), dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") } }])
    }));
  } else if (st.zone === "ug" && pvc70Set.has(st.cable) && tempVal >= 50) {
    alerts.push(ruleAlert("P-06", null, {
      fixes: filterSafeFixes([{ label: "F-CV 변경", fix: fixSt("cable", "FCV_MULTI"), dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") } }])
    }));
  }
  const cdCands = (tempVal >= 60 || document.getElementById("chkCeil").checked)
    ? [
        { label: "C관 변경", fix: fixSt("conduit", "C"), dry: { conduit: "C" } },
        { label: "E관 변경", fix: fixSt("conduit", "E"), dry: { conduit: "E" } }
      ]
    : [
        { label: "HI관 변경", fix: fixSt("conduit", "HI_VE"), dry: { conduit: "HI_VE" } },
        { label: "PF관 변경", fix: fixSt("conduit", "PF"), dry: { conduit: "PF" } },
        { label: "C관 변경", fix: fixSt("conduit", "C"), dry: { conduit: "C" } }
      ];
  if (st.route === "insulated_wall" && st.conduit === "CD") {
    alerts.push(ruleAlert("P-07", null, { fixes: filterSafeFixes(cdCands) }));
  } else if (st.route === "wall_conduit" && st.conduit === "CD") {
    alerts.push(ruleAlert("P-08", null, { fixes: filterSafeFixes(cdCands) }));
  }
  if (st.zone === "air" && tempVal >= 60 && (st.route === "wall_conduit" || st.route === "insulated_wall") && (st.conduit === "HI_VE" || st.conduit === "CD" || st.conduit === "PF")) {
    const p09Raw = [
      { label: "C관 변경", fix: fixSt("conduit", "C"), dry: { conduit: "C" } },
      { label: "G관 변경", fix: fixSt("conduit", "G"), dry: { conduit: "G" } },
      { label: "E관 변경", fix: fixSt("conduit", "E"), dry: { conduit: "E" } }
    ];
    const p09Safe = filterSafeFixes(p09Raw);
    alerts.push(ruleAlert("P-09", { tempVal }, {
      type: tempVal >= 65 ? "err" : "check",
      fixes: p09Safe.length ? p09Safe : p09Raw.map(({ label, fix }) => ({ label, fix, title: "", isPrimary: false }))
    }));
  }
  if (upVdVal >= vdLim) {
    alerts.push(ruleAlert("P-10", { upVdVal, vdLim }, {
      fixLabel: "전단 강하 0% 초기화",
      fix: () => {
        const el = document.getElementById("inpUpVd");
        if (el) el.value = "0";
        syncUI();
        _toastTriggered = true;
        showToast("✓ 전단 전압 강하를 0%로 초기화했습니다");
      }
    }));
  } else if (upVdVal >= vdLim * 0.6) {
    alerts.push(ruleAlert("P-11", { upVdVal }));
  }
  if (st.cable === "KIV") {
    alerts.push(ruleAlert("P-12", null, {
      fixes: filterSafeFixes([
        { label: "HFIX 변경", fix: fixSt("cable", "HFIX"), dry: { _uiCable: "HFIX", cable: mapCableToEngine("HFIX") } },
        { label: "F-CV 변경", fix: fixSt("cable", "FCV_MULTI"), dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") } }
      ])
    }));
  }
  if (st.cable === "PVC_WIRE") {
    alerts.push(ruleAlert("P-13", null, {
      fixes: filterSafeFixes([{ label: "HFIX 변경", fix: fixSt("cable", "HFIX"), dry: { _uiCable: "HFIX", cable: mapCableToEngine("HFIX") } }])
    }));
  }
  if ((st.cable === "VCT_MULTI" || st.cable === "PNCT_MULTI") && (st.route === "surface_clip" || st.route === "wall_conduit" || st.route === "insulated_wall" || st.route === "metal_duct")) {
    alerts.push(ruleAlert("P-14", null, {
      fixes: filterSafeFixes([{ label: "F-CV 변경", fix: fixSt("cable", "FCV_MULTI"), dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") } }])
    }));
  }
  if ((st.load === "power" || st.load === "motor" || st.load === "light") && ctrlCabSet.has(st.cable)) {
    alerts.push(ruleAlert("P-15", null, {
      fixes: filterSafeFixes([{ label: "F-CV 변경", fix: fixSt("cable", "FCV_MULTI"), dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") } }])
    }));
  }
  if (st.bundle === "multi" && nCktCur >= 6 && (st.route === "wall_conduit" || st.route === "insulated_wall") && st.cg === "shared") {
    alerts.push(ruleAlert("P-16", null, {
      fixes: filterSafeFixes([
        { label: "관당 1회로 분리", fix: fixSt("cg", "separate"), dry: { conduitGrouping: "separate" } },
        ...(st.zone === "air" ? [{ label: "트레이 전환", fix: switchToTraySafe, dry: dryTrayPatch() }] : [])
      ])
    }));
  }
  if (st.route === "ladder_tray" && (st.cable === "FCV_SINGLE" || st.cable === "HFCO_SINGLE") && (!LAST_RES || !LAST_RES.selected || LAST_RES.selected.size < 25 || LAST_RES.selected.baseA == null)) {
    const multiKey = st.cable === "HFCO_SINGLE" ? "HFCO_MULTI" : "FCV_MULTI";
    const multiLbl = st.cable === "HFCO_SINGLE" ? "HFCO 다심 변경" : "F-CV 다심 변경";
    alerts.push(ruleAlert("P-17", null, {
      fixes: filterSafeFixes([
        { label: multiLbl, fix: () => { clearManualLocks(); st.cable = multiKey; syncUI(); }, dry: { _uiCable: multiKey, cable: mapCableToEngine(multiKey) } },
        { label: "25㎟ 상향", fix: () => { st.manualSize = "25"; syncUI(); }, dry: { _keepManual: true, manualSize: 25 } }
      ])
    }));
  }
  if (st.route === "metal_duct" && nCktCur >= 15) {
    alerts.push(ruleAlert("P-18", null, {
      fixes: filterSafeFixes([{ label: "트레이 전환", fix: switchToTraySafe, dry: dryTrayPatch() }])
    }));
  }
  if (parChecked && branchRefA < 100) {
    alerts.push(ruleAlert("P-19", null, {
      fixes: filterSafeFixes([{ label: "병렬 해제", fix: () => { clearManualLocks(); document.getElementById("chkParallel").checked = false; syncUI(); }, dry: { parallel: 1, circuits: nCktCur } }])
    }));
  }
  if ((st.route === "wall_conduit" || st.route === "insulated_wall") && st.conduit === "FLEX1" && lenVal > 4) {
    alerts.push(ruleAlert("P-20", { lenVal }, {
      fixes: filterSafeFixes([
        { label: "C관 변경", fix: fixSt("conduit", "C"), dry: { conduit: "C" } },
        { label: "E관 변경", fix: fixSt("conduit", "E"), dry: { conduit: "E" } },
        { label: "2종 가요관 변경", fix: fixSt("conduit", "FLEX2"), dry: { conduit: "FLEX2" } }
      ])
    }));
  }
  if (is3p && st.cable === "VVF_MULTI") {
    alerts.push(ruleAlert("P-21", null, {
      fixes: filterSafeFixes([{ label: "F-CV 변경", fix: fixSt("cable", "FCV_MULTI"), dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") } }])
    }));
  }
  if ((st.route === "wall_conduit" || st.route === "insulated_wall") && st.cable === "VVF_MULTI" && (st.conduit === "G" || st.conduit === "C" || st.conduit === "E" || st.conduit === "FLEX1" || st.conduit === "FLEX2")) {
    alerts.push(ruleAlert("P-22", null, {
      fixes: filterSafeFixes([
        { label: "HFIX 변경", fix: fixSt("cable", "HFIX"), dry: { _uiCable: "HFIX", cable: mapCableToEngine("HFIX") } },
        { label: "F-CV 변경", fix: fixSt("cable", "FCV_MULTI"), dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") } }
      ])
    }));
  }
  if (st.route === "ground_direct" && (ctrlCabSet.has(st.cable) || st.cable === "VV_MULTI" || st.cable === "FVV_MULTI")) {
    alerts.push(ruleAlert("P-23", null, {
      fixes: filterSafeFixes([
        { label: "ELP관 전환", fix: () => { clearManualLocks(); st.route = "ground_duct"; st.conduit = "ELP"; if (nCktCur > 1) st.cg = "separate"; syncLayoutOptions(); syncUI(); }, dry: { place: "ground_duct", conduit: "ELP", ...(nCktCur > 1 ? { conduitGrouping: "separate" } : {}) } },
        { label: "F-CV 변경", fix: fixSt("cable", "FCV_MULTI"), dry: { _uiCable: "FCV_MULTI", cable: mapCableToEngine("FCV_MULTI") } }
      ])
    }));
  }
  if (motorOn && st.motorMode === "dol" && lenVal > 100) {
    alerts.push(ruleAlert("P-24", { lenVal }, {
      fixes: filterSafeFixes([
        ...(is3p ? [{
          label: "Y-Δ 기동 변경",
          fix: fixSt("motorMode", "yd"),
          dry: { _uiMotorMode: "yd", ydBranch: st.ydSec === "branch", startSec: 3, beta: 2.5, delta: 4.5 }
        }] : []),
        {
          label: "인버터 변경",
          fix: fixSt("motorMode", "vfd"),
          dry: { _uiMotorMode: "vfd", ydBranch: false, startSec: 0, beta: 0, delta: 0 }
        }
      ])
    }));
  }
  if (motorOn && st.motorMode === "vfd" && lenVal > 100) {
    alerts.push(ruleAlert("P-25", { lenVal }));
  }
  if (lenVal > 300) {
    alerts.push(ruleAlert("P-26", { lenVal }));
  }
  if (st.zone === "ug" && st.soil === "wet") {
    alerts.push(ruleAlert("P-27", null, {
      fixes: filterSafeFixes([{ label: "보통 변경", fix: fixSt("soil", "normal"), dry: { soilRes: mapSoilToEngine("normal") } }])
    }));
  }
  // Step 3 guards
  if (st.capMode === "kw" && ((is3p && capVal >= 500) || (!is3p && capVal >= 50))) {
    const conv = Math.max(0.1, +(capVal / 1000).toFixed(2));
    alerts.push(ruleAlert("I-01", { capVal }, {
      fixes: filterSafeFixes([{ label: `${conv}kW 변환`, fix: () => { clearManualLocks(); st.cap = String(conv); document.getElementById("inpCap").value = st.cap; syncUI(); }, dry: { ibMode: "kw", kw: conv, ib: 0 } }])
    }));
  }
  const isMotorCtx = motorOn || st.capMode === "hp";
  if (isMotorCtx && pfVal === 1 && ((st.capMode === "kw" || st.capMode === "hp") || st.vdMode === "impedance")) {
    alerts.push(ruleAlert("I-02", null, {
      fixes: filterSafeFixes([{
        label: "역률 0.85 변경",
        fix: () => { clearManualLocks(); document.getElementById("selPf").value = "0.85"; syncUI(); },
        dry: {
          pf: 0.85,
          harmonics: (st.phase === "three4w" && st.load !== "ctrl" && !(motorOn && (st.motorMode === "dol" || st.motorMode === "yd")))
            ? (Number(document.getElementById("selHarm").value) || 0) : 0
        }
      }])
    }));
  } else if (!isMotorCtx && st.load === "power" && st.capMode === "kw" && pfVal === 1 && effVal < 1) {
    alerts.push(ruleAlert("I-03", null, {
      fixes: filterSafeFixes([{ label: "효율 1.00 변경", fix: () => { clearManualLocks(); document.getElementById("selEff").value = "1.00"; syncUI(); }, dry: { eff: 1.0 } }])
    }));
  }
  if (isMotorCtx && (st.load === "motor" || st.load === "power") && (st.capMode === "kw" || st.capMode === "hp") && effVal >= 1) {
    alerts.push(ruleAlert("I-04", null, {
      fixes: filterSafeFixes([{ label: "효율 0.90 변경", fix: () => { clearManualLocks(); document.getElementById("selEff").value = "0.90"; syncUI(); }, dry: { eff: 0.9 } }])
    }));
  }
  if (st.capMode === "hp" && !motorOn) {
    alerts.push(ruleAlert("I-05", null, {
      fixes: filterSafeFixes([{
        label: "전동기로 변경",
        fix: fixSt("load", "motor"),
        dry: {
          motorEnable: true,
          startSec: st.motorMode === "dol" ? (st.dolDuty === "heavy" ? 10 : 3) : (st.motorMode === "yd" ? 3 : 0),
          beta: st.motorMode === "dol" ? (st.dolDuty === "heavy" ? 7.0 : 6.0) : (st.motorMode === "yd" ? 2.5 : 0),
          delta: st.motorMode === "dol" ? (st.dolDuty === "heavy" ? 3.5 : 4.5) : (st.motorMode === "yd" ? 4.5 : 0),
          ydBranch: Boolean(st.motorMode === "yd" && st.ydSec === "branch")
        }
      }])
    }));
  }
  if (st.load === "light" && estKw > 30) {
    alerts.push(ruleAlert("I-06", { estKw: estKw.toFixed(1) }));
  }
  if (st.load === "ctrl" && (estKw > 5 || estLoadA > 20)) {
    alerts.push(ruleAlert("I-07", null, {
      fixes: filterSafeFixes([{
        label: "전력 변경",
        fix: fixSt("load", "power"),
        dry: {
          load: mapLoadToEngine("power"),
          eff: (st.capMode === "kw" || st.capMode === "hp") ? (Number(document.getElementById("selEff").value) || 1.00) : 1.00,
          harmonics: (st.phase === "three4w" && !(pfVal === 1) && !(motorOn && (st.motorMode === "dol" || st.motorMode === "yd")))
            ? (Number(document.getElementById("selHarm").value) || 0) : 0
        }
      }])
    }));
  }
  if (st.phase === "three4w" && motorOn && st.motorMode === "vfd" && document.getElementById("selHarm").value === "0") {
    alerts.push(ruleAlert("I-08", null, {
      fixes: filterSafeFixes([{ label: "15~33% 변경", fix: () => { clearManualLocks(); document.getElementById("selHarm").value = "20"; syncUI(); }, dry: { harmonics: 20 } }])
    }));
  }
  if (!parChecked && estLoadA > 600) {
    alerts.push(ruleAlert("I-09", {
      cktScope: nCktCur > 1 ? "1회로당 부하 전류" : "단독 1회로 부하 전류",
      estLoadA: Math.round(estLoadA)
    }, {
      fixes: filterSafeFixes([{ label: parFixLabel(), fix: enableParallel2, dry: dryParallel2Patch() }])
    }));
  }
  if (LAST_RES && LAST_RES.valid && LAST_RES.oversizedWarning && st.manualSize) {
    alerts.push(ruleAlert("W-10", { manualSize: st.manualSize, steps: LAST_RES.oversizedSteps || 2 }, {
      fixLabel: "전선 자동 복원",
      fix: () => { st.manualSize = ""; syncUI(); }
    }));
  }
  // D-03: If invalid and no UI err alert already explains it, add engine reason once
  if (LAST_RES && !LAST_RES.valid && !alerts.some(a => a.type === "err")) {
    const invMsg = LAST_RES.reason || "입력한 조건 조합에서는 계산할 수 없습니다. 온도·전선·경로 조건을 확인하세요.";
    const invExtra = (invMsg.includes("PVC") || invMsg.includes("XLPE") || invMsg.includes("65℃")) && st.cable !== "FCV_MULTI"
      ? { fixLabel: "F-CV(90℃) 변경", fix: fixSt("cable", "FCV_MULTI") }
      : {};
    alerts.unshift({ type: "err", msg: invMsg, ...invExtra });
  }
  // D-02 & D-04: Merge engine warnings (err/warn) with dedup & safe fix button mapping
  if (LAST_RES && LAST_RES.valid && Array.isArray(LAST_RES.warnings)) {
    const dupPairs = [
      ["지중 직접 매설", "직접 매설"],
      ["땅속 직접 매설", "직접 매설"],
      ["TT 계통의 32A", "30mA"],
      ["전단(간선) 기발생", "전단"],
      ["차단기 용량(", "차단용량"],
      ["차단기 용량(", "단일 차단기 한계"],
      ["최대 규격으로도 전선 총단면적", "초과"],
      ["최대 규격(600×100mm)을 초과", "초과"],
      ["수동 지정 차단기", "수동 지정 차단기"],
      ["제어 회로로 선택되어 있지만", "제어 회로"],
      ["주택용 MCB는 보통 6~10 kA까지", "차단용량"],
      ["이동식 기기 접속용 케이블이므로", "캡타이어"],
      ["바깥지름이", "최소 두께"],
      ["분전반·제어반 내부 결선용이므로", "KIV는"],
      ["1종 후렉시블(가요전선관)을", "1종 후렉시블(FLEX1)"],
      ["일반 CD관은", "비난연 CD관"]
    ];
    const mapOneEngineFix = (fixKey, wObj) => {
      if (!fixKey) return null;
      if (fixKey === "impedance" && isFixCfgSafe({ vdropMode: "impedance" })) return { label: "일반식 전환", fix: fixSt("vdMode", "impedance") };
      if (fixKey === "mccb" && st.breaker !== "mccb_ks") return { label: "MCCB(KS) 변경", fix: () => { clearManualLocks(); st.breaker = "mccb_ks"; if (Number(document.getElementById("inpScIcu").value) <= 10) document.getElementById("inpScIcu").value = "25"; syncUI(); } };
      if (fixKey === "ladder_tray" && isFixCfgSafe(dryTrayPatch())) return { label: "트레이 전환", fix: switchToTraySafe };
      if (fixKey === "separate_conduit" && isFixCfgSafe({ conduitGrouping: "separate" })) return { label: "관당 1회로 분리", fix: fixSt("cg", "separate") };
      if (fixKey === "hi_ve" && isFixCfgSafe({ conduit: "HI_VE" })) return { label: "HI관 변경", fix: fixSt("conduit", "HI_VE") };
      if (fixKey === "steel_e" && isFixCfgSafe({ conduit: "E" })) return { label: "E관 변경", fix: fixSt("conduit", "E") };
      if (fixKey === "flex1" && isFixCfgSafe({ conduit: "FLEX1" })) return { label: "1종 가요관 변경", fix: fixSt("conduit", "FLEX1") };
      if (fixKey === "pf" && isFixCfgSafe({ conduit: "PF" })) return { label: "PF관 변경", fix: fixSt("conduit", "PF") };
      if (fixKey === "elp" && isFixCfgSafe({ conduit: "ELP" })) return { label: "ELP관 변경", fix: fixSt("conduit", "ELP") };
      if (fixKey === "tray_fr") {
        const tgt = (wObj && wObj.fixTarget) || "FCV_MULTI";
        const nm = (KEC_DATA.cables[tgt] && KEC_DATA.cables[tgt].shortName) || "F-CV";
        if (isFixCfgSafe({ _uiCable: tgt, cable: mapCableToEngine(tgt) })) {
          return { label: `${nm} 변경`, fix: () => { clearManualLocks(); st.cable = tgt; syncUI(); } };
        }
        return null;
      }
      if (fixKey === "parallel2" && !document.getElementById("chkParallel").checked && isFixCfgSafe(dryParallel2Patch())) return { label: parFixLabel(), fix: enableParallel2 };
      if (fixKey === "rcd100" && st.sys === "TN" && st.rcd === "0" && isFixCfgSafe({ _keepManual: true, rcd: 100, useElb: true })) return { label: "누전 100mA 적용", fix: () => { st.rcd = "100"; syncUI(); } };
      if (fixKey === "load_general" && st.load === "ctrl") return { label: "일반 전력 전환", fix: fixSt("load", "power") };
      if (fixKey === "raise_in_motor") {
        const sMin = (LAST_RES && LAST_RES.startInMin) ? Number(LAST_RES.startInMin) : 0;
        if (sMin <= 0) return null;
        const brkObj = KEC_DATA.breakers[st.breaker] || KEC_DATA.breakers.mccb_ks;
        const nxtCur = brkObj.ratings.find(r => r >= sMin);
        const nxtMccb = KEC_DATA.breakers.mccb_ks.ratings.find(r => r >= sMin);
        const targetIn = nxtCur || (st.breaker === "mcb" ? nxtMccb : null);
        if (!targetIn || Number(st.manualIn) === targetIn) return null;
        const patch = { manualIn: targetIn, ...(!nxtCur && st.breaker === "mcb" ? { breakerType: "mccb_ks" } : {}) };
        if (!isFixCfgSafe(patch)) return null;
        return {
          label: `차단기 ${targetIn}A 상향`,
          fix: () => {
            st.manualSize = "";
            if (!nxtCur && st.breaker === "mcb") st.breaker = "mccb_ks";
            st.manualIn = String(targetIn);
            syncUI();
          }
        };
      }
      if (fixKey === "motor_yd" && is3p && st.motorMode !== "yd") {
        const patch = { _uiMotorMode: "yd", motorStart: "yd" };
        if (isFixCfgSafe(patch)) return { label: "Y-Δ 기동 변경", fix: fixSt("motorMode", "yd") };
      }
      if (fixKey === "motor_vfd" && st.motorMode !== "vfd") {
        const patch = { _uiMotorMode: "vfd", motorStart: "vfd" };
        if (isFixCfgSafe(patch)) return { label: "인버터 변경", fix: fixSt("motorMode", "vfd") };
      }
      if (fixKey === "raise_icu" && LAST_RES && LAST_RES.sc && LAST_RES.sc.enable) {
        const est = Number(LAST_RES.sc.isc || 0);
        const _p = getScIcuCatalogPlan(st, LAST_RES, est);
        const nxt = _p.minStep || stdIcus.find(x => x >= est);
        if (!nxt) return null;
        const needMccb = Boolean(_p.needMccb || (st.breaker === "mcb" && nxt > 10));
        const needIec = Boolean(_p.needIec);
        const targetBrk = needMccb ? "mccb_ks" : (needIec ? "mccb_iec" : null);
        const patch = { ...(targetBrk ? { breakerType: targetBrk } : {}), scIcu: nxt };
        if (!isFixCfgSafe(patch)) return null;
        return {
          label: needMccb ? `MCCB(KS) ${nxt}kA 적용` : (needIec ? `MCCB(IEC) ${nxt}kA 적용` : `시판 ${nxt}kA 적용`),
          fix: () => { clearManualLocks(); if (targetBrk) st.breaker = targetBrk; document.getElementById("inpScIcu").value = String(nxt); syncUI(); }
        };
      }
      if (fixKey === "raise_in_neutral") {
        const effIb = (LAST_RES && LAST_RES.effectiveIB) ? LAST_RES.effectiveIB : ((LAST_RES && LAST_RES.IB) ? LAST_RES.IB * 1.57 : 0);
        const brkObj = KEC_DATA.breakers[st.breaker] || KEC_DATA.breakers.mccb_ks;
        const nxtCur = brkObj.ratings.find(r => r >= effIb);
        const nxtMccb = KEC_DATA.breakers.mccb_ks.ratings.find(r => r >= effIb);
        const targetIn = nxtCur || (st.breaker === "mcb" ? nxtMccb : null);
        if (!targetIn || Number(st.manualIn) === targetIn) return null;
        const patch = { manualIn: targetIn, ...(!nxtCur && st.breaker === "mcb" ? { breakerType: "mccb_ks" } : {}) };
        if (!isFixCfgSafe(patch)) return null;
        return {
          label: "차단기 정격 상향",
          fix: () => {
            st.manualSize = "";
            if (!nxtCur && st.breaker === "mcb") st.breaker = "mccb_ks";
            st.manualIn = String(targetIn);
            syncUI();
          }
        };
      }
      return null;
    };
    const mapEngineFix = (wObj) => {
      const keys = (Array.isArray(wObj && wObj.fixes) && wObj.fixes.length)
        ? wObj.fixes
        : ((wObj && wObj.fix) ? [wObj.fix] : []);
      const mapped = [];
      for (const k of keys) {
        const item = mapOneEngineFix(k, wObj);
        if (item && !mapped.some(x => x.label === item.label)) mapped.push(item);
        if (mapped.length >= 3) break;
      }
      if (!mapped.length) return {};
      if (mapped.length === 1) return { fixLabel: mapped[0].label, fix: mapped[0].fix };
      return { fixes: mapped.map(x => ({ label: x.label, fix: x.fix, title: "", isPrimary: false })) };
    };
    for (const w of LAST_RES.warnings) {
      if (w.type !== "err" && w.type !== "warn") continue;
      const msg = String(w.msg || "");
      const isDup = dupPairs.some(([ek, uk]) => msg.includes(ek) && alerts.some(a => String(a.msg || "").includes(uk)));
      if (isDup || alerts.some(a => a.msg === msg)) continue;
      alerts.push({ type: w.type === "err" ? "err" : "check", msg, ...mapEngineFix(w) });
    }
  }
  if (st.load === "ctrl" && LAST_RES && LAST_RES.valid && LAST_RES.selected && LAST_RES.selected.size < 2.5 && Number(LAST_RES.IB || 0) >= 10 && Number(LAST_RES.IB || 0) <= 20) {
    alerts.push({
      type: "check",
      msg: `제어회로 예외(KEC 231.3.1 · 400V 이하)로 1.5㎟가 적용되었으나 부하전류가 ${LAST_RES.IB}A로 동력·전력급 용량입니다. 일반 동력·전열 부하라면 ‘전력’ 또는 ‘전동기’로 전환하세요(최소 2.5㎟ 이상).`,
      fixes: [
        { label: "일반 전력 전환", fix: fixSt("load", "power") },
        { label: "전동기 전환", fix: fixSt("load", "motor") }
      ]
    });
  }
  const _clampActive = getEffectiveClampNotes();
  if (_clampActive.length > 0) {
    alerts.push({ type: "tip", msg: `입력 범위 보정 안내: ${_clampActive.join(" / ")}` });
  }
  return alerts.map(normalizeAlertObj);
}
const STATUS_ICONS = {
  ok: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4L6.4 11.6L12.8 4.8"/></svg>',
  tip: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="8" cy="4.4" r="1.1" fill="currentColor" stroke="none"/><path d="M8 7.2V12.2"/></svg>',
  check: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M8 3.6V9.2"/><circle cx="8" cy="12.2" r="1.1" fill="currentColor" stroke="none"/></svg>',
  err: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M4.2 4.2L11.8 11.8M11.8 4.2L4.2 11.8"/></svg>'
};
function setStatusIcons(key) {
  const svg = STATUS_ICONS[key] || STATUS_ICONS.ok;
  const s = document.getElementById("sideStatusIco");
  const m = document.getElementById("mobStatusIco");
  if (s) s.innerHTML = svg;
  if (m) m.innerHTML = svg;
}
let _pulseT = null;
function pulseMonitor() {
  if (!_appBooted) return;
  ["sidePanel", "liveBar"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("is-pulse");
    if (typeof el.offsetWidth !== "undefined") void el.offsetWidth;
    el.classList.add("is-pulse");
  });
  clearTimeout(_pulseT);
  _pulseT = setTimeout(() => {
    ["sidePanel", "liveBar"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove("is-pulse");
    });
  }, 340);
}
function alertMeta(t) {
  if (t === "err") return { cls: "err", lbl: "부적합" };
  if (t === "check") return { cls: "check", lbl: "확인" };
  return { cls: "tip", lbl: "권장" };
}
let _prevHasErr = false;
let _errSoundArmed = false;
function renderTopAlerts() {
  const alerts = getActiveAlerts();
  const bar = document.getElementById("liveBar");
  const pill = document.getElementById("btnAlertPill");
  const drop = document.getElementById("alertDrop");
  const hasErr = alerts.some(a => a.type === "err");
  if (_errSoundArmed && hasErr && !_prevHasErr && typeof Drop !== "undefined" && Drop.playErr) Drop.playErr();
  _prevHasErr = hasErr;
  _errSoundArmed = true;
  const hasCheck = !hasErr && alerts.some(a => a.type === "check");
  const hasTip = !hasErr && !hasCheck && alerts.length > 0;
  bar.classList.toggle("is-err", hasErr);
  bar.classList.toggle("is-check", hasCheck);
  bar.classList.toggle("is-tip", hasTip);
  bar.classList.toggle("is-warn", hasCheck);
  const whyBox = document.getElementById("mobileWhyBox");
  if (whyBox) {
    whyBox.classList.toggle("is-err", hasErr);
    whyBox.classList.toggle("is-check", hasCheck);
    whyBox.classList.toggle("is-tip", hasTip);
    whyBox.classList.toggle("is-warn", hasCheck);
  }

  const sidePanel = document.getElementById("sidePanel");
  const stEl = document.getElementById("sideStatus");
  const stTxt = document.getElementById("sideStatusTxt");
  const mobStEl = document.getElementById("mobStatus");
  const mobStTxt = document.getElementById("mobStatusTxt");
  const sideAl = document.getElementById("sideAlerts");

  const setHudSurfaceState = (kind) => {
    const s = (kind === "err" || kind === "bad") ? "err" : (kind === "warn" || kind === "tip" || kind === "check") ? "warn" : "ok";
    const lb = document.getElementById("liveBar");
    if (lb) lb.setAttribute("data-hud-state", s);
    if (sidePanel) sidePanel.setAttribute("data-hud-state", s);
  };
  const setTallPill = (btn, mainTxt, subTxt) => {
    if (!btn) return;
    const m = btn.querySelector(".ap-main");
    const sb = btn.querySelector(".ap-sub");
    if (m) m.textContent = mainTxt;
    if (sb) { sb.textContent = subTxt || ""; sb.hidden = !subTxt; }
    if (!m) btn.textContent = subTxt ? `${mainTxt} ${subTxt}` : mainTxt;
  };
  if (!alerts.length) {
    alertCollapsed = true; pill.className = "alert-pill ok hud-status-tall cdo-status-btn"; setTallPill(pill, "적합", ""); pill.setAttribute("aria-expanded", "false");
    drop.classList.remove("open"); drop.innerHTML = "";
    if (sidePanel) sidePanel.className = "side-panel cdo-side-panel";
    stEl.className = "side-status hud-status-tall cdo-status-btn";
    setTallPill(stEl, "적합", "");
    stEl.setAttribute("title", "적합");
    stEl.setAttribute("aria-label", "적합");
    if (mobStEl) mobStEl.className = "side-status";
    if (mobStTxt) mobStTxt.textContent = "적합";
    setStatusIcons("ok");
    setHudSurfaceState("ok");
    sideAl.innerHTML = "";
    pulseMonitor();
    return;
  }

  const cnt = { err: 0, check: 0, tip: 0 };
  for (const a of alerts) cnt[a.type] = (cnt[a.type] || 0) + 1;
  const topType = hasErr ? "err" : (hasCheck ? "check" : "tip");
  const topMeta = alertMeta(topType);
  const topCnt = cnt[topType] || 0;
  const restCnt = alerts.length - topCnt;
  const badgeTxt = restCnt > 0
    ? `${topMeta.lbl} ${topCnt} · 외 ${restCnt}건`
    : `${topMeta.lbl} · ${topCnt}건`;
  const subBadgeTxt = restCnt > 0 ? `${topCnt}+${restCnt}건` : `${topCnt}건`;
  pill.className = `alert-pill ${topMeta.cls} hud-status-tall cdo-status-btn`;
  setTallPill(pill, topMeta.lbl, subBadgeTxt);
  pill.setAttribute("aria-expanded", String(!alertCollapsed));

  // Always update both desktop side panel and mobile top status identically
  if (sidePanel) sidePanel.className = `side-panel cdo-side-panel is-${topMeta.cls}`;
  stEl.className = `side-status ${topMeta.cls} hud-status-tall cdo-status-btn`;
  setTallPill(stEl, topMeta.lbl, subBadgeTxt);
  stEl.setAttribute("title", badgeTxt);
  stEl.setAttribute("aria-label", badgeTxt);
  if (mobStEl) mobStEl.className = `side-status ${topMeta.cls}`;
  if (mobStTxt) mobStTxt.textContent = badgeTxt;
  setStatusIcons(topMeta.cls);
  setHudSurfaceState(topMeta.cls);
  pulseMonitor();
  const renderFixBtns = (a, i, attr) => {
    if (Array.isArray(a.fixes) && a.fixes.length) {
      const wrapCls = a.isAbc ? "alert-fix-wrap is-abc" : "alert-fix-wrap";
      return `<div class="${wrapCls}">${a.fixes.map((f, j) => {
        const cls = f.isPrimary ? "alert-fix is-primary" : "alert-fix";
        const ttl = f.title ? ` title="${String(f.title).replace(/"/g, "&quot;")}" aria-label="${String(f.title).replace(/"/g, "&quot;")}"` : "";
        return `<button class="${cls}" ${attr}="${i}:${j}" type="button"${ttl}>${f.label}</button>`;
      }).join("")}</div>`;
    }
    if (a.fixLabel && a.fix) {
      return `<div class="alert-fix-wrap"><button class="alert-fix" ${attr}="${i}" type="button">${a.fixLabel}</button></div>`;
    }
    return "";
  };
  const renderDocLnk = (a) => (a.docUrl && /^https?:\/\//i.test(a.docUrl))
    ? `<a class="alert-doc-lnk" href="${a.docUrl}" target="_blank" rel="noopener" title="현장 자재 도감 보기">도감 ↗</a>`
    : "";
  const runFix = (val) => {
    if (!val) return;
    let fn = null, lbl = "";
    if (val.includes(":")) {
      const [i, j] = val.split(":").map(Number);
      fn = alerts[i]?.fixes?.[j]?.fix;
      lbl = alerts[i]?.fixes?.[j]?.label || "";
    } else {
      const idx = Number(val);
      fn = alerts[idx]?.fix;
      lbl = alerts[idx]?.fixLabel || "";
    }
    if (!fn) return;
    _toastTriggered = false;
    fn();
    if (!_toastTriggered && lbl) {
      const stillFail = LAST_RES && (!LAST_RES.valid || !LAST_RES.calcPass);
      showToast(stillFail ? `✓ ${lbl} 적용됨 — 추가 조건 조정이 필요합니다` : `✓ ${lbl} 적용되었습니다`);
    }
  };
  const renderAlertWhy = (a) => a.why ? `<div class="alert-why">${a.why}</div>` : "";
  sideAl.innerHTML = alerts.map((a, i) => {
    const m = alertMeta(a.type);
    return `<div class="alert-row is-${m.cls}"><div class="alert-msg"><span class="alert-tag ${m.cls}">${m.lbl}</span>${a.msg}${renderDocLnk(a)}${renderAlertWhy(a)}${renderFixBtns(a, i, "data-sfix")}</div></div>`;
  }).join("");
  sideAl.querySelectorAll(".alert-fix").forEach(b => b.addEventListener("click", () => runFix(b.dataset.sfix)));

  if (alertCollapsed) { drop.className = "alert-drop"; return; }
  drop.className = `alert-drop is-${topMeta.cls} open`;
  drop.innerHTML = alerts.map((a, i) => {
    const m = alertMeta(a.type);
    return `<div class="alert-row is-${m.cls}">
      <div class="alert-head">
        <div class="alert-msg"><span class="alert-tag ${m.cls}">${m.lbl}</span>${a.msg}${renderDocLnk(a)}${renderAlertWhy(a)}</div>
        ${i === 0 ? `<button class="alert-x" id="btnCloseAlert" type="button" aria-label="접기">×</button>` : ""}
      </div>
      ${renderFixBtns(a, i, "data-fix")}
    </div>`;
  }).join("");
  drop.querySelectorAll(".alert-fix").forEach(b => b.addEventListener("click", () => runFix(b.dataset.fix)));
  const x = document.getElementById("btnCloseAlert");
  if (x) x.addEventListener("click", () => { alertCollapsed = true; renderTopAlerts(); });
}

function getWireReasonBadge(r){
  if(!r||!r.valid||!r.selected)return null;
  if(st.manualSize)return{text:"수동 지정",cls:"is-man"};
  const s=r.selected,cs=Array.isArray(r.candidates)?r.candidates:[],ok=c=>c&&c.baseA!==null&&c.condAvail&&c.condFloor&&c.condAmpIB&&c.condCo1&&c.condCo2;
  const noVd=cs.find(c=>ok(c)&&c.condScThermal),noSc=cs.find(c=>ok(c)&&c.condVd),fl=cs.find(ok);
  if(noVd&&s.size>noVd.size)return{text:"전압강하 상향",cls:""};
  if(noSc&&s.size>noSc.size)return{text:"단락내열 상향",cls:"is-sc"};
  if(fl&&s.size>fl.size)return !fl.condScThermal?{text:"단락내열 상향",cls:"is-sc"}:{text:"전압강하 상향",cls:""};
  if(st.load==="ctrl"&&s.size<=1.5)return{text:"제어 1.5㎟",cls:""};
  if(r.floorRaised&&s.size===2.5)return{text:"최소규격 2.5㎟",cls:""};
  return null;
}
function syncUI() {
  {
    const _l = Number(st.len);
    if (!Number.isFinite(_l) || _l < 0) st.len = "0";
    const _c = Number(st.cap);
    if (!Number.isFinite(_c) || _c < 0) st.cap = "0";
  }
  const r = ROUTES[st.zone].find(x => x.val === st.route) || ROUTES[st.zone][0];
  syncConduitAndCableOptions();

  syncSeg("grpSupply", st.supply);
  if(!st.bldg)st.bldg="biz";
  if(_capturingPreset){_capturingPreset=false;_activePresetSnap=getCardStateSnapshot();}
  else if(_activePresetSnap===null){_activePresetSnap=getCardStateSnapshot();}
  syncSeg("grpBldg", st.bldg);
  syncSeg("grpPhase", st.phase);
  syncSeg("grpBreaker", st.breaker);
  syncSeg("grpCurve", st.curve);
  syncSeg("grpScMode", st.scMode);
  const curScTime = String(Number(document.getElementById("inpScTime").value));
  document.querySelectorAll("#grpScTime .opt").forEach(x => x.classList.toggle("on", String(Number(x.dataset.val)) === curScTime));
  syncSeg("grpLoad", st.load);
  syncSeg("grpZone", st.zone);
  syncSeg("grpSoil", st.soil);
  syncSeg("grpVdMode", st.vdMode);
  const isThreePh = st.phase === "three4w" || st.phase === "three3w";
  const ydBtn = document.querySelector('#grpMotorMode .opt[data-val="yd"]');
  if (ydBtn) {
    ydBtn.style.opacity = isThreePh ? "" : ".42";
    ydBtn.title = isThreePh ? "" : "Y-Δ 기동은 3상 배전에서만 사용할 수 있습니다";
  }
  if (!isThreePh && st.motorMode === "yd") st.motorMode = "dol";
  syncSeg("grpMotorMode", st.motorMode);
  syncSeg("grpDolDuty", st.dolDuty);
  syncSeg("grpYdSec", st.ydSec);
  syncSeg("grpParallel", st.parallel);
  document.getElementById("dolDutyRow").classList.toggle("show", st.motorMode === "dol");
  document.getElementById("ydSecRow").classList.toggle("show", st.motorMode === "yd");
  syncSeg("grpSys", st.sys);

  document.getElementById("curveRow").classList.toggle("show", st.breaker === "mcb");
  const showRcd = st.sys === "TN" || st.sys === "TT";
  const rcdRowEl = document.getElementById("rcdRow");
  if (rcdRowEl) rcdRowEl.classList.toggle("show", showRcd);
  const selRcdEl = document.getElementById("selRcd");
  selRcdEl.classList.toggle("show", showRcd);
  if (showRcd) {
    if (st.sys === "TT" && st.rcd === "0") st.rcd = "30";
    const rcdOpts = st.sys === "TN"
      ? [["0", "없음 (배선용만)"], ["15", "15mA (욕실·물기)"], ["30", "30mA (표준·감전보호)"], ["50", "50mA (설비 누전)"], ["100", "100mA (간선·화재)"], ["300", "300mA (주간선·화재)"], ["500", "500mA (대형 동력)"]]
      : [["15", "15mA (욕실·물기)"], ["30", "30mA (표준·감전보호)"], ["50", "50mA (설비 누전)"], ["100", "100mA (간선·화재)"], ["300", "300mA (주간선·화재)"], ["500", "500mA (대형 동력)"]];
    selRcdEl.innerHTML = rcdOpts.map(([v, lbl]) => `<option value="${v}"${v === String(st.rcd) ? " selected" : ""}>${lbl}</option>`).join("");
  }
  const rcdActive = showRcd && String(st.rcd) !== "0";
  const brkLabels = rcdActive
    ? { mccb_ks: "ELB(KS)", mccb_iec: "ELB(IEC)", mcb: "RCBO" }
    : { mccb_ks: "MCCB(KS)", mccb_iec: "MCCB(IEC)", mcb: "MCB" };
  document.querySelectorAll("#grpBreaker .opt").forEach(x => {
    if (brkLabels[x.dataset.val]) x.textContent = brkLabels[x.dataset.val];
  });
  const scOn = document.getElementById("chkSc").checked;
  const motorOn = st.load === "motor";
  const _chkMot = document.getElementById("chkMotor");
  if (_chkMot) _chkMot.checked = motorOn;
  const peOn = document.getElementById("chkPeUnprot").checked;
  document.getElementById("scWrap").classList.toggle("show", scOn);
  document.getElementById("scTrRow").style.display = st.scMode === "tr" ? "grid" : "none";
  document.getElementById("scIscWrap").classList.toggle("show", st.scMode === "direct");
  if (typeof syncScUpstreamUI === "function") syncScUpstreamUI(scOn);
  document.getElementById("motorWrap").classList.toggle("show", motorOn);
  const mlNote = document.getElementById("motorLargeNote");
  if (mlNote) mlNote.style.display = isLargeMotorYdFallback() ? "block" : "none";

  document.getElementById("conduitFldWrap").classList.toggle("show", r.conduit);
  const nCkt = Number(st.circuits);
  const _scEl = document.getElementById("selCircuits"); if (_scEl && _scEl.value !== String(st.circuits)) _scEl.value = String(st.circuits);
  const _stEl = document.getElementById("selTemp"); if (_stEl && [..._stEl.options].some(o => o.value === String(st.temp)) && _stEl.value !== String(st.temp)) _stEl.value = String(st.temp);
  const allowParSw =
    st.route === "metal_duct" || st.route === "ladder_tray" ||
    st.route === "ground_direct" || st.route === "wall_conduit" || st.route === "ground_duct";
  if (!allowParSw) document.getElementById("chkParallel").checked = false;
  const parOn = allowParSw && document.getElementById("chkParallel").checked;
  const myPar = parOn ? Number(st.parallel) : 1;
  const lockSepPipe = (st.route === "wall_conduit" || st.route === "ground_duct") && nCkt >= 2 && parOn;
  if (lockSepPipe && st.cg !== "separate") st.cg = "separate";
  document.getElementById("parSwRow").classList.toggle("show", allowParSw);
  document.getElementById("parallelCard").classList.toggle("show", parOn);
  document.querySelectorAll("#grpParN .opt").forEach(x => x.classList.toggle("on", x.dataset.val === String(st.parallel)));

  // Design-office rule: only THIS circuit splits into myPar parallel runs; other circuits = nCkt - 1
  const totalRuns = (nCkt - 1) + myPar;
  const isMulti = totalRuns >= 2;
  st.bundle = isMulti ? "multi" : "single";
  if (!(st.route === "wall_conduit" || st.route === "insulated_wall" || st.route === "ground_duct") && st.cg === "separate") st.cg = "shared";
  if (st.route === "ladder_tray" && st.layout === "bundled" && st.tiers !== "1") st.tiers = "1";
  const showCg = (st.route === "wall_conduit" || st.route === "insulated_wall" || st.route === "ground_duct") && (nCkt >= 2 || (parOn && myPar >= 2));
  const showLayout = isMulti && Boolean(LAYOUT_OPTS[st.route]) && !(st.route === "ground_duct" && st.cg === "shared");
  const isTrayLayout = st.route === "ladder_tray" && (st.layout === "ventTray" || st.layout === "ladder" || st.layout === "solidTray");
  const showTier = showLayout && isTrayLayout;
  if (showLayout) syncLayoutOptions();
  document.getElementById("cgWrap").classList.toggle("show", showCg);
  if (showCg) {
    const selPn = document.getElementById("selPipeNum");
    const sepPipes = parOn ? (nCkt - 1 + myPar) : nCkt;
    const sepLbl = parOn ? (nCkt > 1 ? `${sepPipes}관 (내 회로 ${myPar}관 + 타 ${nCkt - 1}관)` : `${myPar}관 (병렬 별도관)`) : `${nCkt}관 (관당 1회로)`;
    selPn.innerHTML =
      `<option value="shared"${st.cg === "shared" ? " selected" : ""}${lockSepPipe ? " disabled" : ""}>1관 (합입)${lockSepPipe ? " — 다회로 병렬 불가" : ""}</option>` +
      `<option value="separate"${st.cg === "separate" ? " selected" : ""}>${sepLbl}</option>`;
  }
  document.getElementById("layoutRow").classList.toggle("show", showLayout);
  document.getElementById("selTiers").value = st.tiers;
  document.getElementById("selTiers").classList.toggle("show", showTier);
  const layLbl = document.getElementById("layoutLbl");
  if (layLbl) layLbl.textContent = st.route === "ground_direct" ? "케이블 간격" : (st.route === "ground_duct" ? "관로 간격" : "배치 형태");

  document.getElementById("soilRow").classList.toggle("show", st.zone === "ug");
  document.getElementById("ug20Row").style.display = "none";
  const allowMixed = (st.route === "wall_conduit" || st.route === "insulated_wall") && nCkt >= 2 && st.cg === "shared";
  if (!r.ceil) document.getElementById("chkCeil").checked = false;
  document.getElementById("ceilRow").classList.toggle("show", r.ceil);
  document.getElementById("mixedRow").classList.toggle("show", allowMixed);
  if (!allowMixed) document.getElementById("chkMixed").checked = false;
  const mixOn = allowMixed && document.getElementById("chkMixed").checked;
  document.getElementById("mixedDetailWrap").classList.toggle("show", mixOn);

  const allowHp = st.load === "motor";
  if (!allowHp && st.capMode === "hp") {
    const convKw = convertHpToKw(st.cap);
    st.capMode = "kw";
    st.cap = String(convKw);
    const inpC = document.getElementById("inpCap");
    if (inpC) inpC.value = st.cap;
  }
  const capModeSel = document.getElementById("selCapMode");
  if (capModeSel) {
    const hpOpt = capModeSel.querySelector('option[value="hp"]');
    if (hpOpt) hpOpt.disabled = !allowHp;
    capModeSel.value = st.capMode;
  }
  syncMotorCapControl();
  const unitLbl = st.capMode === "kw" ? "kW" : (st.capMode === "hp" ? "HP" : (st.capMode === "kva" ? "kVA" : "A"));
  const pf100Opt = document.querySelector('#selPf option[value="1.00"]');
  if (pf100Opt) pf100Opt.disabled = motorOn;
  if (motorOn && document.getElementById("selPf").value === "1.00") document.getElementById("selPf").value = "0.85";
  const eff100Opt = document.querySelector('#selEff option[value="1.00"]');
  if (eff100Opt) eff100Opt.disabled = motorOn;
  if (motorOn && document.getElementById("selEff").value === "1.00") document.getElementById("selEff").value = "0.90";
  const showPf = (st.capMode === "kw" || st.capMode === "hp") || st.vdMode === "impedance";
  const showEff = (st.load === "power" || st.load === "motor") && (st.capMode === "kw" || st.capMode === "hp");
  const isLinearMotorOrHeater = (motorOn && (st.motorMode === "dol" || st.motorMode === "yd")) || (st.load === "power" && document.getElementById("selPf").value === "1.00");
  const showHarm = st.phase === "three4w" && st.load !== "ctrl" && !isLinearMotorOrHeater;
  document.getElementById("pfWrap").classList.toggle("show", showPf);
  document.getElementById("effWrap").classList.toggle("show", showEff);
  document.getElementById("harmWrap").classList.toggle("show", showHarm);
  document.getElementById("loadSubBox").style.display = (showPf || showEff || showHarm) ? "block" : "none";
  const _hideHintEl = document.getElementById("capHideHint");
  if (_hideHintEl) {
    let _hh = "";
    if (st.capMode === "kva") _hh = st.vdMode === "impedance" ? "※ kVA 단위는 전류 계산에 역률·효율을 중복 적용하지 않으며, 아래 역률은 전압 강하(일반식)에만 반영됩니다." : "※ kVA 단위는 역률·효율이 이미 포함되어 별도 입력하지 않습니다 (일반식 전압 강하 선택 시 역률 표시).";
    else if (st.capMode === "amp") _hh = st.vdMode === "impedance" ? "※ A(정격전류)는 입력 전류를 그대로 사용하며, 아래 역률은 전압 강하(일반식)에만 반영됩니다." : "※ A(정격전류)는 입력값을 그대로 부하전류로 사용하므로 역률·효율을 별도 입력하지 않습니다.";
    _hideHintEl.textContent = _hh;
    _hideHintEl.style.display = _hh ? "block" : "none";
  }
  document.getElementById("capLbl").textContent = st.capMode === "amp" ? "전류" : "용량";

  // Full non-truncated right-hand summaries showing ALL selected values
  const phMap = { single2w: "단상2선", single3w: "단상3선", three4w: "3상4선", three3w: "3상3선" };
  const brkLbl = rcdActive
    ? (st.breaker === "mcb" ? `RCBO(${st.curve}) ${st.rcd}mA` : (st.breaker === "mccb_iec" ? `ELB(IEC) ${st.rcd}mA` : `ELB(KS) ${st.rcd}mA`))
    : (st.breaker === "mcb" ? `MCB(${st.curve})` : (st.breaker === "mccb_iec" ? "MCCB(IEC)" : "MCCB(KS)"));
  const s1 = [st.supply === "HV" ? "고압수전" : "저압수전", phMap[st.phase], st.sys];
  if (peOn) s1.push("PE선 단독노출");
  s1.push(brkLbl);
  if (scOn) s1.push(`단락 ${document.getElementById("inpScIcu").value}kA`);
  if (!window._defSumSets) {
    window._defSumSets = { sum1: new Set(s1), sum2: null, sum3: null };
  }
  const _escSum = t => String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const _setSum = (id, arr) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (!window._defSumSets[id]) window._defSumSets[id] = new Set(arr);
    const defs = window._defSumSets[id];
    el.innerHTML = arr.map(t => `<span class="sum-tok${defs.has(t) ? "" : " is-mod"}">${_escSum(t)}</span>`).join(" ");
  };
  _setSum("sum1", s1);

  const condShort = (ALL_CONDUITS.find(x => x[0] === st.conduit) || [])[2] || st.conduit;
  const cabShort = (ALL_CABLES.find(x => x[0] === st.cable) || [])[2] || st.cable;
  const soilMap = { wet: "습윤(1.5)", normal: "보통(2.5)", dry: "건조(3.0)" };
  const routeShort = r.val === "ground_duct" ? "지중 관로" : r.label;
  const s2 = [routeShort];
  if (r.conduit) s2.push(condShort);
  s2.push(cabShort);
  s2.push(nCkt <= 1 ? "단독" : `${nCkt}회로`);
  if (nCkt >= 2) {
    const sepPipes = parOn ? (nCkt - 1 + myPar) : nCkt;
    const trayS2 = st.route === "ladder_tray" ? (st.layout === "bundled" ? "묶음" : `${({ladder:"사다리형",ventTray:"환기형",solidTray:"막힘형"}[st.layout]||"사다리형")} ${st.tiers === "6" ? "4~6" : st.tiers}단`) : "";
    const cgTxt = showCg ? (st.cg === "shared" ? "1관" : `${sepPipes}관`) : trayS2;
    if (cgTxt) s2.push(cgTxt);
  } else {
    if (showCg && parOn) s2.push(st.cg === "shared" ? "1관" : `${myPar}관`);
    if (st.route === "ladder_tray" && st.layout !== "ladder") s2.push(st.layout === "bundled" ? "묶음" : ({ventTray:"환기형",solidTray:"막힘형"}[st.layout]||""));
  }
  if (st.zone === "ug" && (nCkt >= 2 || parOn) && !(st.route === "ground_duct" && st.cg === "shared") && LAYOUT_OPTS[st.route]) {
    const ugS2 = (LAYOUT_OPTS[st.route].find(x => x[0] === st.layout) || ["", ""])[1];
    if (ugS2) s2.push(ugS2);
  }
  if (st.zone === "ug" && st.soil !== "normal") s2.push(soilMap[st.soil]);
  if (parOn) s2.push(`${myPar}병렬`);
  if (document.getElementById("chkCeil").checked && r.ceil) s2.push("이중 천장");
  if (mixOn) s2.push("혼합");
  s2.push(`${st.temp}℃`, `${st.len}m`);
  if (st.vdMode === "impedance") s2.push("일반식");
  if (Number(document.getElementById("inpUpVd").value) > 0) s2.push(`전단${document.getElementById("inpUpVd").value}%`);
  _setSum("sum2", s2);

  const loadMap = { power: "전력", motor: "전동기", light: "조명", ctrl: "제어" };
  const s3 = [loadMap[st.load]];
  if (motorOn) {
    const mLbl = st.motorMode === "yd" ? (st.ydSec === "branch" ? "Y-Δ(6선)" : "Y-Δ(주회로)") : (st.motorMode === "vfd" ? "인버터" : (st.dolDuty === "heavy" ? "직입(중부하)" : "직입기동"));
    s3.push(mLbl);
  }
  s3.push(`${st.cap}${unitLbl}`);
  if (showPf) s3.push(`역률${document.getElementById("selPf").value}`);
  if (showEff) s3.push(`효율${document.getElementById("selEff").value}`);
  if (showHarm && document.getElementById("selHarm").value !== "0") {
    const _hv = document.getElementById("selHarm").value; const hShort = _hv === "20" ? "15~33%" : (_hv === "50" ? "45%↑" : "33~45%");
    s3.push(`고조파${hShort}`);
  }
  _setSum("sum3", s3);

  if (st.manualIn && KEC_DATA.breakers[st.breaker] && !KEC_DATA.breakers[st.breaker].ratings.includes(Number(st.manualIn))) {
    st.manualIn = "";
  }
  // Live result card sync (v2.75 LIVE ENGINE)
  let calcRes = null;
  try {
    calcRes = calculateKEC(buildCfgFromUI());
    LAST_RES = calcRes;
    if (typeof syncScIcuChipsUI === "function") syncScIcuChipsUI(scOn);
  } catch (e) {
    console.error("calculateKEC error:", e);
    LAST_RES = null;
  }
  const isCalcValid = Boolean(calcRes && calcRes.valid);
  const hasSel = Boolean(isCalcValid && calcRes.selected && calcRes.selected.size != null);
  const brkA = isCalcValid && calcRes.In ? calcRes.In : "";
  const isElbLive = (st.sys !== "IT" && Number(st.rcd) > 0);
  const brkDispLive = getBreakerDisplay(st.breaker, st.curve, brkA, isElbLive, st.rcd, false);
  const brkDispSum1 = getBreakerDisplay(st.breaker, st.curve, brkA, isElbLive, st.rcd, true);
  // Sync sum1 & breaker button label with real commercial In cutoff (<=400A ELB / >400A MCCB+ZCT·GFR)
  if (isElbLive) {
    const _s1Live = [st.supply === "HV" ? "고압수전" : "저압수전", phMap[st.phase], st.sys];
    if (peOn) _s1Live.push("PE선 단독노출");
    _s1Live.push(`${brkDispSum1.name} ${st.rcd}mA`);
    if (scOn) _s1Live.push(`단락 ${document.getElementById("inpScIcu").value}kA`);
    _setSum("sum1", _s1Live);
    const _zctOver = brkDispLive.isZctGfr;
    document.querySelectorAll("#grpBreaker .opt").forEach(x => {
      const v = x.dataset.val;
      if (v === "mccb_ks") x.textContent = _zctOver ? "MCCB(KS)" : "ELB(KS)";
      else if (v === "mccb_iec") x.textContent = _zctOver ? "MCCB(IEC)" : "ELB(IEC)";
      else if (v === "mcb") x.textContent = (brkA && Number(brkA) > 63) ? "MCB" : "RCBO";
    });
  }
  const rcdSuffix = isElbLive ? ` (${st.rcd}mA)` : "";
  const dispBrk = brkA ? `${brkDispLive.name} ${brkA}A${rcdSuffix}` : "계산 불가";
  const cabShortLive = (ALL_CABLES.find(c => c[0] === st.cable) || ["", "", st.cable])[2];
  const selSz = hasSel ? calcRes.selected.size : null;
  if (st.load === "ctrl" && hasSel && selSz < 2.5) { s3[0] = "제어(1.5㎟예외)"; _setSum("sum3", s3); }
  const _pM=Boolean(document.querySelector("#sum1 .is-mod,#sum2 .is-mod,#sum3 .is-mod")||(_activePresetSnap&&getCardStateSnapshot()!==_activePresetSnap));document.querySelectorAll("#grpBldg .opt").forEach(b=>b.classList.toggle("is-mod",b.classList.contains("on")&&_pM));
  const peSz = hasSel && calcRes.pe && calcRes.pe.std != null ? calcRes.pe.std : null;
  const condLbl = !isCalcValid ? "-"
    : st.route === "surface_clip" ? "직접고정"
    : st.route === "metal_duct" ? (calcRes.conduitRec && calcRes.conduitRec.shortSpec ? calcRes.conduitRec.shortSpec : "금속덕트")
    : st.route === "ladder_tray" ? getTraySpecLabel("short")
    : st.route === "ground_direct" ? "직접 매설"
    : `${calcRes.conduitRec && calcRes.conduitRec.spec ? calcRes.conduitRec.spec : "-"}`;
  const ydBranchPlain = (st.load === "motor" && st.motorMode === "yd" && st.ydSec === "branch") ? " (6선 전용)" : "";
  const pePart = (hasSel && calcRes.pe) ? (calcRes.pe.over300 ? " + PE 300㎟ 초과(다조 병렬 검토)" : (peSz != null ? ` + PE ${peSz}㎟` : "")) : "";
  const ydBranchOn = Boolean(st.load === "motor" && st.motorMode === "yd" && st.ydSec === "branch");
  const wireCoreTxt = hasSel
    ? formatWireSpec(st.cable, cabShortLive, selSz, st.phase, document.getElementById("chkParallel").checked, st.parallel, ydBranchOn)
    : "";
  const wirePlain = !isCalcValid
    ? "-"
    : (hasSel
      ? `${wireCoreTxt}${pePart}${ydBranchPlain}`
      : `${cabShortLive} 선정 불가`);
  window._LAST_SUMMARY = { brk: dispBrk, wire: wirePlain, cond: condLbl };
  const hudRow1Ids = ["mobHudRow1", "deskHudRow1"];
  const hudWireIds = ["mobHudWire", "deskHudWire"];
  const hudPipeIds = ["mobHudPipe", "deskHudPipe"];
  const capNum = Number(st.cap || calcRes.kwInput || 0);
  const capV = Number.isInteger(capNum) ? String(capNum) : capNum.toFixed(1).replace(/\.0$/, "");
  const capUnit = st.capMode === "amp" ? "A" : (st.capMode === "hp" ? "HP" : (st.capMode === "kva" ? "kVA" : "kW"));
  const phLblHud = phMap[st.phase] || "3상4선";
  const lenValHud = Number(st.len || 0);
  ["mobHudCap", "deskHudCap"].forEach(id => {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el) el.value = capV;
  });
  ["mobHudUnitTxt", "deskHudUnitTxt"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = capUnit;
  });
  ["mobHudPhaseTxt", "deskHudPhaseTxt"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = phLblHud;
  });
  ["mobHudLen", "deskHudLen"].forEach(id => {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el) el.value = lenValHud > 0 ? String(lenValHud) : "";
  });
  document.querySelectorAll("[data-pick-unit]").forEach(b => b.classList.toggle("is-selected", b.dataset.pickUnit === st.capMode));
  document.querySelectorAll("[data-pick-phase]").forEach(b => b.classList.toggle("is-selected", b.dataset.pickPhase === st.phase));

  let ineqHtml = "";
  let ineqErr = false;
  if (!isCalcValid) {
    ineqErr = true;
    ineqHtml = `계산 불가 · ${getCalcFailHint(calcRes)}`;
  } else {
    const ydDivHud = ydBranchOn ? Math.sqrt(3) : 1;
    const ibRawHud = Number(calcRes.IB || 0) / ydDivHud;
    const inRawHud = Number(calcRes.In || 0) / ydDivHud;
    const izRawHud = hasSel && calcRes.selected.IZ != null ? Number(calcRes.selected.IZ) : null;
    const ibInt = Math.ceil(ibRawHud);
    const inV = Math.ceil(inRawHud);
    const scTag = (calcRes.sc && calcRes.sc.enable) ? `<span class="m-sc-ka${calcRes.sc.icuPass ? "" : " val-sc-fail"}">(${calcRes.sc.icu}kA)</span>` : "";
    let izInt = izRawHud !== null ? Math.floor(izRawHud) : null;
    if (izInt !== null && inRawHud <= izRawHud && inV > izInt) izInt = inV;
    const upVdHud = Math.max(0, Number(document.getElementById("inpUpVd")?.value) || 0);
    const vdLimHud = Number(calcRes.maxVdrop || (st.supply === "HV" ? 8 : 5));
    const isUpVdOverHud = upVdHud >= vdLimHud;
    const manualInLowHud = Boolean(st.manualIn && Number(st.manualIn) < calcRes.IB);
    const isVdCauseHud = !calcRes.calcPass && !manualInLowHud && (isUpVdOverHud || calcRes.failCause === "vdrop_only");
    const isScCauseHud = !calcRes.calcPass && !manualInLowHud && !isUpVdOverHud && calcRes.failCause === "sc_only";
    ineqErr = (!calcRes.calcPass && !isVdCauseHud && !isScCauseHud) || manualInLowHud;
    const brkChip = `<span class="m-brk-chip">${inV}<span class="m-brk-u">A</span>${scTag}</span>`;
    const ineqLine = izInt !== null
      ? `<span class="m-cur">${ibInt}<span class="op">≤</span></span>${brkChip}<span class="m-cur"><span class="op">≤</span>${izInt}</span>`
      : ((isVdCauseHud || isScCauseHud)
        ? `<span class="m-cur">${ibInt}<span class="op">≤</span></span>${brkChip}`
        : `<span class="m-cur">${ibInt}<span class="op">≤</span></span>${brkChip}<span class="m-cur"> · 불가</span>`);
    ineqHtml = `<span class="cdo-out-lbl">차단기</span><span class="m-top-eq">${ineqLine}</span>`;
  }
  hudRow1Ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = `mob-hud-r1 hud-ineq cdo-out-row r1${ineqErr ? " err" : ""}`;
    if (!isCalcValid) el.innerHTML = `<span class="cdo-out-lbl">차단기</span><span class="m-top-eq">${ineqHtml}</span>`;
    else el.innerHTML = ineqHtml;
  });

  const mobWireTxt = pePart ? `${wireCoreTxt.replace(/㎟/g, "")}${pePart.replace(/㎟/g, " ㎟")}${ydBranchPlain}` : wirePlain;
  let shortFailLbl = "허용전류 초과";
  if (isCalcValid && !calcRes.calcPass) {
    const upVdW = Math.max(0, Number(document.getElementById("inpUpVd")?.value) || 0);
    const vdLimW = Number(calcRes.maxVdrop || (st.supply === "HV" ? 8 : 5));
    if (st.manualIn && Number(st.manualIn) < calcRes.IB) shortFailLbl = "차단기 정격 부족";
    else if (upVdW >= vdLimW) shortFailLbl = "전단강하 초과";
    else if (calcRes.failCause === "wire_blocked" || calcRes.wireBlocked) shortFailLbl = "미시판 규격";
    else if (st.manualSize) shortFailLbl = "수동 전선 부족";
    else if (calcRes.failCause === "breaker_low") shortFailLbl = "차단기 정격 부족";
    else if (calcRes.failCause === "vdrop_only") shortFailLbl = "전압강하 초과";
    else if (calcRes.failCause === "sc_only") shortFailLbl = "단락내량 미달";
  }
  const finalWireTxt = (isCalcValid && !calcRes.calcPass) ? shortFailLbl : mobWireTxt;
  hudWireIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = finalWireTxt;
  });
  hudPipeIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = condLbl;
  });
  refreshMobWireMarquee();

  // Sync logical step-by-step causal explanation to BOTH desktop & mobile story panels
  const storyHtmlOut = !isCalcValid
    ? `<div class="side-story-card"><ol class="story-steps"><li class="story-step is-err"><span class="st-tag">1. 상태</span><span class="st-txt">현재 조건에서는 계산을 마칠 수 없습니다.</span></li><li class="story-step"><span class="st-tag">2. 조치</span><span class="st-txt">${getCalcFailHint(calcRes)}</span></li></ol></div>`
    : (() => {
        const fmtA = v => {
          const n = Number(v);
          if (!Number.isFinite(n)) return "-";
          const r = Math.round(n * 10) / 10;
          return Number.isInteger(r) ? `${r}A` : `${r.toFixed(1)}A`;
        };
        const ydDivSt = ydBranchOn ? Math.sqrt(3) : 1;
        const ibSt = Number(calcRes.IB || 0) / ydDivSt;
        const inSt = Number(calcRes.In || 0) / ydDivSt;
        const ibDisp = ydBranchOn ? `${Math.ceil(ibSt)}A` : fmtA(ibSt);
        const inDisp = ydBranchOn ? `${Math.ceil(inSt)}A` : fmtA(inSt);
        const ydNote = ydBranchOn ? " (Y-Δ 6선 분기)" : "";

        const cands = Array.isArray(calcRes.candidates) ? calcRes.candidates : [];
        const ampPassCands = cands.filter(c => c && c.baseA !== null && c.IZ != null && c.condAmpIB && c.condCo1 && c.condCo2 && c.availTier !== "blocked");
        const ampPassAll = ampPassCands.length ? ampPassCands : cands.filter(c => c && c.baseA !== null && c.IZ != null && c.condAmpIB && c.condCo1 && c.condCo2);
        const refCand = hasSel ? calcRes.selected : (calcRes.maxCand && calcRes.maxCand.baseA !== null ? calcRes.maxCand : (ampPassAll[ampPassAll.length - 1] || null));

        const hasIz = hasSel && calcRes.selected.IZ != null;
        const izNum = hasIz ? Number(calcRes.selected.IZ) : null;
        const izDisp = hasIz ? (ydBranchOn ? `${Math.floor(izNum) < Math.ceil(inSt) && inSt <= izNum ? Math.ceil(inSt) : Math.floor(izNum)}A` : fmtA(izNum)) : "산정 불가";
        const upVdSt = Math.max(0, Number(document.getElementById("inpUpVd")?.value) || 0);
        const vdMax = Number(calcRes.maxVdrop || (st.supply === "HV" ? 8 : 5));
        const isUpVdOverSt = !calcRes.calcPass && upVdSt >= vdMax;
        const hasVd = hasSel && calcRes.selected.totalVdPct != null;
        const vdNum = hasVd ? Number(calcRes.selected.totalVdPct) : (refCand && refCand.totalVdPct != null ? Number(refCand.totalVdPct) : null);

        const effIbSt = Number(calcRes.effectiveIB || calcRes.IB || 0) / ydDivSt;
        const effIbDisp = ydBranchOn ? `${Math.ceil(effIbSt)}A` : fmtA(effIbSt);
        const effIbGtIn = Boolean(Number(calcRes.effectiveIB || 0) > Number(calcRes.In || 0) && Number(calcRes.In || 0) > 0);
        const brkLow = Boolean((st.manualIn && Number(st.manualIn) < calcRes.IB) || calcRes.failCause === "breaker_low");
        const vdOver = Boolean(isUpVdOverSt || calcRes.failCause === "vdrop_only" || (hasVd && vdNum > vdMax));
        const wireBlockedSt = Boolean((hasSel && calcRes.selected.availTier === "blocked") || calcRes.failCause === "wire_blocked" || calcRes.wireBlocked);
        const scFailSt = Boolean(!calcRes.calcPass && !brkLow && !vdOver && (calcRes.failCause === "sc_only" || (hasSel && calcRes.selected.condScThermal === false)));
        const izOk = hasIz && (calcRes.calcPass || (izNum >= inSt && calcRes.selected.condAmpIB !== false && calcRes.selected.condCo1 !== false && calcRes.selected.condCo2 !== false));

        const s1 = `<strong>${phLblHud} ${capV}${capUnit}</strong> 기준, 설계 전류는 <strong>${ibDisp}</strong>입니다${ydNote}.`;
        const s2 = brkLow
          ? `차단기 <strong>${inDisp}</strong>가 설계 전류(<strong>${ibDisp}</strong>)보다 작습니다.`
          : `차단기는 <strong>${inDisp}</strong>를 씁니다.`;

        let s3 = "";
        let s3Err = false;
        if (hasSel) {
          if (wireBlockedSt) {
            s3Err = true;
            s3 = `선택한 전선 규격은 국내 미시판(생산 제외) 규격입니다.`;
          } else if (!hasIz) {
            s3Err = true;
            const noTblReason = calcRes.selected.dropReason || "허용전류 표 없음";
            s3 = noTblReason.includes("방법 F")
              ? `선택한 규격은 이 시공방법의 허용전류 표가 없습니다(방법 F는 25㎟~).`
              : `선택한 규격의 허용전류를 산정할 수 없습니다(${noTblReason}).`;
          } else if (izOk) {
            s3Err = scFailSt;
            s3 = scFailSt
              ? `전선 허용전류(<strong>${izDisp}</strong>)는 충족하나 단락 열적내량 기준에 미달합니다.`
              : `전선 허용전류는 <strong>${izDisp}</strong>로 <strong>${inDisp}</strong> 이상입니다.`;
          } else if (brkLow) {
            s3Err = false;
            s3 = `차단기 정격이 설계 전류보다 작아 전선 선정을 보류합니다.`;
          } else if (effIbGtIn) {
            s3Err = true;
            if (izNum >= effIbSt && izNum >= inSt) {
              s3 = `전선 허용전류 <strong>${izDisp}</strong>는 충분하지만, 차단기(<strong>${inDisp}</strong>)가 기준전류 <strong>${effIbDisp}</strong>(고조파 중성선 기준)보다 작습니다.`;
            } else if (izNum >= inSt) {
              s3 = `전선 허용전류 <strong>${izDisp}</strong>와 차단기(<strong>${inDisp}</strong>) 모두 중성선 등가전류(<strong>${effIbDisp}</strong>)보다 작습니다.`;
            } else {
              s3 = `전선 허용전류 <strong>${izDisp}</strong>가 차단기(<strong>${inDisp}</strong>) 및 기준전류(<strong>${effIbDisp}</strong>)보다 작습니다.`;
            }
          } else if (izNum >= inSt && calcRes.selected.condCo2 === false) {
            s3Err = true;
            s3 = `전선 허용전류 <strong>${izDisp}</strong>는 차단기(<strong>${inDisp}</strong>) 이상이나, 규약동작전류(1.45×IZ) 보호협조 기준에 미달합니다.`;
          } else {
            s3Err = true;
            s3 = `전선 허용전류 <strong>${izDisp}</strong>가 차단기(<strong>${inDisp}</strong>)보다 작습니다.`;
          }
        } else if (brkLow) {
          s3Err = false;
          s3 = `차단기 정격이 설계 전류보다 작아 전선 선정을 보류합니다.`;
        } else if (wireBlockedSt) {
          s3Err = true;
          s3 = `조건을 만족하는 굵기가 국내 미시판(생산 제외) 규격입니다.`;
        } else if (effIbGtIn) {
          s3Err = true;
          s3 = `차단기 <strong>${inDisp}</strong>가 중성선 등가전류(<strong>${effIbDisp}</strong>, 고조파 기준)보다 작아 전선을 확정하지 못합니다.`;
        } else if ((vdOver || scFailSt) && ampPassAll.length > 0) {
          const maxAmpC = ampPassAll[ampPassAll.length - 1];
          s3Err = scFailSt;
          s3 = scFailSt
            ? `허용전류는 <strong>${maxAmpC.size}㎟(${fmtA(maxAmpC.IZ)})</strong> 등으로 충족하나 단락 열적내량에 미달합니다.`
            : `허용전류는 <strong>${maxAmpC.size}㎟(${fmtA(maxAmpC.IZ)})</strong> 등으로 <strong>${inDisp}</strong> 이상을 만족합니다.`;
        } else if (refCand && refCand.IZ != null && Number(refCand.IZ) >= inSt && refCand.condCo2 === false) {
          s3Err = true;
          s3 = `최대 규격(<strong>${refCand.size}㎟ · ${fmtA(refCand.IZ)}</strong>)도 차단기 규약동작전류(1.45×IZ) 보호협조 기준을 만족하지 못합니다.`;
        } else {
          s3Err = true;
          s3 = `허용전류 기준(<strong>${inDisp}</strong> 이상)을 만족하는 전선이 없습니다.`;
        }

        let s4 = "";
        if (isUpVdOverSt) {
          s4 = `전단 전압강하(<strong>${upVdSt}%</strong>)만으로 허용(<strong>${vdMax}%</strong>)을 넘었습니다.`;
        } else if (hasVd && vdNum !== null) {
          s4 = vdOver
            ? `<strong>${lenValHud}m</strong> 전압강하 <strong>${vdNum}%</strong>로 허용(<strong>${vdMax}%</strong>)을 넘었습니다.`
            : `<strong>${lenValHud}m</strong> 전압강하는 <strong>${vdNum}%</strong>로 허용(<strong>${vdMax}%</strong>) 이내입니다.`;
        } else if (vdOver && refCand && vdNum !== null) {
          s4 = `<strong>${lenValHud}m</strong> 최대 규격(<strong>${refCand.size}㎟</strong>)도 전압강하 <strong>${vdNum}%</strong>로 허용(<strong>${vdMax}%</strong>)을 초과합니다.`;
        } else if (vdOver) {
          s4 = `<strong>${lenValHud}m</strong> 구간의 전압강하가 허용(<strong>${vdMax}%</strong>)을 초과합니다.`;
        } else {
          s4 = `<strong>${lenValHud}m</strong> 구간의 전압강하 허용 기준은 <strong>${vdMax}%</strong>입니다.`;
        }

        const s5 = calcRes.calcPass
          ? `<strong>${finalWireTxt}</strong>, <strong>${condLbl}</strong>으로 확정합니다.`
          : `<strong>${shortFailLbl}</strong> 상태라 조건 조정이 필요합니다.`;

        return `<div class="side-story-card"><ol class="story-steps">`
          + `<li class="story-step"><span class="st-tag">1. 부하</span><span class="st-txt">${s1}</span></li>`
          + `<li class="story-step${brkLow ? " is-err" : ""}"><span class="st-tag">2. 차단기</span><span class="st-txt">${s2}</span></li>`
          + `<li class="story-step${s3Err ? " is-err" : ""}"><span class="st-tag">3. 전선</span><span class="st-txt">${s3}</span></li>`
          + `<li class="story-step${vdOver ? " is-err" : ""}"><span class="st-tag">4. 전압강하</span><span class="st-txt">${s4}</span></li>`
          + `<li class="story-step is-final${!calcRes.calcPass ? " is-err" : ""}"><span class="st-tag">5. 결론</span><span class="st-txt">${s5}</span></li>`
          + `</ol></div>`;
      })();
  ["sideStoryDrop", "mobileStoryDrop"].forEach(sid => {
    const se = document.getElementById(sid);
    if (se) se.innerHTML = storyHtmlOut;
  });

  const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const setH = (id, v) => { const el = document.getElementById(id); if (el) el.innerHTML = v; };
  setT("basisSub", "구리");

  const liveAlerts = getActiveAlerts();
  const manNotes = [];
  if (st.manualIn) manNotes.push(`차단기 ${st.manualIn}A`);
  if (st.manualSize) manNotes.push(`전선 ${st.manualSize}㎟`);
  const manBanner = manNotes.length
    ? `<div class="obs-row check" style="margin-bottom:7px;"><span class="obs-hd">수동 고정 중 (${manNotes.join(" · ")})</span>아래 차단기·전선 항목을 눌러 '자동'으로 복원할 수 있습니다.</div>`
    : "";
  let whyHtml = manBanner + buildObservationHtmlV275(calcRes, liveAlerts);
  const _wb = getWireReasonBadge(calcRes);
  if (_wb) whyHtml = whyHtml.replace(/(data-ok="wire"[^>]*><span class="obs-k">전선<\/span><span class="obs-m">)([\s\S]*?)(<\/span>)/, `$1$2<span class="wire-why-badge${_wb.cls ? " " + _wb.cls : ""}">${_wb.text}</span>$3`);
  setH("sideWhyDrop", whyHtml);
  setH("mobileWhyDrop", whyHtml);
  try {
    const _prev = window._prevObsVals, _next = {}, _canF = typeof _appBooted !== "undefined" && _appBooted;
    const _sd = document.getElementById("sideWhyDrop");
    if (_sd && _sd.querySelectorAll) {
      _sd.querySelectorAll(".obs-tr[data-ok]").forEach(row => {
        const k = row.getAttribute("data-ok"), val = (row.textContent || "").trim();
        _next[k] = val;
        if (_canF && _prev && _prev[k] !== undefined && _prev[k] !== val) {
          const _f = el => { if (!el || el.classList.contains("err")) return; el.classList.remove("is-chg", "is-val-flash"); void el.offsetWidth; el.classList.add("is-chg", "is-val-flash"); const c = () => el.classList.remove("is-chg", "is-val-flash"); el.addEventListener("animationend", c, { once: true }); clearTimeout(el._vfT); el._vfT = setTimeout(c, 650); };
          _f(row);
          const _md = document.getElementById("mobileWhyDrop");
          _f(_md && _md.querySelector ? _md.querySelector(`.obs-tr[data-ok="${k}"]`) : null);
        }
      });
    }
    window._prevObsVals = _next;
  } catch (e) {}
  // [dual_bullet_gauge_v1] 모바일·데스크톱 듀얼 불릿 게이지 + 데스크톱 녹색 헤더 동기화
  try {
    const phFull = phMap[st.phase] || "단상2선";
    const ydDivG = ydBranchOn ? Math.sqrt(3) : 1;
    const ibG = isCalcValid ? Number(calcRes.IB || 0) / ydDivG : 0;
    const inG = isCalcValid ? Number(calcRes.In || 0) / ydDivG : 0;
    const izG = (isCalcValid && hasSel && calcRes.selected.IZ != null) ? Number(calcRes.selected.IZ) : 0;
    const vdLimG = Number(calcRes.maxVdrop || (st.supply === "HV" ? 8 : 5));
    const upVdG = Math.max(0, Number(document.getElementById("inpUpVd")?.value) || 0);
    const maxCandVdG = (calcRes.maxCand && calcRes.maxCand.totalVdPct != null)
      ? Number(calcRes.maxCand.totalVdPct)
      : (calcRes.maxCand && calcRes.maxCand.ePct != null ? Number(calcRes.maxCand.ePct) : null);
    let vdKnownG = false;
    let vdCurG = 0;
    if (isCalcValid && hasSel) {
      vdKnownG = true;
      vdCurG = Number(calcRes.selected.totalVdPct != null ? calcRes.selected.totalVdPct : (calcRes.selected.ePct || 0));
    } else if (isCalcValid && calcRes.failCause === "vdrop_only" && maxCandVdG != null) {
      vdKnownG = true;
      vdCurG = maxCandVdG;
    } else if (isCalcValid && upVdG >= vdLimG) {
      vdKnownG = true;
      vdCurG = upVdG;
    }
    const capNumG = Number(st.cap || calcRes.kwInput || 0);
    const capVG = Number.isInteger(capNumG) ? String(capNumG) : capNumG.toFixed(1).replace(/\.0$/, "");
    const capUnitG = st.capMode === "amp" ? "A" : (st.capMode === "hp" ? "HP" : (st.capMode === "kva" ? "kVA" : "kW"));
    const lenG = Number(st.len || 0);
    const parOnG = Boolean(document.getElementById("chkParallel")?.checked && Number(st.parallel) >= 2);
    const wireShortG = (isCalcValid && hasSel && selSz != null)
      ? (parOnG ? `${selSz}㎟×${st.parallel}` : `${selSz}㎟`)
      : "불가";
    // [ticket_unified_3col_hud_v1] desktop HUD synced via unified hud-master above

    const ibIntG = Math.ceil(ibG);
    const inIntG = Math.ceil(inG);
    let izIntG = izG > 0 ? Math.floor(izG) : 0;
    if (izIntG > 0 && inG <= izG && inIntG > izIntG) izIntG = inIntG;

    const curErrG = !isCalcValid || !hasSel || izG <= 0 || ibG > izG || inG > izG || inG < ibG;
    const curPctRaw = izG > 0 ? (ibG / izG) * 100 : (curErrG ? 100 : 0);
    const pinPctRaw = izG > 0 ? (inG / izG) * 100 : 0;
    const curW = Math.max(0, Math.min(100, curPctRaw));
    const pinL = Math.max(0, Math.min(100, pinPctRaw));

    const vdRatio = (vdKnownG && vdLimG > 0) ? (vdCurG / vdLimG) : 0;
    const vdPctDisp = (vdKnownG && vdLimG > 0) ? Math.round(vdRatio * 100) : 0;
    const vdErrG = !isCalcValid || (vdKnownG && (vdRatio > 1.0001 || (!calcRes.calcPass && (upVdG >= vdLimG || calcRes.failCause === "vdrop_only"))));
    const vdWarnG = vdKnownG && !vdErrG && vdPctDisp >= 80;
    const vdW = vdKnownG ? Math.max(0, Math.min(100, vdRatio * 100)) : 0;
    const vdCls = !vdKnownG ? "is-na" : (vdErrG ? "is-err" : (vdWarnG ? "is-warn" : "is-ok"));

    [["mobGCurBrkZone", "mobGCurFill", "mobGCurPin", "mobGVdFill"], ["deskGCurBrkZone", "deskGCurFill", "deskGCurPin", "deskGVdFill"]].forEach(ids => {
      const bz = document.getElementById(ids[0]);
      const cf = document.getElementById(ids[1]);
      const cp = document.getElementById(ids[2]);
      const vf = document.getElementById(ids[3]);
      if (bz) {
        bz.style.width = pinL.toFixed(1) + "%";
        bz.className = "dg-brk-zone" + (izG <= 0 ? " is-hide" : "");
      }
      const curWarnG = !curErrG && curPctRaw >= 85;
      if (cf) {
        cf.style.width = curW.toFixed(1) + "%";
        cf.className = "dg-fill" + (curErrG ? " is-err" : (curWarnG ? " is-warn" : ""));
      }
      if (cp) {
        cp.style.left = pinL.toFixed(1) + "%";
        cp.className = "dg-pin" + (izG <= 0 ? " is-hide" : (curErrG ? " is-err" : ""));
      }
      if (vf) {
        vf.style.width = vdW.toFixed(1) + "%";
        vf.className = "dg-fill " + vdCls;
      }
    });

    const curPctDisp = izG > 0 ? Math.round(curPctRaw) : 100;
    const vdCurStr = vdCurG.toFixed(1);
    const vdLimStr = vdLimG.toFixed(1);
    const failCauseLblMap = {
      vdrop_only: "전압강하 초과",
      sc_only: "단락내량 미달",
      amp_over: "허용전류 초과",
      wire_blocked: "미시판 규격",
      breaker_low: "차단기 정격 부족"
    };
    const curErrLbl = !hasSel
      ? (failCauseLblMap[calcRes.failCause] || "선정 불가")
      : (izG > 0 && ibG > izG ? `허용 초과 +${Math.ceil(ibG - izG)}A` : "보호협조 초과");

    const ibGtIn = isCalcValid && inG > 0 && ibG > inG + 1e-6;
    const inGtIz = isCalcValid && izG > 0 && inG > izG + 1e-6;
    const ibGtIz = isCalcValid && izG > 0 && ibG > izG + 1e-6;
    let curPctHtml;
    if (izG <= 0) {
      curPctHtml = `<span class="dg-pct is-err-t">불가</span>`;
    } else if (ibGtIz) {
      curPctHtml = `<span class="dg-pct is-err-t">${Math.max(1, ibIntG - izIntG)}A 초과</span>`;
    } else if (ibGtIn) {
      curPctHtml = `<span class="dg-pct is-err-t">차단기 ${Math.max(1, ibIntG - inIntG)}A 초과</span>`;
    } else if (inGtIz) {
      curPctHtml = `<span class="dg-pct is-err-t">전선 ${Math.max(1, inIntG - izIntG)}A 부족</span>`;
    } else {
      curPctHtml = `<span class="dg-pct${curErrG ? " is-err-t" : ""}">${Math.max(0, izIntG - ibIntG)}A 남음</span>`;
    }
    const curFootHtml = izG > 0
      ? `<span>부하 <b>${ibIntG}A</b> <span class="dg-op${ibGtIn ? " is-err-t" : ""}">${ibGtIn ? "&gt;" : "≤"}</span> <span class="dg-pin-lbl">차단기 <b>${inIntG}A</b></span> <span class="dg-op${inGtIz ? " is-err-t" : ""}">${inGtIz ? "&gt;" : "≤"}</span> 전선 <b>${izIntG}A</b></span>`
      : `<span>부하 <b>${ibIntG}A</b> · <span class="dg-rem-err">${curErrLbl}</span></span>`;

    const vdCurNum = Number(vdCurStr);
    const vdLimNum = Number(vdLimStr);
    const vdPctHtml = !vdKnownG
      ? `<span class="dg-pct is-err-t">불가</span>`
      : (vdErrG
          ? `<span class="dg-pct is-err-t">${Math.max(0.1, Number((vdCurNum - vdLimNum).toFixed(1))).toFixed(1)}% 초과</span>`
          : `<span class="dg-pct ${vdWarnG ? "is-warn-t" : "is-ok-t"}">${Math.max(0, Number((vdLimNum - vdCurNum).toFixed(1))).toFixed(1)}% 남음</span>`);
    const vdRightHtml = !vdKnownG
      ? `<span class="dg-rem-err">선정 불가</span>`
      : (vdErrG
          ? `<span class="dg-rem-err"><b>${vdCurStr}%</b> &gt; ${vdLimStr}%</span>`
          : (vdWarnG
              ? `<span class="dg-rem-warn"><b>${vdCurStr}%</b> ≤ ${vdLimStr}%</span>`
              : `<span class="dg-rem-ok"><b>${vdCurStr}%</b> ≤ ${vdLimStr}%</span>`));
    const lenLblG = lenG > 0 ? `배선 ${lenG}m` : "배선 —";

    const drawerHtml = `
      <div class="dg-row">
        <div class="dg-head">
          <span class="dg-title">전류</span>
          ${curPctHtml}
        </div>
        <div class="dg-track md">
          <span class="dg-brk-zone${izG <= 0 ? " is-hide" : ""}" style="width:${pinL.toFixed(1)}%"></span>
          <span class="dg-fill${curErrG ? " is-err" : ""}" style="width:${curW.toFixed(1)}%"></span>
          <span class="dg-pin${izG <= 0 ? " is-hide" : (curErrG ? " is-err" : "")}" style="left:${pinL.toFixed(1)}%"></span>
        </div>
        <div class="dg-foot single">${curFootHtml}</div>
      </div>
      <div class="dg-row">
        <div class="dg-head">
          <span class="dg-title">전압강하</span>
          ${vdPctHtml}
        </div>
        <div class="dg-track md">
          <span class="dg-fill ${vdCls}" style="width:${vdW.toFixed(1)}%"></span>
        </div>
        <div class="dg-foot"><span>${lenLblG}</span>${vdRightHtml}</div>
      </div>
    `;
    const curValTxt = izG <= 0 ? "불가"
      : (ibGtIz ? `${Math.max(1, ibIntG - izIntG)}A 초과`
      : (ibGtIn ? `${Math.max(1, ibIntG - inIntG)}A 초과`
      : (inGtIz ? `${Math.max(1, inIntG - izIntG)}A 부족`
      : `${Math.max(0, izIntG - ibIntG)}A 남음`)));
    const curValCls = curErrG ? " is-err-t" : (curPctRaw >= 85 ? " is-warn-t" : "");
    const vdValTxt = !vdKnownG ? "불가"
      : (vdErrG ? `${Math.max(0.1, Number((vdCurNum - vdLimNum).toFixed(1))).toFixed(1)}% 초과`
      : `${Math.max(0, Number((vdLimNum - vdCurNum).toFixed(1))).toFixed(1)}% 남음`);
    const vdValCls = (!vdKnownG || vdErrG) ? " is-err-t" : (vdWarnG ? " is-warn-t" : "");
    ["mobGCurVal", "deskGCurVal"].forEach(cid => {
      const ce = document.getElementById(cid);
      if (ce) { ce.textContent = curValTxt; ce.className = "cdo-g-val" + curValCls; }
    });
    ["mobGVdVal", "deskGVdVal"].forEach(vid => {
      const ve = document.getElementById(vid);
      if (ve) { ve.textContent = vdValTxt; ve.className = "cdo-g-val" + vdValCls; }
    });
    setH("mobGaugeDrawer", drawerHtml);
    setH("deskGaugeDrawer", drawerHtml);
  } catch (_) {}
  renderTopAlerts();
  const _clampToastKey = getEffectiveClampNotes().join(" / ");
  if (_clampToastKey && _clampToastKey !== _lastClampToastKey) {
    _lastClampToastKey = _clampToastKey;
    showToast(`입력 범위 보정 안내: ${_clampToastKey}`);
  } else if (!_clampToastKey) {
    if (_lastClampToastKey) {
      const _tEl = document.getElementById("toastEl");
      if (_tEl && _tEl.classList.contains("show") && /보정/.test(_tEl.textContent || "")) {
        _tEl.classList.remove("show");
        if (typeof toastTimer !== "undefined" && toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
      }
    }
    _lastClampToastKey = "";
  }
  if (typeof syncActionButtonsState === "function") syncActionButtonsState();
}

function bindSeg(id, cb) {
  const g = document.getElementById(id);
  g.querySelectorAll(".opt").forEach(b => {
    b.addEventListener("click", () => {
      g.querySelectorAll(".opt").forEach(x => x.classList.remove("on"));
      b.classList.add("on");
      cb(b.dataset.val);
      syncUI();
    });
  });
}

// Events
function getMobileHudTopY() {
  if (typeof window === "undefined" || (window.innerWidth || 999) >= 880) return null;
  const hud = document.querySelector(".top-glass.cdo-mob-hud-wrap") || document.getElementById("liveBar");
  if (!hud || !hud.getBoundingClientRect) return 0;
  const sy = window.scrollY || window.pageYOffset || 0;
  return Math.max(0, Math.round(hud.getBoundingClientRect().top + sy - 6));
}
function getRestTopY(mobileOnly = false) {
  if (typeof window === "undefined") return null;
  const isDesk = (window.innerWidth || 999) >= 880;
  if (mobileOnly && isDesk) return null;
  if (isDesk) return 0;
  if (!isDesk && typeof document !== "undefined" && document.querySelector(".top-glass.cdo-mob-hud-wrap")) return getMobileHudTopY();
  const target = document.getElementById("grpBldg") || document.querySelector(".steps-col");
  if (!target || !target.getBoundingClientRect) return null;
  let topOff = 12;
  let liveH = 0;
  if (!isDesk) {
    const live = document.querySelector(".top-glass") || document.getElementById("liveBar");
    liveH = live && live.getBoundingClientRect ? live.getBoundingClientRect().height : 96;
    topOff = liveH + 10;
  }
  const sy = window.scrollY || window.pageYOffset || 0;
  let y = Math.round(target.getBoundingClientRect().top + sy - topOff);
  if (!isDesk) {
    const hero = document.querySelector(".hero");
    if (hero && hero.getBoundingClientRect) {
      const heroHideY = Math.ceil(hero.getBoundingClientRect().bottom + sy - liveH + 2);
      if (heroHideY > y) y = heroHideY;
    }
  }
  return Math.max(0, y);
}
function snapToMobileRestTop() {
  if (typeof window === "undefined" || typeof window.scrollTo !== "function") return;
  if (typeof document !== "undefined" && document.querySelector(".top-glass.cdo-mob-hud-wrap")) return;
  const y = getRestTopY(true);
  if (typeof y === "number" && y > 0) window.scrollTo(0, y);
}
let _collapseSettleT1 = 0, _collapseSettleT2 = 0, _collapseCancelUser = null;
function clearCollapseSettle() {
  if (_collapseSettleT1) { clearTimeout(_collapseSettleT1); _collapseSettleT1 = 0; }
  if (_collapseSettleT2) { clearTimeout(_collapseSettleT2); _collapseSettleT2 = 0; }
  if (_collapseCancelUser && typeof window !== "undefined") {
    window.removeEventListener("wheel", _collapseCancelUser);
    window.removeEventListener("touchmove", _collapseCancelUser);
    _collapseCancelUser = null;
  }
}
function settleCollapsedTop() {
  if (typeof window === "undefined" || typeof window.scrollTo !== "function") return;
  if (document.querySelector(".card.open")) return;
  const y = getRestTopY(false);
  if (typeof y === "number") {
    const cur = window.scrollY || window.pageYOffset || 0;
    if (Math.abs(cur - y) > 1) window.scrollTo(0, y);
  }
}
function scrollToCollapsedTop() {
  if (typeof window === "undefined") return;
  clearCollapseSettle();
  smoothScrollFollow(() => {
    if (document.querySelector(".card.open")) return null;
    const restY = getRestTopY(false);
    if (typeof restY !== "number") return null;
    let closingH = 0;
    document.querySelectorAll(".card:not(.open) .card-body").forEach(b => {
      if (b && b.getBoundingClientRect) closingH += b.getBoundingClientRect().height || 0;
    });
    const docH = (document.documentElement && document.documentElement.scrollHeight) || 0;
    const vh = window.innerHeight || 0;
    let shrink = closingH;
    if ((window.innerWidth || 999) >= 880) {
      const leftCol = document.querySelector(".steps-col");
      const rightCol = leftCol ? leftCol.nextElementSibling : null;
      if (leftCol && rightCol && leftCol.getBoundingClientRect && rightCol.getBoundingClientRect) {
        const lh = leftCol.getBoundingClientRect().height || 0;
        const rh = rightCol.getBoundingClientRect().height || 0;
        shrink = Math.max(0, lh - Math.max(lh - closingH, rh));
      } else {
        shrink = 0;
      }
    }
    const collapsedMax = Math.max(0, Math.round(docH - shrink - vh));
    return Math.min(restY, collapsedMax);
  }, 420, 0);
  const onUserScroll = () => { clearCollapseSettle(); };
  _collapseCancelUser = onUserScroll;
  window.addEventListener("wheel", onUserScroll, { passive: true, once: true });
  window.addEventListener("touchmove", onUserScroll, { passive: true, once: true });
  _collapseSettleT1 = setTimeout(() => {
    _collapseSettleT1 = 0;
    settleCollapsedTop();
  }, 530);
  _collapseSettleT2 = setTimeout(() => {
    _collapseSettleT2 = 0;
    clearCollapseSettle();
    settleCollapsedTop();
  }, 650);
}
document.querySelectorAll(".card-head").forEach(h => h.addEventListener("click", () => {
  const card = h.closest(".card");
  if (card.classList.contains("open")) {
    card.classList.remove("open");
    if (!document.querySelector(".card.open")) {
      setGuide("guide1", GUIDE_OVERVIEW);
      scrollToCollapsedTop();
    }
  } else {
    goStep(Number(card.dataset.step));
  }
}));
document.querySelectorAll(".next-btn[data-close-card]").forEach(b => b.addEventListener("click", () => {
  const card = b.closest(".card");
  if (card) card.classList.remove("open");
  if (!document.querySelector(".card.open")) {
    setGuide("guide1", GUIDE_OVERVIEW);
    scrollToCollapsedTop();
  }
}));
document.getElementById("btnAlertPill").addEventListener("click", () => {
  if (document.getElementById("btnAlertPill").classList.contains("ok")) { toggleWhy(); return; }
  alertCollapsed = !alertCollapsed;
  if (!alertCollapsed && whyOpen) toggleWhy();
  if (!alertCollapsed && mobGuideOpen) hideMobFloatGuide();
  renderTopAlerts();
});
let _toastT = null;
let _toastTriggered = false;
function showToast(msg, skipWhenGuide, undoFn) {
  if(skipWhenGuide&&typeof mobGuideOpen!=="undefined"&&mobGuideOpen&&typeof undoFn!=="function")return;
  if(typeof undoFn==="function"&&typeof hideMobFloatGuide==="function")hideMobFloatGuide();
  _toastTriggered=true;
  const el=document.getElementById("toastEl");if(!el)return;
  el.textContent=msg;
  if(typeof undoFn==="function"){const b=document.createElement("button");b.type="button";b.className="toast-undo";b.textContent="되돌리기";b.onclick=e=>{e.stopPropagation();clearTimeout(_toastT);el.classList.remove("show");undoFn();};el.appendChild(b);}
  el.classList.add("show");
  const len=String(msg||"").length,dur=undoFn?5500:(len>35?8000:(len>20?6500:4500));
  clearTimeout(_toastT);_toastT=setTimeout(()=>el.classList.remove("show"),dur);
}
document.getElementById("toastEl")?.addEventListener("click", function() {
  clearTimeout(_toastT);
  this.classList.remove("show");
});
