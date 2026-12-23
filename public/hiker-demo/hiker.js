/* Hiker art: ChatGPT R-042 sprite sheets (1280x1280, 4x4 frames of 320px), see art/atlas.json.
   Gear model below is shared by the demo. */
export const FEATURED = ['01', '14', '02', '12', '06', '10', '09', '04', '07', '13', '15', '03'];
export const MORE = ['05', '08', '11'];
export const FRAMES = { steady: [0, 0], 'look-left': [1, 0], 'look-right': [2, 0], flex: [3, 0], 'jog-01': [0, 1], 'jog-02': [1, 1], 'jog-03': [2, 1], 'jog-04': [3, 1], 'catch-breath': [0, 2], 'wipe-brow': [1, 2], camp: [2, 2], cheer: [3, 2], back: [0, 3], 'raise-flag': [1, 3], 'plant-flag': [2, 3], 'look-out': [3, 3] };
export const sheetUrl = (id) => `/hiker-demo/art/hiker-${id}.webp?v=1`;
export const SEQ = {
  energized: [['jog-01', 150], ['jog-02', 150], ['jog-03', 150], ['jog-04', 150], ['jog-01', 150], ['jog-02', 150], ['jog-03', 150], ['jog-04', 150], ['jog-01', 150], ['jog-02', 150], ['jog-03', 150], ['jog-04', 150], ['flex', 1400]],
  steady: [['steady', 2600], ['look-left', 1500], ['steady', 1400], ['look-right', 1500]],
  winded: [['catch-breath', 2200], ['wipe-brow', 1600], ['catch-breath', 1800], ['camp', 7000]],
  cheer: [['cheer', 2600]],
};

// Gear catalog. tiers[0] = basic, [1] = trail, [2] = premium (lighter, sleeker).
export const GEAR = [
  { id: 'boots', tiers: ['Worn boots', 'Trail boots', 'Premium featherlight boots'], start: 0, earn: 1 },
  { id: 'poles', tiers: ['', 'Trekking poles', 'Carbon trekking poles'], earn: 1 },
  { id: 'water', tiers: ['Small water bottle', 'Big bottle + water filter', 'Ultralight filter system'], start: 0, earn: 2 },
  { id: 'pack', tiers: ['Daypack', 'Trail backpack', 'Premium ultralight pack'], start: 0, earn: 3 },
  { id: 'food', tiers: ['', 'Food pack', 'Premium trail rations'], earn: 3 },
  { id: 'rain', tiers: ['', 'Rain jacket', 'Premium waterproof shell'], earn: 4 },
  { id: 'coat', tiers: ['Light jacket', 'Warm coat', 'Premium down coat'], start: 0, earn: 4 },
  { id: 'aid', tiers: ['', 'First-aid kit', 'Premium medical kit'], earn: 5 },
  { id: 'camp', tiers: ['', 'Tent, sleeping bag + pad', 'Premium ultralight camp set'], earn: 5 },
  { id: 'rope', tiers: ['', 'Climbing rope', 'Premium lightweight rope'], earn: 6 },
];
// Stage = milestones reached (0..6). Stage 6 also upgrades everything to premium.
export function owned(stage) {
  const o = {};
  for (const g of GEAR) {
    if (stage >= g.earn && g.earn > 0) o[g.id] = stage >= 6 ? 2 : 1;
    else if (g.start === 0) o[g.id] = stage >= 6 ? 2 : (stage >= g.earn && g.earn > 0 ? 1 : 0);
  }
  return o;
}
export const stageGear = (s) => GEAR.filter((g) => g.earn === s);
export const gearName = (id, tier) => GEAR.find((g) => g.id === id).tiers[tier];

