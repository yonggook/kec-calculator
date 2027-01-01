// ===== [03] CONFIG: ROUTES · ALL_CABLES · LAYOUT_OPTS · DEFAULT_ST · safeStorage · Drop =====
const ROUTES = {
  air: [
    { val: "insulated_wall", label: "단열재 속", conduit: true, ceil: true, desc: "단열재에 선이 직접 파묻힐 때 고르세요. 열이 안 빠져 선이 가장 굵어집니다. (콘크리트 매입은 일반 배관)" },
    { val: "wall_conduit", label: "일반 배관", conduit: true, ceil: true, desc: "콘크리트 매입이나 노출 파이프(전선관) 공사일 때 고르세요. 가장 흔한 기본 시공이며 단심·케이블 모두 씁니다." },
    { val: "surface_clip", label: "직접고정", conduit: false, ceil: false, desc: "배관 없이 케이블을 벽·천장에 새들로 바로 고정할 때 고르세요. 방열은 좋지만 단심 전선(HFIX)은 못 씁니다." },
    { val: "metal_duct", label: "금속덕트", conduit: false, ceil: false, desc: "사각 금속덕트·레이스웨이 안에 선을 모아 깔 때 고르세요. (덕트 내부 20%, 제어 전용은 50% 이하)" },
    { val: "ladder_tray", label: "트레이", conduit: false, ceil: false, desc: "천장 케이블 트레이 공사일 때 고르세요. 방열이 가장 좋으며 난연 케이블(단심은 25㎟ 이상)만 쓸 수 있습니다." },
  ],
  ug: [
    { val: "ground_duct", label: "지중 관로 (ELP관)", conduit: true, ceil: false, desc: "땅속에 ELP관을 묻고 케이블을 넣을 때 고르세요. (매설 깊이: 차량 구역 1.0m, 일반 0.6m 이상)" },
    { val: "ground_direct", label: "지중 직접 매설", conduit: false, ceil: false, desc: "관 없이 케이블을 땅속에 바로 묻고 덮개를 씌울 때 고르세요. (차량 구역 1.0m, 일반 0.6m 이상)" },
  ]
};

const ALL_CONDUITS = [
  ["G", "후강 전선관 (G)", "G관", false],
  ["C", "박강 전선관 (C)", "C관", false],
  ["E", "나사없는 전선관 (E)", "E관", false],
  ["HI_VE", "HI관 · PVC관 (HI-VE)", "HI-VE", true],
  ["CD", "CD관 (CD)", "CD관", true],
  ["PF", "난연 CD관 (PF)", "PF관", true],
  ["FLEX1", "후렉시블 (1종)", "1종가요", false],
  ["FLEX2", "방수 후렉시블 (2종)", "2종가요", false],
  ["ELP", "ELP관 (FEP · 지중)", "ELP관", true]
];

const ALL_CABLES = [
  ["FCV_MULTI", "F-CV / TFR-CV (다심)", "F-CV", "multi", true, true],
  ["FCV_SINGLE", "F-CV 단심", "F-CV단심", "cable", true, true],
  ["HFIX", "HFIX (단심)", "HFIX", "single", true, false],
  ["CV_MULTI", "CV 다심", "CV", "multi", false, true],
  ["CV_SINGLE", "CV 단심", "CV단심", "cable", false, true],
  ["PVC_WIRE", "비닐절연전선 (IV)", "IV", "single", false, false],
  ["KIV", "KIV (기기 배선)", "KIV", "single", false, false],
  ["FVV_MULTI", "F-VV", "F-VV", "multi", true, true],
  ["VV_MULTI", "VV 다심", "VV", "multi", false, true],
  ["VVF_MULTI", "VVF (로맥스)", "VVF", "multi", false, false],
  ["TFR8_MULTI", "TFR-8 내화", "TFR-8", "multi", true, true],
  ["NFR8_MULTI", "NFR-8 내화", "NFR-8", "multi", true, true],
  ["TFR3_MULTI", "TFR-3 내열", "TFR-3", "multi", true, true],
  ["NFR3_MULTI", "NFR-3 내열", "NFR-3", "multi", true, true],
  ["HFCO_MULTI", "HFCO 다심", "HFCO", "multi", true, true],
  ["HFCO_SINGLE", "HFCO 단심", "HFCO단심", "cable", true, true],
  ["HFCCO_MULTI", "HFCCO 제어", "HFCCO", "multi", true, true],
  ["FCVV_MULTI", "F-CVV 제어", "F-CVV", "multi", true, true],
  ["CVV_MULTI", "CVV 제어", "CVV", "multi", false, true],
  ["VCT_MULTI", "VCT / VCTF", "VCT", "multi", false, false],
  ["PNCT_MULTI", "2PNCT / 3PNCT", "PNCT", "multi", false, false]
];

const LAYOUT_OPTS = {
  ladder_tray: [["ladder", "사다리형 단일층"], ["ventTray", "환기형 단일층"], ["solidTray", "막힘형 단일층"], ["bundled", "묶음"]],
  surface_clip: [["bundled", "한 다발 묶음"], ["solidTray", "벽·바닥 나란히"], ["woodCeiling", "천장 밑면 (목재)"]],
  ground_duct: [["d1_touch", "관로 붙임(0m)"], ["d1_250", "25cm 띄움"], ["d1_500", "50cm 띄움"], ["d1_1000", "1m 띄움"]],
  ground_direct: [["d2_touch", "붙여 매설(0m)"], ["d2_1d", "외경 1배 띄움(1D)"], ["d2_125", "12.5cm 띄움"], ["d2_250", "25cm 띄움"], ["d2_500", "50cm 띄움"]]
};

const DEFAULT_ST = {
  bldg: "biz", supply: "HV", phase: "three4w", sys: "TN", rcd: "0",
  breaker: "mccb_ks", curve: "C", scMode: "tr", scUpOpen: false, scUpFeeders: [{ phase: "3p", sq: 50, runs: 1, len: 30 }], motorMode: "dol", dolDuty: "normal", ydSec: "main",
  zone: "air", route: "ladder_tray", conduit: "HI_VE", cable: "FCV_MULTI",
  bundle: "single", circuits: "1", parallel: "2", cg: "shared", layout: "ladder", tiers: "1",
  temp: "40", soil: "normal", len: "30", vdMode: "simple",
  load: "power", capMode: "kw", cap: "22",
  manualIn: "", manualSize: ""
};
// [유지보수 공통 유틸] iframe 환경 감지 및 안전한 localStorage 래퍼 (Safari 프라이빗·서드파티 iframe 방어)
try { if (typeof window !== "undefined" && window.self !== window.top && document && document.documentElement) document.documentElement.classList.add("in-iframe"); } catch (_) { try { document.documentElement.classList.add("in-iframe"); } catch (__) {} }
function safeStorageGet(key, fallback = null) {
  try { const v = localStorage.getItem(key); return v !== null ? v : fallback; } catch (_) { return fallback; }
}
function safeStorageSet(key, val) {
  try { localStorage.setItem(key, String(val)); return true; } catch (_) { return false; }
}
/* === v2.75 UI_SOUND (자연스러운 물방울 효과음 · Web Audio API · 상시 켜짐) === */
var Drop = (function () {
  var ctx = null;
  var noiseBuf = null;
  var on = true;
  try { if (typeof localStorage !== "undefined" && localStorage.getItem("kec_sound") === "0") on = false; } catch (_) {}
  var lastAt = 0;
  var COOLDOWN_MS = 80;

  function ensure() {
    try {
      if (!ctx && typeof window !== "undefined") {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") ctx.resume();
      if (ctx && !noiseBuf) {
        var len = Math.max(1, Math.floor(ctx.sampleRate * 0.018));
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        var ch = noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) {
          ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
        }
      }
      return ctx;
    } catch (_) { return null; }
  }

  function play(scale) {
    if (!on) return;
    var now = Date.now();
    if (now - lastAt < COOLDOWN_MS) return;
    lastAt = now;
    var c = ensure(); if (!c) return;
    try {
      var t = c.currentTime;
      var vol = (typeof scale === "number" && scale > 0) ? scale : 1;
      var jit = 1 + (Math.random() * 0.07 - 0.035); // ±3.5% 자연스러운 피치 변주

      // 1) 부드러운 물방울 공명 본체 (피치 상승 곡선 + 따뜻한 로우패스)
      var osc = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440 * jit, t);
      osc.frequency.exponentialRampToValueAtTime(740 * jit, t + 0.055);
      lp.type = "lowpass"; lp.frequency.value = 1850; lp.Q.value = 0.7;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.143 * vol, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      osc.connect(lp); lp.connect(g); g.connect(c.destination);
      osc.start(t); osc.stop(t + 0.125);

      // 2) 아주 미세한 필터 노이즈 어택 ('톡' 질감 보강)
      if (noiseBuf) {
        var ns = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
        ns.buffer = noiseBuf;
        bp.type = "bandpass"; bp.frequency.value = 1600 * jit; bp.Q.value = 1.4;
        ng.gain.setValueAtTime(0.033 * vol, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);
        ns.connect(bp); bp.connect(ng); ng.connect(c.destination);
        ns.start(t); ns.stop(t + 0.018);
      }
    } catch (_) {}
  }

  function playErr() {
    if (!on) return;
    lastAt = Date.now();
    var c = ensure(); if (!c) return;
    try {
      var t0 = c.currentTime;
      [0, 0.135].forEach(function (off, idx) {
        var t = t0 + off;
        var fStart = idx === 0 ? 260 : 220;
        var fEnd = idx === 0 ? 195 : 165;
        var osc = c.createOscillator(), osc2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain(), lp = c.createBiquadFilter();
        osc.type = "sine";
        osc.frequency.setValueAtTime(fStart, t);
        osc.frequency.exponentialRampToValueAtTime(fEnd, t + 0.085);
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(fStart * 2, t);
        osc2.frequency.exponentialRampToValueAtTime(fEnd * 2, t + 0.085);
        lp.type = "lowpass"; lp.frequency.value = 1200; lp.Q.value = 0.7;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.21, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        g2.gain.setValueAtTime(0.0001, t);
        g2.gain.exponentialRampToValueAtTime(0.055, t + 0.008);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
        osc.connect(lp); lp.connect(g); g.connect(c.destination);
        osc2.connect(lp); lp.connect(g2); g2.connect(c.destination);
        osc.start(t); osc.stop(t + 0.12);
        osc2.start(t); osc2.stop(t + 0.105);
      });
    } catch (_) {}
  }

  function playDone() {
    if (!on) return;
    lastAt = Date.now();
    var c = ensure(); if (!c) return;
    try {
      var t = c.currentTime;
      var o1 = c.createOscillator(), o2 = c.createOscillator(), g1 = c.createGain(), g2 = c.createGain();
      o1.type = "sine"; o1.frequency.setValueAtTime(880, t);
      o2.type = "sine"; o2.frequency.setValueAtTime(1320, t);
      g1.gain.setValueAtTime(0.0001, t);
      g1.gain.exponentialRampToValueAtTime(0.13, t + 0.007);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(0.035, t + 0.007);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o1.connect(g1); g1.connect(c.destination);
      o2.connect(g2); g2.connect(c.destination);
      o1.start(t); o1.stop(t + 0.24);
      o2.start(t); o2.stop(t + 0.18);
    } catch (_) {}
  }

  return { play: play, playErr: playErr, playDone: playDone, isOn: function () { return on; }, setOn: function (v) { on = Boolean(v); } };
})();
if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("click", function (e) {
    var t = e && e.target;
    if (!t || !t.closest) return;
    var actDone = t.closest("#btnSideCopy, #btnSideSimpleReport, #btnSideReport");
    if (actDone && !actDone.classList.contains("is-blocked")) return;
    if (t.closest('.mgs-btn[data-snd="0"]')) return;
    var hit = t.closest(".opt, .reset-btn, .gbtn, .card-head, .next-btn, .alert-pill, .mob-sq-btn, .act-btn, .rep-tbtn, .rep-toc-item, .rep-back-toc, .mgs-btn, [data-close-card]");
    if (!hit) return;
    var link = t.closest("a[href]");
    if (link && !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && link.target !== "_blank" && Drop.isOn()) {
      var href = link.getAttribute("href") || "";
      if (href && href.charAt(0) !== "#" && !/^javascript:/i.test(href)) {
        e.preventDefault();
        try { sessionStorage.setItem("kec_nav_from_calc", "1"); } catch (_) {}
        Drop.play(1);
        var dest = link.href;
        setTimeout(function () { window.location.href = dest; }, 95);
        return;
      }
    }
    Drop.play(1);
  }, true);
  document.addEventListener("change", function (e) {
    var t = e && e.target;
    if (!t) return;
    var tag = (t.tagName || "").toUpperCase();
    if (tag === "SELECT" || (tag === "INPUT" && (t.type === "number" || t.type === "checkbox" || t.type === "radio"))) {
      Drop.play(0.53);
    }
  }, true);
}
let st = { ...DEFAULT_ST };
let alertCollapsed = true;

