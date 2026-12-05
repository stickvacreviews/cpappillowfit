/**
 * Sleep-therapy CPAP pillow loft height, side-cutout depth,
 * mask architecture, and leak-reduction accessory matching engine.
 */

export const VALID_POSITIONS = ['side', 'back', 'stomach', 'combo'];
export const VALID_BREATHING = ['nasal', 'mouth-breather', 'congested-allergies'];
export const VALID_MASKS = ['nasal-pillows', 'nasal-cradle', 'full-face'];
export const VALID_SHOULDERS = ['narrow', 'average', 'broad'];
export const VALID_FACIAL = ['none', 'beard', 'reads-in-bed'];

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function inchesToCm(inches) {
  return Math.round(Number(inches) * 2.54 * 10) / 10;
}

export function computeIdealLoft(sleepPosition, shoulderWidth) {
  if (sleepPosition === 'stomach') {
    return { min: 2.5, max: 3.5, target: 3.0, label: '2.5"–3.5"' };
  }

  if (sleepPosition === 'back') {
    if (shoulderWidth === 'narrow') return { min: 3.0, max: 3.6, target: 3.3, label: '3.0"–3.6"' };
    if (shoulderWidth === 'broad') return { min: 3.5, max: 4.2, target: 3.8, label: '3.5"–4.2"' };
    return { min: 3.2, max: 3.8, target: 3.5, label: '3.2"–3.8"' };
  }

  if (sleepPosition === 'combo') {
    if (shoulderWidth === 'narrow') return { min: 3.5, max: 4.3, target: 3.9, label: '3.5"–4.3"' };
    if (shoulderWidth === 'broad') return { min: 4.2, max: 5.2, target: 4.7, label: '4.2"–5.2"' };
    return { min: 3.8, max: 4.8, target: 4.3, label: '3.8"–4.8"' };
  }

  // Primary side sleeper
  if (shoulderWidth === 'narrow') return { min: 3.8, max: 4.5, target: 4.2, label: '3.8"–4.5"' };
  if (shoulderWidth === 'broad') return { min: 4.5, max: 5.5, target: 5.0, label: '4.5"–5.5"' };
  return { min: 4.2, max: 5.0, target: 4.6, label: '4.2"–5.0"' };
}

export function calculateCpapProfile({
  sleepPosition = 'side',
  breathingStyle = 'nasal',
  maskStyle = 'full-face',
  shoulderWidth = 'average',
  pressureCmH2O = 10,
  facialFactor = 'none',
} = {}) {
  const pos = VALID_POSITIONS.includes(sleepPosition) ? sleepPosition : 'side';
  const breath = VALID_BREATHING.includes(breathingStyle) ? breathingStyle : 'nasal';
  const mask = VALID_MASKS.includes(maskStyle) ? maskStyle : 'full-face';
  const shoulder = VALID_SHOULDERS.includes(shoulderWidth) ? shoulderWidth : 'average';
  const pressure = Math.round(clamp(Number(pressureCmH2O) || 10, 4, 20));
  const facial = VALID_FACIAL.includes(facialFactor) ? facialFactor : 'none';

  const loft = computeIdealLoft(pos, shoulder);
  const highPressure = pressure >= 13;

  // Cutout depth requirement
  let cutoutNeed = 'gentle';
  let cutoutLabel = 'Gentle Contour';
  let cutoutDetail = 'Back sleepers mainly need neutral cervical cradle support to avoid chin-tuck airway narrowing.';

  if (pos === 'side' || pos === 'combo') {
    if (mask === 'full-face' || pressure >= 12) {
      cutoutNeed = 'deep';
      cutoutLabel = 'Deep Side Cutouts Required';
      cutoutDetail = `Side turns with a ${mask.replace('-', ' ')} frame at ${pressure} cmH2O push hard into standard pillows, breaking the silicone seal.`;
    } else {
      cutoutNeed = 'moderate-deep';
      cutoutLabel = 'Deep Side Cutouts Required';
      cutoutDetail = 'Contoured side recesses keep cheek straps and nasal cushions suspended cleanly off mattress edges.';
    }
  } else if (pos === 'stomach') {
    cutoutNeed = 'deep';
    cutoutLabel = 'Slim Loft + Deep Edge Cutouts';
    cutoutDetail = 'Stomach sleepers need minimal neck lift plus recessed corners so the mask elbow never digs into the face.';
  }

  // Ideal mask architecture recommendation
  let maskArchitectureLabel = 'Top-of-Head Swivel';
  let maskArchitectureDetail =
    'Routes tubing out the crown of the head so you can roll freely from side to side without hose tug.';

  if (facial === 'beard' && (breath === 'mouth-breather' || mask === 'full-face')) {
    maskArchitectureLabel = 'Memory Foam Cushion';
    maskArchitectureDetail =
      'Soft memory-foam full-face cushion conforms around coarse facial hair where silicone cushions typically hiss and leak.';
  } else if (facial === 'reads-in-bed') {
    maskArchitectureLabel = 'Under-Nose Cradle';
    maskArchitectureDetail =
      'Eliminates the forehead bridge so reading glasses rest naturally without pinching the nasal bridge.';
  } else if (breath === 'mouth-breather' || breath === 'congested-allergies') {
    maskArchitectureLabel = 'Under-Nose Hybrid Full-Face';
    maskArchitectureDetail =
      'Covers the mouth for open-mouth or congested nights while trimming upper-bridge bulk for side-pillow clearance.';
  } else if (pos === 'side' || pos === 'combo' || pos === 'stomach') {
    maskArchitectureLabel = 'Top-of-Head Swivel';
    maskArchitectureDetail =
      'Crown-mounted swivel elbow with soft cheek conduits keeps tubing clear of pillow cutouts during active turning.';
  } else {
    maskArchitectureLabel = 'Under-Nose Cradle';
    maskArchitectureDetail =
      'Minimalist under-nose silicone cradle gives a whisper-quiet seal and open field of view for back sleepers.';
  }

  // Leak-reduction accessories
  const needsHoseLift = pos === 'side' || pos === 'combo' || pos === 'stomach' || pressure >= 12;
  const needsChinStrap = breath === 'mouth-breather';
  const needsStrapLiners = highPressure || facial === 'beard';

  const accParts = [];
  if (needsHoseLift) accParts.push('Hose Lift');
  if (needsChinStrap) accParts.push('Chin Strap');
  if (needsStrapLiners) accParts.push('Strap Liners');

  const accessoriesLabel = accParts.length > 0 ? accParts.join(' + ') : 'Optional Strap Liners';
  const accessoriesDetail = needsChinStrap && needsHoseLift
    ? 'Suspend the hose overhead to stop tube drag and add a vertical-lift chin strap to prevent mouth-leak dry mouth.'
    : needsHoseLift
      ? 'An overhead hose lift eliminates tubing weight pulling the mask askew whenever you turn over.'
      : needsChinStrap
        ? 'A dual-band vertical chin strap keeps the jaw gently closed during REM sleep without pushing the chin backward.'
        : 'Back sleepers with nasal breathing have low tube drag; soft fleece strap covers still prevent morning cheek marks.';

  return {
    sleepPosition: pos,
    breathingStyle: breath,
    maskStyle: mask,
    shoulderWidth: shoulder,
    pressureCmH2O: pressure,
    facialFactor: facial,
    idealLoftMinIn: loft.min,
    idealLoftMaxIn: loft.max,
    idealLoftTargetIn: loft.target,
    idealLoftLabel: loft.label,
    idealLoftTargetCm: inchesToCm(loft.target),
    cutoutNeed,
    cutoutLabel,
    cutoutDetail,
    maskArchitectureLabel,
    maskArchitectureDetail,
    highPressure,
    needsHoseLift,
    needsChinStrap,
    needsStrapLiners,
    accessoriesLabel,
    accessoriesDetail,
  };
}

export function serializeCpapParams({
  sleepPosition,
  breathingStyle,
  maskStyle,
  shoulderWidth,
  pressureCmH2O,
  facialFactor,
}) {
  const params = new URLSearchParams();
  params.set('pos', sleepPosition);
  params.set('breath', breathingStyle);
  params.set('mask', maskStyle);
  params.set('sh', shoulderWidth);
  params.set('p', String(pressureCmH2O));
  params.set('face', facialFactor);
  return params.toString();
}

export function parseCpapParams(searchString) {
  const params = new URLSearchParams(searchString || '');
  const pos = params.get('pos');
  const breath = params.get('breath');
  const mask = params.get('mask');
  const sh = params.get('sh');
  const p = Number(params.get('p'));
  const face = params.get('face');

  return {
    sleepPosition: VALID_POSITIONS.includes(pos || '') ? pos : null,
    breathingStyle: VALID_BREATHING.includes(breath || '') ? breath : null,
    maskStyle: VALID_MASKS.includes(mask || '') ? mask : null,
    shoulderWidth: VALID_SHOULDERS.includes(sh || '') ? sh : null,
    pressureCmH2O: Number.isFinite(p) && p >= 4 && p <= 20 ? Math.round(p) : null,
    facialFactor: VALID_FACIAL.includes(face || '') ? face : null,
  };
}

export function evaluateCpapProducts(profile, catalog) {
  const verdictRank = { 'best-fit': 0, 'check-note': 1, mismatch: 2 };
  const verdictLabels = {
    'best-fit': 'BEST FIT',
    'check-note': 'CHECK NOTE',
    mismatch: 'MISMATCH',
  };

  const evaluated = catalog.map((item) => {
    const failures = [];
    const warnings = [];

    if (item.category === 'pillow') {
      if (!item.positions.includes(profile.sleepPosition)) {
        failures.push(
          `Not contoured for ${profile.sleepPosition} sleeping — loft geometry can strain neck alignment.`
        );
      }

      const target = profile.idealLoftTargetIn;
      const underMaxGap = target - item.maxLoftIn;
      const overMinGap = item.minLoftIn - target;

      if (underMaxGap > 0.5) {
        failures.push(
          `Maximum loft (${item.maxLoftIn}") is too thin for your ${profile.idealLoftLabel} target (${profile.shoulderWidth} shoulders).`
        );
      } else if (overMinGap > 0.5) {
        failures.push(
          `Minimum loft (${item.minLoftIn}") is too tall for your ${profile.idealLoftLabel} target and may tilt your chin forward.`
        );
      } else if (underMaxGap > 0.25 || overMinGap > 0.25) {
        warnings.push(
          `Loft range (${item.minLoftIn}"–${item.maxLoftIn}") sits right near the edge of your ${profile.idealLoftLabel} ideal window.`
        );
      }

      if (profile.cutoutNeed === 'deep' && item.cutoutDepth !== 'deep') {
        warnings.push(
          `Moderate side recesses may still nudge a ${profile.maskStyle.replace('-', ' ')} frame at ${profile.pressureCmH2O} cmH2O.`
        );
      }
    } else if (item.category === 'hose-lift') {
      if (!profile.needsHoseLift) {
        warnings.push(
          'Optional for calm back sleepers at lower pressures, though helpful if your hose catches on the headboard.'
        );
      }
    } else if (item.category === 'chin-strap') {
      if (profile.breathingStyle === 'congested-allergies') {
        failures.push(
          'Avoid strapping the jaw shut when nasal passages are congested — treat nasal congestion or use a full-face mask instead.'
        );
      } else if (profile.breathingStyle !== 'mouth-breather') {
        warnings.push(
          'Only needed if your machine reports sudden mouth-leak spikes or you wake with dry mouth.'
        );
      } else if (profile.maskStyle === 'full-face') {
        warnings.push(
          'Pairs well with nasal masks; with a full-face mask it still helps stop jaw-drop leaks inside the lower cushion.'
        );
      }
    } else if (item.category === 'accessory') {
      if (!profile.needsStrapLiners) {
        warnings.push(
          'Optional comfort add-on — great if silicone cushions irritate skin or headgear leaves red morning cheek marks.'
        );
      }
    }

    let verdict = 'best-fit';
    if (failures.length > 0) verdict = 'mismatch';
    else if (warnings.length > 0) verdict = 'check-note';

    const fitNotes = [...failures, ...warnings];
    const isPrimaryPillow = item.category === 'pillow' ? 0 : 1;
    const loftMid = item.category === 'pillow' ? (item.minLoftIn + item.maxLoftIn) / 2 : 0;
    const loftCloseness =
      item.category === 'pillow'
        ? Math.abs(loftMid - profile.idealLoftTargetIn) - (item.adjustableLayers ? 0.35 : 0)
        : 2;

    return {
      item,
      verdict,
      verdictLabel: verdictLabels[verdict],
      failures,
      warnings,
      fitNotes,
      isPrimaryPillow,
      loftCloseness,
    };
  });

  evaluated.sort((a, b) => {
    if (verdictRank[a.verdict] !== verdictRank[b.verdict]) {
      return verdictRank[a.verdict] - verdictRank[b.verdict];
    }
    if (a.isPrimaryPillow !== b.isPrimaryPillow) return a.isPrimaryPillow - b.isPrimaryPillow;
    return a.loftCloseness - b.loftCloseness;
  });

  return { evaluated };
}
