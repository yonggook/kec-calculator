/* =============================================================================
 * Copyright (c) 2026 Spring 블로그 (https://unicyberdog.blogspot.com/). All Rights Reserved.
 * - 허용: 개인·현장 실무자의 무료 사용, 계산서 PDF 출력 및 결과 공유, 원 블로그 링크 공유
 * - 금지: 본 HTML/CSS/JS 소스 코드의 무단 복제, 상업적 재배포, 타 블로그·웹사이트 무단 iframe 삽입
 * - 비고: 본 도구에 인용된 KEC 규정 및 표준 수치는 관련 규정 원문을 따릅니다.
 * ========================================================================== */
/* =============================================================================
 * kec-engine.js — 계산 엔진 (화면과 무관한 순수 계산)
 * -----------------------------------------------------------------------------
 * 흐름: 부하 → IB → 후보 전선 → 허용전류 탈락 → 전압강하 탈락 → 차단기·보호협조
 *       → PE·전선관 → 대구경 현장 규칙 → 최종 1개
 *
 * 이 파일은 DOM을 만지지 않는다. 브라우저(window.KECE)와 검증 스크립트가 같은 함수를 쓴다.
 * ========================================================================== */
(function (root) {
  'use strict';

  var D = (typeof module !== 'undefined' && module.exports)
    ? require('./kec-data.js')
    : root.KECDATA;

  var EPS = 1e-9;
  function r1(v) { return Math.round(v * 10) / 10; }
  function r2(v) { return Math.round(v * 100) / 100; }

  /* ---------------------------------------------------------------- 기본값 */
  function defaults() {
    return {
      preset: 'factory',
      loadType: 'motor',        // motor | light | general
      phase: '3',               // 3 | 1
      system: '3P3W',           // 3P3W | 3P4W | 1P2W
      nameplateA: 44,
      kW: 22,
      cos: 0.85,
      eff: 0.9,
      cable: 'fcv',             // hfix | vinyl | fcv | fcv1 | vv
      place: 'wall_conduit',    // insulated_wall | wall_conduit | surface_clip | ladder_tray | ground_duct | ground_direct
      conduit: 'pvc',           // cd | pvc | metal
      ambient: 40,
      circuits: 1,
      length: 60,
      supply: 'low',            // low | high
      breaker: 'mccb_iec',      // mccb_iec | mccb_ks | mcb
      startTime: 4,
      beta: 7.2,
      delta: 5.8,
      ground: 'tn',             // tn | tt | it
      rcdmA: 30,
      thdi: 0,
      highHarmonicLoad: false,
      inCeiling: false,
      control: false
    };
  }

  var PRESETS = {
    factory: {
      label: '공장 3상 22kW 모터 펌프',
      sub: '기본값 · 44A · F-CV · 60m',
      input: {
        loadType: 'motor', phase: '3', system: '3P3W', nameplateA: 44, kW: 22,
        cable: 'fcv', place: 'wall_conduit', conduit: 'pvc', ambient: 40, circuits: 1,
        length: 60, supply: 'low', breaker: 'mccb_iec', startTime: 4, beta: 7.2, delta: 5.8,
        ground: 'tn', thdi: 0, highHarmonicLoad: false, inCeiling: false, control: false
      }
    },
    shop: {
      label: '상가 3상 시스템 에어컨',
      sub: '11kW 실외기 · 22.9A · 40m',
      input: {
        loadType: 'general', phase: '3', system: '3P3W', nameplateA: 22.9, kW: 11,
        cable: 'fcv', place: 'wall_conduit', conduit: 'pvc', ambient: 40, circuits: 1,
        length: 40, supply: 'low', breaker: 'mccb_iec', startTime: 3, beta: 6.5, delta: 5.8,
        ground: 'tn', thdi: 0, highHarmonicLoad: false, inCeiling: false, control: false
      }
    },
    outlet: {
      label: '단상 220V 콘센트·전열',
      sub: '2kW 라인 · 25m · HFIX',
      input: {
        loadType: 'light', phase: '1', system: '1P2W', nameplateA: null, kW: 2,
        cos: 1.0, eff: 1.0, cable: 'hfix', place: 'wall_conduit', conduit: 'pvc', ambient: 40,
        circuits: 1, length: 25, supply: 'low', breaker: 'mcb', startTime: null, beta: null,
        delta: null, ground: 'tn', thdi: 0, highHarmonicLoad: false, inCeiling: false, control: false
      }
    }
  };

  /* -------------------------------------------------------- 1단계 부하전류 */
  function loadCurrent(inp) {
    var out = { value: 0, source: 'nameplate', formula: '', note: '' };
    var np = parseFloat(inp.nameplateA);
    if (isFinite(np) && np > 0) {
      out.value = np;
      out.formula = '명판 정격전류 ' + np + ' A';
      return out;
    }
    var kw = parseFloat(inp.kW);
    if (!(isFinite(kw) && kw > 0)) {
      out.note = '명판 전류(A)나 kW 중 하나는 있어야 합니다.';
      out.source = 'none';
      return out;
    }
    var cos = parseFloat(inp.cos) || 0.85;
    var eff = parseFloat(inp.eff) || 0.9;
    if (inp.phase === '1') {
      out.value = r1((kw * 1000) / (220 * cos));
      out.formula = kw + 'kW × 1000 ÷ (220V × ' + cos + ') = ' + out.value + 'A';
    } else {
      out.value = r1((kw * 1000) / (Math.sqrt(3) * 380 * cos * eff));
      out.formula = kw + 'kW × 1000 ÷ (√3 × 380V × ' + cos + ' × ' + eff + ') = ' + out.value + 'A';
    }
    out.source = 'estimate';
    out.note = 'kW로 어림한 값입니다. 실제 명판 A 확인 필요';
    return out;
  }

  /* --------------------------------------- 전선 종류 × 공사방법 → 표·열 매핑 */
  function mapping(inp) {
    var cab = D.CABLES[inp.cable] || D.CABLES.fcv;
    var place = D.PLACES[inp.place] || D.PLACES.wall_conduit;
    var code = place.map[cab.coreType];

    if (!code) {
      var why = (inp.place === 'ladder_tray')
        ? '트레이에는 난연성 케이블(F-CV 등)을 쓰거나, 절연전선은 금속관·합성수지관에 넣어 포설해야 합니다.'
        : '지중 매설에는 절연전선이 아니라 케이블(F-CV·VV)을 사용합니다.';
      return { blocked: why, suggest: 'fcv' };
    }
    return {
      code: code,
      cable: inp.cable,
      coreType: cab.coreType,
      insulation: cab.insulation,
      conductors: (inp.system === '1P2W') ? 2 : 3
    };
  }

  /* ------------------------------------------ 2·3단계 허용전류 IZ (보정 포함) */
  function izOf(map, size, inp) {
    var base = D.ampacityOf(map.conductors, map.insulation, size, map.code);
    if (base == null) return null;
    var temp = D.tempFactor(map.insulation, inp.ambient);
    if (temp == null) return null;
    var layout = (inp.place === 'ladder_tray') ? 'ladder' : 'bundled';
    var group = D.groupFactor(layout, inp.circuits);
    return { base: base, temp: temp, group: group, value: r1(base * temp * group), layout: layout };
  }

  /* ----------------------------------------------------- 4단계 전압강하 */
  function voltageDrop(inp, size, ib) {
    var v = D.VDROP[inp.system] || D.VDROP['3P3W'];
    var I = (ib == null) ? inp._ib : ib;
    var L = parseFloat(inp.length) || 0;
    var e = (v.coef * L * I) / (1000 * size);
    var pct = (e / v.base) * 100;
    var lim = D.maxVdrop(inp.supply, inp.loadType, L);
    return {
      coef: v.coef, base: v.base, label: v.label, unit: v.unit, wires: v.wires,
      formula: (inp.system === '3P4W' ? "e′ = 17.8 × L × I ÷ (1000 × A)" : 'e = ' + v.coef + ' × L × I ÷ (1000 × A)'),
      e: r2(e), pct: r2(pct),
      limitBase: lim.base, extra: lim.bonus, limit: lim.total,
      extraCapped: lim.bonus >= D.VDROP_EXTRA_CAP - EPS,
      pass: pct <= lim.total + EPS
    };
  }

  /* ------------------------------------------------------- 6단계 전선관 */
  function conduitByCount(material, size, count) {
    var c = D.CONDUIT[material];
    if (!c) return null;
    var row = c.rows[size];
    if (!row) return { outOfTable: true, label: c.label, table: c.table };
    if (count < 1 || count > 10) return { outOfTable: true, label: c.label, table: c.table, count: count };
    var mm = row[count - 1];
    if (mm == null) return { outOfTable: true, label: c.label, table: c.table, count: count };
    var third = null;
    c.third.forEach(function (p) { if (p[0] === mm) third = p[1]; });
    return { mm: mm, label: c.label, short: c.short, table: c.table, thirdArea: third, count: count, mode: 'count' };
  }

  function conduitByArea(material, totalArea) {
    var c = D.CONDUIT[material];
    if (!c) return null;
    for (var i = 0; i < c.third.length; i++) {
      if (c.third[i][1] + EPS >= totalArea) {
        return {
          mm: c.third[i][0], label: c.label, short: c.short, table: c.table,
          thirdArea: c.third[i][1], totalArea: Math.round(totalArea), mode: 'area'
        };
      }
    }
    return { outOfTable: true, label: c.label, short: c.short, table: c.table, totalArea: Math.round(totalArea), mode: 'area' };
  }

  function cableOD(cable, size) {
    var key = (cable === 'fcv' || cable === 'vv') ? 'fcv3' : (cable === 'fcv1' ? 'fcv1' : null);
    if (!key) return null;
    var v = D.OD[key][size];
    return (v == null) ? null : v;
  }

  function wireCount(system) {
    var v = D.VDROP[system] || D.VDROP['3P3W'];
    return v.wires; // PE 포함
  }

  function conduitFor(inp, map, size, pe) {
    var material = inp.conduit;
    var cab = D.CABLES[inp.cable];
    if (cab.coreType === 'single') {
      var cnt = wireCount(inp.system);
      var r = conduitByCount(material, size, cnt);
      if (r) r.rule = '단심 ' + cnt + '가닥(PE 포함) · ' + (D.CONDUIT[material].table);
      return r;
    }
    var od = cableOD(inp.cable, size);
    var peOd = D.OD.hfix[pe];
    if (od == null || peOd == null) return { outOfTable: true, label: D.CONDUIT[material].label, table: D.CONDUIT[material].table };
    var area = Math.PI / 4 * (od * od + peOd * peOd);
    var res = conduitByArea(material, area);
    if (res) {
      res.rule = '케이블 외경 ' + od + '㎜(단면적 ' + Math.round(Math.PI / 4 * od * od) + '㎟) + PE 1가닥 ' + peOd +
        '㎜(' + Math.round(Math.PI / 4 * peOd * peOd) + '㎟) = ' + Math.round(area) + '㎟ ≤ 관내 1/3';
      res.cableOD = od;
      res.peOD = peOd;
    }
    return res;
  }

  /* ============================================================ 본 계산 */
  function compute(input) {
    var base = defaults();
    var inp = {};
    for (var k in base) inp[k] = base[k];
    for (var k2 in input) if (input[k2] !== undefined) inp[k2] = input[k2];

    var res = { input: inp, warnings: [], citations: [], story: [] };

    /* 1) IB */
    var ib = loadCurrent(inp);
    res.ib = ib;
    if (!(ib.value > 0)) {
      res.blocked = { reason: ib.note || '부하 전류를 알 수 없습니다.', hint: '명판 A를 넣거나 kW를 적어 주세요.' };
      return res;
    }
    inp._ib = ib.value;

    /* 2) 표 매핑 */
    var map = mapping(inp);
    if (map.blocked) {
      res.blocked = { reason: map.blocked, hint: '전선 종류를 케이블로 바꾸면 바로 계산됩니다.', suggest: map.suggest };
      return res;
    }
    var cab = D.CABLES[inp.cable];
    res.table = {
      code: map.code,
      label: D.METHOD_LABEL[map.code],
      conductors: map.conductors,
      insulation: map.insulation,
      cable: inp.cable,
      basis: '기중 40℃'
    };

    /* 3) 후보 전선 */
    var minSize = inp.control ? 1.5 : 2.5;      // KEC 231.3.1
    var cands = D.SIZES.filter(function (s) { return s + EPS >= minSize; });
    if (map.code === 'F') cands = cands.filter(function (s) { return s >= 25; }); // 표 230-1-2-11 F열은 25㎟~
    var izMap = {};
    cands.forEach(function (s) { izMap[s] = izOf(map, s, inp); });
    cands = cands.filter(function (s) { return izMap[s] != null; });
    if (!cands.length) {
      res.blocked = { reason: '이 조합의 허용전류 표가 없습니다.', hint: '전선 종류나 공사방법을 바꿔 주세요.' };
      return res;
    }
    res.minSize = minSize;

    /* 4) 현장 경고 — 전동기 기동 */
    var warn = [];
    var motorIn = null;
    var beta = parseFloat(inp.beta), delta = parseFloat(inp.delta), st = parseFloat(inp.startTime);
    var ratio = (isFinite(beta) && beta > 0) ? beta : null;
    var needDelta = false;
    if (inp.loadType === 'motor') {
      if (isFinite(st) && st >= 5) needDelta = true;
      if (ratio != null && ratio >= 8) needDelta = true;
      if (ratio != null && ratio >= 6 && ratio < 8) {
        warn.push({ code: 'START6', level: 'warn', title: '기동전류가 큽니다 (' + ratio + '배)',
          text: '전전압기동은 보통 정격의 6~8배입니다. 제조사 특성곡선(δ)을 확인하세요.' });
      }
      if (needDelta) {
        warn.push({ code: 'START8', level: 'danger', title: '제조사 특성곡선 확인 필요',
          text: (isFinite(st) && st >= 5 ? '기동시간 ' + st + '초(5초 이상) · ' : '') +
            (ratio != null && ratio >= 8 ? '기동전류 ' + ratio + '배(8배 이상) · ' : '') +
            'δ(규약동작배율)로 차단기 정격을 다시 계산해야 합니다.' });
      }
      if (ratio != null && isFinite(delta) && delta > 0) motorIn = r1(ib.value * ratio / delta);
    }

    /* 5) 차단기 후보 */
    var bset = D.BREAKERS[inp.breaker] || D.BREAKERS.mccb_iec;
    if (inp.breaker === 'mcb' && ib.value > bset.maxCurrent) {
      warn.push({ code: 'MCBLIMIT', level: 'danger', title: 'MCB 용량 초과',
        text: '주택용 MCB는 ' + bset.maxCurrent + 'A 이하·' + bset.maxVoltage + 'V 이하에 씁니다. 산업용 MCCB로 바꾸세요.' });
    }
    var floor = Math.max(ib.value, motorIn || 0);
    var candIn = bset.ratings.filter(function (r) { return r + EPS >= floor; });
    res.breakerSet = { type: inp.breaker, label: bset.label, i2Factor: bset.i2Factor };
    if (!candIn.length) {
      res.blocked = {
        reason: '부하 ' + ib.value + 'A를 받는 차단기 정격이 ' + bset.label + ' 배열에 없습니다.',
        hint: '차단기 종류를 바꾸거나 간선에서 다시 계산하세요.'
      };
      res.warnings = warn;
      return res;
    }

    /* 6) 보호협조 + 전압강하 → 최종 1개
     * (수동 지정) inp.manualIn이 그 차단기 배열의 표준 정격이면 그 값을 쓴다.
     *            없으면 지금까지처럼 자동 추천(candIn[0])만 쓴다 → 기존 결과 불변.
     *            수동 값이 KEC 범위를 벗어나면 아래 탈락·판정 로직이 그대로 잡아낸다. */
    var In = candIn[0];
    if (inp.manualIn != null && isFinite(Number(inp.manualIn)) && Number(inp.manualIn) > 0 &&
        bset.ratings.indexOf(Number(inp.manualIn)) >= 0) {
      In = Number(inp.manualIn);
    }
    var I2 = r2(In * bset.i2Factor);
    var chosen = null, sizeTrace = [];
    for (var i = 0; i < cands.length; i++) {
      var size = cands[i], iz = izMap[size];
      var vd = voltageDrop(inp, size, ib.value);
      var reasons = [];
      if (iz.value + EPS < In) reasons.push('허용전류 ' + iz.value + 'A < 차단기 ' + In + 'A');
      if (I2 > 1.45 * iz.value + EPS) reasons.push('I₂ ' + I2 + 'A > 1.45×' + iz.value + ' = ' + r2(1.45 * iz.value) + 'A');
      if (!vd.pass) reasons.push('전압강하 ' + vd.pct + '% > 허용 ' + vd.limit + '%');
      sizeTrace.push({ size: size, iz: iz, vd: vd, pass: reasons.length === 0, reasons: reasons });
      if (!chosen && reasons.length === 0) chosen = { size: size, iz: iz, vd: vd, In: In, I2: I2 };
    }
    res.sizeTrace = sizeTrace;
    if (!chosen) {
      res.blocked = {
        reason: '표에 있는 규격으로는 조건을 만족하는 조합이 없습니다.',
        hint: '거리를 줄이거나 트레이로 바꾸거나 더 굵은 규격(병렬 포설)을 검토하세요.'
      };
      res.warnings = warn;
      return res;
    }
    res.inChosen = In;
    res.I2 = I2;

    /* 7) 최소 단면적 바닥선 안내 */
    var raisedNote = null;
    D.SIZES.filter(function (s) { return s + EPS < minSize; }).forEach(function (small) {
      if (raisedNote) return;
      var izS = izOf(map, small, inp);
      if (izS && izS.value + EPS >= In && I2 <= 1.45 * izS.value + EPS && voltageDrop(inp, small, ib.value).pass) {
        raisedNote = '계산상으로는 ' + small + '㎟로도 되지만, 저압 옥내배선 최소 단면적 ' + minSize +
          '㎟ 이상 규정(KEC 231.3.1)에 따라 ' + chosen.size + '㎟로 올렸습니다.';
        warn.push({ code: 'MINSEC', level: 'note', title: '규정 최소 단면적 적용', text: raisedNote });
      }
    });
    res.raised = raisedNote;

    /* 8) 중성선·고조파 */
    var thdi = parseFloat(inp.thdi) || 0;
    if (inp.highHarmonicLoad && thdi <= 15) thdi = 20;
    res.thdi = thdi;
    var harm = D.HARMONIC.filter(function (h) { return thdi <= h.max; })[0];
    if (thdi > 15) {
      warn.push({ code: 'HARMONIC', level: 'warn', title: '제3고조파 ' + thdi + '% — 중성선 주의',
        text: '중성선은 선도체와 같거나 굵게 쓰세요. 저감계수 ' + harm.line + ' (표 H252-5-1). 33%를 넘으면 중성선 전류가 상도체보다 커집니다.' });
    } else if (inp.system === '3P4W') {
      warn.push({ code: 'NEUTRAL', level: 'info', title: '3상 4선식 중성선',
        text: '중성선은 도체 수에서 제외하고 3심과 같은 허용전류를 씁니다. LED·인버터가 많으면 한 단계 굵게 쓰세요.' });
    }

    /* 9) 이중천장 + 합성수지관 */
    if (inp.inCeiling && D.CONDUIT[inp.conduit] && D.CONDUIT[inp.conduit].plastic) {
      warn.push({ code: 'CEILING', level: 'danger', title: '이중천장(반자 속)에는 합성수지관 사용 불가',
        text: '2022.01.01 시행 조항입니다. 금속관·금속제가요전선관 또는 케이블 배선으로 바꿔야 합니다.' });
    }

    /* 10) 전압강하 100m 초과 */
    var vdChosen = voltageDrop(inp, chosen.size, ib.value);
    if (parseFloat(inp.length) > 100) {
      warn.push({ code: 'VD100', level: vdChosen.extraCapped ? 'warn' : 'info',
        title: '100m 초과 가산 적용 (허용 ' + vdChosen.limit + '%)',
        text: '초과 1m당 0.005%, 총 0.5%까지만 가산됩니다.' + (vdChosen.extraCapped ? ' 상한에 닿았으니 더 멀면 굵기를 올려야 합니다.' : '') });
    }

    /* 11) 보호도체 */
    var pe = D.peFor(chosen.size);
    var peNote = null;
    if (pe.standard !== pe.calcMin) {
      peNote = '계산 최소 ' + r1(pe.calcMin) + '㎟ → 발주 표준 규격 ' + pe.standard + '㎟로 올려 발주하세요.';
    }

    /* 12) 전선관 */
    var cond = conduitFor(inp, map, chosen.size, pe.standard);

    /* 13) 대구경 현장 규칙 */
    D.LARGE_RULES.forEach(function (rule) {
      if (chosen.size >= rule.from - EPS) {
        warn.push({ code: 'LARGE' + rule.from, level: 'info', title: '대구경(' + chosen.size + '㎟) 현장 규칙', text: rule.text });
      }
    });

    /* 14) 보호협조 판정 */
    var checks = [
      { label: 'IB ≤ In ≤ IZ', expr: ib.value + ' ≤ ' + In + ' ≤ ' + chosen.iz.value,
        pass: ib.value <= In + EPS && In <= chosen.iz.value + EPS },
      { label: 'I₂ ≤ 1.45 × IZ', expr: I2 + ' ≤ 1.45 × ' + chosen.iz.value + ' = ' + r2(1.45 * chosen.iz.value),
        pass: I2 <= 1.45 * chosen.iz.value + EPS }
    ];

    /* 15) 인용 */
    var cites = [D.CITE.overload, D.CITE.minSize, D.CITE.tempGroup, D.CITE.vdrop];
    cites.push(map.conductors === 2 ? D.CITE.amp2c : D.CITE.amp3c);
    if (map.code === 'E' || map.code === 'F') cites.push(D.CITE.tray);
    if (inp.cable === 'vv') cites.push(D.CITE.amp3c);
    cites.push(D.CITE.pe, D.CITE.conduit);
    if (inp.cable === 'hfix') cites.push('KS C 3341');
    if (inp.cable === 'vinyl') cites.push('KS C IEC 60227-3');
    if (thdi > 15) cites.push(D.CITE.neutral);
    if (inp.ground === 'tt') cites.push(D.CITE.tt);
    if (chosen.size > 95) cites.push(D.CITE.largeCert);
    if (chosen.size >= 240) cites.push(D.CITE.parallel);
    res.citations = cites.filter(function (v, i, a) { return a.indexOf(v) === i; });

    /* 16) 73A vs 72A 안내 (3·9편 사례 해설) */
    var guidebookNote = null;
    if (map.code === 'B2' && map.insulation === 'XLPE' && [6, 10, 16, 25].indexOf(chosen.size) >= 0) {
      var floor6 = { 6: 40, 10: 54, 16: 72, 25: 95 }[chosen.size];
      guidebookNote = '가이드북 표 6-6은 소수점을 버려 ' + floor6 + 'A로 1A 더 보수적입니다. 이 앱은 공식 원표 ' +
        'KEC핸드북 표 230-1-2-4 값(' + chosen.iz.base + 'A)을 씁니다.';
    }
    res.guidebookNote = guidebookNote;

    /* 17) 스토리 */
    var story = [];
    story.push('부하 ' + ib.value + 'A (' + (ib.source === 'nameplate' ? '명판' : 'kW 어림') + ') — 여기서 모든 판단이 시작됩니다.');
    if (motorIn != null) {
      story.push('차단기는 ' + ib.value + 'A보다 커야 합니다. 기동을 보면 ' + ib.value + '×' + ratio + '÷' + delta +
        ' = ' + motorIn + 'A → 표준 정격 ' + In + 'A가 필요합니다.');
    } else {
      story.push('차단기는 ' + ib.value + 'A보다 큰 표준 정격 중 가장 작은 ' + In + 'A를 고릅니다.');
    }
    var losers = sizeTrace.filter(function (t) { return !t.pass && t.size < chosen.size; });
    story.push(losers.length
      ? In + 'A를 받치려면 그보다 체력이 센 전선이어야 합니다 → ' + losers.map(function (t) { return t.size + '㎟(' + t.iz.value + 'A)'; }).join(', ') +
        ' 탈락, ' + chosen.size + '㎟(' + chosen.iz.value + 'A) 통과.'
      : In + 'A를 받치는 가장 가는 전선이 ' + chosen.size + '㎟(' + chosen.iz.value + 'A)입니다.');
    story.push(inp.length + 'm 전압강하 ' + r2(vdChosen.e) + 'V = ' + vdChosen.pct + '% (허용 ' + vdChosen.limit + '%) ' +
      (vdChosen.pass ? '통과 → 굵기를 더 올릴 이유가 없습니다.' : '초과 → 탈락.'));
    story.push('보호협조 ' + ib.value + ' ≤ ' + In + ' ≤ ' + chosen.iz.value + ', I₂ ' + I2 + ' ≤ 1.45×' +
      chosen.iz.value + ' = ' + r2(1.45 * chosen.iz.value) + ' → ' + (checks.every(function (c) { return c.pass; }) ? '합격' : '불합격'));
    story.push('결론: ' + wireName(inp, chosen.size) + ' + ' + In + 'A ' + breakerShort(inp.breaker) +
      '. 더 굵게 갈 이유도, 더 가늘게 갈 이유도 없습니다.');

    /* 18) TT */
    var tt = null;
    if (inp.ground === 'tt') {
      var ma = parseFloat(inp.rcdmA) || 30;
      tt = { idn: ma, raMax: D.TT_EARTH[ma] || Math.round(50 / (ma / 1000)), recommend: 100 };
    }

    res.ok = true;
    res.chosen = chosen;
    res.vdrop = vdChosen;
    res.checks = checks;
    res.pe = { size: pe.standard, calcMin: pe.calcMin, mainMin: pe.mainMin, note: peNote };
    res.conduit = cond;
    res.tt = tt;
    res.warnings = warn;
    res.story = story;
    res.izDetail = chosen.iz;
    return res;
  }

  function breakerShort(type) {
    return type === 'mcb' ? 'MCB' : (type === 'mccb_ks' ? 'MCCB(KS)' : 'MCCB');
  }

  function wireName(inp, size) {
    var cab = D.CABLES[inp.cable];
    if (cab.coreType === 'multi') return cab.name + ' ' + size + '㎟ / 3C';
    if (cab.coreType === 'single_cable') return cab.name + ' ' + size + '㎟';
    return (inp.cable === 'hfix' ? 'HFIX ' : '비닐 ') + size + '㎟';
  }

  function wireFullName(inp, size) {
    var cab = D.CABLES[inp.cable];
    return cab.name + ' ' + size + ' ㎟ — ' + cab.fullName;
  }

  /* 전선 단면 그림용 도체 구성 (KEC 색상) */
  function coresOf(inp) {
    if (inp.system === '1P2W') return ['L1', 'N', 'PE'];
    if (inp.system === '3P4W') return ['L1', 'L2', 'L3', 'N', 'PE'];
    return ['L1', 'L2', 'L3', 'PE'];
  }

  var API = {
    compute: compute, defaults: defaults, PRESETS: PRESETS,
    loadCurrent: loadCurrent, voltageDrop: voltageDrop, izOf: izOf,
    conduitByCount: conduitByCount, conduitByArea: conduitByArea, cableOD: cableOD,
    wireName: wireName, wireFullName: wireFullName, coresOf: coresOf, breakerShort: breakerShort,
    DATA: D
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.KECE = API;
})(typeof window !== 'undefined' ? window : globalThis);
