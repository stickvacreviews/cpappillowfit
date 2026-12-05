import {
  calculateCpapProfile,
  evaluateCpapProducts,
  parseCpapParams,
  serializeCpapParams,
} from './lib/calculator.mjs';
import { buildAmazonUrl } from './lib/affiliate.mjs';
import { AMAZON_AFFILIATE_TAG } from './runtime-config.js';

const els = {
  position: document.getElementById('in-position'),
  shoulder: document.getElementById('in-shoulder'),
  breathing: document.getElementById('in-breathing'),
  mask: document.getElementById('in-mask'),
  pressure: document.getElementById('in-pressure'),
  pressureBadge: document.getElementById('pressure-badge'),
  facial: document.getElementById('in-facial'),
  outLoft: document.getElementById('out-loft'),
  outLoftSub: document.getElementById('out-loft-sub'),
  outCutout: document.getElementById('out-cutout'),
  outCutoutSub: document.getElementById('out-cutout-sub'),
  outMaskArch: document.getElementById('out-mask-arch'),
  outMaskSub: document.getElementById('out-mask-sub'),
  outAccessories: document.getElementById('out-accessories'),
  outAccessoriesSub: document.getElementById('out-accessories-sub'),
  svgWrap: document.getElementById('cpap-svg-wrap'),
  clinicalTip: document.getElementById('clinical-tip'),
  comparisonTbody: document.getElementById('comparison-tbody'),
  reviewCards: document.getElementById('review-cards'),
  printBtn: document.getElementById('print-btn'),
  copyLinkBtn: document.getElementById('copy-link-btn'),
};

let catalog = [];

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderCpapSvg(profile) {
  const mattressY = 250;
  const loftPx = Math.round(profile.idealLoftTargetIn * 14.5);
  const pillowTopY = mattressY - loftPx;
  const headCy = pillowTopY - 30;
  const spineY = headCy + 2;
  const cutoutDrop = profile.cutoutNeed === 'gentle' ? 14 : 30;

  const hoseStrokeDash = profile.needsHoseLift ? '' : 'stroke-dasharray="6 4"';
  const hoseLabel = profile.needsHoseLift
    ? 'OVERHEAD HOSE LIFT (ZERO DRAG)'
    : 'OPTIONAL OVERHEAD HOSE PATH';

  return `
    <svg viewBox="0 0 560 296" role="img" aria-label="Side-sleeper head and neck alignment on a contoured CPAP cutout pillow with overhead hose suspension">
      <rect x="8" y="8" width="544" height="280" rx="14" fill="#ffffff" stroke="#d8e2ef" stroke-width="1.5" />
      <text x="24" y="31" font-size="12" font-weight="700" font-family="monospace" fill="#475a75">SIDE-SLEEPER ALIGNMENT · CUTOUT &amp; HOSE SUSPENSION</text>

      <!-- Overhead Hose Lift Arm & Tubing -->
      <path d="M 488 ${mattressY} V 54 C 488 40 468 38 446 42 L 352 54" fill="none" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" />
      <circle cx="352" cy="54" r="5" fill="#0284c7" />
      <path d="M 352 54 C 316 58 294 86 286 ${headCy + 10}" fill="none" stroke="#0284c7" stroke-width="5.5" stroke-linecap="round" ${hoseStrokeDash} />
      <rect x="278" y="20" width="234" height="22" rx="11" fill="#e0f2fe" stroke="#0284c7" stroke-width="1" />
      <text x="395" y="35" text-anchor="middle" font-size="10.5" font-weight="800" font-family="monospace" fill="#0369a1">${hoseLabel}</text>

      <!-- Mattress Surface -->
      <rect x="24" y="${mattressY}" width="512" height="22" rx="6" fill="#e6effb" stroke="#1a3b6e" stroke-width="2" />
      <text x="38" y="${mattressY + 15}" font-size="11" font-weight="700" font-family="monospace" fill="#1a3b6e">MATTRESS SURFACE</text>

      <!-- Contoured CPAP Cutout Pillow -->
      <path d="M 118 ${mattressY}
               C 118 ${pillowTopY + 10} 142 ${pillowTopY} 190 ${pillowTopY}
               H 236
               C 250 ${pillowTopY} 256 ${pillowTopY + cutoutDrop} 274 ${pillowTopY + cutoutDrop}
               H 314
               C 324 ${pillowTopY + cutoutDrop} 330 ${mattressY - 12} 330 ${mattressY}
               Z"
            fill="#f4f7fb" stroke="#1a3b6e" stroke-width="2.6" />

      <!-- Recessed Cutout Highlight Zone -->
      <rect x="255" y="${pillowTopY - 2}" width="64" height="${cutoutDrop}" rx="8" fill="#e0f2fe" fill-opacity="0.72" stroke="#0284c7" stroke-width="1.6" stroke-dasharray="4 3" />
      <text x="287" y="${pillowTopY + cutoutDrop + 16}" text-anchor="middle" font-size="10.5" font-weight="800" font-family="monospace" fill="#0284c7">MASK CUTOUT</text>

      <!-- Sleeper Shoulder, Neck & Head -->
      <path d="M 48 ${mattressY} C 52 ${headCy + 42} 84 ${headCy + 16} 126 ${headCy + 14} H 164 V ${mattressY} Z" fill="#dbe7f6" stroke="#102342" stroke-width="2.2" />
      <rect x="148" y="${headCy - 12}" width="38" height="26" rx="10" fill="#eef4fb" stroke="#102342" stroke-width="2" />
      <circle cx="218" cy="${headCy}" r="36" fill="#ffffff" stroke="#102342" stroke-width="2.6" />

      <!-- CPAP Mask Cushion floating cleanly above cutout -->
      <path d="M 250 ${headCy - 12} L 284 ${headCy - 4} L 284 ${headCy + 20} L 246 ${headCy + 24} Z" fill="#0284c7" fill-opacity="0.22" stroke="#0284c7" stroke-width="2.4" stroke-linejoin="round" />
      <line x1="188" y1="${headCy - 16}" x2="250" y2="${headCy - 8}" stroke="#1a3b6e" stroke-width="3" stroke-linecap="round" />
      <line x1="188" y1="${headCy + 16}" x2="246" y2="${headCy + 20}" stroke="#1a3b6e" stroke-width="3" stroke-linecap="round" />

      <!-- Neutral Cervical Spine Line -->
      <line x1="56" y1="${spineY}" x2="242" y2="${spineY}" stroke="#0f6b4b" stroke-width="2.4" stroke-dasharray="6 4" />
      <rect x="42" y="${spineY - 32}" width="154" height="22" rx="11" fill="#e6f5ee" stroke="#0f6b4b" stroke-width="1" />
      <text x="119" y="${spineY - 17}" text-anchor="middle" font-size="10.5" font-weight="800" font-family="monospace" fill="#0f6b4b">LEVEL CERVICAL SPINE</text>

      <!-- Loft Height Dimension Callout -->
      <line x1="358" y1="${pillowTopY}" x2="358" y2="${mattressY}" stroke="#1a3b6e" stroke-width="2.4" />
      <circle cx="358" cy="${pillowTopY}" r="3.5" fill="#1a3b6e" />
      <circle cx="358" cy="${mattressY}" r="3.5" fill="#1a3b6e" />
      <line x1="236" y1="${pillowTopY}" x2="372" y2="${pillowTopY}" stroke="#1a3b6e" stroke-width="1.3" stroke-dasharray="3 3" />
      <text x="372" y="${Math.round((pillowTopY + mattressY) / 2) - 4}" font-size="16" font-weight="800" font-family="monospace" fill="#1a3b6e">${profile.idealLoftLabel}</text>
      <text x="372" y="${Math.round((pillowTopY + mattressY) / 2) + 12}" font-size="11" font-family="monospace" fill="#475a75">TARGET LOFT (~${profile.idealLoftTargetIn}")</text>

      <!-- Zero Compression Status Pill -->
      <rect x="336" y="100" width="198" height="44" rx="10" fill="#e6f5ee" stroke="#0f6b4b" stroke-width="1.2" />
      <text x="435" y="119" text-anchor="middle" font-size="11" font-weight="800" font-family="monospace" fill="#0f6b4b">0% MASK COMPRESSION</text>
      <text x="435" y="135" text-anchor="middle" font-size="10.5" font-family="monospace" fill="#475a75">SEAL CHECK · ${profile.pressureCmH2O} cmH2O</text>
    </svg>
  `;
}

function getVerdictClasses(verdict) {
  if (verdict === 'best-fit') return { tag: 'tag-fit', card: 'is-best' };
  if (verdict === 'check-note') return { tag: 'tag-warn', card: 'is-warn' };
  return { tag: 'tag-fail', card: 'is-mismatch' };
}

function renderComparisonTable(evaluated) {
  els.comparisonTbody.innerHTML = evaluated
    .map((row) => {
      const { item, verdict, verdictLabel } = row;
      const cls = getVerdictClasses(verdict);
      const url = buildAmazonUrl(item, AMAZON_AFFILIATE_TAG);
      return `
        <tr>
          <td class="model-cell">
            <strong>${escapeHtml(item.name)}</strong>
            <span>${escapeHtml(item.brand)}</span>
          </td>
          <td><span class="verdict-tag ${cls.tag}">${escapeHtml(verdictLabel)}</span></td>
          <td><strong>${escapeHtml(item.loftLabel)}</strong></td>
          <td>${escapeHtml(item.cutoutLabel)}</td>
          <td>${escapeHtml(item.positionsLabel)}</td>
          <td>${escapeHtml(item.bestFor)}</td>
          <td class="no-print">
            <a class="table-cta" href="${url}" target="_blank" rel="sponsored noopener noreferrer">Check on Amazon</a>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderReviewCards(evaluated) {
  els.reviewCards.innerHTML = evaluated
    .map((row) => {
      const { item, verdict, verdictLabel, fitNotes } = row;
      const cls = getVerdictClasses(verdict);
      const url = buildAmazonUrl(item, AMAZON_AFFILIATE_TAG);

      return `
        <article class="review-card ${cls.card}">
          <div class="review-top">
            <div class="review-head">
              <div class="badge-row">
                <span class="verdict-tag ${cls.tag}">${escapeHtml(verdictLabel)}</span>
                <span class="best-for-pill">Best For: ${escapeHtml(item.bestFor)}</span>
              </div>
              <h3 class="review-title">${escapeHtml(item.name)}</h3>
              <div class="spec-line">${escapeHtml(item.specLine)}</div>
            </div>
            <a class="btn-large" href="${url}" target="_blank" rel="sponsored noopener noreferrer">
              Check Availability on Amazon
            </a>
          </div>

          <p class="review-summary">${escapeHtml(item.reviewSummary)}</p>

          <div class="pros-cons-grid">
            <div class="pc-box pros">
              <span class="pc-heading">Pros</span>
              <ul class="pc-list">
                ${item.pros
                  .map(
                    (p) =>
                      `<li><span class="pc-symbol" aria-hidden="true">+</span><span>${escapeHtml(p)}</span></li>`
                  )
                  .join('')}
              </ul>
            </div>
            <div class="pc-box cons">
              <span class="pc-heading">Cons</span>
              <ul class="pc-list">
                ${item.cons
                  .map(
                    (c) =>
                      `<li><span class="pc-symbol" aria-hidden="true">−</span><span>${escapeHtml(c)}</span></li>`
                  )
                  .join('')}
              </ul>
            </div>
          </div>

          ${
            fitNotes.length > 0
              ? `<ul class="fit-notes">${fitNotes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>`
              : ''
          }
        </article>
      `;
    })
    .join('');
}

function update() {
  const rawInputs = {
    sleepPosition: els.position.value,
    breathingStyle: els.breathing.value,
    maskStyle: els.mask.value,
    shoulderWidth: els.shoulder.value,
    pressureCmH2O: Number(els.pressure.value) || 10,
    facialFactor: els.facial.value,
  };

  const profile = calculateCpapProfile(rawInputs);
  els.pressureBadge.textContent = `${profile.pressureCmH2O} cmH2O · ${
    profile.highPressure ? 'Higher Seal Load' : 'Standard Range'
  }`;

  const query = serializeCpapParams(profile);
  if (typeof window !== 'undefined' && window.history?.replaceState) {
    window.history.replaceState(null, '', `?${query}`);
  }

  els.outLoft.textContent = profile.idealLoftLabel;
  els.outLoftSub.textContent = `Target ${profile.idealLoftTargetIn}" (${profile.idealLoftTargetCm} cm) · ${profile.shoulderWidth} shoulders`;

  els.outCutout.textContent = profile.cutoutLabel;
  els.outCutoutSub.textContent = profile.cutoutDetail;

  els.outMaskArch.textContent = profile.maskArchitectureLabel;
  els.outMaskSub.textContent = profile.maskArchitectureDetail;

  els.outAccessories.textContent = profile.accessoriesLabel;
  els.outAccessoriesSub.textContent = profile.accessoriesDetail;

  els.svgWrap.innerHTML = renderCpapSvg(profile);
  els.clinicalTip.textContent = `Aim for ${profile.idealLoftLabel} pillow loft (${profile.cutoutLabel}) paired with a ${profile.maskArchitectureLabel} mask architecture. ${profile.accessoriesDetail}`;

  const { evaluated } = evaluateCpapProducts(profile, catalog);
  renderComparisonTable(evaluated);
  renderReviewCards(evaluated);
}

async function init() {
  const parsed = parseCpapParams(window.location.search);
  if (parsed.sleepPosition) els.position.value = parsed.sleepPosition;
  if (parsed.breathingStyle) els.breathing.value = parsed.breathingStyle;
  if (parsed.maskStyle) els.mask.value = parsed.maskStyle;
  if (parsed.shoulderWidth) els.shoulder.value = parsed.shoulderWidth;
  if (parsed.pressureCmH2O !== null) els.pressure.value = String(parsed.pressureCmH2O);
  if (parsed.facialFactor) els.facial.value = parsed.facialFactor;

  const res = await fetch('./data/catalog.json');
  catalog = await res.json();

  for (const el of [els.position, els.shoulder, els.breathing, els.mask, els.pressure, els.facial]) {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  }

  els.printBtn.addEventListener('click', () => window.print());
  els.copyLinkBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      els.copyLinkBtn.textContent = 'Link Copied!';
      setTimeout(() => {
        els.copyLinkBtn.textContent = 'Copy Sizing Link';
      }, 1800);
    } catch {
      els.copyLinkBtn.textContent = 'Copy URL from Address Bar';
    }
  });

  update();
}

for (const btn of document.querySelectorAll('.yt-facade')) {
  btn.addEventListener('click', () => {
    const id = btn.dataset.ytId;
    const title = btn.dataset.ytTitle || 'YouTube Video Guide';
    if (!id) return;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    iframe.title = title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.className = 'yt-iframe';
    btn.replaceWith(iframe);
  });
}

init();
