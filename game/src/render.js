// render.js — draws every screen as DOM: title, branching map, the combat
// table (your hand, the opponent's hand and intent, life totals), rewards,
// shop, rest, events, victory and defeat. Input is wired in main.js.

import { SUITS, RELIC_BY_ID, DISTRICTS, COUNTS, DIFFICULTIES } from './cards.js';
import { foeIntent, cardCost, cardFx } from './combat.js';
import { districtInfo, reachableNodes, finalScore } from './state.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(inst, { playable = false, index = -1, small = false } = {}) {
  const d = inst.def, suit = SUITS[d.suit], fx = cardFx(inst);
  const cost = playable && window.__run ? cardCost(window.__run, inst) : d.cost;
  const pips = '◆'.repeat(Math.max(0, fx.dmg || fx.block || 0) > 14 ? 3
    : Math.max(0, fx.dmg || fx.block || 0) > 7 ? 2 : 1);
  return `<button class="card rarity-${d.rarity} ${inst.upgraded ? 'upgraded' : ''} ${small ? 'small' : ''}"
      style="--suit:${suit.color};--soft:${suit.soft}" data-card="${index}"
      ${playable ? '' : 'tabindex="-1"'} aria-label="${esc(d.name)}, cost ${cost}. ${esc(d.text)}">
    <span class="cost">${cost}</span>
    <span class="suit-glyph">${suit.glyph}</span>
    <span class="card-name">${esc(d.name)}${inst.upgraded ? '+' : ''}</span>
    <span class="card-art">${suit.glyph}<i>${pips}</i></span>
    <span class="card-type">${d.type} · ${suit.name}</span>
    <span class="card-text">${esc(d.text)}</span>
    ${index >= 0 && index < 9 ? `<span class="hotkey">${index + 1}</span>` : ''}
  </button>`;
}

function hudHtml(run) {
  const d = districtInfo(run);
  return `<header class="hud">
    <div class="hud-brand">✧ GILDED DECK</div>
    <div class="hud-stat hp">♥ ${run.hp}<small>/${run.maxHp}</small></div>
    <div class="hud-stat gold">✧ ${run.gold} gold</div>
    <div class="hud-stat">🂠 ${run.deck.length} cards</div>
    <div class="hud-stat district" style="--hue:${d.hue}">
      District ${run.district + 1}/9 · ${esc(d.name)}${run.loop > 1 ? ` · Loop ${run.loop}` : ''}
    </div>
    <div class="hud-stat">Score ${finalScore(run)}</div>
    <div class="hud-relics">${run.relics.map((id) => {
      const r = RELIC_BY_ID[id];
      return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}</span>`;
    }).join('') || '<span class="relic-none">no relics yet</span>'}</div>
  </header>`;
}

function districtPips(run) {
  return `<div class="district-pips">${DISTRICTS.map((d, i) =>
    `<span class="pip ${i < run.district ? 'done' : i === run.district ? 'here' : ''}"
      style="--hue:${d.hue}" title="${esc(d.name)}">${i + 1}</span>`).join('<i>—</i>')}</div>`;
}

export function titleHtml(run) {
  const fan = ['solar_lance', 'leviathan_song', 'worldtree', 'annihilate', 'jackpot'];
  return `<section class="screen title-screen">
    <div class="title-glow"></div>
    <p class="title-kicker">A ROGUELIKE DECKBUILDER IN A DROWNED, GILDED CITY</p>
    <h1>GILDED DECK</h1>
    <h2>— ABYSS OF THE NINE DISTRICTS —</h2>
    <p class="title-counts">${COUNTS.cards} cards · ${COUNTS.relics} relics · ${COUNTS.districts} districts ·
      ${COUNTS.foes} foes &amp; bosses · branching maps · elites · shops · events · endless mode</p>
    <div class="title-fan">${fan.map((id, i) =>
      cardHtml({ id, upgraded: i === 2, def: window.__cardById[id] }, {})).join('')}</div>
    <div class="difficulty-row" role="group" aria-label="Difficulty">
      ${DIFFICULTIES.map((d) => `<button class="diff ${run.diff.id === d.id ? 'chosen' : ''}"
        data-action="difficulty" data-id="${d.id}"><b>${d.name}</b><small>${d.blurb}</small></button>`).join('')}
      <button class="diff ${run.endless ? 'chosen' : ''}" data-action="endless">
        <b>Endless ${run.endless ? 'ON' : 'OFF'}</b><small>After the Dealer, descend again, harder.</small></button>
    </div>
    <button class="big-btn" data-action="start">▶ &nbsp;BEGIN THE DESCENT</button>
    <p class="howto">Mouse or keys <b>1–9</b> play a card · <b>E</b> ends the turn · read the foe's
      intent and hand, counter it, build a deck across 9 districts and beat <b>THE DEALER</b>.</p>
  </section>`;
}

const NODE_ICON = { battle: '⚔', elite: '☠', boss: '♛', shop: '✧', rest: '♨', event: '?', treasure: '⚷' };
const NODE_LABEL = { battle: 'Battle', elite: 'ELITE', boss: 'BOSS', shop: 'Shop', rest: 'Rest', event: 'Event', treasure: 'Treasure' };

export function mapHtml(run) {
  const d = districtInfo(run);
  const reach = new Set(reachableNodes(run).map((n) => n.id));
  const rows = [...run.map.rows].reverse();
  return `${hudHtml(run)}<section class="screen map-screen">
    <h2 class="screen-title" style="color:${d.hue}">District ${run.district + 1} — ${esc(d.name)}</h2>
    <p class="screen-sub">${esc(d.blurb)} Choose your path: elites guard relics, rests mend you.</p>
    ${districtPips(run)}
    <div class="map">
      <div class="map-row boss-row">${nodeHtml(run, run.map.boss, reach)}</div>
      ${rows.map((row) => `<div class="map-row">${row.map((n) => nodeHtml(run, n, reach)).join('')}</div>`).join('')}
      <div class="map-start">▲ you are ${run.nodeId ? 'climbing' : 'at the gate'} ▲</div>
    </div>
  </section>`;
}
function nodeHtml(run, node, reach) {
  const here = run.nodeId === node.id;
  const can = reach.has(node.id) && !node.done;
  return `<button class="node kind-${node.kind} ${can ? 'reachable' : ''} ${node.done ? 'done' : ''} ${here ? 'here' : ''}"
    data-action="node" data-id="${node.id}" ${can ? '' : 'disabled'}
    title="${NODE_LABEL[node.kind]}"><span class="node-icon">${NODE_ICON[node.kind]}</span>
    <small>${NODE_LABEL[node.kind]}</small></button>`;
}

function foeHtml(run, foe, i) {
  const c = run.combat, intent = foeIntent(run, foe);
  const hpPct = Math.max(0, Math.round((foe.hp / foe.maxHp) * 100));
  const statuses = [
    foe.burn ? `<span class="status burn">▲ Burn ${foe.burn}</span>` : '',
    foe.weak ? `<span class="status weak">✦ Weak ${foe.weak}</span>` : '',
    foe.vuln ? `<span class="status vuln">◎ Vulnerable ${foe.vuln}</span>` : '',
    foe.str ? `<span class="status buff">▲ Str +${foe.str}</span>` : '',
    foe.block ? `<span class="status block">🛡 ${foe.block}</span>` : '',
  ].join('');
  return `<div class="foe ${foe.dead ? 'dead' : ''} ${c.target === i ? 'targeted' : ''}" data-action="target" data-id="${i}">
    <div class="foe-hand" title="The opponent's hand">${'<span class="card-back"></span>'.repeat(foe.handSize || 3)}
      <span class="intent" title="What they will do next">${intent.label}</span></div>
    <div class="foe-portrait">${foe.glyph}</div>
    <div class="foe-name">${esc(foe.name)}</div>
    <div class="hpbar"><i style="width:${hpPct}%"></i><span>♥ ${foe.hp} / ${foe.maxHp}</span></div>
    <div class="statuses">${statuses}</div>
    ${c.floaters.filter((f) => f.side === 'foe' && f.index === i)
      .map((f) => `<span class="floater ${f.cls}">${esc(f.text)}</span>`).join('')}
  </div>`;
}

export function combatHtml(run) {
  const c = run.combat, d = districtInfo(run);
  const energyPips = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="energy-pip ${i < c.energy ? 'full' : ''}"></span>`).join('');
  return `${hudHtml(run)}<section class="screen combat-screen">
    <div class="combat-top">
      <div class="combat-where" style="color:${d.hue}">${esc(d.name)} · Turn ${c.turn} ·
        ${c.kind === 'boss' ? 'BOSS FIGHT' : c.kind === 'elite' ? 'ELITE FIGHT' : 'Battle'}</div>
      ${districtPips(run)}
      <div class="combat-message">${esc(c.message)}</div>
    </div>
    <div class="foes">${c.foes.map((f, i) => foeHtml(run, f, i)).join('')}</div>
    <div class="table-line"><span>✧</span></div>
    <div class="player-zone">
      <div class="player-card">
        <div class="player-portrait">✧</div>
        <div class="player-name">THE GAMBLER (you)</div>
        <div class="hpbar player"><i style="width:${Math.round((run.hp / run.maxHp) * 100)}%"></i>
          <span>♥ ${run.hp} / ${run.maxHp}</span></div>
        <div class="statuses">
          ${c.block ? `<span class="status block">🛡 Block ${c.block}</span>` : ''}
          ${c.str ? `<span class="status buff">▲ Strength +${c.str}</span>` : ''}
          ${c.thorns ? `<span class="status thorns">◆ Thorns ${c.thorns}</span>` : ''}
        </div>
        ${c.floaters.filter((f) => f.side === 'player')
          .map((f) => `<span class="floater ${f.cls}">${esc(f.text)}</span>`).join('')}
      </div>
      <div class="piles">
        <div class="pile">🂠<b>${c.drawPile.length}</b><small>draw</small></div>
        <div class="energy" title="Energy">${energyPips}<b>${c.energy}/${c.maxEnergy}</b></div>
        <div class="pile">🂡<b>${c.discard.length}</b><small>discard</small></div>
        <button class="end-turn" data-action="end-turn">END TURN <small>(E)</small></button>
      </div>
    </div>
    <div class="hand">${c.hand.map((inst, i) => {
      const afford = cardCost(run, inst) <= c.energy;
      return `<div class="hand-slot ${afford ? '' : 'unaffordable'}">${cardHtml(inst, { playable: true, index: i })}</div>`;
    }).join('') || '<p class="empty-hand">Hand empty — end the turn.</p>'}</div>
  </section>`;
}

export function rewardHtml(run) {
  const p = run.pending;
  return `${hudHtml(run)}<section class="screen reward-screen">
    <h2 class="screen-title">⚔ VICTORY</h2>
    <p class="screen-sub">+${p.gold} gold${p.relic ? ` · Relic: <b>${esc(p.relic.name)}</b> — ${esc(p.relic.text)}` : ''}
      ${p.healed ? ` · healed ${p.healed}` : ''}. Choose a card for your deck:</p>
    <div class="reward-cards">${p.cards.map((inst, i) =>
      `<div class="reward-slot" data-action="reward-card" data-id="${i}">${cardHtml(inst, {})}</div>`).join('')}</div>
    <div class="row-btns">
      ${p.canReroll ? '<button class="btn" data-action="reroll">↻ Re-roll (Sailor\'s Compass)</button>' : ''}
      <button class="btn" data-action="skip-reward">Skip — keep the deck lean</button>
    </div>
  </section>`;
}

export function shopHtml(run) {
  const s = run.pending;
  return `${hudHtml(run)}<section class="screen shop-screen">
    <h2 class="screen-title">✧ The Gilded Stall</h2>
    <p class="screen-sub">"Cards, relics, regrets — everything must go." You have <b>${run.gold} gold</b>.</p>
    <div class="reward-cards">${s.cards.map((item, i) => `
      <div class="shop-slot ${item.sold ? 'sold' : ''}">
        ${cardHtml(item.inst, {})}
        <button class="btn price" data-action="buy-card" data-id="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
          ${item.sold ? 'SOLD' : `Buy · ${item.price} gold`}</button>
      </div>`).join('')}</div>
    <div class="row-btns">
      ${s.relic ? `<button class="btn" data-action="buy-relic" ${s.relic.sold || run.gold < s.relic.price ? 'disabled' : ''}>
        ${s.relic.relic.glyph} ${esc(s.relic.relic.name)} — ${esc(s.relic.relic.text)} · ${s.relic.price} gold</button>` : ''}
      <button class="btn" data-action="shop-remove" ${run.gold < s.removePrice ? 'disabled' : ''}>
        Remove a starter card · ${s.removePrice} gold</button>
      <button class="btn" data-action="shop-upgrade" ${run.gold < s.upgradePrice ? 'disabled' : ''}>
        Upgrade a random card · ${s.upgradePrice} gold</button>
      <button class="btn primary" data-action="leave">Leave →</button>
    </div>
  </section>`;
}

export function restHtml(run) {
  return `${hudHtml(run)}<section class="screen rest-screen">
    <h2 class="screen-title">♨ A Dry Alcove</h2>
    <p class="screen-sub">For once, the water is only ankle-deep. ♥ ${run.hp}/${run.maxHp}</p>
    <div class="choice-cards">
      <button class="choice" data-action="rest-heal"><b>Rest</b><span>Heal ${Math.round(run.maxHp * 0.3)} HP (30%)</span></button>
      <button class="choice" data-action="rest-upgrade"><b>Sharpen</b><span>Upgrade a random card (+50% numbers)</span></button>
      <button class="choice" data-action="rest-gold"><b>Search the silt</b><span>Find 30 gold, lose 4 HP to leeches</span></button>
    </div>
  </section>`;
}

export function eventHtml(run) {
  const ev = run.pending.event;
  return `${hudHtml(run)}<section class="screen event-screen">
    <h2 class="screen-title">? ${esc(ev.name)}</h2>
    <p class="screen-sub event-text">${esc(ev.text)}</p>
    ${run.pending.result ? `<p class="event-result">${esc(run.pending.result)}</p>
      <button class="big-btn" data-action="leave">Continue →</button>`
    : `<div class="choice-cards">${ev.choices.map((ch, i) =>
        `<button class="choice" data-action="event-choice" data-id="${i}"><b>${esc(ch.label)}</b></button>`).join('')}</div>`}
  </section>`;
}

export function endHtml(run, won) {
  return `<section class="screen end-screen ${won ? 'victory' : 'defeat'}">
    <div class="end-glyph">${won ? '♛' : '♟'}</div>
    <h1>${won ? 'THE DEALER FOLDS' : 'THE ABYSS KEEPS YOU'}</h1>
    <h2>${won ? 'VICTORY — the nine districts are yours' : `DEFEAT — drowned in ${esc(districtInfo(run).name)}`}</h2>
    <div class="end-stats">
      <div><b>${finalScore(run)}</b><small>final score</small></div>
      <div><b>${run.fightsWon}</b><small>fights won</small></div>
      <div><b>${run.elitesSlain}</b><small>elites slain</small></div>
      <div><b>${run.bossesSlain}</b><small>bosses slain</small></div>
      <div><b>${run.deck.length}</b><small>cards built</small></div>
      <div><b>${run.relics.length}</b><small>relics held</small></div>
      <div><b>${run.gold}</b><small>gold kept</small></div>
      <div><b>${run.district + 1}/9</b><small>district reached</small></div>
    </div>
    <p class="end-deck">${run.relics.map((id) => RELIC_BY_ID[id].glyph).join(' ') || 'No relics — a brave, bare descent.'}</p>
    <button class="big-btn" data-action="restart">↻ &nbsp;SHUFFLE UP AND DESCEND AGAIN</button>
  </section>`;
}

export function render(run, root) {
  window.__run = run;
  const html = {
    title: () => titleHtml(run),
    map: () => mapHtml(run),
    combat: () => combatHtml(run),
    reward: () => rewardHtml(run),
    shop: () => shopHtml(run),
    rest: () => restHtml(run),
    event: () => eventHtml(run),
    victory: () => endHtml(run, true),
    defeat: () => endHtml(run, false),
  }[run.screen]();
  root.innerHTML = html;
}
