/* Fails if the core step order drifts from the order dex.js actually runs. Usage: node scripts/check-core-parity.mjs */
import fs from 'fs';
import { asDexStages } from '../public/dex/core/steps.js';
const src = fs.readFileSync(new URL('../public/dex/dex.js', import.meta.url), 'utf8');
const m = src.match(/const STAGES = (\[[\s\S]*?\n\]);/);
const live = (0, eval)(m[1]);
const a = JSON.stringify(live), b = JSON.stringify(asDexStages());
if (a !== b) { console.error('DRIFT: public/dex/dex.js STAGES differs from public/dex/core/steps.js\n live:', a, '\n core:', b); process.exit(1); }
console.log('core steps match dex.js (' + live.length + ' stages)');
