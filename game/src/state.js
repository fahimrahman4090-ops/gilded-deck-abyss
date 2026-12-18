// state.js — run state, seeded randomness, the branching district map,
// rewards, shops, rests and events. Combat itself lives in combat.js.

import { CARDS, CARD_BY_ID, RELICS, DISTRICTS, FOES, EVENTS, STARTER_DECK, DIFFICULTIES } from './cards.js';

// Small deterministic RNG (mulberry32) so ?seed= runs and screenshots repeat.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const randInt = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

let uid = 1;
export const makeCardInstance = (id, upgraded = false) =>
  ({ uid: uid++, id, upgraded, def: CARD_BY_ID[id] });

export function newRun({ seed = Date.now() % 100000, difficulty = 'standard', endless = false } = {}) {
  const diff = DIFFICULTIES.find((d) => d.id === difficulty) || DIFFICULTIES[1];
  const rng = makeRng(seed);
  const run = {
    seed, rng, diff, endless,
    screen: 'title',           // title | map | combat | reward | shop | rest | event | victory | defeat
    hp: diff.playerHp, maxHp: diff.playerHp, gold: 99,
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    relics: [], district: 0, loop: 1,          // loop > 1 in endless mode
    map: null, nodeId: null, visited: new Set(),
    combat: null, pending: null,               // pending reward/shop/event payload
    score: 0, fightsWon: 0, elitesSlain: 0, bossesSlain: 0,
    phoenixUsed: false, rerollUsed: false, log: [],
  };
  run.map = buildDistrictMap(run, 0);
  return run;
}

export const hasRelic = (run, id) => run.relics.includes(id);

// One district = 6 branching rows of nodes, then the boss. Each node links
// forward to 1–2 nodes in the next row, so every descent is a real choice:
// safe rests and shops versus elites guarding relics.
const NODE_KINDS = [
  ['battle', 'battle', 'event'],
  ['battle', 'shop', 'battle', 'event'],
  ['battle', 'elite', 'rest', 'battle'],
  ['event', 'battle', 'treasure', 'shop'],
  ['elite', 'battle', 'rest', 'battle'],
  ['rest', 'shop', 'battle'],
];
export function buildDistrictMap(run, district) {
  const rows = NODE_KINDS.map((kinds, r) =>
    shuffle(run.rng, kinds).map((kind, i) => ({
      id: `d${district}r${r}n${i}`, row: r, col: i, kind,
      links: [], done: false,
    })));
  const boss = { id: `d${district}boss`, row: 6, col: 1, kind: 'boss', links: [], done: false };
  for (let r = 0; r < rows.length; r++) {
    const next = r + 1 < rows.length ? rows[r + 1] : [boss];
    for (const node of rows[r]) {
      const span = next.length / rows[r].length;
      const centre = Math.min(next.length - 1, Math.floor((node.col + 0.5) * span));
      node.links = [next[centre].id];
      if (next.length > 1 && run.rng() < 0.55) {
        const alt = next[Math.max(0, Math.min(next.length - 1, centre + (run.rng() < 0.5 ? -1 : 1)))];
        if (!node.links.includes(alt.id)) node.links.push(alt.id);
      }
    }
    // guarantee every next-row node is reachable from somewhere
    for (const target of next) {
      if (!rows[r].some((n) => n.links.includes(target.id))) {
        pick(run.rng, rows[r]).links.push(target.id);
      }
    }
  }
  return { district, rows, boss, nodes: [...rows.flat(), boss] };
}

export const nodeById = (run, id) => run.map.nodes.find((n) => n.id === id);

export function reachableNodes(run) {
  if (!run.nodeId) return run.map.rows[0];
  const cur = nodeById(run, run.nodeId);
  return cur.links.map((id) => nodeById(run, id)).filter(Boolean);
}

// Foes scale with district (and endless loop); elites/bosses are fixed casts.
export function rollFoes(run, kind) {
  const scale = 1 + run.district * 0.11 + (run.loop - 1) * 0.45;
  // boss HP already escalates district by district in the table, so bosses
  // take only the endless-loop part of the scale, never both
  const mk = (def) => ({
    name: def.name, glyph: def.glyph, tier: def.tier,
    maxHp: Math.round(randInt(run.rng, def.hp[0], def.hp[1])
      * (def.tier === 'boss' ? 1 + (run.loop - 1) * 0.45 : scale) * run.diff.foeHp),
    dmg: def.dmg, intents: def.intents, intentIdx: randInt(run.rng, 0, def.intents.length - 1),
    hp: 0, block: 0, burn: 0, weak: 0, vuln: 0, str: 0,
  });
  let foes;
  if (kind === 'boss') {
    foes = [mk(FOES.filter((f) => f.tier === 'boss')[Math.min(8, run.district)])];
  } else if (kind === 'elite') {
    foes = [mk(pick(run.rng, FOES.filter((f) => f.tier === 'elite')))];
  } else {
    const normals = FOES.filter((f) => f.tier === 'normal');
    const pool = normals.slice(0, Math.min(normals.length, 4 + run.district * 2));
    const count = run.district >= 2 && run.rng() < 0.45 ? 2 : 1;
    foes = Array.from({ length: count }, () => mk(pick(run.rng, pool)));
  }
  for (const f of foes) f.hp = f.maxHp;
  return foes;
}

const RARITY_WEIGHT = { common: 55, uncommon: 33, rare: 12 };
export function rollCardRewards(run, count) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const out = [];
  while (out.length < count) {
    let roll = run.rng() * 100, rarity = 'common';
    for (const [r, w] of Object.entries(RARITY_WEIGHT)) { if (roll < w) { rarity = r; break; } roll -= w; }
    const card = pick(run.rng, pool.filter((c) => c.rarity === rarity));
    if (!out.some((c) => c.id === card.id)) out.push(makeCardInstance(card.id, run.rng() < 0.08));
  }
  return out;
}

export function rollRelic(run) {
  const left = RELICS.filter((r) => !run.relics.includes(r.id));
  return left.length ? pick(run.rng, left) : null;
}

export function gainRelic(run, relic) {
  if (!relic || hasRelic(run, relic.id)) return;
  run.relics.push(relic.id);
  if (relic.id === 'iron_heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  run.log.push(`Relic gained: ${relic.name}`);
}

export function goldReward(run, kind) {
  const base = kind === 'boss' ? randInt(run.rng, 70, 95)
    : kind === 'elite' ? randInt(run.rng, 32, 48) : randInt(run.rng, 13, 24);
  let gold = base + run.district * 3;
  if (hasRelic(run, 'coin_purse')) gold = Math.round(gold * 1.25);
  if ((kind === 'elite' || kind === 'boss') && hasRelic(run, 'grave_bell')) gold += 30;
  return gold;
}

export function buildShop(run) {
  const discount = hasRelic(run, 'merchant_seal') ? 0.75 : 1;
  const price = (base) => Math.max(1, Math.round(base * discount));
  return {
    cards: rollCardRewards(run, 5).map((inst) => ({
      inst, price: price({ common: 45, uncommon: 72, rare: 130 }[inst.def.rarity]), sold: false,
    })),
    relic: (() => { const r = rollRelic(run); return r ? { relic: r, price: price(150), sold: false } : null; })(),
    removePrice: price(75), upgradePrice: price(60),
  };
}

export const rollEvent = (run) => pick(run.rng, EVENTS);
export const districtInfo = (run) => DISTRICTS[Math.min(8, run.district)];

export function applyEventFx(run, fx) {
  if (fx.gold) run.gold = Math.max(0, run.gold + fx.gold);
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.hp) run.hp = Math.max(1, run.hp + fx.hp);
  if (fx.card) run.deck.push(makeCardInstance(pick(run.rng, CARDS.filter((c) => c.rarity === 'rare')).id));
  if (fx.relic) gainRelic(run, rollRelic(run));
  if (fx.upgrade) upgradeRandomCard(run);
  if (fx.remove && run.deck.length > 5) {
    const starters = run.deck.filter((c) => c.def.rarity === 'starter');
    const victim = starters.length ? starters[0] : run.deck[0];
    run.deck = run.deck.filter((c) => c.uid !== victim.uid);
  }
}

export function upgradeRandomCard(run) {
  const plain = run.deck.filter((c) => !c.upgraded);
  if (plain.length) pick(run.rng, plain).upgraded = true;
}

export function finalScore(run) {
  return run.score + run.fightsWon * 25 + run.elitesSlain * 120
    + run.bossesSlain * 300 + run.gold + run.deck.length * 5 + run.relics.length * 40;
}
