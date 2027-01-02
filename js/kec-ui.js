let whyOpen = false;
let mobGuideOpen = safeStorageGet("kec_guide_open", "1") !== "0";
function toggleWhy() {
whyOpen = !whyOpen;
if (whyOpen && !alertCollapsed) { alertCollapsed = true; renderTopAlerts(); }
if (whyOpen && mobGuideOpen) hideMobFloatGuide();
const el = document.getElementById("btnMobileWhy");
el.classList.toggle("on", whyOpen);
el.setAttribute("aria-expanded", String(whyOpen));
document.getElementById("mobileWhyBox").classList.toggle("open", whyOpen);
}
let _lastGuideAnchor = null;
let _mfgTimer = 0;
let _mgsTimer = 0;
const _GUIDE_SPD_MUL = { 0: 0, 1: 0.5, 2: 1.0, 3: 2.0 };
let _guideSpd = 0;
let _guideImg = true;
let _guideLnk = true;
let _lastFloatGuideArgs = null;
try {
const _rawSpd = safeStorageGet("kec_guide_spd");
if (_rawSpd !== null && Object.prototype.hasOwnProperty.call(_GUIDE_SPD_MUL, Number(_rawSpd))) {
_guideSpd = Number(_rawSpd);
}
const _rawImg = safeStorageGet("kec_guide_img");
if (_rawImg === "0" || _rawImg === "1") _guideImg = _rawImg === "1";
const _rawLnk = safeStorageGet("kec_guide_lnk");
if (_rawLnk === "0" || _rawLnk === "1") _guideLnk = _rawLnk === "1";
} catch (e) {}
const _GUIDE_ICO_Q = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4.9c0 1.8-2.7 2.5-2.7 2.5" stroke="#1d4ed8" stroke-width="2"/><circle cx="12" cy="16.5" r="1.1" fill="#1d4ed8"/></svg>';
const _GUIDE_ICO_ON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="1.8"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4.9c0 1.8-2.7 2.5-2.7 2.5" stroke="#ffffff" stroke-width="2.1"/><circle cx="12" cy="16.5" r="1.15" fill="#ffffff"/></svg>';
if (typeof document !== "undefined" && document.addEventListener) {
const _trackGuideEl = e => {
const t = e && e.target && e.target.closest ? e.target.closest("main button, main select, main input, main label.sw-row, main .opt, main .card-head") : null;
if (t) _lastGuideAnchor = t;
};
document.addEventListener("pointerdown", _trackGuideEl, { passive: true, capture: true });
document.addEventListener("change", _trackGuideEl, { passive: true, capture: true });
}
function hideMobGuideSpeedPop() {
clearTimeout(_mgsTimer);
const pop = document.getElementById("mobGuideSpeedPop");
if (pop) {
pop.classList.remove("show");
if ("inert" in pop) pop.inert = true;
pop.setAttribute && pop.setAttribute("aria-hidden", "true");
}
}
function showMobGuideSpeedPop(anchor) {
if (typeof window === "undefined") return;
const pop = document.getElementById("mobGuideSpeedPop");
if (!pop) return;
clearTimeout(_mgsTimer);
if (pop.querySelectorAll) {
pop.querySelectorAll(".mgs-btn[data-spd]").forEach(b => b.classList.toggle("on", Number(b.dataset.spd) === _guideSpd));
pop.querySelectorAll(".mgs-btn[data-opt]").forEach(b => {
const on = b.dataset.opt === "img" ? _guideImg : _guideLnk;
b.classList.toggle("on", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
const sndOnNow = typeof Drop !== "undefined" && Drop.isOn ? Drop.isOn() : true;
pop.querySelectorAll(".mgs-btn[data-snd]").forEach(b => {
const on = (b.dataset.snd === "1") === sndOnNow;
b.classList.toggle("on", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
}
if (anchor && anchor.getBoundingClientRect) {
const r = anchor.getBoundingClientRect();
if (r.height > 0) {
pop.style.top = `${Math.round(r.bottom + 8)}px`;
const vw = window.innerWidth || 360;
pop.style.right = `${Math.max(12, Math.round(vw - r.right))}px`;
}
}
if ("inert" in pop) pop.inert = false;
pop.setAttribute && pop.setAttribute("aria-hidden", "false");
pop.classList.add("show");
_mgsTimer = setTimeout(hideMobGuideSpeedPop, 3800);
}
if (typeof document !== "undefined" && document.addEventListener) {
document.addEventListener("click", e => {
const btn = e.target && e.target.closest ? e.target.closest("#mobGuideSpeedPop .mgs-btn") : null;
if (!btn) return;
const pop = document.getElementById("mobGuideSpeedPop");
if (btn.dataset.snd != null) {
const nextOn = btn.dataset.snd === "1";
if (typeof Drop !== "undefined" && Drop.setOn) Drop.setOn(nextOn);
safeStorageSet("kec_sound", nextOn ? "1" : "0");
if (pop && pop.querySelectorAll) {
pop.querySelectorAll(".mgs-btn[data-snd]").forEach(b => {
const on = (b.dataset.snd === "1") === nextOn;
b.classList.toggle("on", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
}
if (nextOn && typeof Drop !== "undefined" && Drop.play) Drop.play(0.8);
clearTimeout(_mgsTimer);
_mgsTimer = setTimeout(hideMobGuideSpeedPop, 3800);
return;
}
if (btn.dataset.opt) {
if (btn.dataset.opt === "img") {
_guideImg = !_guideImg;
safeStorageSet("kec_guide_img", _guideImg ? "1" : "0");
} else if (btn.dataset.opt === "lnk") {
_guideLnk = !_guideLnk;
safeStorageSet("kec_guide_lnk", _guideLnk ? "1" : "0");
}
if (pop && pop.querySelectorAll) {
pop.querySelectorAll(".mgs-btn[data-opt]").forEach(b => {
const on = b.dataset.opt === "img" ? _guideImg : _guideLnk;
b.classList.toggle("on", on);
b.setAttribute("aria-pressed", on ? "true" : "false");
});
}
clearTimeout(_mgsTimer);
_mgsTimer = setTimeout(hideMobGuideSpeedPop, 3800);
const gBox = document.getElementById("mobFloatGuide");
if (gBox && gBox.classList.contains("show") && _lastFloatGuideArgs) {
const a = _lastFloatGuideArgs;
showMobFloatGuide(a.html, a.anchor, a.fixedMs, a.mediaKey, true, a.isDeskHover);
}
return;
}
const spd = Number(btn.dataset.spd);
if (!Object.prototype.hasOwnProperty.call(_GUIDE_SPD_MUL, spd)) return;
_guideSpd = spd;
safeStorageSet("kec_guide_spd", String(spd));
if (pop && pop.querySelectorAll) {
pop.querySelectorAll(".mgs-btn[data-spd]").forEach(b => b.classList.toggle("on", Number(b.dataset.spd) === _guideSpd));
}
clearTimeout(_mgsTimer);
_mgsTimer = setTimeout(hideMobGuideSpeedPop, 220);
});
}
let _deskHoverOpenT = 0;
let _deskHoverCloseT = 0;
let _deskHoverPendingEl = null;
let _deskHoverShownEl = null;
let _deskHoverInBox = false;
function isDeskHoverMode() {
return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}
function hideMobFloatGuide(keepPendingHover) {
clearTimeout(_mfgTimer);
if (!keepPendingHover) {
clearTimeout(_deskHoverOpenT);
_deskHoverPendingEl = null;
}
clearTimeout(_deskHoverCloseT);
_deskHoverShownEl = null;
_deskHoverInBox = false;
window._mfgToken = (window._mfgToken || 0) + 1;
hideMobGuideSpeedPop();
const box = document.getElementById("mobFloatGuide");
if (box) box.classList.remove("show", "run", "is-desk-hover");
}
if (typeof document !== "undefined" && document.addEventListener) {
document.addEventListener("click", e => {
const box = document.getElementById("mobFloatGuide");
if (!box || !box.classList.contains("show")) return;
if (Date.now() - (window._mfgShownAt || 0) < 80) return;
const t = e && e.target;
if (t && t.closest && t.closest("#btnMobileGuide, #btnDeskGuide, #mobGuideSpeedPop, #mobFloatGuide a")) return;
hideMobFloatGuide();
}, false);
}
function showMobFloatGuide(html, anchor, fixedMs, mediaKey, keepSpeedPop, isDeskHover) {
if (typeof window === "undefined") return;
if (!html || !document.body) return;
if (!keepSpeedPop) hideMobGuideSpeedPop();
const box = document.getElementById("mobFloatGuide");
if (!box) return;
const plain = String(html).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
if (!plain) return;
const deskHover = Boolean(isDeskHover);
_lastFloatGuideArgs = { html, anchor, fixedMs, mediaKey: mediaKey || null, isDeskHover: deskHover };
const media = (mediaKey && typeof GUIDE_MEDIA !== "undefined" && GUIDE_MEDIA[mediaKey]) ? GUIDE_MEDIA[mediaKey] : null;
const showImg = Boolean(media && _guideImg && media.img);
const showLnk = Boolean(media && _guideLnk && media.url && /^https?:\/\//i.test(media.url));
const isPin = deskHover || (!fixedMs && _guideSpd === 0);
const mul = _GUIDE_SPD_MUL[_guideSpd] || 1.5;
const baseDur = Math.max(1100, Math.min(4250, 700 + plain.length * 24));
const dur = fixedMs || Math.round(baseDur * mul);
clearTimeout(_mfgTimer);
box.classList.remove("show", "run", "is-pin", "pos-below", "has-media", "is-desk-hover", "is-instant-hide", "is-preset-over-hud");
if (isPin) box.classList.add("is-pin");
if (deskHover) box.classList.add("is-desk-hover");
if (showImg) box.classList.add("has-media");
if (box.style) box.style.width = "";
const linkHtml = showLnk
? `<a class="mfg-ext" href="${media.url}" target="_blank" rel="noopener" title="${media.alt} 현장 자재 도감 보기" aria-label="${media.alt} 현장 자재 도감 열기">↗</a>`
: "";
const thumbHtml = showImg
? `<div class="mfg-thumb"><img src="${media.img[0]}" data-fb="${media.img[1]}" alt="${media.alt}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div>`
: "";
box.innerHTML = showImg
? `<div class="mfg-wrap">${thumbHtml}<div class="mfg-txt">${html}${linkHtml}</div></div><div class="mfg-tail"></div>`
: `<div class="mfg-txt">${html}${linkHtml}</div><div class="mfg-tail"></div>`;
if (!isPin && box.style && typeof box.style.setProperty === "function") {
box.style.setProperty("--mfg-dur", `${dur}ms`);
}
try {
const txtEl = box.querySelector && box.querySelector(".mfg-txt");
if (!showImg && txtEl && typeof document.createRange === "function" && typeof document.createTreeWalker === "function") {
const baseH = box.offsetHeight || 0;
const origW = box.offsetWidth || 0;
const range = document.createRange();
const lineMap = new Map();
const walker = document.createTreeWalker(txtEl, NodeFilter.SHOW_TEXT, null);
let node;
while ((node = walker.nextNode())) {
if (!node.nodeValue || !node.nodeValue.trim()) continue;
range.selectNodeContents(node);
const rects = range.getClientRects();
for (let i = 0; i < rects.length; i++) {
const rc = rects[i];
if (rc.width <= 0.5 || rc.height <= 0.5) continue;
const rowKey = Math.round(rc.top / 6);
const prev = lineMap.get(rowKey);
if (!prev) lineMap.set(rowKey, { l: rc.left, r: rc.right });
else { prev.l = Math.min(prev.l, rc.left); prev.r = Math.max(prev.r, rc.right); }
}
}
let maxLineW = 0;
lineMap.forEach(v => { const w = v.r - v.l; if (w > maxLineW) maxLineW = w; });
const cs = window.getComputedStyle ? window.getComputedStyle(box) : null;
const extraX = cs
? (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) + (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0)
: 31;
const tightW = Math.ceil(maxLineW + extraX + 4);
if (maxLineW > 20 && tightW < origW - 4) {
box.style.width = `${tightW}px`;
if (baseH > 0 && box.offsetHeight > baseH + 2) {
box.style.width = `${Math.min(origW, tightW + 14)}px`;
if (box.offsetHeight > baseH + 2) box.style.width = "";
}
}
}
} catch (_) {}
const placeGuide = () => {
const bw = Math.ceil(Math.max(box.offsetWidth || 0, box.getBoundingClientRect ? box.getBoundingClientRect().width : 0)) || 260;
const bh = box.offsetHeight || 64;
const vw = window.innerWidth || 360;
const vh = window.innerHeight || 740;
const sx = window.scrollX || window.pageXOffset || 0;
const sy = window.scrollY || window.pageYOffset || 0;
const isDesk = vw >= 880;
const liveEl = isDesk ? null : document.getElementById("liveBar");
const safeTop = isDesk ? 12 : ((liveEl && liveEl.getBoundingClientRect ? liveEl.getBoundingClientRect().bottom : 86) + 10);
let left = Math.round((vw - bw) / 2);
let top = safeTop;
let placedBelow = false;
let anchorCx = vw / 2;
if (anchor && anchor.getBoundingClientRect) {
const r = anchor.getBoundingClientRect();
if (r.width > 0 && r.height > 0) {
anchorCx = r.left + r.width / 2;
left = Math.round(anchorCx - bw / 2);
const isPresetOverHud = Boolean(!isDesk && anchor && anchor.closest && anchor.closest("#grpBldg"));
box.classList.toggle("is-preset-over-hud", isPresetOverHud);
const aboveTop = Math.round(r.top - bh - 10);
if (isPresetOverHud) {
top = Math.max(8, aboveTop);
placedBelow = false;
} else if (aboveTop >= safeTop) {
top = aboveTop;
placedBelow = false;
} else {
const belowTop = Math.round(r.bottom + 12);
top = (belowTop + bh <= vh - 12) ? belowTop : Math.max(safeTop, Math.min(vh - bh - 12, aboveTop));
placedBelow = top >= r.bottom;
}
}
}
const colEl = isDesk && document.querySelector ? document.querySelector(".steps-col") : null;
const colRect = colEl && colEl.getBoundingClientRect ? colEl.getBoundingClientRect() : null;
const minLeft = colRect ? Math.max(12, Math.round(colRect.left)) : 12;
const maxRight = colRect ? Math.min(vw - 12, Math.round(colRect.right)) : (vw - 12);
left = Math.max(minLeft, Math.min(Math.max(minLeft, maxRight - bw), left));
left = Math.max(12, Math.min(Math.max(12, vw - bw - 12), left));
const minTopBound = box.classList.contains("is-preset-over-hud") ? 8 : safeTop;
top = Math.max(minTopBound, Math.min(Math.max(minTopBound, vh - bh - 12), top));
const arrowX = Math.max(22, Math.min(bw - 22, Math.round(anchorCx - left)));
box.classList.toggle("pos-below", placedBelow);
if (box.style && typeof box.style.setProperty === "function") {
box.style.setProperty("--mfg-ax", `${arrowX}px`);
box.style.setProperty("--mfg-ox", `${arrowX}px`);
box.style.setProperty("--mfg-oy", placedBelow ? "0%" : "100%");
}
box.style.left = `${left + sx}px`;
box.style.top = `${top + sy}px`;
};
const myToken = (window._mfgToken = (window._mfgToken || 0) + 1);
window._mfgShownAt = Date.now();
placeGuide();
void box.offsetWidth;
box.classList.add("show");
if (typeof requestAnimationFrame === "function") requestAnimationFrame(placeGuide);
const syncPos = () => {
if (window._mfgToken === myToken && box.classList.contains("show")) placeGuide();
};
if (showImg) {
const imgEl = box.querySelector && box.querySelector(".mfg-thumb img");
if (imgEl) {
imgEl.addEventListener("load", syncPos, { once: true });
imgEl.addEventListener("error", () => {
const fb = imgEl.getAttribute("data-fb");
if (fb && imgEl.src !== fb) {
imgEl.removeAttribute("data-fb");
imgEl.src = fb;
} else if (imgEl.parentElement) {
imgEl.parentElement.style.display = "none";
box.classList.remove("has-media");
syncPos();
}
});
}
}
if (typeof requestAnimationFrame === "function") {
requestAnimationFrame(() => requestAnimationFrame(syncPos));
}
setTimeout(syncPos, 80);
if (!isPin) {
if (typeof requestAnimationFrame === "function") {
requestAnimationFrame(() => box.classList.add("run"));
}
_mfgTimer = setTimeout(() => box.classList.remove("show", "run"), dur);
}
}
function syncGuideButtonsUi() {
if (document.body && document.body.classList) document.body.classList.toggle("desk-guide-on", mobGuideOpen);
["btnMobileGuide", "btnDeskGuide"].forEach(id => {
const b = document.getElementById(id);
if (!b) return;
b.classList.toggle("on", mobGuideOpen);
b.setAttribute("aria-expanded", String(mobGuideOpen));
b.setAttribute("aria-label", mobGuideOpen ? "항목 설명 켜짐 (눌러서 끄기)" : "항목 설명 보기");
b.title = mobGuideOpen ? "항목 설명 켜짐 (눌러서 끄기)" : "항목 설명 보기";
if (b.classList && b.classList.contains("cdo-help-btn")) { b.textContent = "도움말"; } else { b.innerHTML = mobGuideOpen ? _GUIDE_ICO_ON : _GUIDE_ICO_Q; }
});
}
function toggleMobGuide(triggerBtn) {
mobGuideOpen = !mobGuideOpen;
safeStorageSet("kec_guide_open", mobGuideOpen ? "1" : "0");
if (mobGuideOpen && !alertCollapsed) { alertCollapsed = true; renderTopAlerts(); }
if (mobGuideOpen && whyOpen) toggleWhy();
syncGuideButtonsUi();
const drop = document.getElementById("mobileGuideDrop");
if (drop) drop.classList.remove("open");
if (mobGuideOpen) {
const anchor = (triggerBtn && triggerBtn.getBoundingClientRect)
? triggerBtn
: document.getElementById((typeof window !== "undefined" && window.innerWidth >= 880) ? "btnDeskGuide" : "btnMobileGuide");
showMobGuideSpeedPop(anchor);
} else {
hideMobFloatGuide();
}
}
document.getElementById("btnMobileWhy").addEventListener("click", toggleWhy);
document.getElementById("btnCloseMobWhy").addEventListener("click", () => { if (whyOpen) toggleWhy(); });
document.getElementById("btnMobileGuide").addEventListener("click", function () { toggleMobGuide(this); });
document.getElementById("btnDeskGuide")?.addEventListener("click", function () { toggleMobGuide(this); });
syncGuideButtonsUi();
hideMobGuideSpeedPop();
document.getElementById("btnCloseSheet").addEventListener("click", () => sheetBg.classList.remove("open"));
sheetBg.addEventListener("click", e => { if (e.target === sheetBg) sheetBg.classList.remove("open"); });
document.getElementById("btnRunReport").addEventListener("click", () => { sheetBg.classList.remove("open"); openReportPreview("pdf"); });
let _mqRaf = 0;
let _mqRzT = 0;
function fitMobHudRow1() {
  // Unified 3-column CSS grid handles column widths cleanly on both mobile and desktop
}
function refreshMobWireMarquee(){
if(typeof requestAnimationFrame!=="function")return;
const els=["mobHudWire","mobHudPipe","deskHudWire","deskHudPipe"].map(i=>document.getElementById(i)).filter(e=>e?.parentElement&&e.style?.setProperty);
if(!els.length)return;
if(typeof cancelAnimationFrame==="function")cancelAnimationFrame(_mqRaf);
for(const e of els){e.classList.remove("is-marquee");e.style.removeProperty("--mq-dist");e.style.removeProperty("--mq-dur");}
_mqRaf=requestAnimationFrame(()=>{
fitMobHudRow1();
let m=0,a=[];
for(const e of els){const cw=e.parentElement.clientWidth;if(cw<=0)continue;const d=Math.ceil(Math.max(e.scrollWidth,e.getBoundingClientRect().width)-(cw-16));if(d>1){a.push([e,d]);if(d>m)m=d;}}
if(!a.length)return;
const t=Math.max(4.5,Math.min(12,m/24+3)).toFixed(1)+"s";
for(const [e,d] of a){e.style.setProperty("--mq-dist",`-${d}px`);e.style.setProperty("--mq-dur",t);}
void a[0][0].offsetWidth;
for(const [e] of a)e.classList.add("is-marquee");
});
}
if (typeof window !== "undefined" && window.addEventListener) {
const _onMqResize = () => { clearTimeout(_mqRzT); _mqRzT = setTimeout(refreshMobWireMarquee, 120); };
window.addEventListener("resize", _onMqResize);
window.addEventListener("orientationchange", _onMqResize);
window.addEventListener("load", refreshMobWireMarquee);
window.addEventListener("pageshow", _onMqResize);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshMobWireMarquee);
}
document.getElementById("btnBig").addEventListener("click", function() {
const on = document.documentElement.classList.toggle("big");
this.classList.toggle("on", on);
this.innerHTML = on ? '<span class="hb-ic">🔎 </span>작게' : '<span class="hb-ic">🔍 </span>크게';
safeStorageSet("kec_large", on ? "1" : "0");
refreshMobWireMarquee();
});
let _activePresetSnap = null;
function getCardStateSnapshot() {
const g = id => {
const el = document.getElementById(id);
if (!el) return "";
return el.type === "checkbox" ? (el.checked ? "1" : "0") : String(el.value ?? "");
};
const _sc = g("chkSc") === "1";
return JSON.stringify([
st.supply, st.phase, st.sys, st.rcd, st.breaker, st.curve, st.manualIn, _sc ? st.scMode : "",
st.zone, st.route, st.conduit, st.cable, st.manualSize, st.bundle, st.circuits, st.cg, st.layout, st.tiers, st.temp, st.soil, st.len, st.parallel, st.vdMode,
st.load, st.cap, st.capMode, st.motorMode, st.dolDuty, st.ydSec,
g("chkSc"), _sc ? g("inpTrKva") : "", _sc ? g("inpTrZ") : "", _sc ? g("inpIsc") : "", _sc ? g("inpScTime") : "", _sc ? g("inpScIcu") : "",
g("chkPeUnprot"), g("chkParallel"), g("chkMixed"), g("selMixedSize"), g("inpMixedCount"),
g("chkCeil"), g("chkUg20"), g("inpUpVd"), g("selPf"), g("selEff"), g("selHarm")
]);
}
let _capturingPreset = false;
let _motorDolManual = false;
let _pUndo=null;
const _serD=()=>window._defSumSets?{s1:[...(window._defSumSets.sum1||[])],s2:[...(window._defSumSets.sum2||[])],s3:[...(window._defSumSets.sum3||[])]}:null;
const _desD=d=>d&&d.s1?{sum1:new Set(d.s1),sum2:new Set(d.s2||[]),sum3:new Set(d.s3||[])}:null;
const _PDEF={biz:{s1:["고압수전","3상4선","TN","MCCB(KS)"],s2:["트레이","F-CV","단독","40℃","30m"],s3:["전력","22kW","역률0.90","효율1.00"]},shop:{s1:["저압수전","3상4선","TN","ELB(KS) 30mA"],s2:["일반 배관","HI-VE","F-CV","단독","30℃","20m"],s3:["전력","15kW","역률0.90","효율1.00"]},motor:{s1:["고압수전","3상3선","TN","MCCB(KS)"],s2:["일반 배관","C관","F-CV","단독","40℃","30m"],s3:["전동기","직입기동","7.5kW","역률0.85","효율0.90"]},home:{s1:["저압수전","단상2선","TN","ELB(KS) 30mA"],s2:["일반 배관","PF관","HFIX","단독","30℃","20m"],s3:["전력","3.5kW","역률0.95","효율1.00"]}};
const _capDom=()=>{const o={};document.querySelectorAll("main input[id],main select[id]").forEach(e=>{o[e.id]=e.type==="checkbox"?e.checked:e.value;});return o;};
bindSeg("grpBldg", v => {
const _wM=Boolean(document.querySelector("#sum1 .is-mod,#sum2 .is-mod,#sum3 .is-mod")||(_activePresetSnap&&getCardStateSnapshot()!==_activePresetSnap));
if(v===st.bldg&&!_wM){showToast((v==="home"?"주택":v==="motor"?"공장":v==="shop"?"상가":"빌딩")+" 기본값 상태입니다",false);return;}
_pUndo=_wM?{st:JSON.parse(JSON.stringify(st)),dom:_capDom(),th:(document.getElementById("selTemp")||{}).innerHTML||"",tz:typeof trZManual!=="undefined"?trZManual:false,md:_motorDolManual,s:_activePresetSnap,d:_serD()}:null;
const _uFn=_pUndo?()=>{const u=_pUndo;_pUndo=null;Object.assign(st,u.st);if(typeof trZManual!=="undefined")trZManual=u.tz;_motorDolManual=u.md;renderRoutes();if(typeof syncLayoutOptions==="function")syncLayoutOptions();st.layout=u.st.layout;const te=document.getElementById("selTemp");if(te&&u.th)te.innerHTML=u.th;Object.keys(u.dom).forEach(i=>{const e=document.getElementById(i);if(!e)return;if(e.type==="checkbox")e.checked=Boolean(u.dom[i]);else e.value=u.dom[i];});_activePresetSnap=u.s;window._defSumSets=_desD(u.d);syncUI();showToast("이전 입력값으로 복구했습니다",false);}:null;
_capturingPreset = true;
_motorDolManual = false;
if (typeof BLUR_CLAMP_NOTES !== "undefined") BLUR_CLAMP_NOTES = [];
st.bldg = v;
st.manualIn = ""; st.manualSize = "";
st.sys = "TN"; st.rcd = "0"; st.curve = "C";
st.zone = "air"; st.soil = "normal"; st.vdMode = "simple"; st.capMode = "kw";
st.parallel = "2"; st.tiers = "1"; st.layout = "ladder";
st.motorMode = "dol"; st.dolDuty = "normal"; st.ydSec = "main";
st.scMode = "tr";
st.scUpOpen = false;
st.scUpFeeders = [{ phase: "3p", sq: 50, runs: 1, len: 30 }];
document.getElementById("chkSc").checked = false;
document.getElementById("chkPeUnprot").checked = false;
document.getElementById("chkParallel").checked = false;
document.getElementById("chkMixed").checked = false;
document.getElementById("chkCeil").checked = false;
document.getElementById("chkUg20").checked = false;
document.getElementById("inpUpVd").value = "0";
document.getElementById("selHarm").value = "0";
const _mxSz = document.getElementById("selMixedSize"); if (_mxSz) _mxSz.value = "4";
const _mxCnt = document.getElementById("inpMixedCount"); if (_mxCnt) _mxCnt.value = "2";
const _isc = document.getElementById("inpIsc"); if (_isc) _isc.value = "10";
const _sct = document.getElementById("inpScTime"); if (_sct) _sct.value = "0.1";
const _tk = document.getElementById("inpTrKva"); if (_tk) _tk.value = "500";
const _tz = document.getElementById("inpTrZ"); if (_tz) _tz.value = "4.0";
const _pn = document.getElementById("selPipeNum"); if (_pn) _pn.value = "2";
trZManual = false;
document.querySelectorAll(".card.open").forEach(c => c.classList.remove("open"));
const icuEl = document.getElementById("inpScIcu");
const capEl = document.getElementById("inpCap");
const lenEl = document.getElementById("inpLen");
if (v === "home") {
st.supply = "LV"; st.scMode = "direct"; st.phase = "single2w"; st.breaker = "mccb_ks"; st.rcd = "30";
st.route = "wall_conduit"; st.conduit = "PF"; st.cable = "HFIX";
st.bundle = "single"; st.circuits = "1"; st.cg = "shared";
st.temp = "30"; st.len = "20"; st.load = "power"; st.capMode = "kw"; st.cap = "3.5";
icuEl.value = "10"; capEl.value = "3.5"; lenEl.value = "20";
document.getElementById("selPf").value = "0.95";
document.getElementById("selEff").value = "1.00";
showToast("주택 기본값 적용",true,_uFn);
} else if (v === "shop") {
st.supply = "LV"; st.scMode = "direct"; st.phase = "three4w"; st.breaker = "mccb_ks"; st.rcd = "30";
st.route = "wall_conduit"; st.conduit = "HI_VE"; st.cable = "FCV_MULTI";
st.bundle = "single"; st.circuits = "1"; st.cg = "shared";
st.temp = "30"; st.len = "20"; st.load = "power"; st.capMode = "kw"; st.cap = "15";
icuEl.value = "10"; capEl.value = "15"; lenEl.value = "20";
document.getElementById("selPf").value = "0.90";
document.getElementById("selEff").value = "1.00";
showToast("상가 기본값 적용",true,_uFn);
} else if (v === "motor") {
st.supply = "HV"; st.phase = "three3w"; st.breaker = "mccb_ks"; st.rcd = "0";
st.route = "wall_conduit"; st.conduit = "C"; st.cable = "FCV_MULTI";
st.bundle = "single"; st.circuits = "1"; st.cg = "shared";
st.temp = "40"; st.len = "30"; st.load = "motor"; st.capMode = "kw"; st.cap = "7.5";
st.motorMode = "dol"; st.dolDuty = "normal"; st.ydSec = "main";
icuEl.value = "25"; capEl.value = "7.5"; lenEl.value = "30";
document.getElementById("selPf").value = "0.85";
document.getElementById("selEff").value = "0.90";
showToast("공장 기본값 적용",true,_uFn);
} else {
st.supply = "HV"; st.phase = "three4w"; st.breaker = "mccb_ks";
st.route = "ladder_tray"; st.conduit = "HI_VE"; st.cable = "FCV_MULTI";
st.bundle = "single"; st.circuits = "1"; st.cg = "shared";
st.temp = "40"; st.len = "30"; st.load = "power"; st.capMode = "kw"; st.cap = "22";
icuEl.value = "25"; capEl.value = "22"; lenEl.value = "30";
document.getElementById("selPf").value = "0.90";
document.getElementById("selEff").value = "1.00";
showToast("빌딩 기본값 적용",true,_uFn);
}
renderRoutes();
syncLayoutOptions();
const tempEl = document.getElementById("selTemp");
if (tempEl) {
tempEl.innerHTML = `<option value="30">30℃ (시원한 실내)</option><option value="35">35℃ (일반 실내)</option><option value="40">40℃ (기본 기준)</option><option value="45">45℃ (기계실·옥외)</option><option value="50">50℃ (고온 구역)</option><option value="55">55℃ (열원 인접)</option><option value="60">60℃ (고열 구역)</option><option value="65">65℃ (XLPE 전용)</option>`;
tempEl.value = st.temp;
}
document.getElementById("selCircuits").value = st.circuits;
document.getElementById("selCapMode").value = st.capMode;
window._defSumSets = null;
setGuide("guide1", GUIDE.bldg[v], "preset_" + v);
if ((window.innerWidth || 999) < 880) scrollToCollapsedTop();
});
bindSeg("grpSupply", v => { st.supply = v; if (v === "LV") st.scMode = "direct"; setGuide("guide1", GUIDE.supply[v], "supply_" + v); });
bindSeg("grpPhase", v => { st.phase = v; autoSyncMotorMode(); setGuide("guide1", GUIDE.phase[v], "phase_" + v); });
bindSeg("grpBreaker", v => {
st.breaker = v;
if (st.manualIn) {
const _nr = (KEC_DATA.breakers[v] && KEC_DATA.breakers[v].ratings) || [];
if (!_nr.includes(Number(st.manualIn))) {
const _pi = st.manualIn;
st.manualIn = "";
const _lm = { mccb_ks: "MCCB(KS)", mccb_iec: "MCCB(IEC)", mcb: "MCB" };
showToast(`${_lm[v] || v}에 없는 수동값 ${_pi}A를 해제하고 자동 추천으로 복원했습니다`);
}
}
const icuEl = document.getElementById("inpScIcu");
if (v === "mcb" && Number(icuEl.value) >= 18) icuEl.value = "10";
else if (v !== "mcb" && Number(icuEl.value) <= 10) icuEl.value = "25";
setGuide("guide1", GUIDE.breaker[v], v);
});
bindSeg("grpCurve", v => { st.curve = v; setGuide("guide1", GUIDE.curve[v], "curve_" + v); });
bindSeg("grpSys", v => {
st.sys = v;
if (v === "TN") st.rcd = "0";
else if (v === "TT" && st.rcd === "0") st.rcd = "30";
setGuide("guide1", GUIDE.sys[v], "sys_" + v);
});
bindSeg("grpScMode", v => {
st.scMode = v;
setGuide("guide1", v === "tr"
? "변압기 바로 뒤 메인 배전반을 계산할 때 고르세요. 변압기 용량·%Z로 합선 전류를 자동 계산합니다."
: "변압기에서 떨어진 분전반이거나 이미 알고 있는 합선 전류(kA)를 직접 넣을 때 고르세요.", v === "tr" ? "sc_tr" : "sc_decay");
});
function syncScIcuChipsUI(scOn) {
const icuChipsEl = document.getElementById("grpScIcu");
const icuMetaEl = document.getElementById("scIcuMetaLbl");
const icuSymEl = document.getElementById("scIcuSymBadge");
if (!icuChipsEl || typeof getScIcuCatalogPlan !== "function") return;
const up = getCurrentScUpstream();
const plan = getScIcuCatalogPlan(st, typeof LAST_RES !== "undefined" ? LAST_RES : null, up.finalKa);
if (icuMetaEl) icuMetaEl.textContent = `시판 추천 · ${plan.typeLabel}`;
if (icuSymEl) icuSymEl.textContent = plan.sym;
const curIcuVal = Number(document.getElementById("inpScIcu")?.value || 0);
if (plan.chips && plan.chips.length) {
icuChipsEl.style.display = "flex";
const afTag = plan.frameUpAf ? ` (${plan.frameUpAf}AF)` : "";
icuChipsEl.innerHTML = plan.chips.map((ka, idx) => {
const isOn = Math.abs(curIcuVal - ka) < 0.05;
const tag = idx === 0 ? "최소 " : "";
return `<button class="opt${isOn ? " on" : ""}" data-scicu-val="${ka}" data-val="${ka}" type="button">${tag}${ka}kA${afTag}</button>`;
}).join("");
} else {
icuChipsEl.style.display = "none";
icuChipsEl.innerHTML = "";
}
}
function syncScUpstreamUI(scOn) {
const up = getCurrentScUpstream();
const startEl = document.getElementById("scStartKa");
const finalEl = document.getElementById("scFinalKa");
const dotMid = document.getElementById("scDotMid");
const colBox = document.getElementById("scUpCollapsed");
const wrapBox = document.getElementById("scUpWrap");
const gLnk = document.getElementById("scGuideLnk");
if (startEl) startEl.textContent = fmtScKaLabel(up.startKa);
if (finalEl) finalEl.textContent = "최종 " + fmtScKaLabel(up.finalKa);
const isOpen = Boolean(scOn && st.scUpOpen);
if (dotMid) dotMid.classList.toggle("inactive", !isOpen);
if (colBox) colBox.style.display = isOpen ? "none" : "block";
if (wrapBox) wrapBox.classList.toggle("open", isOpen);
if (gLnk) {
gLnk.href = _SPRING_BLOG_SC2;
gLnk.textContent = isOpen ? "3단계 계산 설명서 ↗" : "계산 설명서 ↗";
}
if (!isOpen) return;
const list = document.getElementById("scUpList");
const addBtn = document.getElementById("btnScUpAdd");
const sizeWarn = document.getElementById("scUpSizeWarn");
if (!list) return;
if (!Array.isArray(st.scUpFeeders) || !st.scUpFeeders.length) {
st.scUpFeeders = [{ phase: isSinglePhase(st.phase) ? "1p" : "3p", sq: 50, runs: 1, len: 30 }];
}
const is1pMain = isSinglePhase(st.phase);
const is3p3w = st.phase === "three3w";
let locked1p = is1pMain;
list.innerHTML = "";
st.scUpFeeders.slice(0, 2).forEach((f, idx) => {
if (is3p3w) f.phase = "3p";
else {
if (locked1p) f.phase = "1p";
if (f.phase === "1p") locked1p = true;
}
const kaVal = up.stepKas[idx];
const kaTxt = kaVal != null ? ("→ " + fmtScKaLabel(kaVal)) : "";
const p3Dis = !is3p3w && ((idx > 0 && st.scUpFeeders[idx - 1].phase === "1p") || is1pMain);
const p1Dis = is3p3w;
const sqOpts = _SC_UP_SIZES.map(sz => `<option value="${sz}"${Number(f.sq) === sz ? " selected" : ""}>${sz}mm²</option>`).join("");
const runOpts = [1, 2, 3, 4].map(n => `<option value="${n}"${Number(f.runs) === n ? " selected" : ""}>×${n}조</option>`).join("");
const row = document.createElement("div");
row.className = "sc-up-row";
row.innerHTML = `<div class="sc-up-row-top"><span class="sc-up-row-title">${idx + 2}차 <span class="sc-ka-pill">${kaTxt}</span></span><button type="button" class="sc-up-del" data-scup-del="${idx}" aria-label="${idx + 2}차 간선 삭제">×</button></div>`
+ `<div class="sc-up-inputs">`
+ `<select data-scup-idx="${idx}" data-scup-k="phase" aria-label="상수"><option value="3p"${f.phase === "3p" ? " selected" : ""}${p3Dis ? " disabled" : ""}>3상</option><option value="1p"${f.phase === "1p" ? " selected" : ""}${p1Dis ? " disabled" : ""}>단상</option></select>`
+ `<select data-scup-idx="${idx}" data-scup-k="sq" aria-label="전선 굵기">${sqOpts}</select>`
+ `<select data-scup-idx="${idx}" data-scup-k="runs" aria-label="병렬 조수">${runOpts}</select>`
+ `<div class="sc-up-len-wrap"><input type="number" inputmode="numeric" data-scup-idx="${idx}" data-scup-k="len" value="${f.len}" min="0" max="500" step="5" aria-label="거리 미터"><span class="sc-up-len-unit">m</span></div>`
+ `</div>`;
list.appendChild(row);
});
if (addBtn) {
addBtn.disabled = st.scUpFeeders.length >= 2;
addBtn.textContent = st.scUpFeeders.length >= 2 ? "최대 3차까지 입력됨" : "+ 3차 추가";
}
// Guardrail 2: cross-section inversion check (2nd vs 3rd + upstream vs current route wire) & 3p3w lock note
if (sizeWarn) {
const warns = [];
const segs = st.scUpFeeders.slice(0, 2);
if (segs.length === 2 && (segs[0].sq * segs[0].runs) < (segs[1].sq * segs[1].runs)) {
warns.push(`참고: 2차 간선(${segs[0].sq}mm²×${segs[0].runs}조)이 3차 간선(${segs[1].sq}mm²×${segs[1].runs}조)보다 가늘게 입력되어 있습니다.`);
}
const lastSeg = segs.length ? segs[segs.length - 1] : null;
const curRecSize = (typeof LAST_RES !== "undefined" && LAST_RES && LAST_RES.selected) ? Number(LAST_RES.selected.size || 0) : 0;
const curRuns = document.getElementById("chkParallel")?.checked ? Math.max(2, Number(st.parallel) || 2) : 1;
if (lastSeg && curRecSize > 0 && (lastSeg.sq * lastSeg.runs) < (curRecSize * curRuns)) {
warns.push(`참고: 앞쪽 간선(${lastSeg.sq}mm²×${lastSeg.runs}조)이 현재 설계 중인 부하측 전선(${curRecSize}mm²×${curRuns}조)보다 가늘게 입력되어 있습니다.`);
}
if (is3p3w) {
warns.push("안내: 3상3선은 중성선이 없어 앞쪽 간선이 3상으로 고정됩니다.");
}
const invMsg = warns.join(" ");
sizeWarn.textContent = invMsg;
sizeWarn.classList.toggle("show", Boolean(invMsg));
}
}
document.getElementById("btnScUpToggle")?.addEventListener("click", () => {
st.scUpOpen = true;
if (!Array.isArray(st.scUpFeeders) || !st.scUpFeeders.length) {
st.scUpFeeders = [{ phase: isSinglePhase(st.phase) ? "1p" : "3p", sq: 50, runs: 1, len: 30 }];
}
syncUI();
});
document.getElementById("btnScUpCollapse")?.addEventListener("click", () => {
st.scUpOpen = false;
syncUI();
});
document.getElementById("btnScUpAdd")?.addEventListener("click", () => {
if (!Array.isArray(st.scUpFeeders)) st.scUpFeeders = [];
if (st.scUpFeeders.length >= 2) return;
const _is3p3wAdd = st.phase === "three3w";
st.scUpFeeders.push({ phase: _is3p3wAdd ? "3p" : "1p", sq: _is3p3wAdd ? 16 : 2.5, runs: 1, len: 20 });
syncUI();
});
document.getElementById("scUpList")?.addEventListener("change", e => {
const el = e.target;
if (!el || el.dataset.scupIdx == null) return;
const idx = Number(el.dataset.scupIdx);
const k = el.dataset.scupK;
if (!st.scUpFeeders[idx]) return;
if (k === "phase") {
st.scUpFeeders[idx].phase = st.phase === "three3w" ? "3p" : (el.value === "1p" ? "1p" : "3p");
} else {
let v = Number(el.value);
if (k === "len") v = Math.min(500, Math.max(0, isNaN(v) ? 0 : v));
if (k === "runs") v = Math.min(4, Math.max(1, Math.round(isNaN(v) ? 1 : v)));
st.scUpFeeders[idx][k] = v;
}
syncUI();
});
document.getElementById("scUpList")?.addEventListener("click", e => {
const btn = e.target.closest ? e.target.closest("[data-scup-del]") : null;
if (!btn) return;
const idx = Number(btn.dataset.scupDel);
st.scUpFeeders.splice(idx, 1);
if (!st.scUpFeeders.length) st.scUpOpen = false;
syncUI();
});
document.getElementById("grpScIcu")?.addEventListener("click", e => {
const btn = e.target.closest ? e.target.closest("[data-scicu-val]") : null;
if (!btn) return;
const v = btn.dataset.scicuVal;
const el = document.getElementById("inpScIcu");
if (el) {
el.value = String(v);
el.dispatchEvent(new Event("input", { bubbles: true }));
}
const sym = document.getElementById("scIcuSymBadge")?.textContent || "Icu";
setGuide("guide1", `합선 순간 차단기가 터지지 않고 끊어낼 힘(${sym} ${v} kA)을 반영했습니다. 예상 단락전류보다 커야 안전합니다.`, "sc_why");
showToast(`✓ ${sym} ${v}kA 반영 · 기존 설비는 현장 차단기 명판 값과 대조하세요`);
});
bindSeg("grpScTime", v => {
document.getElementById("inpScTime").value = v;
setGuide("guide1", `합선 시 차단기가 끊는 시간(${v}초)입니다. 보통 0.1초를 두고, 고속 차단기 성적서가 있을 때만 줄이세요.`, "sc_solution");
});
bindSeg("grpMotorMode", v => {
const isThreePhNow = st.phase === "three4w" || st.phase === "three3w";
_motorDolManual = (v === "dol");
if (v === "yd" && !isThreePhNow) {
showToast("Y-Δ 기동은 3상 배전에서만 사용할 수 있습니다");
setGuide("guide3", "Y-Δ 기동은 3상 전용입니다. 단상 배전에서는 직입(DOL) 또는 인버터(VFD)를 선택하세요.");
return;
}
st.motorMode = v;
if (v === "dol") {
setGuide("guide3", "스위치로 바로 켜는 일반 모터입니다. 켤 때 전류가 커 차단기를 넉넉히 잡고, 과부하는 EOCR이 막습니다.", "motor_dol");
} else if (v === "yd") {
setGuide("guide3", "약하게 출발해 속도가 붙으면 전환하는 모터입니다. 시동 부담이 적고, 과부하는 별도 EOCR이 막습니다.", "motor_yd");
} else {
if (st.phase === "three4w" && document.getElementById("selHarm").value === "0") {
document.getElementById("selHarm").value = "20";
showToast("인버터 고조파(15~33%) 기준 자동 반영", true);
}
setGuide("guide3", "인버터로 부드럽게 출발하는 모터입니다. 차단기를 안 키워도 되며, 누전차단기는 인버터용을 쓰세요.", "motor_vfd");
}
});
bindSeg("grpDolDuty", v => {
st.dolDuty = v;
setGuide("guide3", v === "normal"
? "펌프·소형 팬처럼 켜자마자 3초 안에 금방 속도가 붙는 보통 모터일 때 고르세요."
: "대형 팬·컨베이어처럼 가속이 10초 가까이 걸리는 무거운 모터일 때 고르세요. 차단기를 더 넉넉히 잡습니다.", v==="normal"?"motor_duty_3s":"motor_duty_10s");
});
bindSeg("grpYdSec", v => {
st.ydSec = v;
setGuide("guide3", v === "main"
? "차단기→제어반 구간(3가닥)을 계산할 때 고르세요. 모터 전류 100%가 그대로 흐릅니다."
: "제어반→모터 구간(6가닥)을 계산할 때 고르세요. 전류가 58%로 나뉘어 선이 가늘어집니다.", v==="main"?"motor_yd_main":"motor_yd_branch");
});
document.getElementById("chkParallel").addEventListener("change", e => {
if (e.target.checked && (st.route === "wall_conduit" || st.route === "insulated_wall" || st.route === "ground_duct")) st.cg = "separate";
setGuide("guide2", e.target.checked
? `100A 이상 대형 간선에서 선이 너무 굵어 시공이 힘들 때 켜세요. ${st.parallel}가닥으로 나눠 굵기를 줄입니다.`
: "병렬 포설 해제: 일반 1회로 단독 전선 기준으로 계산합니다.", getRouteParToggleMedia());
syncUI();
});
bindSeg("grpParN", v => {
st.parallel = v;
setGuide("guide2", `내 회로 전류를 ${v}가닥으로 나눠 흘립니다. 전선 굵기와 전압 강하(1/${v})를 크게 줄일 때 고르세요.`, getRouteParMedia(v));
});
bindSeg("grpZone", v => {
if (v === "ug" && (Number(st.circuits) >= 2 || document.getElementById("chkParallel")?.checked)) st.cg = "separate";
st.zone = v;
if (v === "air") document.getElementById("chkUg20").checked = false;
else { document.getElementById("chkCeil").checked = false; document.getElementById("chkMixed").checked = false; }
st.conduit = v === "ug" ? "ELP" : "HI_VE";
const stEl = document.getElementById("selTemp");
if (v === "ug") {
stEl.innerHTML = `<option value="15">15℃ (지중 저온)</option><option value="20" selected>20℃ (기본·KESC 원표)</option><option value="25">25℃</option><option value="30">30℃ (현장 보수)</option><option value="35">35℃</option><option value="40">40℃</option><option value="45">45℃</option><option value="50">50℃</option>`;
st.temp = "20";
} else {
stEl.innerHTML = `<option value="30">30℃ (시원한 실내)</option><option value="35">35℃ (일반 실내)</option><option value="40" selected>40℃ (기본 기준)</option><option value="45">45℃ (기계실·옥외)</option><option value="50">50℃ (고온 구역)</option><option value="55">55℃ (열원 인접)</option><option value="60">60℃ (고열 구역)</option><option value="65">65℃ (XLPE 전용)</option>`;
st.temp = "40";
}
renderRoutes();
setGuide("guide2", GUIDE.zone[v], getRouteZoneMedia(v));
});
function getGroupingSentence() {
const n = Number(st.circuits);
const parOn = document.getElementById("chkParallel")?.checked;
const p = parOn ? Number(st.parallel) : 1;
const others = n - 1;
const tot = others + p;
if (tot <= 1) {
return "주변에 다른 회로 없이 1회로만 단독으로 지나갑니다.";
}
if (st.route === "wall_conduit" || st.route === "insulated_wall") {
if (st.cg === "shared") {
return p > 1
? `큰 관 1개 안에 내 회로 ${p}병렬${others > 0 ? `과 타 ${others}회로(총 ${tot}회로)를` : "을"} 함께 넣습니다. (1관 합입)`
: `큰 관 1개 안에 ${n}회로를 전부 넣습니다. (1관 합입)`;
}
if (p > 1) {
return others === 0
? `내 회로를 ${p}병렬로 나눠 배관 ${p}개에 나눠 매입합니다.`
: `내 회로를 ${p}병렬(${p}관)로 나누고, 타 회로 ${others}관과 함께 총 ${tot}관이 나란히 지나갑니다.`;
}
if (st.cg === "separate") {
return `관 1개당 1회로씩 넣되 관 ${n}개가 나란히 붙어 지나갑니다.`;
}
return `큰 관 1개 안에 ${n}회로를 전부 넣습니다.`;
}
if (st.route === "ground_direct") {
const gap = {
d2_touch: "틈 없이 바로 붙여",
d2_1d: "외경 1배(1D) 간격으로 띄워",
d2_125: "12.5cm 간격으로 띄워",
d2_250: "25cm 간격으로 띄워",
d2_500: "50cm 간격으로 띄워"
}[st.layout] || "나란히";
if (p > 1) {
return others === 0
? `내 회로를 ${p}병렬로 나눠 땅속에 ${gap} 나란히 묻습니다.`
: `내 회로 ${p}병렬과 타 ${others}회로(발열 보정 총 ${tot}회로)를 땅속에 ${gap} 나란히 묻습니다.`;
}
return `땅속에 케이블 ${n}회로를 ${gap} 나란히 묻습니다.`;
}
if (st.route === "ground_duct") {
const gap = {
d1_touch: "틈 없이 바로 붙여",
d1_250: "25cm 간격으로 띄워",
d1_500: "50cm 간격으로 띄워",
d1_1000: "1m 간격으로 띄워"
}[st.layout] || "나란히";
if (st.cg === "shared") {
return p > 1
? `ELP관 1개 안에 내 회로 ${p}병렬${others > 0 ? `과 타 ${others}회로(총 ${tot}회로)를` : "을"} 함께 넣습니다. (1관 합입)`
: `ELP관 1개 안에 ${n}회로를 전부 넣습니다. (1관 합입)`;
}
if (p > 1) {
return others === 0
? `내 회로를 ${p}병렬로 나눠 ELP관 ${p}개를 ${gap} 나란히 묻습니다.`
: `내 회로 ${p}병렬(${p}관)과 타 회로 ${others}관(총 ELP관 ${tot}개)을 ${gap} 나란히 묻습니다.`;
}
return `땅속에 ELP관 ${n}개(관당 1회로)를 ${gap} 나란히 묻습니다.`;
}
if (st.route === "ladder_tray") {
const t = st.tiers === "6" ? "4~6" : st.tiers;
const subj = p > 1
? (others === 0 ? `내 회로 ${p}병렬` : `내 회로 ${p}병렬과 타 ${others}회로(보정 총 ${tot}회로)`)
: `케이블 ${n}회로`;
const josa = subj.endsWith("병렬") ? "을" : "를";
const mode = {
ladder: `사다리형 트레이 ${t}단에 ${subj}${josa} 한 층씩 나란히 깔아 포설합니다.`,
ventTray: `환기형 트레이 ${t}단에 ${subj}${josa} 한 층씩 나란히 깔아 포설합니다.`,
solidTray: `막힘형 트레이 ${t}단에 ${subj}${josa} 한 층씩 나란히 깔아 포설합니다.`,
bundled: `트레이에 ${subj}${josa} 한 다발로 묶어 포설합니다.`
};
return mode[st.layout] || `트레이 ${t}단에 ${subj}${josa} 포설합니다.`;
}
if (st.route === "surface_clip") {
const mode = {
bundled: `한 다발 묶음: 케이블 ${n}회로를 한 다발로 뭉쳐 묶어 벽·천장에 고정합니다.`,
solidTray: `벽·바닥 나란히: 케이블 ${n}회로를 콘크리트 벽·바닥에 나란히 1줄로 고정합니다.`,
woodCeiling: `천장 밑면(목재): 케이블 ${n}회로를 목재 천장 밑면에 나란히 1줄로 고정합니다.`
};
return mode[st.layout] || `표면에 케이블 ${n}회로를 고정합니다.`;
}
if (p > 1) {
return others === 0
? `내 회로를 ${p}병렬로 나눠 금속덕트 안에 포설합니다.`
: `내 회로 ${p}병렬과 타 ${others}회로(보정 총 ${tot}회로)를 금속덕트 안에 함께 포설합니다.`;
}
return `금속덕트 안에 ${n}회로를 함께 넣어 포설합니다.`;
}
function getGroupingGuideMedia(kind, val) {
if (kind === "pipe") return getRoutePipeMedia(val);
const ugM = getRouteUgLayoutMedia(kind === "layout" ? val : undefined);
if (ugM) return ugM;
if (st.route === "ladder_tray") return getRouteTrayMedia(kind === "layout" ? val : undefined, st.tiers);
if (st.route === "wall_conduit" || st.route === "insulated_wall") return getRoutePipeMedia(val);
return st.zone === "air" ? "route_pipe_air" : "route_pipe_common";
}
function updateGroupingGuide(kind) {
setGuide("guide2", getGroupingSentence(), getGroupingGuideMedia(kind));
}
// 회로 수 1회로 = 단독, 2회로 이상 = 다회로 자동 판별
bindSeg("grpSoil", v => { st.soil = v; setGuide("guide2", GUIDE.soil[v], getRouteSoilMedia(v)); });
bindSeg("grpVdMode", v => { st.vdMode = v; setGuide("guide2", GUIDE.vd[v], "route_vdrop"); });
bindSeg("grpLoad", v => {
const prevCapMode = st.capMode;
let hpConverted = false;
if (v !== "motor" && prevCapMode === "hp") {
const convKw = convertHpToKw(st.cap);
st.capMode = "kw";
st.cap = String(convKw);
const inpC = document.getElementById("inpCap");
if (inpC) inpC.value = st.cap;
hpConverted = true;
}
st.load = v;
const pfEl = document.getElementById("selPf");
const effEl = document.getElementById("selEff");
const capSuffix = hpConverted ? " · HP→kW 환산" : " · 용량 유지";
_motorDolManual = false;
const _isKwHp = (st.capMode === "kw" || st.capMode === "hp");
if (v === "motor") {
pfEl.value = "0.85"; effEl.value = "0.90";
autoSyncMotorMode();
showToast(_isKwHp ? `전동기 기준(역률 0.85 · 효율 0.90) 적용${capSuffix}` : `전동기 기준 적용${capSuffix}`, true);
} else if (v === "light") {
pfEl.value = "0.95"; effEl.value = "1.00";
showToast(_isKwHp ? `조명 기준(역률 0.95) 적용${capSuffix}` : `조명 기준 적용${capSuffix}`, true);
} else if (v === "ctrl") {
pfEl.value = "0.90"; effEl.value = "1.00";
showToast(_isKwHp ? `제어 기준(역률 0.90) 적용${capSuffix}` : `제어 기준 적용${capSuffix}`, true);
} else {
pfEl.value = "0.90"; effEl.value = "1.00";
showToast(_isKwHp ? `전력 기준(역률 0.90 · 효율 1.00) 적용${capSuffix}` : `전력 기준 적용${capSuffix}`, true);
}
setGuide("guide3", GUIDE.load[v], "load_" + v);
});
document.getElementById("selCapMode").addEventListener("change", e => {
const v = e.target.value;
if (v === "hp" && st.load !== "motor") {
e.target.value = st.capMode;
showToast("HP(마력)는 전동기 부하에서만 사용할 수 있습니다");
setGuide("guide3", "HP(마력)는 전동기 부하 전용 단위입니다. 전력·조명·제어 회로는 kW·kVA·A를 선택하세요.");
return;
}
st.capMode = v;
autoSyncMotorMode();
setGuide("guide3", GUIDE.capMode[v], "cap_" + v);
syncUI();
});
function bindExplain(id, guideId, fn, events = ["focus", "input"]) {
const el = document.getElementById(id);
if (!el) return;
events.forEach(ev => el.addEventListener(ev, () => setGuide(guideId, fn(el))));
}
// Step 1: 모든 드롭박스·토글·숫자 입력 설명 연결
document.getElementById("selRcd").addEventListener("change", e => { st.rcd = e.target.value; syncUI(); });
bindExplain("selRcd", "guide1", el => ({ html: RCD_GUIDE[el.value] || RCD_GUIDE["30"], media: el.value !== "0" ? "rcd_elb" : null }), ["focus", "change"]);
document.getElementById("chkPeUnprot").addEventListener("change", e => {
setGuide("guide1", e.target.checked
? "접지선만 배관 밖으로 노출돼 밟히거나 다칠 위험이 있을 때만 켜세요. 일반 배관·케이블은 끕니다."
: "PE 단독노출 해제: 배관이나 케이블 외피 안에 접지선이 함께 보호되는 일반 시공 조건입니다.", "pe_unprot");
syncUI();
});
document.getElementById("chkSc").addEventListener("change", e => {
if (e.target.checked && st.supply === "LV") st.scMode = "direct";
setGuide("guide1", e.target.checked
? "변압기 바로 뒤 메인반처럼 합선 힘이 큰 곳일 때 켜세요. 합선 시 전선·차단기가 버티는지 검사합니다."
: "단락 검토 해제: 과부하·허용전류·전압 강하 기준으로만 차단기와 전선을 선정합니다.", "sc_what");
syncUI();
});
let trZManual = false;
const MOTOR_STD_TIERS_3P = [
{ tier: "소형", kw: [0.4, 0.75, 1.5, 2.2, 3.7, 5.5, 7.5], hp: [0.5, 1, 2, 3, 5, 7.5, 10], rec: "직입 (DOL)", mode: "dol" },
{ tier: "중형", kw: [11, 15, 18.5, 22, 30, 37, 45, 55], hp: [15, 20, 25, 30, 40, 50, 60, 75], rec: "Y-Δ · 인버터", mode: "yd" },
{ tier: "대형", kw: [75, 90, 110, 132], hp: [100, 125, 150, 175], rec: "Y-Δ · 리액터 · 소프트스타터 · 인버터", mode: "yd" },
{ tier: "초대형", kw: [160, 200, 250, 315], hp: [215, 270, 335, 420], rec: "기동보상기 · 리액터 · 소프트스타터 · 인버터", mode: "yd" }
];
const MOTOR_STD_TIERS_1P = [
{ tier: "소형 (단상)", kw: [0.4, 0.75, 1.5, 2.2, 3.7], hp: [0.5, 1, 2, 3, 5], rec: "직입 (DOL)", mode: "dol" }
];
function convertHpToKw(hpVal) {
const n = Number(hpVal);
if (!Number.isFinite(n) || n <= 0) return 0.1;
return Math.max(0.1, Number((n * 0.746).toFixed(2)));
}
function getEquivMotorKw() {
const v = Number(st.cap) || 0;
if (v <= 0) return 0;
if (st.capMode === "kw") return v;
if (st.capMode === "hp") return v * 0.746;
const pfEl = document.getElementById("selPf");
const effEl = document.getElementById("selEff");
const pf = Number(pfEl && pfEl.value) || 0.85;
const eff = Number(effEl && effEl.value) || 0.90;
if (st.capMode === "kva") return v * pf;
const is3p = st.phase === "three4w" || st.phase === "three3w";
const V = is3p ? 380 : 220;
return (is3p ? Math.sqrt(3) * V * v : V * v) * pf * eff / 1000;
}
function isLargeMotorYdFallback() {
if (st.load !== "motor" || st.motorMode !== "yd") return false;
const is3p = st.phase === "three4w" || st.phase === "three3w";
return is3p && getEquivMotorKw() >= 155;
}
function autoSyncMotorMode(fromDirectInput) {
if (st.load !== "motor") return;
const is3p = st.phase === "three4w" || st.phase === "three3w";
if (!is3p) {
if (st.motorMode === "yd") {
st.motorMode = "dol";
st.ydSec = "main";
}
return;
}
if (st.motorMode === "vfd") return;
const eqKw = getEquivMotorKw();
if (eqKw >= 10.5) {
if (_motorDolManual) return;
const prev = st.motorMode;
st.motorMode = "yd";
if (fromDirectInput && prev !== "yd") showToast("10.5 kW 이상 전동기 → Y-Δ 기동으로 자동 전환되었습니다");
} else if (eqKw > 0) {
st.motorMode = "dol";
st.ydSec = "main";
}
}
function syncMotorCapControl() {
const btn = document.getElementById("btnMotorStd");
if (!btn) return;
const showBtn = st.load === "motor" && (st.capMode === "kw" || st.capMode === "hp");
btn.style.display = showBtn ? "" : "none";
}
function openMotorStdSheet() {
const bg = document.getElementById("motorStdSheetBg");
const tbody = document.getElementById("motorStdTbody");
const unitHdr = document.getElementById("motorStdUnitHdr");
const sub = document.getElementById("motorStdSub");
const note = document.getElementById("motorStdNote");
if (!bg || !tbody) return;
const is3p = st.phase === "three4w" || st.phase === "three3w";
const isHp = st.capMode === "hp";
const unitKey = isHp ? "hp" : "kw";
const unitLbl = isHp ? "HP" : "kW";
const tiers = is3p ? MOTOR_STD_TIERS_3P : MOTOR_STD_TIERS_1P;
const curVal = Number(st.cap);
if (unitHdr) unitHdr.textContent = `표준 용량 (${unitLbl})`;
if (sub) sub.textContent = is3p
? `저압(380/440V) 3상 전동기 기준 · 용량을 누르면 권장 기동이 자동 반영됩니다.`
: `단상 220V 전동기 기준(0.4~3.7kW) · 용량을 누르면 직입 기동이 적용됩니다.`;
if (note) note.textContent = is3p
? `※ 저압(380/440V) 전동기 기준입니다(160kW 이상 현장은 고압 3.3·6.6kV 전동기 여부도 확인하세요). 리액터·기동보상기·소프트스타터 기동 수식은 추후 확장 예정이며, 현재는 Y-Δ 또는 인버터 기준으로 산정됩니다.`
: `※ 단상 220V 소형 전동기 기준입니다. 단상 전동기는 직입 기동(또는 단상 인버터)을 적용합니다.`;
tbody.innerHTML = tiers.map(t => {
const chips = t[unitKey].map(val => {
const isCur = Math.abs(val - curVal) < 1e-6;
return `<button type="button" class="mstd-chip${isCur ? " on" : ""}" data-mval="${val}">${val}</button>`;
}).join("");
return `<tr><td class="mstd-tier">${t.tier}</td><td><div class="mstd-chips">${chips}</div></td><td class="mstd-rec">${t.rec}</td></tr>`;
}).join("");
tbody.querySelectorAll(".mstd-chip").forEach(chip => {
chip.addEventListener("click", () => {
const val = chip.dataset.mval;
st.cap = String(val);
const inp = document.getElementById("inpCap");
if (inp) inp.value = st.cap;
autoSyncMotorMode();
bg.classList.remove("open");
syncUI();
const mLbl = st.motorMode === "vfd" ? "인버터 유지" : (st.motorMode === "yd" ? "Y-Δ 기동 자동 선택" : "직입 기동 자동 선택");
showToast(`전동기 ${val} ${unitLbl} 적용 · ${mLbl}`, true);
});
});
bg.classList.add("open");
bg.scrollTop = 0;
const shEl = bg.querySelector(".sheet");
if (shEl) shEl.scrollTop = 0;
}
document.getElementById("chkMotor")?.addEventListener("change", e => {
if (e.target.checked && st.load !== "motor") {
st.load = "motor";
document.getElementById("selPf").value = "0.85";
document.getElementById("selEff").value = "0.90";
autoSyncMotorMode();
} else if (!e.target.checked && st.load === "motor") {
if (st.capMode === "hp") {
st.cap = String(convertHpToKw(st.cap));
st.capMode = "kw";
const inpC = document.getElementById("inpCap");
if (inpC) inpC.value = st.cap;
}
st.load = "power";
document.getElementById("selPf").value = "0.90";
document.getElementById("selEff").value = "1.00";
}
syncUI();
});
document.getElementById("btnMotorStd")?.addEventListener("click", openMotorStdSheet);
document.getElementById("btnCloseMotorStd")?.addEventListener("click", () => {
document.getElementById("motorStdSheetBg")?.classList.remove("open");
});
document.getElementById("motorStdSheetBg")?.addEventListener("click", e => {
if (e.target === e.currentTarget) e.currentTarget.classList.remove("open");
});
function getStdTrZ(kva) {
if (kva <= 630) return "4.0";
if (kva <= 1250) return "5.0";
if (kva <= 2500) return "6.0";
if (kva <= 6300) return "7.0";
return "8.0";
}
function applyBlurClamp(el, mn, mx, def, label, unit, syncFn) {
const raw = String(el.value == null ? "" : el.value).trim();
const v = parseFloat(raw);
let fixed = v;
let note = "";
const _unitJosa = (val, u) => (u === "가닥" ? "으로" : (["m","kW","kVA","kA","%","초","A","HP"].includes(u) ? "로" : (typeof koJosa === "function" ? koJosa(String(val) + u, "으로/로") : "으로")));
if (raw === "" || !Number.isFinite(v)) {
fixed = def;
if (raw !== "") note = `${label} 입력값이 숫자가 아니어서 기본값(${def}${unit})${_unitJosa(def, unit)} 보정되었습니다.`;
} else if (v < mn) {
fixed = def;
note = `${label} 입력값(${v}${unit})이 허용 하한(${mn}${unit}) 미만이라 ${def}${unit}${_unitJosa(def, unit)} 보정되었습니다.`;
} else if (v > mx) {
fixed = mx;
note = `${label} 입력값(${v}${unit})이 허용 상한(${mx}${unit})을 초과해 ${mx}${unit}${_unitJosa(mx, unit)} 보정되었습니다.`;
}
el.value = String(fixed);
if (syncFn) syncFn(fixed);
if (typeof BLUR_CLAMP_NOTES !== "undefined") {
BLUR_CLAMP_NOTES = note ? [note] : [];
}
if (note && typeof _lastClampToastKey !== "undefined") {
_lastClampToastKey = "";
}
}
[["inpTrKva", 10, 10000, 500, "변압기 용량", "kVA"], ["inpTrZ", 1.0, 20, 4.0, "변압기 %Z", "%"], ["inpIsc", 0.5, 200, 10, "예상 단락전류", "kA"], ["inpScIcu", 1.5, 200, 25, "차단용량", "kA"], ["inpScTime", 0.01, 5, 0.1, "단락 차단시간", "초"]].forEach(([id, mn, mx, def, lbl, unit]) => {
const el = document.getElementById(id);
el.addEventListener("input", () => {
if (typeof BLUR_CLAMP_NOTES !== "undefined") BLUR_CLAMP_NOTES = [];
if (id === "inpTrZ") trZManual = true;
if (id === "inpTrKva" && !trZManual) {
const kva = parseFloat(el.value);
if (Number.isFinite(kva) && kva >= 10) document.getElementById("inpTrZ").value = getStdTrZ(kva);
}
syncUI();
});
el.addEventListener("blur", () => {
applyBlurClamp(el, mn, mx, def, lbl, unit, null);
if (id === "inpTrKva" && !trZManual) {
document.getElementById("inpTrZ").value = getStdTrZ(parseFloat(el.value) || 500);
}
syncUI();
});
});
bindExplain("inpTrKva", "guide1", el => ({ html: `전기를 공급하는 변압기 용량(${el.value || 0} kVA)을 넣으세요. 용량에 맞춰 표준 %Z가 자동으로 채워집니다.`, media: "sc_tr" }));
bindExplain("inpTrZ", "guide1", el => ({ html: `변압기 명판의 %Z 값(${el.value || 0}%)입니다. 값이 작을수록 합선 전류가 커지며, 모르면 자동값을 그대로 두세요.`, media: "sc_tr" }));
bindExplain("inpIsc", "guide1", el => ({ html: `이 분전반에서 합선 시 흐르는 최대 전류(${el.value || 0} kA)를 넣으세요. 모르면 앞쪽 간선 추가로 계산할 수 있습니다.`, media: "sc_decay" }));
bindExplain("inpScIcu", "guide1", el => ({ html: `현장 차단기 명판에 적힌 차단용량(${el.value || 0} kA)을 직접 넣으세요. 예상 단락전류보다 커야 안전합니다.`, media: "sc_why" }));
bindExplain("inpScTime", "guide1", el => ({ html: `합선 시 차단기가 끊는 시간(${el.value || 0}초)입니다. 보통 0.1초를 두고, 고속 차단기 성적서가 있을 때만 줄이세요.`, media: "sc_solution" }));
// Step 2: 모든 드롭박스·토글·숫자 입력 설명 연결
document.getElementById("selTemp").addEventListener("change", e => {
st.temp = e.target.value;
syncUI();
});
[["inpLen", 1, 1000, 30, "전선 길이", "m", v => { st.len = String(v); }], ["inpUpVd", 0, 10, 0, "전단 전압 강하", "%", null], ["inpMixedCount", 1, 30, 2, "혼합 입선 추가 가닥", "가닥", null]].forEach(([id, mn, mx, def, lbl, unit, syncFn]) => {
const el = document.getElementById(id);
el.addEventListener("blur", () => {
applyBlurClamp(el, mn, mx, def, lbl, unit, syncFn);
syncUI();
});
});
bindExplain("selTemp", "guide2", () => ({ html: st.zone === "ug"
? "지중 온도: 땅속 배선 주변의 토양 온도를 선택합니다. 온도가 높을수록 전선이 덜 식어 더 굵은 전선이 필요합니다."
: "주위 온도: 배선이 지나가는 실제 현장 공간의 최고 온도를 선택합니다. 온도가 높을수록 전선이 덜 식어 더 굵은 전선이 필요합니다.", media: "route_temp" }), ["focus", "change"]);
document.getElementById("inpLen").addEventListener("input", e => { if (typeof BLUR_CLAMP_NOTES !== "undefined") BLUR_CLAMP_NOTES = []; const v = Number(e.target.value); st.len = (Number.isFinite(v) && v >= 0) ? String(v) : "0"; syncUI(); });
bindExplain("inpLen", "guide2", el => ({ html: `분전반에서 기기까지 선이 지나가는 실제 편도 길이(${el.value || 0}m)를 넣으세요. (왕복 아님 · 오르내림 포함)`, media: "route_len" }));
document.getElementById("inpUpVd").addEventListener("input", () => { if (typeof BLUR_CLAMP_NOTES !== "undefined") BLUR_CLAMP_NOTES = []; syncUI(); });
bindExplain("inpUpVd", "guide2", el => ({ html: `앞쪽 간선에서 이미 떨어진 전압 강하(${el.value || 0}%)를 넣으세요. 변압기 바로 뒤 첫 간선이면 0% 그대로 둡니다.`, media: "route_updrop" }));
document.getElementById("chkUg20").addEventListener("change", () => { syncUI(); });
const CONDUIT_GUIDE = {
G: "가장 두껍고 튼튼한 금속관입니다. 충격 위험이 큰 노출·공장·매입 현장에 고르세요.",
C: "얇고 가벼운 금속관입니다. 일반 실내 노출·은폐 배관에 가장 널리 씁니다.",
E: "나사 가공 없이 커플링으로 간편하게 잇는 경량 금속관입니다.",
HI_VE: "단단한 경질 PVC 배관입니다. 일반 실내·콘크리트 매입에 쓰며 이중 천장엔 못 씁니다.",
CD: "콘크리트 속에 묻는 매입 전용 주름관입니다. 노출이나 이중 천장엔 쓰지 마세요.",
PF: "불이 붙어도 스스로 꺼지는 난연 주름관입니다. (단, 이중 천장엔 합성수지관 제한)",
FLEX1: "자유롭게 구부러지는 금속 주름관입니다. 천장 속 조명이나 기기 끝단 연결에 고르세요.",
FLEX2: "금속 주름관에 방수 피복을 입혔습니다. 습기 많은 곳이나 옥외 기기 연결에 고르세요.",
ELP: "땅속에 묻는 지중 배선 전용 주름관(ELP)입니다. 지중 관로 공사 기본 배관입니다."
};
const CABLE_GUIDE = {
FCV_MULTI: "난연 다심 케이블(90℃)입니다. 빌딩·공장 간선과 동력 회로의 표준 케이블입니다.",
FCV_SINGLE: "난연 단심 케이블(90℃)입니다. 전류가 큰 대형 간선이나 굵은 선을 깔 때 고르세요.",
HFIX: "저독성 난연 단심 전선(90℃)입니다. 전선관 안에 넣어 쓰는 국내 옥내배선 표준입니다.",
CV_MULTI: "일반 다심 케이블(90℃)입니다. 난연 성능이 없어 트레이에는 쓸 수 없습니다.",
CV_SINGLE: "일반 단심 케이블(90℃)입니다. 난연이 필요 없는 배관이나 지중 간선에 씁니다.",
PVC_WIRE: "구형 비닐 단심 전선(70℃)입니다. 신규 옥내배선은 보통 저독성 난연 HFIX를 고르세요.",
KIV: "잘 휘어지는 연선(70℃)입니다. 분전반·제어반 내부 기기 배선용으로 고르세요.",
FVV_MULTI: "난연 PVC 다심 케이블(70℃)입니다. 일반 전력·조명 분기 회로에 씁니다.",
VV_MULTI: "일반 PVC 다심 케이블(70℃)입니다. 난연이 필요 없는 배관·노출 분기에 씁니다.",
VVF_MULTI: "단상 220V 주택·목조용 납작한 케이블입니다. 3상이나 큰 간선에는 쓰지 마세요.",
TFR8_MULTI: "불이 나도 일정 시간 전기가 통하는 내화 케이블(90℃)입니다. 비상전원·소방 간선에 고르세요.",
NFR8_MULTI: "유독가스가 적은 저독성 내화 케이블(90℃)입니다. 지하·다중이용시설 비상전원에 고르세요.",
TFR3_MULTI: "높은 열을 버티는 내열 케이블(90℃)입니다. 소방 감지기·신호 회로에 고르세요.",
NFR3_MULTI: "유독가스가 적은 저독성 내열 케이블(90℃)입니다. 다중이용시설 소방·내열 배선에 고르세요.",
HFCO_MULTI: "화재 시 유독가스가 적은 저독성 난연 다심 케이블(90℃)입니다. 지하·다중이용시설에 고르세요.",
HFCO_SINGLE: "저독성 난연 단심 케이블(90℃)입니다. 지하·다중이용시설의 대형 간선에 고르세요.",
HFCCO_MULTI: "저독성 난연 제어 케이블입니다. 지하·다중이용시설의 계측·조작 회로에 고르세요.",
FCVV_MULTI: "난연 제어 케이블(70℃)입니다. 트레이나 배관 속 제어·신호 회로에 고르세요.",
CVV_MULTI: "일반 제어 케이블(70℃)입니다. 배관 안의 일반 제어·신호 회로에 고르세요.",
VCT_MULTI: "부드럽게 휘어지는 비닐 캡타이어 케이블입니다. 이동 기기나 임시 전원 연결에 고르세요.",
PNCT_MULTI: "기름·햇빛·충격에 강한 고무 캡타이어 케이블입니다. 거친 산업 현장·옥외 이동 기기에 고르세요."
};
document.getElementById("selConduit").addEventListener("change", e => { st.conduit = e.target.value; syncUI(); });
bindExplain("selConduit", "guide2", el => ({ html: CONDUIT_GUIDE[el.value] || `${el.selectedOptions[0]?.textContent || el.value} 배관입니다.`, media: el.value }), ["focus", "change"]);
document.getElementById("selCable").addEventListener("change", e => { st.cable = e.target.value; syncUI(); });
bindExplain("selCable", "guide2", el => ({ html: CABLE_GUIDE[el.value] || `${el.selectedOptions[0]?.textContent || el.value} 전선입니다.`, media: el.value }), ["focus", "change"]);
function updateCircuitCountGuide() {
const n = Number(st.circuits);
setGuide("guide2", n <= 1
? "내 차단기 1개 회로만 혼자 지나갈 때 고르세요. (선 가닥 수가 아닌 차단기 기준 회로 수 · 접지선 제외)"
: `같은 배관·트레이에 다른 차단기 회로까지 총 ${n}개 회로가 함께 갈 때 고르세요. (접지선 제외)`, getRouteCircMedia(n));
}
document.getElementById("selCircuits").addEventListener("change", e => {
const _wasSingle = Number(st.circuits) <= 1; st.circuits = e.target.value;
if (_wasSingle && Number(st.circuits) >= 2 && (st.route === "ground_duct" || st.route === "wall_conduit" || st.route === "insulated_wall")) st.cg = "separate"; st.bundle = Number(st.circuits) >= 2 ? "multi" : "single"; updateCircuitCountGuide(); syncUI(); });
document.getElementById("selCircuits").addEventListener("focus", updateCircuitCountGuide);
document.getElementById("selPipeNum").addEventListener("change", e => {
st.cg = e.target.value;
updateGroupingGuide("pipe");
syncUI();
});
document.getElementById("selPipeNum").addEventListener("focus", () => updateGroupingGuide("pipe"));
function updateLayoutGuide() {
if (st.route === "ladder_tray") {
const trayDesc = {
ladder: "바닥이 뚫린 사다리형 트레이에 선을 1층으로 나란히 깔 때 고르세요. 통풍이 가장 잘 됩니다.",
ventTray: "바닥에 구멍(타공)이 뚫린 트레이에 1층으로 나란히 깔 때 고르세요. 사다리형 다음으로 방열이 좋습니다.",
solidTray: "바닥이 완전히 막힌 트레이에 1층으로 나란히 깔 때 고르세요. 통풍이 막혀 선이 더 굵어집니다.",
bundled: "트레이 위에 선을 여러 겹 쌓거나 한 다발로 묶어 깔 때 고르세요. 열이 쌓여 선이 가장 굵어집니다."
};
setGuide("guide2", trayDesc[st.layout] || getGroupingSentence(), getRouteTrayMedia(st.layout, st.tiers));
return;
}
updateGroupingGuide("layout");
}
function updateTiersGuide() {
const t = st.tiers === "6" ? "4~6" : st.tiers;
setGuide("guide2", Number(st.tiers) === 1
? "트레이를 1층 단독으로 설치할 때 고르세요. (위아래 겹침이 없어 추가 열 저감 없음)"
: `트레이를 위아래로 ${t}층 겹쳐 설치할 때 고르세요. 아래 열기가 올라와 단이 많을수록 선이 굵어집니다.`, getRouteTrayMedia(st.layout, st.tiers));
}
document.getElementById("selLayout").addEventListener("change", e => { st.layout = e.target.value; if (st.route === "ladder_tray" && st.layout === "bundled") st.tiers = "1"; updateLayoutGuide(); syncUI(); });
document.getElementById("selLayout").addEventListener("focus", updateLayoutGuide);
document.getElementById("selTiers").addEventListener("change", e => { st.tiers = e.target.value; updateTiersGuide(); syncUI(); });
document.getElementById("selTiers").addEventListener("focus", updateTiersGuide);
document.getElementById("chkCeil").addEventListener("change", e => {
setGuide("guide2", e.target.checked
? "천장 마감재 위쪽 막힌 공간으로 선이 지나갈 때 켜세요. 방열이 불리하며 합성수지관은 못 씁니다."
: "이중 천장 해제: 일반 노출·매입 방열 조건을 적용합니다.", "route_ceil");
syncUI();
});
document.getElementById("chkMixed").addEventListener("change", e => {
setGuide("guide2", e.target.checked
? "한 배관에 다른 굵기 전선(예: 제어선)을 같이 넣을 때 켜세요. 관이 꽉 차지 않게 여유(1/3)를 봅니다."
: "혼합 입선 해제: 동일 굵기 기준으로만 배관 점유율을 산정합니다.", "route_mixed");
syncUI();
});
bindExplain("selMixedSize", "guide2", el => ({ html: `같은 배관에 덤으로 같이 들어가는 다른 전선의 굵기(${el.value}㎟)를 고르세요.`, media: "route_mixed_calc" }), ["focus", "change"]);
document.getElementById("selMixedSize").addEventListener("change", () => { syncUI(); });
document.getElementById("inpMixedCount").addEventListener("input", () => { if (typeof BLUR_CLAMP_NOTES !== "undefined") BLUR_CLAMP_NOTES = []; syncUI(); });
bindExplain("inpMixedCount", "guide2", el => ({ html: `내 회로 선은 빼고, 같은 관에 덤으로 넣는 다른 선의 실제 가닥 수(${el.value || 0}가닥)만 입력하세요.`, media: "route_mixed_calc" }));
// Step 3: 모든 드롭박스·숫자 입력 설명 연결
(function initCapPressHold(){
const DEF={kw:22,hp:10,kva:30,amp:30};let dT=null,rT=null,on=false;
function stop(){on=false;if(dT){clearTimeout(dT);dT=null;}if(rT){clearTimeout(rT);rT=null;}}
function step(dir,rep){
const inp=document.getElementById("inpCap");if(!inp){stop();return false;}
const raw=String(inp.value==null?"":inp.value).trim(),cur=(raw===""||!Number.isFinite(Number(raw)))?(DEF[st.capMode]||22):Number(raw);
if((dir>0&&cur>=10000)||(dir<0&&cur<=0.1)){stop();return false;}
const dv=(cur<10||(cur===10&&dir<0))?0.5:1,nxt=Math.min(10000,Math.max(0.1,Math.round((cur+dir*dv)*10)/10));
if(nxt===cur){stop();return false;}
const ps=(rep&&typeof Drop!=="undefined"&&Drop.isOn&&Drop.setOn)?Drop.isOn():null;
if(ps)Drop.setOn(false);
try{inp.value=String(nxt);inp.dispatchEvent(new Event("input",{bubbles:true}));}finally{if(ps)Drop.setOn(true);}
if((dir>0&&nxt>=10000)||(dir<0&&nxt<=0.1)){stop();return false;}
return true;
}
document.querySelectorAll(".cap-step-btn").forEach(btn=>{
const dir=Number(btn.dataset.capStep)||1;
btn.addEventListener("pointerdown",e=>{
if(e.pointerType==="mouse"&&e.button!==0)return;
e.preventDefault();stop();on=true;if(!step(dir,false))return;
let iv=120;dT=setTimeout(()=>{dT=null;if(!on)return;(function tk(){if(!on||!step(dir,true))return;const w=iv;iv=Math.max(90,iv-10);rT=setTimeout(tk,w);})();},350);
});
["pointerup","pointerleave","pointercancel"].forEach(ev=>btn.addEventListener(ev,stop));
btn.addEventListener("contextmenu",e=>{e.preventDefault();stop();});
btn.addEventListener("click",e=>{if(e&&e.detail===0)step(dir,false);});
});
if(typeof window!=="undefined"&&window.addEventListener)["pointerup","pointercancel","blur","contextmenu"].forEach(ev=>window.addEventListener(ev,stop));
if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("visibilitychange",stop);
})();
document.getElementById("inpCap").addEventListener("input", e => { if (typeof BLUR_CLAMP_NOTES !== "undefined") BLUR_CLAMP_NOTES = []; const rawS = String(e.target.value || "").trim(); if (rawS === "") { st.cap = "0"; syncUI(); return; } const v = Number(rawS); st.cap = (Number.isFinite(v) && v >= 0) ? String(v) : "0"; autoSyncMotorMode(true); syncUI(); });
document.getElementById("inpCap").addEventListener("blur", e => {
const unit = st.capMode === "hp" ? "HP" : (st.capMode === "kva" ? "kVA" : (st.capMode === "amp" ? "A" : "kW"));
applyBlurClamp(e.target, 0.1, 10000, 0.1, "부하 용량", unit, v => { st.cap = String(v); });
syncUI();
});
bindExplain("inpCap", "guide3", el => ({ html: GUIDE.capMode[st.capMode] || GUIDE.capMode.kw, media: "cap_" + st.capMode }));
["selPf", "selEff", "selHarm"].forEach(id => document.getElementById(id).addEventListener("change", () => { syncUI(); }));
const PF_GUIDE = {
"0.80": "오래된 대형 모터나 용접기처럼 역률이 낮은 유도성 부하일 때 고르세요.",
"0.85": "모터·펌프·팬·에어컨 등 일반 동력 설비의 기본 역률입니다.",
"0.90": "사무실·상가·분전반 간선 등 일반 전력 회로의 기본값입니다. 잘 모르면 0.90을 두세요.",
"0.95": "LED·형광등처럼 역률이 높은 조명 회로일 때 고르세요.",
"1.00": "전기히터·전열기·인덕션처럼 열만 내는 저항 부하일 때 고르세요."
};
const EFF_GUIDE = {
"0.80": "효율이 낮은 소형·구형 모터(1kW 이하 등)일 때 고르세요.",
"0.85": "소형 모터(1~3kW급)처럼 출력 손실이 다소 있는 전동기일 때 고르세요.",
"0.90": "일반 산업용 모터(펌프·팬 등)의 기본 효율입니다. 잘 모르면 모터는 0.90을 두세요.",
"0.95": "고효율 모터나 UPS·정류기처럼 변환 손실이 적은 설비일 때 고르세요.",
"1.00": "히터·전열기·가전·콘센트처럼 명판에 소비전력(W)이 그대로 적힌 설비는 1.00을 고르세요."
};
bindExplain("selPf", "guide3", el => ({ html: PF_GUIDE[el.value] || PF_GUIDE["0.90"], media: "load_pf" }), ["focus", "change"]);
bindExplain("selEff", "guide3", el => ({ html: EFF_GUIDE[el.value] || EFF_GUIDE["1.00"], media: "load_eff" }), ["focus", "change"]);
const HARM_GUIDE = {
"0": "일반 콘센트·전열기 위주 현장입니다. 잘 모르면 이걸 그대로 두세요. (추가 굵기 보정 없음)",
"20": "사무실 LED·PC·인버터가 물린 현장일 때 고르세요. 중성선 열 때문에 선을 한 단계 굵게 잡습니다.",
"40": "서버실·전산실·인버터 전용 간선일 때 고르세요. 중성선 발열이 커서 선을 크게 굵게 잡습니다.",
"50": "LED·PC·인버터가 극도로 몰린 특수 현장일 때 고르세요. 중성선 발열이 매우 커 보수적으로 굵게 잡습니다."
};
bindExplain("selHarm", "guide3", el => ({ html: HARM_GUIDE[el.value] || `고조파 ${el.selectedOptions[0]?.textContent || el.value} 기준입니다.`, media: "load_harm" }), ["focus", "change"]);
setGuide("guide1", GUIDE.bldg.biz, "preset_biz");
function applySharedDisplayPrefs() {
try {
const bigOn = safeStorageGet("kec_large") === "1";
const bigBtn = document.getElementById("btnBig");
document.documentElement.classList.toggle("big", bigOn);
if (bigBtn) {
bigBtn.classList.toggle("on", bigOn);
bigBtn.innerHTML = bigOn ? '<span class="hb-ic">🔎 </span>작게' : '<span class="hb-ic">🔍 </span>크게';
}
const hcOn = safeStorageGet("kec_hc") === "1";
const darkBtn = document.getElementById("btnDark");
document.documentElement.classList.toggle("th-dark", hcOn);
document.body.classList.toggle("th-dark", hcOn);
if (darkBtn) {
darkBtn.classList.toggle("on", hcOn);
darkBtn.setAttribute("aria-pressed", String(hcOn));
darkBtn.innerHTML = hcOn ? '<span class="hb-ic">🌙 </span>대비' : '<span class="hb-ic">☀️ </span>대비';
}
} catch (e) {}
}
document.getElementById("btnDark").addEventListener("click", function() {
const on = !document.documentElement.classList.contains("th-dark");
document.documentElement.classList.toggle("th-dark", on);
document.body.classList.toggle("th-dark", on);
this.classList.toggle("on", on);
this.setAttribute("aria-pressed", String(on));
this.innerHTML = on ? '<span class="hb-ic">🌙 </span>대비' : '<span class="hb-ic">☀️ </span>대비';
safeStorageSet("kec_hc", on ? "1" : "0");
});
applySharedDisplayPrefs();
window.addEventListener("storage", e => {
if (e.key === "kec_hc" || e.key === "kec_large") applySharedDisplayPrefs();
});
const glossBg = document.getElementById("glossarySheetBg");
const glossBody = document.getElementById("glossaryBody");
if (glossBody && KEC_DATA && Array.isArray(KEC_DATA.glossary)) {
glossBody.innerHTML = KEC_DATA.glossary.map(([say, sym, why]) =>
`<tr><td>${say}</td><td>${sym}</td><td>${why}</td></tr>`
).join("");
}
(function(){
const gBtn=document.getElementById("btnGlossary");
if(gBtn){
  gBtn.setAttribute("aria-expanded","false");
  gBtn.addEventListener("click",()=>{glossBg.classList.add("open");gBtn.setAttribute("aria-expanded","true");});
  if(typeof MutationObserver!=="undefined"){
    new MutationObserver(()=>gBtn.setAttribute("aria-expanded",String(glossBg.classList.contains("open")))).observe(glossBg,{attributes:true,attributeFilter:["class"]});
  }
}
})();
const _btnCloseGloss = document.getElementById("btnCloseGlossary");
if (_btnCloseGloss && glossBg) _btnCloseGloss.addEventListener("click", () => glossBg.classList.remove("open"));
if (glossBg) glossBg.addEventListener("click", e => { if (e.target === glossBg) glossBg.classList.remove("open"); });
// Auto-select numeric inputs on focus (delegated for static + dynamic inputs incl. SC segments)
(function initNumericAutoSelect() {
  var NUM_SEL = 'input[type="number"], input[inputmode="decimal"], input[inputmode="numeric"]';
  var _lastFocusedNum = null;
  document.addEventListener("focusin", function (e) {
    var t = e && e.target;
    if (!t || !t.matches || !t.matches(NUM_SEL)) return;
    _lastFocusedNum = t;
    setTimeout(function () {
      if (document.activeElement === t) {
        try { t.select(); } catch (_) {}
      }
    }, 0);
  });
  document.addEventListener("mouseup", function (e) {
    var t = e && e.target;
    if (t && t === _lastFocusedNum) {
      e.preventDefault();
      _lastFocusedNum = null;
    }
  });
  document.addEventListener("focusout", function (e) {
    if (e && e.target === _lastFocusedNum) _lastFocusedNum = null;
  });
})();
// Manual Spec Override Sheet
const specBg = document.getElementById("specSheetBg");
const specTitle = document.getElementById("specSheetTitle");
const specGrid = document.getElementById("specGrid");
function openSpecSheet(mode) {
const isBrk = mode === "brk";
const unit = isBrk ? "A" : "㎟";
const autoCfg = { ...buildCfgFromUI(), ...(isBrk ? { manualIn: "" } : { manualSize: "" }) };
const autoRes = calculateKEC(autoCfg);
const autoVal = isBrk
? (autoRes && autoRes.valid && autoRes.In ? String(autoRes.In) : "")
: (autoRes && autoRes.valid && autoRes.selected && autoRes.selected.size != null ? String(autoRes.selected.size) : "");
const autoInfo = isBrk
? (autoVal ? `자동 산출: ${autoVal}A (부하 ${Number(autoRes.IB || 0).toFixed(1)}A)` : "현재 조건에서 자동 산출 불가")
: (autoVal ? `자동 산출: ${autoVal}㎟ (허용 ${Number(autoRes.selected.IZ || 0).toFixed(1)}A)` : "현재 조건에서 자동 산출 불가");
specTitle.innerHTML = `${isBrk ? "차단기 정격 수동 선택" : "전선 굵기 수동 선택"}<span class="spec-sub">${autoInfo}</span>`;
const _brkR = (KEC_DATA.breakers[st.breaker] && Array.isArray(KEC_DATA.breakers[st.breaker].ratings))
? KEC_DATA.breakers[st.breaker].ratings
: KEC_DATA.breakers.mccb_ks.ratings;
const opts = isBrk
? [["", "자동"], ..._brkR.map(r => [String(r), `${r}A`])]
: [["", "자동"], ["2.5","2.5㎟"], ["4","4㎟"], ["6","6㎟"], ["10","10㎟"], ["16","16㎟"], ["25","25㎟"], ["35","35㎟"], ["50","50㎟"], ["70","70㎟"], ["95","95㎟"], ["120","120㎟"]];
const cur = isBrk ? st.manualIn : st.manualSize;
specGrid.innerHTML = opts.map(([v, lbl]) => {
const isAutoChip = v === "";
const isAutoMatch = Boolean(autoVal && v === autoVal);
const sub = isAutoChip
? (autoVal ? `<span class="chip-sub">${autoVal}${unit}</span>` : "")
: (isAutoMatch ? `<span class="chip-sub">자동 추천</span>` : "");
return `<button class="spec-chip ${v === cur ? "on" : ""} ${isAutoMatch ? "is-auto" : ""}" data-v="${v}" data-lbl="${lbl}" type="button">${lbl}${sub}</button>`;
}).join("");
specGrid.querySelectorAll(".spec-chip").forEach(b => {
b.addEventListener("click", () => {
if (isBrk) st.manualIn = b.dataset.v; else st.manualSize = b.dataset.v;
specBg.classList.remove("open");
syncUI();
showToast(b.dataset.v ? `${isBrk ? "차단기" : "전선"} ${b.dataset.lbl} 수동 적용` : (autoVal ? `자동 추천(${autoVal}${unit})으로 복원` : "자동 추천으로 복원"), true);
});
});
specBg.classList.add("open");
}
["sideWhyDrop", "mobileWhyDrop"].forEach(id => {
const box = document.getElementById(id);
if (!box) return;
box.addEventListener("click", e => {
const row = e.target.closest("[data-spec]");
if (row) openSpecSheet(row.dataset.spec);
});
});
document.getElementById("btnCloseSpec").addEventListener("click", () => specBg.classList.remove("open"));
specBg.addEventListener("click", e => { if (e.target === specBg) specBg.classList.remove("open"); });
const discEl = document.getElementById("disclaimerFooter");
if (discEl && KEC_DATA && KEC_DATA.meta) {
discEl.innerHTML =
`<div>${KEC_DATA.meta.disclaimer}</div>` +
`<div class="copy-notice"><a href="https://unicyberdog.blogspot.com/" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none;">${KEC_DATA.meta.copyright}</a></div>` +
`<div style="margin-top:2px;">${String(KEC_DATA.meta.usage || "").replace(/\s*\|\s*/g, "<br>")}</div>`;
}
// === Unified iOS-style Numeric Input UX (ALL input[type="number"]) ===
document.querySelectorAll('input[type="number"]').forEach(inp => {
const clr = inp.id ? document.querySelector(`[data-clr-for="${inp.id}"]`) : null;
if (!inp) return;
const syncClr = () => { if (clr) clr.classList.toggle("has-val", String(inp.value || "").length > 0); };
syncClr();
let skipMouseUp = false;
inp.addEventListener("focus", () => {
syncClr();
skipMouseUp = true;
setTimeout(() => { try { inp.select(); } catch (_) {} }, 0);
});
inp.addEventListener("mouseup", e => {
if (skipMouseUp) { e.preventDefault(); skipMouseUp = false; }
});
inp.addEventListener("blur", () => { skipMouseUp = false; });
inp.addEventListener("input", () => {
syncClr();
if (typeof hideMobFloatGuide === "function") hideMobFloatGuide();
});
inp.addEventListener("wheel", () => {
if (document.activeElement === inp) { try { inp.blur(); } catch (_) {} }
}, { passive: true });
inp.addEventListener("keydown", e => {
if (e && e.key === "Enter") { e.preventDefault(); try { inp.blur(); } catch (_) {} }
});
if (clr) {
clr.addEventListener("pointerdown", e => { e.preventDefault(); });
clr.addEventListener("click", () => {
inp.value = "";
syncClr();
inp.focus();
if (typeof hideMobFloatGuide === "function") hideMobFloatGuide();
inp.dispatchEvent(new Event("input", { bubbles: true }));
});
}
});
function restoreStateFromUrlQuery(rawQ){
const qs=typeof rawQ==="string"?rawQ:(typeof location!=="undefined"&&location.search?location.search:"");
if(!qs||qs.length<2)return false;
const q={};
qs.slice(qs[0]==="?"?1:0).split("&").forEach(p=>{if(!p)return;const i=p.indexOf("=");try{q[decodeURIComponent(i>=0?p.slice(0,i):p)]=decodeURIComponent((i>=0?p.slice(i+1):"").replace(/\+/g," "));}catch(_){}});
if(!Object.keys(q).length)return false;
const num=(v,a,b)=>{const n=Number(v);return(v!==""&&Number.isFinite(n)&&n>=a&&n<=b)?n:null;};
let ok=false;const set=(k,v)=>{st[k]=v;ok=true;},dom=(i,v)=>{const e=document.getElementById(i);if(e){e.value=String(v);ok=true;}},chk=(i,v)=>{const e=document.getElementById(i);if(e){e.checked=Boolean(v);ok=true;}};
"su:supply:HV|LV,ph:phase:three4w|three3w|single2w|single3w,sy:sys:TN|TT|IT,rc:rcd:0|15|30|50|100|300|500,br:breaker:mccb_ks|mccb_iec|mcb,cv:curve:B|C|D,z:zone:air|ug,cg:cg:shared|separate,tr:tiers:1|2|3|6,so:soil:wet|normal|dry,vm:vdMode:simple|impedance,ld:load:power|motor|light|ctrl,cm:capMode:kw|hp|kva|amp,mm:motorMode:dol|yd|vfd,dd:dolDuty:normal|heavy,ys:ydSec:main|branch".split(",").forEach(r=>{const[k,p,a]=r.split(":");if(a.split("|").includes(q[k]))set(p,q[k]);});
const vr=(ROUTES[st.zone]||[]).map(x=>x.val);
if(vr.includes(q.rt))set("route",q.rt);else if(q.z&&vr.length&&!vr.includes(st.route))set("route",vr[0]);
if(ALL_CONDUITS.some(x=>x[0]===q.cd))set("conduit",q.cd);
if(ALL_CABLES.some(x=>x[0]===q.cb))set("cable",q.cb);
if((LAYOUT_OPTS[st.route]||[]).some(x=>x[0]===q.ly))set("layout",q.ly);
const ck=num(q.ck,1,20);if(ck!==null&&Number.isInteger(ck))set("circuits",String(ck));
if((st.zone==="ug"?"10|15|20|25|30|35|40":"30|35|40|45|50|55|60|65").split("|").includes(q.t))set("temp",q.t);
const ln=num(q.l,1,1000);if(ln!==null){set("len",String(ln));dom("inpLen",ln);}
const cn=num(q.c,0.1,10000);if(cn!==null){set("cap",String(cn));dom("inpCap",cn);}
const bo=typeof KEC_DATA!=="undefined"&&KEC_DATA.breakers&&KEC_DATA.breakers[st.breaker],ws=(typeof KEC_DATA!=="undefined"&&Array.isArray(KEC_DATA.sizes))?KEC_DATA.sizes:[];
if(q.mi&&bo&&bo.ratings.includes(Number(q.mi)))set("manualIn",String(Number(q.mi)));
if(q.ms&&ws.includes(Number(q.ms)))set("manualSize",String(Number(q.ms)));
[["pf","selPf","0.80|0.85|0.90|0.95|1.00"],["ef","selEff","0.80|0.85|0.90|0.95|1.00"],["hm","selHarm","0|20|40|50"]].forEach(([k,i,a])=>{if(a.split("|").includes(q[k]))dom(i,q[k]);});
const uv=num(q.uv,0,10);if(uv!==null)dom("inpUpVd",uv);
if(q.pa==="1"){chk("chkParallel",true);const pn=num(q.pn,2,6);if(pn!==null&&Number.isInteger(pn))set("parallel",String(pn));}
if(q.cl==="1")chk("chkCeil",true);if(q.pe==="1")chk("chkPeUnprot",true);
if(q.mx==="1"){chk("chkMixed",true);if(q.mxs&&ws.includes(Number(q.mxs)))dom("selMixedSize",Number(q.mxs));const mc=num(q.mxc,1,30);if(mc!==null&&Number.isInteger(mc))dom("inpMixedCount",mc);}
if(q.sc==="1"){
chk("chkSc",true);if(q.sm==="tr"||q.sm==="direct")set("scMode",q.sm);
[["tk","inpTrKva",10,10000],["tz","inpTrZ",1,20],["is","inpIsc",0.5,200],["ic","inpScIcu",1.5,200],["st","inpScTime",0.01,5]].forEach(([k,i,a,b])=>{const v=num(q[k],a,b);if(v!==null){dom(i,v);if(k==="tz")trZManual=true;}});
if(q.su2==="1"&&q.sf){const fds=[];q.sf.split(",").slice(0,3).forEach(t=>{const a=t.split("-");if(a.length===4&&(a[0]==="3p"||a[0]==="1p")){const sq=Number(a[1]),rn=Number(a[2]),fl=Number(a[3]);if(ws.includes(sq)&&Number.isInteger(rn)&&rn>=1&&rn<=6&&Number.isFinite(fl)&&fl>=1&&fl<=1000)fds.push({phase:a[0],sq,runs:rn,len:fl});}});if(fds.length){st.scUpOpen=true;st.scUpFeeders=fds;ok=true;}}
}else if(st.supply==="LV"){set("scMode","direct");dom("inpScIcu","10");}
if(q.bl==="biz"||q.bl==="shop"||q.bl==="motor"||q.bl==="home")set("bldg",q.bl);
if(ok){
if(!st.bldg)st.bldg="biz";
const te=document.getElementById("selTemp");
if(te&&st.zone==="ug")te.innerHTML=[10,15,20,25,30,35,40].map(v=>`<option value="${v}">${v}℃</option>`).join("");
if(te)te.value=st.temp;
const ce=document.getElementById("selCircuits");if(ce)ce.value=st.circuits;
const me=document.getElementById("selCapMode");if(me)me.value=st.capMode;
window._defSumSets=_desD(_PDEF[st.bldg]||_PDEF.biz);
}
return ok;
}
try{if(typeof navigator!=="undefined"&&navigator.standalone===true)document.documentElement.classList.add("is-standalone");}catch(_){}
if(!restoreStateFromUrlQuery()){const _sq=safeStorageGet("kec_last_q","");if(_sq&&_sq.length>=2&&restoreStateFromUrlQuery(_sq)){try{const _d=JSON.parse(safeStorageGet("kec_last_d",""));if(_d){if(_d.b)st.bldg=_d.b;if(_d.s){try{const _a=JSON.parse(_d.s);if(Array.isArray(_a)&&_a[29]==="0"){_a[7]=_a[30]=_a[31]=_a[32]=_a[33]=_a[34]="";}_activePresetSnap=JSON.stringify(_a);}catch(_){_activePresetSnap=_d.s;}}if(_d.d)window._defSumSets=_desD(_d.d);}}catch(_){}}}
renderRoutes();
syncUI();
_appBooted = true;
const _saveLastCalcState=()=>{if(!_appBooted||typeof buildKecShareUrl!=="function")return;try{const u=buildKecShareUrl(),qi=u.indexOf("?");safeStorageSet("kec_last_q",qi>=0?u.slice(qi):"");safeStorageSet("kec_last_d",JSON.stringify({b:st.bldg,s:_activePresetSnap,d:_serD()}));}catch(_){}};
if(typeof syncUI==="function"){const _bSync=syncUI;syncUI=function(){const r=_bSync.apply(this,arguments);_saveLastCalcState();return r;};}
if(typeof window!=="undefined"&&window.addEventListener)window.addEventListener("pagehide",_saveLastCalcState);
if (typeof window !== "undefined") {
let _userScrolledInit = false;
const _markInitScroll = () => { _userScrolledInit = true; };
if (window.addEventListener) {
window.addEventListener("touchstart", _markInitScroll, { passive: true, once: true });
window.addEventListener("wheel", _markInitScroll, { passive: true, once: true });
}
const _applyInitRest = () => { if (!_userScrolledInit && !document.querySelector(".top-glass.cdo-mob-hud-wrap")) snapToMobileRestTop(); };
if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => requestAnimationFrame(_applyInitRest));
else _applyInitRest();
if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
document.fonts.ready.then(_applyInitRest);
}
setTimeout(_applyInitRest, 180);
if (window.addEventListener) window.addEventListener("load", _applyInitRest, { once: true });
}
// ===== [#26 v2] PC 데스크톱 호버 풍선 도움말 (①안: 전 그룹 버튼 data-val + 전 <select> 14종 · 250ms 열림 / 150ms 문서 위임 호버 브리지) =====
(function initDeskHoverGuide() {
const DESK_HOVER_OPEN_MS = 420;
const DESK_HOVER_CLOSE_MS = 90;
const HOVER_SEL = "select#selRcd, select#selRoute, select#selConduit, select#selCable, select#selCircuits, select#selPipeNum, select#selLayout, select#selTiers, select#selMixedSize, select#selTemp, select#selCapMode, select#selPf, select#selEff, select#selHarm, [id^='grp'] button[data-val], #btnScUpToggle, #btnMotorStd, #btnSidePanel, #btnSideCopy, #btnSideSimpleReport, #btnSideReport, label.sw-row, .num-wrap";
function resolveDeskHoverGuide(el) {
if (!el) return null;
const id = el.id || "";
if (el.tagName === "SELECT") {
const val = el.value;
if (id === "selRoute") {
const list = (typeof ROUTES !== "undefined" && ROUTES[st.zone]) ? ROUTES[st.zone] : [];
const r = list.find(x => x.val === val);
return r ? { html: r.desc, media: r.val } : null;
}
if (id === "selConduit" && typeof CONDUIT_GUIDE !== "undefined") {
return { html: CONDUIT_GUIDE[val] || `${val} 배관입니다.`, media: val };
}
if (id === "selCable" && typeof CABLE_GUIDE !== "undefined") {
return { html: CABLE_GUIDE[val] || `${val} 전선입니다.`, media: val };
}
if (id === "selRcd" && typeof RCD_GUIDE !== "undefined") {
return { html: RCD_GUIDE[val] || RCD_GUIDE["30"], media: val !== "0" ? "rcd_elb" : null };
}
if (id === "selCircuits") {
const n = Number(val) || 1;
return {
html: n <= 1
? "내 차단기 1개 회로만 혼자 지나갈 때 고르세요. (선 가닥 수가 아닌 차단기 기준 회로 수 · 접지선 제외)"
: `같은 배관·트레이에 다른 차단기 회로까지 총 ${n}개 회로가 함께 갈 때 고르세요. (접지선 제외)`,
media: getRouteCircMedia(n)
};
}
if (id === "selPipeNum" && typeof getGroupingSentence === "function") {
return { html: getGroupingSentence(), media: getGroupingGuideMedia("pipe", val) };
}
if (id === "selLayout") {
if (st.route === "ladder_tray") {
const trayDesc = {
ladder: "바닥이 뚫린 사다리형 트레이에 선을 1층으로 나란히 깔 때 고르세요. 통풍이 가장 잘 됩니다.",
ventTray: "바닥에 구멍(타공)이 뚫린 트레이에 1층으로 나란히 깔 때 고르세요. 사다리형 다음으로 방열이 좋습니다.",
solidTray: "바닥이 완전히 막힌 트레이에 1층으로 나란히 깔 때 고르세요. 통풍이 막혀 선이 더 굵어집니다.",
bundled: "트레이 위에 선을 여러 겹 쌓거나 한 다발로 묶어 깔 때 고르세요. 열이 쌓여 선이 가장 굵어집니다."
};
return { html: trayDesc[val] || (typeof getGroupingSentence === "function" ? getGroupingSentence() : ""), media: getRouteTrayMedia(val, st.tiers) };
}
return typeof getGroupingSentence === "function" ? { html: getGroupingSentence(), media: getGroupingGuideMedia("layout", val) } : null;
}
if (id === "selTiers") {
const t = val === "6" ? "4~6" : val;
return {
html: Number(val) === 1
? "트레이를 1층 단독으로 설치할 때 고르세요. (위아래 겹침이 없어 추가 열 저감 없음)"
: `트레이를 위아래로 ${t}층 겹쳐 설치할 때 고르세요. 아래 열기가 올라와 단이 많을수록 선이 굵어집니다.`,
media: getRouteTrayMedia(st.layout, val)
};
}
if (id === "selMixedSize") {
return { html: `같은 배관에 덤으로 같이 들어가는 다른 전선의 굵기(${val}㎟)를 고르세요.`, media: "route_mixed_calc" };
}
if (id === "selTemp") {
return { html: `선이 지나가는 곳의 주변 온도(${val}℃)를 고르세요. 기준 온도보다 높으면 선을 더 굵게 잡습니다.`, media: "route_temp" };
}
if (id === "selCapMode" && GUIDE.capMode && GUIDE.capMode[val]) {
return { html: GUIDE.capMode[val], media: "cap_" + val };
}
if (id === "selPf" && typeof PF_GUIDE !== "undefined") {
return { html: PF_GUIDE[val] || PF_GUIDE["0.90"], media: "load_pf" };
}
if (id === "selEff" && typeof EFF_GUIDE !== "undefined") {
return { html: EFF_GUIDE[val] || EFF_GUIDE["1.00"], media: "load_eff" };
}
if (id === "selHarm" && typeof HARM_GUIDE !== "undefined") {
return { html: HARM_GUIDE[val] || `고조파 ${val} 기준입니다.`, media: "load_harm" };
}
return null;
}
if (el.tagName === "BUTTON" && el.dataset && el.dataset.val !== undefined) {
const grp = el.closest ? el.closest("[id^='grp']") : null;
const gid = grp ? grp.id : "";
const v = el.dataset.val;
if (gid === "grpBldg" && GUIDE.bldg && GUIDE.bldg[v]) return { html: GUIDE.bldg[v], media: "preset_" + v };
if (gid === "grpSupply" && GUIDE.supply && GUIDE.supply[v]) return { html: GUIDE.supply[v], media: "supply_" + v };
if (gid === "grpPhase" && GUIDE.phase && GUIDE.phase[v]) return { html: GUIDE.phase[v], media: "phase_" + v };
if (gid === "grpBreaker" && GUIDE.breaker && GUIDE.breaker[v]) return { html: GUIDE.breaker[v], media: v };
if (gid === "grpCurve" && GUIDE.curve && GUIDE.curve[v]) return { html: GUIDE.curve[v], media: "curve_" + v };
if (gid === "grpSys" && GUIDE.sys && GUIDE.sys[v]) return { html: GUIDE.sys[v], media: "sys_" + v };
if (gid === "grpZone" && GUIDE.zone && GUIDE.zone[v]) return { html: GUIDE.zone[v], media: getRouteZoneMedia(v) };
if (gid === "grpSoil" && GUIDE.soil && GUIDE.soil[v]) return { html: GUIDE.soil[v], media: getRouteSoilMedia(v) };
if (gid === "grpVdMode" && GUIDE.vd && GUIDE.vd[v]) return { html: GUIDE.vd[v], media: "route_vdrop" };
if (gid === "grpLoad" && GUIDE.load && GUIDE.load[v]) return { html: GUIDE.load[v], media: "load_" + v };
if (gid === "grpScMode") {
return {
html: v === "tr"
? "변압기 바로 뒤 메인 배전반을 계산할 때 고르세요. 변압기 용량·%Z로 합선 전류를 자동 계산합니다."
: "변압기에서 떨어진 분전반이거나 이미 알고 있는 합선 전류(kA)를 직접 넣을 때 고르세요.",
media: v === "tr" ? "sc_tr" : "sc_decay"
};
}
if (gid === "grpScIcu") {
return {
html: `합선 순간 차단기가 터지지 않고 끊어낼 힘(${v} kA)을 고르세요. 예상 단락전류보다 커야 안전합니다.`,
media: "sc_why"
};
}
if (gid === "grpScTime") {
return {
html: `합선 시 차단기가 끊는 시간(${v}초)입니다. 보통 0.1초를 두고, 고속 차단기 성적서가 있을 때만 줄이세요.`,
media: "sc_solution"
};
}
if (gid === "grpMotorMode") {
const mMap = {
dol: "스위치로 바로 켜는 일반 모터입니다. 켤 때 전류가 커 차단기를 넉넉히 잡고, 과부하는 EOCR이 막습니다.",
yd: "약하게 출발해 속도가 붙으면 전환하는 모터입니다. 시동 부담이 적고, 과부하는 별도 EOCR이 막습니다.",
vfd: "인버터로 부드럽게 출발하는 모터입니다. 차단기를 안 키워도 되며, 누전차단기는 인버터용을 쓰세요."
};
return mMap[v] ? { html: mMap[v], media: "motor_" + v } : null;
}
if (gid === "grpDolDuty") {
return {
html: v === "normal"
? "펌프·소형 팬처럼 켜자마자 3초 안에 금방 속도가 붙는 보통 모터일 때 고르세요."
: "대형 팬·컨베이어처럼 가속이 10초 가까이 걸리는 무거운 모터일 때 고르세요. 차단기를 더 넉넉히 잡습니다.",
media: v==="normal"?"motor_duty_3s":"motor_duty_10s"
};
}
if (gid === "grpYdSec") {
return {
html: v === "main"
? "차단기→제어반 구간(3가닥)을 계산할 때 고르세요. 모터 전류 100%가 그대로 흐릅니다."
: "제어반→모터 구간(6가닥)을 계산할 때 고르세요. 전류가 58%로 나뉘어 선이 가늘어집니다.",
media: v==="main"?"motor_yd_main":"motor_yd_branch"
};
}
if (gid === "grpParN") {
return { html: `내 회로 전류를 ${v}가닥으로 나눠 흘립니다. 전선 굵기와 전압 강하(1/${v})를 크게 줄일 때 고르세요.`, media: getRouteParMedia(v) };
}
}
if (el.tagName === "BUTTON" && id === "btnScUpToggle") {
return { html: "변압기에서 떨어진 2·3차 분전반일 때 누르세요. 앞단 전선 길이를 넣어 줄어든 합선 전류를 구합니다.", media: "sc_up_trunk" };
}
if (el.tagName === "BUTTON" && id === "btnMotorStd") {
return { html: "국내에서 흔히 쓰는 저압 모터 표준 용량(kW·HP)을 표에서 바로 고를 때 누르세요.", media: "motor_std" };
}
if (el.tagName === "BUTTON" && typeof ACTION_BTN_GUIDE !== "undefined" && ACTION_BTN_GUIDE[id]) {
const blocked = (typeof isOutputBlocked === "function" && isOutputBlocked()) || (el.classList && el.classList.contains("is-blocked"));
return { html: blocked ? ACTION_BTN_BLOCKED_GUIDE : ACTION_BTN_GUIDE[id], media: null };
}
if (el.tagName === "BUTTON" && id === "btnSidePanel" && el.dataset && el.dataset.guideMsg) {
return { html: el.dataset.guideMsg, media: null };
}
if (el.tagName === "LABEL" && el.classList && el.classList.contains("sw-row")) {
const chk = el.querySelector ? el.querySelector("input[type='checkbox']") : null;
const cid = chk ? chk.id : "";
const SW_HOVER = {
chkPeUnprot: "접지선만 배관 밖으로 노출돼 밟히거나 다칠 위험이 있을 때만 켜세요. 일반 배관·케이블은 끕니다.",
chkSc: "변압기 바로 뒤 메인반처럼 합선 힘이 큰 곳일 때 켜세요. 합선 시 전선·차단기가 버티는지 검사합니다.",
chkMotor: "모터를 켤 때 튀는 순간 전류 때문에 차단기가 떨어지지 않게 검토할 때 켜세요.",
chkUg20: "지중 20℃ 원표(KESC Ⅰ 표 240-3) 단일 기준이 자동 적용됩니다.",
chkParallel: `100A 이상 대형 간선에서 선이 너무 굵어 시공이 힘들 때 켜세요. ${st.parallel}가닥으로 나눠 굵기를 줄입니다.`,
chkCeil: "천장 마감재 위쪽 막힌 공간으로 선이 지나갈 때 켜세요. 방열이 불리하며 합성수지관은 못 씁니다.",
chkMixed: "한 배관에 다른 굵기 전선(예: 제어선)을 같이 넣을 때 켜세요. 관이 꽉 차지 않게 여유(1/3)를 봅니다."
};
const SW_MEDIA = { chkPeUnprot: "pe_unprot", chkSc: "sc_what", chkMotor: "motor_compare", chkParallel: getRouteParToggleMedia(), chkCeil: "route_ceil", chkMixed: "route_mixed" };
if (cid && SW_HOVER[cid]) return { html: SW_HOVER[cid], media: SW_MEDIA[cid] || null };
}
if (el.classList && el.classList.contains("num-wrap")) {
const inp = el.querySelector ? el.querySelector("input[type='number']") : null;
const nid = inp ? inp.id : "";
const v = inp ? (inp.value || 0) : 0;
if (nid === "inpTrKva") return { html: `전기를 공급하는 변압기 용량(${v} kVA)을 넣으세요. 용량에 맞춰 표준 %Z가 자동으로 채워집니다.`, media: "sc_tr" };
if (nid === "inpTrZ") return { html: `변압기 명판의 %Z 값(${v}%)입니다. 값이 작을수록 합선 전류가 커지며, 모르면 자동값을 그대로 두세요.`, media: "sc_tr" };
if (nid === "inpIsc") return { html: `이 분전반에서 합선 시 흐르는 최대 전류(${v} kA)를 넣으세요. 모르면 앞쪽 간선 추가로 계산할 수 있습니다.`, media: "sc_decay" };
if (nid === "inpScIcu") return { html: `현장 차단기 명판에 적힌 차단용량(${v} kA)을 직접 넣으세요. 예상 단락전류보다 커야 안전합니다.`, media: "sc_why" };
if (nid === "inpScTime") return { html: `합선 시 차단기가 끊는 시간(${v}초)입니다. 보통 0.1초를 두고, 고속 차단기 성적서가 있을 때만 줄이세요.`, media: "sc_solution" };
if (nid === "inpMixedCount") return { html: `내 회로 선은 빼고, 같은 관에 덤으로 넣는 다른 선의 실제 가닥 수(${v}가닥)만 입력하세요.`, media: "route_mixed_calc" };
if (nid === "inpLen") return { html: `분전반에서 기기까지 선이 지나가는 실제 편도 길이(${v}m)를 넣으세요. (왕복 아님 · 오르내림 포함)`, media: "route_len" };
if (nid === "inpUpVd") return { html: `앞쪽 간선에서 이미 떨어진 전압 강하(${v}%)를 넣으세요. 변압기 바로 뒤 첫 간선이면 0% 그대로 둡니다.`, media: "route_updrop" };
if (nid === "inpCap") {
return { html: GUIDE.capMode[st.capMode] || GUIDE.capMode.kw, media: "cap_" + st.capMode };
}
}
return null;
}
function findHoverTarget(node) {
if (!node || !node.closest) return null;
return node.closest(HOVER_SEL);
}
function scheduleClose() {
clearTimeout(_deskHoverCloseT);
_deskHoverCloseT = setTimeout(() => {
if (_deskHoverInBox) return;
const box = document.getElementById("mobFloatGuide");
if (box && box.classList.contains("is-desk-hover")) hideMobFloatGuide(true);
}, DESK_HOVER_CLOSE_MS);
}
if (typeof document !== "undefined" && document.addEventListener) {
// Event delegation on document handles BOTH controls AND #mobFloatGuide (regardless of DOM order!)
document.addEventListener("mouseover", e => {
if (!isDeskHoverMode() || !mobGuideOpen || !_appBooted) return;
const inBox = e.target && e.target.closest ? e.target.closest("#mobFloatGuide") : null;
if (inBox && inBox.classList.contains("is-desk-hover")) {
_deskHoverInBox = true;
clearTimeout(_deskHoverCloseT);
clearTimeout(_deskHoverOpenT);
_deskHoverPendingEl = null;
return;
}
const t = findHoverTarget(e.target);
if (!t || t.disabled) return;
if (_deskHoverShownEl === t) {
clearTimeout(_deskHoverCloseT);
clearTimeout(_deskHoverOpenT);
_deskHoverPendingEl = null;
return;
}
if (_deskHoverPendingEl === t) return;
clearTimeout(_deskHoverOpenT);
_deskHoverPendingEl = t;
const info = resolveDeskHoverGuide(t);
if (!info || !info.html) { _deskHoverPendingEl = null; return; }
_deskHoverOpenT = setTimeout(() => {
if (_deskHoverPendingEl !== t || _deskHoverInBox || !mobGuideOpen || !isDeskHoverMode()) return;
clearTimeout(_deskHoverCloseT);
_deskHoverShownEl = t;
_deskHoverPendingEl = null;
showMobFloatGuide(info.html, t, 0, info.media, false, true);
}, DESK_HOVER_OPEN_MS);
}, true);
document.addEventListener("mouseout", e => {
if (!isDeskHoverMode()) return;
const rel = e.relatedTarget;
const fromBox = e.target && e.target.closest ? e.target.closest("#mobFloatGuide") : null;
if (fromBox && fromBox.classList.contains("is-desk-hover")) {
if (rel && fromBox.contains && fromBox.contains(rel)) return;
_deskHoverInBox = false;
if (rel && _deskHoverShownEl && (_deskHoverShownEl === rel || (_deskHoverShownEl.contains && _deskHoverShownEl.contains(rel)))) return;
scheduleClose();
return;
}
const t = findHoverTarget(e.target);
if (!t) return;
if (rel && t.contains && t.contains(rel)) return;
if (_deskHoverPendingEl === t) {
clearTimeout(_deskHoverOpenT);
_deskHoverPendingEl = null;
}
if (_deskHoverShownEl === t) {
const toBox = rel && rel.closest ? rel.closest("#mobFloatGuide") : null;
if (toBox && toBox.classList.contains("is-desk-hover")) return;
scheduleClose();
}
}, true);
document.addEventListener("mousedown", e => {
if (!isDeskHoverMode()) return;
if (e.target && e.target.closest && e.target.closest("#mobFloatGuide a")) return;
clearTimeout(_deskHoverOpenT);
clearTimeout(_deskHoverCloseT);
_deskHoverPendingEl = null;
_deskHoverInBox = false;
const box = document.getElementById("mobFloatGuide");
if (box && box.classList.contains("is-desk-hover")) { box.classList.add("is-instant-hide"); hideMobFloatGuide(); }
}, true);
}
if (typeof window !== "undefined") {
window._KEC_DESK_HOVER = {
openMs: DESK_HOVER_OPEN_MS,
closeMs: DESK_HOVER_CLOSE_MS,
selector: HOVER_SEL,
isDeskHoverMode,
resolveDeskHoverGuide
};
}
})();
// ===== [#26-UX4] 배관(selConduit)·전선(selCable) 그림+설명+외부링크 시각 선택창 (PC·모바일 공통, 기존 <select> 유지) =====
(function initVisualSelectPicker() {
const TARGET_IDS = new Set(["selRoute", "selConduit", "selCable"]);
const TITLES = { selRoute: "공사 방법 선택", selConduit: "배관 선택", selCable: "전선 케이블 선택" };
const ROUTE_SHORT_DESC = {
insulated_wall: "KEC A1·A2 · 단열재 벽·천장 속 배관. 방열이 가장 불리해 전선이 가장 굵게 선정됩니다.",
wall_conduit: "KEC B1·B2 · 콘크리트 매입·벽면 노출 전선관. 단심·다심 모두 쓰며 방열은 보통입니다.",
metal_duct: "KEC B1·B2 · 레이스웨이·사각 금속덕트. 방열은 배관급이며 내부 점유율 20%(제어회로 금속덕트 전용 50%) 이하.",
surface_clip: "KEC C · 관 없이 벽·천장에 새들로 직접 고정. 공기 노출로 방열이 유리한 케이블 전용.",
ladder_tray: "KEC E·F · 천장 사다리형·유공형 트레이. 방열이 가장 유리한 난연 케이블 전용(단심 25㎟~).",
ground_duct: "KEC D1 · 땅속 ELP(FEP) 관로 포설. 케이블 교체·외상 보호에 유리한 지중 표준 공법.",
ground_direct: "KEC D2 · 관 없이 흙·모래에 직접 매설. 방열은 유리하나 매설 깊이(1.0m/0.6m)·보호판 필수."
};
let _activeSel = null;
let _bg = null;
function ensureDom() {
if (_bg) return;
if (typeof document === "undefined" || !document.body) return;
_bg = document.createElement("div");
_bg.id = "visPickerBg";
_bg.setAttribute("role", "dialog");
_bg.setAttribute("aria-modal", "true");
_bg.innerHTML =
'<div id="visPickerPanel">' +
'<div class="vp-head">' +
'<div class="vp-title" id="vpTitle">선택</div>' +
'<button type="button" class="vp-close" id="vpClose" aria-label="닫기">×</button>' +
'</div>' +
'<div class="vp-list" id="vpList"></div>' +
'</div>';
document.body.appendChild(_bg);
_bg.addEventListener("click", e => { if (e.target === _bg) closePicker(); });
const closeBtn = _bg.querySelector("#vpClose");
if (closeBtn) closeBtn.addEventListener("click", closePicker);
document.addEventListener("keydown", e => {
if (e.key === "Escape" && _bg && _bg.classList.contains("show")) closePicker();
});
}
function stripTags(s) {
return String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function escHtml(s) {
return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function getOptionMeta(selId, val, label) {
let rawDesc = "";
if (selId === "selRoute") {
rawDesc = ROUTE_SHORT_DESC[val] || "";
} else if (selId === "selConduit" && typeof CONDUIT_GUIDE !== "undefined") {
rawDesc = CONDUIT_GUIDE[val] || "";
} else if (selId === "selCable" && typeof CABLE_GUIDE !== "undefined") {
rawDesc = CABLE_GUIDE[val] || "";
}
const media = (typeof GUIDE_MEDIA !== "undefined" && GUIDE_MEDIA[val]) ? GUIDE_MEDIA[val] : null;
let desc = stripTags(rawDesc);
const colonIdx = desc.indexOf(":");
if (colonIdx > 0 && colonIdx < 24) desc = desc.slice(colonIdx + 1).trim();
const url = (media && media.url && /^https?:\/\//i.test(media.url)) ? media.url : "";
return {
desc: desc || `${label} 규격입니다.`,
img: (media && media.img && media.img[0]) ? media.img[0] : "",
fb: (media && media.img && media.img[1]) ? media.img[1] : "",
alt: (media && media.alt) ? media.alt : label,
url
};
}
function closePicker() {
if (_bg) _bg.classList.remove("show");
_activeSel = null;
}
function openPicker(sel) {
if (!sel || sel.disabled) return;
ensureDom();
if (!_bg) return;
if (typeof hideMobFloatGuide === "function") hideMobFloatGuide();
_activeSel = sel;
const titleEl = _bg.querySelector("#vpTitle");
const listEl = _bg.querySelector("#vpList");
if (titleEl) titleEl.textContent = TITLES[sel.id] || "선택";
const curVal = sel.value;
const parts = [];
function pushOption(opt) {
if (!opt || opt.tagName !== "OPTION") return;
const val = opt.value;
const lbl = (opt.textContent || val).trim();
const isOn = val === curVal;
const isDis = Boolean(opt.disabled);
const m = getOptionMeta(sel.id, val, lbl);
const thumbHtml = m.img
? `<div class="vp-thumb"><img src="${escHtml(m.img)}" data-fb="${escHtml(m.fb)}" alt="${escHtml(m.alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="if(this.dataset.fb&&this.src!==this.dataset.fb){this.src=this.dataset.fb;this.dataset.fb='';}else{this.parentNode.classList.add('no-img');this.parentNode.textContent='—';}"></div>`
: `<div class="vp-thumb no-img">—</div>`;
const extHtml = m.url
? `<a class="vp-ext" href="${escHtml(m.url)}" target="_blank" rel="noopener" aria-label="${escHtml(m.alt)} 도감 보기">도감 ↗</a>`
: "";
parts.push(
`<div class="vp-item${isOn ? " on" : ""}${isDis ? " is-dis" : ""}" role="option" aria-selected="${isOn ? "true" : "false"}" tabindex="${isDis ? "-1" : "0"}" data-vp-val="${escHtml(val)}"${isDis ? ' data-vp-dis="1"' : ""}>` +
`<div class="vp-left">${thumbHtml}${extHtml}</div>` +
`<div class="vp-info">` +
`<div class="vp-name">${escHtml(lbl)}</div>` +
`<div class="vp-desc">${escHtml(m.desc)}</div>` +
`</div>` +
`<div class="vp-chk">${isOn ? "✓" : ""}</div>` +
`</div>`
);
}
if (sel.id === "selRoute") {
const zLbl = (typeof st !== "undefined" && st.zone === "ug") ? "지중 배선 (토양 방열)" : "기중 배선 (공기 방열)";
parts.push(`<div class="vp-grp">${escHtml(zLbl)}</div>`);
}
const children = sel.children || [];
for (let i = 0; i < children.length; i++) {
const ch = children[i];
if (ch.tagName === "OPTGROUP") {
parts.push(`<div class="vp-grp">${escHtml(ch.label || "")}</div>`);
const opts = ch.children || [];
for (let j = 0; j < opts.length; j++) pushOption(opts[j]);
} else if (ch.tagName === "OPTION") {
pushOption(ch);
}
}
if (listEl) {
listEl.innerHTML = parts.join("");
listEl.querySelectorAll(".vp-item:not(.is-dis)").forEach(row => {
const pick = () => {
const nv = row.getAttribute("data-vp-val");
const target = _activeSel;
closePicker();
if (target && nv !== null && target.value !== nv) {
target.value = nv;
target.dispatchEvent(new Event("change", { bubbles: true }));
}
};
row.addEventListener("click", e => {
if (e.target && e.target.closest && e.target.closest(".vp-ext")) {
e.stopPropagation();
return;
}
pick();
});
row.addEventListener("keydown", e => {
if (e.target && e.target.closest && e.target.closest(".vp-ext")) return;
if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); }
});
});
}
_bg.classList.add("show");
if (listEl) {
const onEl = listEl.querySelector(".vp-item.on");
if (onEl && onEl.scrollIntoView) {
setTimeout(() => { try { onEl.scrollIntoView({ block: "center" }); } catch (_) {} }, 30);
}
}
}
if (typeof document !== "undefined" && document.addEventListener) {
document.addEventListener("mousedown", e => {
const sel = e.target && e.target.closest ? e.target.closest("select") : null;
if (!sel || !TARGET_IDS.has(sel.id) || sel.disabled) return;
e.preventDefault();
openPicker(sel);
}, true);
document.addEventListener("click", e => {
const sel = e.target && e.target.closest ? e.target.closest("select") : null;
if (!sel || !TARGET_IDS.has(sel.id) || sel.disabled) return;
e.preventDefault();
if (!_bg || !_bg.classList.contains("show")) openPicker(sel);
}, true);
document.addEventListener("keydown", e => {
const sel = e.target;
if (!sel || sel.tagName !== "SELECT" || !TARGET_IDS.has(sel.id) || sel.disabled) return;
if (e.key === " " || e.key === "Enter" || e.key === "ArrowDown" || e.key === "ArrowUp") {
e.preventDefault();
openPicker(sel);
}
}, true);
}
if (typeof window !== "undefined") {
window._KEC_VIS_PICKER = { targets: Array.from(TARGET_IDS), openPicker, closePicker, getOptionMeta };
}
})();
// ===== 헤더 수정일 Fail-safe 동기화 (db/changelog.json → #btnChangelog) =====
(function initChangelogDateSync() {
if (typeof fetch !== "function" || typeof location === "undefined" || location.protocol === "file:") return;
const el = typeof document !== "undefined" ? document.getElementById("btnChangelog") : null;
if (!el) return;
const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
const t = ctrl ? setTimeout(() => ctrl.abort(), 1500) : 0;
fetch("db/changelog.json", ctrl ? { signal: ctrl.signal, cache: "no-cache" } : { cache: "no-cache" })
.then(r => r.ok ? r.json() : null)
.then(d => {
if (d && typeof d.updated_short === "string" && /^\d{2}\.\d{2}\.\d{2}$/.test(d.updated_short)) {
el.textContent = "v" + d.updated_short;
}
})
.catch(() => {})
.finally(() => { if (t) clearTimeout(t); });
})();
(function initTwoStepCoach(){
const layer = document.createElement("div");
layer.id = "coachLayer";
layer.setAttribute("aria-hidden", "true");
layer.innerHTML =
'<div class="coach-ring" id="coachRing"></div>' +
'<div class="coach-ripple" id="coachRip"></div>' +
'<div class="coach-badge" id="coachBadge"></div>' +
'<div class="coach-ptr" id="coachPtr">' +
'<svg viewBox="0 0 32 32" fill="none">' +
'<path d="M12.5 4.5a2.2 2.2 0 0 1 4.4 0V13h1.6a2 2 0 0 1 2 2v.4h1.3a2 2 0 0 1 2 2v.7h1.1a2 2 0 0 1 2 2v2.4c0 4.2-2.9 7.2-7.1 7.2h-4.1c-2.6 0-4.8-1.1-6.2-3.2l-3.4-5.1a2.1 2.1 0 0 1 .7-2.9c1-.6 2.3-.4 3.1.5l2.5 2.7V4.5Z" fill="#ffffff" stroke="#0f2342" stroke-width="2" stroke-linejoin="round"/>' +
'</svg>' +
'</div>';
let active = true;
let timer = null;
let stepIdx = 0;
function onInteract(e) {
if (!active) return;
if (e.type === "pointerdown") {
const target = e.target;
if (!target || !target.closest || !target.closest("button, a, input, select, label")) return;
}
stopCoach();
}
function stopCoach() {
if (!active) return;
active = false;
clearTimeout(timer);
layer.classList.add("is-done");
setTimeout(() => { if (layer.parentNode) layer.remove(); }, 300);
window.removeEventListener("pointerdown", onInteract, true);
window.removeEventListener("keydown", onInteract, true);
window.removeEventListener("resize", placeStep);
window.removeEventListener("scroll", placeStep);
}
function getTargets() {
const bldg = document.querySelector('#grpBldg .opt[data-val="shop"]') || document.getElementById("grpBldg");
const loadHead = document.querySelector('.card[data-step="3"] .card-head');
return [
{ el: bldg, label: "① 장소 선택" },
{ el: loadHead, label: "② 부하 변경" }
];
}
const isMod=()=>Boolean(document.querySelector("#grpBldg .opt.on.is-mod,#sum1 .is-mod,#sum2 .is-mod,#sum3 .is-mod"));
function placeStep() {
if (!active || isMod()) { stopCoach(); return; }
const targets = getTargets();
const t = targets[stepIdx % targets.length];
if (!t || !t.el) return;
const ring = document.getElementById("coachRing");
const ptr = document.getElementById("coachPtr");
const rip = document.getElementById("coachRip");
const badge = document.getElementById("coachBadge");
if (!ring || !ptr || !rip || !badge) return;
const r = t.el.getBoundingClientRect();
if (r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > window.innerHeight) {
ring.classList.remove("show");
ptr.classList.remove("show");
badge.classList.remove("show");
return;
}
ring.style.top = (r.top - 3) + "px";
ring.style.left = (r.left - 3) + "px";
ring.style.width = (r.width + 6) + "px";
ring.style.height = (r.height + 6) + "px";
ring.classList.add("show");
const px = r.left + r.width * (stepIdx === 0 ? 0.52 : 0.24);
const py = r.top + r.height * 0.58;
ptr.style.left = px + "px";
ptr.style.top = py + "px";
ptr.classList.add("show");
badge.textContent = t.label;
const bw = badge.offsetWidth || 124;
const bx = Math.min(window.innerWidth - bw - 12, Math.max(12, px + 26));
const by = Math.max(10, r.top - 30);
badge.style.left = bx + "px";
badge.style.top = by + "px";
badge.classList.add("show");
// Fire tap + ripple slightly after pointer lands
setTimeout(() => {
if (!active) return;
ptr.classList.remove("is-tap");
void ptr.offsetWidth;
ptr.classList.add("is-tap");
rip.style.left = px + "px";
rip.style.top = py + "px";
rip.classList.remove("go");
void rip.offsetWidth;
rip.classList.add("go");
}, 380);
}
function loop() {
if (!active) return;
placeStep();
if (stepIdx === 0) {
stepIdx = 1;
timer = setTimeout(loop, 1950);
} else {
timer = setTimeout(stopCoach, 1900);
}
}
function start() {
if (!active || isMod()) { active = false; return; }
document.body.appendChild(layer);
window.addEventListener("pointerdown", onInteract, true);
window.addEventListener("keydown", onInteract, true);
window.addEventListener("resize", placeStep);
window.addEventListener("scroll", placeStep, { passive: true });
setTimeout(loop, 150);
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", start);
} else {
start();
}
})();
(function initCardBorderWave(){
const SEL = "button, select, input[type=number], input[type=text], input[type=date], input[type=checkbox], [role=button], label.sw-row, label.meta-lbl-row, label, .opt, .spec-chip, .obs-tap, .reset-btn";
document.addEventListener("pointerdown", e => {
const raw = e.target && e.target.closest ? e.target.closest(SEL) : null;
if (!raw) return;
let target = raw;
if (raw.tagName === "LABEL") {
const cb = raw.querySelector && raw.querySelector("input[type=checkbox]");
if (cb) target = cb;
else if (raw.htmlFor) {
const linked = document.getElementById(raw.htmlFor);
if (linked && linked.matches && linked.matches("input, select, button")) target = linked;
else return;
} else return;
} else if (raw.classList && raw.classList.contains("card-head")) {
target = raw.closest(".card");
}
if (!target || !target.classList || target.disabled || target.classList.contains("is-blocked")) return;
target.classList.remove("is-wave");
void target.offsetWidth;
target.classList.add("is-wave");
clearTimeout(target._waveT);
target._waveT = setTimeout(() => target.classList.remove("is-wave"), 460);
}, { passive: true });
})();
(function initStatusColorWave(){
if (typeof MutationObserver !== "function") return;
let lastSig = "";
let initDone = false;
function fireWave(el) {
if (!el || !el.classList) return;
el.classList.remove("is-st-wave");
void el.offsetWidth;
el.classList.add("is-st-wave");
clearTimeout(el._stWaveT);
el._stWaveT = setTimeout(() => el.classList.remove("is-st-wave"), 460);
}
function getSig() {
const sp = document.querySelector(".side-panel");
const lb = document.getElementById("liveBar");
const cls = sp ? (sp.classList.contains("is-err") ? "err" : (sp.classList.contains("is-check") ? "chk" : (sp.classList.contains("is-tip") ? "tip" : "ok"))) : "";
const txt = (lb ? (lb.innerText || lb.textContent || "") : "") + "|" + (sp ? (sp.innerText || sp.textContent || "") : "");
return cls + "::" + txt.slice(0, 180);
}
let _t = null;
function onMutate() {
clearTimeout(_t);
_t = setTimeout(() => {
const sig = getSig();
if (!initDone) { lastSig = sig; initDone = true; return; }
if (sig === lastSig) return;
lastSig = sig;
fireWave(document.querySelector(".side-panel"));
fireWave(document.getElementById("liveBar"));
}, 60);
}
const obs = new MutationObserver(onMutate);
const attach = () => {
const sp = document.querySelector(".side-panel");
const lb = document.getElementById("liveBar");
lastSig = getSig();
initDone = true;
const opts = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class"] };
if (sp) obs.observe(sp, opts);
if (lb) obs.observe(lb, opts);
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attach);
else attach();
})();
/* ===== [12] BOOT_A11Y: 네임스페이스 등록 · 버전 SSOT · 접근성 ===== */
(function () {
try {
if (typeof window === "undefined") return;
var ver = (typeof KEC_DATA !== "undefined" && KEC_DATA.meta && KEC_DATA.meta.version) ? KEC_DATA.meta.version : "2.75";
window.APP_VER = ver;
window.KEC_DATA = typeof KEC_DATA !== "undefined" ? KEC_DATA : null;
window.KEC_ENGINE = {
calculateKEC: typeof calculateKEC === "function" ? calculateKEC : null,
calcKwToAmp: typeof calcKwToAmp === "function" ? calcKwToAmp : null,
calcTransformerSc: typeof calcTransformerSc === "function" ? calcTransformerSc : null,
getRecommendedConduit: typeof getRecommendedConduit === "function" ? getRecommendedConduit : null,
isSinglePhase: typeof isSinglePhase === "function" ? isSinglePhase : null
};
window.KEC_ALERTS = {
getActiveAlerts: typeof getActiveAlerts === "function" ? getActiveAlerts : null
};
window.KEC_REPORT = {
buildSmsReportText: typeof buildSmsReportText === "function" ? buildSmsReportText : null,
buildCausalReportHtml: typeof buildCausalReportHtml === "function" ? buildCausalReportHtml : null,
loadReportMeta: typeof loadReportMeta === "function" ? loadReportMeta : null,
saveReportMeta: typeof saveReportMeta === "function" ? saveReportMeta : null
};
window.KEC_UI = {
syncUI: typeof syncUI === "function" ? syncUI : null,
goStep: typeof goStep === "function" ? goStep : null,
showToast: typeof showToast === "function" ? showToast : null,
safeStorageGet: typeof safeStorageGet === "function" ? safeStorageGet : null,
safeStorageSet: typeof safeStorageSet === "function" ? safeStorageSet : null
};
} catch (_) {}
})();
/* === v2.75 Accessibility Enhancement: Card aria-expanded (N-10) & Dialog Focus Trap (N-9) === */
(function () {
function syncCardAria() {
document.querySelectorAll(".card").forEach(function (card, idx) {
var head = card.querySelector && card.querySelector(".card-head");
var body = card.querySelector && card.querySelector(".card-body");
if (!head) return;
if (body && !body.id) body.id = "card-body-" + (card.dataset && card.dataset.step ? card.dataset.step : idx + 1);
if (body && body.id && !head.getAttribute("aria-controls")) head.setAttribute("aria-controls", body.id);
head.setAttribute("aria-expanded", String(Boolean(card.classList && card.classList.contains("open"))));
});
}
if (typeof MutationObserver !== "undefined") {
var cardObs = new MutationObserver(syncCardAria);
document.querySelectorAll(".card").forEach(function (c) { cardObs.observe(c, { attributes: true, attributeFilter: ["class"] }); });
}
syncCardAria();
var DIALOG_IDS = ["reportSheetBg", "specSheetBg", "motorStdSheetBg", "reportPreviewBg", "glossarySheetBg"];
var _prevFocus = null;
function getFocusables(dlg) {
if (!dlg || !dlg.querySelectorAll) return [];
return Array.prototype.slice.call(dlg.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
.filter(function (el) { return el.offsetParent !== null || (el.getBoundingClientRect && el.getBoundingClientRect().width > 0); });
}
if (typeof MutationObserver !== "undefined") {
DIALOG_IDS.forEach(function (id) {
var dlg = document.getElementById(id);
if (!dlg) return;
var wasOpen = dlg.classList.contains("open");
new MutationObserver(function () {
var isOpen = dlg.classList.contains("open");
if (isOpen && !wasOpen) {
_prevFocus = document.activeElement;
var fs = getFocusables(dlg);
if (fs.length && typeof fs[0].focus === "function") setTimeout(function () { try { fs[0].focus(); } catch (_) {} }, 20);
} else if (!isOpen && wasOpen) {
if (_prevFocus && typeof _prevFocus.focus === "function") { try { _prevFocus.focus(); } catch (_) {} }
_prevFocus = null;
}
wasOpen = isOpen;
}).observe(dlg, { attributes: true, attributeFilter: ["class"] });
});
}
document.addEventListener("keydown", function (e) {
if (e.key !== "Tab") return;
var openDlg = null;
for (var i = DIALOG_IDS.length - 1; i >= 0; i--) {
var d = document.getElementById(DIALOG_IDS[i]);
if (d && d.classList && d.classList.contains("open")) { openDlg = d; break; }
}
if (!openDlg) return;
var fs = getFocusables(openDlg);
if (!fs.length) return;
var first = fs[0], last = fs[fs.length - 1];
if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
// [ux_scroll_layout_v3] #5 모든 팝업·선택창 바깥 배경 스크롤 완전 잠금 (오버레이 자체 스크롤 컨테이너 포함)
var _lockPadPrev = "";
var _visObsAttached = false;
function getActivePopupOverlay() {
var vp = document.getElementById("visPickerBg");
if (vp && vp.classList && vp.classList.contains("show")) return vp;
for (var i = DIALOG_IDS.length - 1; i >= 0; i--) {
var d = document.getElementById(DIALOG_IDS[i]);
if (d && d.classList && d.classList.contains("open")) return d;
}
return null;
}
function syncModalScrollLock() {
var active = getActivePopupOverlay();
var root = document.documentElement;
var body = document.body;
if (!root || !body) return;
var locked = root.classList.contains("kec-scroll-lock");
if (active && !locked) {
var sbw = (window.innerWidth || 0) - root.clientWidth;
_lockPadPrev = body.style.paddingRight || "";
if (sbw > 0) body.style.paddingRight = sbw + "px";
root.classList.add("kec-scroll-lock");
body.classList.add("kec-scroll-lock");
} else if (!active && locked) {
root.classList.remove("kec-scroll-lock");
body.classList.remove("kec-scroll-lock");
body.style.paddingRight = _lockPadPrev;
}
}
function canElementScrollY(el, deltaY) {
if (!el || el.nodeType !== 1 || el.scrollHeight <= el.clientHeight + 1) return false;
var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
var oy = cs ? cs.overflowY : "";
if (oy !== "auto" && oy !== "scroll" && oy !== "overlay") return false;
if (typeof deltaY === "number" && deltaY !== 0) {
var atTop = el.scrollTop <= 0;
var atBot = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
if ((deltaY < 0 && atTop) || (deltaY > 0 && atBot)) return false;
}
return true;
}
function isScrollableInOverlay(target, boundaryEl, deltaY) {
var el = target;
while (el && el !== document.body && el !== document.documentElement) {
if (canElementScrollY(el, deltaY)) return true;
if (el === boundaryEl) break;
el = el.parentNode;
}
return false;
}
function guardPopupScroll(e) {
if (!document.documentElement || !document.documentElement.classList.contains("kec-scroll-lock")) return;
var active = getActivePopupOverlay();
if (!active) { syncModalScrollLock(); return; }
var dy = e.type === "wheel" ? (e.deltaY || 0) : 0;
var overlayScrolls = canElementScrollY(active, 0);
if (overlayScrolls) {
if (!isScrollableInOverlay(e.target, active, dy)) {
if (e.cancelable) e.preventDefault();
}
return;
}
var panel = active.querySelector("#visPickerPanel, .rep-shell, .sheet");
if (!panel || !panel.contains(e.target)) {
if (e.cancelable) e.preventDefault();
return;
}
if (!isScrollableInOverlay(e.target, panel, dy)) {
if (e.cancelable) e.preventDefault();
}
}
document.addEventListener("wheel", guardPopupScroll, { passive: false });
document.addEventListener("touchmove", guardPopupScroll, { passive: false });
if (typeof MutationObserver !== "undefined") {
DIALOG_IDS.forEach(function (id) {
var dlg = document.getElementById(id);
if (!dlg) return;
new MutationObserver(syncModalScrollLock).observe(dlg, { attributes: true, attributeFilter: ["class"] });
});
function attachVisPickerObserver() {
if (_visObsAttached) return;
var vp = document.getElementById("visPickerBg");
if (!vp) return;
_visObsAttached = true;
new MutationObserver(function () {
window.syncModalScrollLock = syncModalScrollLock; syncModalScrollLock();
syncBackGuardState();
}).observe(vp, { attributes: true, attributeFilter: ["class"] });
syncModalScrollLock();
syncBackGuardState();
}
attachVisPickerObserver();
if (document.body) {
new MutationObserver(attachVisPickerObserver).observe(document.body, { childList: true });
}
}
// [ux_history_back_v3] 뒤로가기(popstate) 다중 깊이 스택 — 사용자 제스처 시점에 레이어 수만큼 pushState (Android PWA/Chrome 개입 정책 완벽 대응)
var _guardDepth = 0;
var _inPopHandler = false;
var _ignorePopCount = 0;
var _ignorePopTimer = null;
var BACK_LAYERS = [
{ id: "visPickerBg", cls: "show", closeBtn: "vpClose" },
{ id: "reportPreviewBg", cls: "open" },
{ id: "mobGuideSpeedPop", cls: "show" },
{ id: "motorStdSheetBg", cls: "open" },
{ id: "specSheetBg", cls: "open" },
{ id: "reportSheetBg", cls: "open" },
{ id: "glossarySheetBg", cls: "open" },
{
id: "mobFloatGuide",
cls: "show",
isActive: function (el) { return !el.classList.contains("is-desk-hover"); },
closeFn: function (el) {
if (typeof hideMobFloatGuide === "function") hideMobFloatGuide();
else el.classList.remove("show");
}
},
{
id: "alertDrop",
cls: "open",
closeFn: function (el) {
var btn = document.getElementById("btnCloseAlert");
if (btn && typeof btn.click === "function") { btn.click(); return; }
if (typeof alertCollapsed !== "undefined") alertCollapsed = true;
if (typeof renderTopAlerts === "function") renderTopAlerts();
else el.classList.remove("open");
}
},
{
id: "mobileWhyBox",
cls: "open",
closeFn: function (el) {
if (typeof toggleWhy === "function") {
if (el.classList.contains("open")) toggleWhy();
} else {
el.classList.remove("open");
}
}
}
];
function countOpenBackLayers() {
var cnt = 0;
for (var i = 0; i < BACK_LAYERS.length; i++) {
var spec = BACK_LAYERS[i];
var el = document.getElementById(spec.id);
if (el && el.classList && el.classList.contains(spec.cls)) {
if (spec.isActive && !spec.isActive(el)) continue;
cnt++;
}
}
if (document.querySelector && document.querySelector(".card.open")) cnt++;
return cnt;
}
function findTopOpenLayer() {
for (var i = 0; i < BACK_LAYERS.length; i++) {
var spec = BACK_LAYERS[i];
var el = document.getElementById(spec.id);
if (el && el.classList && el.classList.contains(spec.cls)) {
if (spec.isActive && !spec.isActive(el)) continue;
return { type: "el", el: el, spec: spec };
}
}
var openCards = document.querySelectorAll ? document.querySelectorAll(".card.open") : [];
if (openCards && openCards.length) return { type: "card", el: openCards[openCards.length - 1] };
return null;
}
if (typeof history !== "undefined" && "scrollRestoration" in history) {
try { history.scrollRestoration = "manual"; } catch (_) {}
}
function syncBackGuardState() {
if (_inPopHandler || _ignorePopCount > 0) return;
if (typeof history === "undefined" || typeof history.pushState !== "function") return;
var stateDepth = (history.state && history.state.kecBackGuard === 1 && typeof history.state.kecBackDepth === "number") ? history.state.kecBackDepth : 0;
_guardDepth = stateDepth;
var targetDepth = countOpenBackLayers();
if (targetDepth > _guardDepth) {
var add = targetDepth - _guardDepth;
for (var i = 0; i < add; i++) {
_guardDepth++;
try { history.pushState({ kecBackGuard: 1, kecBackDepth: _guardDepth }, ""); } catch (_) {}
}
} else if (targetDepth < _guardDepth && stateDepth > 0) {
var safeDiff = Math.min(_guardDepth - targetDepth, stateDepth);
if (safeDiff > 0 && typeof history.go === "function") {
_guardDepth = stateDepth - safeDiff;
_ignorePopCount = safeDiff;
clearTimeout(_ignorePopTimer);
_ignorePopTimer = setTimeout(function () { _ignorePopCount = 0; }, 350);
try { history.go(-safeDiff); } catch (_) { _ignorePopCount = 0; }
}
}
}
function closeTopLayerForBack() {
var top = findTopOpenLayer();
if (!top) return false;
if (top.type === "el") {
if (typeof top.spec.closeFn === "function") {
top.spec.closeFn(top.el);
return true;
}
if (top.spec.closeBtn) {
var btn = document.getElementById(top.spec.closeBtn);
if (btn && typeof btn.click === "function") { btn.click(); return true; }
}
top.el.classList.remove(top.spec.cls);
return true;
}
if (top.type === "card") {
top.el.classList.remove("open");
if (typeof syncCardAria === "function") syncCardAria();
if (!document.querySelector(".card.open")) {
if (typeof setGuide === "function" && typeof GUIDE_OVERVIEW !== "undefined") {
setGuide("guide1", GUIDE_OVERVIEW);
}
if (typeof scrollToCollapsedTop === "function") scrollToCollapsedTop();
}
return true;
}
return false;
}
if (typeof MutationObserver !== "undefined") {
var backObs = new MutationObserver(syncBackGuardState);
var _vpObserved = false;
function observeVisPicker() {
if (_vpObserved) return;
var vp = document.getElementById("visPickerBg");
if (vp) {
_vpObserved = true;
backObs.observe(vp, { attributes: true, attributeFilter: ["class"] });
syncBackGuardState();
}
}
BACK_LAYERS.forEach(function (spec) {
if (spec.id === "visPickerBg") { observeVisPicker(); return; }
var el = document.getElementById(spec.id);
if (el) backObs.observe(el, { attributes: true, attributeFilter: ["class"] });
});
if (document.body) {
new MutationObserver(observeVisPicker).observe(document.body, { childList: true });
}
if (document.querySelectorAll) {
document.querySelectorAll(".card").forEach(function (c) {
backObs.observe(c, { attributes: true, attributeFilter: ["class"] });
});
}
}
if (typeof window !== "undefined" && window.addEventListener) {
window.addEventListener("popstate", function () {
if (_ignorePopCount > 0) {
_ignorePopCount--;
if (_ignorePopCount <= 0) {
clearTimeout(_ignorePopTimer);
_guardDepth = (history.state && history.state.kecBackGuard === 1 && typeof history.state.kecBackDepth === "number") ? history.state.kecBackDepth : 0;
}
return;
}
_guardDepth = (history.state && history.state.kecBackGuard === 1 && typeof history.state.kecBackDepth === "number") ? history.state.kecBackDepth : 0;
var hadOpen = Boolean(findTopOpenLayer());
if (!hadOpen) {
_guardDepth = 0;
return;
}
_inPopHandler = true;
try {
closeTopLayerForBack();
syncModalScrollLock();
} finally {
_inPopHandler = false;
}
// popstate 내부에서는 pushState를 절대 재호출하지 않음 (Chrome/Android 개입 정책 준수)
var rem = countOpenBackLayers();
if (rem === 0 && _guardDepth > 0) {
syncBackGuardState();
}
});
}
})();
(function initUxPolishInteractions(){
if(typeof document==="undefined"||!document.addEventListener)return;
function markEscTip(){ try{ localStorage.setItem("kec_esc_tip","1"); }catch(_){} }
function isPcMouse(){ try{ if(window.matchMedia&&window.matchMedia("(hover: hover) and (pointer: fine)").matches)return true; return window.innerWidth>=880&&!(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches); }catch(_){ return false; } }
function closeCards(){
const oc=document.querySelectorAll?document.querySelectorAll(".card.open"):[];
if(!oc||!oc.length)return false;
markEscTip();
oc.forEach(c=>c.classList.remove("open"));
document.querySelectorAll(".card").forEach(c=>{const h=c.querySelector&&c.querySelector(".card-head");if(h)h.setAttribute("aria-expanded",String(c.classList.contains("open")));});
if(!document.querySelector(".card.open")){if(typeof setGuide==="function"&&typeof GUIDE_OVERVIEW!=="undefined")setGuide("guide1",GUIDE_OVERVIEW);if(typeof scrollToCollapsedTop==="function")scrollToCollapsedTop();}
return true;
}
document.addEventListener("click",function(e){
const h=e&&e.target&&e.target.closest?e.target.closest(".card-head"):null;
if(!h)return;
const c=h.closest(".card");
if(!c||!c.classList.contains("open")||!isPcMouse())return;
let seen=false;try{seen=localStorage.getItem("kec_esc_tip")==="1";}catch(_){}
if(seen)return;
markEscTip();
setTimeout(function(){if(!c.classList.contains("open")&&typeof showToast==="function")showToast("ESC 키나 빈 곳 클릭으로 바로 닫혀요");},40);
},true);
function topOverlay(){
const L=[["visPickerBg","show"],["reportPreviewBg","open"],["mobGuideSpeedPop","show"],["motorStdSheetBg","open"],["specSheetBg","open"],["reportSheetBg","open"],["glossarySheetBg","open"],["mobFloatGuide","show"],["alertDrop","open"],["mobileWhyBox","open"]];
for(let i=0;i<L.length;i++){const e=document.getElementById(L[i][0]);if(e&&e.classList&&e.classList.contains(L[i][1]))return{id:L[i][0],cls:L[i][1],el:e};}
return null;
}
document.addEventListener("keydown",function(e){
if(!e||e.key!=="Escape")return;
const t=topOverlay();
if(t){
if(t.id==="visPickerBg")return;
if(t.id==="mobFloatGuide"){if(typeof hideMobFloatGuide==="function")hideMobFloatGuide();else t.el.classList.remove("show");}
else if(t.id==="alertDrop"){const b=document.getElementById("btnCloseAlert");if(b)b.click();else t.el.classList.remove("open");}
else if(t.id==="mobileWhyBox"){if(typeof toggleWhy==="function")toggleWhy();else t.el.classList.remove("open");}
else t.el.classList.remove(t.cls);
if(typeof syncModalScrollLock==="function")syncModalScrollLock();
return;
}
if(document.activeElement&&document.activeElement.tagName==="SELECT")return;
closeCards();
},true);
const PRO=".card,.side-panel,.top-glass,.hero,.preset-bar,.action-bar,.blog-q-bar,footer,.sheet-bg,#visPickerBg,#mobFloatGuide,#mobGuideSpeedPop,#toastEl,[role='dialog'],select,option,optgroup,input,textarea,button,label,a";
let bd=null;
document.addEventListener("pointerdown",function(e){
bd=null;if(!e||e.isPrimary===false||(e.pointerType==="mouse"&&e.button!==0))return;
if(!document.querySelector||!document.querySelector(".card.open")||topOverlay())return;
if(!e.target||!e.target.closest||e.target.closest(PRO))return;
bd={x:e.clientX||0,y:e.clientY||0};
},{passive:true});
document.addEventListener("pointercancel",function(){bd=null;},{passive:true});
document.addEventListener("pointerup",function(e){
const d=bd;bd=null;if(!d||!e||e.isPrimary===false||topOverlay())return;
if(!e.target||!e.target.closest||e.target.closest(PRO))return;
if(Math.hypot((e.clientX||0)-d.x,(e.clientY||0)-d.y)<=8)closeCards();
},{passive:true});
const ALW="input,textarea,[contenteditable='true'],.rep-body,.gloss-tbl-wrap,.gloss-tbl";
function isTouchAppEnv(){
try{
  if(window.innerWidth<880)return true;
  if(window.matchMedia&&window.matchMedia("(hover: none) and (pointer: coarse)").matches)return true;
}catch(_){}
return false;
}
document.getElementById("btnBig")?.addEventListener("click",function(){if(typeof hideMobFloatGuide==="function")hideMobFloatGuide();},true);

// 서브페이지(확인·의견접수·설치안내·업데이트이력) 이동 시 히스토리 복귀 마커 기록
document.addEventListener("click",function(e){
  const a=e&&e.target&&e.target.closest?e.target.closest('a[href]'):null;
  if(!a||a.target==="_blank")return;
  const h=a.getAttribute("href")||"";
  if(/(color|report|install|changelog)\.html/.test(h)){
    try{sessionStorage.setItem("kec_from_main","1");}catch(_){}
  }
},true);

document.addEventListener("contextmenu",function(e){
if(!isTouchAppEnv())return;
const t=e&&e.target;
if(t&&t.closest&&t.closest(ALW)&&!t.closest("button,.rep-tbtn,.gloss-close"))return;
e.preventDefault();
});
// 모바일 상단 상태줄(.top-glass) position:fixed 높이 실시간 동기화
(function initTopGlassFixedSync(){
const tg=document.querySelector(".top-glass");
if(!tg)return;
if(tg.classList && tg.classList.contains("cdo-mob-hud-wrap")){
  document.documentElement.style.setProperty("--top-glass-h","0px");
  return;
}
function syncTgH(){
  const h=Math.ceil(tg.getBoundingClientRect().height||0);
  if(h>0)document.documentElement.style.setProperty("--top-glass-h",h+"px");
}
syncTgH();
window.addEventListener("resize",syncTgH,{passive:true});
if(typeof ResizeObserver!=="undefined"){
  new ResizeObserver(syncTgH).observe(tg);
}
})();
})();

// [dual_bullet_gauge_v1] 모바일·데스크톱 듀얼 게이지 인라인 확장 + 바깥 클릭 자동 접힘
(function initDualGaugeAccordions(){
function setOpen(hitId, drawerId, open){
  const h=document.getElementById(hitId);
  const d=document.getElementById(drawerId);
  if(!h||!d)return;
  d.hidden=!open;
  h.classList.toggle("is-open",open);
  h.setAttribute("aria-expanded",String(Boolean(open)));
}
function isOpen(drawerId){
  const d=document.getElementById(drawerId);
  return Boolean(d&&!d.hidden);
}
const mh=document.getElementById("mobGaugeHit");
const dh=document.getElementById("deskGaugeHit");
const md=document.getElementById("mobGaugeDrawer");
const dd=document.getElementById("deskGaugeDrawer");
if(mh){
  mh.addEventListener("click",function(e){
    e.stopPropagation();
    const next=!isOpen("mobGaugeDrawer");
    if(next){
      if(typeof alertCollapsed!=="undefined"&&!alertCollapsed){ alertCollapsed=true; if(typeof renderTopAlerts==="function")renderTopAlerts(); }
      if(typeof whyOpen!=="undefined"&&whyOpen&&typeof toggleWhy==="function")toggleWhy();
    }
    setOpen("mobGaugeHit","mobGaugeDrawer",next);
  });
}
if(dh){
  dh.addEventListener("click",function(e){
    e.stopPropagation();
    setOpen("deskGaugeHit","deskGaugeDrawer",!isOpen("deskGaugeDrawer"));
  });
}
if(md){
  md.addEventListener("click",function(e){
    if(e.target&&e.target.closest&&e.target.closest("[data-dg-close]"))setOpen("mobGaugeHit","mobGaugeDrawer",false);
  });
}
if(dd){
  dd.addEventListener("click",function(e){
    if(e.target&&e.target.closest&&e.target.closest("[data-dg-close]"))setOpen("deskGaugeHit","deskGaugeDrawer",false);
  });
}
const ss=document.getElementById("sideStatus");
if(ss){
  ss.addEventListener("click",function(){
    const sa=document.getElementById("sideAlerts");
    if(sa&&sa.children&&sa.children.length>0){
      sa.scrollIntoView({behavior:"smooth",block:"nearest"});
    }else{
      setOpen("deskGaugeHit","deskGaugeDrawer",!isOpen("deskGaugeDrawer"));
    }
  });
}
document.addEventListener("click",function(e){
  const t=e&&e.target;
  if(isOpen("mobGaugeDrawer")){
    const lb=document.getElementById("liveBar");
    if(!lb||!t||!lb.contains(t))setOpen("mobGaugeHit","mobGaugeDrawer",false);
  }
  if(isOpen("deskGaugeDrawer")){
    const sh=document.getElementById("sideHead");
    if(!sh||!t||!sh.contains(t))setOpen("deskGaugeHit","deskGaugeDrawer",false);
  }
},true);
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"){
    if(isOpen("mobGaugeDrawer"))setOpen("mobGaugeHit","mobGaugeDrawer",false);
    if(isOpen("deskGaugeDrawer"))setOpen("deskGaugeHit","deskGaugeDrawer",false);
  }
});
})();

/* === [ticket_unified_3col_hud_v1] Direct HUD Input/Dropdown + Desktop [≡] Toggle === */
(function initUnifiedHudControls() {
  if (typeof document === "undefined") return;
  let openMenuKey = "";

  function closeHudMenus() {
    openMenuKey = "";
    document.querySelectorAll(".hud-glass-menu.is-open").forEach(m => m.classList.remove("is-open"));
    document.querySelectorAll("[data-menu-host].is-menu-open").forEach(h => h.classList.remove("is-menu-open"));
    document.querySelectorAll("[data-toggle-menu]").forEach(t => t.setAttribute("aria-expanded", "false"));
  }

  function toggleHudMenu(key) {
    const wasOpen = openMenuKey === key;
    closeHudMenus();
    if (!wasOpen) {
      openMenuKey = key;
      const m = document.querySelector(`.hud-glass-menu[data-menu="${key}"]`);
      const h = document.querySelector(`[data-menu-host="${key}"]`);
      const t = document.querySelector(`[data-toggle-menu="${key}"]`);
      if (m) m.classList.add("is-open");
      if (h) h.classList.add("is-menu-open");
      if (t) t.setAttribute("aria-expanded", "true");
    }
  }

  function wireAutoSelectInput(el) {
    if (!el) return;
    el.addEventListener("focus", () => { closeHudMenus(); try { el.select(); } catch (_) {} });
    el.addEventListener("mouseup", e => { e.preventDefault(); });
    el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); el.blur(); } });
  }

  // 1. Direct Capacity Input (mobHudCap & deskHudCap)
  ["mobHudCap", "deskHudCap"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    wireAutoSelectInput(el);
    el.addEventListener("input", () => {
      if (typeof BLUR_CLAMP_NOTES !== "undefined") BLUR_CLAMP_NOTES = [];
      const raw = el.value.trim();
      if (raw === "") return; // preserve previous valid value during transient clear
      const v = Number(raw);
      if (!Number.isFinite(v) || v <= 0) return;
      const clamped = Math.min(10000, Math.max(0.1, v));
      el.dataset.pendingRaw = (v < 0.1 || v > 10000) ? raw : "";
      st.cap = String(clamped);
      const inpCap = document.getElementById("inpCap");
      if (inpCap) inpCap.value = String(clamped);
      const other = document.getElementById(id === "mobHudCap" ? "deskHudCap" : "mobHudCap");
      if (other && document.activeElement !== other) other.value = String(clamped);
      if (typeof autoSyncMotorMode === "function") autoSyncMotorMode(true);
      if (typeof syncUI === "function") syncUI();
    });
    el.addEventListener("blur", () => {
      const raw = (el.dataset.pendingRaw || el.value || "").trim();
      el.dataset.pendingRaw = "";
      if (raw === "") {
        el.value = String(st.cap || 0.1);
        return;
      }
      el.value = raw;
      const unitLbl = st.capMode === "amp" ? "A" : (st.capMode === "hp" ? "HP" : (st.capMode === "kva" ? "kVA" : "kW"));
      const fallbackCap = Math.min(10000, Math.max(0.1, Number(st.cap) || 0.1));
      if (typeof applyBlurClamp === "function") {
        applyBlurClamp(el, 0.1, 10000, fallbackCap, "부하 용량", unitLbl, v => { st.cap = String(v); });
      } else {
        const v = Number(raw);
        const safe = (Number.isFinite(v) && v >= 0.1) ? Math.min(10000, v) : fallbackCap;
        st.cap = String(safe);
        el.value = String(safe);
      }
      const inpCap = document.getElementById("inpCap");
      if (inpCap) inpCap.value = String(st.cap);
      const other = document.getElementById(id === "mobHudCap" ? "deskHudCap" : "mobHudCap");
      if (other && document.activeElement !== other) other.value = String(st.cap);
      if (typeof autoSyncMotorMode === "function") autoSyncMotorMode(true);
      if (typeof syncUI === "function") syncUI();
    });
  });

  // 2. Direct Length Input (mobHudLen & deskHudLen)
  ["mobHudLen", "deskHudLen"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    wireAutoSelectInput(el);
    el.addEventListener("input", () => {
      if (typeof BLUR_CLAMP_NOTES !== "undefined") BLUR_CLAMP_NOTES = [];
      const raw = el.value.trim();
      if (raw === "") return;
      const v = Number(raw);
      if (!Number.isFinite(v) || v <= 0) return;
      const clamped = Math.min(1000, Math.max(1, v));
      el.dataset.pendingRaw = (v < 1 || v > 1000) ? raw : "";
      st.len = String(clamped);
      const inpLen = document.getElementById("inpLen");
      if (inpLen) inpLen.value = String(clamped);
      const other = document.getElementById(id === "mobHudLen" ? "deskHudLen" : "mobHudLen");
      if (other && document.activeElement !== other) other.value = String(clamped);
      if (typeof syncUI === "function") syncUI();
    });
    el.addEventListener("blur", () => {
      const raw = (el.dataset.pendingRaw || el.value || "").trim();
      el.dataset.pendingRaw = "";
      if (raw === "") {
        el.value = String(st.len || 1);
        return;
      }
      el.value = raw;
      const fallbackLen = Math.min(1000, Math.max(1, Number(st.len) || 30));
      if (typeof applyBlurClamp === "function") {
        applyBlurClamp(el, 1, 1000, fallbackLen, "전선 길이", "m", v => { st.len = String(v); });
      } else {
        const v = Number(raw);
        const safe = (Number.isFinite(v) && v >= 1) ? Math.min(1000, v) : fallbackLen;
        st.len = String(safe);
        el.value = String(safe);
      }
      const inpLen = document.getElementById("inpLen");
      if (inpLen) inpLen.value = String(st.len);
      const other = document.getElementById(id === "mobHudLen" ? "deskHudLen" : "mobHudLen");
      if (other && document.activeElement !== other) other.value = String(st.len);
      if (typeof syncUI === "function") syncUI();
    });
  });

  // 3. Custom Rounded Glass Dropdowns (Unit & Phase)
  document.querySelectorAll("[data-toggle-menu]").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      toggleHudMenu(btn.dataset.toggleMenu);
    });
  });

  document.querySelectorAll("[data-pick-unit]").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const u = btn.dataset.pickUnit;
      if (!u) return;
      const sel = document.getElementById("selCapMode");
      if (sel) {
        sel.value = u;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      } else {
        st.capMode = u;
        if (typeof syncUI === "function") syncUI();
      }
      closeHudMenus();
    });
  });

  document.querySelectorAll("[data-pick-phase]").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const ph = btn.dataset.pickPhase;
      if (!ph) return;
      const segBtn = document.querySelector(`#grpPhase button[data-val="${ph}"]`);
      if (segBtn) {
        segBtn.click();
      } else {
        st.phase = ph;
        if (typeof autoSyncMotorMode === "function") autoSyncMotorMode(true);
        if (typeof syncUI === "function") syncUI();
      }
      closeHudMenus();
    });
  });

  document.addEventListener("click", e => {
    if (openMenuKey && (!e.target || !e.target.closest || !e.target.closest("[data-menu-host]"))) {
      closeHudMenus();
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && openMenuKey) closeHudMenus();
  });

  // 4. Desktop [≡] Button Toggle (Default ON = Spec Table, OFF = Causal Story)
  const btnDeskWhy = document.getElementById("btnDeskWhy");
  const sideWhy = document.getElementById("sideWhyDrop");
  const sideStory = document.getElementById("sideStoryDrop");
  if (btnDeskWhy && sideWhy && sideStory) {
    let deskSpecOn = true;
    sideWhy.setAttribute("aria-hidden", "false");
    sideStory.setAttribute("aria-hidden", "true");
    btnDeskWhy.addEventListener("click", () => {
      deskSpecOn = !deskSpecOn;
      btnDeskWhy.classList.toggle("on", deskSpecOn);
      btnDeskWhy.setAttribute("aria-expanded", String(deskSpecOn));
      sideWhy.hidden = !deskSpecOn;
      sideWhy.setAttribute("aria-hidden", String(!deskSpecOn));
      sideStory.hidden = deskSpecOn;
      sideStory.setAttribute("aria-hidden", String(deskSpecOn));
    });
  }

  // 5. Clicking breaker well or wire chip in either HUD opens existing manual picker
  ["mobHudRow1", "deskHudRow1"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", e => {
      if (e.target && e.target.closest && e.target.closest(".m-brk-chip")) {
        const brkRow = document.querySelector('#sideWhyDrop .obs-tr[data-ok="brk"]');
        if (brkRow) brkRow.click();
      }
    });
  });
  ["mobHudWireVp", "deskHudWireVp"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", () => {
      const wireRow = document.querySelector('#sideWhyDrop .obs-tr[data-ok="wire"]');
      if (wireRow) wireRow.click();
    });
  });
})();

/* === [ticket_hud_cdo_final_v2] 2-Segment Detail Tabs (Table|Story) + Mobile Chevron Sync + Smart Mobile Card Scroll === */
(function initCdoFinalInteractions() {
  if (typeof document === "undefined") return;

  // 1. Unified 2-Segment Detail Tab (상세 표 | 쉬운 해설) synced across desktop & mobile + localStorage
  const DETAIL_TAB_KEY = "kec_detail_tab";
  let activeTab = (typeof safeStorageGet === "function" && safeStorageGet(DETAIL_TAB_KEY, "table") === "story") ? "story" : "table";
  function applyDetailTab(tab, persist) {
    activeTab = tab === "story" ? "story" : "table";
    if (persist && typeof safeStorageSet === "function") {
      safeStorageSet(DETAIL_TAB_KEY, activeTab);
    }
    const showTable = activeTab === "table";
    document.querySelectorAll(".cdo-seg-btn").forEach(btn => {
      const on = btn.dataset.cdoTab === activeTab;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });
    ["sideWhyDrop", "mobileWhyDrop"].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.hidden = !showTable; el.setAttribute("aria-hidden", String(!showTable)); }
    });
    ["sideStoryDrop", "mobileStoryDrop"].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.hidden = showTable; el.setAttribute("aria-hidden", String(showTable)); }
    });
  }
  document.querySelectorAll(".cdo-seg-btn").forEach(btn => {
    btn.addEventListener("click", () => applyDetailTab(btn.dataset.cdoTab, true));
  });
  applyDetailTab(activeTab, false);

  // 2. Sync mobile chevron button visual open state with mobileWhyBox
  const mobWhyBox = document.getElementById("mobileWhyBox");
  const mobChevBtn = document.getElementById("btnMobileWhy");
  function syncMobChev() {
    if (!mobWhyBox || !mobChevBtn) return;
    const isOpen = mobWhyBox.classList.contains("open");
    mobChevBtn.classList.toggle("is-open", isOpen);
    mobChevBtn.setAttribute("aria-expanded", String(isOpen));
    mobChevBtn.setAttribute("aria-label", isOpen ? "상세 표 · 쉬운 해설 접기" : "상세 표 · 쉬운 해설 열기");
    mobChevBtn.title = isOpen ? "상세 표 · 쉬운 해설 접기" : "상세 표 · 쉬운 해설 열기";
  }
  if (mobWhyBox && typeof MutationObserver !== "undefined") {
    new MutationObserver(syncMobChev).observe(mobWhyBox, { attributes: true, attributeFilter: ["class"] });
  }
  syncMobChev();

  // 3. Mobile Smart Scroll Alignment (Mobile ONLY):
  //    - Card 1 (전원) opened -> align card BOTTOM to viewport bottom
  //    - Card 2 (경로) opened -> align card TOP to viewport top
  //    - Card 3 (부하) opened -> align card BOTTOM to viewport bottom
  //    - All cards closed -> smoothly return to 2nd-header (중간 헤더) top (even when all 3 toggles are collapsed)
  let _scrollTimer = null;
  function handleMobileCardScroll() {
    if ((window.innerWidth || 999) >= 880) return;
    clearTimeout(_scrollTimer);
    _scrollTimer = setTimeout(() => {
      const anyOpen = document.querySelector(".card.open");
      if (!anyOpen) {
        const calcHudTop = () => {
          if (typeof getMobileHudTopY === "function") return getMobileHudTopY();
          const hud = document.querySelector(".top-glass.cdo-mob-hud-wrap") || document.getElementById("liveBar");
          if (!hud || !hud.getBoundingClientRect) return 0;
          const sy = window.scrollY || window.pageYOffset || 0;
          return Math.max(0, Math.round(hud.getBoundingClientRect().top + sy - 6));
        };
        if (typeof smoothScrollFollow === "function") {
          smoothScrollFollow(calcHudTop, 420, 0);
        } else {
          const y = calcHudTop();
          if (typeof y === "number") { try { window.scrollTo({ top: y, behavior: "smooth" }); } catch (_) { window.scrollTo(0, y); } }
        }
        return;
      }
      const step = String(anyOpen.dataset.step || "");
      const calcTarget = () => {
        if (!anyOpen.classList.contains("open") || !anyOpen.getBoundingClientRect) return null;
        const rect = anyOpen.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight || 740;
        const sy = window.scrollY || window.pageYOffset || 0;
        if (step === "1" || step === "3") return (rect.height + 22 > vh) ? Math.max(0, Math.round(sy + rect.top - 10)) : Math.max(0, Math.round(sy + rect.bottom - vh + 12));
        if (step === "2") return Math.max(0, Math.round(sy + rect.top - 10));
        return null;
      };
      if (typeof smoothScrollFollow === "function") {
        smoothScrollFollow(calcTarget, 480, 0);
      } else {
        const y = calcTarget();
        if (typeof y === "number") { try { window.scrollTo({ top: y, behavior: "smooth" }); } catch (_) { window.scrollTo(0, y); } }
      }
    }, 30);
  }
  document.addEventListener("click", e => {
    const head = e && e.target && e.target.closest ? e.target.closest(".card-head, [data-close-card]") : null;
    if (!head) return;
    const card = head.closest(".card");
    handleMobileCardScroll(card);
  }, false);
})();

/* === v58: 3-Split Ultra-Slim HUD Toggle Bar (입력 / 게이지 / 상세) + localStorage === */
(function initHudTriToggles() {
  function applyMob() {
    const lb = document.getElementById("liveBar");
    if (!lb) return;
    const showIn = safeStorageGet("kec_hud_in", "0") === "1";
    const showG  = safeStorageGet("kec_hud_gauge", "0") === "1";
    lb.setAttribute("data-hide-in", showIn ? "0" : "1");
    lb.setAttribute("data-hide-gauge", showG ? "0" : "1");
    const bIn = document.getElementById("btnMobTogIn");
    const bG  = document.getElementById("btnMobTogGauge");
    if (bIn) { bIn.classList.toggle("is-on", showIn); bIn.setAttribute("aria-pressed", showIn ? "true" : "false"); }
    if (bG)  { bG.classList.toggle("is-on", showG);   bG.setAttribute("aria-pressed", showG ? "true" : "false"); }
  }
  function applyDesk() {
    const sp = document.getElementById("sidePanel");
    if (!sp) return;
    const showIn = safeStorageGet("kec_desk_hud_in", "1") !== "0";
    const showG  = safeStorageGet("kec_desk_hud_gauge", "1") !== "0";
    const showD  = safeStorageGet("kec_desk_hud_detail", "1") !== "0";
    sp.setAttribute("data-hide-in", showIn ? "0" : "1");
    sp.setAttribute("data-hide-gauge", showG ? "0" : "1");
    sp.setAttribute("data-hide-detail", showD ? "0" : "1");
    const bIn = document.getElementById("btnDeskTogIn");
    const bG  = document.getElementById("btnDeskTogGauge");
    const bD  = document.getElementById("btnDeskTogDetail");
    if (bIn) { bIn.classList.toggle("is-on", showIn); bIn.setAttribute("aria-pressed", showIn ? "true" : "false"); }
    if (bG)  { bG.classList.toggle("is-on", showG);   bG.setAttribute("aria-pressed", showG ? "true" : "false"); }
    if (bD)  { bD.classList.toggle("is-on", showD);   bD.setAttribute("aria-pressed", showD ? "true" : "false"); }
  }
  function syncMobDetailBtn() {
    const bD = document.getElementById("btnMobileWhy");
    const box = document.getElementById("mobileWhyBox");
    if (!bD || !box) return;
    const on = box.classList.contains("open");
    bD.classList.toggle("is-on", on);
    try { safeStorageSet("kec_hud_detail", on ? "1" : "0"); } catch (_) {}
  }
  function bind() {
    const bMobIn = document.getElementById("btnMobTogIn");
    const bMobG  = document.getElementById("btnMobTogGauge");
    const bMobD  = document.getElementById("btnMobileWhy");
    if (bMobIn) bMobIn.addEventListener("click", () => {
      safeStorageSet("kec_hud_in", safeStorageGet("kec_hud_in", "0") === "1" ? "0" : "1");
      applyMob();
    });
    if (bMobG) bMobG.addEventListener("click", () => {
      safeStorageSet("kec_hud_gauge", safeStorageGet("kec_hud_gauge", "0") === "1" ? "0" : "1");
      applyMob();
    });
    if (bMobD) {
      bMobD.addEventListener("click", () => setTimeout(syncMobDetailBtn, 0));
      const closeBtn = document.getElementById("btnCloseMobWhy");
      if (closeBtn) closeBtn.addEventListener("click", () => setTimeout(syncMobDetailBtn, 0));
      const box = document.getElementById("mobileWhyBox");
      if (box && typeof MutationObserver !== "undefined") {
        new MutationObserver(syncMobDetailBtn).observe(box, { attributes: true, attributeFilter: ["class"] });
      }
    }
    const bDIn = document.getElementById("btnDeskTogIn");
    const bDG  = document.getElementById("btnDeskTogGauge");
    const bDD  = document.getElementById("btnDeskTogDetail");
    if (bDIn) bDIn.addEventListener("click", () => {
      safeStorageSet("kec_desk_hud_in", safeStorageGet("kec_desk_hud_in", "1") === "0" ? "1" : "0");
      applyDesk();
    });
    if (bDG) bDG.addEventListener("click", () => {
      safeStorageSet("kec_desk_hud_gauge", safeStorageGet("kec_desk_hud_gauge", "1") === "0" ? "1" : "0");
      applyDesk();
    });
    if (bDD) bDD.addEventListener("click", () => {
      safeStorageSet("kec_desk_hud_detail", safeStorageGet("kec_desk_hud_detail", "1") === "0" ? "1" : "0");
      applyDesk();
    });
    applyMob();
    applyDesk();
    if (safeStorageGet("kec_hud_detail", "0") === "1" && (window.innerWidth || 999) < 880) {
      const box = document.getElementById("mobileWhyBox");
      if (bMobD && box && !box.classList.contains("open")) {
        try { bMobD.click(); } catch (_) {}
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
