/* =============================================================================
 * kec-app.js — 화면 조립 (엔진 kec-engine.js · 데이터 kec-data.js)
 * ========================================================================== */
(function () {
  'use strict';
  var D = window.KECDATA, E = window.KECE;
  var EMBEDDED = (window.self !== window.top);
  var state = E.defaults();
  var presetName = 'factory';
  var lastRes = null;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function fmt(v, d) {
    if (v == null || !isFinite(v)) return '–';
    var n = (d == null) ? Math.round(v * 10) / 10 : Number(v.toFixed(d));
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ------------------------------------------------------------- 프리셋 */
  function applyPreset(name) {
    var p = E.PRESETS[name];
    if (!p) return;
    presetName = name;
    state = Object.assign(E.defaults(), p.input);
    syncInputs();
    render();
  }

  /* --------------------------------------------------- URL 상태 (?tab, #s) */
  function readUrl() {
    var params = new URLSearchParams(location.search);
    var tab = params.get('tab') || 'all';
    if (location.hash.indexOf('#s=') === 0) {
      try {
        var obj = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(location.hash.slice(3))))));
        state = Object.assign(state, obj);
      } catch (e) { /* 깨진 링크는 무시 */ }
    }
    return tab;
  }
  function writeHash() {
    try {
      var raw = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      history.replaceState(null, '', '#s=' + encodeURIComponent(raw));
    } catch (e) {}
  }

  var TAB_MAP = {
    all: ['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step-trace', 'blog'],
    ib: ['step1', 'blog'],
    iz: ['step2', 'step3', 'step-trace', 'blog'],
    vdrop: ['step4', 'blog']
  };

  /* ------------------------------------------------------ 동적 버튼 그룹 */
  function buildButtons() {
    var amb = $('[data-group="ambient"]');
    D.AMBIENTS.forEach(function (t) {
      var b = el('button', 'opt');
      b.dataset.val = String(t);
      b.innerHTML = t + '℃<small>' + (t <= 40 ? '보정 1.00' : '표 값 적용') + '</small>';
      amb.appendChild(b);
    });
    var cir = $('[data-group="circuits"]');
    D.CIRCUITS.forEach(function (c) {
      var b = el('button', 'opt');
      b.dataset.val = String(c);
      b.innerHTML = c + '회로<small>' + (c === 1 ? '혼자' : '묶음') + '</small>';
      cir.appendChild(b);
    });
    var links = $('#bloglinks');
    Object.keys(D.BLOG).forEach(function (n) {
      var a = el('a');
      a.href = D.BLOG[n]; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = n + '편';
      links.appendChild(a);
    });
  }

  /* ------------------------------------------------------------- 동기화 */
  function syncInputs() {
    $('#nameplate').value = (state.nameplateA == null) ? '' : state.nameplateA;
    $('#kw').value = (state.kW == null) ? '' : state.kW;
    $('#cos').value = state.cos;
    $('#eff').value = state.eff;
    $('#length').value = state.length;
    $('#startTime').value = (state.startTime == null) ? '' : state.startTime;
    $('#beta').value = (state.beta == null) ? '' : state.beta;
    $('#delta').value = (state.delta == null) ? '' : state.delta;
    $('#rcdmA').value = String(state.rcdmA);
    $('#thdi').value = state.thdi == null ? 0 : state.thdi;
    $('#inCeiling').checked = !!state.inCeiling;
    $('#highHarmonicLoad').checked = !!state.highHarmonicLoad;
    $('#control').checked = !!state.control;
    $$('#presets .preset').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.preset === presetName));
    });
    paint();
    var motor = $('#motor-box');
    if (state.loadType === 'motor') motor.removeAttribute('hidden'); else motor.setAttribute('hidden', '');
    var rcd = $('#rcd-field');
    if (state.ground === 'tt') rcd.removeAttribute('hidden'); else rcd.setAttribute('hidden', '');
    var sysQ = $('#q-system'), sysOpts = $('#opts-system');
    if (state.phase === '1') { sysQ.setAttribute('hidden', ''); sysOpts.setAttribute('hidden', ''); }
    else { sysQ.removeAttribute('hidden'); sysOpts.removeAttribute('hidden'); }
  }

  function paint() {
    $$('[data-group]').forEach(function (group) {
      var key = group.dataset.group;
      $$('.opt', group).forEach(function (b) {
        var cur = state[key];
        var on = (key === 'ambient' || key === 'circuits') ? (Number(cur) === Number(b.dataset.val)) : (String(cur) === b.dataset.val);
        b.setAttribute('aria-pressed', String(on));
      });
    });
  }

  /* -------------------------------------- 지중·트레이에서 전선 자동 전환 */
  function autoSwitchCable() {
    var cab = D.CABLES[state.cable];
    if (!cab) return null;
    var place = state.place;
    var needsCable = (place === 'ground_duct' || place === 'ground_direct');
    var needsTrayCable = (place === 'ladder_tray');
    if ((needsCable || needsTrayCable) && cab.coreType === 'single') {
      state.cable = 'fcv';
      return {
        from: cab.name,
        to: 'F-CV 3심',
        why: needsCable
          ? '지중 매설에는 절연전선이 아니라 케이블을 씁니다. F-CV 3심으로 바꿔 계산했습니다.'
          : '트레이에는 난연성 케이블(F-CV 등)을 올립니다. 관에 넣지 않은 절연전선은 쓸 수 없어 F-CV 3심으로 바꿨습니다.'
      };
    }
    return null;
  }

  /* --------------------------------------------------------------- 렌더 */
  function render() {
    var sw = autoSwitchCable();
    paint();
    var res = E.compute(state);
    res.autoSwitch = sw;
    lastRes = res;
    paintSummaries(res);
    renderResult(res);
    renderTrace(res);
    renderPlaceNote(res);
    $('#disclaimer').textContent = D.DISCLAIMER;
    writeHash();
    postHeight();
  }

  function renderPlaceNote(res) {
    var note = $('#place-note');
    if (!res || !res.table) { note.textContent = ''; return; }
    var p = D.PLACES[state.place];
    note.innerHTML = '공사방법 <b>' + res.table.code + '</b> · ' + esc(p.label) +
      ' · 표 ' + (res.table.conductors === 2 ? '230-1-2-2' : '230-1-2-4') + ' 기준값';
  }

  function paintSummaries(res) {
    var ib = (res.ib && res.ib.value) ? fmt(res.ib.value) + 'A' : '–';
    $('#sum1').textContent = ib;
    $('#head1').textContent = (res.ib && res.ib.source === 'estimate') ? '어림 ' + ib : '명판 ' + ib;
    var cab = D.CABLES[state.cable];
    var placeShort = {
      insulated_wall: '단열벽', wall_conduit: '벽배관', surface_clip: '노출',
      ladder_tray: '트레이', ground_duct: '지중관', ground_direct: '직매'
    }[state.place];
    $('#sum2').textContent = cab.label + '·' + placeShort;
    $('#head2').textContent = cab.label + ' · ' + placeShort;
    $('#sum3').textContent = state.ambient + '℃·' + state.circuits + '회로';
    $('#head3').textContent = state.ambient + '℃ · ' + state.circuits + '회로';
    $('#sum4').textContent = fmt(state.length) + 'm';
    $('#head4').textContent = fmt(state.length) + 'm · ' + (state.system === '3P4W' ? '3상 4선' : (state.phase === '1' ? '단상 2선' : '3상 3선'));
    $('#sum5').textContent = res.ok ? res.inChosen + 'A' : E.breakerShort(state.breaker);
    $('#head5').textContent = E.breakerShort(state.breaker) + (res.ok ? ' ' + res.inChosen + 'A' : '');
    $('#sum6').textContent = state.ground.toUpperCase() + (res.ok ? '·PE ' + res.pe.size : '');
    $('#head6').textContent = state.ground.toUpperCase() + (res.ok ? ' · PE ' + res.pe.size + '㎟' : '');
    $$('.step').forEach(function (s) { if (s.id) s.classList.add('done'); });
  }

  /* ------------------------------------------------------ 전선 단면 그림 */
  function cableSVG(res) {
    var cores = E.coresOf(state);
    var pe = cores[cores.length - 1];
    var phases = cores.slice(0, cores.length - 1);
    var cx = 60, cy = 60, R = 54;
    var inner = phases.length + 1;
    var coreR = phases.length >= 4 ? 13 : 17;
    var pos = [];
    if (phases.length === 4) {
      pos = [[cx - 19, cy - 19], [cx + 19, cy - 19], [cx - 19, cy + 19], [cx + 19, cy + 19]];
    } else if (phases.length === 3) {
      pos = [-90, 30, 150].map(function (a) { return [cx + 22 * Math.cos(a * Math.PI / 180), cy + 22 * Math.sin(a * Math.PI / 180)]; });
    } else if (phases.length === 2) {
      pos = [[cx - 20, cy], [cx + 20, cy]];
    } else {
      pos = [[cx, cy]];
    }
    var s = '<svg class="cablefig" width="112" height="112" viewBox="0 0 120 120" role="img" aria-label="전선 단면 구성" style="max-width:100%">';
    s += '<defs><radialGradient id="sh" cx="35%" cy="28%" r="80%">'
      + '<stop offset="0%" stop-color="#2b3f5e"/><stop offset="100%" stop-color="#101a2a"/></radialGradient></defs>';
    s += '<circle cx="60" cy="60" r="' + R + '" fill="url(#sh)" stroke="#3d587c" stroke-width="2"/>';
    if (state.cable === 'hfix' || state.cable === 'vinyl' || state.cable === 'fcv1') {
      // 단심: 도체 하나 + PE 없음(별도 포설)
      s += '<circle cx="60" cy="60" r="30" fill="' + (state.cable === 'vinyl' ? '#8a5a2b' : '#1b1b1b') + '" stroke="#7d93b3" stroke-width="2"/>';
      s += '<text x="60" y="65" text-anchor="middle" font-size="13" fill="#eaf3ff" font-weight="700">' + (state.phase === '1' ? 'L/N' : 'L1') + '</text>';
    } else {
      phases.forEach(function (c, i) {
        var col = D.COLORS[c] ? D.COLORS[c].hex : '#333';
        s += '<circle cx="' + pos[i][0].toFixed(1) + '" cy="' + pos[i][1].toFixed(1) + '" r="' + coreR + '" fill="' + col + '" stroke="#8fb0d6" stroke-width="1.5"/>';
      });
      // PE (초록/노랑)
      var peY = (phases.length === 3) ? 82 : (phases.length === 4 ? 60 : 78);
      s += '<circle cx="60" cy="' + peY + '" r="12" fill="#3fae5a" stroke="#d8f5c0" stroke-width="1.5"/>';
      s += '<path d="M54 ' + peY + 'h12" stroke="#f4d94a" stroke-width="4" stroke-linecap="round"/>';
    }
    s += '<text x="60" y="' + (state.cable === 'hfix' || state.cable === 'vinyl' || state.cable === 'fcv1' ? 100 : 116) + '" text-anchor="middle" font-size="11" fill="#9db0cb">' + (res.ok ? res.chosen.size + ' ㎟' : '') + '</text>';
    s += '</svg>';
    return s;
  }

  /* ------------------------------------------------------------- 결과 */
  function renderResult(res) {
    var box = $('#result');
    box.className = '';
    if (!res.ok) {
      box.classList.add('blocked');
      box.innerHTML =
        '<span class="kicker"><svg class="ico" aria-hidden="true"><use href="#i-alert"/></svg>계산을 멈췄습니다</span>' +
        '<p style="font-size:1.02rem;font-weight:800;margin:.6rem 0 .2rem">' + esc(res.blocked.reason) + '</p>' +
        (res.blocked.hint ? '<p class="hint">' + esc(res.blocked.hint) + '</p>' : '') +
        warnHtml(res.warnings);
      return;
    }
    var c = res.chosen, ch = res.checks;
    var converted = D.isConverted(res.table.insulation, res.table.conductors, c.size, res.table.code);
    var allPass = ch.every(function (x) { return x.pass; });
    if (!allPass) box.classList.add('bad');
    var html = '';
    html += '<span class="kicker"><svg class="ico" aria-hidden="true"><use href="#' + (allPass ? 'i-check' : 'i-alert') + '"/></svg>'
      + (allPass ? '이곳에는 이걸 쓰세요' : '조건을 다시 보세요') + '</span>';

    html += '<div class="verdict-head">';
    html += '<div class="verdict-copy"><div class="cap">추천 전선</div>'
      + '<div class="wire" id="res-wire">' + esc(E.wireName(state, c.size)) + '</div>'
      + '<div class="sub">' + esc(E.wireFullName(state, c.size)) + '</div></div>';
    html += cableSVG(res);
    html += '</div>';
    html += '<div class="meta-chips">'
      + '<span>' + esc(res.table.code) + ' · ' + esc(D.PLACES[state.place].label) + '</span>'
      + '<span>' + esc(D.CABLES[state.cable].insulation === 'PVC' ? 'PVC 70℃' : 'XLPE 90℃') + '</span>'
      + '<span>기중 40℃ 기준</span>'
      + '<span>' + (state.phase === '1' ? '단상 2선식' : (state.system === '3P4W' ? '3상 4선식' : '3상 3선식')) + '</span>'
      + '<span>' + esc(fmt(state.length)) + 'm</span>'
      + '</div>';

    html += '<div class="tiles">';
    html += '<div class="tile"><div class="k"><svg class="ico" aria-hidden="true"><use href="#i-breaker"/></svg>차단기</div>'
      + '<div class="v" id="res-breaker">' + res.inChosen + 'A ' + E.breakerShort(state.breaker) + '</div>'
      + '<div class="n">I₂ ' + res.I2 + 'A</div></div>';
    html += '<div class="tile"><div class="k"><svg class="ico" aria-hidden="true"><use href="#i-gauge"/></svg>허용전류</div>'
      + '<div class="v" id="res-iz">' + c.iz.value + 'A' + (converted ? ' *' : '') + '</div>'
      + '<div class="n">' + c.iz.base + ' × ' + c.iz.temp + ' × ' + c.iz.group + '</div></div>';
    html += '<div class="tile"><div class="k"><svg class="ico" aria-hidden="true"><use href="#i-ground"/></svg>보호도체</div>'
      + '<div class="v" id="res-pe">' + res.pe.size + '㎟</div>'
      + '<div class="n">' + (res.pe.calcMin !== res.pe.size ? '계산 ' + fmt(res.pe.calcMin) + '㎟ → 올림' : 'S ≤ 16 → S') + '</div></div>';
    html += '<div class="tile"><div class="k"><svg class="ico" aria-hidden="true"><use href="#i-cable"/></svg>전선관</div>'
      + '<div class="v" id="res-conduit">' + (res.conduit && res.conduit.mm != null ? res.conduit.mm + '㎜' : '확인') + '</div>'
      + '<div class="n">' + (res.conduit ? esc(res.conduit.short || '') : '') + '</div></div>';
    html += '</div>';

    ch.forEach(function (x) {
      html += '<div class="chk"><span class="lbl">' + esc(x.label) + '</span><span class="expr">' + esc(x.expr) + '</span>'
        + '<span class="badge ' + (x.pass ? 'ok' : 'bad') + '">' + (x.pass ? '합격' : '불합격') + '</span></div>';
    });
    html += '<div class="chk"><span class="lbl">전압강하</span><span class="expr" id="res-vdrop">' + res.vdrop.e + 'V · ' + res.vdrop.pct + '% / ' + res.vdrop.limit + '%</span>'
      + '<span class="badge ' + (res.vdrop.pass ? 'ok' : 'bad') + '">' + (res.vdrop.pass ? '합격' : '불합격') + '</span></div>';

    html += '<ol class="tl" id="res-story">' + res.story.map(function (s, i) {
      return '<li class="' + (i === res.story.length - 1 ? 'final' : '') + '">' + esc(s) + '</li>';
    }).join('') + '</ol>';

    if (converted) html += '<div class="warnbox info" id="converted-note"><b><svg class="ico" aria-hidden="true"><use href="#i-info"/></svg>* IEC 환산값</b><p>이 칸(' +
      esc(res.table.code) + ' · ' + c.size + '㎟)은 KS C IEC 60364-5-52 원표를 40℃로 환산한 값입니다. 인쇄본 KEC핸드북과 ±1A 차이가 날 수 있습니다.</p></div>';
    if (res.guidebookNote) html += '<div class="warnbox info" id="guidebook-note"><b><svg class="ico" aria-hidden="true"><use href="#i-info"/></svg>72A·73A 표기 차이</b><p>' + esc(res.guidebookNote) + '</p></div>';
    if (res.pe.note) html += '<div class="warnbox info"><b><svg class="ico" aria-hidden="true"><use href="#i-ground"/></svg>PE 발주 규격</b><p>' + esc(res.pe.note) + '</p></div>';
    html += warnHtml(res.warnings);
    if (res.tt) {
      html += '<div class="warnbox info"><b><svg class="ico" aria-hidden="true"><use href="#i-ground"/></svg>TT 계통 접지저항</b><p>R ≤ 50V ÷ ' +
        res.tt.idn + 'mA = <b>' + fmt(res.tt.raMax) + 'Ω</b> 이하 (권장 100Ω 이하)</p></div>';
    }
    if (res.autoSwitch) {
      html += '<div class="warnbox info" id="auto-switch"><b><svg class="ico" aria-hidden="true"><use href="#i-info"/></svg>전선을 바꿨습니다</b><p>' +
        esc(res.autoSwitch.why) + '</p></div>';
    }
    if (res.conduit && res.conduit.mode === 'area') {
      html += '<div class="warnbox info" id="conduit-rule"><b><svg class="ico" aria-hidden="true"><use href="#i-cable"/></svg>전선관 1/3 규칙</b><p>' +
        esc(res.conduit.rule || '') + (res.conduit.thirdArea ? ' (관내 1/3 = ' + res.conduit.thirdArea + '㎟)' : '') + '</p></div>';
    }
    if (res.conduit && res.conduit.mode === 'count') {
      html += '<div class="warnbox info" id="conduit-rule"><b><svg class="ico" aria-hidden="true"><use href="#i-cable"/></svg>전선관 가닥수</b><p>' +
        esc(res.conduit.rule || '') + (res.conduit.thirdArea ? ' · 관내 1/3 = ' + res.conduit.thirdArea + '㎟' : '') + '</p></div>';
    }

    html += '<div class="acts">'
      + '<button class="act primary" id="btn-copy"><svg class="ico" aria-hidden="true"><use href="#i-copy"/></svg>복사</button>'
      + '<button class="act print" id="btn-print"><svg class="ico" aria-hidden="true"><use href="#i-print"/></svg>계산서 A4</button>'
      + '</div>';
    html += '<details class="cites-box"><summary>근거 보기 · ' + res.citations.length + '건</summary>'
      + '<p class="cites">' + res.citations.map(esc).join(' · ') + '</p></details>';
    box.innerHTML = html;
  }

  function warnHtml(list) {
    if (!list || !list.length) return '';
    return list.map(function (w) {
      var cls = w.level === 'danger' ? 'danger' : (w.level === 'info' || w.level === 'note' ? 'info' : '');
      var icon = w.level === 'danger' ? 'i-alert' : (w.level === 'info' || w.level === 'note' ? 'i-info' : 'i-alert');
      return '<div class="warnbox ' + cls + '"><b><svg class="ico" aria-hidden="true"><use href="#' + icon + '"/></svg>' + esc(w.title) + '</b><p>' + esc(w.text) + '</p></div>';
    }).join('');
  }

  function renderTrace(res) {
    var box = $('#trace');
    if (!res.ok || !res.sizeTrace) {
      box.innerHTML = '<p class="hint">조건이 정해지면 후보 전선별 탈락 사유가 여기에 남습니다.</p>';
      return;
    }
    var html = '<p class="hint">차단기 <b>' + res.inChosen + 'A</b> · <b>' + res.table.code + '</b>(' + esc(res.table.label) + ') · ' +
      'IZ = 기준값 × 온도 ' + res.chosen.iz.temp + ' × 집합 ' + res.chosen.iz.group + '</p>';
    html += '<table class="trace"><thead><tr><th>후보</th><th>기준</th><th>IZ</th><th>판정</th><th>탈락 사유</th></tr></thead><tbody>';
    res.sizeTrace.slice(0, 10).forEach(function (t) {
      var isPick = t.pass && t.size === res.chosen.size;
      var mark = isPick ? '최종' : (t.pass ? '여유' : '탈락');
      html += '<tr class="' + (isPick ? 'hit' : '') + '">'
        + '<td>' + t.size + '㎟' + (isPick ? ' ←' : '') + '</td>'
        + '<td>' + (t.iz ? t.iz.base + 'A' : '–') + '</td>'
        + '<td>' + (t.iz ? '<b>' + t.iz.value + 'A</b>' : '–') + '</td>'
        + '<td class="' + (t.pass ? 'yes' : 'no') + '">' + mark + '</td>'
        + '<td class="rs">' + (t.reasons.length ? t.reasons.join('<br>') : '—') + '</td></tr>';
    });
    html += '</tbody></table>';
    html += '<p class="hint">곱한 계수를 모두 적었습니다: ' + res.chosen.iz.base + 'A × 온도 ' + res.chosen.iz.temp +
      ' × 집합 ' + res.chosen.iz.group + ' = ' + res.chosen.iz.value + 'A</p>';
    box.innerHTML = html;
  }

  /* ------------------------------------------------------------ 복사 */
  function reportText() {
    var res = lastRes;
    if (!res || !res.ok) return '조건을 확인해 주세요.';
    var c = res.chosen, inp = state;
    var L = [];
    L.push('[KEC 원스톱 계산기] ' + new Date().toLocaleString('ko-KR'));
    L.push('부하: ' + ({ motor: '전동기', light: '조명', general: '전열·기타' }[inp.loadType]) +
      ' · ' + (inp.phase === '1' ? '단상 220V' : '3상 380V ' + (inp.system === '3P4W' ? '4선식' : '3선식')) +
      ' · ' + (res.ib.source === 'nameplate' ? '명판 ' + res.ib.value + 'A' : 'kW 어림 ' + res.ib.value + 'A (명판 확인 필요)'));
    L.push('전선·공사방법: ' + D.CABLES[inp.cable].name + ' · ' + D.PLACES[inp.place].label + '(' + res.table.code + ')');
    L.push('조건: 주위 ' + inp.ambient + '℃(보정 ' + c.iz.temp + ') × ' + inp.circuits + '회로(집합 ' + c.iz.group + ') = ' +
      c.iz.value + 'A · 길이 ' + inp.length + 'm');
    L.push('결론: ' + E.wireName(inp, c.size) + ' + ' + res.inChosen + 'A ' + E.breakerShort(inp.breaker) +
      ' + PE ' + res.pe.size + '㎟ + ' + (res.conduit.label || '') + ' ' + (res.conduit.mm != null ? res.conduit.mm + '㎜' : '표 확인'));
    L.push('판정: ' + res.checks.map(function (x) { return x.label + ' ' + x.expr + ' ' + (x.pass ? '합격' : '불합격'); }).join(' / ') +
      ' / 전압강하 ' + res.vdrop.e + 'V ' + res.vdrop.pct + '% (허용 ' + res.vdrop.limit + '%)');
    L.push('근거: ' + res.citations.join(', '));
    if (res.guidebookNote) L.push('참고: ' + res.guidebookNote);
    L.push('면책: ' + D.DISCLAIMER);
    return L.join('\n');
  }

  function copyReport() {
    var text = reportText();
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? '복사했습니다. 카톡·문자에 붙여넣으세요.' : '복사가 막혔습니다. [전체 화면]으로 열어 다시 눌러 주세요.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('복사했습니다. 카톡·문자에 붙여넣으세요.'); }).catch(legacy);
    } else legacy();
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast') || el('div', 'toast');
    t.id = 'toast'; t.textContent = msg; document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, 2600);
  }

  /* ------------------------------------------------------- 인쇄 (A4 2쪽) */
  function printReport() {
    var res = lastRes;
    if (!res || !res.ok) { toast('계산이 되면 인쇄할 수 있습니다.'); return; }
    var c = res.chosen, inp = state;
    var now = new Date().toLocaleString('ko-KR');
    var css = ''
      + '@page{size:A4;margin:14mm 13mm}'
      + '*{box-sizing:border-box}body{font-family:"Noto Sans KR","Malgun Gothic",sans-serif;color:#111;margin:0;padding-bottom:16mm;font-size:10.5pt;line-height:1.5}'
      + 'h1{font-size:15pt;margin:0 0 2mm}h2{font-size:11.5pt;margin:4.5mm 0 2mm;border-left:5px solid #17402e;padding-left:2.5mm}'
      + '.meta{font-size:8.5pt;color:#444;border-bottom:1px solid #bbb;padding-bottom:1.5mm;margin-bottom:2.5mm}'
      + '.concl{border:2px solid #17402e;border-radius:2mm;padding:3mm;margin:2.5mm 0}'
      + '.concl .k{font-size:9pt;color:#17402e;font-weight:700}'
      + '.concl .v{font-size:18pt;font-weight:800;letter-spacing:-.4pt}'
      + 'table{width:100%;border-collapse:collapse;font-size:9pt}'
      + 'th,td{border:1px solid #999;padding:1.2mm 1.5mm;text-align:center}th{background:#eef4f0}'
      + 'table.basis th,table.basis td{padding:.9mm}'
      + 'tr.hi th{background:#d6ecdf}td.cell{background:#17402e;color:#fff;font-weight:800}th.hi{background:#17402e;color:#fff}'
      + 'ol{padding-left:5mm;margin:0}li{font-size:9pt;margin:.7mm 0}'
      + '.warn{border:1px solid #c00;background:#fff4f4;padding:2mm;margin:1.5mm 0;font-size:9pt}'
      + '.foot{position:fixed;bottom:0;left:0;right:0;font-size:7.5pt;color:#444;border-top:1px solid #999;padding-top:1.5mm;background:#fff}'
      + '.pb{page-break-before:always}.noprint{text-align:right;margin:0 0 2mm}@media print{.noprint{display:none}}';

    var html = '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>KEC 계산서 — '
      + esc(E.wireName(inp, c.size)) + ' + ' + res.inChosen + 'A</title><style>' + css + '</style></head><body>';
    html += '<div class="noprint"><button onclick="window.print()">🖨 인쇄 / PDF 저장</button></div>';
    html += '<h1>KEC 원스톱 계산서 — 전선·차단기 선정</h1>';
    html += '<div class="meta">출력 ' + esc(now) + ' · 기준: 기중 40℃ · 공사방법 ' + esc(res.table.code) + '(' + esc(res.table.label) + ') · ' +
      esc(D.CABLES[inp.cable].name) + '</div>';
    html += '<div class="concl"><div class="k">최종 결론</div><div class="v">' + esc(E.wireName(inp, c.size)) + ' + ' +
      res.inChosen + 'A ' + E.breakerShort(inp.breaker) + '</div>'
      + '<div style="font-size:9.5pt">보호도체 PE ' + res.pe.size + '㎟ · ' + esc(res.conduit.label) + ' ' +
      (res.conduit.mm != null ? res.conduit.mm + '㎜' : '표 확인') + ' · 허용전류 IZ ' + c.iz.value + 'A</div></div>';

    html += '<h2>① 현장 조건</h2><table><tbody>'
      + '<tr><th>부하</th><td>' + ({ motor: '전동기', light: '조명', general: '전열·기타' }[inp.loadType]) + '</td>'
      + '<th>전원</th><td>' + (inp.phase === '1' ? '단상 220V' : '3상 380V ' + (inp.system === '3P4W' ? '4선식' : '3선식')) + '</td></tr>'
      + '<tr><th>설계전류 I<sub>B</sub></th><td>' + res.ib.value + 'A' + (res.ib.source === 'estimate' ? ' (kW 어림)' : ' (명판)') + '</td>'
      + '<th>길이</th><td>' + inp.length + 'm</td></tr>'
      + '<tr><th>주위온도</th><td>' + inp.ambient + '℃ → ' + c.iz.temp + '</td><th>회로 수</th><td>' + inp.circuits + '회로 → ' + c.iz.group + '</td></tr>'
      + '<tr><th>허용전류 I<sub>Z</sub></th><td colspan="3">' + c.iz.base + 'A × 온도 ' + c.iz.temp + ' × 집합 ' + c.iz.group + ' = <b>' + c.iz.value + 'A</b></td></tr>'
      + '</tbody></table>';

    html += '<h2>② 계산 과정</h2><ol>' + res.story.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';

    html += '<h2>③ 보호협조 판정 (KEC 212.4)</h2><table><tbody>'
      + res.checks.map(function (x) { return '<tr><th>' + esc(x.label) + '</th><td>' + esc(x.expr) + '</td><td><b>' + (x.pass ? '합격' : '불합격') + '</b></td></tr>'; }).join('')
      + '</tbody></table>';

    html += '<h2>④ 전압강하</h2><table><tbody>'
      + '<tr><th>식</th><td colspan="3">' + esc(res.vdrop.formula) + ' — ' + esc(res.vdrop.unit) + '</td></tr>'
      + '<tr><th>계산</th><td colspan="3">' + res.vdrop.coef + ' × ' + inp.length + ' × ' + res.ib.value + ' ÷ (1000 × ' + c.size + ') = ' +
      res.vdrop.e + 'V → ' + res.vdrop.e + ' ÷ ' + res.vdrop.base + ' = <b>' + res.vdrop.pct + '%</b></td></tr>'
      + '<tr><th>허용</th><td colspan="3">' + res.vdrop.limitBase + '%' + (res.vdrop.extra > 0 ? ' + 가산 ' + res.vdrop.extra + '%' : '') + ' = ' + res.vdrop.limit + '% → ' + (res.vdrop.pass ? '통과' : '초과') + '</td></tr>'
      + '</tbody></table>';

    if (res.warnings.length) {
      html += '<h2>⑤ 현장 경고</h2>';
      res.warnings.forEach(function (w) { html += '<div class="warn"><b>' + esc(w.title) + '</b><br>' + esc(w.text) + '</div>'; });
    }

    html += '<h2>⑥ 보호도체(PE) · 전선관</h2><table><tbody>'
      + '<tr><th>PE</th><td>상도체 ' + c.size + '㎟ → 계산 ' + fmt(res.pe.calcMin) + '㎟ · 발주 표준 <b>' + res.pe.size + '㎟</b> (주 접지도체 최소 ' + res.pe.mainMin + '㎟)</td></tr>'
      + '<tr><th>전선관</th><td>' + esc(res.conduit.label) + ' · ' + esc(res.conduit.table || '') + ' → ' +
      (res.conduit.mm != null ? '<b>' + res.conduit.mm + '㎜</b>' : '표 범위 밖') + (res.conduit.rule ? ' · ' + esc(res.conduit.rule) : '') + '</td></tr>'
      + '</tbody></table>';
    html += '<div class="foot">' + esc(D.DISCLAIMER) + '</div>';

    /* 2쪽 — 근거표 */
    html += '<div class="pb"></div><h1>근거표 (재조판)</h1>'
      + '<div class="meta">이번 계산에 쓴 칸을 진하게 표시했습니다. 표 값은 원문 그대로이며 앱이 다시 조판한 것입니다.</div>';
    html += '<h2>A. 허용전류 기준표 — ' + esc(res.table.conductors === 2 ? '표 230-1-2-2 / 230-1-2-1' : '표 230-1-2-4 / 230-1-2-11') + ' · 기중 40℃</h2>';
    html += '<p style="font-size:9pt;margin:0 0 1.5mm">' + (res.table.insulation === 'XLPE' ? 'XLPE·EPR 90℃ (HFIX·F-CV)' : 'PVC 70℃ (비닐·VV)') +
      ' · ' + res.table.conductors + '개 부하 도체 · 구리</p>';
    html += basisTableHtml(res);
    html += '<p style="font-size:8.5pt;color:#444;margin:1.5mm 0 0">굵은 칸 = ' + esc(res.table.code) + ' · ' + c.size + '㎟ · 기준값 ' + c.iz.base +
      'A → 보정 후 ' + c.iz.value + 'A. 40℃ 이하 주위온도는 1.00 고정.</p>';

    html += '<h2>B. 주위온도 · 집합 감소계수</h2>'
      + '<table><thead><tr><th>절연체</th><th>≤40℃</th><th>45℃</th><th>50℃</th><th>55℃</th><th>60℃</th></tr></thead><tbody>'
      + '<tr><th>XLPE·EPR</th><td class="cell">1.00</td><td>0.95</td><td>0.90</td><td>0.83</td><td>0.78</td></tr>'
      + '<tr><th>PVC</th><td class="cell">1.00</td><td>0.90</td><td>0.81</td><td>0.70</td><td>0.57</td></tr></tbody></table>'
      + '<p style="font-size:8.5pt;color:#444;margin:1.5mm 0 0">집합 감소계수(표 230-1-3-b): 1회로 1.00 · 2회로 0.80 · 3회로 0.70 · 4회로 0.65 · 6회로 0.57 · 9회로 0.50</p>';

    html += '<h2>C. 보호도체(PE) 최소 단면적 · TT 접지</h2>'
      + '<table><thead><tr><th>상도체 S</th><th>PE</th><th>상도체 S</th><th>PE</th></tr></thead><tbody>'
      + '<tr><td>S ≤ 16</td><td>S</td><td>16 &lt; S ≤ 35</td><td>16 ㎟</td></tr>'
      + '<tr><td>S &gt; 35</td><td>S ÷ 2 (표준 규격 올림)</td><td>주 접지도체 최소</td><td>구리 6 ㎟</td></tr>'
      + '</tbody></table>'
      + '<p style="font-size:9pt;margin:2mm 0 0">이번 계산: 상도체 ' + c.size + '㎟ → 계산 최소 ' + fmt(res.pe.calcMin) + '㎟ → 발주 표준 <b>' + res.pe.size + '㎟</b></p>';
    if (res.tt) html += '<p style="font-size:9pt;margin:1.5mm 0 0">TT 계통: R<sub>a</sub> ≤ 50 V ÷ ' + res.tt.idn + ' mA = <b>' + fmt(res.tt.raMax) + ' Ω</b> 이하</p>';

    html += '<h2>D. 인용</h2><p style="font-size:9pt">' + res.citations.map(esc).join(' · ') + '</p>';
    html += '<div class="foot">' + esc(D.DISCLAIMER) + '</div>';
    html += '</body></html>';

    var w = window.open('', '_blank');
    if (!w) { toast('팝업이 막혔습니다. [전체 화면]으로 열어 다시 눌러 주세요.'); return; }
    w.document.open(); w.document.write(html); w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 320);
  }

  function basisTableHtml(res) {
    var tbl = D.AMP[res.table.conductors][res.table.insulation];
    var methods = ['A1', 'A2', 'B1', 'B2', 'C', 'D1', 'D2', 'E', 'F'];
    var html = '<table class="basis"><thead><tr><th>단면적</th>';
    methods.forEach(function (m) {
      html += '<th class="' + (m === res.table.code ? 'hi' : '') + '">' + m + '</th>';
    });
    html += '</tr></thead><tbody>';
    D.SIZES.forEach(function (s, i) {
      html += '<tr class="' + (s === res.chosen.size ? 'hi' : '') + '"><th>' + s + '</th>';
      methods.forEach(function (m) {
        var v = tbl[m] ? tbl[m][i] : null;
        var conv = D.isConverted(res.table.insulation, res.table.conductors, s, m);
        html += '<td class="' + (s === res.chosen.size && m === res.table.code ? 'cell' : '') + '">' + (v == null ? '–' : v + (conv ? ' *' : '')) + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    return html;
  }

  /* ------------------------------------------------------ 글씨 크게 */
  function applyBig(on) {
    document.documentElement.classList.toggle('big', !!on);
    $('#btn-big').setAttribute('aria-pressed', String(!!on));
    try { localStorage.setItem('kec-big', on ? '1' : '0'); } catch (e) {}
    postHeight();
  }
  function toggleBig() { applyBig(!document.documentElement.classList.contains('big')); }

  /* -------------------------------------------------- iframe 대응 */
  function openFull() {
    var w = window.open(location.href, '_blank');
    if (!w) toast('새 창이 막혔습니다. 브라우저 설정을 확인해 주세요.');
  }

  var lastPosted = -1;
  function postHeight() {
    if (!EMBEDDED) return;
    var h = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, document.documentElement.offsetHeight);
    if (Math.abs(h - lastPosted) < 2) return;
    lastPosted = h;
    try { window.parent.postMessage({ type: 'kec-resize', height: h }, '*'); } catch (e) {}
  }

  /* --------------------------------------------- 경로 바 스크롤 스파이 */
  function spyInit() {
    var ids = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6'];
    var chips = $$('#topbar .chip');
    function update() {
      var y = window.scrollY + 150, current = ids[0];
      ids.forEach(function (id) {
        var n = document.getElementById(id);
        if (n && !n.hidden && n.getBoundingClientRect().top + window.scrollY <= y) current = id;
      });
      chips.forEach(function (c) { c.setAttribute('aria-current', String(c.dataset.jump === current)); });
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* --------------------------------------------------------- 이벤트 */
  function bind() {
    document.addEventListener('click', function (ev) {
      var preset = ev.target.closest('.preset');
      if (preset) { applyPreset(preset.dataset.preset); return; }
      var opt = ev.target.closest('.opt');
      if (opt && opt.dataset.val != null) {
        var key = opt.closest('[data-group]').dataset.group;
        var raw = opt.dataset.val;
        if (key === 'ambient' || key === 'circuits') state[key] = Number(raw);
        else if (key === 'phase') {
          state.phase = raw;
          if (raw === '1') state.system = '1P2W';
          else if (state.system === '1P2W') state.system = '3P3W';
        } else state[key] = raw;
        render();
        return;
      }
      var chip = ev.target.closest('.chip');
      if (chip) {
        var card = document.getElementById(chip.dataset.jump);
        if (card) {
          card.classList.remove('collapsed');
          card.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
        return;
      }
      var head = ev.target.closest('[data-toggle]');
      if (head) { head.parentElement.classList.toggle('collapsed'); setTimeout(postHeight, 320); return; }
      if (ev.target.closest('#btn-big')) { toggleBig(); return; }
      if (ev.target.closest('#btn-full')) { openFull(); return; }
      if (ev.target.closest('#btn-copy')) { copyReport(); return; }
      if (ev.target.closest('#btn-print')) { printReport(); return; }
    });

    ['nameplate', 'kw', 'cos', 'eff', 'length', 'startTime', 'beta', 'delta', 'thdi'].forEach(function (id) {
      $('#' + id).addEventListener('input', function (e) {
        state[id] = e.target.value === '' ? null : Number(e.target.value);
        render();
      });
    });
    $('#rcdmA').addEventListener('change', function (e) { state.rcdmA = Number(e.target.value); render(); });
    ['inCeiling', 'highHarmonicLoad', 'control'].forEach(function (id) {
      $('#' + id).addEventListener('change', function (e) { state[id] = e.target.checked; render(); });
    });
  }

  /* --------------------------------------------------------- 시작 */
  function boot() {
    buildButtons();
    bind();
    var tab = readUrl();
    try { if (localStorage.getItem('kec-big') === '1') applyBig(true); } catch (e) {}
    syncInputs();
    render();
    applyTab(tab);
    spyInit();
    if (window.innerWidth < 720) {
      ['step2', 'step3', 'step4', 'step5', 'step6', 'step-trace'].forEach(function (id) {
        var n = document.getElementById(id);
        if (n && !n.hidden) n.classList.add('collapsed');
      });
    }
    if (EMBEDDED) {
      $('#btn-full').style.display = 'inline-flex';
      try { new ResizeObserver(postHeight).observe(document.body); } catch (e) {}
      try { new ResizeObserver(postHeight).observe(document.documentElement); } catch (e) {}
      try {
        new MutationObserver(postHeight).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
      } catch (e) {}
      window.addEventListener('load', postHeight);
      window.addEventListener('resize', postHeight);
      postHeight();
    }
  }

  function applyTab(tab) {
    var keep = TAB_MAP[tab] || TAB_MAP.all;
    $$('.wrap section.step').forEach(function (sec) {
      var id = sec.id;
      var isBlog = sec.querySelector('#bloglinks') != null;
      var visible = keep.some(function (k) { return k === 'blog' ? isBlog : k === id; });
      sec.hidden = !visible;
    });
    document.title = (tab === 'all' ? '' : '[' + tab + '] ') + 'KEC 원스톱 계산기 — 전선 하나 고르기';
    if (tab !== 'all') { var r = $('#result'); if (r) r.scrollIntoView({ block: 'start' }); }
    postHeight();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* 검증 스크립트용 최소 API */
  window.__kec = {
    state: function () { return JSON.parse(JSON.stringify(state)); },
    set: function (patch) { Object.assign(state, patch); syncInputs(); render(); },
    result: function () { return lastRes; },
    applyPreset: applyPreset,
    printReport: printReport,
    reportText: reportText
  };
})();
