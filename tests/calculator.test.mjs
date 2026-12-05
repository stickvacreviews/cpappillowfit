import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  calculateCpapProfile,
  computeIdealLoft,
  evaluateCpapProducts,
  inchesToCm,
  parseCpapParams,
  serializeCpapParams,
} from '../src/lib/calculator.mjs';
import { buildAmazonUrl } from '../src/lib/affiliate.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(
  await fs.readFile(path.resolve(__dirname, '../data/catalog.json'), 'utf8')
);

test('Broad-shouldered side sleeper gets 4.5"-5.5" loft, deep cutouts, and rejects slim Snugell pillow', () => {
  const profile = calculateCpapProfile({
    sleepPosition: 'side',
    shoulderWidth: 'broad',
    maskStyle: 'full-face',
    breathingStyle: 'nasal',
    pressureCmH2O: 14,
  });

  assert.equal(profile.idealLoftLabel, '4.5"–5.5"');
  assert.equal(profile.cutoutNeed, 'deep');
  assert.equal(profile.needsHoseLift, true);
  assert.equal(profile.needsStrapLiners, true);

  const { evaluated } = evaluateCpapProducts(profile, catalog);
  const cpapMax = evaluated.find((r) => r.item.id === 'contour-cpapmax-2');
  const endurimed = evaluated.find((r) => r.item.id === 'endurimed-cpap-foam');
  const snugellSlim = evaluated.find((r) => r.item.id === 'snugell-cpap-slim');
  const hoseLift = evaluated.find((r) => r.item.id === 'pursleep-cozyhose-boss');

  assert.equal(cpapMax.verdict, 'best-fit');
  assert.equal(endurimed.verdict, 'best-fit');
  assert.equal(hoseLift.verdict, 'best-fit');
  assert.equal(snugellSlim.verdict, 'mismatch');
});

test('Back sleeper gets lower ~3.5" loft and gentle contour while matching slim Snugell pillow', () => {
  const profile = calculateCpapProfile({
    sleepPosition: 'back',
    shoulderWidth: 'average',
    maskStyle: 'nasal-cradle',
    breathingStyle: 'nasal',
    pressureCmH2O: 9,
  });

  assert.equal(profile.idealLoftTargetIn, 3.5);
  assert.equal(profile.cutoutLabel, 'Gentle Contour');
  assert.equal(profile.needsHoseLift, false);

  const { evaluated } = evaluateCpapProducts(profile, catalog);
  const snugellSlim = evaluated.find((r) => r.item.id === 'snugell-cpap-slim');
  const lunderg = evaluated.find((r) => r.item.id === 'lunderg-cpap-side');
  assert.equal(snugellSlim.verdict, 'best-fit');
  assert.equal(lunderg.verdict, 'check-note');
});

test('Stomach sleeper needs 2.5"-3.5" slim loft and rejects taller side-sleeper-only pillows', () => {
  const profile = calculateCpapProfile({
    sleepPosition: 'stomach',
    shoulderWidth: 'average',
    maskStyle: 'nasal-pillows',
    pressureCmH2O: 10,
  });

  assert.equal(profile.idealLoftLabel, '2.5"–3.5"');
  const { evaluated } = evaluateCpapProducts(profile, catalog);
  const cpapMax = evaluated.find((r) => r.item.id === 'contour-cpapmax-2');
  const snugellSlim = evaluated.find((r) => r.item.id === 'snugell-cpap-slim');
  const lunderg = evaluated.find((r) => r.item.id === 'lunderg-cpap-side');
  assert.equal(cpapMax.verdict, 'best-fit');
  assert.equal(snugellSlim.verdict, 'check-note'); // moderate cutout vs deep stomach cutout note
  assert.equal(lunderg.verdict, 'mismatch');
});

test('Mouth breather with nasal pillows highlights Knightsbridge Dual-Band Chin Strap as BEST FIT', () => {
  const profile = calculateCpapProfile({
    sleepPosition: 'side',
    breathingStyle: 'mouth-breather',
    maskStyle: 'nasal-pillows',
    shoulderWidth: 'average',
    pressureCmH2O: 11,
  });

  assert.equal(profile.needsChinStrap, true);
  assert.ok(profile.accessoriesLabel.includes('Chin Strap'));
  assert.ok(profile.accessoriesLabel.includes('Hose Lift'));

  const { evaluated } = evaluateCpapProducts(profile, catalog);
  const chinStrap = evaluated.find((r) => r.item.id === 'knightsbridge-chin-strap');
  assert.equal(chinStrap.verdict, 'best-fit');
});

test('Congested / allergies breathing rejects chin strap to protect open airway safety', () => {
  const profile = calculateCpapProfile({
    sleepPosition: 'side',
    breathingStyle: 'congested-allergies',
    maskStyle: 'full-face',
    pressureCmH2O: 12,
  });

  const { evaluated } = evaluateCpapProducts(profile, catalog);
  const chinStrap = evaluated.find((r) => r.item.id === 'knightsbridge-chin-strap');
  assert.equal(chinStrap.verdict, 'mismatch');
  assert.ok(chinStrap.failures.some((f) => f.toLowerCase().includes('congested')));
});

test('Beard and reading-in-bed facial factors tailor mask architecture recommendation', () => {
  const beardProfile = calculateCpapProfile({
    sleepPosition: 'side',
    breathingStyle: 'mouth-breather',
    maskStyle: 'full-face',
    facialFactor: 'beard',
  });
  assert.equal(beardProfile.maskArchitectureLabel, 'Memory Foam Cushion');

  const glassesProfile = calculateCpapProfile({
    sleepPosition: 'back',
    breathingStyle: 'nasal',
    maskStyle: 'nasal-cradle',
    facialFactor: 'reads-in-bed',
  });
  assert.equal(glassesProfile.maskArchitectureLabel, 'Under-Nose Cradle');
});

test('URL param round-trip, computeIdealLoft, and inchesToCm work cleanly', () => {
  assert.equal(inchesToCm(5.0), 12.7);
  assert.equal(computeIdealLoft('combo', 'broad').target, 4.7);

  const query = serializeCpapParams({
    sleepPosition: 'combo',
    breathingStyle: 'mouth-breather',
    maskStyle: 'nasal-cradle',
    shoulderWidth: 'broad',
    pressureCmH2O: 15,
    facialFactor: 'beard',
  });
  assert.deepEqual(parseCpapParams(`?${query}`), {
    sleepPosition: 'combo',
    breathingStyle: 'mouth-breather',
    maskStyle: 'nasal-cradle',
    shoulderWidth: 'broad',
    pressureCmH2O: 15,
    facialFactor: 'beard',
  });
});

test('Catalog compliance (7 items, searchQuery, no prices) and buildAmazonUrl with demo-20 tag', () => {
  assert.equal(catalog.length, 7);
  for (const item of catalog) {
    assert.ok(item.searchQuery, `${item.id} missing searchQuery`);
    assert.ok(item.bestFor, `${item.id} missing bestFor`);
    assert.ok(Array.isArray(item.pros) && item.pros.length >= 2, `${item.id} needs pros`);
    assert.ok(Array.isArray(item.cons) && item.cons.length >= 2, `${item.id} needs cons`);
    assert.ok(!JSON.stringify(item).includes('$'), `${item.id} must not include hardcoded price`);
  }

  assert.equal(
    buildAmazonUrl({ searchQuery: 'Lunderg CPAP Pillow for Side Sleepers Memory Foam' }, 'demo-20'),
    'https://www.amazon.com/s?k=Lunderg%20CPAP%20Pillow%20for%20Side%20Sleepers%20Memory%20Foam&tag=demo-20'
  );
  assert.equal(
    buildAmazonUrl({ searchQuery: 'Lunderg CPAP Pillow for Side Sleepers Memory Foam' }, ''),
    'https://www.amazon.com/s?k=Lunderg%20CPAP%20Pillow%20for%20Side%20Sleepers%20Memory%20Foam'
  );
});
