// combat.js — the turn-based card battle: energy, hand, draw/discard piles,
// block, Burn/Weak/Vulnerable/Thorns, readable enemy intents and an enemy
// hand you can see (backs + the card they are about to play).

import { upgradedFx } from './cards.js';
import { shuffle, randInt, hasRelic } from './state.js';

export function startCombat(run, kind, foes) {
  const combat = {
    kind, foes, turn: 0, over: false, won: false,
    drawPile: shuffle(run.rng, run.deck), hand: [], discard: [], exhausted: [],
    energy: 0, maxEnergy: 3 + (hasRelic(run, 'crown_shard') ? 1 : 0),
    block: hasRelic(run, 'brass_key') ? 6 : 0,
    str: hasRelic(run, 'war_banner') ? 1 : 0,
    thorns: hasRelic(run, 'thorn_circlet') ? 3 : 0,
    cardsPlayedThisTurn: 0, attacksPlayed: 0, target: 0,
    floaters: [], message: '',
  };
  for (const foe of foes) {
    if (hasRelic(run, 'ember_locket')) foe.burn += 3;
    if (hasRelic(run, 'void_eye')) { foe.weak += 1; foe.vuln += 1; }
    foe.handSize = randInt(run.rng, 3, 5);   // the opponent's visible hand
  }
  run.combat = combat;
  beginPlayerTurn(run, true);
  return combat;
}

export function foeIntent(run, foe) {
  const kind = foe.intents[foe.intentIdx % foe.intents.length];
  const base = Math.round(((foe.dmg[0] + foe.dmg[1]) / 2) * run.diff.foeDmg) + foe.str;
  const label = {
    atk: `⚔ ${Math.max(1, Math.round(base * (foe.weak ? 0.75 : 1)))}`,
    heavy: `⚔⚔ ${Math.max(1, Math.round(base * 1.7 * (foe.weak ? 0.75 : 1)))}`,
    guard: '🛡 Guard', buff: '▲ Strength', hex: '✦ Hex', drain: '♥ Drain',
  }[kind];
  return { kind, label };
}

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(run.rng, c.discard); c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.cardsPlayedThisTurn = 0;
  c.energy = c.maxEnergy
    + (first && hasRelic(run, 'swift_boots') ? 1 : 0);
  if (!first) c.block = hasRelic(run, 'gilded_scales') ? Math.floor(c.block / 2) : 0;
  drawCards(run, 5 + (first && hasRelic(run, 'tide_pearl') ? 1 : 0));
  c.message = first ? 'Your move — read their intent, then strike.' : `Turn ${c.turn}. Your move.`;
}

export function cardCost(run, inst) {
  const c = run.combat;
  if (hasRelic(run, 'storm_bottle') && c.cardsPlayedThisTurn === 2) return 0;
  return inst.def.cost;
}

export function cardFx(inst) {
  return inst.upgraded ? upgradedFx(inst.def) : inst.def.fx;
}

function floater(run, side, index, text, cls) {
  run.combat.floaters.push({ side, index, text, cls, id: Math.random() });
}

function damageFoe(run, foe, amount, index) {
  let dealt = amount;
  if (foe.block > 0) { const soaked = Math.min(foe.block, dealt); foe.block -= soaked; dealt -= soaked; }
  foe.hp -= dealt;
  floater(run, 'foe', index, dealt > 0 ? `−${dealt}` : 'Blocked', dealt > 0 ? 'hurt' : 'block');
  if (foe.hp <= 0 && !foe.dead) {
    foe.dead = true; foe.hp = 0;
    floater(run, 'foe', index, 'SLAIN', 'slain');
    if (hasRelic(run, 'blood_ruby')) run.hp = Math.min(run.maxHp, run.hp + 1);
    run.score += foe.tier === 'boss' ? 300 : foe.tier === 'elite' ? 120 : 25;
  }
}

function damagePlayer(run, amount) {
  const c = run.combat;
  let dealt = amount;
  if (c.block > 0) { const soaked = Math.min(c.block, dealt); c.block -= soaked; dealt -= soaked; }
  run.hp -= dealt;
  floater(run, 'player', 0, dealt > 0 ? `−${dealt} HP` : 'Blocked!', dealt > 0 ? 'hurt' : 'block');
  if (dealt > 0 && hasRelic(run, 'obsidian_mirror')) {
    const foe = c.foes.find((f) => !f.dead);
    if (foe) damageFoe(run, foe, 2, c.foes.indexOf(foe));
  }
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenix_feather') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.round(run.maxHp * 0.3);
      c.message = 'The Phoenix Feather burns — you rise again!';
      floater(run, 'player', 0, 'REVIVED', 'heal');
    } else {
      run.hp = 0; c.over = true; c.won = false;
    }
  }
}

export function playCard(run, handIndex) {
  const c = run.combat;
  if (!c || c.over) return { ok: false, why: 'The fight is over.' };
  const inst = c.hand[handIndex];
  if (!inst) return { ok: false, why: 'No such card.' };
  const cost = cardCost(run, inst);
  if (cost > c.energy) return { ok: false, why: 'Not enough Energy.' };
  c.energy -= cost;
  c.hand.splice(handIndex, 1);
  c.cardsPlayedThisTurn++;
  const fx = cardFx(inst);
  const living = c.foes.map((f, i) => [f, i]).filter(([f]) => !f.dead);
  const targetPair = living.find(([, i]) => i === c.target) || living[0];
  const targets = fx.all ? living : (targetPair ? [targetPair] : []);

  if (fx.dmg) {
    c.attacksPlayed++;
    let per = fx.dmg + c.str + (inst.upgraded && hasRelic(run, 'abyssal_ink') ? 2 : 0);
    if (c.attacksPlayed === 1 && hasRelic(run, 'glass_dagger')) per += 8;
    for (const [foe, i] of targets) {
      for (let h = 0; h < (fx.hits || 1); h++) {
        if (foe.dead) break;
        damageFoe(run, foe, Math.round(per * (foe.vuln > 0 ? 1.5 : 1)), i);
      }
    }
  }
  for (const [foe] of targets) {
    if (fx.burn) foe.burn += fx.burn;
    if (fx.weak) foe.weak += fx.weak;
    if (fx.vuln) foe.vuln += fx.vuln;
  }
  if (fx.block) { c.block += fx.block; floater(run, 'player', 0, `+${fx.block} Block`, 'block'); }
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.str) c.str += fx.str;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); floater(run, 'player', 0, `+${fx.heal} HP`, 'heal'); }
  if (fx.gold) run.gold += fx.gold;
  if (fx.self) damagePlayer(run, fx.self);
  if (fx.draw) drawCards(run, fx.draw);
  (fx.exhaust ? c.exhausted : c.discard).push(inst);
  c.message = `${inst.def.name}${inst.upgraded ? '+' : ''} played.`;
  checkVictory(run);
  return { ok: true };
}

function checkVictory(run) {
  const c = run.combat;
  if (c.foes.every((f) => f.dead)) { c.over = true; c.won = true; }
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  // foes act on their telegraphed intent — readable, counterable
  for (const [i, foe] of c.foes.entries()) {
    if (foe.dead || c.over) continue;
    if (foe.burn > 0) {
      damageFoe(run, foe, foe.burn, i);
      floater(run, 'foe', i, `Burn ${foe.burn}`, 'burn');
      if (!hasRelic(run, 'eternal_candle')) foe.burn = Math.max(0, foe.burn - 1);
      if (foe.dead) continue;
    }
    const { kind } = foeIntent(run, foe);
    const base = randInt(run.rng, foe.dmg[0], foe.dmg[1]) * run.diff.foeDmg + foe.str;
    const weakened = foe.weak > 0 ? 0.75 : 1;
    if (kind === 'atk') damagePlayer(run, Math.max(1, Math.round(base * weakened)));
    else if (kind === 'heavy') damagePlayer(run, Math.max(1, Math.round(base * 1.7 * weakened)));
    else if (kind === 'guard') { foe.block += 8 + run.district; floater(run, 'foe', i, '+Block', 'block'); }
    else if (kind === 'buff') { foe.str += 2; floater(run, 'foe', i, '+2 Strength', 'buff'); }
    else if (kind === 'hex') { c.str = Math.max(0, c.str - 1); floater(run, 'player', 0, 'Hexed −1 Str', 'burn'); }
    else if (kind === 'drain') {
      const before = run.hp;
      damagePlayer(run, Math.max(1, Math.round(base * 0.8 * weakened)));
      foe.hp = Math.min(foe.maxHp, foe.hp + Math.max(0, before - run.hp));
    }
    if (c.thorns > 0 && (kind === 'atk' || kind === 'heavy' || kind === 'drain') && !foe.dead) {
      damageFoe(run, foe, c.thorns, i);
    }
    foe.weak = Math.max(0, foe.weak - 1);
    foe.vuln = Math.max(0, foe.vuln - 1);
    foe.intentIdx++;
    foe.handSize = randInt(run.rng, 3, 5);
  }
  checkVictory(run);
  if (!c.over) beginPlayerTurn(run);
}
