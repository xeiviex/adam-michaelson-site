/* Fails if dex.js stops taking its step order from the shared core (or an old literal drifts back in). Usage: node scripts/check-core-parity.mjs */
import fs from 'fs';
import { asDexStages } from '../public/dex/core/steps.js';
const src = fs.readFileSync(new URL('../public/dex/dex.js', import.meta.url), 'utf8');
if (!/const STAGES = asDexStages\(\);/.test(src)) { console.error('DRIFT: dex.js no longer takes STAGES from public/dex/core/steps.js'); process.exit(1); }
console.log('dex.js takes its step order from the core (' + asDexStages().length + ' stages)');
