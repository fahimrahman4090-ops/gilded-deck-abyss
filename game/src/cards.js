// cards.js — every card, relic, foe, district and event in Gilded Deck: Abyss.
// Four suits, each with its own colour, shape and play style:
//   Ember (triangle, burn) · Tide (drop, draw/energy) · Thorn (leaf, block/poison-thorns)
//   Void (diamond, weaken/vulnerable, big finishers)

export const SUITS = {
  ember: { name: 'Ember', glyph: '▲', color: '#ff7a3c', soft: '#ffd9c2' },
  tide:  { name: 'Tide',  glyph: '●', color: '#39c2d7', soft: '#c8f2f8' },
  thorn: { name: 'Thorn', glyph: '◆', color: '#7ed957', soft: '#dcf7c9' },
  void:  { name: 'Void',  glyph: '✦', color: '#b78bff', soft: '#e9dcff' },
  plain: { name: 'Gilded', glyph: '✧', color: '#f2c14e', soft: '#fdeed0' },
};

// cost, type, rarity and a small effect vocabulary the combat engine reads:
// dmg/hits, block, draw, energy, heal, burn, weak, vuln, str, thorns, gold,
// self (damage to you), exhaust (gone for the fight), all (hits every foe).
const C = (id, name, suit, cost, type, rarity, fx, text) =>
  ({ id, name, suit, cost, type, rarity, fx, text });

export const CARDS = [
  // ---- starter deck ----
  C('gilded_strike', 'Gilded Strike', 'plain', 1, 'Attack', 'starter', { dmg: 6 }, 'Deal 6 damage.'),
  C('gilded_guard', 'Gilded Guard', 'plain', 1, 'Skill', 'starter', { block: 5 }, 'Gain 5 Block.'),
  C('coin_toss', 'Coin Toss', 'plain', 0, 'Attack', 'starter', { dmg: 3, gold: 1 }, 'Deal 3 damage. Gain 1 gold.'),
  // ---- Ember: burn and burst ----
  C('ember_jab', 'Ember Jab', 'ember', 0, 'Attack', 'common', { dmg: 4 }, 'Deal 4 damage.'),
  C('kindle', 'Kindle', 'ember', 1, 'Attack', 'common', { dmg: 5, burn: 2 }, 'Deal 5 damage. Apply 2 Burn.'),
  C('cinder_fan', 'Cinder Fan', 'ember', 1, 'Attack', 'common', { dmg: 3, hits: 2 }, 'Deal 3 damage twice.'),
  C('ash_veil', 'Ash Veil', 'ember', 1, 'Skill', 'common', { block: 7 }, 'Gain 7 Block.'),
  C('stoke', 'Stoke the Coals', 'ember', 1, 'Skill', 'common', { energy: 1, draw: 1 }, 'Gain 1 Energy. Draw 1 card.'),
  C('magma_fist', 'Magma Fist', 'ember', 2, 'Attack', 'uncommon', { dmg: 13, burn: 2 }, 'Deal 13 damage. Apply 2 Burn.'),
  C('wildfire', 'Wildfire', 'ember', 2, 'Attack', 'uncommon', { dmg: 7, all: 1, burn: 3 }, 'Deal 7 damage to ALL foes. Apply 3 Burn.'),
  C('phoenix_heart', 'Phoenix Heart', 'ember', 2, 'Power', 'uncommon', { heal: 6, str: 1 }, 'Heal 6. Gain 1 Strength.'),
  C('inferno_pact', 'Inferno Pact', 'ember', 1, 'Skill', 'uncommon', { self: 3, energy: 2, draw: 2 }, 'Lose 3 HP. Gain 2 Energy. Draw 2.'),
  C('solar_lance', 'Solar Lance', 'ember', 3, 'Attack', 'rare', { dmg: 24, burn: 4 }, 'Deal 24 damage. Apply 4 Burn.'),
  C('heart_of_ash', 'Heart of Ash', 'ember', 2, 'Power', 'rare', { str: 2, block: 6 }, 'Gain 2 Strength and 6 Block.'),
  C('meteor_call', 'Meteor Call', 'ember', 3, 'Attack', 'rare', { dmg: 16, all: 1, exhaust: 1 }, 'Deal 16 damage to ALL foes. Exhaust.'),
  // ---- Tide: draw, energy, flow ----
  C('ripple', 'Ripple', 'tide', 0, 'Skill', 'common', { draw: 1, block: 3 }, 'Draw 1 card. Gain 3 Block.'),
  C('undertow', 'Undertow', 'tide', 1, 'Attack', 'common', { dmg: 6, weak: 1 }, 'Deal 6 damage. Apply 1 Weak.'),
  C('spring_tide', 'Spring Tide', 'tide', 1, 'Skill', 'common', { draw: 2 }, 'Draw 2 cards.'),
  C('foam_shield', 'Foam Shield', 'tide', 1, 'Skill', 'common', { block: 6, draw: 1 }, 'Gain 6 Block. Draw 1 card.'),
  C('current', 'Swift Current', 'tide', 0, 'Skill', 'common', { energy: 1, exhaust: 1 }, 'Gain 1 Energy. Exhaust.'),
  C('tidal_slam', 'Tidal Slam', 'tide', 2, 'Attack', 'uncommon', { dmg: 11, draw: 1 }, 'Deal 11 damage. Draw 1 card.'),
  C('deep_breath', 'Deep Breath', 'tide', 1, 'Skill', 'uncommon', { heal: 5, draw: 1 }, 'Heal 5. Draw 1 card.'),
  C('whirlpool', 'Whirlpool', 'tide', 2, 'Attack', 'uncommon', { dmg: 5, hits: 3 }, 'Deal 5 damage 3 times.'),
  C('moonwell', 'Moonwell', 'tide', 2, 'Power', 'uncommon', { energy: 1, draw: 2, block: 4 }, 'Gain 1 Energy, 4 Block. Draw 2.'),
  C('leviathan_song', 'Leviathan Song', 'tide', 3, 'Attack', 'rare', { dmg: 20, weak: 2, draw: 2 }, 'Deal 20 damage. Apply 2 Weak. Draw 2.'),
  C('second_wind', 'Second Wind', 'tide', 1, 'Skill', 'rare', { heal: 9, exhaust: 1 }, 'Heal 9. Exhaust.'),
  C('floodgate', 'Floodgate', 'tide', 2, 'Attack', 'rare', { dmg: 9, all: 1, draw: 2 }, 'Deal 9 damage to ALL foes. Draw 2.'),
  // ---- Thorn: block, thorns, patience ----
  C('briar_snap', 'Briar Snap', 'thorn', 1, 'Attack', 'common', { dmg: 6, thorns: 2 }, 'Deal 6 damage. Gain 2 Thorns.'),
  C('bark_wall', 'Bark Wall', 'thorn', 1, 'Skill', 'common', { block: 8 }, 'Gain 8 Block.'),
  C('seedling', 'Seedling', 'thorn', 0, 'Skill', 'common', { block: 4, heal: 2 }, 'Gain 4 Block. Heal 2.'),
  C('thorn_whip', 'Thorn Whip', 'thorn', 1, 'Attack', 'common', { dmg: 7, vuln: 1 }, 'Deal 7 damage. Apply 1 Vulnerable.'),
  C('rootbind', 'Rootbind', 'thorn', 1, 'Skill', 'common', { weak: 2, block: 4 }, 'Apply 2 Weak. Gain 4 Block.'),
  C('ironwood', 'Ironwood Stance', 'thorn', 2, 'Skill', 'uncommon', { block: 14, thorns: 3 }, 'Gain 14 Block. Gain 3 Thorns.'),
  C('venom_bloom', 'Venom Bloom', 'thorn', 1, 'Attack', 'uncommon', { dmg: 4, burn: 3 }, 'Deal 4 damage. Apply 3 Burn (venom).'),
  C('overgrowth', 'Overgrowth', 'thorn', 2, 'Power', 'uncommon', { thorns: 5, block: 8 }, 'Gain 5 Thorns and 8 Block.'),
  C('harvest', 'Harvest Moon', 'thorn', 2, 'Skill', 'uncommon', { heal: 8, gold: 6 }, 'Heal 8. Gain 6 gold.'),
  C('worldtree', 'Worldtree Root', 'thorn', 3, 'Skill', 'rare', { block: 22, heal: 6 }, 'Gain 22 Block. Heal 6.'),
  C('briar_crown', 'Briar Crown', 'thorn', 2, 'Power', 'rare', { thorns: 8, str: 1 }, 'Gain 8 Thorns and 1 Strength.'),
  C('thornfall', 'Thornfall', 'thorn', 2, 'Attack', 'rare', { dmg: 12, all: 1, thorns: 2 }, 'Deal 12 damage to ALL foes. Gain 2 Thorns.'),
  // ---- Void: debuffs and finishers ----
  C('void_touch', 'Void Touch', 'void', 1, 'Attack', 'common', { dmg: 7, vuln: 1 }, 'Deal 7 damage. Apply 1 Vulnerable.'),
  C('gloom', 'Gloom', 'void', 1, 'Skill', 'common', { weak: 2, draw: 1 }, 'Apply 2 Weak. Draw 1 card.'),
  C('starless_guard', 'Starless Guard', 'void', 1, 'Skill', 'common', { block: 7, weak: 1 }, 'Gain 7 Block. Apply 1 Weak.'),
  C('siphon', 'Siphon', 'void', 1, 'Attack', 'common', { dmg: 5, heal: 3 }, 'Deal 5 damage. Heal 3.'),
  C('dark_bargain', 'Dark Bargain', 'void', 0, 'Skill', 'common', { self: 2, draw: 2 }, 'Lose 2 HP. Draw 2 cards.'),
  C('eclipse', 'Eclipse', 'void', 2, 'Attack', 'uncommon', { dmg: 12, weak: 1, vuln: 1 }, 'Deal 12 damage. Apply 1 Weak, 1 Vulnerable.'),
  C('gravity_well', 'Gravity Well', 'void', 2, 'Skill', 'uncommon', { block: 10, vuln: 2 }, 'Gain 10 Block. Apply 2 Vulnerable.'),
  C('soul_rend', 'Soul Rend', 'void', 2, 'Attack', 'uncommon', { dmg: 15, self: 2 }, 'Deal 15 damage. Lose 2 HP.'),
  C('void_mirror', 'Void Mirror', 'void', 1, 'Skill', 'uncommon', { block: 5, thorns: 4 }, 'Gain 5 Block and 4 Thorns.'),
  C('annihilate', 'Annihilate', 'void', 3, 'Attack', 'rare', { dmg: 30, exhaust: 1 }, 'Deal 30 damage. Exhaust.'),
  C('event_horizon', 'Event Horizon', 'void', 3, 'Power', 'rare', { str: 2, draw: 2, weak: 2 }, 'Gain 2 Strength. Draw 2. Apply 2 Weak to all.'),
  C('star_eater', 'Star Eater', 'void', 2, 'Attack', 'rare', { dmg: 10, hits: 2, heal: 4 }, 'Deal 10 damage twice. Heal 4.'),
  // ---- Gilded: gold and greed ----
  C('gilded_blade', 'Gilded Blade', 'plain', 1, 'Attack', 'uncommon', { dmg: 8, gold: 3 }, 'Deal 8 damage. Gain 3 gold.'),
  C('vault_door', 'Vault Door', 'plain', 2, 'Skill', 'uncommon', { block: 16 }, 'Gain 16 Block.'),
  C('midas_touch', 'Midas Touch', 'plain', 1, 'Skill', 'rare', { gold: 18, exhaust: 1 }, 'Gain 18 gold. Exhaust.'),
  C('jackpot', 'Jackpot', 'plain', 2, 'Attack', 'rare', { dmg: 18, gold: 10 }, 'Deal 18 damage. Gain 10 gold.'),
  C('lucky_charm', 'Lucky Charm', 'plain', 0, 'Skill', 'common', { draw: 1, gold: 2, exhaust: 1 }, 'Draw 1 card. Gain 2 gold. Exhaust.'),
  C('tithe', 'Tithe of Teeth', 'plain', 1, 'Attack', 'common', { dmg: 9, self: 1 }, 'Deal 9 damage. Lose 1 HP.'),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'gilded_strike', 'gilded_strike', 'gilded_strike', 'gilded_strike',
  'gilded_guard', 'gilded_guard', 'gilded_guard', 'gilded_guard',
  'coin_toss', 'kindle',
];

// An upgraded copy is the same card with +50% numbers (rounded up), cost -0,
// shown with a "+" and a brighter frame. fx values scale in combat.js.
export function upgradedFx(card) {
  const fx = {};
  for (const [k, v] of Object.entries(card.fx)) {
    fx[k] = ['dmg', 'block', 'heal', 'burn', 'thorns', 'gold'].includes(k)
      ? Math.ceil(v * 1.5) : v;
  }
  return fx;
}

// ---- 24 relics: passive run-long powers, each hooked in combat/state ----
const R = (id, name, glyph, text) => ({ id, name, glyph, text });
export const RELICS = [
  R('brass_key', 'Brass Key', '⚷', 'Start each fight with 6 Block.'),
  R('ember_locket', 'Ember Locket', '▲', 'Foes start each fight with 3 Burn.'),
  R('tide_pearl', 'Tide Pearl', '●', 'Draw 1 extra card on turn 1.'),
  R('thorn_circlet', 'Thorn Circlet', '◆', 'Start each fight with 3 Thorns.'),
  R('void_eye', 'Void Eye', '✦', 'Foes start each fight 1 Weak and 1 Vulnerable.'),
  R('coin_purse', 'Bottomless Purse', '✧', 'Gain 25% more gold.'),
  R('iron_heart', 'Iron Heart', '♥', '+12 Max HP, heal 12 now.'),
  R('swift_boots', 'Swift Boots', '»', '+1 Energy on turn 1 of each fight.'),
  R('war_banner', 'War Banner', '⚑', 'Start each fight with 1 Strength.'),
  R('glass_dagger', 'Glass Dagger', '†', 'Your first Attack each fight deals +8.'),
  R('moon_coin', 'Moon Coin', '☾', 'Heal 3 after every fight.'),
  R('scholar_lens', 'Scholar Lens', '◎', 'Card rewards offer 4 choices.'),
  R('merchant_seal', 'Merchant Seal', '§', 'Shop prices are 25% lower.'),
  R('phoenix_feather', 'Phoenix Feather', '≋', 'Once per run, revive at 30% HP.'),
  R('abyssal_ink', 'Abyssal Ink', '✒', 'Upgraded cards deal +2 more damage.'),
  R('gilded_scales', 'Gilded Scales', '⚖', 'Block carries over between turns (half).'),
  R('storm_bottle', 'Storm Bottle', '⚡', 'Every 3rd card each turn costs 0.'),
  R('grave_bell', 'Grave Bell', '♰', 'Elites and bosses drop +30 gold.'),
  R('dreamcatcher', 'Dreamcatcher', '✿', 'Resting also upgrades a random card.'),
  R('obsidian_mirror', 'Obsidian Mirror', '◐', 'Reflect 2 damage when you lose HP.'),
  R('sailors_compass', "Sailor's Compass", '✚', 'You may re-roll one reward per fight.'),
  R('crown_shard', 'Crown Shard', '♛', '+1 Max Energy.'),
  R('blood_ruby', 'Blood Ruby', '♦', 'Heal 1 whenever a foe dies.'),
  R('eternal_candle', 'Eternal Candle', '♨', 'Burn on foes never ticks down.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// ---- 9 districts of the drowned city, each with its own foes and boss ----
export const DISTRICTS = [
  { name: 'Lantern Quay', hue: '#f2c14e', blurb: 'Flooded docks, gilded lanterns, hungry toll-keepers.' },
  { name: 'Cinder Market', hue: '#ff7a3c', blurb: 'Stalls of ash and spice; everything burns, even the prices.' },
  { name: 'Tideglass Steps', hue: '#39c2d7', blurb: 'A staircase the sea climbs twice a day, taking names.' },
  { name: 'Briar Hollow', hue: '#7ed957', blurb: 'Gardens that grew teeth and learned to wait.' },
  { name: 'The Sunken Mint', hue: '#ffd166', blurb: 'Where the city coined its luck and drowned in it.' },
  { name: 'Void Arcade', hue: '#b78bff', blurb: 'Shopfronts opening onto a sky with no stars left.' },
  { name: 'Ember Cathedral', hue: '#ff5d5d', blurb: 'Bells of molten bronze toll for the unburied.' },
  { name: 'Drowned Observatory', hue: '#6ea8ff', blurb: 'Telescopes aimed down, at something looking back.' },
  { name: 'Throne of the Abyss', hue: '#e9dcff', blurb: 'The Dealer waits, shuffling a deck of drowned kings.' },
];

// foe: hp range, damage range, a readable intent cycle the player can counter.
// intents: atk (hit), heavy, guard (block), buff (+str), hex (weaken you), drain.
const F = (name, glyph, hp, dmg, intents, tier) => ({ name, glyph, hp, dmg, intents, tier });
export const FOES = [
  F('Toll Wraith', '♟', [34, 42], [5, 8], ['atk', 'hex', 'atk', 'guard'], 'normal'),
  F('Lantern Moth', '✿', [26, 32], [4, 6], ['atk', 'atk', 'buff'], 'normal'),
  F('Cinder Imp', '▲', [28, 36], [6, 9], ['atk', 'heavy', 'atk'], 'normal'),
  F('Ash Peddler', '§', [38, 46], [5, 7], ['guard', 'atk', 'drain'], 'normal'),
  F('Tideglass Crab', '●', [40, 50], [6, 8], ['guard', 'atk', 'atk'], 'normal'),
  F('Drowned Sailor', '⚓', [36, 44], [6, 9], ['atk', 'atk', 'heavy'], 'normal'),
  F('Briar Wolf', '◆', [34, 42], [7, 10], ['atk', 'buff', 'atk', 'heavy'], 'normal'),
  F('Hollow Gardener', '♧', [44, 54], [5, 8], ['guard', 'hex', 'atk'], 'normal'),
  F('Mint Golem', '✧', [52, 64], [7, 10], ['guard', 'heavy', 'atk'], 'normal'),
  F('Coin Revenant', '☾', [40, 48], [6, 9], ['drain', 'atk', 'hex'], 'normal'),
  F('Void Usher', '✦', [42, 52], [7, 10], ['hex', 'atk', 'heavy'], 'normal'),
  F('Starless Knight', '♞', [56, 68], [8, 11], ['guard', 'atk', 'heavy'], 'normal'),
  F('Bell Ringer', '♰', [48, 58], [7, 10], ['buff', 'atk', 'atk', 'heavy'], 'normal'),
  F('Candle Nun', '♨', [44, 54], [6, 9], ['hex', 'drain', 'atk'], 'normal'),
  F('Lens Horror', '◎', [50, 62], [8, 11], ['atk', 'hex', 'heavy'], 'normal'),
  F('Abyssal Herald', '♛', [60, 72], [9, 12], ['buff', 'heavy', 'atk', 'drain'], 'normal'),
  // elites
  F('ELITE · Gilded Executioner', '⚔', [95, 110], [10, 14], ['heavy', 'atk', 'guard', 'heavy'], 'elite'),
  F('ELITE · Mother of Moths', '✿', [85, 100], [8, 12], ['buff', 'atk', 'atk', 'drain'], 'elite'),
  F('ELITE · The Mint Warden', '⚖', [110, 128], [9, 13], ['guard', 'heavy', 'hex', 'heavy'], 'elite'),
  F('ELITE · Void Confessor', '✦', [92, 108], [10, 13], ['hex', 'heavy', 'drain', 'atk'], 'elite'),
  // bosses, one per district finale (scaled by district in state.js)
  F('BOSS · Keeper of the Quay', '⚓', [95, 95], [8, 11], ['atk', 'guard', 'heavy', 'hex'], 'boss'),
  F('BOSS · The Cinder Duchess', '▲', [108, 108], [9, 12], ['buff', 'heavy', 'atk', 'drain'], 'boss'),
  F('BOSS · Leviathan of Steps', '●', [122, 122], [9, 13], ['heavy', 'atk', 'guard', 'heavy'], 'boss'),
  F('BOSS · The Briar King', '◆', [136, 136], [10, 13], ['guard', 'buff', 'heavy', 'atk'], 'boss'),
  F('BOSS · Master of the Mint', '✧', [150, 150], [10, 14], ['hex', 'heavy', 'drain', 'heavy'], 'boss'),
  F('BOSS · The Starless Queen', '✦', [166, 166], [11, 15], ['heavy', 'hex', 'atk', 'heavy'], 'boss'),
  F('BOSS · Saint of Embers', '♨', [184, 184], [11, 15], ['buff', 'heavy', 'drain', 'heavy'], 'boss'),
  F('BOSS · The Downward Astronomer', '◎', [205, 205], [12, 16], ['hex', 'heavy', 'atk', 'heavy'], 'boss'),
  F('FINAL BOSS · THE DEALER', '♛', [250, 250], [13, 17], ['heavy', 'buff', 'drain', 'heavy', 'hex'], 'boss'),
];

export const EVENTS = [
  { name: 'The Sunken Shrine', text: 'A shrine to a drowned luck-god. Its bowl is full of teeth and coins.',
    choices: [
      { label: 'Offer 20 gold', fx: { gold: -20, heal: 14 }, result: 'Warmth. +14 HP.' },
      { label: 'Take the coins', fx: { gold: 35, hp: -6 }, result: 'The water bites back. +35 gold, −6 HP.' },
      { label: 'Pray for power', fx: { upgrade: 1 }, result: 'A card in your deck gleams, upgraded.' },
    ] },
  { name: 'A Dealer Without a Face', text: '"One card, face down. Your move, little gambler."',
    choices: [
      { label: 'Draw the card', fx: { card: 1, hp: -4 }, result: 'A rare card joins your deck. −4 HP.' },
      { label: 'Refuse politely', fx: { gold: 12 }, result: 'It laughs and tips you 12 gold.' },
    ] },
  { name: 'The Gilded Fountain', text: 'The water runs uphill and smells of honey and iron.',
    choices: [
      { label: 'Drink deep', fx: { heal: 20 }, result: '+20 HP.' },
      { label: 'Bottle it for sale', fx: { gold: 28 }, result: '+28 gold.' },
      { label: 'Wash a card clean', fx: { remove: 1 }, result: 'Your weakest card dissolves away.' },
    ] },
  { name: 'Thornbound Chest', text: 'A chest grown over with briars. Something inside ticks like a clock.',
    choices: [
      { label: 'Force it open', fx: { relic: 1, hp: -8 }, result: 'A relic! The thorns take their toll. −8 HP.' },
      { label: 'Leave it ticking', fx: { heal: 6 }, result: 'You rest in its shade. +6 HP.' },
    ] },
];

export const DIFFICULTIES = [
  { id: 'story', name: 'Story', foeHp: 0.8, foeDmg: 0.8, playerHp: 85, blurb: 'A gentle drowning. Learn the deck.' },
  { id: 'standard', name: 'Standard', foeHp: 1, foeDmg: 1, playerHp: 72, blurb: 'The intended descent.' },
  { id: 'abyss', name: 'Abyss', foeHp: 1.25, foeDmg: 1.2, playerHp: 64, blurb: 'The Dealer shuffles with intent.' },
];

export const COUNTS = {
  cards: CARDS.length, relics: RELICS.length, districts: DISTRICTS.length,
  foes: FOES.length, events: EVENTS.length,
};
