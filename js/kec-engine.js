// ===== [05] KEC_ENGINE: DOM 비의존 계산 엔진 (향후 js/kec-engine.js) =====
function calculateKEC(cfg) {
  const cable = KEC_DATA.cables[cfg.cable];
  const place = KEC_DATA.installPlaces[cfg.place];
  const vrule = KEC_DATA.vdropRule[cfg.phase];
  const brk = KEC_DATA.breakers[cfg.breakerType];
  const method = place.map[cable.coreType];
  const cond = vrule.loadedCond;
  const warnings = [];

  const placeDisallowed = !method
    || ((cfg.place === "ground_duct" || cfg.place === "ground_direct") && !cable.allowUnderground)
    || (cfg.place === "ladder_tray" && !cable.allowDirectTray);
  if (placeDisallowed) {
    return { valid: false, reason: `${cable.name}은(는) "${place.label}"에 직접 시공할 수 없습니다.`, fixCable: cable.trayFix || "FCV_MULTI" };
  }
  const isUnderground = cfg.place === "ground_duct" || cfg.place === "ground_direct";
  const ug20Mode = Boolean(isUnderground && cfg.ug20Mode);
  const tFactor = KEC_DATA.tempFactor(cable.insulation, Number(cfg.temp), isUnderground, ug20Mode);
  if (tFactor === null) {
    return { valid: false, reason: `PVC(70℃) 전선은 ${isUnderground ? "토양온도" : "주위온도"} ${cfg.temp}℃에서 사용할 수 없습니다. XLPE(90℃) 전선으로 바꾸세요.`, fixCable: "FCV_MULTI" };
  }
  const grpInfo = KEC_DATA.resolveGroupFactor(cfg.place, cable.coreType, cfg.layout, cfg.circuits, cfg.conduitGrouping, cfg.trayTiers);
  const gFactor = grpInfo.factor;
  const effectiveHarmonics = cfg.phase === "three4w" ? Number(cfg.harmonics) : 0;
  const hFactor = effectiveHarmonics === 20 ? 0.86 : 1.00;
  const soilRes = isUnderground && (String(cfg.soilRes) === "1.5" || String(cfg.soilRes) === "3.0") ? String(cfg.soilRes) : "2.5";
  const sFactor = KEC_DATA.soilFactor(cfg.place, soilRes);
  const totalFactor = Number((tFactor * gFactor * hFactor * sFactor).toFixed(4));

  // Load PF & Efficiency (Step 1 single source of truth; PF also feeds Step 4 impedance voltage drop)
  const pf = (Number(cfg.pf) > 0 && Number(cfg.pf) <= 1) ? Number(cfg.pf) : 0.85;
  const eff = (Number(cfg.eff) > 0 && Number(cfg.eff) <= 1) ? Number(cfg.eff) : 0.90;
  const ibMode = cfg.ibMode === "kw" ? "kw" : "amp";
  const kwInput = Math.max(0.1, Number(cfg.kw) || 0.1);
  const IB = ibMode === "kw"
    ? calcKwToAmp(kwInput, cfg.phase, pf, eff)
    : Number(cfg.ib);
  const harmThdi = effectiveHarmonics >= 50 ? 0.75 : (effectiveHarmonics >= 40 ? 0.45 : (effectiveHarmonics === 20 ? 0.33 : 0));
  const neutralIB = (cfg.phase === "three4w" && effectiveHarmonics >= 40) ? Number((3 * harmThdi * IB).toFixed(2)) : 0;
  const effectiveIB = (cfg.phase === "three4w" && effectiveHarmonics >= 50) ? neutralIB : ((cfg.phase === "three4w" && effectiveHarmonics >= 40) ? Number((neutralIB / 0.86).toFixed(2)) : IB);

  // Breaker In determination
  let startInMin = 0;
  const motorAllowed = cfg.load === "other" && cfg.motorEnable !== false;
  const sSec = motorAllowed ? Number(cfg.startSec || 0) : 0;
  const beta = motorAllowed ? Number(cfg.beta || 0) : 0;
  const delta = motorAllowed ? Number(cfg.delta || 0) : 0;
  if (sSec > 2 && beta > 0 && delta > 0) {
    startInMin = Number(((IB * beta) / delta).toFixed(2));
  }
  const minRequiredIn = Math.max(IB, startInMin, effectiveIB);
  const maxBreakerRating = brk.ratings[brk.ratings.length - 1];
  const overMaxBreaker = minRequiredIn > maxBreakerRating;
  const autoIn = brk.ratings.find(r => r >= minRequiredIn) || maxBreakerRating;
  const In = cfg.manualIn ? Number(cfg.manualIn) : autoIn;
  const I2 = Number((In * brk.i2Factor).toFixed(2));

  // Min cross-section floor (KEC 231.3.1), cumulative voltage drop, and KEC 212.5 short-circuit protection
  const minFloor = cfg.load === "control" ? 1.5 : 2.5;
  const maxVdrop = KEC_DATA.maxVdropPercent(cfg.supply, cfg.load, Number(cfg.length));
  const upVdrop = Math.max(0, Number(cfg.upVdrop) || 0);
  const vdropMode = cfg.vdropMode === "impedance" ? "impedance" : "simple";
  const sinPhi = Number(Math.sqrt(Math.max(0, 1 - pf * pf)).toFixed(4));

  const scEnable = Boolean(cfg.scEnable);
  const scMode = cfg.scMode === "tr" ? "tr" : "direct";
  const scTr = (scEnable && scMode === "tr") ? calcTransformerSc(cfg.trKva, cfg.trZ, cfg.phase) : null;
  const scIsc = scTr ? scTr.iscKA : Math.max(0.5, Number(cfg.scIsc) || 10);
  const scIcu = Math.max(1.5, Number(cfg.scIcu) || 25);
  const scTime = Math.min(5, Math.max(0.01, Number(cfg.scTime) || 0.1));
  const scK = cable.insulation === "PVC" ? 115 : 143; // KEC 212.5.5.2 · 표 212.5-1 구리 XLPE/EPR=143, PVC(≤300㎟)=115
  const scIscA = scIsc * 1000;
  const scMinSize = Number(((scIscA * Math.sqrt(scTime)) / scK).toFixed(2));
  const scIcuPass = !scEnable || (scIcu >= scIsc);
  const scVLine = isSinglePhase(cfg.phase) ? 220 : 380;
  const scPs = scTr
    ? scTr.psMVA
    : Number((((isSinglePhase(cfg.phase) ? 1 : Math.sqrt(3)) * (scVLine / 1000) * scIsc)).toFixed(2));
  const scRecIcu = scTr ? scTr.recIcu : (KEC_DATA.icuRatings.find(r => r >= scIsc) || null);

  // Parallel runs per circuit (1 = single run, 2~4 = parallel runs)
  const parN = Math.max(1, Math.round(Number(cfg.parallel) || 1));
  const ydScale = cfg.ydBranch ? (1 / Math.sqrt(3)) : 1;

  // Evaluate every standard cable size (1.5 ~ 300 mm2)
  const candidates = KEC_DATA.sizes.map(size => {
    const rawBaseA = KEC_DATA.ampacity[cond][cable.insulation][size][method];
    const baseA = (rawBaseA !== null && ug20Mode && (method === "D1" || method === "D2"))
      ? Math.round(rawBaseA / (KEC_DATA.ug20BaseDiv[cable.insulation] || 0.93))
      : rawBaseA;
    if (baseA === null) {
      return { size, baseA: null, izEach: null, parN, IZ: null, eV: null, ePct: null, totalVdPct: null, R: null, X: null, pass: false, dropReason: "표 없음 (방법 F는 25㎟~)" };
    }
    const izEach = Number((baseA * totalFactor).toFixed(2));
    const IZ = Number((izEach * parN).toFixed(2));
    const imp = KEC_DATA.getImpedance(cable.insulation, size);
    const branchIB = Number((IB * ydScale).toFixed(2));
    const branchEffIB = Number((effectiveIB * ydScale).toFixed(2));
    const branchIn = Number((In * ydScale).toFixed(2));
    const branchI2 = Number((I2 * ydScale).toFixed(2));
    const eV = vdropMode === "impedance"
      ? Number(((vrule.k * branchIB * Number(cfg.length) * (imp.R * pf + imp.X * sinPhi)) / (1000 * parN)).toFixed(2))
      : Number(((vrule.coeff * Number(cfg.length) * branchIB) / (1000 * size * parN)).toFixed(2));
    const ePct = Number(((eV / vrule.baseV) * 100).toFixed(2));
    const totalVdPct = Number((ePct + upVdrop).toFixed(2));
    const condFloor = size >= minFloor;
    const condAmpIB = IZ >= branchEffIB;
    const condCo1 = branchEffIB <= branchIn && branchIn <= IZ;
    const condCo2 = branchI2 <= Number((1.45 * IZ).toFixed(2));
    const condVd = totalVdPct <= maxVdrop;
    const condScThermal = !scEnable || ((scK * size * parN) * (scK * size * parN) >= (scIscA * scIscA * scTime));
    const availTier = wireSizeState(cfg.cable, size);
    const condAvail = availTier !== "blocked";

    const reasons = [];
    if (!condAvail) reasons.push(getWireAvailMsg(cfg.cable, size, "blocked"));
    if (!condFloor) reasons.push(`최소단면적 미달(${minFloor}㎟ 규정)`);
    if (!condAmpIB) reasons.push(`허용전류 부족(IZ ${IZ}A < ${branchEffIB}A)`);
    else if (!condCo1) reasons.push(branchIn < branchEffIB ? `차단기(${branchIn}A) < 기준전류(${branchEffIB}A)` : `보호협조 탈락(IZ ${IZ}A < In ${branchIn}A)`);
    if (!condCo2) reasons.push(`규약동작 탈락(I2 ${branchI2}A > 1.45×IZ ${(1.45*IZ).toFixed(1)}A)`);
    if (!condVd) reasons.push(upVdrop > 0 ? `누적 전압 강하 초과(${ePct}+${upVdrop}=${totalVdPct}% > ${maxVdrop}%)` : `전압 강하 초과(${ePct}% > ${maxVdrop}%)`);
    if (!condScThermal) reasons.push(`단락 내열 부족(최소 ${scMinSize}㎟ · k=${scK})`);

    return {
      size, baseA, izEach, parN, IZ, eV, ePct, totalVdPct, R: imp.R, X: imp.X,
      condFloor, condAmpIB, condCo1, condCo2, condVd, condScThermal,
      availTier, condAvail,
      pass: reasons.length === 0,
      dropReason: reasons.join(" · ")
    };
  });

  // Pick surviving smallest cable (or manualSize if user tests one)
  const autoPick = candidates.find(c => c.pass) || null;
  const maxCand = candidates[candidates.length - 1] || null;
  const firstElecPass = candidates.find(c => c.baseA !== null && c.condFloor && c.condAmpIB && c.condCo1 && c.condCo2 && c.condVd && c.condScThermal) || null;
  let failCause = "";
  let blockedReqSize = null;
  if (!autoPick) {
    if (In < IB) failCause = "breaker_low";
    else if (firstElecPass && firstElecPass.availTier === "blocked") {
      failCause = "wire_blocked";
      blockedReqSize = firstElecPass.size;
    } else if (maxCand && maxCand.baseA !== null && maxCand.condAmpIB && maxCand.condCo1 && maxCand.condCo2 && !maxCand.condVd) failCause = "vdrop_only";
    else if (maxCand && maxCand.baseA !== null && maxCand.condAmpIB && maxCand.condCo1 && maxCand.condCo2 && maxCand.condVd && !maxCand.condScThermal) failCause = "sc_only";
    else failCause = "amp_over";
  }
  // 병렬 포설 참고 추천 (단일 300㎟ 초과 시 2~6조 동일 굵기 병렬 검토 — 미시판 차단 굵기 제외)
  let parallelRec = null;
  if (!autoPick && In >= IB) {
    const validCands = candidates.filter(c => c.baseA !== null && c.IZ !== null && c.size >= 16 && c.availTier !== "blocked");
    outerPar:
    for (let n = 2; n <= 6; n++) {
      for (const c of validCands) {
        const izTot = c.IZ * n;
        const ok1 = In <= izTot + 1e-6;
        const ok2 = I2 <= 1.45 * izTot + 1e-6;
        const okVd = c.ePct === null || ((c.ePct / n) + upVdrop) <= maxVdrop + 1e-6;
        const okSc = !scEnable || (c.size * n >= scMinSize - 1e-6);
        if (ok1 && ok2 && okVd && okSc) {
          parallelRec = {
            n,
            size: c.size,
            izEach: c.IZ,
            izTotal: Number(izTot.toFixed(1)),
            ePct: c.ePct !== null ? Number((c.ePct / n).toFixed(2)) : null
          };
          break outerPar;
        }
      }
    }
  }

  const isManualIn = Boolean(cfg.manualIn);
  const isManualSize = Boolean(cfg.manualSize);
  const isManual = isManualIn || isManualSize;
  const selected = isManualSize
    ? (candidates.find(c => c.size === Number(cfg.manualSize)) || autoPick)
    : autoPick;

  // Guardrail 3: Oversized accidental-tap detection (>= 2 steps above autoPick)
  let oversizedSteps = 0;
  let oversizedWarning = false;
  if (isManualSize && autoPick && selected && selected.pass) {
    const autoIdx = KEC_DATA.sizes.indexOf(autoPick.size);
    const selIdx = KEC_DATA.sizes.indexOf(selected.size);
    if (autoIdx >= 0 && selIdx - autoIdx >= 2) {
      oversizedSteps = selIdx - autoIdx;
      oversizedWarning = true;
    }
  }

  // Warnings
  const normConduitKey = KEC_DATA.normalizeConduitKey(cfg.conduit);
  const conduitObj = KEC_DATA.conduits[normConduitKey] || KEC_DATA.conduits.G;
  const isLongRun = Number(cfg.length) > 4;
  if (cfg.ceiling && conduitObj.isResin && (cfg.place === "wall_conduit" || cfg.place === "insulated_wall")) {
    if (isLongRun) {
      warnings.push({ type: "err", msg: `이중 천장(반자 속)에는 합성수지관(${conduitObj.optLabel})을 시설할 수 없습니다. 배선 길이가 4m를 넘으므로 천장 배관 표준인 나사없는 전선관(E)이나 케이블트레이로 바꾸세요.`, fix: "steel_e", fixes: ["steel_e", "ladder_tray"] });
    } else {
      warnings.push({ type: "err", msg: `이중 천장(반자 속)에는 합성수지관(${conduitObj.optLabel})을 시설할 수 없습니다. 현장 보편 규격인 후렉시블(1종 가요관)이나 나사없는 전선관(E)으로 바꾸세요.`, fix: "flex1" });
    }
  }
  if ((cfg.place === "wall_conduit" || cfg.place === "insulated_wall") && conduitObj.undergroundOnly) {
    const recIndoor = (cfg.ceiling && isLongRun) ? "E" : getRecommendedConduit(cfg.place, cfg.ceiling);
    const recLabel = KEC_DATA.conduits[recIndoor].optLabel;
    const recFix = recIndoor === "E" ? "steel_e" : (recIndoor === "FLEX1" ? "flex1" : "hi_ve");
    warnings.push({ type: "err", msg: `ELP관(FEP)은 지중 관로식 매설 전용 규격입니다. 옥내 배관은 현장 보편 규격인 ${recLabel} 등으로 바꾸세요.`, fix: recFix });
  }
  if (cfg.place === "insulated_wall" && normConduitKey === "CD") {
    if (cfg.ceiling) {
      const recIns = isLongRun ? "E" : "FLEX1";
      const recLabel = KEC_DATA.conduits[recIns].optLabel;
      warnings.push({ type: "err", msg: `일반 CD관은 콘크리트 직접 매입 전용이므로 단열벽·이중 천장 배관에 시설할 수 없습니다. 현장 보편 규격인 ${recLabel} 등으로 바꾸세요.`, fix: recIns === "E" ? "steel_e" : "flex1" });
    } else {
      warnings.push({ type: "err", msg: `일반 CD관은 콘크리트 직접 매입 전용이므로 단열벽 속 배관에 시설할 수 없습니다. 현장 보편 규격인 HI관(HI-VE)이나 난연 CD관(PF)으로 바꾸세요.`, fix: "hi_ve", fixes: ["hi_ve", "pf"] });
    }
  }
  if (cfg.place === "ground_duct" && !["ELP", "HI_VE", "G"].includes(normConduitKey)) {
    warnings.push({ type: "err", msg: `${conduitObj.optLabel}은(는) 지중 관로(D1)에 시설할 수 없습니다. 지중 표준 배관인 ELP관(FEP)으로 바꾸세요.`, fix: "elp" });
  }
  if (normConduitKey === "FLEX1" && (cfg.place === "wall_conduit" || cfg.place === "insulated_wall")) {
    warnings.push({ type: "info", msg: "1종 금속제 가요전선관 안내: 1종 금속제 가요전선관은 전개·점검 가능 은폐장소 및 기계적 충격 우려가 없는 이중 천장·은폐장소에 허용됩니다. 습기·물기 장소는 비닐피복 1종(또는 2종)을 사용하고, 관 길이 4m 초과 시 2.5㎟ 이상 나연동선을 전 구간 삽입·양단 접속하세요." });
  }
  if (cfg.place === "ladder_tray" && !cable.flameRetardant) {
    const fixKey = cable.trayFix || "FCV_MULTI";
    const fixName = KEC_DATA.cables[fixKey] ? KEC_DATA.cables[fixKey].shortName : "F-CV/TFR-CV";
    warnings.push({
      type: "err",
      msg: `${cable.name}은(는) 비난연 케이블이므로 케이블트레이(${method})에 직접 포설할 수 없습니다. 난연성 케이블(${fixName} 등)로 전환하세요.`,
      fix: "tray_fr",
      fixTarget: fixKey
    });
  }
  if (effectiveHarmonics === 20) {
    warnings.push({
      type: "info",
      msg: "제3고조파(15~33%) 적용: 허용전류를 86%만 인정했습니다. 중성선은 상선과 같거나 굵게 쓰세요."
    });
  } else if (effectiveHarmonics >= 40) {
    warnings.push({
      type: "info",
      msg: `제3고조파 ${effectiveHarmonics >= 50 ? "45% 초과(THDi 75% 보수)" : "33~45%(THDi 45% 상한)"} 반영 완료: 3상 4선식 중성선 전류 기준(${effectiveHarmonics >= 50 ? "I_N=2.25×IB" : "I_N/0.86=1.57×IB"} → ${effectiveIB}A)으로 전선 굵기를 자동 선정했습니다 (중성선 축소 불가).`
    });
    if (effectiveIB > In) {
      warnings.push({
        type: "warn",
        fix: "raise_in_neutral",
        msg: `제3고조파 ${effectiveHarmonics >= 50 ? "45% 초과" : "33~45%"}로 중성선 등가전류(${effectiveIB}A)가 차단기 정격(${In}A)을 초과합니다. 4극 차단기(중성극 검출) 사용 시 정상 운전 중 트립될 수 있으므로 차단기 상향 또는 중성선 보호 방식을 확인하세요.`
      });
    }
  }
  if (sSec >= 5 || (beta >= 8 && IB > 0)) {
    warnings.push({ type: "warn", msg: "기동이 길거나(5초 이상) 기동전류가 큰(8배 이상) 전동기입니다. 차단기 제조사 동작배율(δ)을 꼭 확인하세요." });
  } else if (beta >= 7) {
    warnings.push({ type: "warn", msg: `기동전류가 정격의 ${beta}배입니다. 기동 중 차단기가 떨어지지 않는지 차단기 제조사 특성곡선을 확인하세요.` });
  }
  if (isUnderground && sFactor < 1) {
    warnings.push({ type: "info", msg: `매우 건조한 토양(열저항률 3.0 K·m/W) 보정 적용 완료: ${method} 토양 열저항률 보정계수 ×${sFactor.toFixed(2)}를 반영했습니다.` });
  } else if (isUnderground && sFactor > 1) {
    warnings.push({ type: "info", msg: `습윤 토양(열저항률 1.5 K·m/W) 상향 보정 적용 완료: ${method} 토양 열저항률 보정계수 ×${sFactor.toFixed(2)}를 반영했습니다 (현장 실측·확인 조건).` });
  }
  if (grpInfo.outOfTable && !grpInfo.singleTrayOutOfRange) {
    warnings.push({
      type: "warn",
      msg: `회로 수(${Math.max(1, Number(cfg.circuits) || 1)}회로)가 ${grpInfo.tableShort} 기준표 최대 열(${grpInfo.maxCount}회로)을 초과해 표 끝단 값(${gFactor.toFixed(2)})으로 적용되었습니다. 다회로 발열을 고려해 회로 분산이나 상세 열계산을 확인하세요.`
    });
  }
  if (isUnderground && Number(cfg.circuits) >= 2) {
    if (grpInfo.isSharedGroundDuctFallback) {
      warnings.push({ type: "info", msg: `지중 관로 1관 ${cfg.circuits}회로 입선(D1): 관로군 이격 기준 대신 보수적 관내 묶음 감소계수(×${gFactor.toFixed(2)})를 자동 적용했습니다.` });
    } else {
      warnings.push({ type: "info", msg: `지중 다회로 집합감소계수 적용 완료: ${grpInfo.shortLabel} · ${cfg.circuits}회로(×${gFactor.toFixed(2)}) — 수평 1단 포설, 토양열저항률 ${soilRes} K·m/W, 순이격거리(외피/관 외벽 간격) 기준입니다.` });
    }
    if (cfg.place === "ground_duct" && !grpInfo.isSharedGroundDuctFallback && cable.coreType === "single_cable" && ["G","C","E"].includes(normConduitKey)) {
      warnings.push({ type: "warn", msg: "단심 케이블을 땅속 관로에 따로 넣을 때는 ELP·HI관 같은 비금속 관을 써야 합니다. 금속관에 1가닥씩 넣으면 열이 많이 발생합니다." });
    }
  }
  if (Number(cfg.length) > 200) {
    warnings.push({ type: "warn", msg: `배선 길이 ${cfg.length}m: 100m 초과 전압 강하 가산은 상한 0.5%에서 멈춥니다(현재 허용 ${maxVdrop}%).` });
  }
  if (cfg.breakerType === "mcb" && (minRequiredIn > 125 || In > 125)) {
    warnings.push({ type: "err", msg: "주택용 MCB 정격 범위는 380V 이하 · 125A 이하입니다. 산업용 MCCB로 전환하세요.", fix: "mccb" });
  }
  if (startInMin > 0 && In < startInMin && !(cfg.breakerType === "mcb" && minRequiredIn > 125)) {
    const motorAction = overMaxBreaker
      ? `차단기 최대 정격(${maxBreakerRating}A)을 초과하므로 회로를 분할하거나 Y-Δ·인버터 기동 또는 기중차단기(ACB)를 검토하세요.`
      : `${cfg.breakerType === "mcb" ? "산업용 MCCB로 전환하거나 " : ""}차단기 정격을 상향하세요.`;
    warnings.push({
      type: "err",
      msg: `선정된 차단기(${In}A)가 전동기 직입기동 최소 정격(${startInMin}A)보다 작아 기동 시 차단기가 떨어집니다. ${motorAction}`,
      fix: cfg.breakerType === "mcb" ? "mccb" : "raise_in_motor",
      fixes: cfg.breakerType === "mcb" ? ["mccb", "raise_in_motor", "motor_yd", "motor_vfd"] : ["raise_in_motor", "motor_yd", "motor_vfd"]
    });
  }
  if (scEnable) {
      if (!scIcuPass) {
      warnings.push({ type: "err", msg: `차단기 용량(${scIcu}kA)이 단락전류(${scIsc}kA)보다 작습니다. 용량이 더 큰 차단기를 쓰거나, 위쪽 메인 차단기와 함께 보호되는 조합(제조사 백업 표 확인)을 쓰세요.`, fix: "raise_icu" });
    }
    if (cfg.breakerType === "mcb" && scIsc > 10) {
      warnings.push({ type: "warn", msg: `주택용 MCB는 보통 6~10 kA까지 차단합니다. 단락전류(${scIsc}kA)가 10 kA를 넘으므로 산업용 MCCB로 바꾸거나, 위쪽 메인 차단기 백업 조합을 확인하세요.`, fix: "mccb" });
    }
    if (scTime < 0.1) {
      warnings.push({ type: "warn", msg: `단락 차단시간이 0.1초 미만(${scTime}초)입니다. 차단기 제조사 자료에서 단락 에너지(I²t)가 전선 허용치 이내인지 확인하세요.` });
    }
  }
  if (upVdrop >= maxVdrop) {
    warnings.push({ type: "err", msg: `전단(간선) 기발생 전압 강하(${upVdrop}%)가 이미 허용 한계(${maxVdrop}%) 이상입니다. 간선 굵기 상향 또는 분전반 구성을 먼저 재검토하세요.` });
  }

  let pe = null, conduitRec = null, floorRaised = false;
  if (selected && selected.size && selected.baseA !== null) {
    pe = KEC_DATA.peMinSize(selected.size * parN, true, Boolean(cfg.peUnprot));
    if (pe.floorRaised) {
      warnings.push({ type: "info", msg: pe.unprotectedPE
        ? `별도 포설 보호도체(PE) 최소 굵기 적용: 상도체 ${selected.size}㎟이나 기계적 보호 없는 단독 노출 포설로 PE 최소 4㎟를 적용했습니다.`
        : `별도 포설 보호도체(PE) 최소 굵기 적용: 상도체 ${selected.size}㎟이나 기계적 보호 시 PE 최소 2.5㎟(비보호 단독 포설 시 4㎟, 다심케이블 내장 심선 시 ${selected.size}㎟ 가능)를 적용했습니다.` });
    }
    if (pe.over300) {
      warnings.push({ type: "warn", msg: `보호도체(PE) 계산 최소 단면적(${pe.calcMin}㎟)이 표준 규격(300㎟)을 초과합니다. PE 다조 병렬 또는 단락 열적검토(KEC 142.3.2)를 별도 수행하세요.` });
    }
    const calcOnlyMin = candidates.find(c => c.baseA !== null && c.condAmpIB && c.condCo1 && c.condCo2 && c.condVd);
    if (calcOnlyMin && calcOnlyMin.size < minFloor && selected.size === minFloor) floorRaised = true;

    if (vdropMode === "impedance") {
      warnings.push({ type: "info", msg: `전압 강하 일반식(역률 ${pf.toFixed(2)}) 적용: 전선 저항과 리액턴스 대표값 기준이며, 최종 설계 시 제조사 카탈로그 값을 확인하세요.` });
    } else if (selected.size >= 70) {
      warnings.push({ type: "warn", msg: "70㎟ 이상 굵은 전선은 간략식 오차가 커지므로 일반식(임피던스) 전압 강하로 확인하는 것을 권장합니다.", fix: "impedance" });
    }
    if (selected.size > 95) warnings.push({ type: "warn", msg: "95㎟ 초과 전선은 KC·KS 인증마크가 없으면 제조사 시험성적서 원본을 검사 시 확인해야 합니다." });
    if (selected.size >= 240) warnings.push({ type: "warn", fix: "parallel2", msg: "240㎟ 이상은 굴곡·포설이 어려우므로 동일 규격·동일 길이 병렬 포설(4가닥 이상은 버스덕트)을 함께 검토하세요." });

    // Conduit / installation method calculation (conduit 1/3 rule only for conduit/duct places; non-conduit shows method & OD ref)
    const isConduitPlace = cfg.place === "wall_conduit" || cfg.place === "insulated_wall";
    const isGroundDuct = cfg.place === "ground_duct";
    const usesConduit = isConduitPlace || isGroundDuct;
    const circN = Math.max(1, Number(cfg.circuits) || 1);
    const isMetalDuct = cfg.place === "metal_duct";
    const isSharedConduit = usesConduit && circN >= 2 && cfg.conduitGrouping === "shared";
    const isSeparateMultiConduit = usesConduit && circN >= 2 && !isSharedConduit;
    const isSharedEnclosure = isSharedConduit || (isMetalDuct && circN >= 2);
    const peOD = KEC_DATA.wireOD.single[pe.std] || 10;
    const peInConduit = !pe.unprotectedPE;
    const peArea = peInConduit ? (Math.PI * (peOD / 2) ** 2) : 0;
    let wireArea = 0, wireDesc = "", wiresCount = vrule.wiresWithPE, cableOD = 0;
    const areaBreakdown = [];
    const ydMult = cfg.ydBranch ? 2 : 1;
    const resolveMultiCableOD = (cKey, mKey, sz, fallbackExtra) => {
      const customGrp = cKey === "VCT_MULTI" ? KEC_DATA.wireOD.vct : (cKey === "PNCT_MULTI" ? KEC_DATA.wireOD.pnct : null);
      if (customGrp && customGrp[mKey] && customGrp[mKey][sz] != null) return Number(customGrp[mKey][sz].toFixed(1));
      if (customGrp) {
        const baseVal = KEC_DATA.wireOD[mKey] && KEC_DATA.wireOD[mKey][sz];
        if (baseVal != null) {
          const extra = sz < 4 ? (cKey === "PNCT_MULTI" ? 1.7 : (mKey === "multi4" ? 0 : 0.5)) : (cKey === "PNCT_MULTI" ? (mKey === "multi4" ? 11.8 : 10.6) : 6.5);
          return Number((baseVal + extra).toFixed(1));
        }
      }
      return Number((((KEC_DATA.wireOD[mKey] && KEC_DATA.wireOD[mKey][sz]) || 30) + (fallbackExtra || 0)).toFixed(1));
    };
    if (cable.coreType === "multi") {
      const mKey = cfg.ydBranch ? "multi3" : (cfg.phase === "three4w" ? "multi4" : "multi3");
      const cOD = resolveMultiCableOD(cfg.cable, mKey, selected.size, cable.odExtra);
      cableOD = cOD;
      const cnt = (isSharedEnclosure ? circN : 1) * ydMult;
      const oneCableA = Number((Math.PI * (cOD / 2) ** 2).toFixed(1));
      areaBreakdown.push({ name: `${cable.name} (${selected.size}㎟ ${cfg.ydBranch ? "3심 · Y-Δ 2조" : "다심"})`, od: cOD, oneArea: oneCableA, count: cnt, unit: "본", subArea: Number((cnt * Math.PI * (cOD / 2) ** 2).toFixed(1)) });
      if (peInConduit) areaBreakdown.push({ name: `보호도체 PE (${pe.over300 ? "300㎟ 초과 · 별도 병렬 검토" : `${pe.std}㎟`})`, od: Number(peOD.toFixed(1)), oneArea: Number(peArea.toFixed(1)), count: 1, unit: "가닥", subArea: Number(peArea.toFixed(1)) });
      else areaBreakdown.push({ name: `보호도체 PE (${pe.over300 ? "300㎟ 초과 · 별도 병렬 검토" : `${pe.std}㎟`} · 관 밖 단독노출)`, od: Number(peOD.toFixed(1)), oneArea: Number((Math.PI * (peOD / 2) ** 2).toFixed(1)), count: 0, unit: "가닥", subArea: 0 });
      wireArea = cnt * Math.PI * (cOD / 2) ** 2 + peArea;
      if (!peInConduit) {
        wireDesc = `${cable.name} ${cnt}본(외경 약 ${cOD}mm${cfg.ydBranch ? " · Y-Δ 2조" : ""}) · 접지선 ${pe.std}㎟ 1가닥은 관 밖 단독 포설`;
      } else {
        wireDesc = (usesConduit || isMetalDuct)
          ? (isSharedEnclosure
            ? `${cable.name} ${cnt}본(외경 약 ${cOD}mm${cfg.ydBranch ? " · Y-Δ 2조" : ""}) + 공통 PE 1가닥`
            : `${cable.name} ${cnt}본(외경 약 ${cOD}mm${cfg.ydBranch ? " · Y-Δ 2조" : ""}) + 별도 PE 1가닥`)
          : `${cable.name} ${cfg.ydBranch ? `${cnt}본` : ""}(외경 약 ${cOD}mm${Math.max(cnt, parN) > 1 ? ` ×${Math.max(cnt, parN)}조, 합계 폭 약 ${Number((cOD * Math.max(cnt, parN)).toFixed(1))}mm` : ""}) + 별도 PE ${pe.over300 ? "300㎟ 초과 (별도 병렬 검토)" : `${pe.std}㎟`}`;
      }
      wiresCount = cnt + (peInConduit ? 1 : 0);
    } else {
      const odMap = cable.coreType === "single_cable" ? KEC_DATA.wireOD.singleCable : KEC_DATA.wireOD.single;
      const sOD = Number(((odMap[selected.size] || 10) + (cable.odExtra || 0)).toFixed(1));
      cableOD = sOD;
      const powerPerCircuit = cfg.ydBranch ? 6 : (vrule.wiresWithPE - 1);
      const totalPowerCnt = isSharedEnclosure ? powerPerCircuit * circN : powerPerCircuit;
      wiresCount = totalPowerCnt + (peInConduit ? 1 : 0);
      const oneSingleA = Number((Math.PI * (sOD / 2) ** 2).toFixed(1));
      areaBreakdown.push({ name: `${cable.name} (${selected.size}㎟ ${cable.coreType === "single_cable" ? "단심 케이블" : "단심"}${cfg.ydBranch ? " · Y-Δ 6선" : ""})`, od: sOD, oneArea: oneSingleA, count: totalPowerCnt, unit: "가닥", subArea: Number((totalPowerCnt * Math.PI * (sOD / 2) ** 2).toFixed(1)) });
      if (peInConduit) areaBreakdown.push({ name: `보호도체 PE (${pe.over300 ? "300㎟ 초과 · 별도 병렬 검토" : `${pe.std}㎟`})`, od: Number(peOD.toFixed(1)), oneArea: Number(peArea.toFixed(1)), count: 1, unit: "가닥", subArea: Number(peArea.toFixed(1)) });
      else areaBreakdown.push({ name: `보호도체 PE (${pe.over300 ? "300㎟ 초과 · 별도 병렬 검토" : `${pe.std}㎟`} · 관 밖 단독노출)`, od: Number(peOD.toFixed(1)), oneArea: Number((Math.PI * (peOD / 2) ** 2).toFixed(1)), count: 0, unit: "가닥", subArea: 0 });
      wireArea = totalPowerCnt * Math.PI * (sOD / 2) ** 2 + peArea;
      const corePrefix = cable.coreType === "single_cable" ? "단심 케이블" : "단심";
      if (!peInConduit) {
        wireDesc = `${corePrefix} 관내 전력 ${totalPowerCnt}가닥${cfg.ydBranch ? "(Y-Δ 6선)" : ""} · 접지선 ${pe.std}㎟ 1가닥은 관 밖 단독 포설`;
      } else {
        wireDesc = (usesConduit || isMetalDuct)
          ? (isSharedEnclosure
            ? `${corePrefix} 총 ${wiresCount}가닥 (${circN}회로 전력 ${totalPowerCnt}${cfg.ydBranch ? " · Y-Δ" : ""} + 공통 PE 1)`
            : `${corePrefix} 총 ${wiresCount}가닥 (전력 ${powerPerCircuit}${cfg.ydBranch ? " · Y-Δ 6선" : ""} + PE 1)`)
          : `${corePrefix} ${powerPerCircuit}가닥(외경 약 ${sOD}mm${cfg.ydBranch ? " · Y-Δ 6선" : ""}) + PE ${pe.over300 ? "300㎟ 초과 (별도 병렬 검토)" : `${pe.std}㎟`}`;
      }
    }
    const isMixedActive = Boolean(isSharedConduit && !isGroundDuct && cfg.mixedEnable && Number(cfg.mixedCount) > 0);
    if (isMixedActive) {
      const mSz = Number(cfg.mixedSize) || 4;
      const mCnt = Math.max(1, Math.round(Number(cfg.mixedCount) || 1));
      const mOD = cable.coreType === "multi"
        ? resolveMultiCableOD(cfg.cable, cfg.phase === "three4w" ? "multi4" : "multi3", mSz, cable.odExtra)
        : Number((((cable.coreType === "single_cable" ? KEC_DATA.wireOD.singleCable : KEC_DATA.wireOD.single)[mSz] || 10) + (cable.odExtra || 0)).toFixed(1));
      const oneMixA = Number((Math.PI * (mOD / 2) ** 2).toFixed(1));
      areaBreakdown.push({ name: `혼합 이종전선 (${mSz}㎟)`, od: mOD, oneArea: oneMixA, count: mCnt, unit: cable.coreType === "multi" ? "본" : "가닥", subArea: Number((mCnt * Math.PI * (mOD / 2) ** 2).toFixed(1)) });
      wireArea += mCnt * Math.PI * (mOD / 2) ** 2;
      wiresCount += mCnt;
      wireDesc += ` + 이종 ${mSz}㎟ ${mCnt}${cable.coreType === "multi" ? "본" : "가닥"}(외경 약 ${mOD}mm)`;
    }
    const fillLimitPct = 33.3;
    const reqArea = wireArea * 3;
    const cList = conduitObj.sizes;
    const cPickArea = cList.find(c => Math.PI * (c.id / 2) ** 2 >= reqArea) || null;
    // 450/750V 절연전선(HFIX·비닐·KIV)은 면적 계산과 KEC 시공 가이드북 굵기 선정표(표 7-4·7-5·7-7·7-8) 중 더 큰 안전측 관경을 항상 적용
    let cPickGuide = null, guideTableName = "", guideApplied = false, guideExceeded = false;
    const guideTblKey = normConduitKey === "FLEX1" ? "FLEX2" : normConduitKey;
    const guideTbl = (usesConduit && !isMixedActive && cable.coreType === "single") ? KEC_DATA.conduitGuideTables[guideTblKey] : null;
    if (guideTbl && guideTbl.rows[selected.size] && wiresCount >= 1 && wiresCount <= 10) {
      const gCode = guideTbl.rows[selected.size][wiresCount - 1];
      guideTableName = guideTbl.tableName;
      if (gCode) {
        if (normConduitKey === "FLEX1") {
          const refFlex2 = KEC_DATA.conduits.FLEX2.sizes.find(c => c.code === gCode);
          cPickGuide = refFlex2 ? (cList.find(c => c.id >= refFlex2.id) || null) : null;
        } else {
          cPickGuide = cList.find(c => c.code === gCode) || null;
        }
      } else {
        guideExceeded = true;
      }
    }
    let cPick = cPickArea;
    if (cPickArea && cPickGuide && cPickGuide.id > cPickArea.id) {
      cPick = cPickGuide;
      guideApplied = true;
    }
    if (usesConduit && !cPick) {
      const altCondKey = isGroundDuct ? "ELP" : (cfg.ceiling ? "E" : "HI_VE");
      const altCondObj = KEC_DATA.conduits[altCondKey];
      const altCondCand = (normConduitKey !== altCondKey && altCondObj)
        ? altCondObj.sizes.find(c => Math.PI * (c.id / 2) ** 2 >= reqArea)
        : null;
      const altCondFits = Boolean(altCondCand && (isGroundDuct || cfg.ceiling || !altCondCand.od || Number(altCondCand.od) < 38));
      const altFixKey = isGroundDuct ? "elp" : (cfg.ceiling ? "steel_e" : "hi_ve");
      const fixList = [];
      if (altCondFits) fixList.push(altFixKey);
      if (isSharedConduit) fixList.push("separate_conduit");
      if (isConduitPlace) fixList.push("ladder_tray");
      const altDesc = altCondFits
        ? `${altCondObj.optLabel}이나 ${isConduitPlace ? "트레이·덕트" : "지중 관로 분할(병렬 관로)"}${isSharedConduit ? ", 또는 1관 1회로 분리 시공" : ""}으로 변경하세요.`
        : `단일 전선관 허용 범위를 초과하므로 ${isConduitPlace ? "트레이·금속덕트 노출 배선" : "지중 관로(ELP관) 분할"}${isSharedConduit ? " 또는 1관 1회로 분리·" : "이나 "}병렬 포설로 전환하세요.`;
      warnings.push({
        type: "err",
        msg: `${conduitObj.optLabel}의 최대 규격으로도 전선 총단면적(${wireArea.toFixed(1)}㎟ · ${fillLimitPct}% 기준 필요 ${reqArea.toFixed(1)}㎟)을 수용할 수 없습니다. ${altDesc}`,
        fix: fixList[0] || "",
        fixes: fixList
      });
    } else if (guideExceeded) {
      warnings.push({
        type: "warn",
        msg: `${selected.size}㎟ ${wiresCount}본은 ${conduitObj.fieldTitle} 표준 선정 최대 규격을 초과합니다. 상위 관종 또는 1관 1회로 분리를 검토하세요.`
      });
    }
    const pipeArea = cPick ? Math.PI * (cPick.id / 2) ** 2 : 0;
    const fillPct = cPick && pipeArea > 0 ? Number(((wireArea / pipeArea) * 100).toFixed(1)) : null;
    const groupingMode = isSharedConduit ? "shared" : (isSeparateMultiConduit ? "separate" : "single");
    const groupingLabel = isSharedConduit
      ? (isMixedActive ? `1관 ${circN}회로 + 이종 굵기 혼합 입선 (33.3% 이하 기준)` : `1관 ${circN}회로 입선 (동일 규격·공통 PE 1가닥)`)
      : (isSeparateMultiConduit ? `1관 1회로 기준 (관 ${circN}개 나란히)` : "");
    const mixedSizeNote = "";
    // KEC 232.31.2 금속덕트 표준 규격 — 최소 강판 두께(1.2~2.3mm)를 제외한 내부 유효 단면적 기준 (점유율 20% 이하)
    const metalDuctSizes = [
      { label: "100×50", area: 4646 }, { label: "100×100", area: 9526 },
      { label: "150×100", area: 14406 }, { label: "200×100", area: 19050 },
      { label: "300×100", area: 28730 }, { label: "400×100", area: 38016 },
      { label: "500×100", area: 47616 }, { label: "600×100", area: 56801 }
    ];
    const ductLimitPct = cfg.load === "control" ? 50 : 20;
    const ductReqArea = wireArea / (ductLimitPct / 100);
    const ductPick = isMetalDuct ? (metalDuctSizes.find(d => d.area >= ductReqArea) || null) : null;
    const ductFillPct = ductPick ? Number(((wireArea / ductPick.area) * 100).toFixed(1)) : null;
    if (isMetalDuct && !ductPick) {
      warnings.push({
        type: "err",
        msg: `전선 총단면적(${wireArea.toFixed(1)}㎟ · 점유 한계 ${ductLimitPct}% 기준 필요 ${ductReqArea.toFixed(1)}㎟)이 표준 금속덕트 최대 규격(600×100mm)을 초과합니다. 케이블트레이로 전환하거나 회로를 분산해 시공하세요.`,
        fix: "ladder_tray"
      });
    }
    if (isSharedConduit && circN >= 4) {
      const shFixes = isGroundDuct ? ["separate_conduit"] : ["separate_conduit", "ladder_tray"];
      warnings.push({
        type: "warn",
        msg: `전선관 하나에 ${circN}회로를 한꺼번에 넣으면 입선 시 피복이 벗겨지거나 막혀 시공과 유지보수가 매우 어렵습니다. 1관 1회로로 나누거나 ${isGroundDuct ? "관로를 분리해" : "케이블트레이로"} 시공하세요.`,
        fix: shFixes[0],
        fixes: shFixes
      });
    }
    if (isConduitPlace && isSeparateMultiConduit && circN >= 6) {
      warnings.push({
        type: "warn",
        msg: `벽이나 슬래브 속에 전선관 ${circN}개를 나란히 묻으면 배관 간격(30mm 이상) 확보가 어렵고 콘크리트 구조체 강도가 약해질 수 있습니다. 노출 배관이나 케이블트레이 시공을 검토하세요.`,
        fix: "ladder_tray"
      });
    }
    if (isConduitPlace && Number(cfg.length) >= 50) {
      warnings.push({
        type: "warn",
        msg: `옥내 전선관 길이가 ${cfg.length}m로 길어 한 번에 입선하기 어렵습니다. 30m 이내 또는 굴곡 3개소마다 중간 풀박스(접속함)를 설치해 입선하세요.`
      });
    } else if (isConduitPlace && Number(cfg.length) > 30) {
      warnings.push({
        type: "info",
        msg: `옥내 전선관 길이가 ${cfg.length}m입니다. 원활한 입선을 위해 30m 이내 또는 굴곡 3개소마다 중간 풀박스(접속함) 설치를 확인하세요.`
      });
    }
    if (isConduitPlace && cPick && cPick.od) {
      const cOd = Number(cPick.od);
      const minThick = Math.ceil(cOd * 3);
      const cleanPipeName = cPick.fieldLabel.replace(/\s*\([^)]*\)/g, "").trim();
      if (cOd >= 38) {
        const embFixes = isSharedConduit ? ["separate_conduit", "ladder_tray"] : ["ladder_tray"];
        warnings.push({
          type: "warn",
          msg: `선정된 ${cleanPipeName}은 바깥지름이 ${cOd}mm로 굵어 일반 벽이나 천장 슬래브 속에 묻어 시공하기 어렵습니다. 벽·슬래브 두께가 ${minThick}mm 이상이면서 감리 승인을 받은 경우가 아니라면, ${isSharedConduit ? "전선관을 1관 1회로로 나누거나 " : ""}케이블트레이 등 노출 배선으로 시공하세요.`,
          fix: embFixes[0] || "",
          fixes: embFixes
        });
      } else if (cOd >= 31) {
        warnings.push({
          type: "info",
          msg: `선정된 ${cleanPipeName}은 바깥지름이 ${cOd}mm입니다. 120mm 이상 콘크리트 벽이나 두꺼운 벽돌벽(1.0B)에는 매입할 수 있지만, 얇은 벽돌벽(0.5B, 90mm)에는 벽 두께가 부족해 매입할 수 없으니 노출 시공을 확인하세요.`
        });
      }
    }
    const nonConduitMap = {
      ladder_tray:   { spec: "전선관 미사용 · 트레이 포설", shortSpec: "트레이 포설", guideTitle: "케이블트레이 시공 기준 (KEC 232.41)" },
      metal_duct:    { spec: ductPick ? `금속덕트 ${ductPick.label}mm` : "대형 금속덕트 · 트레이 검토", shortSpec: ductPick ? `금속덕트 ${ductPick.label}` : "금속덕트 (대형)", guideTitle: "금속덕트 시공 기준 (KEC 232.31)" },
      surface_clip:  { spec: "전선관 미사용 · 직접 고정",   shortSpec: "직접 고정",   guideTitle: "케이블 직접 고정 시공 기준 (KEC 232.51)" },
      ground_direct: { spec: "전선관 미사용 · 지중 직접 매설", shortSpec: "지중 직접 매설", guideTitle: "지중 직접 매설 시공 기준 (KEC 334.1)" }
    };
    const ncInfo = nonConduitMap[cfg.place] || null;
    conduitRec = {
      usesConduit,
      isGroundDuct,
      isMetalDuct,
      ductLimitPct,
      isMixedActive,
      fillLimitPct,
      conduitKey: normConduitKey,
      areaBreakdown,
      isSharedConduit,
      isSeparateMultiConduit,
      peInConduit,
      conduitType: conduitObj,
      cableOD,
      minOd15x: Number((cableOD * 1.5).toFixed(1)),
      pickCode: usesConduit && cPick ? cPick.code : null,
      spec: usesConduit
        ? (cPick ? cPick.fieldLabel : "덕트 또는 트레이 시공 권장 (관경 초과)")
        : (ncInfo ? ncInfo.spec : "전선관 미사용"),
      shortSpec: usesConduit ? (cPick ? cPick.fieldLabel : "관경 초과") : (ncInfo ? ncInfo.shortSpec : "전선관 미사용"),
      stdSpec: usesConduit && cPick ? `${conduitObj.standard} ${cPick.stdLabel}` : (isMetalDuct && ductPick ? `KEC 232.31 · ${ductPick.label}mm` : ""),
      areaPickSpec: usesConduit && cPickArea ? cPickArea.fieldLabel : "",
      guidePickSpec: usesConduit && cPickGuide ? cPickGuide.fieldLabel : "",
      guideTableName,
      guideApplied,
      guideTitle: ncInfo ? ncInfo.guideTitle : "",
      specID: usesConduit && cPick ? cPick.id : null,
      specOD: usesConduit && cPick ? cPick.od : null,
      embedCheck: (() => {
        if (!isConduitPlace || !cPick || !cPick.od) return null;
        const od = Number(cPick.od);
        const minThick = Math.ceil(od * 3);
        const level = od >= 38 ? "warn" : (od >= 31 ? "info" : "ok");
        return { level, od, minThick, is36Plus: od >= 38, is28Class: od >= 31 && od < 38 };
      })(),
      pipeArea: isMetalDuct && ductPick ? ductPick.area : Number(pipeArea.toFixed(0)),
      fillPct: isMetalDuct ? ductFillPct : fillPct,
      wireDesc,
      fillRule: usesConduit ? conduitObj.fillRuleText : (isMetalDuct ? `덕트 내부 단면적 ${ductLimitPct}% 이하${ductLimitPct === 50 ? " (제어·전송 전용 예외)" : ""} (KEC 232.31)` : "전선관 미사용"),
      wiresCount,
      wireArea: Number(wireArea.toFixed(1)),
      reqArea: isMetalDuct ? Number(ductReqArea.toFixed(1)) : Number(reqArea.toFixed(1)),
      groupingMode: usesConduit ? groupingMode : "none",
      groupingLabel: usesConduit ? groupingLabel : "",
      mixedSizeNote: usesConduit ? mixedSizeNote : "",
      circuitsInPipe: isSharedConduit ? circN : 1
    };
  }

  const ampTable = KEC_DATA.getAmpacityTableInfo(cable, cond, method);
  const calcPass = Boolean(selected && selected.pass);
  const tnLoop = KEC_DATA.getTnLoopLimit(cfg.phase, cfg.breakerType, cfg.mcbCurve || "C", In);
  // Real-world KESCO / Field Foreman core guardrails
  if (cfg.cable === "KIV" && Number(cfg.length) >= 15) {
    warnings.push({
      type: "warn",
      msg: `선택한 KIV 전선은 분전반·제어반 내부 결선용이므로 ${cfg.length}m 건물 고정 배선에 쓰면 검사에서 지적될 수 있습니다. 일반 옥내 배관용 전선(HFIX 등)으로 바꾸세요.`,
      fix: "hfix"
    });
  } else if ((cfg.cable === "VCT_MULTI" || cfg.cable === "PNCT_MULTI") && Number(cfg.length) >= 15) {
    warnings.push({
      type: "warn",
      msg: `선택한 ${cable.shortName || cable.name}은 이동식 기기 접속용 케이블이므로 ${cfg.length}m 건물 고정 배선에 쓰면 검사에서 지적될 수 있습니다. 고정 배선용 전력 케이블(F-CV 등)로 바꾸세요.`,
      fix: "fcv_multi"
    });
  }
  if (conduitRec && conduitRec.usesConduit && normConduitKey === "FLEX1" && Number(cfg.length) > 4) {
    const flexLongIsBig = Boolean(selected && selected.size >= 50);
    const flexLongFix = flexLongIsBig ? "ladder_tray" : (cfg.ceiling ? "steel_e" : "hi_ve");
    const flexLongRecText = flexLongIsBig
      ? "길이가 길고 전선이 굵은 구간은 케이블트레이나 금속덕트 시공을 권장합니다."
      : (cfg.ceiling
          ? "길이가 긴 천장 구간은 나사없는 전선관(E)이나 박강 전선관(C) 사용을 권장합니다."
          : "길이가 긴 매립 구간은 HI관(HI-VE) 사용을 권장합니다.");
    warnings.push({
      type: "warn",
      msg: `1종 후렉시블(가요전선관)을 ${cfg.length}m(4m 초과)로 시공할 때는 접지 연결을 위해 2.5㎟ 이상 나연동선을 관 전체에 넣어 양끝을 연결해야 합니다. ${flexLongRecText}`,
      fix: flexLongFix
    });
  }
  if (conduitRec && conduitRec.usesConduit && (normConduitKey === "FLEX1" || normConduitKey === "FLEX2") && selected && selected.size >= 50) {
    warnings.push({
      type: "warn",
      msg: `선정된 전선(${selected.size}㎟)이 굵어 후렉시블 관에 길게 입선하기 어렵습니다. 기기 말단의 짧은 접속 구간이 아니라면 케이블트레이나 금속덕트로 시공하세요.`,
      fix: "ladder_tray"
    });
  }
  if (cfg.sys === "TN" && !(cfg.useElb || Number(cfg.rcd) > 0) && tnLoop && tnLoop.zsMax !== null && tnLoop.zsMax <= 0.05) {
    warnings.push({
      type: "warn",
      fix: "rcd100",
      msg: `차단기 용량이 커서(${In}A) 누전 시 0.4초 안에 떨어지려면 회로 전체 저항을 ${tnLoop.zsMax} Ω 이하로 맞춰야 합니다. 현장 선로 저항만으로도 이 값을 넘기 쉬우므로 누전차단기(ELCB)나 지락보호장치(GR) 설치를 함께 검토하세요.`
    });
  }
  if (cfg.load === "control" && IB > 20) {
    warnings.push({
      type: "warn",
      msg: `제어 회로로 선택되어 있지만 부하전류가 ${IB}A로 동력·간선급 용량입니다. 동력이나 일반 전력 회로라면 제어 회로 예외가 오적용되지 않도록 일반 전력으로 전환하세요.`,
      fix: "load_general"
    });
  }
  if (cfg.place === "ground_direct") {
    warnings.push({
      type: "warn",
      msg: "땅속 직접 매설은 차량·중량물 구간 1.0m 이상, 일반 구간 0.6m 이상 깊이로 묻고, 트로프나 견고한 보호판으로 방호해야 합니다. 추후 유지보수를 위해 지중 관로(ELP관) 시공을 권장합니다.",
      fix: "ground_duct"
    });
  }
  if (cfg.sys === "TT" && cfg.load !== "control" && In <= 32 && Number(cfg.rcd) > 30) {
    warnings.push({
      type: "warn",
      msg: `TT 계통의 32A 이하 일반·조명 분기회로는 인체 감전 보호를 위해 30mA 고감도 누전차단기 사용이 기준입니다. 현재 ${cfg.rcd}mA로 설정되어 있으므로 30mA로 바꾸는 것을 권장합니다.`,
      fix: "rcd_30"
    });
  }
  const hasErrWarning = warnings.some(w => w.type === "err");
  const hasWarnWarning = warnings.some(w => w.type === "warn");
  const pass = calcPass && !hasErrWarning;
  const status = !pass ? "fail" : ((hasWarnWarning || oversizedWarning) ? "conditional" : "pass");

  const sc = {
    enable: scEnable,
    mode: scMode,
    tr: scTr,
    isc: scIsc,
    icu: scIcu,
    time: scTime,
    k: scK,
    ps: scPs,
    recIcu: scRecIcu,
    minSize: scMinSize,
    icuPass: scIcuPass,
    thermalPass: !scEnable || Boolean(selected && selected.condScThermal),
    pass: !scEnable || (scIcuPass && Boolean(selected && selected.condScThermal))
  };

  return {
    valid: true, cfg, cable, place, vrule, brk, method, cond, overMaxBreaker, maxBreakerRating, isManualIn, failCause, maxCand, parallelRec,
    isUnderground, ug20Mode, soilRes, sFactor, tFactor, gFactor, grpInfo, hFactor, totalFactor, IB, effectiveIB, ibMode, kwInput,
    startInMin, autoIn, In, I2, minFloor, maxVdrop, upVdrop, vdropMode, pf, eff, sinPhi,
    sc,
    candidates, autoPick, selected, pe, conduitRec, floorRaised, warnings,
    isManual, isManualIn, isManualSize, oversizedSteps, oversizedWarning,
    ampTable, calcPass, hasErrWarning, hasWarnWarning, pass, status,
    wireBlocked: Boolean((selected && selected.availTier === "blocked") || failCause === "wire_blocked"),
    wireOrder: Boolean(selected && selected.availTier === "order"),
    blockedReqSize: (selected && selected.availTier === "blocked") ? selected.size : blockedReqSize,
    orderReqSize: (selected && selected.availTier === "order") ? selected.size : null,
    tnLoop,
    ttLimit: KEC_DATA.ttEarthLimit[Number(cfg.rcd)] || 1667
  };
}

// ============================================================================
// v2.75 ENGINE BRIDGE (UI state <-> calculateKEC + 2-Gate + Physical-Distance)
// ============================================================================
let LAST_RES = null;

function mapLoadToEngine(load) {
  if (load === "light") return "lighting";
  if (load === "ctrl") return "control";
  return "other";
}

function mapSoilToEngine(soil) {
  if (soil === "wet") return "1.5";
  if (soil === "dry") return "3.0";
  return "2.5";
}

function mapCableToEngine(cab) {
  return (KEC_DATA && KEC_DATA.cables && KEC_DATA.cables[cab]) ? cab : "FCV_MULTI";
}

const _SC_UP_X_KM = 0.096; // 한국 60Hz 저압 케이블 공통 리액턴스 (0.08 × 60/50)
const _SC_UP_SIZES = [2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];
function calcScUpstream(phase, scMode, trKva, trZ, directIsc, upOpen, feeders) {
  const is1pMain = isSinglePhase(phase);
  const is3p3w = phase === "three3w";
  const trObj = scMode === "tr" ? calcTransformerSc(trKva, trZ, phase) : null;
  const startKa = trObj ? trObj.iscKA : Math.max(0.5, Number(directIsc) || 10);
  const validFeeders = (upOpen && Array.isArray(feeders) && feeders.length > 0) ? feeders.slice(0, 2) : [];
  if (!validFeeders.length) {
    return { active: false, startKa, finalKa: startKa, rawFinalKa: startKa, stepKas: [], used1p: false, segs: [], startMode: scMode };
  }
  const vp = is1pMain ? 220 : (380 / Math.sqrt(3));
  const z0 = (vp / (startKa * 1000)) * 1000; // mOhm
  const r0 = z0 / Math.sqrt(17); // X/R = 4
  const x0 = r0 * 4;
  let rAcc = r0, xAcc = x0;
  let locked1p = is1pMain;
  let used1p = false;
  const stepKas = [];
  const segs = [];
  for (let i = 0; i < validFeeders.length; i++) {
    const f = validFeeders[i] || {};
    const segPhase = is3p3w ? "3p" : ((locked1p || f.phase === "1p") ? "1p" : "3p");
    if (segPhase === "1p") { locked1p = true; used1p = true; }
    const sq = KEC_DATA.wireR20[Number(f.sq)] ? Number(f.sq) : 50;
    const runs = Math.min(4, Math.max(1, Math.round(Number(f.runs) || 1)));
    const len = Math.min(500, Math.max(0, Number(f.len) || 0));
    const mult = segPhase === "1p" ? 2 : 1;
    const rKm = KEC_DATA.wireR20[sq] || 0.387;
    const rPrev = rAcc, xPrev = xAcc;
    const dR = (rKm / runs) * len * mult;
    const dX = (_SC_UP_X_KM / runs) * len * mult;
    rAcc += dR;
    xAcc += dX;
    const zAcc = Math.hypot(rAcc, xAcc);
    const ka = zAcc > 0 ? (vp / zAcc) : startKa;
    const kaRound = Number(ka.toFixed(2));
    stepKas.push(kaRound);
    segs.push({
      idx: i + 2, phase: segPhase, sq, runs, len, mult, rKm,
      rPrev, xPrev, dR, dX, rAcc, xAcc, zAcc, ka: kaRound
    });
  }
  const rawFinalKa = stepKas.length ? stepKas[stepKas.length - 1] : startKa;
  const finalKa = Number(Math.max(0.5, rawFinalKa).toFixed(2));
  return {
    active: true, is1pMain, is3p3w, vp, trObj,
    startKa, startA: Math.round(startKa * 1000),
    z0, r0, x0,
    finalKa, rawFinalKa, stepKas, used1p, segs, startMode: scMode
  };
}
function getCurrentScUpstream() {
  const scOn = Boolean(document.getElementById("chkSc") && document.getElementById("chkSc").checked);
  const trKva = Number(document.getElementById("inpTrKva")?.value) || 500;
  const trZ = Number(document.getElementById("inpTrZ")?.value) || 4.0;
  const directIsc = Number(document.getElementById("inpIsc")?.value) || 10;
  return calcScUpstream(st.phase, st.scMode, trKva, trZ, directIsc, scOn && Boolean(st.scUpOpen), st.scUpFeeders);
}
function fmtScKaLabel(v) {
  return (v < 1 ? v.toFixed(2) : v.toFixed(1)) + " kA";
}

let LAST_CLAMP_NOTES = [];
let BLUR_CLAMP_NOTES = [];
function clampInputNum(rawVal, min, max, fallback, label, unit, notes) {
  if (rawVal === "" || rawVal === null || rawVal === undefined) return fallback;
  const n = Number(rawVal);
  if (!Number.isFinite(n)) {
    if (notes) notes.push(`${label} 입력값이 숫자가 아니어서 기본값(${fallback}${unit})으로 보정되었습니다.`);
    return fallback;
  }
  if (n < min) {
    if (notes) notes.push(`${label} 입력값(${n}${unit})이 허용 하한(${min}${unit}) 미만이라 ${min}${unit}으로 보정되었습니다.`);
    return min;
  }
  if (n > max) {
    if (notes) notes.push(`${label} 입력값(${n}${unit})이 허용 상한(${max}${unit})을 초과해 ${max}${unit}으로 보정되었습니다.`);
    return max;
  }
  return n;
}

function buildCfgFromUI() {
  const _clampNotes = [];
  LAST_CLAMP_NOTES = _clampNotes;
  const isUg = st.zone === "ug";
  const motorOn = st.load === "motor";
  const scOn = document.getElementById("chkSc").checked;
  const peOn = document.getElementById("chkPeUnprot").checked;
  const parOn = document.getElementById("chkParallel").checked;
  const mixOn = document.getElementById("chkMixed").checked;
  const ceilOn = document.getElementById("chkCeil").checked;
  const ug20On = Boolean(document.getElementById("chkUg20")?.checked);

  const _capUnit = st.capMode === "hp" ? "HP" : (st.capMode === "kva" ? "kVA" : (st.capMode === "amp" ? "A" : "kW"));
  const capVal = clampInputNum(st.cap, 0.1, 10000, 0.1, "부하 용량", _capUnit, _clampNotes);
  const ibMode = st.capMode === "amp" ? "amp" : "kw";
  const kwInput = st.capMode === "hp"
    ? capVal * 0.746
    : (st.capMode === "kva" ? capVal * (Number(document.getElementById("selPf").value) || 0.85) : capVal);

  const rawCirc = Math.max(1, Number(st.circuits) || 1);
  const parN = parOn ? Math.max(2, Number(st.parallel) || 2) : 1;
  const effectiveCircuits = parOn ? (rawCirc === 1 ? parN : rawCirc + parN - 1) : rawCirc;

  const startSec = motorOn
    ? (st.motorMode === "dol" ? (st.dolDuty === "heavy" ? 10 : 3) : (st.motorMode === "yd" ? 3 : 0))
    : 0;
  const motorBeta = !motorOn ? 0
    : (st.motorMode === "dol" ? (st.dolDuty === "heavy" ? 7.0 : 6.0) : (st.motorMode === "yd" ? 2.5 : 0));
  const motorDelta = !motorOn ? 0
    : (st.motorMode === "dol" ? (st.dolDuty === "heavy" ? 3.5 : 4.5) : (st.motorMode === "yd" ? 4.5 : 0));
  const ydBranch = Boolean(motorOn && st.motorMode === "yd" && st.ydSec === "branch");

  return {
    phase: st.phase,
    load: mapLoadToEngine(st.load),
    ibMode: ibMode,
    ib: st.capMode === "amp" ? capVal : 0,
    kw: kwInput,
    harmonics: (() => {
      const pfCur = Number(document.getElementById("selPf").value) || 0.85;
      const linearMotorOrHeater = (st.load === "power" && pfCur === 1) || (motorOn && (st.motorMode === "dol" || st.motorMode === "yd"));
      const showH = st.phase === "three4w" && st.load !== "ctrl" && !linearMotorOrHeater;
      return showH ? (Number(document.getElementById("selHarm").value) || 0) : 0;
    })(),
    cable: mapCableToEngine(st.cable),
    place: st.route,
    conduit: st.conduit || (isUg ? "ELP" : "HI_VE"),
    ceiling: !isUg && ceilOn,
    temp: Number(st.temp) || (isUg ? 25 : 40),
    circuits: effectiveCircuits,
    parallel: parN,
    layout: LAYOUT_OPTS[st.route] ? (st.layout || LAYOUT_OPTS[st.route][0][0]) : "bundled",
    trayTiers: Number(st.tiers) || 1,
    conduitGrouping: st.cg === "separate" ? "separate" : "shared",
    mixedEnable: mixOn,
    mixedSize: Number(document.getElementById("selMixedSize").value) || 4,
    mixedCount: Math.round(clampInputNum(document.getElementById("inpMixedCount").value, 1, 30, 2, "혼합 입선 추가 가닥", "가닥", mixOn ? _clampNotes : null)),
    soilRes: mapSoilToEngine(st.soil),
    ug20Mode: isUg,
    supply: st.supply,
    length: clampInputNum(st.len, 1, 1000, 1, "전선 길이", "m", _clampNotes),
    upVdrop: clampInputNum(document.getElementById("inpUpVd").value, 0, 10, 0, "전단 전압 강하", "%", _clampNotes),
    vdropMode: st.vdMode === "impedance" ? "impedance" : "simple",
    pf: Number(document.getElementById("selPf").value) || 0.85,
    eff: ((st.load === "power" || st.load === "motor") && (st.capMode === "kw" || st.capMode === "hp")) ? (Number(document.getElementById("selEff").value) || (st.load === "motor" ? 0.90 : 1.00)) : 1.00,
    breakerType: st.breaker,
    manualIn: st.manualIn ? Number(st.manualIn) : "",
    mcbCurve: st.curve || "C",
    motorEnable: motorOn,
    startSec: startSec,
    beta: motorBeta,
    delta: motorDelta,
    ydBranch: ydBranch,
    sys: st.sys,
    rcd: st.sys === "TN" ? Number(st.rcd || 0) : (st.sys === "TT" ? Math.max(15, Number(st.rcd || 30)) : 0),
    useElb: (st.sys === "TT") || (st.sys === "TN" && Number(st.rcd || 0) > 0),
    peUnprot: peOn,
    manualSize: st.manualSize ? Number(st.manualSize) : "",
    scEnable: scOn,
    scMode: (scOn && getCurrentScUpstream().active) ? "direct" : (st.scMode === "direct" ? "direct" : "tr"),
    scIsc: (scOn && getCurrentScUpstream().active) ? getCurrentScUpstream().finalKa : clampInputNum(document.getElementById("inpIsc").value, 0.5, 200, 10, "예상 단락전류", "kA", (scOn && st.scMode === "direct") ? _clampNotes : null),
    scIcu: clampInputNum(document.getElementById("inpScIcu").value, 1.5, 200, 25, "차단용량", "kA", scOn ? _clampNotes : null),
    scTime: clampInputNum(document.getElementById("inpScTime").value, 0.01, 5, 0.1, "단락 차단시간", "초", scOn ? _clampNotes : null),
    trKva: clampInputNum(document.getElementById("inpTrKva").value, 10, 10000, 500, "변압기 용량", "kVA", (scOn && st.scMode !== "direct" && !getCurrentScUpstream().active) ? _clampNotes : null),
    trZ: clampInputNum(document.getElementById("inpTrZ").value, 1.0, 20, 4.0, "변압기 %Z", "%", (scOn && st.scMode !== "direct" && !getCurrentScUpstream().active) ? _clampNotes : null)
  };
}

function fmtFactor(x) {
  return (typeof x === "number" && isFinite(x)) ? x.toFixed(2) : "1.00";
}

function formatWireSpec(cabKey, cabShort, sz, phase, parOn, parN, ydBranch) {
  const s = (sz !== null && sz !== undefined && sz !== "") ? String(sz) : "-";
  const baseCores = phase === "three4w" ? 4 : (phase === "single2w" ? 2 : 3);
  const mult = parOn ? Math.max(2, Number(parN) || 2) : 1;
  const isMulti = /_MULTI$/.test(String(cabKey || ""));
  const isSingleCab = /_SINGLE$/.test(String(cabKey || ""));
  if (isMulti) {
    const coreCnt = ydBranch ? 3 : baseCores;
    const sets = ydBranch ? (2 * mult) : mult;
    return `${cabShort} ${coreCnt}C×${s}㎟${sets > 1 ? ` ×${sets}조` : ""}`;
  }
  const totalStrands = (ydBranch ? 6 : baseCores) * mult;
  if (isSingleCab) {
    return `${cabShort} 1C×${s}㎟ ×${totalStrands}`;
  }
  return `${cabShort} ${s}㎟ ×${totalStrands}`;
}

function getCalcFailHint(res) {
  if (!res || !res.valid) {
    const r = String((res && res.reason) || "");
    if (r.includes("PVC") || r.includes("65℃")) return "고온 PVC 불가 → F-CV(90℃) 변경";
    if (r.includes("온도")) return "온도 범위 초과 → 온도·케이블 변경";
    if (r.includes("단락")) return "단락 조건 초과 → 차단용량·%Z 확인";
    return r ? r.slice(0, 44) : "온도·전선·경로 조건을 확인하세요";
  }
  const _reqIbSum = (res.effectiveIB && res.effectiveIB > res.IB) ? res.effectiveIB : res.IB;
  if (st.manualIn && Number(st.manualIn) < _reqIbSum) return (res.effectiveIB && res.effectiveIB > res.IB) ? "수동 차단기 < 중성선 등가전류 → 차단기 자동 복원" : "수동 차단기 < 부하 → 차단기 자동 복원";
  if (res.failCause === "wire_blocked" || res.wireBlocked) {
    const reqSz = res.blockedReqSize || (res.selected && res.selected.size) || "";
    const cabObj = KEC_DATA.cables[st.cable];
    const cabNm = (cabObj && (cabObj.shortName || cabObj.name)) || st.cable;
    return reqSz
      ? `${cabNm} ${reqSz}㎟는 국내 미시판 → 대안 버튼에서 선택`
      : `${cabNm} 해당 규격은 국내 미시판 → 대안 버튼에서 선택`;
  }
  if (st.manualSize && !res.calcPass) return "수동 전선 부족 → 전선 자동 복원";
  if (res.failCause === "breaker_low") {
    return st.breaker === "mcb" ? "MCB 정격 초과 → MCCB(KS) 변경" : "차단기 최대 정격 초과 → 회로 분할";
  }
  const _upVdH = Math.max(0, Number(document.getElementById("inpUpVd")?.value) || 0);
  if (res.maxVdrop != null && _upVdH >= Number(res.maxVdrop)) return "전단 전압 강하가 허용 한도 이상 → 전단 강하 0% 확인";
  if (res.failCause === "vdrop_only") return "300㎟ 전압 강하 초과 → 전선 길이 단축·3상/병렬 검토";
  if (res.failCause === "sc_only") return "300㎟ 단락내열 부족 → 차단시간 단축·병렬";
  if (!res.calcPass) {
    const parOn = document.getElementById("chkParallel").checked;
    const parN = Number(st.parallel) || 2;
    const specCur = typeof getWireSpec === "function" ? getWireSpec(st.cable) : null;
    if (specCur && specCur.block_from_sq != null) return "제어·소용량 케이블 한계 초과 → F-CV 전환·트레이/회로 분할";
    if (!parOn) return "300㎟ 용량 초과 → 2병렬·트레이 전환";
    if (parN < 4) return `${parN}병렬 300㎟ 초과 → ${parN + 1}병렬·용량 분할`;
    return "4병렬 300㎟ 초과 → 용량 분할 필요";
  }
  return "";
}

// [SSOT] 차단기 현실 스펙 명칭 통일 (In≤400A ELB · MCB≤63A RCBO · 초과 MCCB+ZCT·GFR) & 한국어 조사 자동화
function getBreakerDisplay(breaker, curve, In, elbOn, rcd, shortCurve) {
  const cTag = shortCurve ? `(${curve || "C"})` : `(${curve || "C"}형)`;
  const inNum = Number(In || 0);
  const rcdVal = Number(rcd || 0);
  if (!elbOn) {
    const name = breaker === "mcb" ? `MCB${cTag}` : (breaker === "mccb_iec" ? "MCCB(IEC)" : "MCCB(KS)");
    return { name, isElb: false, isZctGfr: false, rcdTxt: "" };
  }
  if (breaker === "mcb") {
    if (!inNum || inNum <= 63) {
      return { name: `RCBO${cTag}`, isElb: true, isZctGfr: false, rcdTxt: rcdVal > 0 ? `${rcdVal}mA` : "" };
    }
    return { name: `MCB${cTag} + ZCT·GFR`, isElb: false, isZctGfr: true, rcdTxt: rcdVal > 0 ? `${rcdVal}mA` : "" };
  }
  if (!inNum || inNum <= 400) {
    const name = breaker === "mccb_iec" ? "ELB(IEC)" : "ELB(KS)";
    return { name, isElb: true, isZctGfr: false, rcdTxt: rcdVal > 0 ? `${rcdVal}mA` : "" };
  }
  const name = breaker === "mccb_iec" ? "MCCB(IEC) + ZCT·GFR" : "MCCB(KS) + ZCT·GFR";
  return { name, isElb: false, isZctGfr: true, rcdTxt: rcdVal > 0 ? `${rcdVal}mA` : "" };
}
function koJosa(text, pair) {
  const clean = String(text || "")
    .replace(/<[^>]+>/g, "")
    .replace(/\(([^)]*[가-힣][^)]*)\)\s*$/g, "$1").replace(/\s*\([^)]*\)\s*$/g, "")
    .trim();
  const [withB, noB] = pair.split("/");
  if (!clean) return noB;
  if (clean.endsWith("㎟") || clean.endsWith("mm²") || clean.endsWith("mm") || clean.endsWith("kW") || clean.endsWith("kVA") || clean.endsWith("mA") || clean.endsWith("kA") || clean.endsWith("℃") || clean.endsWith("Ω") || clean.endsWith("%")) {
    const hasBatchim = clean.endsWith("Ω") || clean.endsWith("mm") && false;
    return hasBatchim ? withB : noB;
  }
  const ch = clean[clean.length - 1];
  const code = ch.charCodeAt(0);
  if (code >= 0xAC00 && code <= 0xD7A3) {
    const jong = (code - 0xAC00) % 28;
    if (pair === "으로/로") return (jong === 0 || jong === 8) ? "로" : "으로";
    return jong === 0 ? noB : withB;
  }
  if (/[0-9]/.test(ch)) {
    const hasB = /[013678]/.test(ch);
    if (pair === "으로/로") return /[036]/.test(ch) ? "으로" : "로";
    return hasB ? withB : noB;
  }
  if (/[A-Za-z]/.test(ch)) {
    const u = ch.toUpperCase();
    const hasB = /[LMNR]/.test(u);
    if (pair === "으로/로") return /[MN]/.test(u) ? "으로" : "로";
    return hasB ? withB : noB;
  }
  return noB;
}
function getTraySpecLabel(fmt) {
  if (st.layout === "bundled") return fmt === "full" ? "케이블 트레이 묶음 (난연 케이블 전용)" : (fmt === "sms" ? "트레이(묶음)" : "트레이 묶음");
  const m = { ladder: "사다리형", ventTray: "환기형", solidTray: "막힘형" };
  const tp = m[st.layout] || "사다리형";
  const t = st.tiers === "6" ? "4~6" : st.tiers;
  if (fmt === "full") return `${tp} 케이블 트레이 ${t}단 (난연 케이블 전용)`;
  if (fmt === "sms") return `${tp} 트레이${Number(st.tiers) > 1 ? `(${t}단)` : ""}`;
  return `${tp} 트레이 ${t}단`;
}
function buildObservationHtmlV275(res, alerts) {
  if (!res || !res.valid) {
    const errCntInv = Math.max(1, alerts.filter(a => a.type === "err").length);
    return `
      <div class="gate-row">
        <span class="gate-badge err"><span class="gd"></span>계산 불가</span>
        <span class="gate-badge err"><span class="gd"></span>시공 부적합 (${errCntInv})</span>
      </div>
      <div class="obs-row err"><span class="obs-hd">계산 불가</span>${(res && res.reason) || "입력 조건과 시공 방식 조합을 확인해 주세요."}<div style="margin-top:4px;font-weight:700;">→ 조치: ${getCalcFailHint(res)}</div></div>`;
  }

  const calcPass = Boolean(res.calcPass);

  const sel = res.selected || {};
  const peOver = Boolean(res.pe && res.pe.over300);
  const peSz = res.pe ? (peOver ? "300㎟ 초과(다조 병렬 검토)" : `${res.pe.std}㎟`) : "-";
  const is3p = (st.phase === "three4w" || st.phase === "three3w");
  const phaseLbl = st.phase === "three4w" ? "3상4선 · 380V"
    : st.phase === "three3w" ? "3상3선 · 380V"
    : st.phase === "single3w" ? "단상3선 · 110/220V"
    : "단상2선 · 220V";

  const isElb = (st.sys !== "IT" && Number(st.rcd) > 0);
  const brkDispObs = getBreakerDisplay(st.breaker, st.curve, res.In, isElb, st.rcd, false);
  const brkName = brkDispObs.name;
  const brkErr = (res.sc && res.sc.enable && !res.sc.icuPass) || (st.manualIn && Number(st.manualIn) < res.IB);
  const ydI2Scale = (res.cfg && res.cfg.ydBranch) ? (1 / Math.sqrt(3)) : 1;
  const i2ValNum = Number(((res.I2 || 0) * ydI2Scale).toFixed(2));
  const izLimNum = sel.IZ != null ? Number((1.45 * sel.IZ).toFixed(2)) : null;
  const i2Pass = izLimNum != null && i2ValNum <= izLimNum + 1e-6;
  const i2Fail = izLimNum != null && !i2Pass;
  const i2Dec = (izLimNum != null && !i2Pass && Math.round(i2ValNum) === Math.round(izLimNum))
    ? (i2ValNum.toFixed(1) === izLimNum.toFixed(1) ? 2 : 1)
    : 0;
  const fmtI2 = (v) => i2Dec > 0 ? Number(v).toFixed(i2Dec) : String(Math.round(Number(v)));
  const i2Txt = izLimNum != null
    ? `${fmtI2(i2ValNum)} A ${i2Pass ? "≤" : "&gt;"} ${fmtI2(izLimNum)} A`
    : `${fmtI2(i2ValNum)} A ≤ 전선 불가`;

  // 보호 (누전 · 단락 · 전동기 — 켜진 것만 표시, 없으면 공백)
  const protParts = [];
  if (st.sys === "IT") protParts.push("IMD");
  else if (isElb) protParts.push(`누전 ${st.rcd}mA`);
  if (res.sc && res.sc.enable) {
    protParts.push(`<strong class="${res.sc.icuPass ? "" : "val-sc-fail"}" style="font-weight:800;">단락 ${res.sc.icu}kA${res.sc.icuPass ? "" : " (초과)"}</strong>`);
  }
  const motorOn = st.load === "motor";
  if (motorOn) {
    const mName = st.motorMode === "yd" ? (st.ydSec === "branch" ? "전동기 Y-Δ · 6선 구간(58%)" : "전동기 Y-Δ · 주회로(100%)") : (st.motorMode === "vfd" ? "전동기 인버터" : (st.dolDuty === "heavy" ? "전동기 직입(중부하)" : "전동기 직입"));
    protParts.push(mName);
    if (isLargeMotorYdFallback()) protParts.push("※ 현재 Y-Δ 기준 산정 (리액터·기동보상기·소프트스타터 추후 지원 · 저압 380/440V 기준)");
  }
  const protTxt = protParts.length ? protParts.join(" · ") : "&nbsp;";

  // 전선 & 감소계수
  const cabShort = (ALL_CABLES.find(c => c[0] === st.cable) || ["", "", st.cable])[2];
  const parOn = document.getElementById("chkParallel").checked;
  const baseTxt = parOn && sel.izEach != null ? ` (1조 ${Math.round(Number(sel.izEach))}A)` : (sel.baseA != null ? ` (기준 ${Math.round(Number(sel.baseA))}A)` : "");
  const izNeedDec = sel.IZ != null && res.In != null && Math.round(Number(sel.IZ)) === Math.round(Number(res.In)) && Number(sel.IZ) < Number(res.In) - 1e-6;
  const izNum = sel.IZ != null ? `${izNeedDec ? Number(sel.IZ).toFixed(1) : Math.round(Number(sel.IZ))} A` : "- A";
  const wireErr = sel.condCo1 === false || sel.condCo2 === false || (res.sc && res.sc.enable && !res.sc.thermalPass);

  const dParts = [];
  dParts.push(`온도 ${fmtFactor(res.tFactor)}`);
  if (res.isUnderground) dParts.push(`토양 ${fmtFactor(res.sFactor)}`);
  dParts.push(`집합 ${fmtFactor(res.gFactor)}`);
  if (typeof res.hFactor === "number" && res.hFactor !== 1) dParts.push(`고조파 ${fmtFactor(res.hFactor)}`);
  const derateTxt = `${dParts.join(" · ")} → 총 ${fmtFactor(res.totalFactor)}배`;

  // 부하 (입력 방식과 무관하게 유효전력 kW 항상 표기)
  const nomV = is3p ? 380 : 220;
  const pfVal = Number(res.pf || 0.85);
  const effVal = Number(res.eff || 1.00);
  const activeKw = st.capMode === "kw"
    ? Number(st.cap || 0)
    : st.capMode === "hp"
      ? Number(st.cap || 0) * 0.746
      : st.capMode === "kva"
        ? Number(st.cap || 0) * pfVal
        : (Number(res.IB || 0) * (is3p ? Math.sqrt(3) : 1) * nomV * pfVal) / 1000;
  const loadMeta = (st.load === "power" || st.load === "motor")
    ? `역률 ${pfVal.toFixed(2)} · 효율 ${effVal.toFixed(2)}`
    : `역률 ${pfVal.toFixed(2)}`;
  const loadTxt = `<strong style="font-weight:800;">${activeKw.toFixed(1)} kW</strong>`;
  const ibValRaw = Number(res.IB || 0);
  const ibNeedDec = (res.In != null && Math.round(ibValRaw) === Math.round(Number(res.In)) && ibValRaw > Number(res.In) + 1e-6) || (sel.IZ != null && Math.round(ibValRaw) === Math.round(Number(sel.IZ)) && ibValRaw > Number(sel.IZ) + 1e-6);
  const ibNum = `${ibNeedDec ? ibValRaw.toFixed(1) : Math.round(ibValRaw)} A`;

  // 전압 강하
  const hasVd = sel.totalVdPct != null || sel.ePct != null;
  const rawVd = sel.totalVdPct != null ? Number(sel.totalVdPct) : (sel.ePct != null ? Number(sel.ePct) : null);
  const rawMaxVd = Number(res.maxVdrop || 5);
  let vdTot = hasVd ? rawVd.toFixed(1) : null;
  let maxVd = rawMaxVd.toFixed(1);
  if (hasVd && vdTot === maxVd && Math.abs(rawVd - rawMaxVd) > 1e-6) {
    vdTot = rawVd.toFixed(2);
    maxVd = rawMaxVd.toFixed(2);
  }
  const vdOk = hasVd && sel.condVd !== false;
  const vdSym = vdOk ? (hasVd && Math.abs(rawVd - rawMaxVd) <= 1e-6 ? "≤" : "&lt;") : "&gt;";
  const vdTxt = hasVd
    ? `${vdTot}% ${vdSym} ${maxVd}%${res.upVdrop > 0 ? ` (전단 ${res.upVdrop}% 포함)` : ""}`
    : `산출 불가 (허용 ${maxVd}%${res.upVdrop > 0 ? ` · 전단 ${res.upVdrop}%` : ""})`;

  // 배관 (본행 규격 + 하위행 점유율·시공기준)
  let pipeMain = "-";
  let pipeSub = "";
  let pipeCls = "";
  const ugLayLbl = (st.zone === "ug" && (Number(st.circuits) >= 2 || parOn) && !(st.route === "ground_duct" && st.cg === "shared") && LAYOUT_OPTS[st.route])
    ? ((LAYOUT_OPTS[st.route].find(x => x[0] === st.layout) || ["", ""])[1]) : "";
  if (!res.selected && (st.route === "metal_duct" || st.route === "wall_conduit" || st.route === "insulated_wall" || st.route === "ground_duct")) {
    pipeMain = "-";
    pipeSub = "전선 선정 후 산정";
  } else if (st.route === "metal_duct") {
    const cr = res.conduitRec || {};
    const overDuct = !cr.spec || cr.fillPct === null || cr.fillPct === undefined || cr.spec.includes("초과") || cr.spec.includes("트레이 검토");
    if (!overDuct) {
      pipeMain = cr.spec;
      pipeSub = `점유 ${cr.fillPct}% / ${cr.ductLimitPct || 20}% &nbsp; 3m 지지`;
    } else {
      pipeMain = "표준 금속덕트 600×100 초과";
      pipeSub = "트레이 전환 검토";
      pipeCls = "err";
    }
  } else if (st.route === "ladder_tray") {
    pipeMain = getTraySpecLabel("short");
    pipeSub = "난연 케이블 전용";
  } else if (st.route === "surface_clip") {
    pipeMain = "직접고정";
    pipeSub = "지지 2m 이하 &nbsp; 수직 6m 이하";
  } else if (st.route === "ground_direct") {
    pipeMain = "지중 직접 매설";
    pipeSub = `${ugLayLbl ? `${ugLayLbl} &nbsp; ` : ""}깊이 1.0m/0.6m &nbsp; 트로프 방호`;
    pipeCls = "check";
  } else if (res.conduitRec && res.conduitRec.spec) {
    const overPipe = res.conduitRec.spec.includes("초과");
    if (overPipe) {
      pipeMain = "최대 관경 초과";
      pipeSub = st.route === "ground_duct"
        ? "관로 분리 관당 1회로 필요"
        : "관 분리 또는 덕트·트레이 전환 필요";
      pipeCls = "err";
    } else {
      const emb = res.conduitRec.embedCheck;
      const subParts = [];
      if (res.conduitRec.fillPct != null) subParts.push(`점유 ${res.conduitRec.fillPct}%`);
      if (ugLayLbl) subParts.push(ugLayLbl);
      if (st.route === "ground_duct") subParts.push("깊이 1.0m/0.6m");
      else if (["HI_VE", "CD", "PF"].includes(st.conduit)) subParts.push("1.5m 지지");
      else subParts.push("2m 지지");
      if (st.route === "wall_conduit" && emb && emb.is36Plus) {
        subParts.push(`<span class="obs-tag-warn">매입 ${emb.minThick}mm↑</span>`);
        pipeCls = "check";
      }
      if (document.getElementById("chkCeil").checked) subParts.push("이중 천장");
      const parPipeTag = (parOn && st.cg === "separate") ? ` ×${st.parallel}관` : "";
      pipeMain = `${res.conduitRec.spec}${parPipeTag}`;
      pipeSub = subParts.join(" &nbsp; ");
    }
  } else {
    pipeMain = "-";
    pipeSub = "전선 선정 후 산정";
  }

  // 접지
  const gndExtra = st.sys === "TT"
    ? ` · TT (Ra≤${res.ttLimit}Ω)`
    : (st.sys === "IT" ? " · IT (주접지 6㎟↑)" : " · TN");
  const peUnprotTag = document.getElementById("chkPeUnprot").checked ? " (관 외 단독노출)" : "";
  const peTxt = `PE ${peSz}${peUnprotTag}${gndExtra}`;
  const peErr = document.getElementById("chkPeUnprot").checked && (st.route === "surface_clip" || st.route === "ladder_tray") && res.pe && Number(res.pe.rawMin || res.pe.std) < 4;

  const failHintRow = (!calcPass || (st.manualIn && Number(st.manualIn) < res.IB))
    ? `<div class="obs-row err" style="margin-bottom:7px;"><span class="obs-hd">조치 안내</span>${getCalcFailHint(res)}</div>`
    : "";
  return `
    ${failHintRow}
    <div class="obs-sheet">
      <div class="obs-tr" data-ok="phase"><span class="obs-k">전압</span><span class="obs-m">${phaseLbl}</span><span class="obs-a"></span></div>
      <div class="obs-tr sub ${vdOk ? "" : "err"}" data-ok="vd"><span class="obs-k">&nbsp;</span><span class="obs-m">${st.len}m &nbsp; ${vdTxt}</span><span class="obs-a"></span></div>
      <div class="obs-tr" data-ok="load"><span class="obs-k">부하</span><span class="obs-m">${loadTxt}</span><span class="obs-a">${ibNum}</span></div>
      <div class="obs-tr sub"><span class="obs-k">&nbsp;</span><span class="obs-m">${loadMeta}</span><span class="obs-a"></span></div>
      <div class="obs-sep"></div>
      <div class="obs-tr obs-tap ${brkErr ? "err" : ""}" data-ok="brk" data-spec="brk" role="button" tabindex="0" title="눌러서 차단기 정격 수동 변경"><span class="obs-k">차단기</span><span class="obs-m">${brkName}</span><span class="obs-a">${Math.round(Number(res.In || 0))} A</span></div>
      <div class="obs-tr sub ${i2Fail ? "err" : ""}"><span class="obs-k">&nbsp;</span><span class="obs-m">${i2Txt}</span><span class="obs-a"></span></div>
      ${protParts.length ? `<div class="obs-tr sub"><span class="obs-k">&nbsp;</span><span class="obs-m">${protTxt}</span><span class="obs-a"></span></div>` : ""}
      <div class="obs-sep"></div>
      <div class="obs-tr obs-tap ${wireErr ? "err" : ""}" data-ok="wire" data-spec="wire" role="button" tabindex="0" title="눌러서 전선 굵기 수동 변경"><span class="obs-k">전선</span><span class="obs-m">${formatWireSpec(st.cable, cabShort, sel.size, st.phase, parOn, st.parallel, Boolean(res.cfg && res.cfg.ydBranch))}${res.cfg && res.cfg.ydBranch ? " · 6선(58%)" : ""}${baseTxt}</span><span class="obs-a">${izNum}</span></div>
      <div class="obs-tr sub"><span class="obs-k"></span><span class="obs-m">${derateTxt}</span><span class="obs-a"></span></div>
      <div class="obs-tr ${peErr ? "err" : ""}" data-ok="pe"><span class="obs-k">접지</span><span class="obs-m">${peTxt}</span><span class="obs-a"></span></div>
      <div class="obs-sep"></div>
      <div class="obs-tr ${pipeCls}" data-ok="pipe"><span class="obs-k">배관</span><span class="obs-m">${pipeMain}</span><span class="obs-a"></span></div>
      ${pipeSub ? `<div class="obs-tr sub ${pipeCls}"><span class="obs-k">&nbsp;</span><span class="obs-m">${pipeSub}</span><span class="obs-a"></span></div>` : ""}
    </div>`;
}

// Populate 1(단독) ~ 20 circuits
document.getElementById("selCircuits").innerHTML =
  `<option value="1" selected>1회로 (단독)</option>` +
  Array.from({ length: 19 }, (_, i) => `<option value="${i + 2}">${i + 2}회로</option>`).join("");

