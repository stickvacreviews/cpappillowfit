# cpappillowfit

Large-print CPAP pillow loft calculator, mask cutout depth matcher, and side-by-side product review guide designed to help side, back, combo, and stomach sleepers eliminate pillow-push mask leaks.

## Sleep Therapy Sizing Rules (`src/lib/calculator.mjs`)

1. **Cervical Pillow Loft Height by Position & Shoulder Width:**
   Matches loft from `2.5"–3.5"` (stomach sleepers) and `3.2"–3.8"` (average back sleepers) up to `4.5"–5.5"` (broad-shouldered side sleepers) so the cervical spine stays neutral without chin tuck or lateral neck bend.
2. **Side-Cutout Depth vs. Mask Bulk & Pressure (cmH2O):**
   Requires deep side mask pockets for side, combo, and stomach sleepers—especially with full-face cushions or pressures `≥ 12 cmH2O` where silicone seals easily break against standard pillow edges.
3. **Mask Architecture & Leak-Reduction Accessories:**
   Recommends memory-foam cushions for beards, open-sightline under-nose cradles for reading in bed, top-of-head swivel frames for active side sleepers, overhead hose lifts to eliminate tube drag, and vertical-lift chin straps for mouth breathers (while warning against chin straps during nasal congestion).

## Local Development

```bash
npm test
npm run build
npm run dev
```

To build with an Amazon Associate tag locally:

```bash
AMAZON_AFFILIATE_TAG=yourtag-20 npm run build
```

## GitHub Pages Deployment

No affiliate tag is hardcoded in source files. `.github/workflows/deploy.yml` injects `vars.AMAZON_AFFILIATE_TAG` at build time:

1. Enable **Settings → Pages → Source: GitHub Actions**.
2. Set Repository Variable `AMAZON_AFFILIATE_TAG` under **Settings → Secrets and variables → Actions → Variables**.
3. Push to `main`.

## Disclosure & License

- **Affiliate Disclosure:** As an Amazon Associate I earn from qualifying purchases.
- **License:** [MIT](./LICENSE)
