/* =============================================================================
 * Copyright (c) 2026 Spring 블로그 (https://unicyberdog.blogspot.com/). All Rights Reserved.
 * - 허용: 개인·현장 실무자의 무료 사용, 계산서 PDF 출력 및 결과 공유, 원 블로그 링크 공유
 * - 금지: 본 HTML/CSS/JS 소스 코드의 무단 복제, 상업적 재배포, 타 블로그·웹사이트 무단 iframe 삽입
 * - 비고: 본 도구에 인용된 KEC 규정 및 표준 수치는 관련 규정 원문을 따릅니다.
 * ========================================================================== */
/* =============================================================================
 * kec-app.js — 화면 조립 (엔진 kec-engine.js · 데이터 kec-data.js)
 * -----------------------------------------------------------------------------
 * 화면 구조: 제미나이 v2.2 결(gemini-src)을 참고해 다시 짰다.
 *   1 기계/부하 → 2 전선·자리 → 3 더위·뭉침 → 4 거리 → 5 차단기 → 6 접지·배관
 *   · 상단: 얇은 헤더 + 경로 한 줄(고정)
 *   · PC: 왼쪽 단계 아코디언 + 오른쪽 결론(kec 엔진 결과) 카드 고정
 *   · 휴대폰: 단계 아래에 결론 화면. 옆 카드는 붙이지 않는다(글씨가 작아짐)
 * 계산은 전부 KECE.compute()가 한다. 이 파일은 숫자를 만들지 않는다.
 * ========================================================================== */
(function () {
  'use strict';
  var D = window.KECDATA, E = window.KECE;
  var EMBEDDED = (window.self !== window.top);
  /* 저작권 표시 — 화면 하단과 A4 계산서 꼬리말에 같은 문구를 쓴다.
     KEC 규정·표 수치는 공적 기준이므로 권리 주장 대상이 아니라는 점을 함께 적는다. */
  var COPY_LINE = '© 2026 Spring 블로그 (unicyberdog.blogspot.com). All Rights Reserved. · ' +
    '현장 무료 사용 가능 / 소스 무단 복제·타 사이트 재배포 금지 (KEC 규정 및 표 수치는 원 출처 기준)';

  /* ------------------------------------------------------------- 상태 */
  var state = E.defaults();          // 엔진 입력
  var presetName = 'factory';
  var lastRes = null;

  var U = {                          // 화면 전용 상태
    step: 1,
    useKw: false,                    // 명판 대신 kW 어림값을 IB로 쓸지
    kwOpen: false,
    manual: false,                   // 수동 차단기 지정 열림
    manualIn: null,
    tab: 'all',
    quick: 'color',                  // '' | color | fire | ins
    oldColor: 'T',
    fireType: 'power',
    insClass: 'felv',
    gloss: ''
  };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmt(v, d) {
    if (v == null || !isFinite(v)) return '–';
    var n = (d == null) ? Math.round(v * 10) / 10 : Number(v.toFixed(d));
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : null; }
  function setPath(el, html) { if (el) el.innerHTML = html; }

  /* =====================================================================
     단계 마크업 (한 번만 만든다 · 값은 syncInputs/updateStepBits가 채운다)
     ===================================================================== */
  var STEPS = [
    { n: 1, emoji: '⚡', kicker: '설계전류 IB', name: '기계가 몇 암페어 먹어?', short: '기계·부하', blog: 3, blogLabel: '3편(설계전류 IB)' },
    { n: 2, emoji: '🧵', kicker: '도체 · 공사방법', name: '선은 어디로 지나가?', short: '전선·자리', blog: 6, blogLabel: '6편(공사방법)' },
    { n: 3, emoji: '🌡️', kicker: '허용전류 IZ', name: '덥거나 묶였나?', short: '더위·뭉침', blog: 5, blogLabel: '5편(허용전류)' },
    { n: 4, emoji: '📏', kicker: '전압강하', name: '저 끝까지 몇 m?', short: '거리', blog: 5, blogLabel: '5편(전압강하)' },
    { n: 5, emoji: '🔌', kicker: '과부하 보호협조 KEC 212.4', name: '차단기 몇 A?', short: '차단기', blog: 3, blogLabel: '3편(과부하 보호)' },
    { n: 6, emoji: '🛡️', kicker: '보호도체 PE · 전선관', name: '접지·배관은 어떻게?', short: '접지·배관', blog: 13, blogLabel: '13편(접지)' }
  ];

  function opt(v, label, sub, cur, t, num) {
    return '<button class="opt" data-act="pick" data-key="' + t + '" data-val="' + v + '"' +
      (num ? ' data-num="1"' : '') + ' aria-pressed="false">' + label +
      (sub ? '<small>' + sub + '</small>' : '') + '</button>';
  }

  function head(n, sumId) {
    var m = STEPS[n - 1];
    return '<button class="step-head" data-act="step" data-step="' + n + '">' +
      '<span class="snum">' + n + '</span>' +
      '<span class="stitle"><span class="skicker">' + m.emoji + ' ' + m.kicker + '</span>' +
      '<span class="sname">' + n + '단계 · ' + m.name + '</span>' +
      '<span class="ssum" id="' + sumId + '"></span></span>' +
      '<span class="sedit">바꾸기</span><span class="schev">▾</span></button>';
  }
  function foot(n, extra) {
    var m = STEPS[n - 1];
    var next = n < 6
      ? '<button class="btn go" data-act="step" data-step="' + (n + 1) + '">다음 단계 (' + STEPS[n].short + ') →</button>'
      : '<button class="btn go" data-act="toresult">최종 결론 확인 →</button>';
    return '<div class="step-foot">' +
      '<a class="blogl" href="' + D.BLOG[m.blog] + '" target="_blank" rel="noopener">📖 왜 이런 기준일까? → KEC 실무 ' + m.blogLabel + ' 보기 ↗</a>' +
      (extra || '') + next + '</div>';
  }

  function buildSteps() {
    var cab = Object.keys(D.CABLES);
    var cabSub = {
      fcv: '간선·트레이·지중 매설에 두루 (XLPE 90℃)',
      hfix: '저독성 난연 · 관에 넣는 실내 배선 주력 (90℃)',
      fcv1: '대구경 간선·트레이 전용 (25㎟~)',
      vinyl: '값싼 일반 배선 · 70℃라 허용전류 낮음',
      vv: 'PVC 70℃ 케이블 · 반자 속 케이블 배선'
    };
    var placeSub = {
      insulated_wall: '보온병 속 — 열이 갇혀 체력이 제일 낮음 (A1·A2)',
      wall_conduit: '콘크리트 벽 매입·노출관 — 현장에서 제일 흔함 (B1·B2)',
      surface_clip: '새들로 벽·천장에 드러내 고정 — 관 없이 (C)',
      ladder_tray: '바람이 통해 유리 — 절연전선은 관에 넣어야 (E·F)',
      ground_duct: '땅 파고 지중 전선관·덕트에 — 케이블 전용 (D1)',
      ground_direct: '지중 직접매설용 케이블을 땅에 바로 — 케이블 전용 (D2)'
    };

    var h = '';

    /* ---------------------------------------------------------------- 1 */
    h += '<section class="step open" id="step1" data-step="1">' + head(1, 'sum1') +
      '<div class="step-body">' +
      '<p class="q"><span class="opt-n">1</span>어떤 부하인가요?<span class="hint" style="margin:0">— 허용 전압강하가 여기서 정해집니다</span></p>' +
      '<div class="opts three" data-group="loadType">' +
        opt('motor', '⚙️ 전동기', '모터·펌프 · 허용 5%', 1, 'loadType') +
        opt('light', '💡 조명', '등·콘센트 · 허용 3%', 1, 'loadType') +
        opt('general', '🔥 전열·기타', '에어컨·히터 · 허용 5%', 1, 'loadType') +
      '</div>' +
      '<p class="hint" id="motor-hint" hidden>⚙️ 전동기 기동 조건(β·δ·기동시간)은 <b>5단계 차단기</b>에서 넣습니다.</p>' +
      '<p class="q"><span class="opt-n">2</span>전원은 어떻게 들어오나요?</p>' +
      '<div class="opts" data-group="phase">' +
        opt('3', '3상 380V', '공장·동력 간선', 1, 'phase') +
        opt('1', '단상 220V', '가정·상가 분기', 1, 'phase') +
      '</div>' +
      '<div class="field"><label for="nameplate">3. 명판에 적힌 정격전류 (A) — 가장 정확합니다</label>' +
        '<input class="inp" id="nameplate" type="number" inputmode="decimal" step="0.1" min="0" placeholder="예: 44" data-inp="nameplateA">' +
      '</div>' +
      '<div class="ibline" id="ib-line"></div>' +
      '<div class="sub"><button class="sub-head" data-act="kw">' +
        '<span>🧮 명판을 못 봤다면? kW로 어림 계산하기 (보조)</span><span class="chev" id="kw-chev">▾</span></button>' +
        '<div class="sub-body" id="kw-body" hidden>' +
          '<div class="three-in">' +
            '<div><label for="kw">용량 (kW)</label><input class="inp sm" id="kw" type="number" step="0.1" min="0" data-inp="kW"></div>' +
            '<div><label for="cos">역률 cosθ</label><input class="inp sm" id="cos" type="number" step="0.01" min="0.1" max="1" data-inp="cos"></div>' +
            '<div><label for="eff">효율 η</label><input class="inp sm" id="eff" type="number" step="0.01" min="0.1" max="1" data-inp="eff"></div>' +
          '</div>' +
          '<div class="ibline warn" id="kw-est"></div>' +
          '<button class="btn" data-act="use-kw" style="min-height:46px">이 값으로 IB 적용</button>' +
          '<button class="btn" data-act="use-nameplate" style="min-height:46px">명판 A로 되돌리기</button>' +
        '</div></div>' +
      foot(1) +
      '</div></section>';

    /* ---------------------------------------------------------------- 2 */
    h += '<section class="step" id="step2" data-step="2">' + head(2, 'sum2') +
      '<div class="step-body">' +
      '<p class="q"><span class="opt-n">1</span>어떤 전선인가요?<span class="hint" style="margin:0">— 누르면 설명이 함께 보입니다</span></p>' +
      '<div class="opts" data-group="cable">' +
        cab.map(function (k) {
          return opt(k, D.CABLES[k].label, cabSub[k] || D.CABLES[k].fullName, 1, 'cable');
        }).join('') +
      '</div>' +
      '<p class="q"><span class="opt-n">2</span>선이 어디로 지나가나요? (공사방법)</p>' +
      '<div class="opts one" data-group="place">' +
        Object.keys(D.PLACES).map(function (k) {
          return opt(k, D.PLACES[k].label, placeSub[k] || D.PLACES[k].desc, 1, 'place');
        }).join('') +
      '</div>' +
      '<p class="hint" id="place-note"></p>' +
      '<p class="q"><span class="opt-n">3</span>전선관은 무슨 관인가요?<span class="hint" style="margin:0">— 6단계 관 굵기에 씁니다</span></p>' +
      '<div class="opts three" data-group="conduit">' +
        opt('pvc', '경질 비닐관', 'PVC', 1, 'conduit') +
        opt('cd', 'CD·PF관', '합성수지 가요', 1, 'conduit') +
        opt('metal', '금속관', '후강', 1, 'conduit') +
      '</div>' +
      '<div class="sub"><details><summary>📖 전선 약호 풀이</summary>' +
        '<p class="hint"><b>HFIX</b> 450/750V 저독성 난연폴리올레핀절연전선(KS C 3341) · XLPO 90℃ · 무할로겐<br>' +
        '<b>F-CV</b> 0.6/1kV XLPE 절연 비닐 외장 케이블 90℃ (다심 = 3심, 단심 = 1심)<br>' +
        '<b>비닐·VV</b> PVC 70℃ — 더운 곳·트레이에서는 HFIX/F-CV가 유리합니다.</p></details></div>' +
      foot(2) +
      '</div></section>';

    /* ---------------------------------------------------------------- 3 */
    h += '<section class="step" id="step3" data-step="3">' + head(3, 'sum3') +
      '<div class="step-body">' +
      '<p class="q"><span class="opt-n">1</span>주위 온도는?</p>' +
      '<div class="opts three" data-group="ambient">' +
        D.AMBIENTS.map(function (t) {
          return opt(t, t + '℃', t <= 40 ? '보정 1.00' : '표 값 적용', 1, 'ambient', true);
        }).join('') +
      '</div>' +
      '<p class="hint">40℃ 이하는 모두 <b>보정 1.00</b>입니다. 시원하다고 전선을 가늘게 잡지 않습니다.</p>' +
      '<p class="q"><span class="opt-n">2</span>같이 묶인 회로 수는?</p>' +
      '<div class="opts three" data-group="circuits">' +
        D.CIRCUITS.map(function (c) {
          return opt(c, c + '회로', c === 1 ? '혼자' : '묶음', 1, 'circuits', true);
        }).join('') +
      '</div>' +
      '<div class="ibline" id="iz-line"></div>' +
      '<div class="sub"><details><summary>⚡ LED·인버터가 많나요? (제3고조파)</summary>' +
        '<label class="checkline"><input type="checkbox" data-chk="highHarmonicLoad" id="highHarmonicLoad"> LED·인버터·전산 부하가 많습니다</label>' +
        '<div class="field" style="margin-top:6px"><label for="thdi">제3고조파 함유율 THDi (%)</label>' +
        '<input class="inp sm" id="thdi" type="number" step="1" min="0" max="100" data-inp="thdi"></div>' +
        '<p class="hint">15%를 넘으면 중성선을 선도체와 같거나 굵게 씁니다(표 H252-5-1).</p></details></div>' +
      foot(3) +
      '</div></section>';

    /* ---------------------------------------------------------------- 4 */
    h += '<section class="step" id="step4" data-step="4">' + head(4, 'sum4') +
      '<div class="step-body">' +
      '<div class="field"><label for="length">1. 전선 길이 (m)</label>' +
        '<input class="inp" id="length" type="number" inputmode="decimal" step="1" min="1" data-inp="length"></div>' +
      '<div class="opts five" style="margin-top:7px">' +
        [10, 20, 30, 50, 100].map(function (m) {
          return '<button class="opt" data-act="set-length" data-val="' + m + '" aria-pressed="false" style="min-height:46px">' + m + 'm</button>';
        }).join('') +
      '</div>' +
      '<div class="ibline" id="vd-limit"></div>' +
      '<p class="q"><span class="opt-n">2</span>수전 방식은?</p>' +
      '<div class="opts" data-group="supply">' +
        opt('low', '저압 수전', '조명 3% · 기타 5%', 1, 'supply') +
        opt('high', '고압 이상 수전', '조명 6% · 기타 8%', 1, 'supply') +
      '</div>' +
      '<div id="sys-wrap">' +
        '<p class="q"><span class="opt-n">3</span>배전 방식은?</p>' +
        '<div class="opts" data-group="system">' +
          opt('3P3W', '3상 3선식', '계수 30.8 ÷ 380V', 1, 'system') +
          opt('3P4W', '3상 4선식', '계수 17.8 ÷ 220V', 1, 'system') +
        '</div>' +
        '<p class="hint">계수와 분모는 짝입니다 — 4선식 17.8은 반드시 220V로 나눕니다.</p>' +
      '</div>' +
      foot(4) +
      '</div></section>';

    /* ---------------------------------------------------------------- 5 */
    h += '<section class="step" id="step5" data-step="5">' + head(5, 'sum5') +
      '<div class="step-body">' +
      '<p class="q"><span class="opt-n">1</span>어떤 차단기인가요?</p>' +
      '<div class="opts three" data-group="breaker">' +
        opt('mccb_iec', '산업용 MCCB', 'IEC 정격 · 기본', 1, 'breaker') +
        opt('mccb_ks', 'MCCB 국내 KS', '15·30·60·75A', 1, 'breaker') +
        opt('mcb', '주택용 MCB', 'B·C·D형', 1, 'breaker') +
      '</div>' +
      '<div class="ibline" id="auto-in"></div>' +
      '<div class="sub">' +
        '<label class="checkline"><input type="checkbox" id="man-chk" data-act="manual"> 🔒 수동 지정 열기 <span class="hint" style="margin:0">— 자동 추천이 기본입니다</span></label>' +
        '<p class="hint">수동 지정은 위험한 선택입니다. 체크해야만 아래 칸이 열리고, KEC 범위(IB ≤ In ≤ IZ)를 벗어나면 빨갛게 막습니다.</p>' +
        '<div id="man-wrap" hidden>' +
          '<div class="field"><label for="man-in">차단기 정격 In</label>' +
            '<select class="inp sm" id="man-in" data-inp="manualIn"></select></div>' +
          '<div id="man-why" class="hint"></div>' +
        '</div>' +
      '</div>' +
      '<div class="sub"><details><summary>⚙️ 전동기 기동 조건 (모터일 때만)</summary>' +
        '<div class="three-in" style="margin-top:8px">' +
          '<div><label for="startTime">기동시간 (초)</label><input class="inp sm" id="startTime" type="number" step="0.5" min="0" data-inp="startTime"></div>' +
          '<div><label for="beta">기동배율 β</label><input class="inp sm" id="beta" type="number" step="0.1" min="1" data-inp="beta"></div>' +
          '<div><label for="delta">규약동작배율 δ</label><input class="inp sm" id="delta" type="number" step="0.1" min="1" data-inp="delta"></div>' +
        '</div>' +
        '<p class="hint">β·δ는 제조사·기종마다 다릅니다(위 값은 LS MCCB 사례). 기동 5초 이상 또는 8배 이상이면 δ 계산이 필수입니다.</p>' +
      '</details></div>' +
      foot(5) +
      '</div></section>';

    /* ---------------------------------------------------------------- 6 */
    h += '<section class="step" id="step6" data-step="6">' + head(6, 'sum6') +
      '<div class="step-body">' +
      '<p class="q"><span class="opt-n">1</span>접지 계통은?</p>' +
      '<div class="opts three" data-group="ground">' +
        opt('tn', 'TN', '보통 저압', 1, 'ground') +
        opt('tt', 'TT', '단독 접지', 1, 'ground') +
        opt('it', 'IT', '비접지', 1, 'ground') +
      '</div>' +
      '<div class="field" id="rcd-field"><label for="rcdmA">누전차단기 감도전류 I∆n (TT)</label>' +
        '<select class="inp sm" id="rcdmA" data-inp="rcdmA">' +
        [30, 50, 100, 300, 500].map(function (m) { return '<option value="' + m + '">' + m + ' mA</option>'; }).join('') +
        '</select></div>' +
      '<div class="ibline" id="pe-line"></div>' +
      '<div class="ibline" id="cond-line"></div>' +
      '<div class="sub"><details><summary>🏗️ 현장 조건 더 넣기</summary>' +
        '<label class="checkline"><input type="checkbox" data-chk="inCeiling" id="inCeiling"> 이중천장(반자 속)에 넣습니다</label>' +
        '<label class="checkline"><input type="checkbox" data-chk="control" id="control"> 제어회로입니다 (최소 1.5㎟)</label>' +
      '</details></div>' +
      foot(6) +
      '</div></section>';

    /* --------------------------------------------------------- 탈락 후보 */
    h += '<section class="step" id="step-trace" data-step="7">' +
      '<button class="step-head" data-act="step" data-step="7">' +
      '<span class="snum">📉</span>' +
      '<span class="stitle"><span class="skicker">후보 전선 탈락 기록</span>' +
      '<span class="sname">왜 이것만 남았나요?</span>' +
      '<span class="ssum" id="sum7">크기별 판정표</span></span>' +
      '<span class="sedit">보기</span><span class="schev">▾</span></button>' +
      '<div class="step-body"><div id="trace"></div></div></section>';

    $('#steps').innerHTML = h;

    var rail = '';
    STEPS.forEach(function (m) {
      rail += '<button class="rchip" data-act="step" data-step="' + m.n + '"><span>' + m.emoji + '</span>' + m.n + '. ' + m.short + '</button>';
    });
    $('#rail').innerHTML = rail;
  }

  /* =====================================================================
     현장 판정 3종 (퀵툴) · 현장 용어 사전
     ===================================================================== */
  var OLD_COLORS = {
    R: { old: '옛 R상', oldc: '흑색(검정)', hex: '#1b1b1b', kec: 'L1', newc: '갈색', newhex: '#8a5a2b',
      note: '옛 R(흑)은 KEC L1 갈색입니다. 흑색은 이제 L2 자리라, 증설 때 흑색을 R로 이으면 상이 뒤바뀝니다.' },
    S: { old: '옛 S상', oldc: '적색(빨강)', hex: '#dc2626', kec: 'L2', newc: '흑색', newhex: '#1b1b1b',
      note: '옛 S(적)은 KEC L2 흑색입니다. 빨강은 이제 상 표시에 쓰지 않습니다.' },
    T: { old: '옛 T상', oldc: '청색(파랑)', hex: '#2563eb', kec: 'L3', newc: '회색', newhex: '#8d949c',
      note: '⚠️ 최다 실수! 옛 청색(T)은 KEC에서 중성선(N) 색입니다. 옛 설비의 청색을 상선으로 착각하면 큰 사고가 납니다.' },
    N: { old: '옛 중성선 N', oldc: '백색·회색', hex: '#e2e8f0', kec: 'N', newc: '청색', newhex: '#2f6fd0',
      note: '옛 N(백·회)은 KEC N 청색입니다. 청색은 이제 중성선 전용입니다.' },
    PE: { old: '옛 접지선', oldc: '단색 녹색', hex: '#16a34a', kec: 'PE', newc: '녹-황 교차', newhex: '#3fae5a',
      note: '옛 단색 녹색 접지선은 KEC PE 녹-황 교차입니다. 단색 녹색은 이제 다른 용도에 쓰지 않습니다.' }
  };

  function quickHtml() {
    var tabs = [
      { k: 'color', icon: '🎨', name: '전선 색 변환기' },
      { k: 'fire', icon: '🔥', name: '소방 배선 구분' },
      { k: 'ins', icon: '🔍', name: '절연저항 판정' }
    ];
    var h = '<div class="qhead"><span>🧰</span><div>현장 판정 3종<small>누르면 그 자리 아래에서 바로 답이 나옵니다</small></div></div>' +
      '<div class="qtabs">' + tabs.map(function (t) {
        return '<button class="qtab" data-act="quick" data-tool="' + t.k + '" aria-pressed="false">' +
          '<b>' + t.icon + '</b>' + t.name + '</button>';
      }).join('') + '</div>' +
      '<div class="qpanel" id="qpanel"></div>';
    return h;
  }

  function quickPanel() {
    var box = $('#qpanel');
    if (!box) return;
    if (!U.quick) {
      box.innerHTML = '<p class="qsmall">위 버튼을 누르면 답이 여기에 바로 나옵니다.</p>';
      return;
    }
    if (U.quick === 'color') {
      var c = OLD_COLORS[U.oldColor];
      box.innerHTML =
        '<div class="opts five" style="grid-template-columns:repeat(3,1fr)">' +
        Object.keys(OLD_COLORS).map(function (k) {
          var o = OLD_COLORS[k];
          return '<button class="opt" data-act="oldcolor" data-val="' + k + '" aria-pressed="false" style="min-height:52px;font-size:.78rem">' +
            o.old + '<small>' + o.oldc + '</small></button>';
        }).join('') + '</div>' +
        '<div class="qres"><div class="big">' + c.old + ' (' + c.oldc + ') → KEC ' + c.kec + ' = ' + c.newc +
        ' <span class="swatch" style="background:' + c.newhex + '"></span></div>' +
        '<div style="margin-top:5px">' + esc(c.note) + '</div>' +
        '<div class="qsmall" style="margin-top:6px">KEC 표준: L1 갈색 · L2 흑색 · L3 회색 · N 청색 · PE 녹-황 (KEC 121.2 · KS C IEC 60445)</div></div>' +
        '<div class="warn"><b>기존 설비 증설 시 필수 원칙</b><ul class="qlist">' +
        '<li>새로 까는 선은 L1 갈색 · L2 흑색 · L3 회색 · N 청색 · PE 녹-황으로 맞춥니다.</li>' +
        '<li>기존 선에 이을 때는 연결점·종단점에 <b>도색·밴드·컬러 슬리브</b>로 상 표기를 남깁니다.</li>' +
        '<li>버스바·버스덕트는 상별 색 구분이 필수입니다.</li></ul></div>' +
        '<a class="blogl" href="' + D.BLOG[2] + '" target="_blank" rel="noopener">📖 2편 원문 보기 ↗</a>';
    } else if (U.quick === 'fire') {
      var power = U.fireType === 'power';
      box.innerHTML =
        '<div class="opts" style="grid-template-columns:1fr">' +
          '<button class="opt" data-act="firetype" data-val="power" aria-pressed="false" style="min-height:56px">🚨 화재 중에도 전력을 계속 보내야 하는 배선<small>비상전원 · 소방동력(펌프·팬) · 비상콘센트 간선</small></button>' +
          '<button class="opt" data-act="firetype" data-val="control" aria-pressed="false" style="min-height:56px">🔔 신호·경보·제어 배선<small>감지기 · 발신기 · 경보 · 표시 · 제어반 회로</small></button>' +
        '</div>' +
        '<div class="qres"><div class="big">' + (power ? '내화배선 (전원용)' : '내열배선 (신호·제어용)') + '</div>' +
        (power
          ? '<ul class="qlist"><li><b>전선</b> 내화전선(FR 계열) — KS C IEC 60331-1·2(830℃/120분) + 난연 KS C IEC 60332-3-24</li><li><b>시공</b> 내화전선은 케이블공사(노출). 일반 전선(HFIX 등)은 금속관·2종 금속제 가요전선관·합성수지관에 넣어 내화구조 벽·바닥 표면에서 25㎜ 이상 깊이로 매설</li><li><b>검사</b> 피복 외관의 내화전선 표기 확인 — FR-CV는 난연이지 내화가 아닙니다</li></ul>'
          : '<ul class="qlist"><li><b>전선</b> 내화전선 또는 내열전선 — 2022년 개정으로 내열전선도 내화 성능(KS C IEC 60331)을 요구해 FR-3은 사실상 단종</li><li><b>시공</b> 금속관·금속제 가요전선관·금속덕트 또는 케이블(불연성 덕트) 공사</li><li><b>검사</b> 다른 설비 배선과 같은 실·샤프트·덕트에 넣을 때는 15㎝ 이상 이격하거나 배선지름의 1.5배 높이 불연성 격벽</li></ul>') +
        '</div>' +
        '<div class="warn d"><b>🚫 FR-8(내화) vs FR-CV(난연) 혼동 금지</b>이름이 한 글자 차이지만 FR-8은 불꽃을 견디는 내화전선, FR-CV·TFR-CV·F-CV는 난연 케이블입니다. 소방 전원배선 자리에 FR-CV를 넣으면 검사에서 불합격합니다.</div>' +
        '<div class="qsmall">근거: 화재안전기준(NFSC 102 등) 별표 배선의 종류 및 공사방법 · 소방청고시 소방용전선 성능인증 기술기준. <b>설비별 적용 대상은 해당 NFSC 별표로 확인</b></div>' +
        '<a class="blogl" href="' + D.BLOG[4] + '" target="_blank" rel="noopener">📖 4편 보기 ↗</a>' +
        '<a class="blogl" href="' + D.BLOG[11] + '" target="_blank" rel="noopener" style="margin-left:10px">11편 보기 ↗</a>';
    } else {
      var CLS = {
        selv: { label: 'SELV · PELV', sub: '안전·보호 특별저압 (AC 50V 이하)', v: '250V DC', m: '0.5MΩ' },
        felv: { label: 'FELV · 500V 이하', sub: '일반 저압 전로 (220V / 380V)', v: '500V DC', m: '1.0MΩ' },
        over: { label: '500V 초과 (저압)', sub: '500V 초과 ~ 1,000V 이하', v: '1,000V DC', m: '1.0MΩ' }
      };
      var cur = CLS[U.insClass];
      box.innerHTML =
        '<div class="opts three" style="grid-template-columns:1fr">' +
        Object.keys(CLS).map(function (k) {
          return '<button class="opt" data-act="insclass" data-val="' + k + '" aria-pressed="false" style="min-height:52px">' +
            CLS[k].label + '<small>' + CLS[k].sub + '</small></button>';
        }).join('') + '</div>' +
        '<div class="field" style="margin-top:0"><label for="ins-m">측정한 절연저항 (MΩ)</label>' +
          '<input class="inp sm" id="ins-m" type="number" step="0.01" min="0" placeholder="예: 5.2" value="' + esc(U.insVal || '') + '"></div>' +
        '<div class="qres" id="ins-res"></div>' +
        '<div class="qsmall">시험전압 <b>' + cur.v + '</b> · 합격 기준 <b>' + cur.m + ' 이상</b><br>' +
        '근거: KEC 132 · 전기설비기술기준 제52조 · 일반용전기설비 사용전점검 별표 2(절연저항 1.0MΩ 이상)</div>' +
        '<div class="warn i"><b>현장 예외 3가지</b><ul class="qlist">' +
        '<li>SPD·전자기기를 떼기 어려우면 시험전압을 <b>250V DC로 낮춰</b> 측정해도 되지만, 합격 기준은 <b>1.0MΩ 그대로</b>입니다.</li>' +
        '<li>정전이 어려운 전로는 <b>저항성분 누설전류 1mA 이하</b>면 적합으로 봅니다(KEC 132).</li>' +
        '<li>2020.12.31 이전에 설치된 설비는 옛 기준(400V 미만 0.1~0.3MΩ · 400V 이상 0.4MΩ)을 봅니다 — 검사 종류를 확인하세요.</li></ul></div>' +
        '<a class="blogl" href="' + D.BLOG[15] + '" target="_blank" rel="noopener">📖 15편 보기 ↗</a>' +
        '<a class="blogl" href="' + D.BLOG[16] + '" target="_blank" rel="noopener" style="margin-left:10px">16편 보기 ↗</a>';
      paintIns();
    }
    $$('#qpanel [data-act="oldcolor"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.val === U.oldColor)); });
    $$('#qpanel [data-act="firetype"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.val === U.fireType)); });
    $$('#qpanel [data-act="insclass"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.val === U.insClass)); });
    $$('#quick .qtab').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tool === U.quick)); });
  }

  function paintIns() {
    var box = $('#ins-res');
    if (!box) return;
    var need = { selv: 0.5, felv: 1.0, over: 1.0 }[U.insClass];
    var v = num(U.insVal);
    if (v == null) {
      box.innerHTML = '<div class="big">측정값을 넣으면 바로 판정합니다</div><div class="qsmall">기준 ' + need + 'MΩ 이상</div>';
      return;
    }
    var ok = v >= need - 1e-9;
    box.innerHTML = '<div class="big" style="color:' + (ok ? '#047857' : 'var(--crimson)') + '">' +
      (ok ? '✅ 합격' : '❌ 부적합') + ' — ' + fmt(v, 2) + 'MΩ / 기준 ' + need + 'MΩ</div>' +
      '<div style="margin-top:4px">' + (ok
        ? '시험전압 ' + ({ selv: '250V', felv: '500V', over: '1,000V' }[U.insClass]) + ' DC로 측정해 기준을 넘었습니다.'
        : '절연이 떨어졌습니다. 습기·노후·피복 손상을 먼저 확인하고, 분기회로를 나눠 불량 구간을 찾으세요.') + '</div>';
  }

  var GLOSSARY = [
    ['암페어 먹는다', '설계전류 IB', '부하가 정상으로 쓰는 전류'],
    ['전선 굵기', '도체 공칭단면적 S [㎟]', ''],
    ['차단기 용량', '과전류차단기 정격전류 In [A]', ''],
    ['허용전류', '허용전류 IZ [A]', '온도·집합 보정을 곱한 실제 체력'],
    ['보정', '온도보정계수 · 집합감소계수', ''],
    ['전압강하', '전압강하 e [V] · 허용전압강하 [%]', ''],
    ['누전', '지락전류 · 누설전류', ''],
    ['누전차단기', '누전차단기(RCD, 잔류전류동작형)', ''],
    ['어스', '접지(접지시스템 TN·TT·IT)', ''],
    ['접지선', '보호도체 PE', ''],
    ['배관', '전선관 공사(합성수지관·금속관)', ''],
    ['후강', '금속관(후강전선관)', ''],
    ['CD관', '합성수지 가요관(CD·PF관)', ''],
    ['매입', '은폐 배선(벽·바닥 매설)', ''],
    ['노출', '노출 배선(새들·금속관 고정)', ''],
    ['반자', '반자(이중천장) 속 배선', ''],
    ['트레이', '케이블트레이(사다리형 E · 밀폐형)', ''],
    ['다심', '다심 케이블(3심)', ''],
    ['단심', '단심 케이블 · 절연전선(1가닥)', ''],
    ['CV', 'F-CV 0.6/1kV XLPE 절연 비닐 외장', ''],
    ['HFIX', '저독성 난연폴리올레핀 절연전선', ''],
    ['IV', '600V 비닐절연전선(PVC 70℃)', ''],
    ['상', '선도체 L1·L2·L3', ''],
    ['중성선', '중성선 N', ''],
    ['메가', '절연저항계(메거)', ''],
    ['정격', '정격값(제조사가 보증하는 값)', ''],
    ['규약동작배율', 'δ — 차단기 순시동작 배율', ''],
    ['기동전류', '전동기 기동전류(기동배율 β)', ''],
    ['결선', '접속(단자·슬리브)', ''],
    ['부하', '부하설비(수용가 설비)', '']
  ];

  function glossHtml() {
    return '<div class="qhead"><span>📖</span><div>현장 용어 사전<small>현장 말 ↔ KEC 정식 용어 · 검색해서 바로 찾기</small></div></div>' +
      '<input class="gsearch" id="gloss-q" type="search" placeholder="예: 누전, 트레이, 메가" autocomplete="off">' +
      '<div class="glist" id="glist"></div>';
  }

  function paintGloss() {
    var box = $('#glist');
    if (!box) return;
    var q = (U.gloss || '').trim().toLowerCase();
    var rows = GLOSSARY.filter(function (g) {
      if (!q) return true;
      return (g[0] + ' ' + g[1] + ' ' + (g[2] || '')).toLowerCase().indexOf(q) >= 0;
    });
    if (!rows.length) { box.innerHTML = '<p class="gempty">"' + esc(U.gloss) + '"에 맞는 용어가 없습니다. 다른 말로 찾아보세요.</p>'; return; }
    box.innerHTML = rows.map(function (g) {
      return '<div class="gitem"><b>' + esc(g[0]) + '</b><span class="off">→ ' + esc(g[1]) + '</span>' +
        (g[2] ? '<div class="qsmall">' + esc(g[2]) + '</div>' : '') + '</div>';
    }).join('');
  }

  /* =====================================================================
     16항목 수치 자가검증 — 화면에 "검증 통과" 한 줄로만 남는다
     ===================================================================== */
  var SELF = null;

  function scn(patch) {
    var s = E.defaults();
    Object.keys(patch || {}).forEach(function (k) { s[k] = patch[k]; });
    return E.compute(s);
  }
  function near(a, b, tol) { return Math.abs(Number(a) - Number(b)) <= (tol == null ? 0.02 : tol); }

  function buildSelf() {
    SELF = [
      { t: '공장 3상 44A · F-CV(B2) · 40℃·1회로·60m',
        run: function () { var r = scn({}); return { a: r.ok ? r.chosen.size + '㎟ · ' + r.inChosen + 'A · IZ ' + r.chosen.iz.value + 'A · ' + r.vdrop.pct + '%' : '계산중단',
          ok: r.ok && r.chosen.size === 16 && r.inChosen === 63 && near(r.chosen.iz.value, 73) && near(r.vdrop.pct, 1.34) }; } },
      { t: '주위 35℃ → 40℃ 이하이므로 보정 1.00 고정',
        run: function () { var r = scn({ ambient: 35 }); return { a: 'IZ ' + r.chosen.iz.value + 'A · 보정 ' + r.chosen.iz.temp.toFixed(2),
          ok: near(r.chosen.iz.value, 73) && near(r.chosen.iz.temp, 1) }; } },
      { t: '주위 45℃ → 16㎟ 허용전류 73 × 0.95',
        run: function () { var r = scn({ ambient: 45 }); var iz = r.sizeTrace.filter(function (x) { return x.size === 16; })[0].iz.value;
          return { a: '16㎟ ' + iz + 'A · 선택 ' + r.chosen.size + '㎟', ok: near(iz, 69.4, 0.05) && r.chosen.size === 16 }; } },
      { t: '주위 55℃ → 16㎟가 모자라 25㎟로 상승',
        run: function () { var r = scn({ ambient: 55 }); return { a: '선택 ' + r.chosen.size + '㎟', ok: r.chosen.size === 25 }; } },
      { t: '3상 4선식 50A · 16㎟ · 100m 전압강하',
        run: function () { var r = scn({ system: '3P4W', length: 100 }); var vd = E.voltageDrop(Object.assign(E.defaults(), { system: '3P4W', length: 100, loadType: 'general' }), 16, 50);
          return { a: vd.e + 'V · ' + vd.pct + '% (분모 ' + vd.base + 'V)', ok: near(vd.e, 5.56, 0.01) && near(vd.pct, 2.53, 0.02) && vd.base === 220 }; } },
      { t: '단상 220V 20A · 6㎟ · 50m 전압강하',
        run: function () { var vd = E.voltageDrop(Object.assign(E.defaults(), { system: '1P2W', length: 50, loadType: 'light' }), 6, 20);
          return { a: vd.e + 'V · ' + vd.pct + '%', ok: near(vd.e, 5.93, 0.01) && near(vd.pct, 2.7, 0.03) }; } },
      { t: '저압 수전 조명 250m → 허용 3% + 가산 0.5%',
        run: function () { var vd = E.voltageDrop(Object.assign(E.defaults(), { system: '1P2W', length: 250, loadType: 'light', supply: 'low' }), 6, 20);
          return { a: vd.limitBase + '% + ' + vd.extra + '% = ' + vd.limit + '%', ok: near(vd.limitBase, 3) && near(vd.extra, 0.5) && near(vd.limit, 3.5) }; } },
      { t: '2A 콘센트 → 계산 1.5㎟, 규정 최소 2.5㎟로 올림',
        run: function () { var r = scn({ loadType: 'light', phase: '1', system: '1P2W', nameplateA: 2, kW: null, cable: 'hfix', place: 'wall_conduit', length: 10, breaker: 'mcb' });
          return { a: r.chosen.size + '㎟ · ' + (r.raised ? '최소단면 적용' : '적용 없음'), ok: r.chosen.size === 2.5 && !!r.raised }; } },
      { t: 'THDi 20% → 중성선 주의 · 저감계수 0.86 (표 H252-5-1)',
        run: function () { var r = scn({ thdi: 20, highHarmonicLoad: true }); var w = r.warnings.filter(function (x) { return x.code === 'HARMONIC'; })[0];
          return { a: w ? '저감 0.86 · 중성선 주의' : '경고 없음', ok: !!w && w.text.indexOf('0.86') >= 0 }; } },
      { t: '10㎟(IZ 55A) < 차단기 63A → 탈락',
        run: function () { var r = scn({}); var row = r.sizeTrace.filter(function (x) { return x.size === 10; })[0];
          return { a: 'IZ 55A 탈락 · ' + row.reasons.length + '사유', ok: !row.pass && row.reasons.join(' ').indexOf('55A < 차단기 63A') >= 0 }; } },
      { t: 'I₂ = 1.3 × 63A = 81.9A ≤ 1.45 × 73A = 105.85A',
        run: function () { var r = scn({}); return { a: r.I2 + 'A ≤ ' + (Math.round(1.45 * r.chosen.iz.value * 100) / 100) + 'A', ok: near(r.I2, 81.9) && r.checks[1].pass }; } },
      { t: 'TT 계통 · RCD 30mA → Ra ≤ 1,667Ω',
        run: function () { var r = scn({ ground: 'tt', rcdmA: 30 }); return { a: 'Ra ≤ ' + fmt(r.tt.raMax) + 'Ω', ok: r.tt && r.tt.raMax === 1667 }; } },
      { t: '상도체 95㎟ → PE 계산 47.5 → 발주 표준 50㎟',
        run: function () { var p = D.peFor(95); return { a: '계산 ' + p.calcMin + ' → 발주 ' + p.standard + '㎟', ok: near(p.calcMin, 47.5) && p.standard === 50 }; } },
      { t: '국내 KS 관용 MCCB → 60A 규격 선택',
        run: function () { var r = scn({ breaker: 'mccb_ks' }); return { a: r.inChosen + 'A (' + r.breakerSet.label + ')', ok: r.ok && r.inChosen === 60 }; } },
      { t: 'F-CV 단심 · 사다리 트레이 → 표가 25㎟부터',
        run: function () { var r = scn({ cable: 'fcv1', place: 'ladder_tray', nameplateA: 10, kW: null });
          return { a: '최소 ' + r.sizeTrace[0].size + '㎟ · 방법 ' + r.table.code, ok: r.ok && r.sizeTrace[0].size === 25 && r.table.code === 'F' }; } },
      { t: '3상 4선식 16㎟ + PE → 관내 1/3 규칙으로 관 굵기 산정',
        run: function () { var r = scn({ system: '3P4W' }); return { a: r.conduit.mm + '㎜ · ' + (r.conduit.mode === 'area' ? '면적 1/3' : r.conduit.mode), ok: r.conduit.mm != null && r.conduit.mode === 'area' }; } }
    ];
    SELF.forEach(function (c, i) {
      try { var out = c.run(); c.n = i + 1; c.a = out.a; c.ok = out.ok; }
      catch (e) { c.n = i + 1; c.a = '오류'; c.ok = false; }
    });
  }

  function selfSummary() {
    var pass = SELF.filter(function (c) { return c.ok; }).length;
    return { pass: pass, total: SELF.length };
  }

  /* =====================================================================
     엔진 호출
     ===================================================================== */
  function engineInput() {
    var inp = {};
    Object.keys(state).forEach(function (k) { inp[k] = state[k]; });
    /* 전원 방식과 배전 방식은 짝이다 — 어느 경로로 상태가 들어와도 어긋나지 않게 맞춘다 */
    if (inp.phase === '1') inp.system = '1P2W';
    else if (inp.system === '1P2W') inp.system = '3P3W';
    if (U.useKw) inp.nameplateA = null;               // '이 값으로 IB 적용' → kW 어림으로 계산
    if (U.manual && U.manualIn != null) inp.manualIn = Number(U.manualIn);
    return inp;
  }

  /* 지중·트레이에서 절연전선 → 케이블 자동 전환 (계산 전에 상태를 고친다) */
  function autoSwitchCable() {
    var cab = D.CABLES[state.cable];
    if (!cab) return null;
    var needsCable = (state.place === 'ground_duct' || state.place === 'ground_direct');
    var needsTrayCable = (state.place === 'ladder_tray');
    if ((needsCable || needsTrayCable) && cab.coreType === 'single') {
      state.cable = 'fcv';
      return {
        from: cab.name, to: 'F-CV 3심',
        why: needsCable
          ? '지중 매설에는 절연전선이 아니라 케이블을 씁니다. F-CV 3심으로 바꿔 계산했습니다.'
          : '트레이에는 난연성 케이블(F-CV 등)을 올립니다. 관에 넣지 않은 절연전선은 쓸 수 없어 F-CV 3심으로 바꿨습니다.'
      };
    }
    return null;
  }

  /* =====================================================================
     렌더
     ===================================================================== */
  function render() {
    var sw = autoSwitchCable();
    paint();
    var res = E.compute(engineInput());
    res.autoSwitch = sw;
    lastRes = res;
    renderPath(res);
    updateRail(res);
    updateStepBits(res);
    renderResult(res);
    renderTrace(res);
    writeHash();
    postHeight();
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
    $$('#steps .step').forEach(function (s) {
      var n = Number(s.dataset.step);
      s.classList.toggle('open', n === U.step);
    });
    $$('.preset').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.preset === presetName));
    });
    var man = $('#man-chk');
    if (man) man.checked = !!U.manual;
    var mw = $('#man-wrap');
    if (mw) mw.hidden = !U.manual;
    var kw = $('#kw-body');
    if (kw) kw.hidden = !U.kwOpen;
    var chev = $('#kw-chev');
    if (chev) chev.textContent = U.kwOpen ? '▴' : '▾';
    $$('[data-act="set-length"]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.dataset.val) === Number(state.length)));
    });
  }

  function syncInputs() {
    var set = function (id, v) { var n = $('#' + id); if (n) n.value = (v == null) ? '' : v; };
    set('nameplate', state.nameplateA);
    set('kw', state.kW);
    set('cos', state.cos);
    set('eff', state.eff);
    set('length', state.length);
    set('startTime', state.startTime);
    set('beta', state.beta);
    set('delta', state.delta);
    set('thdi', state.thdi == null ? 0 : state.thdi);
    var rcd = $('#rcdmA'); if (rcd) rcd.value = String(state.rcdmA);
    ['inCeiling', 'highHarmonicLoad', 'control'].forEach(function (id) {
      var n = $('#' + id); if (n) n.checked = !!state[id];
    });
    paint();
  }

  /* ---------------------------------------------------- 상단 경로 한 줄 */
  function renderPath(res) {
    var bar = $('#pathbar');
    if (!bar) return;
    if (!res || !res.ok) {
      bar.innerHTML = '<span class="pb k">' + (state.phase === '1' ? '단상' : '3상') + ' ' +
        (res && res.ib && res.ib.value ? fmt(res.ib.value) + 'A' : '–') + '</span>' +
        '<span class="arw">→</span><span class="pb">' + esc(D.CABLES[state.cable] ? D.CABLES[state.cable].label : '–') + '</span>' +
        '<span class="arw">→</span><span class="pb">' + state.ambient + '℃·' + state.circuits + '회로·' + fmt(state.length) + 'm</span>' +
        '<span class="arw">→</span><button class="pb res blocked" data-act="toresult">현재 결론: 조건 확인 필요</button>';
      return;
    }
    var cab = D.CABLES[state.cable];
    bar.innerHTML =
      '<span class="pb k">' + (state.phase === '1' ? '단상' : '3상') + ' ' + fmt(res.ib.value) + 'A</span>' +
      '<span class="arw mid">→</span>' +
      '<span class="pb k mid">' + esc(cab ? cab.label : '–') + '(' + esc(res.table.code) + ')</span>' +
      '<span class="arw mid">→</span>' +
      '<span class="pb mid">' + state.ambient + '℃·' + state.circuits + '회로·' + fmt(state.length) + 'm</span>' +
      '<span class="arw">→</span>' +
      '<button class="pb res' + (allPass(res) ? '' : ' bad') + '" data-act="toresult" title="결론 화면으로">현재 결론: ' + res.chosen.size + '㎟ · ' + res.inChosen + 'A</button>';
  }

  function allPass(res) { return res.ok && res.checks.every(function (x) { return x.pass; }) && res.vdrop.pass; }

  function updateRail(res) {
    $$('#rail .rchip').forEach(function (b) {
      var n = Number(b.dataset.step);
      b.classList.toggle('now', n === U.step);
      b.classList.toggle('done', n < U.step);
    });
  }

  /* ------------------------------------------- 단계별 한 줄 요약과 안내값 */
  function updateStepBits(res) {
    var ib = (res && res.ib && res.ib.value) ? fmt(res.ib.value) + 'A' : '–';
    var srcName = (res && res.ib && res.ib.source === 'estimate') ? 'kW 어림' : '명판';

    /* 1단계 */
    var sum1 = $('#sum1'); if (sum1) sum1.textContent = srcName + ' ' + ib;
    var mh = $('#motor-hint'); if (mh) mh.hidden = (state.loadType !== 'motor');
    var line = $('#ib-line');
    if (line && res && res.ib) {
      var isKw = res.ib.source === 'estimate';
      line.className = 'ibline' + (isKw ? ' warn' : '');
      line.innerHTML = '설계전류 <b>IB ' + fmt(res.ib.value) + 'A</b>' +
        '<span class="tag">' + (isKw ? 'kW 어림 · 명판 확인 필요' : '명판') + '</span>' +
        (isKw ? '<span style="font-weight:700;font-size:.76rem">' + esc(res.ib.formula || '') + '</span>' : '');
    }
    var est = $('#kw-est');
    if (est) {
      var kwv = num(state.kW), cos = num(state.cos) || 0.85, eff = num(state.eff) || 0.9;
      var estA = null;
      if (kwv > 0) {
        estA = (state.phase === '1')
          ? Math.round((kwv * 1000 / (220 * cos)) * 10) / 10
          : Math.round((kwv * 1000 / (Math.sqrt(3) * 380 * cos * eff)) * 10) / 10;
      }
      est.className = 'ibline warn';
      est.innerHTML = estA
        ? '어림 계산값 <b>' + estA + 'A</b> <span style="font-weight:700;font-size:.76rem">(' +
          (state.phase === '1' ? '220V × cosθ ' + cos : '√3 × 380V × cosθ ' + cos + ' × η ' + eff) + ')</span>'
        : '용량(kW)을 넣으면 어림값이 나옵니다.';
      if (U.useKw) est.innerHTML += '<span class="tag">지금 이 값으로 계산 중</span>';
    }

    /* 2단계 */
    var cab = D.CABLES[state.cable];
    var placeShort = {
      insulated_wall: '단열벽', wall_conduit: '벽배관', surface_clip: '노출',
      ladder_tray: '트레이', ground_duct: '지중관', ground_direct: '직매'
    }[state.place];
    var sum2 = $('#sum2'); if (sum2) sum2.textContent = (cab ? cab.label : '–') + ' · ' + placeShort +
      (res && res.table ? ' (' + res.table.code + ')' : '');
    var pn = $('#place-note');
    if (pn) {
      pn.innerHTML = (res && res.table)
        ? '공사방법 <b>' + res.table.code + '</b> · ' + esc(D.PLACES[state.place].label) + ' · 표 ' +
          (res.table.conductors === 2 ? '230-1-2-2' : '230-1-2-4') + ' 기준값'
        : '';
      if (res && res.autoSwitch) pn.innerHTML += ' <b style="color:var(--crimson)">· ' + esc(res.autoSwitch.why) + '</b>';
    }

    /* 3단계 */
    var sum3 = $('#sum3'); if (sum3) sum3.textContent = state.ambient + '℃ · ' + state.circuits + '회로';
    var izl = $('#iz-line');
    if (izl) {
      if (res && res.ok && res.chosen && res.chosen.iz) {
        var z = res.chosen.iz;
        izl.className = 'ibline';
        izl.innerHTML = '허용전류 <b>IZ ' + z.value + 'A</b> = 기준 ' + z.base + 'A × 온도 ' + z.temp + ' × 집합 ' + z.group +
          '<span class="tag">' + esc(res.chosen.size) + '㎟</span>';
      } else { izl.className = 'ibline warn'; izl.textContent = '조건이 정해지면 허용전류가 계산됩니다.'; }
    }

    /* 4단계 */
    var sum4 = $('#sum4'); if (sum4) sum4.textContent = fmt(state.length) + 'm';
    var vl = $('#vd-limit');
    if (vl) {
      var lim = D.maxVdrop(state.supply, state.loadType, Number(state.length) || 0);
      vl.className = 'ibline' + (res && res.ok && !res.vdrop.pass ? ' warn' : '');
      vl.innerHTML = '허용 전압강하 <b>' + lim.total + '%</b>' +
        '<span class="tag">' + (state.supply === 'high' ? '고압 수전' : '저압 수전') + ' · ' +
        (state.loadType === 'light' ? '조명 3%' : '동력·전열 5%') + '</span>' +
        (lim.bonus > 0 ? '<span style="font-size:.76rem;font-weight:700">100m 초과 가산 ' + lim.bonus + '%</span>' : '') +
        (res && res.ok ? '<span style="font-size:.76rem;font-weight:700">현재 ' + res.vdrop.e + 'V · ' + res.vdrop.pct + '% ' +
          (res.vdrop.pass ? '✅' : '❌') + '</span>' : '');
    }
    var sysWrap = $('#sys-wrap');
    if (sysWrap) sysWrap.hidden = (state.phase === '1');

    /* 5단계 */
    var sum5 = $('#sum5'); if (sum5) sum5.textContent = res && res.ok ? res.inChosen + 'A ' + E.breakerShort(state.breaker) : E.breakerShort(state.breaker);
    var ai = $('#auto-in');
    if (ai) {
      var autoIn = null;
      if (res && res.ok) autoIn = res.inChosen;
      var manBad = U.manual && res.ok && !(res.checks[0].pass && res.checks[1].pass);
      ai.className = 'ibline' + ((U.manual || manBad) ? ' warn' : '');
      ai.innerHTML = autoIn != null
        ? (U.manual
          ? (manBad ? '⛔ 수동 지정 <b>' + (U.manualIn || '–') + 'A</b> 는 KEC 범위를 벗어납니다 — 아래 사유를 보세요'
                    : '수동 지정 <b>' + (U.manualIn || '–') + 'A</b> → 그 정격에 맞춰 <b>' + res.chosen.size + '㎟</b>로 다시 계산했습니다')
          : '자동 추천 <b>' + autoIn + 'A</b> ' + E.breakerShort(state.breaker) + ' <span class="tag">IB ' + fmt(res.ib.value) + 'A ≤ In</span>')
        : '부하전류·전선이 정해지면 차단기 정격을 계산합니다.';
      ai.innerHTML += '<span style="font-size:.75rem;font-weight:700">I2 ' + (res && res.I2 ? res.I2 : '–') + 'A</span>';
    }
    buildManualSelect(res);
    var mw = $('#man-why');
    if (mw && res) {
      if (!U.manual) { mw.innerHTML = ''; }
      else if (!res.ok) {
        mw.innerHTML = '<b style="color:var(--crimson)">⛔ ' + esc(res.blocked.reason) + '</b>' + (res.blocked.hint ? '<br>' + esc(res.blocked.hint) : '');
      } else {
        var bad = [];
        if (U.manualIn != null && Number(U.manualIn) + 1e-9 < res.ib.value) bad.push('IB ' + fmt(res.ib.value) + 'A보다 작습니다 — 과부하 때 차단기가 떨어지지 않습니다');
        if (res.checks[0] && !res.checks[0].pass) bad.push('IB ≤ In ≤ IZ 위반 (' + res.checks[0].expr + ')');
        if (res.checks[1] && !res.checks[1].pass) bad.push('I2 ≤ 1.45 IZ 위반 (' + res.checks[1].expr + ')');
        if (U.manualIn != null && Number(U.manualIn) > res.chosen.iz.value + 1e-9) bad.push('허용전류 IZ ' + res.chosen.iz.value + 'A보다 큽니다');
        mw.innerHTML = bad.length
          ? '<b style="color:var(--crimson)">⛔ 이 조합은 KEC 212.4를 벗어납니다</b><br>· ' + bad.join('<br>· ')
          : '<b style="color:#047857">✅ KEC 범위 안입니다</b> IB ' + fmt(res.ib.value) + ' ≤ In ' + res.inChosen + ' ≤ IZ ' + res.chosen.iz.value;
      }
    }

    /* 6단계 */
    var sum6 = $('#sum6'); if (sum6) sum6.textContent = state.ground.toUpperCase() + (res && res.ok ? ' · PE ' + res.pe.size + '㎟' : '');
    var rcdF = $('#rcd-field'); if (rcdF) rcdF.hidden = (state.ground !== 'tt');
    var peL = $('#pe-line');
    if (peL) {
      if (res && res.ok) {
        peL.className = 'ibline';
        peL.innerHTML = '보호도체 <b>PE ' + res.pe.size + '㎟</b> <span class="tag">주 접지도체 최소 ' + res.pe.mainMin + '㎟</span>' +
          (res.pe.note ? '<span style="font-size:.75rem;font-weight:700">' + esc(res.pe.note) + '</span>' : '');
      } else { peL.className = 'ibline warn'; peL.textContent = '전선이 정해지면 PE를 계산합니다.'; }
    }
    var cL = $('#cond-line');
    if (cL) {
      if (res && res.ok && res.conduit) {
        cL.className = 'ibline';
        cL.innerHTML = '전선관 <b>' + (res.conduit.mm != null ? res.conduit.mm + '㎜' : '표 범위 밖') + '</b> ' +
          '<span class="tag">' + esc(res.conduit.short || res.conduit.label || '') + '</span>' +
          (res.conduit.mode === 'area' ? '<span style="font-size:.75rem;font-weight:700">관내 1/3 규칙</span>' : '');
        if (res.tt) cL.innerHTML += '<span style="font-size:.75rem;font-weight:700">TT Ra ≤ ' + fmt(res.tt.raMax) + 'Ω</span>';
      } else { cL.className = 'ibline warn'; cL.textContent = '전선이 정해지면 관 굵기를 계산합니다.'; }
    }
    var sum7 = $('#sum7'); if (sum7) sum7.textContent = res && res.ok ? '크기별 판정 ' + res.sizeTrace.length + '칸' : '—';
  }

  function buildManualSelect(res) {
    var sel = $('#man-in');
    if (!sel) return;
    var bset = D.BREAKERS[state.breaker] || D.BREAKERS.mccb_iec;
    var sig = state.breaker + '|' + bset.ratings.join(',');
    if (sel.dataset.sig !== sig) {
      sel.dataset.sig = sig;
      sel.innerHTML = bset.ratings.map(function (r) { return '<option value="' + r + '">' + r + ' A</option>'; }).join('');
      if (U.manualIn == null || bset.ratings.indexOf(Number(U.manualIn)) < 0) {
        U.manualIn = (res && res.ok) ? res.inChosen : bset.ratings[0];
      }
    }
    if (U.manualIn != null) sel.value = String(U.manualIn);
  }

  /* ------------------------------------------------------------- 결과 카드 */
  function renderResult(res) {
    var box = $('#result');
    if (!box) return;
    if (!res || !res.ok) {
      box.className = 'card blocked';
      box.innerHTML = '<div class="res-top"><span>⚠️ 계산을 멈췄습니다</span><span class="badge">조건 확인</span></div>' +
        '<div class="res-body">' +
        '<div class="wire" id="res-wire">확인 필요</div>' +
        '<div class="warn d"><b>' + esc(res && res.blocked ? res.blocked.reason : '부하 전류를 알 수 없습니다.') + '</b>' +
        (res && res.blocked && res.blocked.hint ? esc(res.blocked.hint) : '') + '</div>' +
        warnHtml(res && res.warnings) +
        '<div class="acts"><button class="btn" id="btn-copy" data-act="copy">📋 복사</button>' +
        '<button class="btn print" id="btn-print" data-act="print">🖨 계산서 A4</button></div>' +
        '</div>';
      return;
    }
    var c = res.chosen, ch = res.checks, ok = allPass(res);
    var converted = D.isConverted(res.table.insulation, res.table.conductors, c.size, res.table.code);
    box.className = 'card ' + (ok ? 'ok' : 'bad');

    var h = '<div class="res-top"><span>' + (ok ? '✅ 합격 · 이곳에는 이걸 쓰세요' : '🚨 불합격 · 조건을 고치세요') + '</span>' +
      '<span class="badge">방법 ' + esc(res.table.code) + '</span></div><div class="res-body">';

    h += '<div class="vhead"><div><div class="wire-cap">추천 전선</div>' +
      '<div class="wire" id="res-wire">' + esc(E.wireName(state, c.size)) + '</div>' +
      '<div class="wire-sub">' + esc(E.wireFullName(state, c.size)) + '</div></div></div>';

    h += '<div class="tiles">' +
      '<div class="tile"><div class="k">전선 굵기</div><div class="v">' + c.size + '<small> ㎟</small></div>' +
        '<div class="n">IZ ' + c.iz.value + 'A' + (converted ? ' *' : '') + ' · ' + esc(res.table.code) + '</div></div>' +
      '<div class="tile"><div class="k">차단기 정격</div><div class="v">' + res.inChosen + '<small> A</small></div>' +
        '<div class="n">' + E.breakerShort(state.breaker) + ' · I2 ' + res.I2 + 'A</div></div>' +
      '<div class="tile em"><div class="k">보호도체 PE</div><div class="v">' + res.pe.size + '<small> ㎟</small></div>' +
        '<div class="n">계산 최소 ' + fmt(res.pe.calcMin) + '㎟</div></div>' +
      '<div class="tile ' + (res.vdrop.pass ? 'em' : 'bad') + '"><div class="k">전압강하 (' + fmt(state.length) + 'm)</div>' +
        '<div class="v">' + res.vdrop.pct + '<small> %</small></div><div class="n">' + res.vdrop.e + 'V · 허용 ' + res.vdrop.limit + '%</div></div>' +
      '</div>';

    h += '<div class="chk" style="font-size:.76rem"><span class="lbl">전선관</span><span class="expr">' +
      (res.conduit && res.conduit.mm != null ? esc(res.conduit.short || '') + ' ' + res.conduit.mm + '㎜' +
        (res.conduit.mode === 'area' ? ' · 관내 1/3 규칙' : '') : '표 범위 밖 — 관을 키우세요') +
      '</span></div>';

    ch.forEach(function (x) {
      h += '<div class="chk"><span class="lbl">' + esc(x.label) + '</span><span class="expr">' + esc(x.expr) + '</span>' +
        '<span class="bdg ' + (x.pass ? 'ok' : 'bad') + '">' + (x.pass ? '합격' : '불합격') + '</span></div>';
    });
    h += '<div class="chk"><span class="lbl">전압강하</span><span class="expr">' + res.vdrop.e + 'V · ' + res.vdrop.pct + '% / ' + res.vdrop.limit + '%</span>' +
      '<span class="bdg ' + (res.vdrop.pass ? 'ok' : 'bad') + '">' + (res.vdrop.pass ? '합격' : '불합격') + '</span></div>';

    /* 수치 자가검증 — 접힌 한 줄 */
    h += '<div class="acts">' +
      '<button class="btn print" id="btn-print" data-act="print">🖨 계산서 A4 · PDF</button>' +
      '<button class="btn primary" id="btn-copy" data-act="copy">📋 복사</button>' +
      '</div>';

    if (SELF) {
      var ss = selfSummary();
      h += '<details class="oneline" id="selfcheck"><summary><span>🧮 수치 자가검증</span>' +
        '<span class="' + (ss.pass === ss.total ? 'ok' : '') + '" style="margin-left:4px">' + ss.pass + '/' + ss.total + ' 통과</span>' +
        '<span class="qsmall" style="margin-left:auto;font-weight:700">16항목</span></summary>' +
        '<div class="body"><table class="tbl cmp"><thead><tr><th>#</th><th>검증 조건</th><th>엔진 실제값</th><th>판정</th></tr></thead><tbody>' +
        SELF.map(function (x) {
          return '<tr><td>' + x.n + '</td><td style="text-align:left;font-size:.7rem">' + esc(x.t) + '</td>' +
            '<td style="text-align:left;font-size:.7rem">' + esc(x.a) + '</td>' +
            '<td class="' + (x.ok ? 'yes' : 'no') + '">' + (x.ok ? '통과' : '실패') + '</td></tr>';
        }).join('') + '</tbody></table></div></details>';
    }

    /* 왜 이 조합만 남았나요 */
    h += '<div class="story"><h4>💡 왜 이 조합 하나만 남았나요?</h4><ul>' +
      res.story.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      (res.guidebookNote ? '<div class="qsmall" style="margin-top:6px">※ ' + esc(res.guidebookNote) + '</div>' : '') +
      '</div>';

    h += warnHtml(res.warnings);

    if (converted) h += '<div class="warn i"><b>* IEC 환산값</b>' + esc(res.table.code) + ' · ' + c.size +
      '㎟ 칸은 KS C IEC 60364-5-52 원표를 40℃로 환산한 값입니다. 인쇄본 KEC핸드북과 ±1A 차이가 날 수 있습니다.</div>';
    if (res.tt) h += '<div class="warn i"><b>TT 계통 접지저항</b>R ≤ 50V ÷ ' + res.tt.idn + 'mA = <b>' + fmt(res.tt.raMax) +
      'Ω</b> 이하 (권장 100Ω 이하)</div>';

    h += '<details class="cites"><summary>근거 보기 · ' + res.citations.length + '건</summary>' +
      res.citations.map(esc).join(' · ') + '</details>';

    h += '</div>';
    box.innerHTML = h;
  }

  function warnHtml(list) {
    if (!list || !list.length) return '';
    return list.map(function (w) {
      var cls = w.level === 'danger' ? ' d' : (w.level === 'info' || w.level === 'note' ? ' i' : '');
      return '<div class="warn' + cls + '"><b>' + esc(w.title) + '</b>' + esc(w.text) + '</div>';
    }).join('');
  }

  function renderTrace(res) {
    var box = $('#trace');
    if (!box) return;
    if (!res || !res.ok || !res.sizeTrace) {
      box.innerHTML = '<p class="hint">조건이 정해지면 크기별 탈락 사유가 여기에 남습니다.</p>';
      return;
    }
    var h = '<p class="hint">차단기 <b>' + res.inChosen + 'A</b> · <b>' + res.table.code + '</b>(' + esc(res.table.label) + ') · IZ = 기준값 × 온도 ' +
      res.chosen.iz.temp + ' × 집합 ' + res.chosen.iz.group + '</p>' +
      '<table class="tbl"><thead><tr><th>후보</th><th>기준</th><th>IZ</th><th>판정</th><th>탈락 사유</th></tr></thead><tbody>';
    res.sizeTrace.slice(0, 12).forEach(function (t) {
      var isPick = t.pass && t.size === res.chosen.size;
      h += '<tr class="' + (isPick ? 'hit' : '') + '"><td>' + t.size + '㎟' + (isPick ? ' ←' : '') + '</td>' +
        '<td>' + (t.iz ? t.iz.base + 'A' : '–') + '</td><td>' + (t.iz ? '<b>' + t.iz.value + 'A</b>' : '–') + '</td>' +
        '<td class="' + (t.pass ? 'yes' : 'no') + '">' + (isPick ? '최종' : (t.pass ? '여유' : '탈락')) + '</td>' +
        '<td class="rs">' + (t.reasons.length ? esc(t.reasons.join(' / ')) : '—') + '</td></tr>';
    });
    h += '</tbody></table><p class="hint">곱한 계수를 모두 적었습니다: ' + res.chosen.iz.base + 'A × 온도 ' + res.chosen.iz.temp +
      ' × 집합 ' + res.chosen.iz.group + ' = ' + res.chosen.iz.value + 'A</p>';
    box.innerHTML = h;
  }

  /* =====================================================================
     복사 · A4 계산서 (우리 출력본 유지 — 1장 결론·요약 / 2장 근거표)
     ===================================================================== */
  function reportText() {
    var res = lastRes;
    if (!res || !res.ok) return '조건을 확인해 주세요.';
    var c = res.chosen, inp = state, L = [];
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
    if (U.manual) L.push('※ 차단기 수동 지정 ' + res.inChosen + 'A — KEC 212.4 범위 확인 필요');
    L.push('근거: ' + res.citations.join(', '));
    if (res.guidebookNote) L.push('참고: ' + res.guidebookNote);
    L.push('면책: ' + D.DISCLAIMER);
    return L.join('\n');
  }

  function copyReport() {
    var text = reportText();
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? '복사했습니다. 카톡·문자에 붙여넣으세요.' : '복사가 막혔습니다. [전체 화면]으로 열어 다시 눌러 주세요.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(function () { toast('복사했습니다. 카톡·문자에 붙여넣으세요.'); })
        .catch(legacy);
    } else legacy();
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast') || document.createElement('div');
    t.id = 'toast'; t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, 2600);
  }

  function printReport() {
    var res = lastRes;
    if (!res || !res.ok) { toast('계산이 되면 인쇄할 수 있습니다.'); return; }
    var c = res.chosen, inp = state;
    var now = new Date().toLocaleString('ko-KR');
    var css = ''
      + '@page{size:A4;margin:14mm 13mm}'
      + '*{box-sizing:border-box}body{font-family:"Malgun Gothic","Noto Sans KR",sans-serif;color:#111;margin:0;padding-bottom:24mm;font-size:10.5pt;line-height:1.5}'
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
      + '.foot{position:fixed;bottom:0;left:0;right:0;font-size:7.5pt;color:#444;border-top:1px solid #999;padding-top:1.5mm;background:#fff;line-height:1.35}'
      + '.foot .cr{font-size:6.4pt;color:#555;margin-top:.8mm;overflow-wrap:anywhere}'
      + '.pb{page-break-before:always}.noprint{text-align:right;margin:0 0 2mm}@media print{.noprint{display:none}}';

    var html = '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>KEC 계산서 — '
      + esc(E.wireName(inp, c.size)) + ' + ' + res.inChosen + 'A</title><style>' + css + '</style></head><body>';
    html += '<div class="noprint"><button onclick="window.print()">🖨 인쇄 / PDF 저장</button></div>';
    html += '<h1>KEC 원스톱 계산서 — 전선·차단기 선정</h1>';
    html += '<div class="meta">출력 ' + esc(now) + ' · 기준: 기중 40℃ · 공사방법 ' + esc(res.table.code) + '(' + esc(res.table.label) + ') · ' +
      esc(D.CABLES[inp.cable].name) + (U.manual ? ' · 차단기 수동 지정 ' + res.inChosen + 'A' : '') + '</div>';
    html += '<div class="concl"><div class="k">최종 결론</div><div class="v">' + esc(E.wireName(inp, c.size)) + ' + ' +
      res.inChosen + 'A ' + E.breakerShort(inp.breaker) + '</div>' +
      '<div style="font-size:9.5pt">보호도체 PE ' + res.pe.size + '㎟ · ' + esc(res.conduit.label) + ' ' +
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
    html += '<div class="foot"><div>' + esc(D.DISCLAIMER) + '</div><div class="cr">' + esc(COPY_LINE) + '</div></div>';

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
    html += '<div class="foot"><div>' + esc(D.DISCLAIMER) + '</div><div class="cr">' + esc(COPY_LINE) + '</div></div>';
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
    methods.forEach(function (m) { html += '<th class="' + (m === res.table.code ? 'hi' : '') + '">' + m + '</th>'; });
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
    return html + '</tbody></table>';
  }

  /* =====================================================================
     화면 토글 · 주소 · iframe
     ===================================================================== */
  function applyBig(on) {
    document.documentElement.classList.toggle('big', !!on);
    $('#btn-big').setAttribute('aria-pressed', String(!!on));
    try { localStorage.setItem('kec-big', on ? '1' : '0'); } catch (e) {}
    setTimeout(postHeight, 60);
  }
  function applyHC(on) {
    document.documentElement.classList.toggle('hc', !!on);
    $('#btn-hc').setAttribute('aria-pressed', String(!!on));
    try { localStorage.setItem('kec-hc', on ? '1' : '0'); } catch (e) {}
    setTimeout(postHeight, 60);
  }

  function readUrl() {
    var params = new URLSearchParams(location.search);
    var tab = params.get('tab') || 'all';
    if (location.hash.indexOf('#s=') === 0) {
      try {
        var obj = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(location.hash.slice(3))))));
        Object.keys(obj).forEach(function (k) { if (k in state) state[k] = obj[k]; });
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
    all: null,
    ib: ['step1'],
    iz: ['step2', 'step3', 'step-trace'],
    vdrop: ['step4']
  };

  function applyTab(tab) {
    U.tab = tab;
    var keep = TAB_MAP[tab];
    $$('#steps .step').forEach(function (sec) {
      sec.hidden = !!(keep && keep.indexOf(sec.id) < 0);
    });
    if (keep) {
      U.step = Number((document.getElementById(keep[0]) || {}).dataset ? document.getElementById(keep[0]).dataset.step : 1);
      paint();
      var first = document.getElementById(keep[0]);
      if (first) first.classList.add('open');
    }
    document.title = (tab === 'all' ? '' : '[' + tab + '] ') + 'KEC 원스톱 계산기 — 전선·차단기 현장 판정';
    postHeight();
  }

  function goStep(n) {

    U.step = Number(n);
    paint();
    var el = document.getElementById('step' + n) || (Number(n) === 7 ? document.getElementById('step-trace') : null);
    if (el) {
      if (el.hidden) el.hidden = false;
      el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    setTimeout(postHeight, 300);
  }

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

  /* =====================================================================
     이벤트
     ===================================================================== */
  function applyPreset(name) {
    var p = E.PRESETS[name];
    if (!p) return;
    presetName = name;
    state = Object.assign(E.defaults(), p.input);
    U.useKw = false; U.manual = false; U.manualIn = null; U.step = 1;
    syncInputs();
    render();
    goStep(1);
  }

  function bind() {
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-act]');
      if (!t) return;
      var act = t.dataset.act;

      if (act === 'preset') { applyPreset(t.dataset.preset); return; }
      if (act === 'step') { goStep(t.dataset.step); return; }
      if (act === 'toresult') { var r = $('#result'); if (r) r.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }

      if (act === 'pick') {
        var key = t.dataset.key, val = t.dataset.val;
        state[key] = t.dataset.num ? Number(val) : val;
        if (key === 'phase') {
          state.phase = val;
          if (val === '1') state.system = '1P2W';
          else if (state.system === '1P2W') state.system = '3P3W';
        }
        if (key === 'breaker' && U.manual) {
          var rs = (D.BREAKERS[val] || {}).ratings || [];
          if (rs.indexOf(Number(U.manualIn)) < 0) U.manualIn = null;
        }
        render();
        return;
      }
      if (act === 'set-length') { state.length = Number(t.dataset.val); syncInputs(); render(); return; }
      if (act === 'kw') { U.kwOpen = !U.kwOpen; paint(); setTimeout(postHeight, 60); return; }
      if (act === 'use-kw') {
        if (!(num(state.kW) > 0)) { toast('먼저 기계 용량(kW)을 넣어 주세요.'); return; }
        U.useKw = true; render(); toast('kW 어림값으로 계산합니다. 명판 확인이 필요합니다.'); return;
      }
      if (act === 'use-nameplate') {
        U.useKw = false; render(); toast('명판 A로 계산합니다.'); return;
      }
      if (act === 'manual') {
        U.manual = !U.manual;
        if (U.manual && lastRes && lastRes.ok) U.manualIn = lastRes.inChosen;
        U.manualIn = U.manual ? (U.manualIn == null ? ((D.BREAKERS[state.breaker] || {}).ratings || [])[0] : U.manualIn) : null;
        render();
        return;
      }
      if (act === 'quick') {
        U.quick = t.dataset.tool;
        $$('#quick .qtab').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tool === U.quick)); });
        quickPanel(); setTimeout(postHeight, 60); return;
      }
      if (act === 'oldcolor') { U.oldColor = t.dataset.val; quickPanel(); return; }
      if (act === 'firetype') { U.fireType = t.dataset.val; quickPanel(); return; }
      if (act === 'insclass') { U.insClass = t.dataset.val; quickPanel(); return; }

      if (act === 'big') { applyBig(!document.documentElement.classList.contains('big')); return; }
      if (act === 'hc') { applyHC(!document.documentElement.classList.contains('hc')); return; }
      if (act === 'gloss') {
        var g = $('#glossary');
        if (g) { g.scrollIntoView({ block: 'center', behavior: 'smooth' }); var q = $('#gloss-q'); if (q) q.focus(); }
        return;
      }
      if (act === 'full') { openFull(); return; }
      if (act === 'copy') { copyReport(); return; }
      if (act === 'print') { printReport(); return; }
    });

    document.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t.id === 'gloss-q') { U.gloss = t.value; paintGloss(); return; }
      if (t.id === 'ins-m') { U.insVal = t.value; paintIns(); return; }
      var k = t.dataset ? t.dataset.inp : null;
      if (!k) return;
      if (k === 'manualIn') { U.manualIn = t.value === '' ? null : Number(t.value); render(); return; }
      state[k] = t.value === '' ? null : Number(t.value);
      render();
    });
    document.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.id === 'gloss-q') { U.gloss = t.value; paintGloss(); return; }
      if (t.id === 'ins-m') { U.insVal = t.value; paintIns(); return; }
      var k = t.dataset ? t.dataset.chk : null;
      if (!k) return;
      state[k] = !!t.checked;
      render();
    });

    $('#btn-big').addEventListener('click', function () { applyBig(!document.documentElement.classList.contains('big')); });
    $('#btn-hc').addEventListener('click', function () { applyHC(!document.documentElement.classList.contains('hc')); });
    $('#btn-gloss').addEventListener('click', function () {
      var g = $('#glossary');
      if (g) { g.scrollIntoView({ block: 'center', behavior: 'smooth' }); var q = $('#gloss-q'); if (q) q.focus(); }
    });
    $('#btn-full').addEventListener('click', openFull);
  }

  /* =====================================================================
     시작
     ===================================================================== */
  function boot() {
    buildSteps();
    $('#quick').innerHTML = quickHtml();
    $('#glossary').innerHTML = glossHtml();
    buildSelf();
    bind();
    var tab = readUrl();
    try {
      if (localStorage.getItem('kec-big') === '1') applyBig(true);
      if (localStorage.getItem('kec-hc') === '1') applyHC(true);
    } catch (e) {}
    syncInputs();
    render();
    quickPanel();
    paintGloss();
    applyTab(tab);
    $('#disclaimer').innerHTML = esc(D.DISCLAIMER) +
      '<div class="copy">' + esc(COPY_LINE) + '</div>';

    if (EMBEDDED) {
      $('#btn-full').style.display = 'grid';
      try { new ResizeObserver(postHeight).observe(document.body); } catch (e) {}
      try {
        new MutationObserver(postHeight).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
      } catch (e) {}
      window.addEventListener('load', postHeight);
      window.addEventListener('resize', postHeight);
      postHeight();
    }
    document.addEventListener('toggle', function () { setTimeout(postHeight, 80); }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* 검증 스크립트용 최소 API */
  window.__kec = {
    state: function () { return JSON.parse(JSON.stringify(state)); },
    set: function (patch) {
      Object.keys(patch).forEach(function (k) { state[k] = patch[k]; });
      syncInputs(); render();
    },
    result: function () { return lastRes; },
    applyPreset: applyPreset,
    printReport: printReport,
    reportText: reportText,
    selfCheck: function () { return SELF ? SELF.map(function (c) { return { n: c.n, ok: c.ok, actual: c.a }; }) : []; },
    ui: function () { return JSON.parse(JSON.stringify(U)); },
    setUi: function (patch) { Object.assign(U, patch); paint(); render(); },
    goStep: goStep
  };
})();
