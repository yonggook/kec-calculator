// ===== [09] KEC_REPORT: 문자·간편·정식 보고서 빌더 (향후 js/kec-report.js) =====
const KEC_SHARE_BASE_URL="https://yonggook.github.io/kec-calculator/";
function buildKecShareUrl(){
const p=[],add=(k,v,d)=>{const s=String(v==null?"":v);if(s!==String(d==null?"":d))p.push(k+"="+encodeURIComponent(s));};
const gv=(i,d)=>{const e=document.getElementById(i);return e?String(e.value):d;},gc=i=>Boolean(document.getElementById(i)?.checked);
const rO=(ROUTES[st.zone]||[]).find(x=>x.val===st.route)||{},nC=Number(st.circuits)||1,parOn=["metal_duct","ladder_tray","ground_direct","wall_conduit","ground_duct"].includes(st.route)&&gc("chkParallel");
const sCg=["wall_conduit","insulated_wall","ground_duct"].includes(st.route)&&(nC>=2||parOn);
const sLy=((nC-1)+(parOn?Number(st.parallel):1))>=2&&Boolean(LAYOUT_OPTS[st.route])&&!(st.route==="ground_duct"&&st.cg==="shared");
const mOn=st.load==="motor";
"su:supply,ph:phase,sy:sys,br:breaker,z:zone,rt:route,cb:cable,ck:circuits,t:temp,l:len,vm:vdMode,ld:load,cm:capMode,c:cap".split(",").forEach(x=>{const[k,f]=x.split(":");add(k,st[f],DEFAULT_ST[f]);});
if(st.bldg)add("bl",st.bldg,DEFAULT_ST.bldg);if(st.sys!=="IT")add("rc",st.rcd,DEFAULT_ST.rcd);
if(st.breaker==="mcb")add("cv",st.curve,DEFAULT_ST.curve);
if(rO.conduit)add("cd",st.conduit,DEFAULT_ST.conduit);
if(sCg)add("cg",st.cg,DEFAULT_ST.cg);
if(sLy){add("ly",st.layout,DEFAULT_ST.layout);if(st.route==="ladder_tray"&&st.layout!=="bundled")add("tr",st.tiers,DEFAULT_ST.tiers);}
if(st.zone==="ug")add("so",st.soil,DEFAULT_ST.soil);
if(mOn){add("mm",st.motorMode,DEFAULT_ST.motorMode);if(st.motorMode==="dol")add("dd",st.dolDuty,DEFAULT_ST.dolDuty);if(st.motorMode==="yd")add("ys",st.ydSec,DEFAULT_ST.ydSec);}
if(st.manualIn)add("mi",st.manualIn,"");if(st.manualSize)add("ms",st.manualSize,"");
add("pf",gv("selPf","0.90"),"0.90");add("ef",gv("selEff","1.00"),"1.00");add("hm",gv("selHarm","0"),"0");
add("uv",gv("inpUpVd","0"),"0");
if(parOn){p.push("pa=1");add("pn",st.parallel,DEFAULT_ST.parallel);}
if(rO.ceil&&gc("chkCeil"))p.push("cl=1");if(gc("chkPeUnprot"))p.push("pe=1");
if((st.route==="wall_conduit"||st.route==="insulated_wall")&&nC>=2&&st.cg==="shared"&&gc("chkMixed")){p.push("mx=1");add("mxs",gv("selMixedSize","4"),"4");add("mxc",gv("inpMixedCount","2"),"2");}
if(gc("chkSc")){
p.push("sc=1");add("sm",st.scMode,DEFAULT_ST.scMode);
if(st.scMode==="tr"){add("tk",gv("inpTrKva","500"),"500");add("tz",gv("inpTrZ","4.0"),"4.0");}else add("is",gv("inpIsc","10"),"10");
add("ic",gv("inpScIcu","25"),"25");add("st",gv("inpScTime","0.1"),"0.1");
if(st.scUpOpen&&Array.isArray(st.scUpFeeders)&&st.scUpFeeders.length){p.push("su2=1");p.push("sf="+encodeURIComponent(st.scUpFeeders.slice(0,3).map(f=>`${f.phase==="1p"?"1p":"3p"}-${Number(f.sq)||50}-${Number(f.runs)||1}-${Number(f.len)||30}`).join(",")));}
}
return p.length?`${KEC_SHARE_BASE_URL}?${p.join("&")}`:KEC_SHARE_BASE_URL;
}
function buildSmsReportText() {
  const res = LAST_RES;
  const valid = Boolean(res && res.valid);
  const sel = (valid && res.selected) ? res.selected : null;
  const rObj = (ROUTES[st.zone] || []).find(x => x.val === st.route) || { label: st.route };
  const cabInfo = ALL_CABLES.find(x => x[0] === st.cable) || [st.cable, st.cable, st.cable];
  const phShort = { single2w: "단상2선", single3w: "단상3선", three4w: "3상4선", three3w: "3상3선" };
  const unitMap = { kw: "kW", hp: "HP", kva: "kVA", amp: "A" };
  const smsElbOn = (st.sys === "TT" || (st.sys === "TN" && Number(st.rcd || 0) > 0));
  const smsBrkDisp = getBreakerDisplay(st.breaker, st.curve || "C", valid ? res.In : 0, smsElbOn, st.rcd || 30, false);
  const brkName = smsBrkDisp.name;
  const motorOn = st.load === "motor";
  const scOn = document.getElementById("chkSc").checked;
  const parOn = document.getElementById("chkParallel").checked;
  const ceilOn = document.getElementById("chkCeil").checked;
  const mixOn = Boolean(document.getElementById("chkMixed")?.checked);
  const peUnprotOn = document.getElementById("chkPeUnprot").checked;
  const ydBranchOn = Boolean(motorOn && st.motorMode === "yd" && st.ydSec === "branch");
  const ydScale = (valid && res.cfg && res.cfg.ydBranch) ? (1 / Math.sqrt(3)) : 1;

  const proj = (document.getElementById("inpProjName")?.value || "").trim();
  const panel = (document.getElementById("inpPanelCkt")?.value || "").trim();
  const loadN = (document.getElementById("inpLoadName")?.value || "").trim();
  const headTags = [proj, panel, loadN].filter(Boolean).join(" · ");
  const titleLine = headTags ? `[배선 검토 결과 · ${headTags}]` : "[배선 검토 결과]";

  const routeShort = rObj.label.replace(/\s+/g, "");
  const methodTag = (valid && res.method) ? `(${res.method})` : "";
  const circBase = Number(st.circuits) <= 1 ? "단독" : `${st.circuits}회로`;
  const deratePart = (valid && Math.abs((res.totalFactor || 1) - 1) >= 0.005) ? `(×${res.totalFactor.toFixed(2)})` : "";
  const condExtras = [];
  if (st.zone === "ug") {
    if (st.soil !== "normal") condExtras.push(st.soil === "wet" ? "습윤토양" : "건조토양");
    if ((Number(st.circuits) >= 2 || parOn) && !(st.route === "ground_duct" && st.cg === "shared") && LAYOUT_OPTS[st.route]) {
      const ugLaySms = (LAYOUT_OPTS[st.route].find(x => x[0] === st.layout) || ["", ""])[1];
      if (ugLaySms) condExtras.push(ugLaySms);
    }
  }
  if (ceilOn && st.zone === "air") condExtras.push("이중천장");
  if (mixOn) {
    const mixSz = (valid && res.cfg && res.cfg.mixedSize != null) ? res.cfg.mixedSize : (document.getElementById("selMixedSize")?.value || "4");
    const mixCn = (valid && res.cfg && res.cfg.mixedCount != null) ? res.cfg.mixedCount : (document.getElementById("inpMixedCount")?.value || "2");
    condExtras.push(`혼합입선(${mixSz}㎟×${mixCn})`);
  }
  const smsHarm = (valid && res.cfg && Number(res.cfg.harmonics)) || 0;
  if (smsHarm > 0 && st.phase === "three4w" && st.load !== "ctrl") {
    condExtras.push(smsHarm === 20 ? "고조파 15~33%(×0.86)" : (smsHarm === 40 ? "고조파 33~45%(중성선 지배)" : "고조파 45%↑(중성선 지배)"));
  }
  if (motorOn) condExtras.push(st.motorMode === "vfd" ? "인버터" : (st.motorMode === "yd" ? (ydBranchOn ? "Y-Δ분기" : "Y-Δ") : "직입"));
  const condExtraStr = condExtras.length ? ` · ${condExtras.join("·")}` : "";
  const ibTxt = valid ? `(${res.IB.toFixed(1)}A)` : "";
  const lineCond = `■ 조건: ${phShort[st.phase] || st.phase}(${st.sys}) ${st.cap}${unitMap[st.capMode] || "kW"}${ibTxt} · ${routeShort}${methodTag} · ${st.temp}℃ · ${circBase}${deratePart}${condExtraStr} · ${st.len}m`;

  const elTxt = smsElbOn ? ` (${st.rcd || 30}mA)` : "";
  const brkTxt = `${brkName} ${valid && res.In ? res.In + "A" : "-"}${st.manualIn ? "(수동)" : ""}${elTxt}`;
  const wireSpec = sel
    ? formatWireSpec(st.cable, cabInfo[2], sel.size, st.phase, parOn, st.parallel, ydBranchOn).replace(/\s+×/g, "×") + (st.manualSize ? "(수동)" : "")
    : "선정 불가";
  const izTxt = (sel && sel.IZ != null) ? `(허용 ${Number(sel.IZ).toFixed(1)}A)` : "";
  const peTxt = (valid && res.pe)
    ? `PE ${res.pe.over300 ? `300㎟초과(최소 ${Math.ceil(res.pe.calcMin)}㎟)` : `${res.pe.std}㎟`}${peUnprotOn ? "(단독노출)" : ""}`
    : "PE -";
  const _smsPipeCnt = (() => {
    if (st.cg !== "separate") return "";
    const nC = Number(st.circuits) || 1;
    if (parOn) {
      const pN = Number(st.parallel) || 2;
      const totP = Math.max(0, nC - 1) + pN;
      return totP > pN ? `×${pN}관(총 ${totP}관)` : `×${pN}관`;
    }
    return nC >= 2 ? `×${nC}관` : "";
  })();
  const pipeShort = !valid ? "-"
    : (st.route === "ladder_tray" ? getTraySpecLabel("sms")
      : (st.route === "surface_clip" ? "직접고정"
        : (st.route === "ground_direct" ? "지중직매"
          : (st.route === "metal_duct"
            ? (res.conduitRec && res.conduitRec.spec ? `${res.conduitRec.spec}${res.conduitRec.fillPct != null ? `(점유 ${res.conduitRec.fillPct}%)` : ""}` : "금속덕트 규격초과")
            : (res.conduitRec && res.conduitRec.spec
              ? `${String(res.conduitRec.spec).replace(/\s*\([^)]*\)/g, "").trim()}${_smsPipeCnt}${res.conduitRec.fillPct != null ? `(점유 ${res.conduitRec.fillPct}%)` : ""}`
              : "관경 규격초과")))));
  const lineSpec = `■ 규격: ${brkTxt} / ${wireSpec}${izTxt} + ${peTxt} / ${pipeShort}`;

  let lineJudge = "";
  if (valid && sel) {
    const brIB = Number((res.IB * ydScale).toFixed(1));
    const brIn = Number((res.In * ydScale).toFixed(1));
    const i2Eff = Number(((res.I2 || 0) * ydScale).toFixed(1));
    const izLim = sel.IZ != null ? Number((1.45 * sel.IZ).toFixed(1)) : null;
    const izNum = sel.IZ != null ? Number(sel.IZ).toFixed(1) : "-";
    const s1 = res.IB <= res.In + 1e-6 ? "≤" : ">";
    const s2 = (sel.IZ != null && brIn <= Number(sel.IZ) + 1e-6) ? "≤" : ">";
    const sCo2 = sel.condCo2 !== false ? "≤" : ">";
    const coOk = (res.IB <= res.In + 1e-6) && (sel.IZ != null && brIn <= Number(sel.IZ) + 1e-6) && (sel.condCo2 !== false);
    const vdStr = sel.totalVdPct != null ? Number(sel.totalVdPct).toFixed(2) + "%" : "-";
    const scPart = (scOn && res.sc)
      ? ` · 단락 ${(res.sc.icuPass && res.sc.thermalPass) ? "적합" : "부적합"}(${Number(res.sc.isc || 0).toFixed(1)}kA/${res.sc.icu}kA)`
      : "";
    const upVdVal = Number((valid && res.cfg && res.cfg.upVdrop) || 0);
    const vdMeta = [];
    if (upVdVal > 0) vdMeta.push(`전단 ${upVdVal}% 포함`);
    if (st.vdMode === "impedance") vdMeta.push("임피던스식");
    vdMeta.push(`허용 ${res.maxVdrop}%`);
    lineJudge = `■ 판정: 보호협조 ${coOk ? "적합" : "확인"}(${brIB}${s1}${brIn}${s2}${izNum}A, 과부하 ${i2Eff}${sCo2}${izLim != null ? izLim : "-"}A) · 전압강하 ${vdStr}(${vdMeta.join(" · ")})${scPart}`;
  } else {
    const scPart = (scOn && valid && res.sc) ? `단락 ${Number(res.sc.isc || 0).toFixed(1)}kA/${res.sc.icu}kA · ` : "";
    lineJudge = `■ 판정: ${scPart}표준 규격 내 산출 불가 (${getCalcFailHint(res)})`;
  }

  // ※ 규격 중복 고정 문구(트레이 난연·덕트 점유율·TT ELB) 제거 — 미검토/현장 미입력 조건 및 실제 활성 경고만 1줄씩 표기
  const notes = [];
  if (!scOn) notes.push("※ 단락 검토 미적용");
  if (st.route === "ground_direct" || st.route === "ground_duct") {
    notes.push("※ 지중 매설 깊이 확인 필요(차량 구역 1.0m, 기타 0.6m 이상)");
  }
  if (motorOn && st.motorMode === "vfd") {
    notes.push("※ 인버터(VFD) 구간: 차폐 케이블·인버터용 누전차단기 적용 확인");
  }
  const activeAl = getActiveAlerts().filter(a => a.type === "err" || a.type === "check").slice(0, 2);
  for (const al of activeAl) {
    const clean = String(al.msg || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (!clean) continue;
    if (notes.some(n => n.includes(clean.slice(0, 10)) || (clean.includes("인버터(VFD)") && n.includes("인버터(VFD)")))) continue;
    notes.push(`※ ${clean}`);
  }

  const isAllOk = Boolean(valid && sel && res.calcPass && !getActiveAlerts().some(a => a.type === "err"));
  const closing = isAllOk
    ? "참고 부탁드리며, 현장 여건과 다른 부분이 있으면 말씀해 주세요."
    : "현재 조건으로는 일부 기준 충족이 어려워, 규격 또는 조건 조정이 필요합니다.";

  const bodyLines = [lineCond, lineSpec, lineJudge, ...notes].join("\n");
  return [titleLine, bodyLines, `${closing}\n🔗 상세 확인 (KEC 계산기): ${buildKecShareUrl()}`].join("\n\n");
}
async function copyOrderMsg() {
  const txt = buildSmsReportText();
  let copied = false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(txt);
      copied = true;
    } catch (_) {}
  }
  if (!copied) {
    try {
      const ta = document.createElement("textarea");
      ta.value = txt;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      if (ta.setSelectionRange) ta.setSelectionRange(0, txt.length);
      copied = Boolean(document.execCommand && document.execCommand("copy"));
      ta.remove();
    } catch (_) {}
  }
  if (copied) {
    const _cb = document.getElementById("btnSideCopy");
    if (_cb) {
      const _sp = _cb.querySelector("span");
      if (_sp) {
        if (!_cb._origLbl) _cb._origLbl = _sp.textContent;
        _sp.textContent = "✓ 복사됨";
      }
      _cb.setAttribute("aria-label", "복사 완료");
      _cb.classList.add("is-copied");
      clearTimeout(_cb._copyT);
      _cb._copyT = setTimeout(() => {
        _cb.classList.remove("is-copied");
        _cb.setAttribute("aria-label", "문자 복사");
        if (_sp && _cb._origLbl) _sp.textContent = _cb._origLbl;
      }, 1200);
    }
    if (typeof Drop !== "undefined" && Drop.playDone) Drop.playDone();
    showToast("검토 요청 문자가 복사되었습니다");
  } else {
    showToast("미리보기 창에서는 복사가 제한됩니다 (브라우저에서 직접 열어 사용하세요)");
  }
}
const sheetBg = document.getElementById("reportSheetBg");
function isOutputBlocked() {
  if (!LAST_RES || !LAST_RES.valid || !LAST_RES.selected || !LAST_RES.calcPass) return true;
  if (LAST_RES.sc && LAST_RES.sc.enable && (!LAST_RES.sc.icuPass || !LAST_RES.sc.thermalPass)) return true;
  if (getActiveAlerts().some(a => a.type === "err")) return true;
  return false;
}
const ACTION_BTN_GUIDE = {
  btnSideCopy: "계산 핵심 결과를 짧은 문자로 복사합니다. 카톡·문자 공유나 현장 메모에 바로 붙여넣어 쓰세요.",
  btnSideSimpleReport: "현장 확인·협의용 요약 보고서입니다. 핵심 결과와 근거를 보기 쉽게 정리해 PDF로 저장·인쇄할 수 있습니다.",
  btnSideReport: "설계·감리·검사 제출용 정식 계산서입니다. KEC 조항·계산식·전 규격 비교표까지 담아 PDF로 출력합니다."
};
const ACTION_BTN_BLOCKED_GUIDE = "부적합 항목을 먼저 해결하면 출력할 수 있습니다.";
function syncActionButtonsState() {
  const blocked = isOutputBlocked();
  for (const id of Object.keys(ACTION_BTN_GUIDE)) {
    const btn = document.getElementById(id);
    if (!btn) continue;
    btn.classList.toggle("is-blocked", blocked);
    btn.setAttribute("aria-disabled", String(blocked));
    btn.removeAttribute("title");
    btn.dataset.guideMsg = blocked ? ACTION_BTN_BLOCKED_GUIDE : ACTION_BTN_GUIDE[id];
  }
}
const _btnPanelEl = document.getElementById("btnSidePanel");
if (_btnPanelEl) {
  _btnPanelEl.dataset.guideMsg = "다회로 분전반 추가와 일람표 출력 기능은 차후 업데이트 예정입니다.";
  _btnPanelEl.addEventListener("click", () => {
    showToast("⚡ 다회로 분전반 기능은 차후 업데이트 예정입니다", false);
  });
}
document.getElementById("btnSideCopy").addEventListener("click", () => {
  if (isOutputBlocked()) { showToast("부적합 항목을 먼저 해결해야 문자를 복사할 수 있습니다"); return; }
  copyOrderMsg();
});
document.getElementById("btnSideReport").addEventListener("click", () => {
  if (isOutputBlocked()) { showToast("부적합 항목을 먼저 해결해야 보고서를 출력할 수 있습니다"); return; }
  openReportPreview("pdf");
});
let _curReportMode = "simple";
function getRouteMaterialReason() {
  const ceilOn = document.getElementById("chkCeil").checked;
  const condName = (ALL_CONDUITS.find(x => x[0] === st.conduit) || ["", st.conduit])[1];
  if (st.route === "ground_duct") return "지중 구간이므로 외압·습기 방호용 지중전선관(ELP)을 적용하였습니다. (KEC 334.1)";
  if (st.route === "ground_direct") return "지중 직접 매설 구간이므로 매설 깊이 확보와 보호 트로프·덮개 방호를 적용하였습니다. (KEC 334.1)";
  if (st.route === "ladder_tray") return "다회로·대용량 옥내 간선이므로 방열과 추후 증설·점검에 유리한 케이블 트레이 포설을 적용하였습니다.";
  if (st.route === "metal_duct") return "다수 분기회로가 집중되는 구간이므로 기계적 보호가 가능한 금속덕트 공사를 적용하였습니다. (KEC 232.31)";
  if (st.route === "surface_clip") return "노출 벽면·천장 구간이므로 케이블 직접고정(새들·클립 지지) 방식을 적용하였습니다. (KEC 232.51.1)";
  const isResinCond = ["HI_VE", "CD", "PF"].includes(st.conduit);
  if (st.route === "insulated_wall") return `단열재 내부 매입 구간이므로 방열 저하를 반영하고, 비난연 CD관을 배제한 ${condName}${koJosa(condName, "을/를")} 적용하였습니다.`;
  const cObjR = KEC_DATA.conduits[st.conduit];
  const condKecRef = cObjR ? (cObjR.group === "steel" ? "KEC 232.12" : (cObjR.group === "flex" ? "KEC 232.13" : "KEC 232.11")) : "KEC 232.11";
  if (ceilOn) return `이중 천장 은폐 구간이므로 합성수지관을 배제하고 금속관(${condName})을 적용하였습니다. (${condKecRef})`;
  if (Number(st.temp) >= 60) {
    if (isResinCond) return `주위온도 ${st.temp}℃ 고온 구간입니다. 선택한 합성수지관(${condName})은 열변형 우려가 있으므로 금속관(G·C·E관) 전환을 권장합니다.`;
    return `주위온도 ${st.temp}℃ 고온 구간이므로 열변형을 방지하는 금속관(${condName})을 적용하였습니다. (${condKecRef})`;
  }
  return `일반 벽체·슬래브 매입 구간이며 이중 천장 은폐나 60℃ 이상 고온 조건이 없습니다. 외압 보호와 추후 교체 입선이 가능한 ${condName}${koJosa(condName, "을/를")} 적용하였습니다. (${condKecRef})`;
}
function getCableMaterialReason() {
  const cabInfo = ALL_CABLES.find(x => x[0] === st.cable) || [st.cable, st.cable, st.cable];
  const cabName = cabInfo[1];
  if (st.cable === "TFR8_MULTI" || st.cable === "NFR8_MULTI" || st.cable === "TFR3_MULTI") {
    return `소방·비상전원 내화 구간이므로 화재 시 전원 유지를 위해 내화 케이블(${cabName})을 적용하였습니다.`;
  }
  if (st.zone === "ug") {
    const cMeta = KEC_DATA.cables[st.cable] || {};
    const isXlpe = cMeta.insulation === "XLPE" || cMeta.insulation === "EPR";
    const isFr = Boolean(cabInfo[4]);
    const specTxt = isXlpe ? (isFr ? "지중용 난연 XLPE 90℃" : "XLPE 90℃ 전력") : (isFr ? "난연 PVC 70℃" : "PVC 70℃");
    const recTxt = isXlpe ? "" : " (직매·고부하 구간은 XLPE 90℃ 케이블 권장)";
    return `지중 습기·토압 환경이므로 절연전선(HFIX 등)을 배제하고 ${specTxt} 케이블(${cabName})을 적용하였습니다.${recTxt}`;
  }
  if (st.route === "ladder_tray") return `트레이 개방 포설이므로 연소 확산 방지를 위해 난연 케이블(${cabName})을 적용하였습니다.`;
  if (st.cable === "HFIX") return `배관 내 옥내 고정 배선이므로, 화재 시 연기·유독가스 저감과 열적 여유 확보를 위해 국내 표준 난연 절연전선(${cabName})을 적용하였습니다.`;
  if (st.cable === "VVF_MULTI") return `단상 220V 주택용 고정 배선 구간이므로 평형 케이블(${cabName})을 적용하였습니다.`;
  return `해당 포설 환경의 허용온도·절연·난연 요건을 충족하는 ${cabName}${koJosa(cabName, "을/를")} 적용하였습니다.`;
}

function buildCausalReportHtml(mode) {
  const _EQL = '<div class="rep-eq-line">';
  const _EQN = '<div class="rep-eq-next">';
  const _RC0 = '<div class="rep-ref-cap" style="margin-top:0;">';
  const _RC8 = '<div class="rep-ref-cap" style="margin-top:8px;">';
  const _SUMC = '<div class="rep-sum-cell">';
  const isPdf = mode === "pdf";
  const res = LAST_RES;
  const ctrlNoteHtml = (res && res.valid && res.cfg && res.cfg.load === "control")
    ? (res.selected && res.selected.size < 2.5
        ? `<div class="rep-ctrl-warn" style="margin-top:8px;padding:7px 10px;border-radius:8px;background:#fffbeb;border:1px solid #fcd34d;color:#92400e;font-size:.81rem;line-height:1.45;">※ <strong>제어회로 예외(KEC 231.3.1 · 400V 이하)</strong>로 1.5㎟가 적용되었습니다. 일반 동력·전열 부하라면 부하 종류를 ‘전동기’ 또는 ‘전력’으로 변경하세요(최소 2.5㎟ 이상).</div>`
        : (Number(res.IB || 0) > 20
            ? `<div class="rep-ctrl-warn" style="margin-top:8px;padding:7px 10px;border-radius:8px;background:#fffbeb;border:1px solid #fcd34d;color:#92400e;font-size:.81rem;line-height:1.45;">※ <strong>제어회로</strong>로 선택되어 있으나 부하전류가 ${res.IB}A로 동력·간선급 용량입니다. 일반 동력·전력 부하라면 부하 종류를 ‘전동기’ 또는 ‘전력’으로 변경하세요.</div>`
            : ""))
    : "";
  const alerts = getActiveAlerts();
  const hasErr = alerts.some(a => a.type === "err");
  const hasCheck = !hasErr && alerts.some(a => a.type === "check");
  const hasTip = !hasErr && !hasCheck && alerts.length > 0;
  const statusCls = hasErr ? "err" : (hasCheck ? "check" : (hasTip ? "tip" : "ok"));

  const escMeta = s => String(s || "").replace(/[&<>"]/g, ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[ch]));
  const isMetaOn = id => { const el = document.getElementById(id); return el ? Boolean(el.checked) : true; };
  const rawMetaVal = (id, fallback = "") => { const v = (document.getElementById(id)?.value || "").trim(); return v ? escMeta(v) : fallback; };
  const blankCell = `<span style="display:inline-block;min-height:1.1em;">&nbsp;</span>`;
  const metaDefs = [
    { chk: "chkMetaProj",   lbl: "공사명",        val: rawMetaVal("inpProjName") || blankCell },
    { chk: "chkMetaAuthor", lbl: "작성자",        val: rawMetaVal("inpAuthor") || blankCell },
    { chk: "chkMetaDate",   lbl: "작성일",        val: rawMetaVal("inpDate") || blankCell },
    { chk: "chkMetaPanel",  lbl: "분전반 / 회로", val: rawMetaVal("inpPanelCkt") || blankCell },
    { chk: "chkMetaLoad",   lbl: "부하명",        val: rawMetaVal("inpLoadName") || blankCell },
    { chk: "chkMetaSec",    lbl: "구간",          val: rawMetaVal("inpSection") || blankCell }
  ];
  const showMetaTbl = isMetaOn("chkShowMetaTbl");
  const activeMeta = showMetaTbl ? metaDefs.filter(m => isMetaOn(m.chk)) : [];
  let metaTblHtml = "";
  if (activeMeta.length) {
    const mRows = [];
    for (let mi = 0; mi < activeMeta.length; mi += 2) {
      const a = activeMeta[mi], b = activeMeta[mi + 1];
      if (b) mRows.push(`<tr><th>${a.lbl}</th><td>${a.val}</td><th>${b.lbl}</th><td>${b.val}</td></tr>`);
      else mRows.push(`<tr><th>${a.lbl}</th><td colspan="3">${a.val}</td></tr>`);
    }
    metaTblHtml = `<table class="rep-meta-tbl">${mRows.join("")}</table>`;
  }
  const showSign = showMetaTbl;

  const rObj = (ROUTES[st.zone] || []).find(x => x.val === st.route) || { label: st.route };
  const condName = rObj.conduit ? ((ALL_CONDUITS.find(x => x[0] === st.conduit) || ["", st.conduit])[1]) : rObj.label;
  const cabInfo = ALL_CABLES.find(x => x[0] === st.cable) || [st.cable, st.cable, st.cable];
  const phMap = { single2w: "단상 2선식 (220V)", single3w: "단상 3선식 (110/220V)", three4w: "3상 4선식 (380/220V)", three3w: "3상 3선식 (380V)" };
  const loadMap = { power: "일반 전력 부하", motor: "전동기 부하", light: "조명 부하", ctrl: "제어 부하" };
  const soilMap = { wet: "습윤 (1.5 K·m/W)", normal: "보통 (2.5 K·m/W)", dry: "건조 (3.0 K·m/W)" };
  const unitMap = { kw: "kW", hp: "HP", kva: "kVA", amp: "A" };
  const motorOn = st.load === "motor";
  const scOn = document.getElementById("chkSc").checked;
  const parOn = document.getElementById("chkParallel").checked;
  const ceilOn = document.getElementById("chkCeil").checked;
  const mixOn = Boolean(document.getElementById("chkMixed")?.checked);
  const ug20On = st.zone === "ug";
  const peUnprotOn = document.getElementById("chkPeUnprot").checked;
  const mixTag = mixOn ? ` · 혼합배선(${document.getElementById("selMixedSize")?.value || "4"}㎟×${document.getElementById("inpMixedCount")?.value || "2"}가닥 합산)` : "";
  const isSharedUgFallback = Boolean(res && !res.error && res.grpInfo && res.grpInfo.isSharedGroundDuctFallback);
  const _rawRepLay = isSharedUgFallback
    ? "1관 다회로 묶음"
    : (LAYOUT_OPTS[st.route] ? ((LAYOUT_OPTS[st.route].find(x => x[0] === st.layout) || ["", ""])[1]) : "");
  const repLayoutLbl = (st.route === "ladder_tray" && (st.layout === "bundled" || Number(st.tiers) > 1)) ? _rawRepLay.replace(/\s*단일층/g, "") : _rawRepLay;
  const josaRo = s => {
    const t = String(s || "").replace(/\s*\([^)]*\)\s*$/g, "").trim();
    if (!t) return "로";
    const ch = t[t.length - 1];
    const code = ch.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      const jong = (code - 0xAC00) % 28;
      return (jong === 0 || jong === 8) ? "로" : "으로";
    }
    return /[036]$/.test(t) ? "으로" : "로";
  };
  const _smsUp = getCurrentScUpstream();
  const trScTag = (scOn && _smsUp.active)
    ? ` (전단 간선 ${_smsUp.segs.length}단 감쇄 · 현재 차단기 설치 지점 최대 단락전류)`
    : ((scOn && st.scMode === "tr") ? ` (변압기 ${document.getElementById("inpTrKva")?.value || 500}kVA · %Z ${document.getElementById("inpTrZ")?.value || 4}% 기준)` : "");
  const ydBranchOn = Boolean(motorOn && st.motorMode === "yd" && st.ydSec === "branch");

  const valid = Boolean(res && res.valid);
  const repTnLoop = (valid && res.tnLoop) ? res.tnLoop : null;
  const repTnZsVal = (repTnLoop && repTnLoop.zsMax != null) ? repTnLoop.zsMax : null;
  const sel = (valid && res.selected) ? res.selected : null;
  const sum = window._LAST_SUMMARY || { brk: "-", wire: "-", cond: "-" };
  const wireSpecOnly = sel
    ? formatWireSpec(st.cable, cabInfo[2], sel.size, st.phase, parOn, st.parallel, ydBranchOn)
    : "선정 불가";
  const peSz = (valid && res.pe) ? (res.pe.over300 ? `PE 300㎟ 초과 (다조 병렬 검토)` : `PE ${res.pe.std}㎟`) : "-";
  const gndSummary = `${peSz} (${st.sys})`;

  const elbOnEarly = (st.sys === "TT") || (st.sys === "TN" && st.rcd !== "0");
  const brkDispRep = getBreakerDisplay(st.breaker, st.curve, valid ? res.In : 0, elbOnEarly, st.rcd, false);
  const brkName = brkDispRep.name;
  const isZctGfrRep = brkDispRep.isZctGfr;
  const brkMultTxt = st.breaker === "mcb" ? "1.45배" : "1.3배";
  const mcbCurveInfo = {
    B: { range: "3~5배 (3~5 I<sub>n</sub>)", usage: "난방·온수기 등 돌입전류가 적은 저항 부하용" },
    C: { range: "5~10배 (5~10 I<sub>n</sub>)", usage: "조명·콘센트·소형 모터 등 일반 주택·상가용" },
    D: { range: "10~20배 (10~20 I<sub>n</sub>)", usage: "돌입전류가 큰 모터·변압기용" }
  }[st.curve || "C"] || { range: "5~10배 (5~10 I<sub>n</sub>)", usage: "일반 주택·상가용" };
  const mcbSimpleNote = st.breaker === "mcb"
    ? ` 세대용(주택용) MCB는 125A 이하 주택·소형 분전반용 차단기이며, 선택한 <strong>${st.curve || "C"}형</strong>은 순간 돌입전류가 정격의 <strong>${mcbCurveInfo.range}</strong>를 넘을 때 즉시 차단되는 특성(${mcbCurveInfo.usage})입니다.`
    : "";
  const elbOn = (st.sys === "TT") || (st.sys === "TN" && st.rcd !== "0");
  const largeMotorYdTag = isLargeMotorYdFallback() ? " ※ 현재 Y-Δ 기준 산정 (리액터·기동보상기·소프트스타터 추후 지원 · 저압 380/440V 기준)" : "";
  const motorTxt = !motorOn ? "전동기 기동 미적용"
    : (st.motorMode === "vfd" ? "전동기 · 인버터(VFD) 기동"
      : (st.motorMode === "yd" ? `전동기 · Y-Δ 기동 (${ydBranchOn ? "6선 분기구간 58%" : "주회로 100%"})${largeMotorYdTag}`
        : `전동기 · 직입(DOL) 기동 (${st.dolDuty === "heavy" ? "중부하 10초" : "일반 3초"})`));
  const harmActive = Boolean(document.getElementById("harmWrap")?.classList.contains("show"));
  const harmVal = harmActive ? document.getElementById("selHarm").value : "0";
  const harmTxt = harmVal === "0" ? "15% 이하 (보정 없음)" : (harmVal === "20" ? "15~33% (0.86배)" : (harmVal === "50" ? "45% 초과 (THDi 75% · 중성선 2.25×IB)" : "33~45% (THDi 45% · 중성선÷0.86 = 1.57×IB)"));

  const derateParts = valid ? [
    `온도계수(${fmtFactor(res.tFactor)})`,
    ...(res.isUnderground ? [`토양계수(${fmtFactor(res.sFactor)})`] : []),
    `집합계수(${fmtFactor(res.gFactor)})`,
    ...(typeof res.hFactor === "number" && res.hFactor !== 1 ? [`고조파계수(${fmtFactor(res.hFactor)})`] : [])
  ].join(" × ") + ` = 총 ${fmtFactor(res.totalFactor)}배` : "-";

  const ydI2Scale = (valid && res.cfg && res.cfg.ydBranch) ? (1 / Math.sqrt(3)) : 1;
  const rawI2Val = valid ? Number((res.I2 || 0).toFixed(1)) : 0;
  const i2Val = valid ? Number(((res.I2 || 0) * ydI2Scale).toFixed(1)) : 0;
  const izLim = (sel && sel.IZ != null) ? Number((1.45 * sel.IZ).toFixed(1)) : null;

  const vdTxt = (valid && sel && sel.totalVdPct != null)
    ? `${Number(sel.totalVdPct).toFixed(2)}% (허용 ${res.maxVdrop}%${res.upVdrop > 0 ? `, 전단 ${res.upVdrop}% 포함` : ""}) → ${sel.condVd !== false ? "적합" : "초과"}`
    : (valid ? `산출 불가 (허용 ${res.maxVdrop}%)` : "-");

  const peDetailTxt = (valid && res.pe)
    ? `PE ${res.pe.over300 ? `300㎟ 초과 — PE 다조 병렬 등 별도 검토 (계산 최소 ${Math.ceil(res.pe.calcMin)}㎟)` : `${res.pe.std}㎟`}${peUnprotOn ? " (관 외 단독노출 최소 4㎟ 기준)" : ""} · ${st.sys === "TT" ? `TT 접지저항 Ra ≤ ${res.ttLimit}Ω (시공 권장 100Ω 이하 · 비규정)` : (st.sys === "IT" ? "IT 주접지 6㎟ 이상(KEC 142.3.1) · IMD 권장 · R_A×I_d ≤ 50V" : "TN 계통 보호도체 연동")}`
    : "-";
  const pipeDetailTxt = !valid ? "-"
    : (st.route === "ladder_tray" ? getTraySpecLabel("full")
      : (st.route === "surface_clip" ? "직접고정 포설 (별도 전선관 없음)"
        : (st.route === "ground_direct" ? "지중 직접 매설 (보호 트로프·덮개 병행)"
          : (res.conduitRec && res.conduitRec.spec
            ? `${res.conduitRec.spec}${res.conduitRec.usesConduit && parOn && st.cg === "separate" ? ` ×${st.parallel}관` : ""}${res.conduitRec.fillPct != null ? ` (점유율 ${res.conduitRec.fillPct}%)` : ""}`
            : "표준 규격 초과"))));

  const checks = [];
  if (st.route === "ground_duct" || st.route === "ground_direct") {
    checks.push({ t: "지중 매설 깊이", b: "차량 통행 구역 1.0m 이상, 기타 구역 0.6m 이상을 확보하여 시공합니다.", r: "KEC 334.1" });
    if (st.route === "ground_direct") checks.push({ t: "직접 매설 방호", b: "견고한 트로프·보호판 및 매설표지 테이프를 함께 설치합니다.", r: "KEC 334.1" });
  } else if (st.route === "ladder_tray") {
    checks.push({ t: "트레이 지지·자재", b: "케이블 트레이 수평·수직 고정 상태와 난연 케이블 반입 여부를 확인합니다.", r: "KEC 232.41" });
  } else if (st.route === "metal_duct") {
    checks.push({ t: "금속덕트 시공", b: "지지 간격 3m 이하, 전선 단면적 점유율 20% 이하(제어회로 금속덕트 전용 50% 이하 · 일반 전선관 점유율과 별개) 및 접지 연속성을 확인합니다.", r: "KEC 232.31" });
  } else if (st.route === "surface_clip") {
    checks.push({ t: "직접고정 지지 간격", b: "조영재를 따라 2m 이하, 수직 구간 6m 이하 간격으로 고정 시공합니다.", r: "KEC 232.51.1" });
  } else {
    const isPvcCond = ["HI_VE", "CD", "PF"].includes(st.conduit);
    checks.push(isPvcCond
      ? { t: "지지 간격", b: `합성수지관(${condName}) 처짐 방지를 위해 <strong>1.5m 이하</strong> 간격으로 고정 시공합니다.`, r: "KEC 232.11.3" }
      : { t: "지지 간격", b: `금속관(${condName}) 처짐 방지를 위해 <strong>2.0m 이하</strong> 간격으로 고정 시공합니다.`, r: "KEC 232.12.3" });
    if (valid && res.conduitRec && res.conduitRec.embedCheck && res.conduitRec.embedCheck.is36Plus) {
      checks.push({ t: "콘크리트 매입 두께", b: `${res.conduitRec.spec} 매입 시 슬래브·벽체 최소 ${res.conduitRec.embedCheck.minThick}mm 이상을 확보합니다.`, r: "" });
    }
  }
  if (ceilOn) checks.push({ t: "이중 천장 은폐 구간", b: "은폐 구간 내 합성수지관 미사용 및 금속관 시공 여부를 확인합니다.", r: "KEC 시공 가이드북 7.1(2)⑤(2022.01.01 시행)" });
  if (parOn) checks.push({ t: "병렬 포설 균형", b: `${st.parallel}병렬 포설 시 동일 규격·동일 길이·동일 경로 시공 및 상 배치 균형을 확인합니다.`, r: "" });
  if (st.sys === "TT") checks.push({ t: "TT 접지·누전 시험", b: `접지저항 실측(Ra ≤ ${valid ? res.ttLimit : 1666}Ω, 시공 권장 100Ω 이하·비규정) 및 누전차단기 동작 시험을 실시합니다.`, r: "KEC 211.2.6" });
  if (st.route === "ladder_tray") {
    checks.push({ t: "포설 전 트레이 점검", b: "피복 손상 방지를 위해 트레이 모서리·접합부를 정리하고 최소 굴곡반경을 준수합니다.", r: "" });
  } else if (st.route === "metal_duct") {
    checks.push({ t: "입선 전 덕트 내부 정리", b: "피복 손상 방지를 위해 덕트 절단면·모서리의 버(Burr)를 제거하고 최소 굴곡반경을 준수합니다.", r: "" });
  } else if (st.route === "surface_clip") {
    checks.push({ t: "포설 및 굴곡반경 준수", b: "피복 손상이 없도록 지지 금구 체결 상태를 확인하고 케이블 최소 굴곡반경을 준수합니다.", r: "" });
  } else if (st.route === "ground_direct") {
    checks.push({ t: "매설 전 바닥 정리", b: "피복 손상 방지를 위해 굴착 바닥의 돌·이물질을 제거하고 케이블 최소 굴곡반경을 준수합니다.", r: "" });
  } else {
    checks.push({ t: "입선 전 관 내 정리", b: "피복 손상 방지를 위해 관 끝단 버(Burr)를 제거하고 최소 굴곡반경을 준수합니다.", r: "" });
  }
  checks.push({ t: "결선 후 시험", b: "입선·결선 완료 후 절연저항 및 도통 시험을 실시합니다.", r: "" });

  // Simple Report (Causal List + Gate Table + 4-Tier Respectful Tone + Closing Summary)
  if (!isPdf) {
    const routeEnvDesc = {
      wall_conduit: "관 내부 포설 특성상 공기 중 노출 배선보다 방열이 불리한 조건으로 반영하였습니다.",
      insulated_wall: "단열재 내부 매입 특성상 열 방출이 크게 제한되는 조건으로 반영하였습니다.",
      surface_clip: "공기 중 노출 고정 방식이므로 관 내 포설 대비 방열 여건이 유리한 조건으로 반영하였습니다.",
      ladder_tray: "트레이 개방 포설이므로 방열과 추후 증설에 유리한 조건으로 반영하였습니다.",
      metal_duct: "다수 회로가 덕트 내부에 수용되므로 방열과 기계적 보호를 함께 고려하였습니다.",
      ground_duct: "지중 관로 포설이므로 토양 열저항과 외압·습기 영향을 반영하였습니다.",
      ground_direct: "지중 직접 매설 구간이므로 토양 열저항과 외압 방호 조건을 반영하였습니다."
    }[st.route] || "해당 포설 경로의 방열 및 보호 조건을 반영하였습니다.";

    const baseTemp = st.zone === "ug" ? (ug20On ? 20 : 30) : 40;
    const tempNoDrop = valid && Math.abs((res.tFactor || 1) - 1) < 0.001 && (!res.isUnderground || Math.abs((res.sFactor || 1) - 1) < 0.001);
    const tempRelTxt = Number(st.temp) === baseTemp ? `기준온도(${baseTemp}℃)와 동일하여` : `기준온도(${baseTemp}℃) 이하이므로`;
    const tempLine = tempNoDrop
      ? `주위온도는 <strong>${st.temp}℃</strong>로 ${st.zone === "ug" ? "지중" : "기중"} ${tempRelTxt}, 온도에 따른 허용전류 감소는 없습니다.`
      : `주위온도는 <strong>${st.temp}℃</strong>${st.zone === "ug" ? ` · 토양 열저항 <strong>${soilMap[st.soil]}</strong>` : ""} 조건이며, 기준온도(${baseTemp}℃) 대비 방열 여건을 반영해 온도계수 ${valid ? fmtFactor(res.tFactor) : "-"}${valid && res.isUnderground ? ` · 토양계수 ${fmtFactor(res.sFactor)}` : ""}을 적용하였습니다.`;

    const effCircS = (valid && res.cfg && res.cfg.circuits) ? Number(res.cfg.circuits) : Number(st.circuits);
    const tierTagS = (st.route === "ladder_tray" && st.layout !== "bundled" && Number(st.tiers) > 1) ? ` · ${Number(st.tiers) === 6 ? "4~6단" : `${st.tiers}단`}` : "";
    const cktLine = effCircS <= 1
      ? (valid && res.gFactor < 0.999
        ? `<strong>단독 1회로</strong> 포설이나 ${repLayoutLbl || rObj.label}${tierTagS} 배치 여건을 반영해 집합계수 ${fmtFactor(res.gFactor)}${koJosa(fmtFactor(res.gFactor), "을/를")} 적용하였습니다.`
        : "<strong>단독 1회로</strong> 포설이므로 인접 회로의 상호 발열에 따른 전류 감소는 없습니다.")
      : `동일 경로에 <strong>${effCircS}회로</strong>(${parOn && effCircS > Number(st.circuits) ? `${st.circuits}회로 · ${st.parallel}병렬 합산 · ` : ""}${(rObj.conduit && st.cg === "separate") ? "관 분리" : (rObj.conduit ? "동일 관·경로 합입" : "동일 경로 포설")}${repLayoutLbl ? ` · 배열 ${repLayoutLbl}` : ""}${tierTagS})가 지나가므로, 상호 발열을 고려해 집합계수 ${valid ? fmtFactor(res.gFactor) : "-"}${koJosa(valid ? fmtFactor(res.gFactor) : "-", "을/를")} 반영하였습니다.`;

    const sysDesc = st.sys === "TN"
      ? "지락 시 고장 전류가 전원 측 중성점으로 귀환하므로 과전류차단기의 신속한 차단이 가능합니다."
      : (st.sys === "TT"
        ? "대지를 통해 고장 전류가 흐르므로 감전 보호를 위해 누전차단기(ELB)와 접지저항 확보가 필요합니다."
        : "비접지 계통이므로 1차 지락 시 R<sub>A</sub>×I<sub>d</sub> ≤ 50V 확보 및 절연감시장치(IMD) 적용을 권장합니다.");

    const elbDevDesc = isZctGfrRep
      ? `지락보호 조합(<strong>${brkName}</strong>, 감도 <strong>${st.rcd}mA</strong>)`
      : `누전차단기(<strong>${brkName}</strong>, 정격감도전류 <strong>${st.rcd}mA</strong>)`;
    const elbSimpleRef = st.sys === "TT" ? "KEC 211.2.6" : "KEC 211.2.5 7 · 211.2.4";
    const elbSimpleLine = st.sys === "IT"
      ? `IT 계통이므로 1차 지락 전압(R<sub>A</sub>×I<sub>d</sub> ≤ 50V) 확인 및 절연감시장치(IMD) 상시 감시를 권장합니다. <span class="rk-ref">(KEC 211.2.7)</span>`
      : (elbOn
        ? `감전 보호를 위해 ${elbDevDesc}${koJosa(elbDevDesc, "을/를")} 적용하였습니다. <span class="rk-ref">(${elbSimpleRef})</span>`
        : `TN 계통이므로 별도 누전차단기(ELB) 없이 과전류차단기의 지락 차단 시간(32A 이하 분기 ${repTnLoop && repTnLoop.U0 <= 120 ? "0.8" : "0.4"}초, 간선 5.0초 이내)으로 보호하는 구성입니다.${repTnZsVal != null ? ` 이때 지락 전류가 빠르게 흐르려면 고장경로 저항(Z<sub>s</sub>)이 <strong>${repTnZsVal} Ω 이하</strong>(U<sub>0</sub> ÷ I<sub>a</sub>)여야 합니다.` : ""} <span class="rk-ref">(KEC 211.2.5)</span>`);

    const simpleBrkCapSym = st.breaker === "mcb" ? "I<sub>cn</sub>" : "I<sub>cu</sub>";
    const scProtSimpleLine = !scOn
      ? `현재 단락 검토는 <strong>미적용</strong> 상태입니다.<span class="rk-br">변압기 직근이나 대용량 간선에 해당할 경우, 예상 단락전류를 반영한 차단용량(${simpleBrkCapSym}) 추가 검토가 필요합니다. <span class="rk-ref">(KEC 212.5)</span></span>`
      : (valid && res.sc
        ? `예상 단락전류 <strong>${Number(res.sc.isc || 0).toFixed(1)}kA</strong>${trScTag} 대비 차단기가 안전하게 끊을 수 있는 차단용량(${simpleBrkCapSym})은 <strong>${res.sc.icu}kA</strong>로 ${res.sc.icuPass ? "기준을 충족합니다." : "부족하여 상향 조정이 필요합니다."} <span class="rk-ref">(KEC 212.5)</span>`
        : "단락 조건의 추가 확인이 필요합니다.");

    const co1Pass = Boolean(sel && sel.condCo1 !== false);
    const co2Pass = Boolean(sel && sel.condCo2 !== false);
    const vdPass = Boolean(sel && sel.condVd !== false);
    const scThermPass = Boolean(valid && res.sc && res.sc.thermalPass);

    const isYdBrS = Boolean(valid && res.cfg && res.cfg.ydBranch);
    const brIBS = valid ? Number((res.IB * ydI2Scale).toFixed(1)) : 0;
    const brInS = valid ? Number((res.In * ydI2Scale).toFixed(1)) : 0;
    const izStrS = (sel && sel.IZ != null) ? Number(sel.IZ).toFixed(1) + "A" : "-";
    const hasNeutralEff = Boolean(valid && res.effectiveIB > res.IB + 0.05);
    const gateRefIB = hasNeutralEff ? res.effectiveIB : res.IB;
    const s1S = (valid && gateRefIB <= res.In + 1e-6) ? "≤" : ">";
    const s2S = (valid && sel && sel.IZ != null && brInS <= Number(sel.IZ) + 1e-6) ? "≤" : ">";
    const co2SignS = co2Pass ? "≤" : ">";
    const vdSignS = vdPass ? "≤" : ">";
    const scSignS = scThermPass ? "≤" : ">";
    const gateIbLabel = (valid && res.IB != null)
      ? (isYdBrS
        ? `${brIBS}A`
        : (hasNeutralEff ? `${res.IB.toFixed(1)}A(중성선 ${res.effectiveIB.toFixed(1)}A)` : `${res.IB.toFixed(1)}A`))
      : "—";
    const gateRows = (valid && sel) ? `
      <tr>
        <td>상시 보호협조</td>
        <td>부하 ≤ 차단기 ≤ 전선 (I<sub>B</sub> ≤ I<sub>n</sub> ≤ I<sub>Z</sub>${isYdBrS ? ", Y-Δ 58%" : (hasNeutralEff ? ", 중성선 기준" : "")})</td>
        <td>${gateIbLabel} ${s1S} ${isYdBrS ? brInS : res.In}A ${s2S} ${izStrS}</td>
        <td class="${co1Pass ? "rep-pass-ok" : "rep-pass-no"}">${co1Pass ? "적합" : "부적합"}</td>
      </tr>
      <tr>
        <td>과부하 보호협조</td>
        <td>규약동작전류 ≤ 차단 전 피복 허용 한계 (I<sub>2</sub> ≤ 1.45 × I<sub>Z</sub>)</td>
        <td>${i2Val}A ${co2SignS} ${izLim != null ? izLim + "A" : "-"}</td>
        <td class="${co2Pass ? "rep-pass-ok" : "rep-pass-no"}">${co2Pass ? "적합" : "부적합"}</td>
      </tr>
      ${scOn && res.sc ? `
      <tr>
        <td>단락 열적내량</td>
        <td>단락 시 전선이 녹지 않는 최소 단면적 (A ≥ I√t/k)</td>
        <td>최소 ${res.sc.minSize || "-"}㎟ ${scSignS} 선정 ${sel.size}㎟${sel.parN > 1 ? ` ×${sel.parN} (합계 ${sel.size * sel.parN}㎟)` : ""}</td>
        <td class="${scThermPass ? "rep-pass-ok" : "rep-pass-no"}">${scThermPass ? "적합" : "미달"}</td>
      </tr>` : ""}
      <tr>
        <td>전압 강하</td>
        <td>편도 ${st.len}m 전압 강하 ≤ 허용 한도 (${res.maxVdrop}%${res.upVdrop > 0 ? `, 전단 ${res.upVdrop}% 포함` : ""}${st.vdMode === "impedance" ? ", 임피던스 일반식" : ""})</td>
        <td>${sel.totalVdPct != null ? Number(sel.totalVdPct).toFixed(2) + "%" : "-"} ${vdSignS} ${res.maxVdrop}%</td>
        <td class="${vdPass ? "rep-pass-ok" : "rep-pass-no"}">${vdPass ? "적합" : "초과"}</td>
      </tr>` : `<tr><td colspan="4" style="text-align:center;color:#991b1c;">현재 조건에서는 표준 규격 내 전선 판정이 어렵습니다. (${getCalcFailHint(res)})</td></tr>`;

    const simpleAlertLbl = t => t === "err" ? "조정 필요" : (t === "check" ? "사전 확인" : "참고 제안");
    const simpleAlertIntro = hasErr
      ? "현재 조건으로는 기준 충족이 어려워, 아래 항목의 규격 또는 조건 조정이 필요합니다."
      : (hasCheck
        ? "시공 전 현장 여건과 일치하는지 아래 항목의 확인을 요청드립니다."
        : "시공 품질과 여유 확보를 위해 아래 사항을 함께 참고해 주시기 바랍니다.");
    const simpleAlertsHtml = alerts.length
      ? `<div class="rep-al-intro is-${statusCls}">${simpleAlertIntro}</div>` +
        alerts.map(a => `<div class="rep-al-item ${alertMeta(a.type).cls}"><strong>[${simpleAlertLbl(a.type)}]</strong> ${a.msg || a.title || ""}</div>`).join("")
      : `<div class="rep-note" style="border-left-color:#0f766e;color:#0f766e;font-weight:700;">이외 추가적인 사항은 없습니다.</div>`;

    const finalCloseLine = hasErr
      ? "현재 조건으로는 일부 기준 충족이 어려우므로, 위의 조정 필요 사항을 반영해 규격을 재검토한 뒤 진행하고자 합니다."
      : (hasCheck
        ? "기본 규격 산출은 완료되었으며, 시공 전 위의 사전 확인 사항을 점검한 뒤 진행하고자 합니다."
        : (hasTip
          ? "위 규격과 함께 위의 참고 제안 사항을 검토해 주시기 바랍니다."
          : "위 규격과 시공 기준에 따라 진행하고자 검토를 요청드립니다."));

    const curMethodS = (valid && res.method) ? res.method : "B2";
    const methodBaseMapS = {
      A1: "단열벽 속 전선관·단심", A2: "단열벽 속 전선관·다심",
      B1: "전선관·덕트·단심", B2: "전선관·덕트·다심",
      C: "벽면·천장 직접고정", D1: "지중 관로(ELP관)",
      D2: "지중 직접 매설", E: "트레이·다심", F: "트레이·단심"
    };
    const methodLblS = `${methodBaseMapS[curMethodS] || curMethodS}(공사방법 ${curMethodS})`;
    const tempRefS = st.zone === "ug" ? (ug20On ? "KESC Ⅰ 표 240-3 (지중 20℃ 기준) · KESC Ⅰ 표 240-5" : "KEC핸드북 표 230-1-3-2 · KESC Ⅰ 표 240-5") : "KEC핸드북 표 230-1-3-1";
    const grpRefS = (() => {
      const gi = valid && res.grpInfo ? res.grpInfo : null;
      if (gi && gi.mode === "d2") return "KESC Ⅰ 표 240-7 (지중 직접매설)";
      if (gi && gi.mode === "d1_single") return "KESC Ⅰ 표 240-8 B (지중 관로·단심)";
      if (gi && gi.mode === "d1_multi") return "KESC Ⅰ 표 240-8 A (지중 관로·다심)";
      if (gi && gi.tableShort === "표 240-10") return "KESC Ⅰ 표 240-10 (단심 다단 트레이)";
      if (gi && gi.singleTrayOutOfRange) return gi.trayTiers > 1 ? "KESC Ⅰ 표 240-9 · 표 240-10 (단심 트레이 범위 초과 보수)" : "KEC핸드북 표 230-1-3-b · KESC Ⅰ 표 240-10 (보수)";
      if (gi && gi.tableShort === "표 240-9") return "KESC Ⅰ 표 240-9 (다심 다단 트레이)";
      if (st.layout === "solidTray" && (st.route === "ladder_tray" || st.route === "surface_clip")) return "KEC핸드북 표 230-1-3-b · KESC Ⅰ 표 240-9(비천공 1단)";
      return "KEC핸드북 표 230-1-3-b";
    })();
    const harmAppliedS = Boolean(harmActive && harmVal !== "0");
    const cObjS = KEC_DATA.conduits[st.conduit];
    const pipeRef = st.route === "ground_direct" ? "KEC 334.1"
      : (st.route === "ground_duct" ? (cObjS && cObjS.standard ? `${cObjS.standard} · KEC 334.1` : "KEC 334.1")
        : (st.route === "metal_duct" ? "KEC 232.31"
          : (st.route === "ladder_tray" ? "KEC 232.41"
            : (st.route === "surface_clip" ? "KEC 232.51.1"
              : (cObjS ? `${cObjS.standard} · ${cObjS.group === "steel" ? "KEC 232.12" : (cObjS.group === "flex" ? "KEC 232.13" : "KEC 232.11")}` : "KEC 232.11")))));

    const capNumRepS = Number(st.cap || (valid ? res.kwInput : 0) || 0);
    const capValRepS = Number.isInteger(capNumRepS) ? String(capNumRepS) : capNumRepS.toFixed(1).replace(/\.0$/, "");
    const capUnitRepS = st.capMode === "amp" ? "A" : (st.capMode === "hp" ? "HP" : (st.capMode === "kva" ? "kVA" : "kW"));
    const capSummaryDispS = `${capValRepS} ${capUnitRepS}`;
    const brkSummaryDispS = (scOn && valid && res.sc)
      ? `${sum.brk} · ${res.sc.icu}kA${res.sc.icuPass ? "" : " (초과)"}`
      : sum.brk;
    const scTopBarHtmlS = (scOn && valid && res.sc) ? (() => {
      const sc = res.sc;
      const scOkAll = sc.icuPass && (sel ? scThermPass : true);
      const trInfo = sc.tr ? ` (변압기 ${sc.tr.kva.toLocaleString()}kVA · %Z ${sc.tr.zPct}%)` : "";
      const wirePart = sel ? ` · 전선 단락 내량 최소 <strong>${sc.minSize}㎟</strong> ${scThermPass ? "≤" : "&gt;"} 선정 <strong>${sel.size}㎟${sel.parN > 1 ? ` ×${sel.parN} (합계 ${sel.size * sel.parN}㎟)` : ""}</strong>` : "";
      return `<div class="rep-sum-sc${scOkAll ? "" : " is-fail"}"><strong>단락 보호 (KEC 212.5)</strong> &nbsp;|&nbsp; 예상 단락전류 <strong>${sc.isc}kA</strong>${trInfo} ${sc.icuPass ? "≤" : "&gt;"} 차단용량 <strong>${sc.icu}kA</strong>${wirePart} → <strong>${scOkAll ? "적합" : "조정 필요"}</strong></div>`;
    })() : "";

    return `
      <div class="rep-official rep-simple">
      <div class="rep-doc-head">
        <h1 class="rep-doc-h1">배선 간단 보고서</h1>
      </div>
      <div class="rep-doc-line2"></div>

      <div class="rep-sum-card is-${statusCls}">
        <div class="rep-sum-top"><span>최종 선정 결과</span></div>
        <div style="padding:0 0 6px;font-size:.83rem;color:#475569;">현장 환경부터 전류·보호장치${scOn && valid && res.sc ? "(정격·차단용량)" : ""}·전선·배관까지 순서대로 검토한 최종 결과입니다.</div>
        <div class="rep-sum-grid">
          ${_SUMC}<div class="rk">부하 용량</div><div class="rv">${capSummaryDispS}</div></div>
          ${_SUMC}<div class="rk">전선 길이</div><div class="rv">${st.len} m</div></div>
          ${_SUMC}<div class="rk">차단기${scOn && valid && res.sc ? " (정격·차단용량)" : ""}</div><div class="rv">${brkSummaryDispS}</div></div>
          ${_SUMC}<div class="rk">전선 (심수·가닥수)</div><div class="rv">${wireSpecOnly}</div></div>
          ${_SUMC}<div class="rk">접지선 (PE)</div><div class="rv">${gndSummary}</div></div>
          ${_SUMC}<div class="rk">배관 · 포설</div><div class="rv">${sum.cond}</div></div>
        </div>
        ${scTopBarHtmlS}${ctrlNoteHtml}
      </div>

      <div class="rep-sec">
        <div class="rep-sec-h">1. 현장 환경 <span class="rsub">(배선이 지나갈 자리)</span></div>
        <p class="rep-lead">전선의 발열·방열 여건과 외부 충격·습기 조건에 따라 적용 자재와 굵기가 달라지므로, 배선 경로의 환경부터 먼저 확인하였습니다.</p>
        <ul class="rep-list">
          <li><span class="rep-item-t">설치 공간과 경로</span><span class="rep-item-b">${st.zone === "ug" ? (rObj.label.startsWith("지중") ? `<strong>${rObj.label}</strong>` : `지중 <strong>${rObj.label}</strong>`) : `기중(옥내) <strong>${rObj.label}</strong>`}${ceilOn ? " · 이중 천장 은폐" : ""} 구간입니다. ${routeEnvDesc}</span></li>
          <li><span class="rep-item-t">주위온도와 발열 여건</span><span class="rep-item-b">${tempLine}${st.zone === "ug" ? " (지중 20℃ 원표 기준)" : ""} <span class="rk-ref">(KEC 232.5.2 · ${tempRefS})</span></span></li>
          <li><span class="rep-item-t">동일 경로 회로 수</span><span class="rep-item-b">${cktLine} <span class="rk-ref">(KEC 232.5.3 · ${grpRefS})</span></span></li>
          <li><span class="rep-item-t">전선 길이(편도)</span><span class="rep-item-b">분전반에서 부하까지 <strong>${st.len}m</strong>이며, 전선 저항에 따른 끝단 전압 강하 검토 기준으로 적용하였습니다.${Number(st.len) > 100 ? " (100m 초과분 +0.005%/m, 최대 +0.5% 가산 적용)" : ""}</span></li>
        </ul>
      </div>

      <div class="rep-sec">
        <div class="rep-sec-h">2. 환경에 맞는 배관 · 전선 종류 <span class="rsub">(시공 적합성)</span></div>
        <p class="rep-lead">치수 산출에 앞서, 확인된 환경의 기준과 물리적 조건에 적합한 자재 종류부터 선정하였습니다. <span class="rk-br">관의 호칭경과 전선 굵기는 전류 산출 이후 단계에서 확정합니다.</span></p>
        <ul class="rep-list">
          <li><span class="rep-item-t">배관 · 포설 방식 — ${condName}</span><span class="rep-item-b">${getRouteMaterialReason()}</span></li>
          <li><span class="rep-item-t">전선 · 케이블 종류 — ${cabInfo[1]}</span><span class="rep-item-b">${getCableMaterialReason()}</span></li>
          <li><span class="rep-item-t">적용 공사방법</span><span class="rep-item-b">위 포설 방식과 전선 구조에 따라 <strong>${methodLblS}</strong>${koJosa(methodLblS, "을/를")} 적용하였습니다. <span class="rk-ref">(KEC 232.2 표 232.2-3 · KEC핸드북 표 230-1-1)</span></span></li>
        </ul>
      </div>

      <div class="rep-sec">
        <div class="rep-sec-h">3. 전원 및 부하 조건 <span class="rsub">(흐르게 될 전류)</span></div>
        <p class="rep-lead">자재 종류가 정해졌으므로, 전원에서 부하로 실제 흐르게 될 전류를 전원 → 부하 → 전류 순으로 산출하였습니다.</p>
        <ul class="rep-list">
          <li><span class="rep-item-t">공급 전원</span><span class="rep-item-b">${st.supply === "HV" ? "고압수전 건물" : "저압수전 건물"}의 <strong>${phMap[st.phase]}</strong>, <strong>${st.sys} 계통</strong>입니다. ${sysDesc}</span></li>
          <li><span class="rep-item-t">접속 부하</span><span class="rep-item-b">${loadMap[st.load]} <strong>${st.cap}${unitMap[st.capMode] || "kW"}</strong>${(() => { const _pfV = document.getElementById("selPf").value, _efV = document.getElementById("selEff").value; if (st.capMode === "kw" || st.capMode === "hp") return (st.load === "light" || st.load === "ctrl") ? ` (역률 ${_pfV})` : ` (역률 ${_pfV}, 효율 ${_efV})`; return st.vdMode === "impedance" ? ` (전압강하용 역률 ${_pfV})` : ""; })()}이며, ${motorTxt}${harmAppliedS ? ` · 고조파 ${harmTxt}` : ""} 조건으로 반영하였습니다.${harmAppliedS ? ` <span class="rk-ref">(KEC 231.3.2 · KEC핸드북 표 H232.5-1)</span>` : ""}</span></li>
          <li><span class="rep-item-t">설계전류 산출</span><span class="rep-item-b">위 전원·부하 조건에서 정상 통전되는 전류는 <strong>${valid ? res.IB.toFixed(1) + "A" : "-"} (설계전류 I<sub>B</sub>)</strong>${hasNeutralEff ? `이며, 제3고조파 33% 초과에 따른 중성선 등가전류 <strong>${res.effectiveIB.toFixed(1)}A</strong>(KEC 231.3.2 2.가의 1.45×I<sub>B</sub>보다 보수적인 표 H232.5-1 적용)를` : "로 산출되었으며, 이를"} 차단기 선정의 기준으로 삼았습니다.</span></li>
        </ul>
      </div>

      <div class="rep-sec">
        <div class="rep-sec-h">4. 보호장치 선정 <span class="rsub">(전류를 제어하고 끊는 장치)</span></div>
        <p class="rep-lead">과부하 시 차단기가 동작하기 전까지 흐르는 전류를 전선이 견뎌야 하므로, 전선 굵기보다 차단기를 먼저 선정하였습니다.</p>
        <ul class="rep-list">
          <li><span class="rep-item-t">과부하 보호 (차단기 정격)</span><span class="rep-item-b">${st.manualIn ? `사용자 수동 지정에 따라 설계전류 ${valid ? res.IB.toFixed(1) + "A" : "-"} 회로의 차단기 정격을 <strong>${brkName} ${valid && res.In ? res.In + "A" : "-"} (정격전류 I<sub>n</sub>)</strong>으로 적용하였습니다.` : ((valid && res.startInMin && res.startInMin > res.IB + 0.5) ? `설계전류(${res.IB.toFixed(1)}A)뿐 아니라 전동기 처음 기동 시 큰 전류로 차단기가 떨어지지 않도록 기동시간(t=${res.cfg.startSec}초 · 정상 회전까지 걸리는 시간), 기동배율(β=${res.cfg.beta}배 · 평소 전류 대비 기동전류 배수), 동작배율(δ=${res.cfg.delta}배 · 기동시간 동안 차단기가 버티는 정격 대비 배수)을 반영한 최소 기준(I<sub>B</sub>×β÷δ = <strong>${res.startInMin.toFixed(1)}A</strong>) 이상인 <strong>${brkName} ${res.In}A (정격전류 I<sub>n</sub>)</strong>를 선정하였습니다.` : (motorOn && st.motorMode === "yd" ? `Y-Δ 기동은 처음 돌 때 Y결선으로 전압을 낮춰 기동전류를 직입기동의 1/3 수준(약 2.5배)으로 줄여 주므로, 차단기를 억지로 키우지 않고 설계전류 ${valid ? res.IB.toFixed(1) + "A" : "-"} 기준의 <strong>${brkName} ${valid && res.In ? res.In + "A" : "-"} (정격전류 I<sub>n</sub>)</strong>를 선정하였습니다.${isYdBrS ? " (6선 분기 구간은 상전류의 58%만 흐르므로 아래 규약동작전류·전선 선정 시 58%를 반영합니다.)" : ""}` : (motorOn && st.motorMode === "vfd" ? `인버터(VFD)는 주파수와 전압을 서서히 올려 부드럽게 기동(소프트 스타트)하므로 직입기동 같은 6~7배 돌입전류가 생기지 않습니다. 따라서 기동 상향 보정 없이 설계전류 ${valid ? res.IB.toFixed(1) + "A" : "-"} 기준의 <strong>${brkName} ${valid && res.In ? res.In + "A" : "-"} (정격전류 I<sub>n</sub>)</strong>를 선정하였습니다. (내부 스위칭 고주파 누설전류로 일반 누전차단기가 오동작할 수 있으므로 인버터 대응형 ELB 및 출력측 차폐·리액터 확인)` : `설계전류 ${valid ? res.IB.toFixed(1) + "A" : "-"} 이상을 상시 통전할 수 있는 표준 정격으로 <strong>${brkName} ${valid && res.In ? res.In + "A" : "-"} (정격전류 I<sub>n</sub>)</strong>를 선정하였습니다.`)))}${mcbSimpleNote} <span class="rk-ref">(KEC 212.4.1)</span></span></li>
          <li><span class="rep-item-t">규약동작전류</span><span class="rep-item-b">${brkName}${koJosa(brkName, "은/는")} 정격의 ${brkMultTxt}에서 확실히 동작하므로 규약동작전류는 <strong>${valid ? rawI2Val + "A" : "-"} (I<sub>2</sub>)</strong>입니다.${isYdBrS ? ` (Y-Δ 6선 분기 58% 구간이므로 분기 전선은 상시 ${brInS}A와 차단 시점의 ${i2Val}A 열량을 견디도록 선정합니다.)` : ` 따라서 전선은 상시 ${valid && res.In ? res.In + "A" : "-"}와 차단 시점의 ${valid ? rawI2Val + "A" : "-"} 열량을 견디도록 선정합니다.`} <span class="rk-ref">(KEC 212.4.1)</span></span></li>
          ${motorOn ? `<li><span class="rep-item-t">전동기 과부하 보호 (EOCR)</span><span class="rep-item-b">차단기는 기동·단락 보호 역할이므로, 모터 소손 방지를 위해 정격전류(FLA <strong>${valid ? res.IB.toFixed(1) + "A" : "-"}</strong>) 기준의 별도 과부하계전기(<strong>EOCR</strong> · 열동계전기)를 조합 적용합니다. <span class="rk-ref">(KEC 212.6.3)</span></span></li>` : ""}
          <li><span class="rep-item-t">감전 보호 (누전·지락)</span><span class="rep-item-b">${elbSimpleLine}</span></li>
          <li><span class="rep-item-t">단락 보호 (차단용량)</span><span class="rep-item-b">${scProtSimpleLine}</span></li>
        </ul>
      </div>

      <div class="rep-sec">
        <div class="rep-sec-h">5. 전선 굵기 및 가닥수 결정 <span class="rsub">(환경 · 차단기 · 전선 길이 검증)</span></div>
        <p class="rep-lead">앞서 선정한 차단기(${valid && res.In ? res.In + "A" : "-"} / ${valid ? i2Val + "A" : "-"}), 환경에 따른 총 감소계수, 전선 길이(${st.len}m)의 ${scOn ? "네 가지" : "세 가지"} 기준을 모두 충족하는 최소 합리 규격으로 검토하였습니다.</p>
        <ul class="rep-list">
          <li><span class="rep-item-t">총 감소계수 적용</span><span class="rep-item-b">${derateParts}입니다. ${valid && Math.abs((res.totalFactor || 1) - 1) < 0.001 ? "환경으로 인한 허용전류 감소는 없습니다." : "환경 여건을 반영하여 전선의 허용전류를 보정하였습니다."} <span class="rk-ref">(KEC 232.5.2 · 232.5.3)</span></span></li>
        </ul>
        <table class="rep-tbl gate">
          <thead><tr><th>검증 항목</th><th>판단 기준 (충족 요건)</th><th>계산 결과</th><th>판정</th></tr></thead>
          <tbody>${gateRows}</tbody>
        </table>
        <ul class="rep-list">
          <li><span class="rep-item-t">최종 전선 규격 확정</span><span class="rep-item-b">${sel ? (res.calcPass ? `위 기준을 검토하여 <strong>${wireSpecOnly}</strong>${parOn ? ` (${st.parallel}병렬 포설)` : ""}${st.manualSize ? " (수동 지정)" : ""}${koJosa(wireSpecOnly, "으로/로")} 확정하였습니다. <span class="rk-ref">(KEC 212.4.1 · KEC 232.3.9 표 232.3-1)</span>${res.floorRaised && !st.manualSize ? (() => { const _cl = Array.isArray(res.candidates) ? res.candidates.find(c => c.size < res.minFloor && c.baseA !== null) : null; return `<span class="rk-br">허용전류상 ${_cl ? `${_cl.size}㎟(${Number(_cl.IZ).toFixed(1)}A)` : "하위 규격"}도 가능하나 저압 옥내배선 최소 ${res.minFloor}㎟ 원칙(제어회로 등 1.5㎟ 예외 · ${KEC_DATA.citations.minSize})에 따라 ${res.minFloor}㎟로 상향 선정하였습니다.</span>`; })() : ""}` : `현재 적용 규격은 <strong>${wireSpecOnly}</strong>${parOn ? ` (${st.parallel}병렬 포설)` : ""}${st.manualSize ? " (수동 지정)" : ""}이나, 일부 검증 기준에 미달하여 규격 또는 조건 조정이 필요합니다. <span class="rk-ref">(KEC 212.4.1 · KEC 232.3.9 표 232.3-1)</span>`) : "현재 조건에서는 표준 규격 내 전선 선정이 어려워 조건 조정이 필요합니다. <span class=\"rk-ref\">(KEC 212.4.1 · KEC 232.3.9 표 232.3-1)</span>"}</span></li>
          ${!scOn ? `<li><span class="rep-item-t">단락 열적내량 검토</span><span class="rep-item-b">현재 조건에서는 <strong>미적용</strong> 상태입니다.<span class="rk-br">단락 검토를 적용할 경우, 단락 시 전선이 녹지 않는 최소 단면적(A ≥ I√t/k) 항목을 위 표에 포함하여 검토합니다. <span class="rk-ref">(KEC 212.5)</span></span></span></li>` : ""}
        </ul>
      </div>

      <div class="rep-sec">
        <div class="rep-sec-h">6. 접지선(PE) 및 배관 규격 확정 <span class="rsub">(전선 확정 뒤 정해지는 치수)</span></div>
        <p class="rep-lead">접지선은 상도체 굵기에 따르고, 배관 호칭경은 상도체와 접지선의 총 단면적으로 결정되므로 전선 확정 후 산출하였습니다.</p>
        <ul class="rep-list">
          <li><span class="rep-item-t">보호도체(PE) 굵기</span><span class="rep-item-b">확정된 상도체(${sel ? (parOn ? `${sel.size}㎟ · ${st.parallel}병렬 합산 ${sel.size * Number(st.parallel || 1)}㎟ → 표준 규격 ${res.pe && res.pe.std ? res.pe.std + "㎟" : "-"}` : `${sel.size}㎟`) : "-"})와 ${st.sys} 계통 기준에 따라 <strong>${peDetailTxt}</strong>${koJosa(peDetailTxt, "으로/로")} 적용하였습니다. <span class="rk-ref">(${st.sys === "TT" ? "KEC 142.3.2 표 142.3-1 · KEC 211.2.6 3.나" : (st.sys === "IT" ? "KEC 142.3.2 표 142.3-1 · KEC 142.3.1 · 211.2.7" : "KEC 142.3.2 표 142.3-1")})</span></span></li>
          <li><span class="rep-item-t">배관 규격 및 점유율</span><span class="rep-item-b">상도체와 접지선을 함께 수용할 수 있도록 <strong>${pipeDetailTxt}</strong>${mixTag}${koJosa(pipeDetailTxt + mixTag, "으로/로")} 선정하였습니다.${valid && res.conduitRec && res.conduitRec.usesConduit ? ` (${st.cg === "separate" && (Number(st.circuits) >= 2 || parOn) ? `관 분리 적용 — 관 1본당 ${parOn ? "1병렬 세트" : "1회로"} 기준 · 총 ${parOn ? (Math.max(0, Number(st.circuits) - 1) + Number(st.parallel || 1)) : Number(st.circuits)}관` : (Number(st.circuits) >= 2 ? `1관 ${st.circuits}회로 합입 기준` : "단독 1관 기준")} · 점유율 33.3% 이하 안전 기준)` : (st.route === "metal_duct" ? ` (금속덕트 점유율 ${st.load === "ctrl" ? "제어회로 50%" : "일반 20%"} 이하 기준)` : "")} <span class="rk-ref">(${pipeRef})</span></span></li>
        </ul>
      </div>

      <div class="rep-sec">
        <div class="rep-sec-h">7. 현장 시공 기준 및 확인사항</div>
        <p class="rep-lead">시공 및 준공 검사 시 현장에서 준수·확인할 물리적 기준을 정리하였습니다.</p>
        <ul class="rep-chk-list">${checks.map(c => `<li><span class="rep-chk-box">□</span><span><span class="rep-item-t">${c.t}</span><span class="rep-item-b">${c.b}${c.r ? ` <span style="color:#475569;font-size:.78rem;font-weight:600;">(${c.r})</span>` : ""}</span></span></li>`).join("")}</ul>
        <div style="margin-top:8px;">${simpleAlertsHtml}</div>
      </div>

      <div class="rep-final-box is-${statusCls}">
        <div class="rep-final-h">종합 요약</div>
        <p>본 건은 <strong>${st.zone === "ug" ? (rObj.label.startsWith("지중") ? rObj.label : `지중 ${rObj.label}`) : `기중 ${rObj.label}`}(${st.temp}℃ · ${effCircS <= 1 ? "단독 1회로" : `${effCircS}회로${parOn && effCircS > Number(st.circuits) ? ` (${st.parallel}병렬 합산)` : ""}`} · ${st.len}m)</strong> 환경에서 <strong>${phMap[st.phase]} · ${st.cap}${unitMap[st.capMode] || "kW"}(설계전류 ${valid ? res.IB.toFixed(1) + "A" : "-"})</strong> 부하를 공급하기 위한 배선 검토입니다.</p>
        <p>${scOn && valid && res.sc ? "과부하·단락 보호" : "과부하 보호"} 기준에 따라 <strong>${brkSummaryDispS}</strong>${koJosa(brkSummaryDispS, "을/를")} 먼저 선정하고, 허용전류·보호협조${scOn && valid && res.sc ? "·단락 열적내량" : ""}·전압 강하(${valid && sel && sel.totalVdPct != null ? Number(sel.totalVdPct).toFixed(2) + "%" : "-"})를 검토하여 <strong>${wireSpecOnly}</strong>, 접지선 <strong>${peSz}</strong>, 배관 <strong>${sum.cond}</strong>${valid && res.calcPass ? `${josaRo(sum.cond)} 규격을 확정하였습니다.` : " 기준으로 검토하였으나 일부 기준 조정이 필요합니다."}</p>
        <p>${finalCloseLine}</p>
      </div>

      <div class="rep-foot">
        <div>본 계산서는 KEC 실무 참고용 약식 산출서이며, 최종 설계·시공 및 검사는 KEC 원문·설계도서·제조사 특성곡선을 우선합니다.</div>
        <div class="rcopy">© 2026 Spring 블로그 (unicyberdog.blogspot.com) · 현장 실무·개인 학습용 무료 참고용</div>
      </div>
      </div>
    `;
  }

  // Formal PDF Report (감리 · 설계사무소 대응 — Strict Rhythm: [장 제목] → [작은 개요] → [테두리 박스(점선 구분)] → [바로 아래 해당 표])
  const frac = (n, d) => `<span class="rep-frac"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const chkHtml = c => `<li><span class="rep-chk-box">☐</span><span><span class="rep-item-t">${c.t}</span><span class="rep-item-b">${c.b}${c.r ? ` <span class="rk-ref">(${c.r})</span>` : ""}</span></span></li>`;
  const boxPart = (title, bodyHtml) => `<div class="rep-eq-part"><div class="rep-eq-title">${title}</div>${bodyHtml}</div>`;
  const claimBox = partsHtml => `<div class="rep-eq-box">${partsHtml}</div>`;
  const pairBox = (partsHtml, tblHtml) => `<div class="rep-eq-box">${partsHtml}<div class="rep-eq-part">${tblHtml}</div></div>`;

  const curMethod = (valid && res.method) ? res.method : "B1";
  const methodDescMap = {
    A1: "단열벽 속 배관·단심", A2: "단열벽 속 배관·다심",
    B1: "벽 매입·노출 배관·단심", B2: "벽 매입·노출 배관·다심",
    C: "벽·천장 직접 고정", D1: "지중 전선관·덕트 내",
    D2: "지중 직접 매설", E: "트레이·다심", F: "트레이·단심"
  };
  const methodLbl = `${methodDescMap[curMethod] || rObj.label}(공사방법 ${curMethod})`;
  const curInsul = (valid && res.cable && res.cable.insulation) ? res.cable.insulation : ((KEC_DATA.cables[st.cable] && KEC_DATA.cables[st.cable].insulation) || "XLPE");
  const curCond = (valid && res.cond) ? res.cond : 3;
  const curCoreType = (valid && res.cable && res.cable.coreType) ? res.cable.coreType : "multi";
  const curTemp = Number(st.temp);
  const curCirc = Number(st.circuits);
  const baseTempPdf = st.zone === "ug" ? (ug20On ? 20 : 30) : 40;
  const tFacPct = valid ? Math.round((res.tFactor || 1) * 100) : 100;
  const gFacPct = valid ? Math.round((res.gFactor || 1) * 100) : 100;
  const sFacPct = valid ? Math.round((res.sFactor || 1) * 100) : 100;
  const hFacPct = valid ? Math.round((res.hFactor || 1) * 100) : 100;

  // 1-1. 주위온도 박스 -> 주위온도계수 기준표 (SSOT: KEC_DATA.tempFactor 직접 참조)
  const tempTblCols = st.zone === "ug" ? [15, 20, 25, 30, 35, 40, 45, 50] : [40, 45, 50, 55, 60, 65];
  const fmtTempTblVal = (ins, t) => {
    const v = KEC_DATA.tempFactor(ins, t, st.zone === "ug", ug20On);
    return v != null ? v.toFixed(2) : "—";
  };
  const matchTempCol = st.zone === "ug" ? Math.min(50, Math.max(15, Math.round(curTemp / 5) * 5)) : (curTemp <= 40 ? 40 : Math.min(65, Math.round(curTemp / 5) * 5));
  const tempRefTitle = st.zone === "ug" ? (ug20On ? "KESC Ⅰ 표 240-3 · 지중 20℃ 기준" : "KEC핸드북 표 230-1-3-2 · 지중 30℃ 기준") : "KEC핸드북 표 230-1-3-1 · 기중 40℃ 기준";

  const tempPairHtml = pairBox(
    boxPart("1) 설치 공간과 전선 길이(편도)",
      `<div class="rep-eq-why">${st.zone === "ug" ? (rObj.label.startsWith("지중") ? `<strong>${rObj.label}</strong>` : `지중 <strong>${rObj.label}</strong>`) : `기중(옥내) <strong>${rObj.label}</strong>`}${ceilOn ? " · 이중 천장 은폐" : ""} 구간이며, 분전반에서 부하까지 전선 길이(편도)는 <strong>${st.len}m</strong>입니다.</div>`
    ) +
    boxPart("2) 주위온도에 따른 허용전류 보정 확인",
      `<div class="rep-eq-why">${valid && res.tFactor > 1.0001
        ? `주위 온도가 기준온도(${baseTempPdf}℃)보다 낮으면 방열 여유가 커져 표준 허용전류를 상향 보정할 수 있습니다.`
        : `주위 온도가 기준온도(${baseTempPdf}℃)보다 높을수록 피복의 온도 여유가 줄어 전류를 덜 흘릴 수 있습니다.`}</div>
       ${_EQL}⇒ 현재 <strong>${curTemp}℃ · ${curInsul}</strong> 조건에서는 ${valid && res.tFactor > 1.0001
        ? `표준 허용전류의 <strong>${fmtFactor(res.tFactor)} (${tFacPct}%)</strong>로 상향 적용합니다.`
        : (!valid || Math.abs((res.tFactor || 1) - 1) < 0.001
          ? `감소 없이 표준 허용전류의 <strong>1.00 (100%)</strong>를 그대로 적용합니다.`
          : `표준 허용전류의 <strong>${fmtFactor(res.tFactor)} (${tFacPct}%)</strong>가 남습니다.`)}</div>${st.zone === "ug" ? `${_EQN}※ 지중 배선은 국제표준(KS C IEC 60364-5-52) 및 한국전기안전공사 검사기준(KESC Ⅰ 표 240-3)의 지중 20℃ 원표에 현장 지중 온도 보정계수를 적용하여 계산합니다.</div>` : ""}`
    ), `
    ${_RC0}주위온도계수 기준표 <span>(${tempRefTitle})</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>절연체</th>${tempTblCols.map(t => `<th class="${t === matchTempCol ? "hi-col" : ""}">${t === 40 && st.zone !== "ug" ? "≤40℃" : t + "℃"}</th>`).join("")}</tr></thead>
      <tbody>
        <tr class="${curInsul !== "PVC" ? "hi-row" : ""}"><td><strong>XLPE·EPR (90℃)</strong></td>${tempTblCols.map(t => `<td class="${t === matchTempCol ? (curInsul !== "PVC" ? "hi-cell" : "hi-col") : ""}">${fmtTempTblVal("XLPE", t)}</td>`).join("")}</tr>
        <tr class="${curInsul === "PVC" ? "hi-row" : ""}"><td><strong>PVC (70℃)</strong></td>${tempTblCols.map(t => `<td class="${t === matchTempCol ? (curInsul === "PVC" ? "hi-cell" : "hi-col") : ""}">${fmtTempTblVal("PVC", t)}</td>`).join("")}</tr>
      </tbody>
    </table>`);

  // 1-2. 지중 토양 박스 -> 토양열저항계수 기준표 (지중 전용)
  const soilPairHtml = st.zone === "ug" ? pairBox(
    boxPart("토양 열저항에 따른 방열 조건 확인",
      `<div class="rep-eq-why">지중 배선은 흙이 열을 빼주는 정도(토양 열저항)에 따라 허용전류가 달라집니다.</div>
       ${_EQL}⇒ 현재 <strong>${soilMap[st.soil]}</strong> 조건에서는 <strong>${valid ? fmtFactor(res.sFactor) : "1.00"} (${sFacPct}%)</strong>를 적용합니다.</div>`
    ), `
    ${_RC0}토양열저항계수 기준표 <span>(KESC Ⅰ 표 240-5 · KS C IEC 60364-5-52 표 B.52.16 · 기준 2.5 K·m/W)</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>토양 상태</th><th class="${st.soil === "wet" ? "hi-col" : ""}">습윤 (1.5 K·m/W)</th><th class="${st.soil === "normal" ? "hi-col" : ""}">보통 (2.5 K·m/W)</th><th class="${st.soil === "dry" ? "hi-col" : ""}">건조 (3.0 K·m/W)</th></tr></thead>
      <tbody>
        <tr class="hi-row"><td><strong>적용 계수</strong></td>
          <td class="${st.soil === "wet" ? "hi-cell" : ""}">${KEC_DATA.soilFactor(st.route, "1.5").toFixed(2)}</td>
          <td class="${st.soil === "normal" ? "hi-cell" : ""}">${KEC_DATA.soilFactor(st.route, "2.5").toFixed(2)}</td>
          <td class="${st.soil === "dry" ? "hi-cell" : ""}">${KEC_DATA.soilFactor(st.route, "3.0").toFixed(2)}</td>
        </tr>
      </tbody>
    </table>`
  ) : "";

  // 1-3. 회로 수 박스 -> 집합감소계수 기준표 (병렬 합산 회로수 + 다단 트레이 KESC 240-9·240-10 분기)
  const effCircPdf = (valid && res.cfg && res.cfg.circuits) ? Number(res.cfg.circuits) : curCirc;
  const isTrayBundled = st.route === "ladder_tray" && st.layout === "bundled";
  const grpTierNum = isTrayBundled ? 1 : (Number(st.tiers) || 1);
  const grpTierLbl = grpTierNum === 6 ? "4~6단" : `${grpTierNum}단`;
  const grpCircDisp = effCircPdf <= 1
    ? `단독 1회로${st.route === "ladder_tray" && !isTrayBundled && grpTierNum > 1 ? ` · ${grpTierLbl}` : ""}${valid && res.gFactor < 0.999 && repLayoutLbl ? ` (${repLayoutLbl})` : ""}`
    : `${effCircPdf}회로${parOn && effCircPdf > curCirc ? ` (${curCirc}회로 · ${st.parallel}병렬 합산)` : ""}${st.route === "ladder_tray" && !isTrayBundled ? ` · ${grpTierNum > 1 ? grpTierLbl : "단일층(1단)"}` : ""}${repLayoutLbl ? ` (${repLayoutLbl})` : ""}`;
  const grpKeyEff = (valid && res.grpInfo && res.grpInfo.key) ? res.grpInfo.key : (st.route === "ladder_tray" ? "ladder" : (st.route === "surface_clip" ? "woodCeiling" : "bundled"));
  const isSingleOut = Boolean(valid && res.grpInfo && res.grpInfo.singleTrayOutOfRange);
  const isSingleTrayTbl = Boolean(st.route === "ladder_tray" && curCoreType === "single_cable" && KEC_DATA.traySingleTables[grpKeyEff] && !isSingleOut);
  const isMultiTrayTbl = Boolean(st.route === "ladder_tray" && grpTierNum > 1 && KEC_DATA.trayMultiTables[grpKeyEff] && !isSingleTrayTbl);
  const sRefTier = Math.min(3, grpTierNum);
  const singleOutNote = isSingleOut
    ? `${_EQN}※ KESC Ⅰ 표 240-10(단심 트레이)은 3회로·3단까지만 규정되어 있어, 범위 초과 구간은 안전측으로 KESC Ⅰ 표 240-10(${sRefTier}단${effCircPdf > 3 ? " 3회로" : ""} 보수값)과 ${grpTierNum > 1 ? "KESC Ⅰ 표 240-9(다심 다단)" : "KEC핸드북 표 230-1-3-b"} 중 더 작은 계수(${fmtFactor(res.gFactor)})를 적용하였습니다.</div>`
    : "";
  let grpTableHtml = "";
  let grpTocLabel = "집합감소계수 기준표 (KEC핸드북 표 230-1-3-b)";
  const isUgGrpTbl = Boolean(st.zone === "ug" && valid && res.grpInfo && (res.grpInfo.mode === "d2" || res.grpInfo.mode === "d1_multi" || res.grpInfo.mode === "d1_single") && res.grpInfo.tableObj);
  if (isUgGrpTbl) {
    const ugObj = res.grpInfo.tableObj;
    const ugKeys = Object.keys(ugObj);
    const ugCols = Object.keys(ugObj[ugKeys[0]] || {}).map(Number).sort((a, b) => a - b);
    const ugMatchCol = ugCols.find(c => c >= effCircPdf) ?? ugCols[ugCols.length - 1] ?? 1;
    const ugActiveKey = res.grpInfo.key;
    const ugCapRef = res.grpInfo.mode === "d2"
      ? "KESC Ⅰ 표 240-7 · KS C IEC 60364-5-52 표 B.52.18 (지중 직접 매설)"
      : (res.grpInfo.mode === "d1_single"
        ? "KESC Ⅰ 표 240-8 B · KS C IEC 60364-5-52 표 B.52.19 B (지중 관로·단심)"
        : "KESC Ⅰ 표 240-8 A · KS C IEC 60364-5-52 표 B.52.19 A (지중 관로·다심)");
    grpTocLabel = `지중 다회로 집합감소계수 기준표 (${ugCapRef})`;
    grpTableHtml = `
    ${_RC0}지중 다회로 집합감소계수 기준표 <span>(${ugCapRef})</span></div>
    <div class="rep-tbl-wrap"><table class="rep-tbl ref wide-cols">
      <thead><tr><th>케이블·관로 간격 (회로 수 →)</th>${ugCols.map(c => `<th class="${c === ugMatchCol ? "hi-col" : ""}">${c}</th>`).join("")}</tr></thead>
      <tbody>${ugKeys.map(k => `
        <tr class="${k === ugActiveKey ? "hi-row" : ""}">
          <td class="tl">${k === ugActiveKey ? `<strong>${KEC_DATA.layoutLabels[k] || k}</strong>` : (KEC_DATA.layoutLabels[k] || k)}</td>
          ${ugCols.map(c => `<td class="${c === ugMatchCol ? (k === ugActiveKey ? "hi-cell" : "hi-col") : ""}">${ugObj[k] && ugObj[k][c] != null ? ugObj[k][c].toFixed(2) : "—"}</td>`).join("")}
        </tr>`).join("")}
      </tbody>
    </table></div>`;
  } else if (isSingleTrayTbl) {
    const sCols = [1, 2, 3];
    const sMatchC = Math.min(3, Math.max(1, effCircPdf));
    const sMatchT = Math.min(3, grpTierNum);
    const tObj = KEC_DATA.traySingleTables[grpKeyEff];
    grpTocLabel = `단심 케이블 다단 트레이 집합감소계수표 (KESC Ⅰ 표 240-10)`;
    grpTableHtml = `
    ${_RC0}단심 케이블 다단 트레이 집합감소계수표 <span>(KESC Ⅰ 표 240-10 · ${KEC_DATA.layoutShortLabels[grpKeyEff] || rObj.label})</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>트레이 단수 (회로 수 →)</th>${sCols.map(c => `<th class="${c === sMatchC ? "hi-col" : ""}">${c}회로</th>`).join("")}</tr></thead>
      <tbody>${[1, 2, 3].map(t => `
        <tr class="${t === sMatchT ? "hi-row" : ""}">
          <td class="tl"><strong>${t}단 (단심 트레이)</strong></td>
          ${sCols.map(c => `<td class="${c === sMatchC ? (t === sMatchT ? "hi-cell" : "hi-col") : ""}">${tObj[t] && tObj[t][c] != null ? tObj[t][c].toFixed(2) : "—"}</td>`).join("")}
        </tr>`).join("")}
      </tbody>
    </table>`;
  } else if (isMultiTrayTbl) {
    const mCols = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const mMatchC = effCircPdf >= 9 ? 9 : Math.max(1, effCircPdf);
    const mMatchT = KEC_DATA.trayMultiTables[grpKeyEff][grpTierNum] ? grpTierNum : (grpTierNum >= 6 ? 6 : (grpTierNum >= 3 ? 3 : 2));
    const tObj = KEC_DATA.trayMultiTables[grpKeyEff];
    const rawMultiVal = tObj[mMatchT] && tObj[mMatchT][mMatchC] != null ? tObj[mMatchT][mMatchC] : null;
    const needSingleMinRow = Boolean(isSingleOut && valid && rawMultiVal != null && res.gFactor < rawMultiVal - 1e-6);
    const s3Tbl = (isSingleOut && KEC_DATA.traySingleTables[grpKeyEff]) ? KEC_DATA.traySingleTables[grpKeyEff][sRefTier] : null;
    grpTocLabel = isSingleOut
      ? `단심 트레이 범위 초과 보수 집합감소계수표 (KESC Ⅰ 표 240-9 · 표 240-10)`
      : `다심 케이블 다단 트레이 집합감소계수표 (KESC Ⅰ 표 240-9)`;
    grpTableHtml = `
    ${_RC0}${isSingleOut ? "단심 트레이 범위 초과 보수 집합감소계수표" : "다심 케이블 다단 트레이 집합감소계수표"} <span>(${isSingleOut ? "KESC Ⅰ 표 240-9 · 표 240-10 병행 보수" : "KESC Ⅰ 표 240-9"} · ${KEC_DATA.layoutShortLabels[grpKeyEff] || rObj.label})</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>트레이 단수 (회로 수 →)</th>${mCols.map(c => `<th class="${c === mMatchC ? "hi-col" : ""}">${c === 9 ? "9+" : c}</th>`).join("")}</tr></thead>
      <tbody>${[2, 3, 6].map(t => `
        <tr class="${!needSingleMinRow && t === mMatchT ? "hi-row" : ""}">
          <td class="tl"><strong>${t === 6 ? "4~6단" : `${t}단`} (${KEC_DATA.layoutShortLabels[grpKeyEff] || "트레이"})</strong></td>
          ${mCols.map(c => `<td class="${c === mMatchC ? (!needSingleMinRow && t === mMatchT ? "hi-cell" : "hi-col") : ""}">${tObj[t] && tObj[t][c] != null ? tObj[t][c].toFixed(2) : "—"}</td>`).join("")}
        </tr>`).join("")}${needSingleMinRow ? `
        <tr class="hi-row">
          <td class="tl"><strong>단심 ${sRefTier}단 보수 적용 (표 240-10 ∩ 표 240-9)</strong></td>
          ${mCols.map(c => {
            const sv = s3Tbl ? KEC_DATA.lookupTableCount(s3Tbl, c) : null;
            const mv = tObj[mMatchT] && tObj[mMatchT][c] != null ? tObj[mMatchT][c] : null;
            const cv = (sv != null && mv != null) ? Math.min(sv, mv) : (c === mMatchC ? res.gFactor : null);
            return `<td class="${c === mMatchC ? "hi-cell" : ""}">${cv != null ? cv.toFixed(2) : "—"}</td>`;
          }).join("")}
        </tr>` : ""}
      </tbody>
    </table>`;
  } else {
    const activeGrpKey = KEC_DATA.groupFactor[grpKeyEff] ? grpKeyEff : (st.route === "ladder_tray" ? "ladder" : (st.route === "surface_clip" ? "woodCeiling" : "bundled"));
    const grpCols = activeGrpKey === "bundled" ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 16, 20] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const activeKeys = Object.keys(KEC_DATA.groupFactor[activeGrpKey] || KEC_DATA.groupFactor.bundled).map(Number).sort((a, b) => a - b);
    const grpMatchCol = activeKeys.find(c => c >= Math.max(1, effCircPdf)) ?? activeKeys[activeKeys.length - 1];
    const grpRowsDef = [
      { key: "bundled", label: "기중·벽면 묶음·매설·전선관 수납", data: KEC_DATA.groupFactor.bundled },
      { key: "solidTray", label: "벽·막힘형 트레이 단일층 (KESC 표 240-9 1단)", data: KEC_DATA.groupFactor.solidTray },
      { key: "woodCeiling", label: "조영재·천장면 직접 고정", data: KEC_DATA.groupFactor.woodCeiling },
      { key: "ventTray", label: "환기형 트레이 단일층", data: KEC_DATA.groupFactor.ventTray },
      { key: "ladder", label: "사다리형 트레이 단일층", data: KEC_DATA.groupFactor.ladder }
    ];
    const isSolid1Tier = activeGrpKey === "solidTray";
    const grpCapSrc = isSolid1Tier ? "KEC핸드북 표 230-1-3-b · KESC Ⅰ 표 240-9(비천공 1단)" : "KEC핸드북 표 230-1-3-b";
    const solidNoteHtml = isSolid1Tier ? `<div class="rep-note" style="margin-top:4px;font-size:10.5px;color:#475569;">※ 막힘형(비천공) 트레이 단일층은 KESC Ⅰ 표 240-9(1·2·3·4·6·9회로) 기준이며, 5·7·8회로는 인접 원문 열 간 보간값(보수측)입니다.</div>` : "";
    grpTocLabel = `집합감소계수 기준표 (${grpCapSrc})`;
    grpTableHtml = `
    ${_RC0}집합감소계수 기준표 <span>(${grpCapSrc})</span></div>
    <div class="rep-tbl-wrap"><table class="rep-tbl ref">
      <thead><tr><th>배치 형태 (회로 수 →)</th>${grpCols.map((c, idx) => `<th class="${c === grpMatchCol ? "hi-col" : ""}">${idx === grpCols.length - 1 && c === 9 ? "9+" : c}</th>`).join("")}</tr></thead>
      <tbody>${grpRowsDef.map(gr => `
        <tr class="${gr.key === activeGrpKey ? "hi-row" : ""}">
          <td class="tl">${gr.key === activeGrpKey ? `<strong>${gr.label}</strong>` : gr.label}</td>
          ${grpCols.map(c => `<td class="${c === grpMatchCol ? (gr.key === activeGrpKey ? "hi-cell" : "hi-col") : ""}">${gr.data[c] != null ? gr.data[c].toFixed(2) : "—"}</td>`).join("")}
        </tr>`).join("")}
      </tbody>
    </table></div>${solidNoteHtml}`;
  }
  const grpPairHtml = pairBox(
    boxPart("동일 경로 회로 수에 따른 집합감소계수 확인",
      `<div class="rep-eq-why">같은 경로에 여러 회로가 나란히 지나가면 서로 열을 주고받아 허용전류가 줄어듭니다.</div>
       ${_EQL}⇒ 현재 <strong>${rObj.label} · ${grpCircDisp}</strong> 조건에서는 ${!valid || Math.abs((res.gFactor || 1) - 1) < 0.001 ? `감소 없이 <strong>1.00 (100%)</strong>를 그대로 적용합니다.` : `<strong>${fmtFactor(res.gFactor)} (${gFacPct}%)</strong>가 남습니다.`}</div>${singleOutNote}${isSharedUgFallback ? `${_EQN}※ 지중 관로 1관에 ${effCircPdf}회로를 함께 입선(공유 관로)하므로 관로군 이격 기준 대신 안전측으로 관내 묶음 집합감소계수(KEC핸드북 표 230-1-3-b · ${fmtFactor(res.gFactor)})를 적용하였습니다.</div>` : ""}`
    ),
    grpTableHtml
  );

  // 2. 자재 적합성 박스 -> 공사방법 분류 기준표
  const methodRows = [
    ["A1", "단열벽 속 배관 · 단심", "○", "○", "×"],
    ["A2", "단열벽 속 배관 · 다심", "×", "×", "○"],
    ["B1", "벽 매입·노출 배관 · 단심", "○", "○", "×"],
    ["B2", "벽 매입·노출 배관 · 다심", "×", "×", "○"],
    ["C",  "벽·천장 직접 고정", "×", "○", "○"],
    ["D1", "지중 전선관·덕트 내", "×", "○", "○"],
    ["D2", "지중 직접 매설", "×", "○", "○"],
    ["E",  "트레이 · 다심", "×", "×", "○"],
    ["F",  "트레이 · 단심", "×", "○*", "×"]
  ];
  const coreColIdx = curCoreType === "multi" ? 4 : (curCoreType === "single_cable" ? 3 : 2);
  const methodPairHtml = pairBox(
    boxPart(`1) 배관 · 포설 방식 — ${condName}`, `<div class="rep-eq-why">${getRouteMaterialReason()}</div>`) +
    boxPart(`2) 전선 · 케이블 종류 — ${cabInfo[1]}`, `<div class="rep-eq-why">${getCableMaterialReason()}</div>`) +
    boxPart("3) 공사방법 코드 확정", `${_EQL}⇒ 선택한 포설 방식과 전선·케이블 종류가 맞물려 <strong>${methodLbl}</strong>에 해당합니다.</div>`), `
    ${_RC0}공사방법 분류 기준표 <span>(KEC 232.2 표 232.2-3 · KEC핸드북 표 230-1-1)</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>공사방법</th><th>시공 조건</th><th class="${coreColIdx === 2 ? "hi-col" : ""}">단심 절연전선<br>(HFIX·KIV)</th><th class="${coreColIdx === 3 ? "hi-col" : ""}">단심 케이블<br>(F-CV·CV 1C)</th><th class="${coreColIdx === 4 ? "hi-col" : ""}">다심 케이블<br>(F-CV·TFR-8·CVV)</th></tr></thead>
      <tbody>${methodRows.map(mr => `
        <tr class="${mr[0] === curMethod ? "hi-row" : ""}">
          <td><strong>${mr[0]}</strong></td>
          <td class="tl">${mr[1]}</td>
          <td class="${coreColIdx === 2 ? (mr[0] === curMethod ? "hi-cell" : "hi-col") : ""}">${mr[2]}</td>
          <td class="${coreColIdx === 3 ? (mr[0] === curMethod ? "hi-cell" : "hi-col") : ""}">${mr[3]}</td>
          <td class="${coreColIdx === 4 ? (mr[0] === curMethod ? "hi-cell" : "hi-col") : ""}">${mr[4]}</td>
        </tr>`).join("")}
      </tbody>
    </table>`);

  // 3. 전원 · 부하 · 설계전류 박스
  const is3Ph = st.phase === "three4w" || st.phase === "three3w";
  const vNom = is3Ph ? 380 : 220;
  const pfStr = document.getElementById("selPf").value;
  const effStr = document.getElementById("selEff").value;
  let ibPartHtml = "";
  if (st.capMode === "amp") {
    ibPartHtml = boxPart("3) 설계전류(I<sub>B</sub>) 확인",
      `<div class="rep-eq-why">설비 명판·실측 정격전류를 직접 입력하였으므로 별도 전력 환산 없이 해당 값을 설계전류로 적용합니다.</div>
       ${_EQL}⇒ 설계전류(I<sub>B</sub>) = <strong>${valid ? res.IB.toFixed(1) + " A" : "-"}</strong></div>
       ${_EQN}→ 이 설계전류가 다음 단계 차단기 정격 선정의 출발점이 됩니다.</div>`
    );
  } else if (st.capMode === "kva") {
    const sVa = Math.round(Number(st.cap || 0) * 1000).toLocaleString();
    ibPartHtml = boxPart(`3) ${is3Ph ? "3상" : "단상"} 피상전력에서 설계전류(I<sub>B</sub>) 계산`,
      `<div class="rep-eq-why">피상전력(S)은 ${is3Ph ? "√3 × 선간전압(V) × 전류(I<sub>B</sub>)" : "전압(V) × 전류(I<sub>B</sub>)"}의 곱으로 이루어집니다.</div>
       ${_EQL}피상전력의 식: S [VA] = ${is3Ph ? "√3 × V [V] × I<sub>B</sub> [A]" : "V [V] × I<sub>B</sub> [A]"}</div>
       ${_EQL}⇒ 설계전류(I<sub>B</sub>) = ${frac("S [VA]", is3Ph ? "√3 × V [V]" : "V [V]")} = ${frac(`${sVa} VA`, is3Ph ? `√3 × ${vNom} V` : `${vNom} V`)} = <strong>${valid ? res.IB.toFixed(1) + " A" : "-"}</strong></div>
       ${_EQN}→ 이 설계전류(${valid ? res.IB.toFixed(1) + " A" : "-"})가 다음 단계 차단기 정격 선정의 출발점이 됩니다.</div>`
    );
  } else {
    const kwVal = valid ? Number(res.kwInput || 0) : Number(st.cap || 0);
    const wStr = Math.round(kwVal * 1000).toLocaleString();
    const denSym = is3Ph ? "√3 × V [V] × cosθ × η" : "V [V] × cosθ × η";
    const denNum = is3Ph ? `√3 × ${vNom} V × ${pfStr} × ${effStr}` : `${vNom} V × ${pfStr} × ${effStr}`;
    ibPartHtml = boxPart(`3) ${is3Ph ? "3상" : "단상"} 전력에서 설계전류(I<sub>B</sub>) 계산`,
      `<div class="rep-eq-why">부하의 유효전력(P)은 ${is3Ph ? "선간전압(V)" : "전압(V)"}, 전류(I<sub>B</sub>), 역률(cosθ), 효율(η)의 곱으로 이루어집니다.</div>
       ${_EQL}전력의 식: P [W] = ${is3Ph ? "√3 × V [V] × I<sub>B</sub> [A] × cosθ × η" : "V [V] × I<sub>B</sub> [A] × cosθ × η"}</div>
       ${_EQL}⇒ 설계전류(I<sub>B</sub>) = ${frac("P [W]", denSym)} = ${frac(`${wStr} W`, denNum)} = <strong>${valid ? res.IB.toFixed(1) + " A" : "-"}</strong></div>
       ${_EQN}→ 이 설계전류(${valid ? res.IB.toFixed(1) + " A" : "-"})가 다음 단계 차단기 정격 선정의 출발점이 됩니다.</div>`
    );
  }
  const sec3BoxHtml = claimBox(
    boxPart("1) 공급 전원", `<div class="rep-eq-why">${st.supply === "HV" ? "고압·특고압 수전 건물" : "저압수전 건물"}의 <strong>${phMap[st.phase]}</strong>, <strong>${st.sys} 계통</strong>입니다.</div>`) +
    boxPart("2) 접속 부하", `<div class="rep-eq-why">${loadMap[st.load]} <strong>${st.cap}${unitMap[st.capMode] || "kW"}</strong>${(st.capMode === "kw" || st.capMode === "hp") ? ((st.load === "light" || st.load === "ctrl") ? ` (역률 ${pfStr})` : ` (역률 ${pfStr}, 효율 ${effStr})`) : (st.vdMode === "impedance" ? ` (전압강하용 역률 ${pfStr})` : "")}이며, ${motorTxt}${harmActive ? ` · 고조파 ${harmTxt}` : ""} 조건입니다.</div>`) +
    ibPartHtml
  );

  // 4-1. 차단기 박스 -> 차단기 표준 정격표
  const brkMultNum = st.breaker === "mcb" ? "1.45" : "1.3";
  const brkRowsDef = [
    { key: "mccb_ks",  label: "산업용 MCCB (국내 KS 관용)", i2: "I<sub>2</sub> = 1.3 × I<sub>n</sub>",  ratings: KEC_DATA.breakers.mccb_ks.ratings },
    { key: "mccb_iec", label: "산업용 MCCB (IEC 표준)",      i2: "I<sub>2</sub> = 1.3 × I<sub>n</sub>",  ratings: KEC_DATA.breakers.mccb_iec.ratings },
    { key: "mcb",      label: "주택용 MCB (세대·객실용)",     i2: "I<sub>2</sub> = 1.45 × I<sub>n</sub>", ratings: KEC_DATA.breakers.mcb.ratings }
  ];
  const brkSelectWhy = st.manualIn
    ? `사용자 수동 지정에 따라 설계전류(I<sub>B</sub> = ${valid ? res.IB.toFixed(1) + " A" : "-"}) 회로의 차단기 정격전류(I<sub>n</sub>)를 <strong>${valid && res.In ? res.In + " A" : "-"}</strong>로 적용하였습니다.${valid && res.In < res.IB ? " (주의: 설계전류 미만)" : ""}`
    : ((valid && res.startInMin && res.startInMin > res.IB + 0.5)
      ? `정상 운전 전류(I<sub>B</sub> = ${res.IB.toFixed(1)} A)뿐 아니라 전동기 기동 시 돌입전류에 의한 오동작을 막기 위해 기동 최소 기준(${res.startInMin.toFixed(1)} A) 이상인 가장 가까운 표준 정격을 고릅니다.`
      : `정상 운전 중에는 차단기가 떨어지지 않고 전류가 계속 흘러야 하므로, 설계전류(I<sub>B</sub> = ${valid ? res.IB.toFixed(1) + " A" : "-"}) 이상인 가장 가까운 표준 정격을 고릅니다.`);
  const motorStartActive = Boolean(motorOn && valid && res.cfg && Number(res.cfg.startSec) > 0 && Number(res.cfg.beta) > 0 && Number(res.cfg.delta) > 0);
  const motorVfdActive = Boolean(motorOn && valid && st.motorMode === "vfd");
  const motorAnyActive = motorStartActive || motorVfdActive;
  const motorPartHtml = motorStartActive ? (() => {
    const mSec = Number(res.cfg.startSec);
    const mBeta = Number(res.cfg.beta);
    const mDelta = Number(res.cfg.delta);
    const mMin = Number(res.startInMin || 0);
    const mPass = valid && res.In >= mMin - 1e-6;
    const mModeLbl = st.motorMode === "yd"
      ? `Y-Δ 기동 (${ydBranchOn ? "6선 분기 58%" : "주회로 100%"})`
      : `직입기동 (DOL · ${st.dolDuty === "heavy" ? "중부하 10초" : "일반 3초"})`;
    return boxPart("4-2. 전동기 기동 돌입전류에 따른 차단기 최소 정격 산출",
      `<div class="rep-eq-why">${st.motorMode === "yd" ? "<strong>Y-Δ 기동</strong>은 처음 돌 때 Y결선으로 전압을 낮춰 기동전류를 직입기동의 1/3(평소의 약 2.5배)로 줄인 뒤 정상 속도에 가까워지면 Δ결선으로 전환하는 방식입니다." : "전동기는 정지 상태에서 처음 돌기 시작할 때 평소보다 훨씬 큰 전류가 잠시 흐릅니다."} 이 순간 차단기가 오동작(트립)하지 않도록 아래 세 가지 개념을 기준으로 차단기 최소 정격을 확인합니다.</div>
       ${_EQL}• <strong>기동시간 (t)</strong> : 전동기가 멈춘 상태에서 정상 회전 속도에 도달할 때까지 걸리는 시간 → 현재 <strong>${mSec}초</strong></div>
       ${_EQL}• <strong>기동배율 (β)</strong> : 전동기가 처음 돌 때 평소 운전전류(I<sub>B</sub>)의 몇 배 전류가 흐르는지 나타내는 배수 → 현재 <strong>${mBeta}배</strong></div>
       ${_EQL}• <strong>동작배율 (δ)</strong> : 기동시간(${mSec}초) 동안 차단기가 떨어지지 않고 버틸 수 있는 한계가 정격전류(I<sub>n</sub>)의 몇 배인지 나타내는 차단기 특성 배수 → 현재 <strong>${mDelta}배</strong></div>
       <div class="rep-eq-line" style="margin-top:4px;">⇒ 기동전류(I<sub>B</sub> × β) ≤ 차단기 버팀 한계(I<sub>n</sub> × δ) 이므로, 기동 최소 정격 I<sub>n,min</sub> = ${frac("I<sub>B</sub> × β", "δ")} = ${frac(`${res.IB.toFixed(1)} A × ${mBeta}`, String(mDelta))} = <strong>${mMin.toFixed(1)} A</strong></div>
       <div class="rep-eq-next" style="${mPass ? "" : "color:#991b1c;"}">→ ${mPass ? `선정 차단기(${res.In} A)가 기동 최소 기준(${mMin.toFixed(1)} A) 이상이므로 ${mModeLbl} 시 차단기가 오동작하지 않습니다.` : `선정 차단기(${res.In} A)가 기동 최소 기준(${mMin.toFixed(1)} A) 미만이므로 기동 시 차단기가 떨어질 수 있습니다.`}</div>`
    );
  })() : (motorVfdActive ? boxPart("4-2. 인버터(VFD) 기동 특성 및 보호장치 검토",
    `<div class="rep-eq-why"><strong>인버터(VFD)</strong>는 전동기에 공급하는 주파수와 전압을 서서히 올려 부드럽게 기동(소프트 스타트)하므로, 직입기동 같은 6~7배 돌입전류가 발생하지 않습니다.</div>
     ${_EQL}• <strong>기동 상향 보정</strong> : 기동전류가 정격 부근으로 제한되므로 기동배율(β)·동작배율(δ)에 따른 차단기 상향 없이 정상 설계전류(I<sub>B</sub> = <strong>${res.IB.toFixed(1)} A</strong>) 기준으로 차단기(<strong>${res.In} A</strong>)를 선정합니다.</div>
     ${_EQL}• <strong>고주파 누설·고조파 대응</strong> : 인버터 스위칭(PWM) 특성상 고주파 누설전류가 흐를 수 있으므로, 누전차단기 적용 시 <strong>인버터 대응형(고조파 억제형 · Type A/B 또는 IGR)</strong>을 선정하고 출력 측 장거리 구간은 <strong>차폐 케이블 · 출력 리액터</strong>를 확인합니다.</div>`
  ) : "");

  const motorTblHtml = motorStartActive ? (() => {
    const mSec = Number(res.cfg.startSec);
    const mBeta = Number(res.cfg.beta);
    const mDelta = Number(res.cfg.delta);
    const mMin = Number(res.startInMin || 0);
    const mPass = valid && res.In >= mMin - 1e-6;
    const mModeShort = st.motorMode === "yd" ? "Y-Δ 기동" : (st.dolDuty === "heavy" ? "직입 (중부하)" : "직입 (일반)");
    return `
    ${_RC8}전동기 기동 돌입전류 차단기 검토표 <span>(KEC 212.4 · 212.6.3 · 기동시간 t · 기동배율 β · 동작배율 δ)</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>기동 방식</th><th>기동시간 (t)</th><th>기동배율 (β)</th><th>동작배율 (δ)</th><th>기동 최소 (I<sub>B</sub>×β÷δ)</th><th>선정 차단기 (I<sub>n</sub>)</th><th class="hi-col">판정</th></tr></thead>
      <tbody>
        <tr class="hi-row">
          <td><strong>${mModeShort}</strong></td>
          <td>${mSec} 초</td>
          <td>${mBeta} 배</td>
          <td>${mDelta} 배</td>
          <td><strong>${mMin.toFixed(1)} A</strong></td>
          <td><strong>${res.In} A</strong></td>
          <td class="${mPass ? "hi-cell" : "rep-pass-no"}">${mPass ? "적합" : "부족"}</td>
        </tr>
        <tr>
          <td><strong>과부하 보호</strong></td>
          <td colspan="5" class="tl">별도 전동기 과부하계전기(<strong>EOCR</strong> · 열동계전기) 정격 설정 — 모터 정격전류(FLA <strong>${res.IB.toFixed(1)} A</strong>) 기준 (KEC 212.6.3)</td>
          <td class="hi-col">별도 적용</td>
        </tr>
      </tbody>
    </table>`;
  })() : (motorVfdActive ? `
    ${_RC8}인버터(VFD) 기동 보호장치 검토표 <span>(KEC 211.2.4 · IEC 60755 · 소프트 스타트 · 고주파 누설 대응)</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th style="width:22%;">검토 항목</th><th>적용 기준 및 이번 검토 내용</th><th class="hi-col" style="width:18%;">이번 적용</th></tr></thead>
      <tbody>
        <tr class="hi-row"><td><strong>기동전류 보정</strong></td><td class="tl">소프트 스타트로 돌입전류 억제 → 정상 설계전류(I<sub>B</sub> = ${res.IB.toFixed(1)} A) 기준 선정</td><td class="hi-cell">${res.In} A (보정 불필요)</td></tr>
        <tr><td><strong>누전·고조파</strong></td><td class="tl">PWM 스위칭 고주파 누설전류로 일반 ELB 오동작 우려 → 인버터 대응형(고조파 억제형 · Type A/B 또는 IGR) 권장</td><td class="hi-col">${elbOn ? `${brkName} ${st.rcd}mA` : "현장 확인"}</td></tr>
        <tr><td><strong>출력 배선·노이즈</strong></td><td class="tl">인버터 출력측 배선 장거리 구간 노이즈·서지 억제용 차폐 케이블 및 출력 리액터(필터)·접지 확인</td><td class="hi-col">차폐·필터 확인</td></tr>
        <tr><td><strong>과부하 보호</strong></td><td class="tl">인버터 내장 전자식 열동보호 또는 별도 EOCR 정격(FLA ${res.IB.toFixed(1)} A 기준) 설정 확인 (KEC 212.6.3)</td><td class="hi-col">설정 확인</td></tr>
      </tbody>
    </table>` : "");

  const brkPairHtml = pairBox(
    boxPart("4-1. 차단기 정격전류(I<sub>n</sub>) 선정",
      `<div class="rep-eq-why">${brkSelectWhy}${mcbSimpleNote}</div>
       ${_EQL}⇒ 선정 차단기 정격전류(I<sub>n</sub>) = <strong>${valid && res.In ? res.In + " A" : "-"}</strong> (${brkName}${st.manualIn ? " · 수동 지정" : ""})</div>`
    ) +
    motorPartHtml +
    boxPart(`4-${motorAnyActive ? "3" : "2"}. 규약동작전류(I<sub>2</sub>) 산출`,
      `<div class="rep-eq-why">과부하가 걸렸을 때 전선이 타기 전에 차단기가 확실히 떨어지는 기준이 필요하므로, 정격전류의 ${brkMultTxt}인 규약동작전류(I<sub>2</sub>)를 구합니다.</div>
       ${_EQL}⇒ 규약동작전류(I<sub>2</sub>) = ${brkMultNum} × ${valid && res.In ? res.In + " A" : "-"} = <strong>${valid ? rawI2Val + " A" : "-"}</strong></div>
       ${valid && res.cfg && res.cfg.ydBranch
         ? `${_EQL}⇒ Y-Δ 6선 분기(58%) 환산: 분기 기준 정격 <strong>${Number((res.In * ydI2Scale).toFixed(1))} A</strong> · 분기 규약동작전류(I<sub>2</sub>/√3) = <strong>${i2Val} A</strong></div>
            ${_EQN}→ 다음 단계에서 선정할 분기 전선은 상시 ${Number((res.In * ydI2Scale).toFixed(1))} A와 차단 시점의 ${i2Val} A를 녹지 않고 견뎌야 합니다.</div>`
         : `${_EQN}→ 다음 단계에서 선정할 전선은 상시 ${valid && res.In ? res.In + " A" : "-"}와 차단 시점의 ${valid ? rawI2Val + " A" : "-"}를 녹지 않고 견뎌야 합니다.</div>`}`
    ), `
    ${_RC0}차단기 표준 정격 및 규약동작전류 기준표 <span>(KEC 212.4)</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th style="width:24%;">차단기 종류</th><th>표준 정격 (A)</th><th style="width:14%;">I<sub>2</sub> 배수</th><th class="hi-col" style="width:11%;">이번 적용</th></tr></thead>
      <tbody>${brkRowsDef.map(br => {
        const isAct = br.key === st.breaker;
        const rList = br.ratings.map(r => (isAct && valid && res.In === r) ? `<strong style="background:#fef3c7;border:1.5px solid #92400e;padding:0 3px;">${r}</strong>` : r).join(" · ");
        return `<tr class="${isAct ? "hi-row" : ""}">
          <td class="tl"><strong>${br.label}</strong></td>
          <td class="tl" style="font-size:.72rem;line-height:1.45;">${rList}</td>
          <td>${br.i2}</td>
          <td class="${isAct ? "hi-cell" : "hi-col"}">${isAct && valid && res.In ? res.In + " A" : "—"}</td>
        </tr>`;
      }).join("")}
      </tbody>
    </table>${st.breaker === "mcb" ? `
    ${_RC8}주택용 MCB 순시트립 특성 기준표 <span>(KS C IEC 60898-1 · B · C · D형)</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th style="width:16%;">트립 형</th><th style="width:20%;">순시트립 범위</th><th>적용 부하 특성 (어떤 부하에 쓰는가)</th><th class="hi-col" style="width:16%;">이번 적용</th></tr></thead>
      <tbody>
        <tr class="${st.curve === "B" ? "hi-row" : ""}"><td><strong>B형</strong></td><td>3 ~ 5 I<sub>n</sub></td><td class="tl">난방 · 온수기 등 순간 돌입전류가 적은 저항 부하</td><td class="${st.curve === "B" ? "hi-cell" : "hi-col"}">${st.curve === "B" ? `B형 (${valid && res.In ? res.In + "A" : "-"})` : "—"}</td></tr>
        <tr class="${st.curve === "C" ? "hi-row" : ""}"><td><strong>C형</strong></td><td>5 ~ 10 I<sub>n</sub></td><td class="tl">조명 · 콘센트 · 소형 모터 등 일반 주택·상가 표준</td><td class="${st.curve === "C" ? "hi-cell" : "hi-col"}">${st.curve === "C" ? `C형 (${valid && res.In ? res.In + "A" : "-"})` : "—"}</td></tr>
        <tr class="${st.curve === "D" ? "hi-row" : ""}"><td><strong>D형</strong></td><td>10 ~ 20 I<sub>n</sub></td><td class="tl">돌입전류가 큰 모터 · 변압기 등 특수 부하</td><td class="${st.curve === "D" ? "hi-cell" : "hi-col"}">${st.curve === "D" ? `D형 (${valid && res.In ? res.In + "A" : "-"})` : "—"}</td></tr>
      </tbody>
    </table>` : ""}${motorTblHtml}`);

  // 4-2. 접지 계통 감전 보호 박스 -> 감전 보호 기준표 + 단락 보호 박스
  const tnLoop = (valid && res.tnLoop) ? res.tnLoop : null;
  const tnZsVal = (tnLoop && tnLoop.zsMax != null) ? tnLoop.zsMax : null;
  const sec4SysNo = motorAnyActive ? "4-4" : "4-3";
  const sec4ScNo  = motorAnyActive ? "4-5" : "4-4";
  const sysBodyHtml = st.sys === "TN"
    ? (elbOn
      ? `<div class="rep-eq-why"><strong>TN 계통</strong>에서 지락·감전 보호를 강화하기 위해 ${isZctGfrRep ? `지락보호 조합(<strong>${brkName}</strong>, 감도 ${st.rcd}mA)` : `과전류보호 겸용 누전차단기(<strong>${brkName}</strong>, 정격감도전류 ${st.rcd}mA)`}${koJosa(brkName, "을/를")} 적용하였습니다. (KEC 211.2.5 7 · 211.2.4)</div>
         ${_EQL}⇒ 고장보호 기준: 지락전류 감지 시 즉시 차단 (감도전류 I<sub>Δn</sub> = <strong>${st.rcd} mA</strong>)${tnZsVal != null ? ` &nbsp;·&nbsp; <span style="color:#475569;">(참고: 과전류차단기 단독 Z<sub>s</sub> 기준 ≤ ${tnZsVal} Ω · ${tnLoop.maxSec}초)</span>` : ""}</div>`
      : `<div class="rep-eq-why">설비 외함에 전기가 새는 지락 사고가 나면 사람이 감전되기 전에 회로를 즉시 끊어야 합니다. <strong>TN 계통</strong>은 설비 외함이 전원 측 중성선과 연결되어 지락 시 큰 고장 전류가 흐르므로 과전류차단기가 빠르게 동작합니다.</div>
         ${tnZsVal != null ? `${_EQL}⇒ 자동전원차단 조건(Z<sub>s</sub> × I<sub>a</sub> ≤ U<sub>0</sub>): 고장경로 저항 Z<sub>s</sub> ≤ ${frac("대지전압 U<sub>0</sub>", "순시동작전류 I<sub>a</sub>")} = ${frac(`${tnLoop.U0} V`, `${tnLoop.mult} × ${res.In} A (${tnLoop.Ia.toLocaleString()} A)`)} = <strong>${tnZsVal} Ω 이하</strong> (${tnLoop.typeLabel} · ${tnLoop.maxSec}초 이내 차단)</div>` : ""}`)
    : (st.sys === "TT"
      ? `<div class="rep-eq-why"><strong>TT 계통</strong>은 설비 외함이 땅(독립 접지극)으로만 연결되어 지락 전류가 작기 때문에 과전류차단기만으로는 빠르게 끊기 어렵습니다. 따라서 ${isZctGfrRep ? `지락보호 조합(<strong>${brkName}</strong>, 감도 ${st.rcd}mA)` : `누전차단기(<strong>${brkName}</strong>, 정격감도전류 ${st.rcd}mA)`}${koJosa(brkName, "을/를")} 반드시 설치합니다. (KEC 211.2.6)</div>
         ${_EQL}⇒ 설비 외함 접촉 전압(접지저항 R<sub>a</sub> × 감도전류 I<sub>Δn</sub>) ≤ 인체 안전 한계 50 V → 접지저항(R<sub>a</sub>) ≤ <strong>${valid ? res.ttLimit : 1666} Ω</strong></div>`
      : `<div class="rep-eq-why"><strong>IT 계통</strong>은 전원 측을 땅에 직접 연결하지 않아 첫 번째 지락이 생겨도 큰 고장 전류가 흐르지 않습니다. 1차 지락 시 접촉전압 한계(R<sub>A</sub> × I<sub>d</sub> ≤ 50 V · KEC 211.2.7 2.)를 확보하고, 2차 지락 전에 이상을 알 수 있도록 절연감시장치(IMD) 적용을 권장합니다. (KEC 211.2.7 3.)</div>`);

  const sysPairHtml = pairBox(
    boxPart(`${sec4SysNo}. 접지 계통별 감전 보호 원리 및 적용 기준`, sysBodyHtml), `
    ${_RC0}접지 계통 방식 및 감전 보호 기준표 <span>(KEC 142 · KEC 211.2)</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th style="width:17%;">접지 계통</th><th>감전 보호 방식 및 기준</th><th class="hi-col" style="width:24%;">이번 적용</th></tr></thead>
      <tbody>
        <tr class="${st.sys === "TN" ? "hi-row" : ""}">
          <td><strong>TN-C-S / TN-S</strong></td>
          <td class="tl">전원측 접지와 계통 연결 · 고장 시 과전류차단기 신속 차단 (32A 이하 분기 ${tnLoop && tnLoop.U0 <= 120 ? "0.8초(110V)" : "0.4초"}, 간선 5.0초 이내 · KEC 211.2.5)</td>
          <td class="${st.sys === "TN" ? "hi-cell" : "hi-col"}">${st.sys === "TN" ? (elbOn ? `TN + ${brkName} ${st.rcd}mA` : (tnZsVal != null ? `TN · 고장경로 저항(Z<sub>s</sub>) ≤ ${tnZsVal} Ω` : "TN · 과전류차단기 차단")) : "—"}</td>
        </tr>
        <tr class="${st.sys === "TT" ? "hi-row" : ""}">
          <td><strong>TT 계통</strong></td>
          <td class="tl">독립 접지극 사용 · 누전차단기(ELB) 필수 (접지저항 R<sub>a</sub> × 감도전류 I<sub>Δn</sub> ≤ 50 V · KEC 211.2.6)</td>
          <td class="${st.sys === "TT" ? "hi-cell" : "hi-col"}">${st.sys === "TT" ? `${brkName} ${st.rcd}mA · 접지저항(R<sub>a</sub>) ≤ ${valid ? res.ttLimit : 1666} Ω` : "—"}</td>
        </tr>
        <tr class="${st.sys === "IT" ? "hi-row" : ""}">
          <td><strong>IT 계통</strong></td>
          <td class="tl">비접지·고임피던스 접지 · 절연감시장치(IMD)로 1차 지락 상시 감시 (KEC 211.2.7)</td>
          <td class="${st.sys === "IT" ? "hi-cell" : "hi-col"}">${st.sys === "IT" ? "절연감시장치(IMD) 상시 감시" : "—"}</td>
        </tr>
      </tbody>
    </table>`) +
    (!scOn || !valid || !res.sc
      ? claimBox(boxPart(`${sec4ScNo}. 단락 보호 (차단용량)`, `<div class="rep-eq-why">현재 조건에서는 단락 검토가 미적용 상태입니다. <span class="rk-ref">(KEC 212.5)</span></div>`))
      : (() => {
          const sc = res.sc;
          const isMcb = st.breaker === "mcb";
          const scCap = isMcb ? "I<sub>cn</sub>" : "I<sub>cu</sub>";
          const tr = sc.tr;
          const scIscA = (tr && tr.iscA ? tr.iscA : Math.round(sc.isc * 1000)).toLocaleString();
          const _repUp = getCurrentScUpstream();
          const step1Html = _repUp.active
            ? (() => {
                const vpDisp = _repUp.is1pMain ? "220 V" : `${_repUp.vp.toFixed(1)} V (380 V ÷ √3)`;
                const vpNum = _repUp.vp.toFixed(1);
                const f2 = v => Number(v).toFixed(2);
                const startIntro = _repUp.startMode === "tr" && _repUp.trObj
                  ? `변압기(${_repUp.trObj.kva.toLocaleString()} kVA, %Z ${_repUp.trObj.zPct}%) 2차측 단락전류 ${_repUp.startKa} kA (${_repUp.startA.toLocaleString()} A)`
                  : `출발 지점 직접 입력 단락전류 ${_repUp.startKa} kA (${_repUp.startA.toLocaleString()} A)`;
                const segLines = _repUp.segs.map(sg => {
                  const runExpr = sg.runs > 1 ? ` ÷ ${sg.runs}조` : "";
                  const multExpr = sg.mult === 2 ? " × 2(단상 왕복)" : " × 1(3상 편도)";
                  return `<div class="rep-eq-why" style="margin-top:6px;"><strong>[단계 ${sg.idx}] ${sg.idx}차 앞쪽 간선 (${sg.phase === "1p" ? "단상 2선 왕복" : "3상 편도"} · ${sg.sq} mm²${sg.runs > 1 ? ` × ${sg.runs}조` : ""} · ${sg.len} m) 임피던스 누적</strong> — 전선 1 km당 저항·리액턴스(Ω/km)에 거리(m)를 곱하면 m/km = 10<sup>-3</sup>이 약분되어 곧바로 mΩ 단위가 됩니다.</div>`
                    + `${_EQL}• 간선 저항(ΔR<sub>${sg.idx}</sub>) = ${sg.rKm} Ω/km${runExpr} × ${sg.len} m${multExpr} = <strong>${f2(sg.dR)} mΩ</strong> · 누적 R<sub>${sg.idx}</sub> = ${f2(sg.rPrev)} + ${f2(sg.dR)} = <strong>${f2(sg.rAcc)} mΩ</strong></div>`
                    + `${_EQL}• 간선 리액턴스(ΔX<sub>${sg.idx}</sub>) = 0.096 Ω/km${runExpr} × ${sg.len} m${multExpr} = <strong>${f2(sg.dX)} mΩ</strong> · 누적 X<sub>${sg.idx}</sub> = ${f2(sg.xPrev)} + ${f2(sg.dX)} = <strong>${f2(sg.xAcc)} mΩ</strong></div>`
                    + `${_EQL}• 합성 임피던스(Z<sub>${sg.idx}</sub>) = √(${f2(sg.rAcc)}² + ${f2(sg.xAcc)}²) = <strong>${f2(sg.zAcc)} mΩ</strong> ⇒ 구간 단락전류(I<sub>${sg.idx}</sub>) = ${frac(`${vpNum} V`, `${f2(sg.zAcc)} mΩ`)} = <strong>${sg.ka} kA</strong> <span style="font-size:.76rem;color:#64748b;">(V ÷ mΩ = kA)</span></div>`;
                }).join("");
                const floorNote = _repUp.rawFinalKa < 0.5 ? ` <span style="font-size:.76rem;color:#64748b;">(산출값 ${_repUp.rawFinalKa} kA → 보수 하한 0.50 kA 적용)</span>` : "";
                return `<div class="rep-eq-why"><strong>목적 — 현재 차단기 설치 지점의 최대 단락전류 산정</strong>: 차단기가 전원에서 떨어져 있을수록 앞쪽 간선의 저항(R)과 리액턴스(X)가 단락전류를 줄여 줍니다. 반대로 현재 설계 중인 부하측 전선까지 넣으면 차단용량이 과소 선정되므로, <strong>내 차단기 앞쪽 간선만</strong> 위에서 아래로(Top-Down) 벡터 누적해 설치 지점의 최대 고장전류를 증명합니다.</div>`
                  + `<div class="rep-eq-why" style="margin-top:6px;"><strong>[단계 1] 1차 출발 임피던스(Z<sub>0</sub>) 산출 및 R<sub>0</sub>·X<sub>0</sub> 분해</strong> — ${startIntro}와 상전압 ${vpDisp}로부터 전류를 막는 출발 임피던스를 구한 뒤, X/R = 4 기준으로 가로(저항)와 세로(리액턴스)로 나눕니다.</div>`
                  + `${_EQL}• 출발 임피던스(Z<sub>0</sub>) = ${frac(`${vpNum} V`, `${_repUp.startKa} kA`)} = <strong>${f2(_repUp.z0)} mΩ</strong> <span style="font-size:.76rem;color:#64748b;">(V ÷ kA = mΩ)</span></div>`
                  + `${_EQL}• 성분 분해(X/R = 4): R<sub>0</sub> = ${frac(`${f2(_repUp.z0)} mΩ`, "√(1² + 4²)")} = <strong>${f2(_repUp.r0)} mΩ</strong> · X<sub>0</sub> = 4 × ${f2(_repUp.r0)} mΩ = <strong>${f2(_repUp.x0)} mΩ</strong></div>`
                  + segLines
                  + `<div class="rep-eq-line" style="margin-top:6px;">⇒ <strong>현재 차단기 설치 지점 예상 단락전류(I<sub>단락</sub>) = ${sc.isc} kA (${scIscA} A)</strong>${floorNote} · 단락용량 P<sub>s</sub> = ${sc.ps} MVA</div>`
                  + `<div class="rep-eq-why" style="margin-top:4px;font-size:.76rem;color:#64748b;">※ 적용 기준 및 한계: 구리 도체 20℃ 최소 저항(KS C IEC 60228, 최대 단락전류 보수 기준) · 저압 케이블 공통 리액턴스 X = 0.096 Ω/km(한국 60Hz 환산)${_repUp.used1p ? " · 단상 왕복(×2) 반영" : ""}${_repUp.is3p3w ? " · 3상3선(중성선 없음)은 3상 간선 고정" : ""} · ${_repUp.startMode === "direct" ? "출발점 X/R=4 가정(대용량 변압기 직근은 약 3~5% 여유 권장)" : "변압기 X/R=4 기준"} · 무한대 모선 가정 · 전동기 기여전류 미포함 · 말단 최소 단락전류 트립 검토 별도</div>`;
              })()
            : (tr
              ? `<div class="rep-eq-why">회로가 합선(단락)되었을 때 변압기 2차 측에 순간적으로 흐르는 최대 고장전류(예상 단락전류)를 변압기 용량과 임피던스(%Z)로 산출합니다.</div>
                 ${_EQL}• 변압기 정격전류(I<sub>T</sub>) = ${tr.isSingle ? frac(`${tr.kva.toLocaleString()} × 1,000`, "220 V") : frac(`${tr.kva.toLocaleString()} × 1,000`, "√3 × 380 V")} = <strong>${tr.itA.toLocaleString()} A</strong> (${tr.isSingle ? "단상 220V" : "3상 380V"})</div>
                 ${_EQL}⇒ 예상 단락전류(I<sub>단락</sub>) = ${frac("100", "%Z")} × I<sub>T</sub> = ${frac("100", String(tr.zPct))} × ${tr.itA.toLocaleString()} A = <strong>${scIscA} A (${sc.isc} kA)</strong> · 단락용량 P<sub>s</sub> = ${sc.ps} MVA</div>`
              : `<div class="rep-eq-why">설치점의 예상 단락전류 직접 입력값을 기준으로 차단기 차단 능력을 검토합니다.</div>
                 ${_EQL}⇒ 예상 단락전류(I<sub>단락</sub>) = <strong>${sc.isc} kA (${scIscA} A)</strong> · 단락용량 P<sub>s</sub> = ${sc.ps} MVA</div>`);
          const step2Html = `<div class="rep-eq-why">차단기가 단락 사고 시 파손 없이 고장전류를 안전하게 끊으려면, 차단기 정격 차단용량(${scCap})이 예상 단락전류(I<sub>단락</sub>) 이상이어야 합니다.</div>
               ${_EQL}⇒ 예상 단락전류(<strong>${sc.isc} kA</strong>) ${sc.icuPass ? "≤" : "&gt;"} 차단기 정격 ${scCap}(<strong>${sc.icu} kA</strong>) → <strong style="color:${sc.icuPass ? "#0f5132" : "#991b1c"};">${sc.icuPass ? "적합" : "부적합 (차단용량 상향 또는 백업 보호 필요)"}</strong></div>`;
          const trActiveIdx = tr ? KEC_DATA.trZTable.findIndex(r => tr.kva <= r.maxKva) : -1;
          const trTblHtml = tr ? `
            ${_RC0}변압기 용량별 표준 최소 %Z 기준표 <span>(KS C IEC 60076-5)</span></div>
            <table class="rep-tbl ref">
              <thead><tr><th>변압기 정격용량</th><th>표준 최소 %Z</th><th>국내 실무 참고 범위</th><th class="hi-col">이번 적용</th></tr></thead>
              <tbody>${KEC_DATA.trZTable.map((r, idx) => {
                const on = idx === trActiveIdx;
                return `<tr class="${on ? "hi-row" : ""}">
                  <td class="tl">${r.label}</td>
                  <td class="${on ? "hi-cell" : ""}">${r.minZ.toFixed(1)} %</td>
                  <td class="tl">${r.refRange}</td>
                  <td class="${on ? "hi-cell" : "hi-col"}">${on ? `${tr.kva.toLocaleString()}kVA · %Z ${tr.zPct}%` : "—"}</td>
                </tr>`;
              }).join("")}</tbody>
            </table>` : "";
          const capRatings = isMcb ? [1.5, 3, 4.5, 6, 10] : KEC_DATA.icuRatings;
          const capListHtml = capRatings.map(r => r === sc.icu ? `<strong>${r}</strong>` : r).join(" · ");
          const capRefStd = isMcb ? "KS C IEC 60898-1 · KEC 212.5" : "KS C IEC 60947-2 · KEC 212.5";
          const icuTblHtml = `
            <div class="rep-ref-cap" style="margin-top:${tr ? "8px" : "0"};">차단기 표준 차단용량 기준표 <span>(${capRefStd})</span></div>
            <table class="rep-tbl ref">
              <thead><tr><th>차단기 구분</th><th>표준 차단용량 [kA]</th><th>필요 최소</th><th class="hi-col">이번 적용</th></tr></thead>
              <tbody>
                <tr class="hi-row">
                  <td><strong>${isMcb ? "주택용 MCB (I<sub>cn</sub>)" : "산업용 MCCB (I<sub>cu</sub>)"}</strong></td>
                  <td class="tl">${capListHtml} kA</td>
                  <td>${sc.isc} kA 이상</td>
                  <td class="hi-cell">${sc.icu} kA (${sc.icuPass ? "적합" : "부적합"})</td>
                </tr>
              </tbody>
            </table>`;
          return pairBox(
            boxPart(`${sec4ScNo}. 단락 보호 — (1) 예상 단락전류(I<sub>단락</sub>) 산출`, step1Html) +
            boxPart(`${sec4ScNo}. 단락 보호 — (2) 차단기 차단용량(${scCap}) 적정성 판정`, step2Html),
            trTblHtml + icuTblHtml
          );
        })());

  // 5-0. 고조파 박스 -> 고조파저감계수 기준표 (실제 고조파 15% 초과 시에만 출력)
  const harmApplied = Boolean(harmActive && harmVal !== "0");
  const harmFactorInEq = Boolean(harmApplied && valid && typeof res.hFactor === "number" && res.hFactor !== 1);
  const harmEqLine = harmVal === "20"
    ? `⇒ 현재 조건(<strong>${harmTxt}</strong>)의 적용 계수는 <strong>${valid ? fmtFactor(res.hFactor) : "0.86"} (${hFacPct}%)</strong>입니다.`
    : `⇒ 현재 조건(<strong>${harmVal === "50" ? "제3고조파 45% 초과 (THDi 75% 보수)" : "제3고조파 33~45% (THDi 45% 상한)"}</strong>)은 KEC핸드북 표 H232.5-1에 따라 <strong>중성선 전류(I<sub>N</sub> = 3×THDi×I<sub>B</sub>) 기준 선정 구간</strong>입니다. (${harmVal === "50" ? "중성선 계수 1.00 → I<sub>N</sub> = 2.25×I<sub>B</sub>" : "중성선 계수 0.86 반영 → I<sub>N</sub>/0.86 = 1.57×I<sub>B</sub>"} = <strong>${valid ? res.effectiveIB.toFixed(1) + " A" : "-"}</strong>, 5-1에서 상전류 기준과 병행 검토합니다.)`;
  const harmPairInSec5 = harmApplied ? pairBox(
    boxPart("부하 고조파에 따른 추가 저감 확인",
      `<div class="rep-eq-why">3상 4선식에서 LED·전산·인버터 부하의 제3고조파가 중성선에 모여 발열을 키우므로, 주위온도·회로 수와 함께 고조파 영향을 반영합니다.</div>
       ${_EQL}${harmEqLine}</div>`
    ), `
    ${_RC0}고조파저감계수 기준표 <span>(KEC 231.3.2 · KEC핸드북 표 H232.5-1)</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>제3고조파 함유율 (THDi)</th><th>선정 기준 전류</th><th>고조파저감계수</th><th class="hi-col">이번 적용</th></tr></thead>
      <tbody>
        <tr><td>0 ~ 15% (일반 부하)</td><td>상전류 (I<sub>B</sub>) 기준</td><td>1.00 (저감 없음)</td><td class="hi-col">—</td></tr>
        <tr class="${harmVal === "20" ? "hi-row" : ""}"><td>15 ~ 33% (LED·전산·인버터)</td><td>상전류 (I<sub>B</sub>) 기준</td><td>0.86</td><td class="${harmVal === "20" ? "hi-cell" : "hi-col"}">${harmVal === "20" ? "적용 (×0.86)" : "—"}</td></tr>
        <tr class="${harmVal === "40" ? "hi-row" : ""}"><td>33 ~ 45% (전산·인버터)</td><td>중성선 전류 (I<sub>N</sub> = 3×THDi×I<sub>B</sub>)</td><td>0.86 (중성선 기준)</td><td class="${harmVal === "40" ? "hi-cell" : "hi-col"}">${harmVal === "40" ? `적용 THDi 45% (${valid ? res.effectiveIB.toFixed(1) + "A" : "1.57×IB"})` : "—"}</td></tr>
        <tr class="${harmVal === "50" ? "hi-row" : ""}"><td>45% 초과 (고고조파)</td><td>중성선 전류 (I<sub>N</sub> = 3×THDi×I<sub>B</sub>)</td><td>1.00 (중성선 기준)</td><td class="${harmVal === "50" ? "hi-cell" : "hi-col"}">${harmVal === "50" ? `적용 THDi 75% (${valid ? res.effectiveIB.toFixed(1) + "A" : "2.25×IB"})` : "—"}</td></tr>
      </tbody>
    </table>`
  ) : "";

  // 5-1. 기준 허용전류 역산·굵기 선정·보정 허용전류 박스 -> 허용전류 기준표
  const isYdBrPdf = Boolean(valid && res.cfg && res.cfg.ydBranch);
  const parNVal = (sel && sel.parN) ? sel.parN : (parOn ? Math.max(1, Number(st.parallel) || 1) : 1);
  const effInNum = (valid && res.In) ? Number((res.In * ydI2Scale).toFixed(1)) : 0;
  const reqI0Num = (valid && res.In && res.totalFactor > 0) ? (effInNum / (res.totalFactor * parNVal)) : null;
  const reqI0Val = reqI0Num != null ? reqI0Num.toFixed(1) : "-";
  const fNames = ["주위온도계수", ...(valid && res.isUnderground ? ["토양계수"] : []), "집합감소계수", ...(harmFactorInEq ? ["고조파저감계수"] : [])];
  const fNums  = [valid ? fmtFactor(res.tFactor) : "-", ...(valid && res.isUnderground ? [fmtFactor(res.sFactor)] : []), valid ? fmtFactor(res.gFactor) : "-", ...(harmFactorInEq ? [valid ? fmtFactor(res.hFactor) : "0.86"] : [])];
  const fSymExpr = fNames.join(" × ");
  const fNumExpr = fNums.join(" × ");
  const fTotStr  = valid ? fmtFactor(res.totalFactor) : "-";
  const fSymDen  = parNVal > 1 ? `${fSymExpr} × ${parNVal}병렬` : fSymExpr;
  const fNumDen  = parNVal > 1 ? `${fNumExpr} × ${parNVal}` : fNumExpr;
  const fTotDen  = parNVal > 1 ? `${fTotStr} × ${parNVal}` : fTotStr;
  const inSymTop = isYdBrPdf ? "I<sub>n</sub> / √3" : "I<sub>n</sub>";
  const inNumTop = (valid && res.In) ? `${effInNum} A` : "-";
  const fDetailList = [
    `<strong>주위온도계수(${valid ? fmtFactor(res.tFactor) : "-"})</strong> [${st.temp}℃·${curInsul}]`,
    ...(valid && res.isUnderground ? [`<strong>토양계수(${fmtFactor(res.sFactor)})</strong> [${soilMap[st.soil]}]`] : []),
    `<strong>집합감소계수(${valid ? fmtFactor(res.gFactor) : "-"})</strong> [${rObj.label}·${effCircPdf}회로]`,
    ...(harmFactorInEq ? [`<strong>고조파저감계수(${valid ? fmtFactor(res.hFactor) : "0.86"})</strong> [${harmTxt}]`] : [])
  ].join(", ");

  const ampMinCand = (valid && reqI0Num != null && Array.isArray(res.candidates))
    ? res.candidates.find(c => c.baseA !== null && c.baseA >= reqI0Num - 1e-6)
    : null;
  let ampPickWhyHtml = "";
  if (!sel) {
    ampPickWhyHtml = `아래 기준표의 <strong>${methodLbl}</strong> 열에서 ${reqI0Val} A 이상을 충족하는 표준 규격을 찾지 못해 <strong>선정 불가</strong> 상태입니다.`;
  } else if (sel.baseA == null) {
    ampPickWhyHtml = `선정된 <strong>${sel.size} ㎟</strong>은 현재 공사방법(<strong>${methodLbl}</strong>)의 기준 허용전류표에 지원되지 않는 규격입니다${st.manualSize ? " (수동 지정)" : ""}.`;
  } else if (ampMinCand && sel.size > ampMinCand.size) {
    const upReasons = [];
    if (st.manualSize) upReasons.push("사용자 수동 지정");
    else {
      if (ampMinCand.condFloor === false) upReasons.push(`최소 단면적 기준(${res.minFloor}㎟ · ${KEC_DATA.citations.minSize})`);
      if (ampMinCand.condCo2 === false) upReasons.push("과부하 보호협조(I₂ ≤ 1.45×I_Z)");
      if (ampMinCand.condVd === false) upReasons.push(`전압 강하 허용 한도(${res.maxVdrop}%)`);
      if (ampMinCand.condScThermal === false) upReasons.push(`단락 열적내량(최소 ${res.sc ? res.sc.minSize : "-"}㎟ · 아래 5-2 (3) 단락 열적내량 검증 참조)`);
      if (ampMinCand.condAmpIB === false && res.effectiveIB > res.IB + 0.05) upReasons.push(`고조파 중성선 전류(I_N ${res.effectiveIB.toFixed(1)}A)`);
      if (!upReasons.length) upReasons.push("후행 검증 조건");
    }
    ampPickWhyHtml = `아래 기준표의 <strong>${methodLbl}</strong> 열에서 ${reqI0Val} A 이상을 충족하는 허용전류 최소 규격은 <strong>${ampMinCand.size} ㎟ (${ampMinCand.baseA} A)</strong>이나, <strong>${upReasons.join(" · ")}</strong> 충족을 위해 <strong>${sel.size} ㎟ (기준 허용전류 ${sel.baseA} A)</strong>으로 상향 선정하였습니다.`;
  } else if (ampMinCand && sel.size < ampMinCand.size) {
    ampPickWhyHtml = `아래 기준표의 <strong>${methodLbl}</strong> 열에서 ${reqI0Val} A 이상을 충족하는 최소 규격은 <strong>${ampMinCand.size} ㎟ (${ampMinCand.baseA} A)</strong>이나, 사용자 수동 지정에 따라 <strong>${sel.size} ㎟ (기준 허용전류 ${sel.baseA} A)</strong>을 적용하였습니다.`;
  } else {
    ampPickWhyHtml = `아래 기준표의 <strong>${methodLbl}</strong> 열에서 ${reqI0Val} A 이상을 충족하는 최소 규격은 <strong>${sel.size} ㎟ (기준 허용전류 ${sel.baseA} A)</strong>입니다.`;
  }

  const fAdjWord = (valid && res.totalFactor > 1.0001) ? "보정" : "감소";
  const ampStep3Html = !sel ? "" : (sel.baseA == null
    ? boxPart("5-1. 허용전류 역산 — (3) 선정된 전선의 보정 허용전류(I<sub>Z</sub>) 산정",
        `<div class="rep-eq-why">선정된 ${sel.size} ㎟은 현재 공사방법(${methodLbl}) 기준표에 없는 규격이므로 보정 허용전류(I<sub>Z</sub>)를 산출할 수 없습니다.</div>`)
    : boxPart("5-1. 허용전류 역산 — (3) 선정된 전선의 보정 허용전류(I<sub>Z</sub>) 산정",
        `<div class="rep-eq-why">선정된 ${sel.size} ㎟의 ${sel.baseA} A는 표준 환경 기준값이므로, 여기에 현장 ${fAdjWord}계수${parNVal > 1 ? `와 ${parNVal}병렬` : ""}을 적용해 실제 <strong>${fAdjWord} 후</strong> 허용전류(I<sub>Z</sub>)를 구합니다.</div>
         ${_EQL}⇒ <strong>${fAdjWord} 후</strong> 허용전류(I<sub>Z</sub>) = ${sel.baseA} A × ${fNumExpr}${parNVal > 1 ? ` × ${parNVal}병렬` : ""} = <strong>${Number(sel.IZ).toFixed(1)} A</strong> (${isYdBrPdf ? `분기 기준 차단기 ${effInNum} A` : `차단기 정격 ${res.In} A`} ${effInNum <= Number(sel.IZ) + 1e-6 ? "≤" : ">"} I<sub>Z</sub>${effInNum <= Number(sel.IZ) + 1e-6 ? "" : " · 미달"})</div>`));

  const ampMethods = ["A1", "A2", "B1", "B2", "C", "D1", "D2", "E", "F"];
  const ampMatrix = (KEC_DATA.ampacity[curCond] && KEC_DATA.ampacity[curCond][curInsul]) ? KEC_DATA.ampacity[curCond][curInsul] : KEC_DATA.ampacity[3].XLPE;
  const ampBaseTempLbl = st.zone === "ug" ? "기중 40℃(A1~C·E·F) · 지중 20℃ 원표(D1·D2, KESC 기준)" : "기중 40℃ 기준";
  const ampRefTitle = (valid && res.ampTable && res.ampTable.citation) ? `${res.ampTable.citation} · ${ampBaseTempLbl}` : `KEC핸드북 표 230-1-2-4 · 부록 230-2 · 구리 · ${curInsul} · ${curCond}도체 · ${ampBaseTempLbl}`;
  const ampUg20ConvDiv = KEC_DATA.ug20BaseDiv[curInsul] || 0.93;
  const ampUg20NoteHtml = st.zone === "ug" ? `<div class="rep-note" style="margin-top:4px;font-size:10.5px;color:#475569;">※ 지중 20℃ 원표(KESC Ⅰ 표 240-3) 기준으로 D1·D2 열을 표시하였습니다.</div>` : "";

  const ampPairHtml = pairBox(
    boxPart("5-1. 허용전류 역산 — (1) 필요한 전선 기준 허용전류(I<sub>0</sub>) 계산",
      `<div class="rep-eq-why">먼저 기호 뜻을 짚고 계산합니다. <strong>I<sub>0</sub></strong>는 표준 환경(${st.zone === "ug" ? "지중 20℃ · KESC 기준" : "기중 40℃"})에서 전선이 견디는 원래 허용전류, <strong>I<sub>Z</sub></strong>는 현장 조건을 반영해 ${valid && res.totalFactor > 1.0001 ? "보정된" : "줄어든"} 실제 허용전류입니다. 보정계수는 <strong>k<sub>t</sub></strong>(주위온도), <strong>k<sub>g</sub></strong>(다회로 집합)${st.zone === "ug" ? ", <strong>k<sub>s</sub></strong>(토양 열저항)" : ""}${harmActive ? ", <strong>k<sub>h</sub></strong>(제3고조파)를" : "을"} 뜻합니다. ${fAdjWord} 전 허용전류(I<sub>0</sub>)에 이 계수들${parNVal > 1 ? `과 ${parNVal}병렬` : ""}을 곱한 값이 최소한 ${isYdBrPdf ? `Y-Δ 6선 분기(58%) 기준 차단기 정격(${effInNum} A)` : `차단기 정격전류(I<sub>n</sub> = ${valid && res.In ? res.In + " A" : "-"})`} 이상이어야 합니다.${valid && res.effectiveIB > res.IB + 0.05 ? `<br>• <strong>제3고조파 중성선 기준 병행</strong>: 중성선 전류(I<sub>N</sub> = 3×THDi×I<sub>B</sub>)에 표 H232.5-1 계수를 반영한 필요전류(${harmVal === "50" ? "THDi 75% → 2.25×I<sub>B</sub>" : "THDi 45% ÷ 0.86 → 1.57×I<sub>B</sub>"}) = <strong>${res.effectiveIB.toFixed(1)} A</strong>도 보정 허용전류(I<sub>Z</sub>)가 함께 충족해야 하므로, I<sub>n</sub>과 중성선 필요전류 중 더 큰 값을 기준으로 전선 굵기를 확정합니다.` : ""}</div>
       ${_EQL}적용 계수 ${fDetailList} → <strong>종합 ${fTotStr}</strong>${parNVal > 1 ? ` · <strong>${parNVal}병렬</strong>` : ""}</div>
       ${_EQL}${isYdBrPdf ? "분기 차단기 정격(I<sub>n</sub>/√3)" : "차단기 정격전류(I<sub>n</sub>)"} ≤ ${fAdjWord} 전 허용전류(I<sub>0</sub>) × (${fSymDen})</div>
       <div class="rep-eq-why" style="margin-top:3px;">그러므로 ${parNVal > 1 ? "전선 1가닥당 " : ""}${fAdjWord} 전 필요한 허용전류(I<sub>0</sub>)는 다음과 같습니다.</div>
       ${_EQL}⇒ ${frac(inSymTop, fSymDen)} = ${frac(inNumTop, fNumDen)} = ${frac(inNumTop, fTotDen)} = <strong>${reqI0Val} A ≤ I<sub>0</sub></strong></div>${valid && res.effectiveIB > res.IB + 0.05 && res.totalFactor > 0 ? `${_EQL}⇒ 고조파 중성선 기준 필요 허용전류(I<sub>0,N</sub>) ≥ ${frac("I<sub>N</sub>", fSymDen)} = ${frac(`${res.effectiveIB.toFixed(1)} A`, fNumDen)} = <strong>${(res.effectiveIB / (res.totalFactor * parNVal)).toFixed(1)} A</strong></div>` : ""}`
    ) +
    boxPart("5-1. 허용전류 역산 — (2) 전선 굵기 선정 (기준 허용전류표 대조)",
      `<div class="rep-eq-why">${ampPickWhyHtml}</div>`
    ) +
    ampStep3Html, `
    ${_RC0}공사방법에 따른 허용전류 기준표 <span>(${ampRefTitle})</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>단면적(㎟)</th>${ampMethods.map(m => `<th class="${m === curMethod ? "hi-col" : ""}">${m}</th>`).join("")}</tr></thead>
      <tbody>${KEC_DATA.sizes.map(sz => {
        const rowObj = ampMatrix[sz] || {};
        const isSelSz = Boolean(sel && sel.size === sz);
        return `<tr class="${isSelSz ? "hi-row" : ""}">
          <td><strong>${sz}</strong></td>
          ${ampMethods.map(m => {
            const rawV = rowObj[m];
            const dispV = (rawV != null && st.zone === "ug" && ug20On && (m === "D1" || m === "D2")) ? Math.round(rawV / ampUg20ConvDiv) : rawV;
            return `<td class="${m === curMethod ? (isSelSz ? "hi-cell" : "hi-col") : ""}">${dispV != null ? dispV : "—"}</td>`;
          }).join("")}
        </tr>`;
      }).join("")}
      </tbody>
    </table>${ampUg20NoteHtml}`);

  // 5-2. 보호협조 박스 -> 다중 관문 판정표
  const convTimeShort = (valid && res.In && res.In <= 63) ? "1시간" : "2시간";
  const convTimeNote = (valid && res.In && res.In <= 63) ? "정격 63A 이하" : "정격 63A 초과";
  const co1Pass = Boolean(sel && sel.condCo1 !== false);
  const co2Pass = Boolean(sel && sel.condCo2 !== false);
  const vdPass = Boolean(sel && sel.condVd !== false);
  const scThermPass = Boolean(valid && res.sc && res.sc.thermalPass);
  const brIBPdf = valid ? Number((res.IB * ydI2Scale).toFixed(1)) : 0;
  const brInPdf = valid ? Number((res.In * ydI2Scale).toFixed(1)) : 0;
  const izNumPdf = (sel && sel.IZ != null) ? Number(sel.IZ) : null;
  const izStrPdf = izNumPdf != null ? izNumPdf.toFixed(1) + " A" : "-";
  const s1Pdf = (valid && res.IB <= res.In + 1e-6) ? "≤" : ">";
  const s2Pdf = (valid && izNumPdf != null && brInPdf <= izNumPdf + 1e-6) ? "≤" : ">";
  const co2SignPdf = co2Pass ? "≤" : ">";
  const scSignPdf = scThermPass ? "≤" : ">";
  const gateRowsPdf = (valid && sel) ? `
    <tr>
      <td>상시 보호협조</td>
      <td class="tl">부하 ≤ 차단기 ≤ 전선 (I<sub>B</sub> ≤ I<sub>n</sub> ≤ I<sub>Z</sub>${isYdBrPdf ? ", Y-Δ 58%" : ""})</td>
      <td>${isYdBrPdf ? brIBPdf : res.IB.toFixed(1)}A ${s1Pdf} ${isYdBrPdf ? brInPdf : res.In}A ${s2Pdf} ${izNumPdf != null ? izNumPdf.toFixed(1) + "A" : "-"}</td>
      <td class="${co1Pass ? "rep-pass-ok hi-col" : "rep-pass-no"}">${co1Pass ? "적합" : "부적합"}</td>
    </tr>
    <tr>
      <td>과부하 보호협조</td>
      <td class="tl">규약동작전류 ≤ 차단 전 피복 허용 한계 (I<sub>2</sub> ≤ 1.45 × I<sub>Z</sub>)</td>
      <td>${i2Val}A ${co2SignPdf} ${izLim != null ? izLim + "A" : "-"}</td>
      <td class="${co2Pass ? "rep-pass-ok hi-col" : "rep-pass-no"}">${co2Pass ? "적합" : "부적합"}</td>
    </tr>
    ${scOn && res.sc ? `
    <tr>
      <td>단락 열적내량</td>
      <td class="tl">단락 시 전선이 녹지 않는 최소 단면적 (I√t / k ≤ A, k=${res.sc.k})</td>
      <td>${res.sc.minSize || "-"}㎟ ${scSignPdf} ${sel.size}㎟${sel.parN > 1 ? ` ×${sel.parN} (합계 ${sel.size * sel.parN}㎟)` : ""}</td>
      <td class="${scThermPass ? "rep-pass-ok hi-col" : "rep-pass-no"}">${scThermPass ? "적합" : "미달"}</td>
    </tr>` : ""}` : `<tr><td colspan="4" style="color:#991b1c;">현재 조건에서는 표준 규격 내 전선 판정이 어렵습니다. (${getCalcFailHint(res)})</td></tr>`;

  const coordPairHtml = pairBox(
    (valid && sel) ? (
    boxPart("5-2. 보호협조 검증 — (1) 상시 통전 보호협조",
      `<div class="rep-eq-why">정상 운전 중 차단기가 떨어지지 않고, 전선도 차단기 정격 이상을 견뎌야 합니다.${isYdBrPdf ? " (Y-Δ 6선 분기 구간은 상전류의 58% 기준으로 검토)" : ""}</div>
       ${_EQL}⇒ ${isYdBrPdf ? `분기 부하전류(${brIBPdf} A)` : `부하 전류(${res.IB.toFixed(1)} A)`} ${s1Pdf} ${isYdBrPdf ? `분기 기준 차단기(${brInPdf} A)` : `차단기 정격(${res.In} A)`} ${s2Pdf} <strong>감소 후</strong> 전선 허용전류(${izStrPdf})</div>
       ${!co1Pass ? `<div class="rep-eq-next" style="color:#991b1c;">→ 상시 보호협조 기준에 미달하므로 차단기 정격 또는 전선 굵기 조정이 필요합니다.</div>` : ""}`
    ) +
    boxPart("5-2. 보호협조 검증 — (2) 과부하 차단 보호협조 (전선이 타기 전에 차단기가 먼저 끊는가)",
      `<div class="rep-eq-why"><strong>같은 ${convTimeShort}</strong>(${convTimeNote})이 주어졌을 때, 전선이 버티는 전류가 차단기가 떨어지는 전류보다 커야 안전합니다.</div>
       ${_EQL}차단기는 ${isYdBrPdf ? `분기 기준 정격(${brInPdf} A)` : `정격전류(${res.In} A)`}의 <strong>${brkMultNum}배</strong>인 <strong>${i2Val} A</strong>가 흐르면 <strong>같은 ${convTimeShort}</strong> 안에 확실히 끊어줍니다.</div>
       ${_EQL}전선은 <strong>감소 후</strong> 전선 허용전류(${izStrPdf})의 <strong>1.45배</strong>인 <strong>${izLim != null ? izLim + " A" : "-"}</strong>까지 <strong>같은 ${convTimeShort}</strong> 동안 피복 손상 없이 버틸 수 있습니다.</div>
       ${_EQL}⇒ 차단기 차단 전류(<strong>${i2Val} A</strong>) ${co2SignPdf} 전선 버팀 한계(<strong>${izLim != null ? izLim + " A" : "-"}</strong>)</div>
       ${co2Pass
         ? `${_EQN}→ 전선이 타기 전에 차단기가 먼저 회로를 끊어줍니다.</div>`
         : `<div class="rep-eq-next" style="color:#991b1c;">→ 차단기 동작 전류가 전선 버팀 한계를 초과하므로 전선 굵기 상향 또는 차단기 조정이 필요합니다.</div>`}`
    ) +
    (scOn && res.sc ? (() => {
      const sc = res.sc;
      const scIscA = Math.round(sc.isc * 1000);
      const scIscAFmt = scIscA.toLocaleString();
      const effArea = sel.size * (sel.parN || 1);
      const attackM = ((scIscA * scIscA * sc.time) / 1e6);
      const defenseM = ((sc.k * effArea) * (sc.k * effArea)) / 1e6;
      const fmtE6 = v => v >= 100 ? v.toFixed(0) : (v >= 1 ? v.toFixed(1) : (v >= 0.01 ? v.toFixed(3) : v.toFixed(4)));
      const attackStr = fmtE6(attackM);
      const defenseStr = fmtE6(defenseM);
      const insLbl = res.cable && res.cable.insulation === "PVC" ? "PVC 절연 70℃" : "XLPE/EPR 절연 90℃";
      return boxPart("5-2. 보호협조 검증 — (3) 단락 열적내량 검증 (단락 순간 전선이 녹지 않는가)",
        `<div class="rep-eq-why">단락 사고가 끊어지는 짧은 시간(<strong>${sc.time}초</strong>) 동안 발생하는 줄열(I<sub>단락</sub><sup>2</sup>·t)을 전선 피복이 녹지 않고 흡수(k<sup>2</sup>·S<sup>2</sup>)할 수 있어야 합니다. (구리 ${insLbl} · 계수 <strong>k = ${sc.k}</strong>)</div>
         ${_EQL}• 발생 열량(I<sub>단락</sub><sup>2</sup>·t) = ${scIscAFmt}<sup>2</sup> × ${sc.time} = <strong>${attackStr} × 10<sup>6</sup> A<sup>2</sup>·s</strong> &nbsp;vs&nbsp; 전선 허용 열량(k<sup>2</sup>·S<sup>2</sup>) = ${sc.k}<sup>2</sup> × ${effArea}<sup>2</sup> = <strong>${defenseStr} × 10<sup>6</sup> A<sup>2</sup>·s</strong></div>
         ${_EQL}⇒ 최소 요구 단면적 S<sub>min</sub> = ${frac(`${scIscAFmt} × √${sc.time}`, String(sc.k))} = <strong>${sc.minSize} ㎟</strong> ${scThermPass ? "≤" : "&gt;"} 선정 전선 <strong>${sel.size} ㎟${sel.parN > 1 ? ` × ${sel.parN}병렬 (${effArea}㎟)` : ""}</strong></div>
         ${scThermPass
           ? `${_EQN}→ 단락 차단 시간(${sc.time}초) 동안 전선 절연 피복의 열적 손상 없이 견딜 수 있습니다.</div>`
           : `<div class="rep-eq-next" style="color:#991b1c;">→ 단락 열적내량 최소 단면적에 미달하므로 전선 굵기 상향 또는 차단시간 단축(한류형 차단기)이 필요합니다.</div>`}`
      );
    })() : "")) : "", `
    ${_RC0}보호협조 판정표 <span>(KEC 212.4.1${scOn && res.sc ? " · KEC 212.5" : ""}${sel ? " · " + cabInfo[2] + " " + sel.size + "㎟ 기준" : " · 판정 불가"})</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>검증 항목</th><th>판단 기준 (충족 요건)</th><th>계산 결과</th><th class="hi-col">판정</th></tr></thead>
      <tbody>${gateRowsPdf}</tbody>
    </table>${scOn && valid && res.sc ? `
    ${_RC8}구리 도체 · 절연체별 단락 계수 k 기준표 <span>(KEC 212.5 · 표 212.5-1)</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>구리 도체 · 절연체 구분</th><th>초기 → 최종 온도</th><th>단락 계수 k</th><th class="hi-col">이번 적용</th></tr></thead>
      <tbody>
        <tr class="${res.cable.insulation === "XLPE" ? "hi-row" : ""}">
          <td class="tl"><strong>구리 · XLPE / EPR 절연</strong></td>
          <td>90℃ → 250℃</td>
          <td class="${res.cable.insulation === "XLPE" ? "hi-cell" : ""}">143</td>
          <td class="${res.cable.insulation === "XLPE" ? "hi-cell" : "hi-col"}">${res.cable.insulation === "XLPE" ? `k = 143 · S<sub>min</sub> ${res.sc.minSize}㎟` : "—"}</td>
        </tr>
        <tr class="${res.cable.insulation === "PVC" ? "hi-row" : ""}">
          <td class="tl"><strong>구리 · PVC 절연 (300㎟ 이하)</strong></td>
          <td>70℃ → 160℃</td>
          <td class="${res.cable.insulation === "PVC" ? "hi-cell" : ""}">115</td>
          <td class="${res.cable.insulation === "PVC" ? "hi-cell" : "hi-col"}">${res.cable.insulation === "PVC" ? `k = 115 · S<sub>min</sub> ${res.sc.minSize}㎟` : "—"}</td>
        </tr>
      </tbody>
    </table>` : ""}`);

  // 5-3. 전압 강하 박스 -> 배전 방식별 계산식표 / 허용 한도 박스 -> 허용 기준표
  const vdCoeff = (valid && res.vrule && res.vrule.coeff != null) ? res.vrule.coeff : 17.8;
  const vdImpK  = (valid && res.vrule && res.vrule.k != null) ? res.vrule.k : 1;
  const vdVbase = (valid && res.vrule && res.vrule.baseV != null) ? res.vrule.baseV : 220;
  const vdPhaseNote = st.phase === "three4w" ? "한 상(상전압 220V)" : (st.phase === "single3w" ? "한 상(상전압 110V)" : (st.phase === "three3w" ? "선간전압(380V)" : "단상(220V)"));
  const vdVoltStr = (valid && sel && sel.eV != null) ? Number(sel.eV).toFixed(2) + " V" : "-";
  const vdLocalPctStr = (valid && sel && sel.ePct != null) ? Number(sel.ePct).toFixed(2) + "%" : "-";
  const vdPctStr  = (valid && sel && sel.totalVdPct != null) ? Number(sel.totalVdPct).toFixed(2) + "%" : "-";
  const parDiv = parOn ? Number(st.parallel || 1) : 1;
  const vdIBShow = valid ? (isYdBrPdf ? brIBPdf.toFixed(1) : res.IB.toFixed(1)) + " A" : "-";
  const vdSignPdf = vdPass ? "≤" : ">";
  const vdEqLine = (st.vdMode === "impedance" && valid && sel && sel.R != null)
    ? `e = ${frac(`${vdImpK} × I<sub>B</sub> × L × (R·cosθ + X·sinθ)`, parDiv > 1 ? `1,000 × ${parDiv}병렬` : "1,000")} = ${frac(`${vdImpK} × ${vdIBShow} × ${st.len} m × (${sel.R}×${res.pf.toFixed(2)} + ${sel.X}×${res.sinPhi.toFixed(2)})`, parDiv > 1 ? `1,000 × ${parDiv}` : "1,000")} = <strong>${vdVoltStr}</strong>`
    : `e = ${frac(`${vdCoeff} × L [m] × I<sub>B</sub> [A]`, parDiv > 1 ? `1,000 × S [㎟] × ${parDiv}병렬` : "1,000 × S [㎟]")} = ${frac(`${vdCoeff} × ${st.len} m × ${vdIBShow}`, parDiv > 1 ? `1,000 × ${sel ? sel.size + " ㎟" : "-"} × ${parDiv}` : `1,000 × ${sel ? sel.size + " ㎟" : "-"}`)} = <strong>${vdVoltStr}</strong>`;

  const vdFormulaRows = [
    { key: "single2w", label: "단상 2선식", eq: `e = ${frac("35.6 × L × I<sub>B</sub>", "1,000 × S")}`, base: "220 V" },
    { key: "single3w", label: "단상 3선식", eq: `e = ${frac("17.8 × L × I<sub>B</sub>", "1,000 × S")}`, base: "110 V (상전압)" },
    { key: "three3w",  label: "3상 3선식",  eq: `e = ${frac("30.8 × L × I<sub>B</sub>", "1,000 × S")}`, base: "380 V (선간)" },
    { key: "three4w",  label: "3상 4선식",  eq: `e = ${frac("17.8 × L × I<sub>B</sub>", "1,000 × S")}`, base: "220 V (한 상)" }
  ];
  const isLightLoad = st.load === "light";
  const baseMaxVd = st.supply === "HV" ? (isLightLoad ? 6.0 : 8.0) : (isLightLoad ? 3.0 : 5.0);
  const lenNumPdf = Number(st.len) || 0;
  const extraVdPdf = lenNumPdf > 100 ? Math.min(0.5, Number(((lenNumPdf - 100) * 0.005).toFixed(3))) : 0;
  const vdLimitExplainLine = lenNumPdf > 100
    ? `⇒ 현재 <strong>${st.supply === "HV" ? "고압 이상 수전" : "저압 수전"} · ${isLightLoad ? "조명" : "동력·기타"}</strong> 기본 한도(${baseMaxVd.toFixed(1)}%)에 100m 초과분(${lenNumPdf - 100}m × 0.005%/m = +${extraVdPdf}%, 최대 +0.5%)을 가산한 허용 한도는 <strong>${valid ? res.maxVdrop : "-"}%</strong>입니다.`
    : `⇒ 현재 <strong>${st.supply === "HV" ? "고압 이상 수전" : "저압 수전"} · ${isLightLoad ? "조명" : "동력·기타"}</strong> 조건의 허용 한도는 <strong>${valid ? res.maxVdrop : "-"}%</strong>입니다.`;
  const vdPairHtml = claimBox(
    boxPart("5-3. 전압 강하 검증 — (1) 수전 방식 · 부하 용도별 전압 강하 허용 한도 확인 (판단 기준)",
      `<div class="rep-eq-why">먼저 건물의 수전 방식과 부하 종류(조명 / 동력·기타)에 따라 허용되는 최대 전압 강하 한도를 확인합니다.${lenNumPdf > 100 ? " 배선 길이가 100m를 초과하면 1m당 0.005%(최대 0.5%)를 가산합니다." : ""}</div>
       ${_EQL}${vdLimitExplainLine}</div>
       ${_RC8}수전 방식 · 부하별 전압 강하 허용 기준표 <span>(KEC 232.3.9 표 232.3-1)</span></div>
       <table class="rep-tbl ref">
         <thead><tr><th>수전 방식</th><th class="${isLightLoad ? "hi-col" : ""}">조명 (전등)</th><th class="${!isLightLoad ? "hi-col" : ""}">동력 · 기타</th></tr></thead>
         <tbody>
           <tr class="${st.supply === "LV" ? "hi-row" : ""}">
             <td class="tl"><strong>저압 수전 (380/220V 계통)</strong></td>
             <td class="${isLightLoad ? (st.supply === "LV" ? "hi-cell" : "hi-col") : ""}">3.0 %</td>
             <td class="${!isLightLoad ? (st.supply === "LV" ? "hi-cell" : "hi-col") : ""}">5.0 %</td>
           </tr>
           <tr class="${st.supply === "HV" ? "hi-row" : ""}">
             <td class="tl"><strong>고압 이상 수전 (3.3kV 이상)</strong></td>
             <td class="${isLightLoad ? (st.supply === "HV" ? "hi-cell" : "hi-col") : ""}">6.0 %</td>
             <td class="${!isLightLoad ? (st.supply === "HV" ? "hi-cell" : "hi-col") : ""}">8.0 %</td>
           </tr>
         </tbody>
       </table>`
    ) +
    boxPart("5-3. 전압 강하 검증 — (2) 배전 방식별 공식 적용 및 전압 강하(e) 산출",
      `<div class="rep-eq-why">${phMap[st.phase]}에서는 <strong>${vdPhaseNote}</strong> 기준으로 전압 강하(<strong>e</strong>, 단자에서 떨어지는 전압 V)를 구합니다.${isYdBrPdf ? " (Y-Δ 6선 분기 58% 전류 적용)" : ""}<br>
       ${st.vdMode === "impedance" && valid && sel && sel.R != null
         ? `• 기호 뜻: <strong>K</strong>는 배전방식 계수(단상 2 · 3상 3선 √3 · 3상 4선 1), <strong>I<sub>B</sub></strong>는 설계전류(A), <strong>L</strong>은 편도 전선 길이(m), <strong>R</strong>은 전선 교류저항(${sel.R} Ω/km), <strong>X</strong>는 리액턴스(${sel.X} Ω/km), <strong>cosθ</strong>는 역률(${res.pf.toFixed(2)}), <strong>sinθ</strong>는 무효율(${res.sinPhi.toFixed(2)})입니다.`
         : `• 기호 뜻: <strong>L</strong>은 편도 전선 길이(m), <strong>I<sub>B</sub></strong>는 설계전류(A), <strong>S</strong>는 전선 공칭단면적(㎟)입니다. 공식의 상수(17.8 · 30.8 · 35.6)는 구리 고유저항(0.0178 Ω·㎟/m)에 배전방식별 왕복 배수(1배 · √3배 · 2배)를 곱한 값입니다.`}</div>
       ${_EQL}${vdEqLine}</div>
       ${st.vdMode === "impedance" && valid && sel && sel.R != null
         ? `${_RC8}배전 방식별 전압 강하 일반식(임피던스식) 적용표 <span>(KEC 232.3.9 · KS C IEC 60364-5-52 부속서 G · 선정 ${sel.size}㎟ 기준 R = ${sel.R} Ω/km, X = ${sel.X} Ω/km)</span></div>
       <table class="rep-tbl ref">
         <thead><tr><th>배전 방식</th><th>임피던스 일반식</th><th>계수 K</th><th>기준 전압</th><th class="hi-col">이번 적용</th></tr></thead>
         <tbody>${[
           { key: "single2w", label: "단상 2선식", k: "2", eq: `e = ${frac("2 × I<sub>B</sub> × L × (R·cosθ + X·sinθ)", "1,000")}`, base: "220 V" },
           { key: "single3w", label: "단상 3선식", k: "1", eq: `e = ${frac("1 × I<sub>B</sub> × L × (R·cosθ + X·sinθ)", "1,000")}`, base: "110 V (상전압)" },
           { key: "three3w",  label: "3상 3선식",  k: "√3 (1.732)", eq: `e = ${frac("√3 × I<sub>B</sub> × L × (R·cosθ + X·sinθ)", "1,000")}`, base: "380 V (선간)" },
           { key: "three4w",  label: "3상 4선식",  k: "1", eq: `e = ${frac("1 × I<sub>B</sub> × L × (R·cosθ + X·sinθ)", "1,000")}`, base: "220 V (한 상)" }
         ].map(vr => `
           <tr class="${vr.key === st.phase ? "hi-row" : ""}">
             <td><strong>${vr.label}</strong></td>
             <td>${vr.eq}</td>
             <td>${vr.k}</td>
             <td>${vr.base}</td>
             <td class="${vr.key === st.phase ? "hi-cell" : "hi-col"}">${vr.key === st.phase ? `적용 (${vdVoltStr})` : "—"}</td>
           </tr>`).join("")}
         </tbody>
       </table>`
         : `${_RC8}배전 방식별 전압 강하 간략 계산식표 <span>(KEC 232.3.9 · KEC핸드북 · 구리 도체 기준)</span></div>
       <table class="rep-tbl ref">
         <thead><tr><th>배전 방식</th><th>간략 계산식</th><th>기준 전압</th><th class="hi-col">이번 적용</th></tr></thead>
         <tbody>${vdFormulaRows.map(vr => `
           <tr class="${vr.key === st.phase ? "hi-row" : ""}">
             <td><strong>${vr.label}</strong></td>
             <td>${vr.eq}</td>
             <td>${vr.base}</td>
             <td class="${vr.key === st.phase ? "hi-cell" : "hi-col"}">${vr.key === st.phase ? `적용 (${vdVoltStr})` : "—"}</td>
           </tr>`).join("")}
         </tbody>
       </table>`}`
    ) +
    boxPart("5-3. 전압 강하 검증 — (3) 전압 강하율(%) 최종 판정",
      `<div class="rep-eq-why">산출된 전압 강하(${vdVoltStr})를 기준 전압(${vdVbase} V) 대비 백분율로 환산하여, 위 1)의 허용 한도(${valid ? res.maxVdrop : "-"}%)와 비교합니다.</div>
       ${_EQL}⇒ 전압 강하율 = ${frac(vdVoltStr, `${vdVbase} V`)} × 100 = <strong>${vdLocalPctStr}</strong>${valid && res.upVdrop > 0 ? ` + 전단 ${res.upVdrop}% = <strong>${vdPctStr}</strong>` : ""} ${vdSignPdf} <strong>${valid ? res.maxVdrop : "-"}%</strong></div>
       ${vdPass
         ? `${_EQN}→ 허용 한도(${valid ? res.maxVdrop : "-"}%) 이내로 부하 말단의 정상 운전 전압이 확보됩니다.</div>`
         : `<div class="rep-eq-next" style="color:#991b1c;">→ 허용 한도(${valid ? res.maxVdrop : "-"}%)를 초과하므로 전선 굵기 상향 또는 병렬 포설이 필요합니다.</div>`}`
    )
  );

  // 5-4. 앞뒤 굵기 비교 박스 -> 앞뒤 굵기 비교표
  let candPairHtml = "";
  if (valid && Array.isArray(res.candidates) && res.candidates.length) {
    const selIdx = sel ? res.candidates.findIndex(c => c.size === sel.size) : -1;
    const rows = res.candidates.filter((c, idx) => {
      if (selIdx === -1) return idx < 6 || idx >= res.candidates.length - 2;
      return idx >= Math.max(0, selIdx - 2) && idx <= Math.min(res.candidates.length - 1, selIdx + 2);
    });
    candPairHtml = pairBox(
      boxPart("5-4. 앞뒤 굵기 비교 — (1) 앞뒤 굵기 비교 및 선정 이유",
        `<div class="rep-eq-why">선정된 굵기 바로 아래 규격이 왜 부족한지, 한 단계 위 규격과는 어떤 차이가 있는지 나란히 비교하여 확인합니다.</div>`
      ) +
      boxPart("5-4. 앞뒤 굵기 비교 — (2) 최종 전선 규격 확정",
        `${_EQL}⇒ ${sel ? (res.calcPass ? `위 모든 관문을 충족한 <strong>${wireSpecOnly}</strong>${parOn ? ` (${st.parallel}병렬 포설)` : ""}${st.manualSize ? " (수동 지정)" : ""}${koJosa(wireSpecOnly, "으로/로")} 확정하였습니다. <span class="rk-ref">(KEC 212.4.1 · 232.3.9)</span>` : `현재 적용 규격은 <strong>${wireSpecOnly}</strong>${parOn ? ` (${st.parallel}병렬 포설)` : ""}${st.manualSize ? " (수동 지정)" : ""}이나, 일부 검증 기준에 미달하여 규격 또는 조건 조정이 필요합니다.`) : "현재 조건에서는 표준 규격 내 전선 선정이 어려워 조건 조정이 필요합니다."}</div>
         ${!scOn ? `<div class="rep-eq-why" style="margin-top:3px;">단락 열적내량 검토는 현재 조건에서 미적용 상태입니다.</div>` : ""}`
      ), `
      ${_RC0}앞뒤 굵기 비교표 <span>(왜 ${sel ? sel.size + "㎟" : "이 굵기"}를 선택했는가 · KEC 212.4.1 · 232.3.9)</span></div>
      <table class="rep-tbl ref cand-cmp">
        <thead><tr><th class="hi-col">규격(㎟)</th><th>기준 허용(A)</th><th>보정 I<sub>Z</sub>(A)</th><th>보호협조</th><th>전압 강하(%)</th><th class="hi-col">검토 결과</th></tr></thead>
        <tbody>${rows.map(c => {
          const isSel = sel && c.size === sel.size;
          const vdStr = c.totalVdPct != null ? Number(c.totalVdPct).toFixed(2) + "%" : "-";
          const coOk = c.condAmpIB !== false && c.condCo1 !== false && c.condCo2 !== false;
          return `<tr class="${isSel ? "hi-row" : ""}">
            <td class="${isSel ? "hi-cell" : "hi-col"}"><strong>${c.size}㎟</strong></td>
            <td>${c.baseA != null ? c.baseA : "-"}</td>
            <td>${c.IZ != null ? Number(c.IZ).toFixed(1) : "-"}</td>
            <td>${coOk ? "충족" : "미달"}</td>
            <td>${vdStr}</td>
            <td class="${isSel ? "hi-cell" : "hi-col"}">${isSel ? (c.pass ? "선정" : "수동 지정(미달)") : (c.pass ? "가능 (상위 규격)" : (c.dropReason ? c.dropReason.replace(/최소단면적 미달\(([^)]+)\)/, `최소단면적 미달($1 · ${KEC_DATA.citations.minSize})`) : "제외"))}</td>
          </tr>`;
        }).join("")}</tbody>
      </table>`);
  }

  // 6-1. 보호도체(PE) 박스 -> PE 기준표
  const selSzNum = sel ? Number(sel.size) : 0;
  const peEffS = parOn ? selSzNum * Number(st.parallel || 1) : selSzNum;
  const peBand = peEffS <= 16 ? 1 : (peEffS <= 35 ? 2 : 3);
  const peSrcTxt = sel ? (parOn ? `상도체 ${sel.size}㎟ (${st.parallel}병렬 합산 ${peEffS}㎟)` : `상도체 ${sel.size}㎟`) : "상도체 -";
  const peRowTxt = sel ? (parOn ? `${st.parallel}×${sel.size}=${peEffS}㎟ 합산 → ${peSz}` : `상도체 ${sel.size}㎟ → ${peSz}`) : "—";
  const pePairHtml = pairBox(
    boxPart("상도체 굵기에 따른 보호도체(PE) 단면적 결정",
      `<div class="rep-eq-why">지락 사고 시 고장 전류가 안전하게 흐를 수 있도록, 확정된 상도체 굵기(<strong>${sel ? (parOn ? `${sel.size}㎟ × ${st.parallel}병렬 = 합산 ${peEffS}㎟` : `${sel.size}㎟`) : "-"}</strong>)에 맞춰 보호도체(PE) 최소 단면적을 정합니다.</div>
       ${_EQL}⇒ ${peSrcTxt} 기준 → <strong>${peSz}</strong> 적용${peUnprotOn ? " (관 외 단독노출 최소 4㎟ 기준 반영)" : ""}</div>`
    ), `
    ${_RC0}보호도체(PE) 최소 단면적 기준표 <span>(KEC 142.3.2 표 142.3-1)</span></div>
    <table class="rep-tbl ref">
      <thead><tr><th>상도체 단면적 (S)</th><th>보호도체(PE) 최소 기준</th><th class="hi-col">이번 적용</th></tr></thead>
      <tbody>
        <tr class="${peBand === 1 ? "hi-row" : ""}"><td>S ≤ 16 ㎟</td><td>상도체와 같은 굵기 (S)</td><td class="${peBand === 1 ? "hi-cell" : "hi-col"}">${peBand === 1 && sel ? peRowTxt : "—"}</td></tr>
        <tr class="${peBand === 2 ? "hi-row" : ""}"><td>16 &lt; S ≤ 35 ㎟</td><td>16 ㎟</td><td class="${peBand === 2 ? "hi-cell" : "hi-col"}">${peBand === 2 && sel ? peRowTxt : "—"}</td></tr>
        <tr class="${peBand === 3 ? "hi-row" : ""}"><td>35 ㎟ &lt; S</td><td>상도체 절반 (S ÷ 2 · 표준 규격 올림)</td><td class="${peBand === 3 ? "hi-cell" : "hi-col"}">${peBand === 3 && sel ? peRowTxt : "—"}</td></tr>
      </tbody>
    </table>`);

  // 6-2. 배관 점유율 / 포설 규격 박스 + 전 공법 근거표 (전선관 9종 · 금속덕트 · 케이블트레이 · 직접매설/직접고정)
  let pipeBoxHtml = "";
  const activeCondKey = (res.conduitRec && res.conduitRec.conduitKey) || st.conduit;
  if (valid && res.conduitRec && res.conduitRec.usesConduit && KEC_DATA.conduits[activeCondKey]) {
    const cObj = KEC_DATA.conduits[activeCondKey];
    const cSizes = Array.isArray(cObj.sizes) ? cObj.sizes : [];
    const wireAreaVal = Number(res.conduitRec.wireArea || 0);
    const fillLimStr = res.conduitRec.fillRule || "점유율 기준";
    const isPickedConduit = c => Boolean(
      (res.conduitRec.pickCode != null && c.code === res.conduitRec.pickCode)
      || (c.fieldLabel && res.conduitRec.spec === c.fieldLabel)
      || (c.stdLabel && res.conduitRec.stdSpec && res.conduitRec.stdSpec.endsWith(" " + c.stdLabel))
    );
    const pickIdx = cSizes.findIndex(isPickedConduit);
    const showSizes = cSizes.map((c, idx) => ({ c, idx })).filter(({ idx }) => {
      if (pickIdx === -1) return idx < 6;
      return idx >= Math.max(0, pickIdx - 2) && idx <= Math.min(cSizes.length - 1, pickIdx + 2);
    });
    const _gTblKey = activeCondKey === "FLEX1" ? "FLEX2" : activeCondKey;
    const guideInfo = (KEC_DATA.conduitGuideTables && KEC_DATA.conduitGuideTables[_gTblKey]) ? KEC_DATA.conduitGuideTables[_gTblKey].tableName : "";
    const kecPipeCode = cObj.group === "steel" ? "KEC 232.12" : (cObj.group === "resin" ? "KEC 232.11" : (cObj.group === "flex" ? "KEC 232.13" : "KEC 334.1"));
    const stdRefCode = [cObj.standard, kecPipeCode].filter(Boolean).join(" · ");
    const fillLimNum = Number(res.conduitRec.fillLimitPct) || 33.3;
    const guideShortLbl = res.conduitRec.guideTableName ? `${res.conduitRec.guideTableName} 미달` : "최소규격 미달";
    const condTableHtml = `
      ${_RC0}${cObj.fieldTitle || condName} 규격 및 점유율 기준표 <span>(${stdRefCode} · 전선 총단면적 ${wireAreaVal}㎟ 기준${guideInfo ? ` · 선정 가이드 ${guideInfo} 병행` : ""})</span></div>
      <table class="rep-tbl ref">
        <thead><tr><th>호칭 규격</th><th>내경 (mm)</th><th>내단면적 (㎟)</th><th>예상 점유율 (%)</th><th class="hi-col">검토 결과</th></tr></thead>
        <tbody>${showSizes.map(({ c: cs, idx }) => {
          const area = Math.PI * (Number(cs.id) / 2) ** 2;
          const pct = area > 0 ? ((wireAreaVal / area) * 100).toFixed(1) : "-";
          const csName = cs.stdLabel || cs.fieldLabel || cs.code || "-";
          const isPick = idx === pickIdx;
          const statusTxt = isPick
            ? "선정"
            : (Number(pct) > fillLimNum
              ? "초과"
              : (pickIdx !== -1 && idx < pickIdx ? guideShortLbl : "여유"));
          return `<tr class="${isPick ? "hi-row" : ""}">
            <td><strong>${csName}</strong></td>
            <td>${cs.id}</td>
            <td>${Math.round(area)}</td>
            <td>${pct}%</td>
            <td class="${isPick ? "hi-cell" : "hi-col"}">${statusTxt}</td>
          </tr>`;
        }).join("")}
        </tbody>
      </table>`;
    const guideUpNote = (res.conduitRec.guideApplied && res.conduitRec.areaPickSpec)
      ? ` · 단면적 기준 ${res.conduitRec.areaPickSpec}이나 가이드북 ${res.conduitRec.guideTableName} 최소규격 적용`
      : "";
    const areaBd = Array.isArray(res.conduitRec.areaBreakdown) ? res.conduitRec.areaBreakdown : [];
    const totalWiresInPipe = areaBd.reduce((acc, x) => acc + (Number(x.count) || 0), 0);
    const myParPipes = Number(st.parallel || 1);
    const otherCircPipes = Math.max(0, curCirc - 1);
    const totalParSepPipes = otherCircPipes + myParPipes;
    const splitPipeNote = (parOn && st.cg === "separate")
      ? `<strong>배관 나누기(병렬 별도관 분리)</strong>: 병렬 전선 ${myParPipes}세트를 한 관에 몰아넣으면 관경이 지나치게 커져 입선·매입이 어려워지므로, <strong>관 1본당 1병렬 세트</strong>씩 나누어 ${otherCircPipes > 0 ? `내 회로 <strong>${myParPipes}관</strong> + 타 ${otherCircPipes}회로 <strong>${otherCircPipes}관</strong> = 총 <strong>${totalParSepPipes}관</strong>` : `총 <strong>${myParPipes}관</strong>`}으로 구성하였습니다. (단, 관이 인접해 지나가는 상호 발열은 1장 다회로 집합계수로 안전하게 유지 반영)`
      : (res.conduitRec.isSeparateMultiConduit
        ? `<strong>배관 나누기(관당 1회로 분리)</strong>: ${curCirc}회로를 1관에 합입하면 전선 총단면적이 커져 관경이 비대해지므로, <strong>관 1본당 1회로</strong>씩 나누어 총 <strong>${curCirc}관</strong>으로 분리 계산하였습니다. (관들이 나란히 붙어 지나가는 발열 영향은 1장 집합계수로 안전측 유지)`
        : (res.conduitRec.isSharedConduit
          ? `<strong>1관 합입 구성</strong>: ${parOn ? (curCirc <= 1 ? `병렬 ${myParPipes}조(총 ${effCircPdf}세트)` : `${curCirc}회로(병렬 포함 총 ${effCircPdf}세트)`) : `${curCirc}회로`} 전선과 공통 보호도체(PE)${mixOn ? " 및 이종 혼합전선" : ""}을 전선관 1본에 함께 넣는 조건으로 총단면적을 합산하였습니다. 관경이 과대하거나 슬래브 매입이 어려우면 관 분리 시공을 검토할 수 있습니다.`
          : `<strong>단독 1관 구성</strong>: 1회로 전선과 보호도체(PE)를 전선관 1본에 수용하는 조건입니다.`));
    const areaBdTblHtml = areaBd.length ? `
      ${_RC8}전선 외경 및 관 1본당 단면적 산출 내역표 <span>(KS C 3341 · KECG 1702-2019 · KS C IEC 60502-1 외경 · KEC 시공 가이드북 · 1가닥 면적 = π × (외경 d ÷ 2)²)</span></div>
      <table class="rep-tbl ref">
        <thead><tr><th>전선 구분</th><th>피복 포함 외경 d (mm)</th><th>1가닥 면적 (㎟)</th><th>관 1본당 수량</th><th class="hi-col">소계 (㎟)</th></tr></thead>
        <tbody>
          ${areaBd.map(row => `<tr>
            <td class="tl"><strong>${row.name}</strong></td>
            <td>${row.od}</td>
            <td>${row.oneArea}</td>
            <td>${row.count}${row.unit}</td>
            <td class="hi-col">${row.subArea}</td>
          </tr>`).join("")}
          <tr class="hi-row">
            <td class="tl"><strong>합계 (관 1본당 전선 총단면적 A<sub>전선</sub>)</strong></td>
            <td>—</td>
            <td>—</td>
            <td><strong>총 ${totalWiresInPipe}가닥/본</strong></td>
            <td class="hi-cell"><strong>${wireAreaVal} ㎟</strong></td>
          </tr>
        </tbody>
      </table>` : "";
    const fillStdTblHtml = `
      ${_RC8}전선관 · 덕트 단면적 점유율 기준표 <span>(KEC 시공 가이드북 · KEC 232.31.1)</span></div>
      <table class="rep-tbl ref">
        <thead><tr><th>구분</th><th>허용 점유율</th><th>적용 기준 및 의미</th><th class="hi-col">이번 적용</th></tr></thead>
        <tbody>
          <tr class="hi-row"><td><strong>전선관 (KEC 시공 가이드북)</strong></td><td><strong>1/3 (33.3%) 이하</strong></td><td class="tl">관 내단면적 ≥ 전선 총단면적 × 3 (입선 여유·방열 확보, 450/750V 단심은 시공 가이드북 굵기 선정표와 병행 대조)</td><td class="hi-cell">적용 (${res.conduitRec.fillPct != null ? res.conduitRec.fillPct + "%" : "초과"})</td></tr>
          <tr><td><strong>금속덕트 (KEC 232.31.1)</strong></td><td>20% / 50% 이하</td><td class="tl">일반 배선 20% 이하 · 전광표시장치·제어회로 등 전용 50% 이하</td><td class="hi-col">—</td></tr>
        </tbody>
      </table>`;
    pipeBoxHtml = pairBox(
      boxPart("배관 나누기 구성 · 전선 단면적 합산 및 점유율 계산",
        `<div class="rep-eq-why">${splitPipeNote}<br>
         • 기호 뜻: <strong>외경(d)</strong>은 피복까지 포함한 전선 바깥지름(mm), <strong>1가닥 면적</strong>은 원의 넓이 <strong>π × (d ÷ 2)²</strong>(㎟), <strong>A<sub>전선</sub></strong>은 관 1본에 들어가는 전선 면적 총합, <strong>A<sub>관</sub></strong>은 전선관 안쪽 빈 공간의 넓이, <strong>점유율(%)</strong>은 관 안쪽 넓이 대비 전선이 차지하는 비율입니다.</div>
         ${areaBdTblHtml}
         ${(res.conduitRec.pipeArea > 0 && res.conduitRec.fillPct != null)
           ? `<div class="rep-eq-line" style="margin-top:8px;">⇒ 점유율 = ${frac("전선 총단면적 (A<sub>전선</sub>)", "관 내단면적 (A<sub>관</sub>)")} × 100 = ${frac(`${wireAreaVal} ㎟`, `${res.conduitRec.pipeArea} ㎟`)} × 100 = <strong>${res.conduitRec.fillPct}%</strong> (${fillLimStr})</div>
              ${_EQN}→ 확정 규격: ${pipeDetailTxt} (${res.conduitRec.wireDesc}${mixTag}${guideUpNote})</div>`
           : `<div class="rep-eq-why" style="margin-top:8px;">전선 총단면적(<strong>${wireAreaVal} ㎟</strong>${mixTag})이 선택한 관종의 최대 표준 규격을 초과합니다.</div>
              ${_EQL}⇒ <strong>표준 규격 초과</strong> — 관 분리 시공 또는 트레이·금속덕트 전환이 필요합니다. (${fillLimStr})</div>`}
         ${fillStdTblHtml}`
      ),
      condTableHtml
    );
  } else if (valid && res.conduitRec && st.route === "metal_duct") {
    const ductLim = st.load === "ctrl" ? 50 : 20;
    const wireAreaVal = Number(res.conduitRec.wireArea || 0);
    const ductList = [
      { label: "100×50", area: 4646 }, { label: "100×100", area: 9526 },
      { label: "150×100", area: 14406 }, { label: "200×100", area: 19050 },
      { label: "300×100", area: 28730 }, { label: "400×100", area: 38016 },
      { label: "500×100", area: 47616 }, { label: "600×100", area: 56801 }
    ];
    const ductTblHtml = `
      ${_RC0}금속덕트 표준 규격 및 점유율 기준표 <span>(KEC 232.31 · 유효 내단면적 기준 · 점유율 ${ductLim}% 이하)</span></div>
      <table class="rep-tbl ref">
        <thead><tr><th>덕트 규격 (mm)</th><th>유효 내단면적 (㎟)</th><th>예상 점유율 (%)</th><th class="hi-col">검토 결과</th></tr></thead>
        <tbody>${ductList.map(dl => {
          const pct = ((wireAreaVal / dl.area) * 100).toFixed(1);
          const isPick = Boolean(res.conduitRec.spec && res.conduitRec.spec.includes(dl.label));
          return `<tr class="${isPick ? "hi-row" : ""}">
            <td><strong>${dl.label}</strong></td>
            <td>${dl.area.toLocaleString()}</td>
            <td>${pct}%</td>
            <td class="${isPick ? "hi-cell" : "hi-col"}">${isPick ? "선정" : (Number(pct) <= ductLim ? "가능" : "초과")}</td>
          </tr>`;
        }).join("")}
        </tbody>
      </table>`;
    const ductBd = Array.isArray(res.conduitRec.areaBreakdown) ? res.conduitRec.areaBreakdown : [];
    const ductWiresCnt = ductBd.reduce((acc, x) => acc + (Number(x.count) || 0), 0);
    const ductBdTblHtml = ductBd.length ? `
      ${_RC8}전선 외경 및 덕트 내 단면적 산출 내역표 <span>(KS C 3341 · KECG 1702-2019 · KS C IEC 60502-1 외경 · KEC 232.31.1 · 1가닥 면적 = π × (외경 d ÷ 2)²)</span></div>
      <table class="rep-tbl ref">
        <thead><tr><th>전선 구분</th><th>피복 포함 외경 d (mm)</th><th>1가닥 면적 (㎟)</th><th>수용 수량</th><th class="hi-col">소계 (㎟)</th></tr></thead>
        <tbody>
          ${ductBd.map(row => `<tr>
            <td class="tl"><strong>${row.name}</strong></td>
            <td>${row.od}</td>
            <td>${row.oneArea}</td>
            <td>${row.count}${row.unit}</td>
            <td class="hi-col">${row.subArea}</td>
          </tr>`).join("")}
          <tr class="hi-row">
            <td class="tl"><strong>합계 (전선 총단면적 A<sub>전선</sub>)</strong></td>
            <td>—</td>
            <td>—</td>
            <td><strong>총 ${ductWiresCnt}가닥/본</strong></td>
            <td class="hi-cell"><strong>${wireAreaVal} ㎟</strong></td>
          </tr>
        </tbody>
      </table>` : "";
    pipeBoxHtml = pairBox(
      boxPart("금속덕트 단면적 합산 · 점유율 계산 및 규격 확정",
        `<div class="rep-eq-why">덕트 내부에 전선이 과밀하게 들어가지 않도록 <strong>${st.load === "ctrl" ? "제어회로 금속덕트 전용 50% 이하(일반 전선관 점유율과 별개)" : "일반 배선 20% 이하"}</strong>(KEC 232.31) 기준을 확인합니다. <strong>외경(d)</strong>으로 각 전선의 원 면적 π×(d÷2)²을 구해 합산한 뒤 덕트 내단면적으로 나눕니다.</div>
         ${ductBdTblHtml}
         ${(res.conduitRec.pipeArea > 0 && res.conduitRec.fillPct != null)
           ? `<div class="rep-eq-line" style="margin-top:8px;">⇒ 점유율 = ${frac("전선 총단면적 (A<sub>전선</sub>)", "덕트 내단면적 (A<sub>덕트</sub>)")} × 100 = ${frac(`${wireAreaVal} ㎟`, `${res.conduitRec.pipeArea} ㎟`)} × 100 = <strong>${res.conduitRec.fillPct}%</strong> (${ductLim}% 이하)</div>
              ${_EQN}→ 확정 규격: ${pipeDetailTxt}${mixTag}</div>`
           : `<div class="rep-eq-why" style="margin-top:8px;">전선 총단면적(<strong>${wireAreaVal} ㎟</strong>${mixTag})이 표준 금속덕트 최대 규격(600×100mm)을 초과합니다.</div>
              ${_EQL}⇒ <strong>표준 규격 초과</strong> — 케이블트레이 전환 또는 회로 분할이 필요합니다.</div>`}`
      ),
      ductTblHtml
    );
  } else {
    const isTray = st.route === "ladder_tray";
    const isMetalDuctFallback = st.route === "metal_duct";
    const routeRefCap = isMetalDuctFallback ? "금속덕트 표준 규격 및 점유율 기준표 (KEC 232.31)" : (isTray ? "케이블트레이 포설 규격 및 기준표 (KEC 232.41)" : (st.route === "ground_direct" ? "지중 직접 매설 포설 기준표 (KEC 334.1)" : "케이블 직접고정 포설 기준표 (KEC 232.51.1)"));
    const routeTblRows = isMetalDuctFallback ? `
      <tr class="hi-row"><td><strong>포설 공법</strong></td><td class="tl">${pipeDetailTxt} · ${methodLbl}</td></tr>
      <tr><td><strong>수용 대상 · 외경</strong></td><td class="tl">${valid && res.conduitRec && res.conduitRec.wireDesc ? res.conduitRec.wireDesc : wireSpecOnly}</td></tr>
      <tr><td><strong>점유율 기준</strong></td><td class="tl">전력 배선 20% 이하 · 제어회로 금속덕트 전용 50% 이하(일반 전선관과 별개, KEC 232.31.1)</td></tr>
      <tr><td><strong>접지 · 본딩</strong></td><td class="tl">금속제 덕트 등전위 본딩 및 접지 연속성 확보 (KEC 143)</td></tr>
    ` : (isTray ? `
      <tr class="hi-row"><td><strong>포설 공법</strong></td><td class="tl">${pipeDetailTxt} · ${methodLbl} (전선관 미사용)</td></tr>
      <tr><td><strong>수용 대상 · 외경</strong></td><td class="tl">${valid && res.conduitRec && res.conduitRec.wireDesc ? res.conduitRec.wireDesc : wireSpecOnly}</td></tr>
      <tr><td><strong>난연 · 연소 방지</strong></td><td class="tl">난연성 케이블(F-CV 등) 전용 사용 또는 연소 방지 조치</td></tr>
      <tr><td><strong>방열 · 본딩</strong></td><td class="tl">방열 확보를 위해 단일층 권장, 금속제 트레이 등전위 본딩 및 접지 연속성 확보 (KEC 143)</td></tr>
    ` : (st.route === "ground_direct" ? `
      <tr class="hi-row"><td><strong>포설 공법</strong></td><td class="tl">${pipeDetailTxt} · ${methodLbl}</td></tr>
      <tr><td><strong>수용 대상 · 외경</strong></td><td class="tl">${valid && res.conduitRec && res.conduitRec.wireDesc ? res.conduitRec.wireDesc : wireSpecOnly}</td></tr>
      <tr><td><strong>매설 깊이</strong></td><td class="tl">차량 통행 구역 1.0m 이상 · 기타 구역 0.6m 이상 (KEC 334.1)</td></tr>
      <tr><td><strong>방호 조치</strong></td><td class="tl">견고한 보호 트로프·덮개 및 매설표지 테이프 병행</td></tr>
    ` : `
      <tr class="hi-row"><td><strong>포설 공법</strong></td><td class="tl">${pipeDetailTxt} · ${methodLbl}</td></tr>
      <tr><td><strong>수용 대상 · 외경</strong></td><td class="tl">${valid && res.conduitRec && res.conduitRec.wireDesc ? res.conduitRec.wireDesc : wireSpecOnly}</td></tr>
      <tr><td><strong>지지 간격</strong></td><td class="tl">조영재 따라 2m 이하 · 수직 구간 6m 이하 (KEC 232.51.1)</td></tr>
    `));
    pipeBoxHtml = pairBox(
      boxPart("포설 규격 확정",
        `<div class="rep-eq-why">확정된 상도체와 보호도체를 수용하는 포설 공법의 규격과 핵심 설치 기준입니다.</div>
         ${_EQL}⇒ <strong>${pipeDetailTxt}</strong>${mixTag}</div>`
      ), `
      ${_RC0}${routeRefCap}</div>
      <table class="rep-tbl ref">
        <thead><tr><th style="width:26%;">검토 항목</th><th>기준 및 이번 적용 사항</th></tr></thead>
        <tbody>${routeTblRows}</tbody>
      </table>`
    );
  }

  // 7. 4-tier respectful alerts + 8. closing summary
  const pdfAlertLbl = t => t === "err" ? "조정 필요" : (t === "check" ? "사전 확인" : "참고 제안");
  const pdfAlertIntro = hasErr
    ? "현재 조건으로는 기준 충족이 어려워, 아래 항목의 규격 또는 조건 조정이 필요합니다."
    : (hasCheck
      ? "시공 전 현장 여건과 일치하는지 아래 항목의 확인을 요청드립니다."
      : "시공 품질과 여유 확보를 위해 아래 사항을 함께 참고해 주시기 바랍니다.");
  const pdfAlertsHtml = alerts.length
    ? `<div class="rep-al-intro is-${statusCls}">${pdfAlertIntro}</div>` +
      alerts.map(a => `<div class="rep-al-item ${alertMeta(a.type).cls}"><strong>[${pdfAlertLbl(a.type)}]</strong> ${a.msg || a.title || ""}</div>`).join("")
    : `<div class="rep-note">이외 추가적인 사항은 없습니다.</div>`;

  const pdfFinalClose = hasErr
    ? "현재 조건으로는 일부 기준 충족이 어려우므로, 위의 조정 필요 사항을 반영해 규격을 재검토한 뒤 진행하고자 합니다."
    : (hasCheck
      ? "기본 규격 산출은 완료되었으며, 시공 전 위의 사전 확인 사항을 점검한 뒤 진행하고자 합니다."
      : (hasTip
        ? "위 규격과 함께 위의 참고 제안 사항을 검토해 주시기 바랍니다."
        : "위 규격과 시공 기준에 따라 진행하고자 검토를 요청드립니다."));

  const signHtml = showSign
    ? `<table class="rep-sign-tbl"><tr><th>작성</th><th>검토</th><th>승인</th></tr><tr><td></td><td></td><td></td></tr></table>`
    : "";

  const tocItem = (t, b, refs, targetId = "") => {
    const list = Array.isArray(refs) ? refs.filter(Boolean) : (refs ? [refs] : []);
    const navAttr = targetId ? ` class="rep-toc-item" data-toc-target="${targetId}" role="button" tabindex="0"` : "";
    return `<li${navAttr}><span class="rep-item-t">${t}</span><span class="rep-item-b">${b}</span>${list.length ? `<div class="rep-toc-refs">${list.map(r => `<span class="rep-toc-ref">${r}</span>`).join("")}</div>` : ""}</li>`;
  };
  const backToTocHtml = `<div class="rep-back-toc-row"><button type="button" class="rep-back-toc" data-toc-target="repTocBox">↑ 목차</button></div>`;
  const tocRef1 = [
    `주위온도계수 기준표 (${st.zone === "ug" ? (ug20On ? "KESC Ⅰ 표 240-3 · 지중 20℃ 기준" : "KEC핸드북 표 230-1-3-2") : "KEC핸드북 표 230-1-3-1"})`,
    ...(valid && res.isUnderground ? ["토양열저항계수 기준표 (KESC Ⅰ 표 240-5 · KS C IEC 60364-5-52 표 B.52.16)"] : []),
    grpTocLabel,
    ...(harmApplied ? ["고조파저감계수 기준표 (KEC 231.3.2 · KEC핸드북 표 H232.5-1)"] : [])
  ];
  const tocRef2 = ["공사방법 분류 기준표 (KEC 232.2 표 232.2-3 · KEC핸드북 표 230-1-1)"];
  const tocRef3 = ["설계전류(I<sub>B</sub>) 산출식 (공급 전원 · 접속 부하 조건)"];
  const tocRef4 = [
    "차단기 표준 정격 및 규약동작전류 기준표 (KEC 212.4)",
    ...(st.breaker === "mcb" ? ["주택용 MCB 순시트립 특성 기준표 (KS C IEC 60898-1 · B·C·D형)"] : []),
    ...(motorStartActive ? ["전동기 기동 돌입전류 차단기 검토표 (KEC 212.4 · 212.6.3)"] : (motorVfdActive ? ["인버터(VFD) 기동 보호장치 검토표 (KEC 211.2.4 · IEC 60755)"] : [])),
    "접지 계통 방식 및 감전 보호 기준표 (KEC 142 · KEC 211.2)",
    ...(scOn && valid && res.sc ? ["변압기 표준 최소 %Z 및 차단용량 기준표 (KS C IEC 60076-5 · KEC 212.5)"] : [])
  ];
  const ampTblShort = (valid && res.ampTable && res.ampTable.tblNo) ? `KEC핸드북 ${res.ampTable.tblNo}${res.ampTable.trayNo ? " · " + res.ampTable.trayNo : ""} · 부록 230-2` : "KEC핸드북 표 230-1-2-4 · 부록 230-2";
  const tocRef5 = [
    `공사방법에 따른 허용전류 기준표 (${ampTblShort})`,
    `보호협조 판정표 (KEC 212.4.1${scOn && res.sc ? " · KEC 212.5" : ""})`,
    ...(scOn && valid && res.sc ? ["구리 도체·절연체별 단락 계수 k 기준표 (KEC 212.5 표 212.5-1)"] : []),
    "수전 방식·부하별 전압 강하 허용 기준표 (KEC 232.3.9 표 232.3-1)",
    `배전 방식별 전압 강하 계산식표 (${st.vdMode === "impedance" && valid && sel && sel.R != null ? "KEC 232.3.9 · KS C IEC 60364-5-52 부속서 G" : "KEC 232.3.9 · KEC핸드북"})`,
    ...(candPairHtml ? ["앞뒤 굵기 비교표 (KEC 212.4.1 · 232.3.9)"] : [])
  ];
  const sec6PipeTblLabel = (() => {
    if (valid && res.conduitRec && res.conduitRec.usesConduit && KEC_DATA.conduits[st.conduit]) {
      const c = KEC_DATA.conduits[st.conduit];
      const kc = c.group === "steel" ? "KEC 232.12" : (c.group === "resin" ? "KEC 232.11" : (c.group === "flex" ? "KEC 232.13" : "KEC 334.1"));
      return `${c.fieldTitle || condName} 규격 및 점유율 기준표 (${c.standard} · ${kc})`;
    }
    if (st.route === "metal_duct") return "금속덕트 표준 규격 및 점유율 기준표 (KEC 232.31)";
    if (st.route === "ladder_tray") return "케이블트레이 포설 규격 및 기준표 (KEC 232.41)";
    if (st.route === "ground_direct") return "지중 직접 매설 포설 기준표 (KEC 334.1)";
    return "케이블 직접고정 포설 기준표 (KEC 232.51.1)";
  })();
  const tocRef6 = [
    "보호도체(PE) 최소 단면적 기준표 (KEC 142.3.2 표 142.3-1)",
    sec6PipeTblLabel
  ];

  const capNumRepP = Number(st.cap || (valid ? res.kwInput : 0) || 0);
  const capValRepP = Number.isInteger(capNumRepP) ? String(capNumRepP) : capNumRepP.toFixed(1).replace(/\.0$/, "");
  const capUnitRepP = st.capMode === "amp" ? "A" : (st.capMode === "hp" ? "HP" : (st.capMode === "kva" ? "kVA" : "kW"));
  const capSummaryDispP = `${capValRepP} ${capUnitRepP}`;
  const brkSummaryDispP = (scOn && valid && res.sc)
    ? `${sum.brk} · ${res.sc.icu}kA${res.sc.icuPass ? "" : " (초과)"}`
    : sum.brk;
  const scTopBarHtmlP = (scOn && valid && res.sc) ? (() => {
    const sc = res.sc;
    const scOkAll = sc.icuPass && (sel ? scThermPass : true);
    const trInfo = sc.tr ? ` (변압기 ${sc.tr.kva.toLocaleString()}kVA · %Z ${sc.tr.zPct}%)` : "";
    const wirePart = sel ? ` · 전선 단락 내량 최소 <strong>${sc.minSize}㎟</strong> ${scThermPass ? "≤" : "&gt;"} 선정 <strong>${sel.size}㎟${sel.parN > 1 ? ` ×${sel.parN} (합계 ${sel.size * sel.parN}㎟)` : ""}</strong>` : "";
    return `<div class="rep-sum-sc${scOkAll ? "" : " is-fail"}"><strong>단락 보호 (KEC 212.5)</strong> &nbsp;|&nbsp; 예상 단락전류 <strong>${sc.isc}kA</strong>${trInfo} ${sc.icuPass ? "≤" : "&gt;"} 차단용량 <strong>${sc.icu}kA</strong>${wirePart} → <strong>${scOkAll ? "적합" : "조정 필요"}</strong></div>`;
  })() : "";

  return `
    <div class="rep-official is-pdf-doc">
      <div class="rep-pdf-head ${showSign ? "" : "is-center"}">
        <h1 class="rep-doc-h1">배선 정식 보고서</h1>
        ${signHtml}
      </div>
      <div class="rep-doc-line2"></div>

      ${metaTblHtml}

      <div class="rep-sum-card is-${statusCls}">
        <div class="rep-sum-top"><span>최종 선정 결과</span></div>
        <div style="padding:0 0 6px;font-size:.83rem;color:#475569;">현장 환경부터 전류·보호장치${scOn && valid && res.sc ? "(정격·차단용량)" : ""}·전선·배관까지 순서대로 검토하여 산출한 최종 규격입니다.</div>
        <div class="rep-sum-grid">
          ${_SUMC}<div class="rk">부하 용량</div><div class="rv">${capSummaryDispP}</div></div>
          ${_SUMC}<div class="rk">전선 길이</div><div class="rv">${st.len} m</div></div>
          ${_SUMC}<div class="rk">차단기${scOn && valid && res.sc ? " (정격·차단용량)" : ""}</div><div class="rv">${brkSummaryDispP}</div></div>
          ${_SUMC}<div class="rk">전선 (심수·가닥수)</div><div class="rv">${wireSpecOnly}</div></div>
          ${_SUMC}<div class="rk">접지선 (PE)</div><div class="rv">${gndSummary}</div></div>
          ${_SUMC}<div class="rk">배관 · 포설</div><div class="rv">${sum.cond}</div></div>
        </div>
        ${scTopBarHtmlP}${ctrlNoteHtml}
      </div>

      <div class="rep-toc-box" id="repTocBox">
        <div class="rep-toc-h">검토 절차 목차</div>
        <ul class="rep-list">
          ${tocItem("1. 현장 환경 및 방열 감소요인 확정", "설치 공간·전선 길이와 온도·회로 수에 따라 허용전류가 몇 % 남는지 먼저 정합니다.", tocRef1, "repSec1")}
          ${tocItem("2. 배관 · 전선 자재 적합성 및 공사방법 확정", "환경에 맞는 자재를 확인하고, 포설 방식과 전선 구조에 맞는 공사방법을 정합니다.", tocRef2, "repSec2")}
          ${tocItem("3. 전원 · 부하 조건 및 설계전류 산출", "공급 전원과 접속 부하 조건으로 전선에 상시 흐를 정상 전류를 계산합니다.", tocRef3, "repSec3")}
          ${tocItem("4. 보호장치 선정 및 감전 · 단락 보호 기준", "차단기 정격·규약동작전류와 접지 계통별 감전 보호 기준, 단락 보호 여부를 확정합니다.", tocRef4, "repSec4")}
          ${tocItem("5. 전선 굵기 선정 및 다중 관문 검증", `감소 전 허용전류 역산 → 같은 시간 과부하 보호협조${scOn && valid && res.sc ? " → 단락 열적내량" : ""} → 전압 강하 → 앞뒤 굵기 비교로 굵기를 확정합니다.`, tocRef5, "repSec5")}
          ${tocItem("6. 보호도체(PE) 및 배관 · 포설 규격 산출", "확정된 상도체 굵기와 총 단면적으로 접지선(PE)과 배관·포설 규격 근거표를 확인합니다.", tocRef6, "repSec6")}
          ${tocItem("7. 현장 시공 기준 및 확인사항", "선택된 공법의 시공·검사 기준과 검토 의견을 정리합니다.", "", "repSec7")}
          ${tocItem("8. 종합 요약", "전체 검토 흐름과 최종 규격을 세 문장으로 정리합니다.", "", "repSec8")}
        </ul>
      </div>

      <div class="rep-sec rep-page-break" id="repSec1">
        <div class="rep-sec-h">1. 현장 환경 및 방열 감소요인 확정 <span class="rsub">(배선이 지나갈 자리)</span></div>
        <p class="rep-lead">전선 피복은 견딜 수 있는 온도 한계가 정해져 있어, 주위 온도가 높거나 여러 회로가 함께 열을 내면 표준 허용전류(100%)를 모두 쓰지 못합니다. 이 장에서는 설치 공간과 전선 길이를 먼저 확인한 뒤, 주위온도와 동일 경로 회로 수${harmApplied ? " 및 고조파" : ""}에 따라 허용전류가 100% 대비 몇 %까지 남는지(감소계수)를 순서대로 정리합니다.</p>
        ${tempPairHtml}
        ${soilPairHtml}
        ${grpPairHtml}
        ${harmPairInSec5}
        ${backToTocHtml}
      </div>

      <div class="rep-sec" id="repSec2">
        <div class="rep-sec-h">2. 배관 · 전선 자재 적합성 및 공사방법 확정 <span class="rsub">(시공 적합성)</span></div>
        <p class="rep-lead">전선 굵기를 계산하기 전에, 1장의 설치 환경에 맞는 배관과 전선 종류를 고르고 공사방법을 확정해야 허용전류 기준표에서 올바른 열을 찾을 수 있습니다. 이 장에서는 포설 방식과 전선·케이블 종류가 서로 맞는지 확인하여 공사방법(A1~F)을 정합니다.</p>
        ${methodPairHtml}
        ${backToTocHtml}
      </div>

      <div class="rep-sec" id="repSec3">
        <div class="rep-sec-h">3. 전원 · 부하 조건 및 설계전류 산출 <span class="rsub">(흐르게 될 전류)</span></div>
        <p class="rep-lead">자재와 공사방법이 정해졌으므로, 전원이 부하에 전압을 걸었을 때 전선 안으로 실제로 흐르는 정상 전류를 알아야 합니다. 이 장에서는 공급 전원, 접속 부하, 설계전류(I<sub>B</sub>) 산출 순으로 정리합니다.</p>
        ${sec3BoxHtml}
        ${backToTocHtml}
      </div>

      <div class="rep-sec" id="repSec4">
        <div class="rep-sec-h">4. 보호장치 선정 및 감전 · 단락 보호 기준 <span class="rsub">(전류를 제어하고 끊는 장치)</span></div>
        <p class="rep-lead">전선은 부하 전류뿐 아니라 과부하 시 차단기가 떨어지기 직전까지 흐르는 열량을 버텨야 하므로 차단기를 전선보다 먼저 정합니다. 이 장에서는 차단기 정격${motorAnyActive ? "·전동기 기동 검토" : ""}·규약동작전류, 접지 계통별 감전 보호 기준, 단락 보호${scOn && valid && res.sc ? "(예상 단락전류·차단용량)" : ""} 순으로 확인합니다.</p>
        ${brkPairHtml}
        ${sysPairHtml}
        ${backToTocHtml}
      </div>

      <div class="rep-sec" id="repSec5">
        <div class="rep-sec-h">5. 전선 굵기 선정 및 다중 관문 검증 <span class="rsub">(환경 · 차단기 · 전선 길이 검증)</span></div>
        <p class="rep-lead">앞서 확정된 감소계수, ${methodLbl}, 차단기(${valid && res.In ? res.In + "A" : "-"} / ${valid ? i2Val + "A" : "-"}), 전선 길이(${st.len}m)를 모두 만족하는 최소 합리 굵기를 찾아야 합니다. 이 장에서는 기준 허용전류 역산 → 과부하 보호협조${scOn && valid && res.sc ? "·단락 열적내량" : ""} → 전압 강하 검증 → 앞뒤 굵기 비교 순으로 최종 규격을 확정합니다.</p>
        ${ampPairHtml}
        ${coordPairHtml}
        ${vdPairHtml}
        ${candPairHtml}
        ${backToTocHtml}
      </div>

      <div class="rep-sec" id="repSec6">
        <div class="rep-sec-h">6. 보호도체(PE) 및 배관 · 포설 규격 산출 <span class="rsub">(전선 확정 뒤 정해지는 치수)</span></div>
        <p class="rep-lead">보호도체(PE) 굵기는 상도체 굵기에 따르고, 배관·포설 치수는 상도체와 보호도체가 모두 확정되어야 계산됩니다. 이 장에서는 보호도체 단면적 결정 후 배관 점유율(또는 포설 규격)을 확정합니다.</p>
        ${pePairHtml}
        ${pipeBoxHtml}
        ${backToTocHtml}
      </div>

      <div class="rep-sec" id="repSec7">
        <div class="rep-sec-h">7. 현장 시공 기준 및 확인사항</div>
        <p class="rep-lead">자재와 치수 산출이 모두 끝났으므로, 현장 설치와 준공 검사에서 지켜야 할 물리 기준과 검토 의견을 마지막으로 정리합니다.</p>
        ${claimBox(
          boxPart("현장 시공 · 검사 확인사항", `<ul class="rep-chk-list" style="margin-bottom:0;">${checks.map(chkHtml).join("")}</ul>`) +
          boxPart("검토 의견", pdfAlertsHtml)
        )}
        ${backToTocHtml}
      </div>

      <div class="rep-final-box is-${statusCls}" id="repSec8">
        <div class="rep-final-h">8. 종합 요약</div>
        <p>본 건은 <strong>${st.zone === "ug" ? (rObj.label.startsWith("지중") ? rObj.label : `지중 ${rObj.label}`) : `기중 ${rObj.label}`}(${st.temp}℃ · ${effCircPdf <= 1 ? "단독 1회로" : `${effCircPdf}회로${parOn && effCircPdf > curCirc ? ` (${st.parallel}병렬 합산)` : ""}`} · ${st.len}m · ${methodLbl})</strong> 환경에서 <strong>${phMap[st.phase]} · ${st.cap}${unitMap[st.capMode] || "kW"}(설계전류 ${valid ? res.IB.toFixed(1) + "A" : "-"})</strong> 부하를 공급하기 위한 배선 기술검토입니다.</p>
        <p>${scOn && valid && res.sc ? "과부하·단락 보호" : "과부하 보호"} 기준에 따라 <strong>${brkSummaryDispP}</strong>${koJosa(brkSummaryDispP, "을/를")} 먼저 선정하고, 허용전류 역산·과부하 보호협조${scOn && valid && res.sc ? "·단락 열적내량" : ""}·전압 강하(${vdPctStr}) 및 앞뒤 굵기 비교를 거쳐 <strong>${wireSpecOnly}</strong>, 접지선 <strong>${peSz}</strong>, 배관 <strong>${sum.cond}</strong>${josaRo(sum.cond)} 규격을 확정하였습니다.</p>
        <p>${pdfFinalClose}</p>
      </div>

      <div class="rep-foot">
        <div>본 계산서는 KEC 실무 참고용 약식 산출서이며, 최종 설계·시공 및 검사는 KEC 원문·설계도서·제조사 특성곡선을 우선합니다.</div>
        <div class="rcopy">© 2026 Spring 블로그 (unicyberdog.blogspot.com) · 현장 실무·개인 학습용 무료 참고용</div>
      </div>
    </div>
  `;
}

const REP_META_KEY = "kec_report_meta_v1";
const REP_META_PAIRS = [
  ["chkMetaProj",   "inpProjName", "wrapMetaProj"],
  ["chkMetaAuthor", "inpAuthor",   "wrapMetaAuthor"],
  ["chkMetaDate",   "inpDate",     "wrapMetaDate"],
  ["chkMetaPanel",  "inpPanelCkt", "wrapMetaPanel"],
  ["chkMetaLoad",   "inpLoadName", "wrapMetaLoad"],
  ["chkMetaSec",    "inpSection",  "wrapMetaSec"]
];
function syncMetaFieldStates() {
  const showTbl = Boolean(document.getElementById("chkShowMetaTbl")?.checked);
  const box = document.getElementById("metaFieldsBox");
  if (box) box.classList.toggle("is-disabled", !showTbl);
  for (const [cid, , wid] of REP_META_PAIRS) {
    const chk = document.getElementById(cid);
    const wrap = document.getElementById(wid);
    if (wrap && chk) wrap.classList.toggle("is-off", !chk.checked);
  }
}
// ===== [10] PDF_PRINT: 문서정보 · 인쇄 · jsPDF 저장 (220 KB 도달 시 분리 경계선) =====
function saveReportMeta() {
  try {
    const data = {
      showTbl: Boolean(document.getElementById("chkShowMetaTbl")?.checked),
      fields: {}
    };
    for (const [cid, iid] of REP_META_PAIRS) {
      data.fields[cid] = Boolean(document.getElementById(cid)?.checked);
      data.fields[iid] = document.getElementById(iid)?.value || "";
    }
    safeStorageSet(REP_META_KEY, JSON.stringify(data));
  } catch (e) {}
}
function loadReportMeta() {
  let loaded = { showTbl: false, fields: {} };
  try {
    const raw = safeStorageGet(REP_META_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && typeof data === "object") {
        loaded = { showTbl: typeof data.showTbl === "boolean" ? data.showTbl : false, fields: (data.fields && typeof data.fields === "object") ? data.fields : {} };
        const tblEl = document.getElementById("chkShowMetaTbl");
        if (tblEl && typeof data.showTbl === "boolean") tblEl.checked = data.showTbl;
        if (data.fields) {
          for (const [cid, iid] of REP_META_PAIRS) {
            const chk = document.getElementById(cid);
            const inp = document.getElementById(iid);
            if (chk && typeof data.fields[cid] === "boolean") chk.checked = data.fields[cid];
            if (inp && typeof data.fields[iid] === "string") {
              inp.value = data.fields[iid];
            }
          }
        }
      }
    }
  } catch (e) {}
  syncMetaFieldStates();
  return loaded;
}
for (const [cid, iid] of REP_META_PAIRS) {
  document.getElementById(cid)?.addEventListener("change", () => { syncMetaFieldStates(); saveReportMeta(); });
  document.getElementById(iid)?.addEventListener("input", saveReportMeta);
}
document.getElementById("chkShowMetaTbl")?.addEventListener("change", () => { syncMetaFieldStates(); saveReportMeta(); });
document.getElementById("btnClearCktMeta")?.addEventListener("click", () => {
  ["inpPanelCkt", "inpLoadName", "inpSection"].forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
  saveReportMeta();
  showToast("분전반·부하명·구간 입력을 비웠습니다");
});
loadReportMeta();

function syncSignToggleBtn() {
  const editBtn = document.getElementById("btnRepEditMeta");
  if (!editBtn) return;
  editBtn.style.display = _curReportMode === "pdf" ? "" : "none";
}
function openReportPreview(mode) {
  _curReportMode = mode;
  const bg = document.getElementById("reportPreviewBg");
  const area = document.getElementById("reportPrintArea");
  const title = document.getElementById("repToolbarTitle");
  title.textContent = mode === "pdf" ? "배선 정식 보고서" : "배선 간단 보고서";
  const topBtn = document.getElementById("btnRepTopBottom");
  if (topBtn) topBtn.textContent = mode === "pdf" ? "↑ 목차" : "↑ 맨 위로";
  syncSignToggleBtn();
  area.innerHTML = buildCausalReportHtml(mode);
  bg.classList.add("open");
  bg.scrollTop = 0;
  if (typeof Drop !== "undefined" && Drop.playDone) Drop.playDone();
}
document.getElementById("btnRepEditMeta")?.addEventListener("click", () => {
  document.getElementById("reportPreviewBg").classList.remove("open");
  sheetBg.classList.add("open");
});

document.getElementById("btnSideSimpleReport")?.addEventListener("click", () => { if (isOutputBlocked()) { showToast("부적합 항목을 먼저 해결해야 보고서를 출력할 수 있습니다"); return; } openReportPreview("simple"); });
document.getElementById("btnRepClose")?.addEventListener("click", () => document.getElementById("reportPreviewBg").classList.remove("open"));
document.getElementById("btnRepCloseBottom")?.addEventListener("click", () => document.getElementById("reportPreviewBg").classList.remove("open"));
document.getElementById("btnRepTopBottom")?.addEventListener("click", () => { if (_curReportMode === "pdf" && document.getElementById("repTocBox")) { jumpReportSection("repTocBox"); return; } const bg = document.getElementById("reportPreviewBg"); if (bg) { if (typeof bg.scrollTo === "function") bg.scrollTo({ top: 0, behavior: "smooth" }); else bg.scrollTop = 0; } });
function jumpReportSection(targetId) {
  const bg = document.getElementById("reportPreviewBg");
  const target = targetId ? document.getElementById(targetId) : null;
  if (!bg || !target) return;
  const bar = bg.querySelector ? bg.querySelector(".rep-toolbar") : null;
  const barH = bar ? (bar.offsetHeight || 0) : 0;
  if (target.getBoundingClientRect && bg.getBoundingClientRect) {
    const y = Math.max(0, Math.round(bg.scrollTop + (target.getBoundingClientRect().top - bg.getBoundingClientRect().top) - barH - 14));
    if (typeof bg.scrollTo === "function") bg.scrollTo({ top: y, behavior: "smooth" });
    else bg.scrollTop = y;
  } else if (typeof target.scrollIntoView === "function") {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
document.getElementById("reportPrintArea")?.addEventListener("click", e => {
  const item = e && e.target && e.target.closest ? e.target.closest("[data-toc-target]") : null;
  if (item) jumpReportSection(item.getAttribute("data-toc-target"));
});
document.getElementById("reportPrintArea")?.addEventListener("keydown", e => {
  if (!e || (e.key !== "Enter" && e.key !== " ")) return;
  const item = e.target && e.target.closest ? e.target.closest("[data-toc-target]") : null;
  if (item) { e.preventDefault(); jumpReportSection(item.getAttribute("data-toc-target")); }
});
document.getElementById("reportPreviewBg")?.addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.classList.remove("open"); });
document.addEventListener("keydown", e => { if (e.key === "Escape") ["reportPreviewBg","glossarySheetBg","specSheetBg","motorStdSheetBg"].forEach(id => document.getElementById(id)?.classList.remove("open")); });
const HTML2PDF_CDN = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.2/html2pdf.bundle.min.js";
function loadExternalScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (window.html2pdf) { resolve(); return; }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("CDN load failed")), { once: true });
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("CDN load failed"));
    document.head.appendChild(s);
  });
}
function getReportSaveName() {
  const base = _curReportMode === "pdf" ? "배선_정식_보고서" : "배선_간단_보고서";
  try {
    const showOn = Boolean(document.getElementById("chkShowMetaTbl")?.checked);
    const proj = (document.getElementById("inpProjName")?.value || "").trim();
    const panel = (document.getElementById("inpPanelCkt")?.value || "").trim();
    const loadN = (document.getElementById("inpLoadName")?.value || "").trim();
    const parts = showOn ? [proj, panel || loadN].filter(Boolean) : [];
    const tagRaw = parts.join("_");
    const tag = String(tagRaw).trim().replace(/[\\/:*?"<>|\s]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 36);
    return tag ? `${base}_${tag}` : base;
  } catch (_) {
    return base;
  }
}
function runCleanPrint() {
  const origTitle = document.title;
  const saveName = _curReportMode === "pdf" ? "배선 정식 보고서" : "배선 간단 보고서";
  document.title = saveName;
  const restore = () => {
    document.title = origTitle;
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore);
  try {
    window.print();
  } catch (e) {
    restore();
    showToast("인쇄를 지원하지 않는 환경입니다");
  }
}
async function saveReportAsPdf() {
  const btn = document.getElementById("btnRepPdf");
  const area = document.getElementById("reportPrintArea");
  if (!area || !area.innerHTML.trim()) {
    showToast("저장할 보고서 내용이 없습니다");
    return;
  }
  const origText = btn ? btn.textContent : "PDF 저장";
  if (btn) {
    btn.disabled = true;
    btn.textContent = "⏳ PDF 만드는 중...";
  }
  let measureHost = null;
  try {
    if (!window.html2pdf) {
      showToast("PDF 저장 도구를 불러오는 중입니다...");
      await loadExternalScript(HTML2PDF_CDN);
    }
    if (!window.html2pdf) throw new Error("html2pdf unavailable");

    const fileName = `${getReportSaveName()}.pdf`;
    const MAX_W_MM = 180;   // 좌우 각 15mm 여백 (A4 210mm - 30mm)
    const TOP_MM = 28;      // 상단 28mm 철(제본) 여백
    const MAX_H_MM = 253;   // A4 297mm - 28mm(상) - 16mm(하)
    const PAGE_W_PX = Math.round(MAX_W_MM * 96 / 25.4);  // 680px (1:1 정확 매칭, 축소 없음)
    const MAX_PAGE_PX = Math.floor(248 * 96 / 25.4);     // 937px (5mm 안전 여유)

    // 1) 실제 폭(794px)에서 각 블록의 높이를 측정해 글자·표가 절대 반으로 잘리지 않도록 페이지 단위로 분배
    measureHost = document.createElement("div");
    measureHost.className = "rep-body rep-pdf-export";
    measureHost.style.cssText = `position:fixed;left:0;top:0;width:${PAGE_W_PX}px;visibility:hidden;pointer-events:none;z-index:-1;box-sizing:border-box;`;
    measureHost.innerHTML = area.innerHTML;
    measureHost.querySelectorAll(".rep-back-toc-row").forEach(el => el.remove());
    document.body.appendChild(measureHost);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

    const rootWrap = measureHost.firstElementChild;
    const wrapClass = rootWrap ? rootWrap.className : "rep-official";
    const topNodes = rootWrap ? Array.from(rootWrap.children) : Array.from(measureHost.children);

    const measureH = el => {
      const cs = window.getComputedStyle(el);
      const mt = parseFloat(cs.marginTop) || 0;
      const mb = parseFloat(cs.marginBottom) || 0;
      return Math.ceil(el.getBoundingClientRect().height + mt + mb);
    };

    // 페이지에 넣을 원자 블록 리스트 생성 (큰 여백 방지: 섹션·수식박스·목록을 파트 단위로 쪼개고, 같은 쪽에 놓인 형제 파트는 다시 하나로 병합)
    const units = [];
    let groupSeq = 0;

    const pushEqBoxParts = (eqBox, opts = {}) => {
      const parts = Array.from(eqBox.children);
      if (parts.length <= 1) {
        const sw = document.createElement("div");
        sw.className = opts.headGroup ? "rep-sec" : "rep-sec rep-sec-cont";
        if (opts.headGroup) opts.headGroup.forEach(k => sw.appendChild(k.cloneNode(true)));
        sw.appendChild(eqBox.cloneNode(true));
        units.push({
          el: sw,
          h: (opts.headH || 0) + measureH(eqBox) + (opts.headGroup ? 0 : 6),
          breakBefore: Boolean(opts.breakBefore),
          mergeGroup: null
        });
        return;
      }
      const gid = `eq_${++groupSeq}`;
      const boxCls = eqBox.className;
      parts.forEach((part, pi) => {
        const ph = measureH(part);
        if (ph <= 0) return;
        const isFirst = pi === 0;
        if (isFirst && opts.headGroup && opts.headGroup.length) {
          const sw = document.createElement("div");
          sw.className = "rep-sec";
          opts.headGroup.forEach(k => sw.appendChild(k.cloneNode(true)));
          const bx = document.createElement("div");
          bx.className = boxCls;
          bx.dataset.mergeGroup = gid;
          bx.appendChild(part.cloneNode(true));
          sw.appendChild(bx);
          units.push({
            el: sw,
            h: (opts.headH || 0) + ph + 20,
            breakBefore: Boolean(opts.breakBefore),
            mergeGroup: gid,
            mergeKind: "eq",
            mergeClass: boxCls,
            partNode: part.cloneNode(true)
          });
        } else {
          const sw = document.createElement("div");
          sw.className = "rep-sec rep-sec-cont";
          const bx = document.createElement("div");
          bx.className = boxCls;
          bx.dataset.mergeGroup = gid;
          bx.appendChild(part.cloneNode(true));
          sw.appendChild(bx);
          units.push({
            el: sw,
            h: ph + 20,
            breakBefore: isFirst ? Boolean(opts.breakBefore) : false,
            mergeGroup: gid,
            mergeKind: "eq",
            mergeClass: boxCls,
            partNode: part.cloneNode(true)
          });
        }
      });
    };

    const pushListItems = (listEl, opts = {}) => {
      const lis = Array.from(listEl.children);
      if (lis.length <= 1) {
        const sw = document.createElement("div");
        sw.className = opts.headGroup ? "rep-sec" : "rep-sec rep-sec-cont";
        if (opts.headGroup) opts.headGroup.forEach(k => sw.appendChild(k.cloneNode(true)));
        sw.appendChild(listEl.cloneNode(true));
        units.push({
          el: sw,
          h: (opts.headH || 0) + measureH(listEl) + (opts.headGroup ? 0 : 4),
          breakBefore: Boolean(opts.breakBefore),
          mergeGroup: null
        });
        return;
      }
      const gid = `li_${++groupSeq}`;
      const tag = listEl.tagName;
      const cls = listEl.className;
      lis.forEach((li, idxLi) => {
        const lh = measureH(li);
        if (lh <= 0) return;
        const isFirst = idxLi === 0;
        const sw = document.createElement("div");
        const hasHead = Boolean(isFirst && opts.headGroup && opts.headGroup.length);
        sw.className = hasHead ? "rep-sec" : "rep-sec rep-sec-cont";
        if (hasHead) {
          opts.headGroup.forEach(k => sw.appendChild(k.cloneNode(true)));
        }
        const ul = document.createElement(tag);
        ul.className = cls;
        ul.dataset.mergeGroup = gid;
        ul.appendChild(li.cloneNode(true));
        sw.appendChild(ul);
        units.push({
          el: sw,
          h: (isFirst && opts.headH ? opts.headH : 0) + lh + 6,
          breakBefore: isFirst ? Boolean(opts.breakBefore) : false,
          mergeGroup: gid,
          mergeKind: "list",
          partNode: li.cloneNode(true)
        });
      });
    };

    for (const node of topNodes) {
      const h = measureH(node);
      if (h <= 0) continue;
      const isBreak = node.classList.contains("rep-page-break");
      if (node.classList.contains("rep-sec")) {
        const kids = Array.from(node.children);
        let idx = 0;
        const headGroup = [];
        let headH = 0;
        while (idx < kids.length && (kids[idx].classList.contains("rep-sec-h") || kids[idx].classList.contains("rep-lead"))) {
          headGroup.push(kids[idx]);
          headH += measureH(kids[idx]);
          idx++;
        }
        if (idx < kids.length) {
          const firstBody = kids[idx];
          if (firstBody.classList.contains("rep-eq-box")) {
            pushEqBoxParts(firstBody, { headGroup, headH, breakBefore: isBreak });
          } else if (firstBody.classList.contains("rep-list") || firstBody.classList.contains("rep-chk-list")) {
            pushListItems(firstBody, { headGroup, headH, breakBefore: isBreak });
          } else {
            const sw = document.createElement("div");
            sw.className = "rep-sec";
            headGroup.forEach(k => sw.appendChild(k.cloneNode(true)));
            sw.appendChild(firstBody.cloneNode(true));
            units.push({ el: sw, h: headH + measureH(firstBody), breakBefore: isBreak, mergeGroup: null });
          }
          idx++;
        } else if (headGroup.length) {
          const sw = document.createElement("div");
          sw.className = "rep-sec";
          headGroup.forEach(k => sw.appendChild(k.cloneNode(true)));
          units.push({ el: sw, h: headH, breakBefore: isBreak, mergeGroup: null });
        }
        for (; idx < kids.length; idx++) {
          const child = kids[idx];
          const ch = measureH(child);
          if (ch <= 0) continue;
          if (child.classList.contains("rep-eq-box")) {
            pushEqBoxParts(child, { breakBefore: false });
          } else if (child.classList.contains("rep-list") || child.classList.contains("rep-chk-list")) {
            pushListItems(child, { breakBefore: false });
          } else {
            const sw = document.createElement("div");
            sw.className = "rep-sec rep-sec-cont";
            sw.appendChild(child.cloneNode(true));
            units.push({ el: sw, h: ch + 6, breakBefore: false, mergeGroup: null });
          }
        }
      } else {
        const clone = node.cloneNode(true);
        clone.classList.remove("rep-page-break");
        units.push({
          el: clone,
          h,
          breakBefore: isBreak,
          isFoot: node.classList.contains("rep-foot"),
          isToc: node.classList.contains("rep-toc-box"),
          mergeGroup: null
        });
      }
    }

    document.body.removeChild(measureHost);
    measureHost = null;

    // 2) 측정된 높이 기준으로 페이지 묶음 생성 + 같은 쪽에 연속 배치된 동일 박스/목록 파트는 하나로 자연스럽게 병합
    const pages = [];
    let curPage = [];
    let curH = 0;
    let lastMergeGroup = null;
    let lastMergeContainer = null;

    for (const u of units) {
      if (u.breakBefore && curPage.length > 0) {
        pages.push(curPage);
        curPage = [];
        curH = 0;
        lastMergeGroup = null;
        lastMergeContainer = null;
      }
      // 같은 그룹으로 병합될 때는 중복 테두리·여백(약 18px)이 빠지므로 실제 추가 높이를 반영
      const canMerge = Boolean(u.mergeGroup && u.mergeGroup === lastMergeGroup && lastMergeContainer);
      const isSecHead = Boolean(u.el.classList && u.el.classList.contains("rep-sec") && !u.el.classList.contains("rep-sec-cont"));
      const extraTop = (!canMerge && curPage.length > 0 && isSecHead) ? 38 : 0;
      const addH = (canMerge ? Math.max(10, u.h - 18) : u.h) + extraTop;
      const limit = u.isToc ? (MAX_PAGE_PX + 80) : (u.isFoot ? (MAX_PAGE_PX + 36) : MAX_PAGE_PX);
      if (curPage.length > 0 && curH + addH > limit) {
        pages.push(curPage);
        curPage = [];
        curH = 0;
        lastMergeGroup = null;
        lastMergeContainer = null;
      }
      if (u.mergeGroup && u.mergeGroup === lastMergeGroup && lastMergeContainer && u.partNode) {
        lastMergeContainer.appendChild(u.partNode);
        curH += Math.max(10, u.h - 18);
      } else {
        if (curPage.length === 0) { u.el.classList.add("is-page-top"); u.el.style.marginTop = "0"; }
        curPage.push(u.el);
        curH += u.h + (curPage.length > 1 && isSecHead ? 38 : 0);
        if (u.mergeGroup) {
          lastMergeGroup = u.mergeGroup;
          lastMergeContainer = u.el.querySelector(`[data-merge-group="${u.mergeGroup}"]`);
        } else {
          lastMergeGroup = null;
          lastMergeContainer = null;
        }
      }
    }
    if (curPage.length > 0) pages.push(curPage);
    if (!pages.length) throw new Error("no pages");

    // 3) 각 페이지를 개별 캔버스로 렌더링 (kec_v2_74 방식)
    // 전체 A4 폭(210mm) 안에 좌우 15mm(약 57px) 흰색 안전 버퍼를 두고 캡처 -> 스크롤바/소수픽셀 오차가 생겨도 우측 테두리 잘림 원천 차단
    const H2O = {
      margin: 0,
      image: { type: "jpeg", quality: 0.95 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        scrollX: 0,
        scrollY: 0,
        logging: false
      },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait", compress: true }
    };
    const imgs = [];
    for (let pi = 0; pi < pages.length; pi++) {
      const pageEl = document.createElement("div");
      pageEl.style.cssText = "width:210mm;padding:0 15mm;margin:0;background:#ffffff;box-sizing:border-box;";
      const contentBox = document.createElement("div");
      contentBox.className = "rep-body rep-pdf-export";
      contentBox.style.cssText = "width:100%;padding:0;margin:0;background:#ffffff;color:#0f172a;color-scheme:light;box-sizing:border-box;overflow:visible;";
      const inner = document.createElement("div");
      inner.className = wrapClass;
      pages[pi].forEach(el => inner.appendChild(el));
      contentBox.appendChild(inner);
      pageEl.appendChild(contentBox);

      const cv = await window.html2pdf().set(H2O).from(pageEl).toCanvas().get("canvas");
      const cw = cv.width || Math.round(794 * 2);
      const ch = cv.height || 100;
      let outCanvas = cv;
      try {
        const ctx = cv.getContext("2d", { willReadFrequently: true });
        const imgData = ctx.getImageData(0, 0, cw, ch).data;
        let minX = cw, maxX = 0;
        for (let y = 0; y < ch; y += 4) {
          const rowOff = y * cw * 4;
          for (let x = 0; x < cw; x += 2) {
            const idx = rowOff + x * 4;
            if (imgData[idx] < 248 || imgData[idx + 1] < 248 || imgData[idx + 2] < 248) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
            }
          }
        }
        // 콘텐츠 좌우 끝(테두리 포함)을 정확히 크롭해 180mm 정중앙에 배치
        if (maxX > minX && (maxX - minX) > cw * 0.55) {
          const pad = 4;
          const sx = Math.max(0, minX - pad);
          const sw = Math.min(cw - sx, (maxX - minX) + pad * 2);
          const cropped = document.createElement("canvas");
          cropped.width = sw;
          cropped.height = ch;
          cropped.getContext("2d").drawImage(cv, sx, 0, sw, ch, 0, 0, sw, ch);
          outCanvas = cropped;
        }
      } catch (_) {}
      imgs.push({ data: outCanvas.toDataURL("image/jpeg", 0.95), w: outCanvas.width, h: outCanvas.height });
    }

    // 4) jsPDF에 상단 28mm 철 여백 + 좌우 15mm 여백으로 1쪽씩 정확히 배치
    const seed = document.createElement("div");
    seed.style.cssText = "width:8px;height:8px;background:#fff;";
    const pdf = await window.html2pdf().set({
      margin: 0,
      html2canvas: { scale: 1 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait", compress: true }
    }).from(seed).toPdf().get("pdf");
    if (pdf.getNumberOfPages) {
      let cn = pdf.getNumberOfPages();
      while (cn > 1) { pdf.deletePage(cn); cn--; }
    }
    const totalPages = imgs.length;
    for (let i = 0; i < totalPages; i++) {
      if (i > 0) pdf.addPage("a4", "portrait");
      const item = imgs[i];
      const ratio = Math.min(MAX_W_MM / item.w, MAX_H_MM / item.h);
      const drawW = item.w * ratio;
      const drawH = item.h * ratio;
      const offX = (210 - drawW) / 2;
      pdf.addImage(item.data, "JPEG", offX, TOP_MM, drawW, drawH);
      pdf.setFontSize(8.5);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`- ${i + 1} / ${totalPages} -`, 105, 289, { align: "center" });
    }
    if (pdf.setProperties) {
      const metaPdf = loadReportMeta() || { showTbl: false, fields: {} };
      const mf = metaPdf.fields || {};
      const showTblOn = Boolean(document.getElementById("chkShowMetaTbl")?.checked);
      const projName = String(document.getElementById("inpProjName")?.value || mf.inpProjName || "").trim();
      const authorName = String(document.getElementById("inpAuthor")?.value || mf.inpAuthor || "").trim();
      const appVer = (KEC_DATA && KEC_DATA.meta && KEC_DATA.meta.version) || "2.75";
      const baseDocTitle = _curReportMode === "pdf" ? "배선 정식 보고서" : "배선 간단 보고서";
      const pdfTitle = (_curReportMode === "pdf" && showTblOn && projName)
        ? `${baseDocTitle} — ${projName}`
        : baseDocTitle;
      pdf.setProperties({
        title: pdfTitle,
        subject: "KEC 저압 배선 산출서",
        author: (showTblOn && authorName) ? authorName : `Spring 저압 배선 (KEC v${appVer})`,
        creator: `KEC 저압 배선 계산기 v${appVer}`
      });
    }
    pdf.save(fileName);
    showToast(`PDF 파일을 저장했습니다 (${fileName})`);
  } catch (err) {
    console.error("PDF save error:", err);
    showToast("PDF 자동 저장에 실패했습니다. [인쇄] 버튼에서 'PDF로 저장'을 선택해 주세요.");
  } finally {
    if (measureHost && measureHost.parentNode) measureHost.parentNode.removeChild(measureHost);
    if (btn) {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }
}
document.getElementById("btnRepPrint")?.addEventListener("click", () => runCleanPrint());
document.getElementById("btnRepPdf")?.addEventListener("click", () => saveReportAsPdf());
