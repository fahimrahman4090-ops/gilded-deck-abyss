// main.js — game flow and input: title → branching map → combat → rewards,
// shops, rests and events, district by district, to the Dealer (or endless).
// Keyboard 1–9 plays a card, E ends the turn. ?shot=…&seed=… renders the
// deterministic scenes used for the entry screenshots (shots.json).

import { CARD_BY_ID, RELICS } from './cards.js';
import {
  newRun, nodeById, rollFoes, rollCardRewards, rollRelic, gainRelic,
  goldReward, buildShop, rollEvent, applyEventFx, upgradeRandomCard,
  buildDistrictMap, hasRelic, makeCardInstance,
} from './state.js';
import { startCombat, playCard, endTurn } from './combat.js';
import { render } from './render.js';

window.__cardById = CARD_BY_ID;
const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
let run = newRun({ seed: Number(params.get('seed')) || undefined });
let audio = null;

function blip(freq, dur = 0.09, type = 'triangle') {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}
const fanfare = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.22), i * 130));

function draw() { render(run, root); }
function go(screen) { run.screen = screen; draw(); }

function enterNode(node) {
  run.nodeId = node.id; node.done = true; run.visited.add(node.id);
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(run, node.kind, rollFoes(run, node.kind));
    go('combat'); blip(196, 0.16, 'sawtooth');
  } else if (node.kind === 'shop') { run.pending = buildShop(run); go('shop'); }
  else if (node.kind === 'rest') go('rest');
  else if (node.kind === 'treasure') {
    const relic = rollRelic(run); gainRelic(run, relic);
    run.pending = { event: { name: 'Treasure of the District', text: relic
      ? `Inside: ${relic.glyph} ${relic.name} — ${relic.text}` : 'Inside: only gilded dust. +40 gold.',
      choices: [] }, result: relic ? 'The relic hums as you take it.' : '' };
    if (!relic) run.gold += 40;
    go('event'); fanfare();
  } else { run.pending = { event: rollEvent(run), result: '' }; go('event'); }
}

function afterCombat() {
  const c = run.combat;
  run.fightsWon++;
  if (c.kind === 'elite') run.elitesSlain++;
  if (c.kind === 'boss') run.bossesSlain++;
  const gold = goldReward(run, c.kind);
  run.gold += gold;
  const relic = (c.kind === 'elite' || c.kind === 'boss') ? rollRelic(run) : null;
  if (relic) gainRelic(run, relic);
  let healed = 0;
  if (hasRelic(run, 'moon_coin')) { healed = Math.min(3, run.maxHp - run.hp); run.hp += healed; }
  run.rerollUsed = false;
  run.pending = {
    gold, relic, healed, kind: c.kind,
    cards: rollCardRewards(run, hasRelic(run, 'scholar_lens') ? 4 : 3),
    canReroll: hasRelic(run, 'sailors_compass'),
  };
  go('reward'); fanfare();
}

function leaveRewardOrRoom() {
  const wasBoss = run.pending?.kind === 'boss'
    || nodeById(run, run.nodeId)?.kind === 'boss';
  run.pending = null;
  if (wasBoss) {
    if (run.district >= 8) {
      if (run.endless) {
        run.loop++; run.district = 0; run.nodeId = null;
        run.map = buildDistrictMap(run, 0);
        run.hp = Math.min(run.maxHp, run.hp + 25);
        go('map');
      } else { go('victory'); fanfare(); }
      return;
    }
    run.district++; run.nodeId = null;
    run.map = buildDistrictMap(run, run.district);
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.18));
  }
  go('map');
}

function checkCombatEnd() {
  const c = run.combat;
  if (!c?.over) return false;
  setTimeout(() => { if (c.won) afterCombat(); else { go('defeat'); blip(110, 0.5, 'sawtooth'); } }, 650);
  return true;
}

const actions = {
  difficulty(el) {
    const keep = { seed: run.seed, endless: run.endless };
    run = newRun({ ...keep, difficulty: el.dataset.id }); draw();
  },
  endless() { run.endless = !run.endless; draw(); },
  start() { run.nodeId = null; go('map'); blip(392, 0.14); },
  restart() { run = newRun({}); go('title'); },
  node(el) { const n = nodeById(run, el.dataset.id); if (n && !n.done) enterNode(n); },
  target(el) { if (run.combat) { run.combat.target = Number(el.dataset.id); draw(); } },
  'end-turn'() {
    endTurn(run); blip(262, 0.12);
    if (!checkCombatEnd()) draw(); else draw();
  },
  'reward-card'(el) {
    run.deck.push(run.pending.cards[Number(el.dataset.id)]);
    blip(784, 0.14); leaveRewardOrRoom();
  },
  'skip-reward'() { run.gold += 8; leaveRewardOrRoom(); },
  reroll() {
    if (run.rerollUsed) return;
    run.rerollUsed = true; run.pending.canReroll = false;
    run.pending.cards = rollCardRewards(run, run.pending.cards.length); draw();
  },
  'buy-card'(el) {
    const item = run.pending.cards[Number(el.dataset.id)];
    if (item.sold || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true; run.deck.push(item.inst); blip(880, 0.12); draw();
  },
  'buy-relic'() {
    const item = run.pending.relic;
    if (!item || item.sold || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true; gainRelic(run, item.relic); fanfare(); draw();
  },
  'shop-remove'() {
    if (run.gold < run.pending.removePrice) return;
    const victim = run.deck.find((c) => c.def.rarity === 'starter');
    if (!victim) return;
    run.gold -= run.pending.removePrice;
    run.deck = run.deck.filter((c) => c.uid !== victim.uid); draw();
  },
  'shop-upgrade'() {
    if (run.gold < run.pending.upgradePrice) return;
    run.gold -= run.pending.upgradePrice; upgradeRandomCard(run); draw();
  },
  'rest-heal'() {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
    if (hasRelic(run, 'dreamcatcher')) upgradeRandomCard(run);
    leaveRewardOrRoom();
  },
  'rest-upgrade'() { upgradeRandomCard(run); upgradeRandomCard(run); leaveRewardOrRoom(); },
  'rest-gold'() { run.gold += 30; run.hp = Math.max(1, run.hp - 4); leaveRewardOrRoom(); },
  'event-choice'(el) {
    const choice = run.pending.event.choices[Number(el.dataset.id)];
    applyEventFx(run, choice.fx);
    run.pending.result = choice.result; blip(659, 0.14); draw();
  },
  leave() { leaveRewardOrRoom(); },
};

root.addEventListener('click', (event) => {
  const cardEl = event.target.closest('[data-card]');
  if (cardEl && run.screen === 'combat' && Number(cardEl.dataset.card) >= 0) {
    const res = playCard(run, Number(cardEl.dataset.card));
    if (res.ok) blip(523, 0.08); else if (run.combat) run.combat.message = res.why;
    draw(); checkCombatEnd();
    return;
  }
  const el = event.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) actions[el.dataset.action](el);
});

window.addEventListener('keydown', (event) => {
  if (run.screen === 'combat') {
    if (/^[1-9]$/.test(event.key)) {
      const res = playCard(run, Number(event.key) - 1);
      if (res.ok) blip(523, 0.08); else if (run.combat) run.combat.message = res.why;
      draw(); checkCombatEnd();
    } else if (event.key.toLowerCase() === 'e') actions['end-turn']();
  } else if (event.key === 'Enter' && run.screen === 'title') actions.start();
});

// ---- deterministic screenshot scenes (?shot=battle|title|victory|defeat) ----
function shotScene(name) {
  run = newRun({ seed: 7, difficulty: 'standard' });
  if (name === 'title') { go('title'); return; }
  // a mid-run Gambler: district 5, relics, a grown deck, a boss on the table
  run.district = 4; run.hp = 54; run.maxHp = 84; run.gold = 187;
  run.map = buildDistrictMap(run, 4);
  for (const id of ['brass_key', 'ember_locket', 'tide_pearl', 'war_banner', 'glass_dagger', 'crown_shard']) {
    gainRelic(run, RELICS.find((r) => r.id === id));
  }
  run.deck.push(...['magma_fist', 'tidal_slam', 'ironwood', 'eclipse', 'gilded_blade']
    .map((id, i) => makeCardInstance(id, i === 0)));
  run.fightsWon = 17; run.elitesSlain = 3; run.bossesSlain = 4; run.score = 1450;
  if (name === 'victory') { run.district = 8; run.bossesSlain = 9; go('victory'); return; }
  if (name === 'defeat') { run.hp = 0; go('defeat'); return; }
  if (name === 'map') { run.nodeId = run.map.rows[2][1].id; run.map.rows[2][1].done = true; go('map'); return; }
  // battle: two foes, statuses lit, a strong hand fanned
  startCombat(run, 'elite', rollFoes(run, 'elite'));
  const extra = rollFoes(run, 'battle')[0];
  run.combat.foes.push(extra);
  run.combat.foes[0].burn = 4; run.combat.foes[0].vuln = 2;
  run.combat.foes[1].weak = 1; run.combat.foes[1].hp = Math.round(extra.maxHp * 0.62);
  run.combat.block = 11; run.combat.str = 2; run.combat.thorns = 3;
  run.combat.hand = ['solar_lance', 'kindle', 'ironwood', 'spring_tide', 'void_touch']
    .map((id, i) => makeCardInstance(id, i === 0));
  run.combat.energy = 4; run.combat.maxEnergy = 4;
  run.combat.message = 'Elite fight — intent ⚔⚔ 19 incoming. Block, burn, counter.';
  go('combat');
}

const shot = params.get('shot');
if (shot) shotScene(shot); else draw();
