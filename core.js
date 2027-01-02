// ============================================================================
// Dragoncrown Core: DOM Guard, Supabase Client, Formulas, Chat, Talents & Nav
// ============================================================================
(function() {
    const __origGetById = document.getElementById.bind(document);
    const __dummy = new Proxy({},{
        get(_,prop) {
          if (prop === 'classList') return {add(){},remove(){},toggle(){},contains(){return false;} };
          if (prop === 'style') return {};
          return () => {};
        },
        set() {return true;}
    });
    document.getElementById = function(id) {
      return __origGetById(id) || __dummy;
    };
})();

(function enforceRealmEpoch() {
    try {
      if (localStorage.getItem("pr_realm_epoch") !== REALM_EPOCH) {
        const toDrop = [];
        for (let i = 0;i < localStorage.length;i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith("pr_") && k !== "pr_debug") toDrop.push(k);
        }
        toDrop.forEach(k => localStorage.removeItem(k));
        localStorage.setItem("pr_realm_epoch",REALM_EPOCH);
      }
    } catch (_) {}
})();
const sb = supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
window.sb = sb;
const _prDebugEnabled = (() => {
    try {
      const q = new URLSearchParams(window.location.search);
      if (q.get("debug") === "1") {
        localStorage.setItem("pr_debug","1");
        return true;
      }
      return localStorage.getItem("pr_debug") === "1";
    } catch (_) {return false;}
})();
const _prRpcLogs = [];
const _prInflightRpc = new Map();
function prLogDebug(kind,fn,detail) {
  const entry = {ts: new Date().toLocaleTimeString(),kind,fn,detail };
  _prRpcLogs.unshift(entry);
  if (_prRpcLogs.length > 120) _prRpcLogs.pop();
  if (_prDebugEnabled) {
    if (kind === "error") console.error(`[PR:${fn}]`,detail);
    else console.log(`[PR:${fn}]`,detail);
    const drawer = document.getElementById("pr-debug-drawer");
    const logEl = document.getElementById("pr-debug-log");
    if (drawer) drawer.classList.remove("hidden");
    if (logEl) {
      const cls = kind === "error" ? "pr-debug-err" : (kind === "ok" ? "pr-debug-ok" : "");
      const row = document.createElement("div");
      row.className = cls;
      row.textContent = `${entry.ts} [${kind}] ${fn}: ${typeof detail === "string" ? detail : JSON.stringify(detail).slice(0,180)}`;
      logEl.prepend(row);
      while (logEl.children.length > 60) logEl.removeChild(logEl.lastChild);
    }
  }
}
async function callRpc(fn,args,showErr = showDashMsg) {
  const key = `${fn}:${JSON.stringify(args || {})}`;
  if (_prInflightRpc.has(key)) return _prInflightRpc.get(key);
  const t0 = performance.now();
  const prom = (async () => {
      try {
        const {data,error } = await sb.rpc(fn,args);
        const ms = Math.round(performance.now() - t0);
        if (error) {
          prLogDebug("error",fn,`${error.message} (${ms}ms)`);
          if (showErr) showErr(error.message,"error");
          return null;
        }
        if (!data) {
          prLogDebug("warn",fn,`empty response (${ms}ms)`);
          if (showErr) showErr(`Empty response from ${fn}.`,"error");
          return null;
        }
        if (typeof data === "object" && data.error) {
          prLogDebug("error",fn,`${data.error} (${ms}ms)`);
          if (showErr) showErr(data.error,"error");
          return null;
        }
        prLogDebug("ok",fn,`${ms}ms`);
        return data;
      } finally {
        _prInflightRpc.delete(key);
      }
  })();
  _prInflightRpc.set(key,prom);
  return prom;
}
function calcDefMitigation(defVal) {
  const d = Math.max(0,Number(defVal) || 0);
  return Math.min(0.75,(3 * d) / (3 * d + 2000));
}
function calcDefPct(defVal) {
  return Math.round(calcDefMitigation(defVal) * 1000) / 10;
}
function calcElemDefMitigation(elemDefVal) {
  // Elemental Defense removed; converted to Elemental Block (0.5% per point, halves elemental damage / poison stack)
  return 0;
}
function calcElemDefPct(elemDefVal) {
  const d = Math.max(0,Number(elemDefVal) || 0);
  return Math.min(65, Math.round(d * 0.5 * 10) / 10);
}
window.calcElemDefMitigation = calcElemDefMitigation;
window.calcElemDefPct = calcElemDefPct;
function getAtkRange(atkVal) {
  const a = Math.max(1,Number(atkVal) || 1);
  const min = Math.max(1,Math.floor(a * 0.75));
  const max = Math.max(min,Math.ceil(a * 1.25));
  return {min,max };
}
function formatAtkRange(atkVal) {
  const r = getAtkRange(atkVal);
  return `${r.min}–${r.max}`;
}
function rollCombatDamage(atkVal,oppDefVal) {
  const a = Math.max(1,Number(atkVal) || 1);
  const rolled = a * (0.88 + Math.random() * 0.24);
  const mult = 1 - calcDefMitigation(oppDefVal);
  return Math.max(1,Math.round(rolled * mult));
}
const MAX_CROWNS = 100000;
const MAX_SAFE_CROWNS = 500000;
window.MAX_CROWNS = MAX_CROWNS;
window.MAX_SAFE_CROWNS = MAX_SAFE_CROWNS;
function clampCrowns(val) {
  return Math.min(MAX_CROWNS,Math.max(0,Math.floor(Number(val) || 0)));
}
function clampSafeCrowns(val) {
  return Math.min(MAX_SAFE_CROWNS,Math.max(0,Math.floor(Number(val) || 0)));
}
function calcDefUnitBonus(defUnits) {
  return Math.max(0,Number(defUnits) || 0);
}
window.calcDefUnitBonus = calcDefUnitBonus;
function calcArmyHp(strUnits,defUnits,scryUnits,heroMaxHp,bldgHpBonus = 0,untrainedUnits = 0,scryGearHp = 0) {
  return Math.max(10,(untrainedUnits || 0) * 2 + (strUnits || 0) * 2 + (defUnits || 0) * 6 + (scryUnits || 0) * 2 + (scryGearHp || 0) + (heroMaxHp || 10) + (bldgHpBonus || 0));
}
function calcEquippedArmyGear(units,t1,t2,t3,t4 = 0,t5 = 0,kind = "str") {
  const u = Math.max(0,Number(units) || 0);
  const c1 = Math.max(0,Number(t1) || 0);
  const c2 = Math.max(0,Number(t2) || 0);
  const c3 = Math.max(0,Number(t3) || 0);
  const c4 = Math.max(0,Number(t4) || 0);
  const c5 = Math.max(0,Number(t5) || 0);
  let rem = u;
  const usedT5 = Math.min(rem,c5); rem -= usedT5;
  const usedT4 = Math.min(rem,c4); rem -= usedT4;
  const usedT3 = Math.min(rem,c3); rem -= usedT3;
  const usedT2 = Math.min(rem,c2); rem -= usedT2;
  const usedT1 = Math.min(rem,c1);
  const usedTotal = usedT1 + usedT2 + usedT3 + usedT4 + usedT5;
  const ownedTotal = c1 + c2 + c3 + c4 + c5;
  let bonus = 0, critPct = 0, blockPct = 0, reflectPct = 0, hpBonus = 0, gemFindPct = 0;
  if (kind === "def") {
    bonus = usedT5 * 7 + usedT4 * 6 + usedT3 * 5 + usedT2 * 4 + usedT1 * 2;
    blockPct = usedT5 * 0.0004 + usedT4 * 0.0003 + usedT3 * 0.0002 + usedT2 * 0.0002 + usedT1 * 0.0001;
    reflectPct = usedT5 * 0.00025 + usedT4 * 0.0002 + usedT3 * 0.0001;
  } else if (kind === "scry") {
    bonus = usedT3 * 3 + usedT2 * 2 + usedT1 * 1;
    hpBonus = usedT3 * 4 + usedT2 * 2 + usedT1 * 1;
    gemFindPct = (u * 0.1) + (usedTotal * 0.01);
  } else {
    bonus = usedT5 * 10 + usedT4 * 7 + usedT3 * 6 + usedT2 * 4 + usedT1 * 2;
    critPct = usedT5 * 0.0009 + usedT4 * 0.0009 + usedT3 * 0.0003 + usedT2 * 0.0002 + usedT1 * 0.0001;
  }
  return {units: u,c1,c2,c3,c4,c5,usedT1,usedT2,usedT3,usedT4,usedT5,usedTotal,ownedTotal,unused: Math.max(0,ownedTotal - usedTotal),bonus,critPct,blockPct,reflectPct,hpBonus,gemFindPct };
}
window.calcEquippedArmyGear = calcEquippedArmyGear;
function rollPvpWinXp(opponentLevel) {
  const lv = Math.max(1,Number(opponentLevel) || 1);
  return Math.round((lv * 10) * (1 + Math.random() * 0.37));
}
window.calcDefMitigation = calcDefMitigation;
window.calcDefPct = calcDefPct;
window.getAtkRange = getAtkRange;
window.formatAtkRange = formatAtkRange;
window.rollCombatDamage = rollCombatDamage;
window.calcArmyHp = calcArmyHp;
window.rollPvpWinXp = rollPvpWinXp;
function calcBloodHungerFrenzyMult(curHp, maxHp, set2ActiveOrItems) {
  const maxH = Math.max(1, Number(maxHp) || 1);
  const curH = Math.max(0, Number(curHp) || 0);
  if (curH / maxH >= 0.40) return 1.0;
  let has2Set = false;
  if (typeof set2ActiveOrItems === "boolean") {
    has2Set = set2ActiveOrItems;
  } else if (Array.isArray(set2ActiveOrItems)) {
    const cnt = set2ActiveOrItems.filter(it => it && it.setId === "blood_hunger").length;
    has2Set = cnt >= 2;
  }
  return has2Set ? 1.25 : 1.0;
}
window.calcBloodHungerFrenzyMult = calcBloodHungerFrenzyMult;

let currentRealName = "";
let currentUsername = "";
let currentSessionToken = null;
let currentIsAdmin = false;
let currentPlayerId = null;
let currentTab = "home";
let lastDashboard = null;
let activePartyId = null;
let lobbyPollTimer = null;
let invitePollTimer = null;
let battleReplayTimer = null;
let raidCountdownTimer = null;
let pvpBattleTimer = null;
let pvpTimerTick = null;
let rotationTimer = null;
let raidTabRefreshTimer = null;
let pvpTabRefreshTimer = null;
let chatPollTimer = null;
let _lastLobbyMembers = [];
const MAIN_BLDG_NAMES = {
  human: "Palace",
  elf: "Elven Spire",
  orc: "War Citadel"
};
const SCRYER_NAMES = {
  human: {singular: "Skald",plural: "Skalds",building: "Skald Tower" },
  elf: {singular: "Root-tender",plural: "Root-tenders",building: "Root-tender Tower" },
  orc: {singular: "Teeth-reader",plural: "Teeth-readers",building: "Teeth-reader Tower" }
};
function getScryerMeta(race) {
  const r = ["human","elf","orc"].includes(race) ? race : "human";
  return SCRYER_NAMES[r];
}
window.getScryerMeta = getScryerMeta;
const WORLD_BAG_CATALOG = {
  beetle_leg: {name: "Beetle Leg",icon: "🪲",rarity: "quest",sellPrice: 8,desc: "Heals +7 HP · Glenn quest item" },
  fried_beetle_leg: {name: "Fried Beetle Leg",icon: "🍗",rarity: "uncommon",sellPrice: 9,desc: "Heals +30 HP" },
  giant_beetle_leg: {name: "Giant Beetle Leg",icon: "🪲",rarity: "uncommon",sellPrice: 15,desc: "Heals +45 HP · Bring to Jom to fry for 100% HP" },
  fried_giant_beetle_leg: {name: "Fried Giant Beetle Leg",icon: "🍗",rarity: "rare",sellPrice: 25,desc: "Heals 100% Max HP" },
  mysterious_key: {name: "Mysterious Key",icon: "🗝️",rarity: "quest",sellPrice: 8,desc: "Unlocks Dim Forest chest" },
  moose_antler: {name: "Moose Antler",icon: "🦌",rarity: "quest",sellPrice: 2,desc: "Parisin quest item" },
  moose_skin: {name: "Moose Skin",icon: "🧥",rarity: "quest",sellPrice: 9,desc: "Glenn crafting material" },
  bubble_blood: {name: "Bubble Blood",icon: "💧",rarity: "quest",sellPrice: 9,desc: "Rare dragon essence" },
  snake_blood: {name: "Snake Blood",icon: "🧪",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Potent venom-laced blood from the Serpent of the Sands" },
  thorned_seed: {name: "Thorned Seed",icon: "🌱",rarity: "quest",sellPrice: 2,desc: "Jom quest item" },
  wolf_pelt: {name: "Wolf Pelt",icon: "🐺",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  jagged_teeth: {name: "Jagged Teeth",icon: "🦷",rarity: "common",sellPrice: 0,unsellable: true,desc: "Quest drop · Parisin" },
  vulture_heart: {name: "Vulture Heart",icon: "🫀",rarity: "common",sellPrice: 0,unsellable: true,desc: "Quest drop · Parisin" },
  hyena_pelt: {name: "Hyena Pelt",icon: "🐾",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  dried_dragon_blood: {name: "Dried Dragon Blood",icon: "🩸",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  wingskin: {name: "Wingskin",icon: "🪽",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  small_bones: {name: "Small Bones",icon: "💀",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  dead_beetle: {name: "Dead Beetle",icon: "🪲",rarity: "scrap",sellPrice: 8,desc: "Scrap · Sell at Market" },
  white_gem: {name: "White Gem",icon: "💎",rarity: "common",sellPrice: 0,unsellable: true,desc: "Gem · Used by Smith Fardar for upgrades" },
  black_orb: {name: "Black Orb",icon: "⚫",rarity: "common",sellPrice: 0,unsellable: true,desc: "Mysterious dark orb" },
  blue_crystal: {name: "Blue Crystal",icon: "🔷",rarity: "common",sellPrice: 0,unsellable: true,desc: "Gem · Used by Smith Fardar for upgrades" },
  pouch_of_crowns: {name: "Pouch of Crowns",icon: "💰",rarity: "rare",sellPrice: 25,desc: "Open for +50 ♛ Crowns" },
  turn_potion: {name: "Turn Potion",icon: "⏳",rarity: "rare",sellPrice: 35,desc: "Grants +20 Turns (can exceed cap)" },
  full_health_potion: {name: "Full Health Potion",icon: "❤️",rarity: "rare",sellPrice: 40,desc: "Restores your Hero to 100% HP" },
  block_potion: {name: "Block Potion",icon: "🧪",rarity: "rare",sellPrice: 35,desc: "Blocks (halves damage of) the next 2 incoming attacks" },
  antidote_potion: {name: "Antidote Potion",icon: "🧪",rarity: "uncommon",sellPrice: 125,desc: "Thick goo, cures poison" },
  blood_turn_potion: {name: "Blood Turn Potion",icon: "🩸",rarity: "rare",sellPrice: 250,desc: "Restores +5 Blood Turns (can exceed cap)" },
  pvp_potion: {name: "Attack Potion",icon: "🧪",rarity: "rare",sellPrice: 2500,desc: "+50% Attack, 11 Blood Turn cap & 10m regen for 2 hours" },
  hidey_potion: {name: "Hidey Potion",icon: "🫥",rarity: "rare",sellPrice: 50,desc: "Hides your kingdom from PvP attacks for 5 hours" },
  scorpion_venom: {name: "Scorpion Venom",icon: "🦂",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Khan Maata" },
  childrens_doll: {name: "Small Doll",icon: "🪆",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Smith Fardar" },
  childrens_tool: {name: "Children's Tool",icon: "🔨",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Smith Fardar" },
  thief_metal: {name: "Broken Weapons & Armor",icon: "⚙️",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Smith Fardar" },
  cracked_chitin: {name: "Cracked Chitin",icon: "🪨",rarity: "scrap",sellPrice: 8,desc: "Scrap · Sell at Market" },
  cracked_teeth: {name: "Cracked Teeth",icon: "🦷",rarity: "scrap",sellPrice: 8,desc: "Scrap · Sell at Market" },
  crooked_antler: {name: "Crooked Antler",icon: "🦴",rarity: "scrap",sellPrice: 8,desc: "Scrap · Sell at Market" },
  torn_hide_scrap: {name: "Torn Hide Scrap",icon: "🧵",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  possibly_edible_leaves: {name: "Possibly Edible Leaves",icon: "🍃",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  hyena_teeth: {name: "Hyena Teeth",icon: "🦷",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  probably_meat: {name: "Probably Meat",icon: "🍖",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  torn_armor: {name: "Torn Armor",icon: "🛡️",rarity: "scrap",sellPrice: 8,desc: "Scrap · Sell at Market" },
  animal_bones: {name: "Animal Bones",icon: "🦴",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  small_potion: {name: "Small Potion",icon: "🧪",rarity: "common",sellPrice: 3,desc: "Heals 25% Max HP" },
  medium_potion: {name: "Medium Potion",icon: "🧴",rarity: "uncommon",sellPrice: 5,desc: "Heals 50% Max HP" },
  ash_core: {name: "Ash Core",icon: "🔥",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Scout Kael (Red Mountains)" },
  ember_tome: {name: "Ember Tome",icon: "📕",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Pyromancer Vexa (Red Mountains)" },
  obsidian_plate_shard: {name: "Obsidian Plate Shard",icon: "🪨",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Forgemaster Dorin (Red Mountains)" },
  pvp_blood: {name: "Blood",icon: "🩸",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Kael the Hungerer (Red Mountains)" },
  charred_claw: {name: "Charred Claw",icon: "🦴",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  slag_chunk: {name: "Slag Chunk",icon: "🪨",rarity: "scrap",sellPrice: 9,desc: "Scrap · Sell at Market" },
  ruined_boots: {name: "Ruined Boots",icon: "🥾",rarity: "scrap",sellPrice: 14,desc: "Scrap · Sell at Market" },
  ruined_sword: {name: "Ruined Sword",icon: "🗡️",rarity: "scrap",sellPrice: 15,desc: "Scrap · Sell at Market" },
  empty_skull: {name: "Empty Skull",icon: "💀",rarity: "scrap",sellPrice: 14,desc: "Scrap · Sell at Market" },
  ooze_droplets: {name: "Ooze Droplets",icon: "🧪",rarity: "scrap",sellPrice: 16,desc: "Scrap · Sell at Market" },
  steel_scrap: {name: "Steel Scrap",icon: "🔩",rarity: "common",sellPrice: 0,unsellable: true,desc: "Crafting material · Used by Smith Fardar to upgrade Necklaces (+1 to +5)" },
  relic_hydra_fang_totem: {name: "Hydra Fang Totem",icon: "🐍",rarity: "epic",sellPrice: 1000,desc: "T4 Relic · Strength Hall Tier 4 (Buy 3,000♛ · Sell 1,000♛)" },
  relic_mirebound_crest: {name: "Mirebound Crest",icon: "👻",rarity: "epic",sellPrice: 1000,desc: "T4 Relic · Defense Barrack Tier 4 (Buy 3,000♛ · Sell 1,000♛)" },
  relic_spectral_eye: {name: "Spectral Eye",icon: "👁️",rarity: "epic",sellPrice: 1000,desc: "T4 Relic · Scryer Tower Tier 4 (Buy 3,000♛ · Sell 1,000♛)" },
  relic_sunken_vein_crystal:{name: "Sunken Vein Crystal",icon: "💎",rarity: "epic",sellPrice: 1000,desc: "T4 Relic · The Mines Tier 4 (Buy 3,000♛ · Sell 1,000♛)" },
  relic_cursed_war_ankh: {name: "Cursed War Ankh",icon: "☥",rarity: "epic",sellPrice: 2000,desc: "T5 Relic · Strength Hall Tier 5 (Buy 6,000♛ · Sell 2,000♛)" },
  relic_pharaoh_aegis_seal: {name: "Pharaoh's Aegis Seal",icon: "🛡️",rarity: "epic",sellPrice: 2000,desc: "T5 Relic · Defense Barrack Tier 5 (Buy 6,000♛ · Sell 2,000♛)" },
  relic_sandglass_relic: {name: "Sandglass Relic",icon: "⏳",rarity: "epic",sellPrice: 2000,desc: "T5 Relic · Scryer Tower Tier 5 (Buy 6,000♛ · Sell 2,000♛)" },
  relic_gilded_scarab_key: {name: "Gilded Scarab Key",icon: "🪲",rarity: "epic",sellPrice: 2000,desc: "T5 Relic · The Mines Tier 5 (Buy 6,000♛ · Sell 2,000♛)" },
  relic_molten_warcore: {name: "Molten Warcore",icon: "🌋",rarity: "legendary",sellPrice: 0,unsellable: true,desc: "Building Relic · Strength Hall Tier 6 (Magma Golem)" },
  relic_cinderplate_heart: {name: "Cinderplate Heart",icon: "❤️‍🔥",rarity: "legendary",sellPrice: 0,unsellable: true,desc: "Building Relic · Defense Barrack Tier 6 (Cinder Drake)" },
  relic_emberseer_prism: {name: "Emberseer Prism",icon: "🔮",rarity: "legendary",sellPrice: 0,unsellable: true,desc: "Building Relic · Scryer Tower Tier 6 (Cinder Drake)" },
  relic_magma_forge_ingot: {name: "Magma Forge Ingot",icon: "🧱",rarity: "legendary",sellPrice: 0,unsellable: true,desc: "Building Relic · The Mines Tier 6 (Magma Golem)" },
  relic_venomcrown_signet: {name: "Venomcrown Signet",icon: "🐍",rarity: "legendary",sellPrice: 0,unsellable: true,desc: "Super-Hard Boss Relic · Main Building Tier 7 (Groffin the Poisonous)" },
  relic_gilded_halo_crest: {name: "Gilded Halo Crest",icon: "✨",rarity: "legendary",sellPrice: 0,unsellable: true,desc: "Super-Hard Boss Relic · Main Building Tier 8 (Polarif the Golden)" },
  relic_volcanic_sovereign_seal: {name: "Sovereign Magma Seal",icon: "👑",rarity: "legendary",sellPrice: 0,unsellable: true,desc: "Hard Boss Relic · Main Building Tier 9 (Hard Raid Bosses)" },
  relic_pyre_dominion_core: {name: "Pyre Dominion Core",icon: "☄️",rarity: "legendary",sellPrice: 0,unsellable: true,desc: "Hard Boss Relic · Main Building Tier 10 (Hard Raid Bosses)" },
  tome_of_new_beginnings: {name: "Tome of New Beginnings",icon: "📘",rarity: "legendary",sellPrice: 1000,desc: "Bring to Kael the Hungerer (Red Mountains) to reset talents & switch class · Sells for 1,000 ♛" },
  water_pouch: {name: "Water Pouch",icon: "💧",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Bring to Monda in The Dunes" },
  scorpion_spice: {name: "Scorpion Spice",icon: "🌶️",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Feed Monda in The Dunes" },
  vulture_meat: {name: "Vulture Meat",icon: "🍖",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Feed Monda in The Dunes" },
  home_scroll: {name: "Kuraka Home Scroll",icon: "📜",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Recovered from the Ashen Warlord for Monda" },
  ghoul_leather: {name: "Ghoul Leather",icon: "🧟",rarity: "common",sellPrice: 0,unsellable: true,desc: "Crafting material · Drops from Ghouls in the Dune Tunnels (1/5)" },
  worm_innards: {name: "Worm Innards",icon: "🪱",rarity: "common",sellPrice: 0,unsellable: true,desc: "Crafting material · Drops from Dune Worms in the Dune Tunnels (1/5)" },
  linen_shirt: {name: "Linen Shirt",icon: "👕",rarity: "common",sellPrice: 0,unsellable: true,desc: "Crafting material · Drops from Zombie Soldiers in The Swamplands (1/5)" },
  cultist_robe: {name: "Cultist Robe",icon: "👘",rarity: "common",sellPrice: 0,unsellable: true,desc: "Crafting material · Drops from Cinder Cultists in Red Mountains (1/5)" },
  animal_leather: {name: "Animal Leather",icon: "🧶",rarity: "common",sellPrice: 0,unsellable: true,desc: "Crafting material · Drops from Wolves, Moose & Hyenas (1/5)" },
  earth_core: {name: "Earth Core",icon: "🪨",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Bring to Arolar in the Dim Forest to open the Thorned Crossway portal" },
  air_core: {name: "Air Core",icon: "🌀",rarity: "quest",sellPrice: 0,unsellable: true,desc: "Quest item · Bring to Tifiri in the Thorned Crossway to open The Dunes portal" }
};
window.WORLD_BAG_CATALOG = WORLD_BAG_CATALOG;
function renderGearIcon(itemOrId,fallback = "📦",extraClass = "") {
  const id = typeof itemOrId === "string" ? itemOrId : (itemOrId && itemOrId.id);
  if (id && GEAR_SVG_ICONS[id]) {
    return `<span class="gear-svg-wrap ${extraClass}">${GEAR_SVG_ICONS[id]}</span>`;
  }
  const raw = (itemOrId && typeof itemOrId === "object" && itemOrId.icon) ? itemOrId.icon : fallback;
  return raw || "📦";
}
window.renderGearIcon = renderGearIcon;
const BASE_INVENTORY_SLOTS = 25;
const BIGGER_BAG_COST = 2000;
const BIGGER_BAG_EXTRA_SLOTS = 15;
let backpackExtraSlots = 0;
function getMaxInventorySlots() {
  return BASE_INVENTORY_SLOTS + (backpackExtraSlots || 0);
}
function setBackpackExtraSlots(extra) {
  backpackExtraSlots = Math.max(0,Number(extra) || 0);
}
window.getMaxInventorySlots = getMaxInventorySlots;
window.setBackpackExtraSlots = setBackpackExtraSlots;
const INVENTORY_MAX_SLOTS = BASE_INVENTORY_SLOTS;
window.INVENTORY_MAX_SLOTS = INVENTORY_MAX_SLOTS;
let currentPortraitId = "human_1";
function getPortraitSrc(portraitId,race,seedStr) {
  const rKey = ["human","elf","orc"].includes(race) ? race : "human";
  if (portraitId) {
    if (NPC_CUSTOM_PORTRAITS[portraitId]) return NPC_CUSTOM_PORTRAITS[portraitId];
    if (String(portraitId).startsWith("data:")) return portraitId;
    for (const r of ["human","elf","orc"]) {
      const found = CHARACTER_PORTRAITS[r].find(p => p.id === portraitId);
      if (found) return found.src;
    }
  }
  const list = CHARACTER_PORTRAITS[rKey] || CHARACTER_PORTRAITS.human;
  if (seedStr) {
    let h = 0;
    const s = String(seedStr);
    for (let i = 0;i < s.length;i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return list[Math.abs(h) % list.length].src;
  }
  return list[0].src;
}
window.getPortraitSrc = getPortraitSrc;
function getSavedPortrait(playerId,race) {
  const rKey = ["human","elf","orc"].includes(race) ? race : "human";
  try {
    if (playerId) {
      const saved = localStorage.getItem("pr_portrait_" + playerId);
      if (saved) return saved;
    }
  } catch (_) {}
  return rKey + "_1";
}
function savePortraitLocally(playerId,portraitId) {
  if (!playerId || !portraitId) return;
  try {localStorage.setItem("pr_portrait_" + playerId,portraitId);} catch (_) {}
}
function applyRaceTheme(race) {
  const rKey = ["human","elf","orc"].includes(race) ? race : "human";
  if (document.body) document.body.setAttribute("data-race",rKey);
  const baseName = MAIN_BLDG_NAMES[rKey] || "Palace";
  const navLbl = document.getElementById("nav-home-label");
  const mobLbl = document.getElementById("mob-nav-home-label");
  if (navLbl) navLbl.textContent = baseName;
  if (mobLbl) mobLbl.textContent = baseName;
}
window.applyRaceTheme = applyRaceTheme;
const RACE_BONUSES = {
  human: {label: "Human Bonus",desc: "+1% more Crowns from all sources" },
  elf: {label: "Elf Bonus",desc: "1% chance to get a Potion drop from all kills" },
  orc: {label: "Orc Bonus",desc: "1% chance to block (halve damage) from an attack" }
};
window.RACE_BONUSES = RACE_BONUSES;
function getCurrentPlayerRace() {
  if (lastDashboard && lastDashboard.player && lastDashboard.player.race) return lastDashboard.player.race;
  const rpg = window.DimForestRPG;
  if (rpg && rpg.getStateSnapshot) return rpg.getStateSnapshot().race || "human";
  return "human";
}
function renderRegPortraits(race) {
  applyRaceTheme(race);
  const grid = document.getElementById("reg-portrait-grid");
  const hidden = document.getElementById("reg-portrait");
  const rKey = ["human","elf","orc"].includes(race) ? race : "human";
  const note = document.getElementById("reg-race-bonus-note");
  if (note && RACE_BONUSES[rKey]) note.textContent = `${RACE_BONUSES[rKey].label}: ${RACE_BONUSES[rKey].desc}`;
  if (!grid || !hidden) return;
  const list = CHARACTER_PORTRAITS[rKey] || CHARACTER_PORTRAITS.human;
  const curVal = hidden.value && hidden.value.startsWith(rKey + "_") ? hidden.value : list[0].id;
  hidden.value = curVal;
  grid.innerHTML = list.map(p => `
 <button type="button" class="portrait-opt ${p.id === curVal ? "selected" : ""}" onclick="selectRegPortrait('${p.id}')" title="${p.label}">
 <img src="${p.src}" alt="${p.label}" />
 <span>${p.label}</span>
 </button>
 `).join("");
}
function renderResetPortraits(race) {
  const grid = document.getElementById("reset-portrait-grid");
  const hidden = document.getElementById("reset-portrait");
  const rKey = ["human","elf","orc"].includes(race) ? race : "human";
  const note = document.getElementById("reset-race-bonus-note");
  if (note && RACE_BONUSES[rKey]) note.textContent = `${RACE_BONUSES[rKey].label}: ${RACE_BONUSES[rKey].desc}`;
  if (!grid || !hidden) return;
  const list = CHARACTER_PORTRAITS[rKey] || CHARACTER_PORTRAITS.human;
  const curVal = hidden.value && hidden.value.startsWith(rKey + "_") ? hidden.value : list[0].id;
  hidden.value = curVal;
  grid.innerHTML = list.map(p => `
 <button type="button" class="portrait-opt ${p.id === curVal ? "selected" : ""}" onclick="selectResetPortrait('${p.id}')" title="${p.label}">
 <img src="${p.src}" alt="${p.label}" />
 <span>${p.label}</span>
 </button>
 `).join("");
}
window.renderResetPortraits = renderResetPortraits;
function selectResetPortrait(portraitId) {
  const hidden = document.getElementById("reset-portrait");
  if (hidden) hidden.value = portraitId;
  const raceSel = document.getElementById("reset-race");
  renderResetPortraits(raceSel ? raceSel.value : "human");
}
window.selectResetPortrait = selectResetPortrait;
function isAdminUser() {
  return !!(currentIsAdmin || (lastDashboard && lastDashboard.player && lastDashboard.player.is_admin));
}
function syncSteveAdminControls() {
  const isAdmin = isAdminUser();
  const panel = document.getElementById("steve-admin-panel");
  const worldBtn = document.getElementById("df-btn-admin-refill-turns");
  if (panel) panel.classList.toggle("hidden",!isAdmin);
  if (worldBtn) worldBtn.classList.toggle("hidden",!isAdmin);
}
async function onChangePassword() {
  const cur = document.getElementById("pw-current").value;
  const nw = document.getElementById("pw-new").value;
  const cf = document.getElementById("pw-confirm").value;
  const msgEl = document.getElementById("pw-change-msg");
  const btn = document.getElementById("btn-change-pw");
  if (!currentSessionToken) return;
  if (!cur || !nw) {msgEl.textContent = "Fill in all password fields.";msgEl.className = "msg error";return;}
  if (nw.length < 8) {msgEl.textContent = "New password must be at least 8 characters.";msgEl.className = "msg error";return;}
  if (nw !== cf) {msgEl.textContent = "New passwords do not match.";msgEl.className = "msg error";return;}
  if (btn) btn.disabled = true;
  msgEl.textContent = "Updating password…";msgEl.className = "msg";
  try {
    const data = await callRpc("change_beta_password",{
        p_session_token: currentSessionToken,
        p_current_password: cur,
        p_new_password: nw
      },(m) => {msgEl.textContent = m;msgEl.className = "msg error";});
    if (!data) return;
    document.getElementById("pw-current").value = "";
    document.getElementById("pw-new").value = "";
    document.getElementById("pw-confirm").value = "";
    msgEl.textContent = data.message || "Password updated!";
    msgEl.className = "msg success";
  } finally {
    if (btn) btn.disabled = false;
  }
}
window.onChangePassword = onChangePassword;
async function loadAdminInviteCodes() {
  if (!isAdminUser() || !currentSessionToken) return;
  const listEl = document.getElementById("admin-inv-list");
  if (!listEl) return;
  listEl.innerHTML = `<div class="muted">Loading codes…</div>`;
  const data = await callRpc("admin_list_invite_codes",{p_session_token: currentSessionToken },null);
  if (!data || !Array.isArray(data.codes)) {
    listEl.innerHTML = `<div class="muted">Could not load invite codes.</div>`;
    return;
  }
  if (!data.codes.length) {
    listEl.innerHTML = `<div class="muted">No invite codes yet.</div>`;
    return;
  }
  listEl.innerHTML = data.codes.map(c => {
      const exhausted = c.used_count >= c.max_uses;
      const active = !c.revoked && !exhausted;
      const badge = c.revoked ? `<span class="badge off">REVOKED</span>` : (exhausted ? `<span class="badge">USED</span>` : `<span class="badge on">ACTIVE</span>`);
      const usedBy = Array.isArray(c.used_by_usernames) && c.used_by_usernames.length ? ` · Used by: ${c.used_by_usernames.join(", ")}` : "";
      const lbl = c.label ? ` · ${c.label}` : "";
      return `
 <div class="row">
 <div style="min-width:0">
 <span class="invite-code-pill">${c.code}</span> ${badge} ${c.is_admin_grant ? `<span class="badge set">ADMIN</span>` : ""}
 <div class="muted" style="margin-top:3px">${c.used_count}/${c.max_uses} used${lbl}${usedBy}</div>
 </div>
 <div style="display:flex;gap:5px;flex-shrink:0">
 ${active ? `<button type="button" class="secondary" onclick="onCopyInviteCode('${c.code}')">Copy</button>` : ""}
 ${active ? `<button type="button" class="secondary" style="color:var(--error)" onclick="onAdminRevokeInvite('${c.code}')">Revoke</button>` : ""}
 </div>
 </div>`;
  }).join("");
}
window.loadAdminInviteCodes = loadAdminInviteCodes;
async function onCopyInviteCode(code) {
  try {
    await navigator.clipboard.writeText(code);
    const msgEl = document.getElementById("admin-inv-msg");
    if (msgEl) {msgEl.textContent = `Copied ${code} to clipboard!`;msgEl.className = "msg success";}
  } catch (_) {
    showDashMsg(`Code: ${code}`,"success");
  }
}
window.onCopyInviteCode = onCopyInviteCode;
async function onAdminGenerateInvite() {
  if (!isAdminUser() || !currentSessionToken) return;
  const lblEl = document.getElementById("admin-inv-label");
  const usesEl = document.getElementById("admin-inv-uses");
  const msgEl = document.getElementById("admin-inv-msg");
  const btn = document.getElementById("btn-admin-gen-invite");
  const label = lblEl ? lblEl.value.trim() : "";
  const maxUses = Math.max(1,Math.min(100,parseInt(usesEl ? usesEl.value : "1",10) || 1));
  if (btn) btn.disabled = true;
  try {
    const data = await callRpc("admin_generate_invite_code",{
        p_session_token: currentSessionToken,
        p_label: label,
        p_max_uses: maxUses
      },(m) => {if (msgEl) {msgEl.textContent = m;msgEl.className = "msg error";}});
    if (!data || !data.code) return;
    if (lblEl) lblEl.value = "";
    if (usesEl) usesEl.value = "1";
    if (msgEl) {msgEl.textContent = `Generated ${data.code} (${maxUses} use${maxUses === 1 ? "" : "s"})`;msgEl.className = "msg success";}
    try {await navigator.clipboard.writeText(data.code);} catch (_) {}
    await loadAdminInviteCodes();
  } finally {
    if (btn) btn.disabled = false;
  }
}
window.onAdminGenerateInvite = onAdminGenerateInvite;
async function onAdminRevokeInvite(code) {
  if (!isAdminUser() || !currentSessionToken) return;
  const data = await callRpc("admin_revoke_invite_code",{p_session_token: currentSessionToken,p_code: code });
  if (!data) return;
  const msgEl = document.getElementById("admin-inv-msg");
  if (msgEl) {msgEl.textContent = `Revoked ${code}.`;msgEl.className = "msg success";}
  loadAdminInviteCodes();
}
window.onAdminRevokeInvite = onAdminRevokeInvite;
async function onAdminResetUserPassword() {
  if (!isAdminUser() || !currentSessionToken) return;
  const uEl = document.getElementById("admin-pw-user");
  const pEl = document.getElementById("admin-pw-temp");
  const msgEl = document.getElementById("admin-pw-msg");
  const btn = document.getElementById("btn-admin-reset-pw");
  const target = uEl ? uEl.value.trim() : "";
  const tempPw = pEl ? pEl.value : "";
  if (!target || tempPw.length < 8) {
    if (msgEl) {msgEl.textContent = "Enter username and a temp password (8+ chars).";msgEl.className = "msg error";}
    return;
  }
  if (btn) btn.disabled = true;
  try {
    const data = await callRpc("admin_reset_user_password",{
        p_session_token: currentSessionToken,
        p_target_username: target,
        p_temp_password: tempPw
      },(m) => {if (msgEl) {msgEl.textContent = m;msgEl.className = "msg error";}});
    if (!data) return;
    if (uEl) uEl.value = "";
    if (pEl) pEl.value = "";
    if (msgEl) {msgEl.textContent = data.message || "Temporary password set.";msgEl.className = "msg success";}
  } finally {
    if (btn) btn.disabled = false;
  }
}
window.onAdminResetUserPassword = onAdminResetUserPassword;

function escapeHtmlStr(str) {
  return String(str == null ? "" : str)
  .replace(/&/g,"&amp;")
  .replace(/</g,"&lt;")
  .replace(/>/g,"&gt;")
  .replace(/"/g,"&quot;")
  .replace(/'/g,"&#39;");
}
function openBugReportForm() {
  switchTab("settings");
  requestAnimationFrame(() => {
      const el = document.getElementById("player-bug-report-panel");
      if (el) el.scrollIntoView({behavior: "smooth",block: "center" });
      const ta = document.getElementById("bug-message");
      if (ta) ta.focus();
  });
}
window.openBugReportForm = openBugReportForm;
async function onSubmitBugReport() {
  const catEl = document.getElementById("bug-category");
  const msgEl = document.getElementById("bug-message");
  const outEl = document.getElementById("bug-submit-msg");
  const btn = document.getElementById("btn-submit-bug");
  if (!currentSessionToken) return;
  const text = msgEl ? msgEl.value.trim() : "";
  if (text.length < 6) {
    if (outEl) {outEl.textContent = "Please enter at least 6 characters.";outEl.className = "msg error";}
    return;
  }
  const rpg = window.DimForestRPG;
  const snap = (rpg && rpg.getStateSnapshot) ? rpg.getStateSnapshot() : null;
  const ts = typeof getMyTalentSummary === "function" ? getMyTalentSummary() : null;
  const recentErrors = _prRpcLogs.filter(x => x.kind === "error").slice(0,5).map(x => `${x.ts} ${x.fn}: ${x.detail}`);
  const meta = {
    epoch: REALM_EPOCH,
    tab: currentTab,
    level: snap ? snap.level : 1,
    race: (lastDashboard && lastDashboard.player && lastDashboard.player.race) || "human",
    playerClass: ts && ts.cls ? `${ts.cls} (${ts.className})` : "none",
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    recentErrors
  };
  if (btn) btn.disabled = true;
  if (outEl) {outEl.textContent = "Sending report…";outEl.className = "msg";}
  try {
    const data = await callRpc("submit_bug_report",{
        p_session_token: currentSessionToken,
        p_category: catEl ? catEl.value : "bug",
        p_message: text,
        p_meta: meta
      },(m) => {if (outEl) {outEl.textContent = m;outEl.className = "msg error";}});
    if (!data) return;
    if (msgEl) msgEl.value = "";
    if (outEl) {outEl.textContent = `Report #${data.id} sent! Thank you for testing.`;outEl.className = "msg success";}
    if (isAdminUser()) loadAdminBugReports();
  } finally {
    if (btn) btn.disabled = false;
  }
}
window.onSubmitBugReport = onSubmitBugReport;
async function loadAdminBugReports() {
  if (!isAdminUser() || !currentSessionToken) return;
  const listEl = document.getElementById("admin-bug-list");
  const filterEl = document.getElementById("admin-bug-filter");
  if (!listEl) return;
  const filterVal = filterEl ? filterEl.value : "open";
  listEl.innerHTML = `<div class="muted">Loading reports…</div>`;
  const data = await callRpc("admin_list_bug_reports",{
      p_session_token: currentSessionToken,
      p_status: filterVal
    },null);
  if (!data || !Array.isArray(data.reports)) {
    listEl.innerHTML = `<div class="muted">Could not load bug reports.</div>`;
    return;
  }
  if (!data.reports.length) {
    listEl.innerHTML = `<div class="muted">No ${filterVal === "all" ? "" : filterVal + " "}bug reports.</div>`;
    return;
  }
  listEl.innerHTML = data.reports.map(r => {
      const isRes = r.status === "resolved";
      const badge = isRes ? `<span class="badge on">RESOLVED</span>` : `<span class="badge off">OPEN</span>`;
      const catBadge = `<span class="badge set">${escapeHtmlStr(String(r.category || "bug").toUpperCase())}</span>`;
      const tsStr = r.created_at ? new Date(r.created_at).toLocaleString() : "";
      const m = r.meta && typeof r.meta === "object" ? r.meta : {};
      const diagParts = [
        m.level ? `Lv.${m.level}` : "",
        m.race ? String(m.race).toUpperCase() : "",
        m.playerClass && m.playerClass !== "none" ? m.playerClass : "",
        m.tab ? `tab:${m.tab}` : "",
        m.viewport ? m.viewport : "",
        m.epoch ? m.epoch : ""
      ].filter(Boolean);
      const errHtml = Array.isArray(m.recentErrors) && m.recentErrors.length
      ? `<div class="bug-meta-strip" style="color:#ff8f9a">Errors: ${escapeHtmlStr(m.recentErrors.join(" | "))}</div>`
      : "";
      return `
 <div class="bug-row ${isRes ? "resolved" : ""}">
 <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
 <div><strong>#${r.id}</strong> ${catBadge} ${badge} <span style="margin-left:4px"><strong>${escapeHtmlStr(r.nickname)}</strong> <span class="muted">@${escapeHtmlStr(r.username)}</span></span></div>
 <span class="muted" style="font-size:0.7rem">${escapeHtmlStr(tsStr)}</span>
 </div>
 <div style="white-space:pre-wrap;color:var(--text)">${escapeHtmlStr(r.message)}</div>
 ${diagParts.length ? `<div class="bug-meta-strip">${escapeHtmlStr(diagParts.join(" · "))}</div>` : ""}
 ${errHtml}
 <div style="display:flex;gap:6px;flex-wrap:wrap">
 ${isRes
        ? `<button type="button" class="secondary" style="padding:4px 8px;font-size:0.72rem" onclick="onAdminUpdateBugReport(${r.id}, 'open')">Reopen</button>`
        : `<button type="button" style="padding:4px 9px;font-size:0.72rem" onclick="onAdminUpdateBugReport(${r.id}, 'resolved')">Mark Resolved</button>`}
 <button type="button" class="secondary" style="padding:4px 8px;font-size:0.72rem;color:var(--error)" onclick="onAdminUpdateBugReport(${r.id}, 'delete')">Delete</button>
 </div>
 </div>`;
  }).join("");
}
window.loadAdminBugReports = loadAdminBugReports;
async function onAdminUpdateBugReport(reportId,newStatus) {
  if (!isAdminUser() || !currentSessionToken) return;
  const msgEl = document.getElementById("admin-bug-msg");
  const data = await callRpc("admin_update_bug_report",{
      p_session_token: currentSessionToken,
      p_report_id: reportId,
      p_status: newStatus
    },(m) => {if (msgEl) {msgEl.textContent = m;msgEl.className = "msg error";}});
  if (!data) return;
  if (msgEl) {msgEl.textContent = newStatus === "delete" ? `Deleted report #${reportId}.` : `Updated report #${reportId} → ${newStatus}.`;msgEl.className = "msg success";}
  loadAdminBugReports();
}
window.onAdminUpdateBugReport = onAdminUpdateBugReport;

/* ============================================================
   v83 WORLD CHAT + EPHEMERAL RAID LOBBY CHAT
   - World chat is always available ('world')
   - Raid chat ('raid:<party_id>') only appears while in a raid lobby,
     and is deleted once the raid completes and the player leaves the Raid Lobby tab.
   ============================================================ */
let _chatChannel = "world";
let _raidChatPartyId = null;
let _raidChatCompleted = false;
const _chatCache = {world: [],raid: [] };
const _chatLastId = {world: 0,raid: 0 };
const _chatUnread = {world: false,raid: false };
let _chatMobileUnread = 0;
function getServerChannelKey(tabKey) {
  if (tabKey === "raid" && _raidChatPartyId) return "raid:" + _raidChatPartyId;
  return "world";
}
function syncMobileChatPip() {
  const pip = document.getElementById("mob-chat-pip");
  if (!pip) return;
  if (_chatMobileUnread > 0) {
    pip.textContent = _chatMobileUnread > 9 ? "9+" : String(_chatMobileUnread);
    pip.classList.remove("hidden");
  } else {
    pip.classList.add("hidden");
  }
}
function syncChatTabVisibility() {
  const hasRaid = !!_raidChatPartyId;
  const raidBtn = document.getElementById("chat-tab-raid");
  const worldBtn = document.getElementById("chat-tab-world");
  const heading = document.getElementById("realm-chat-heading");
  if (raidBtn) raidBtn.classList.toggle("hidden",!hasRaid);
  if (!hasRaid && _chatChannel === "raid") _chatChannel = "world";
  if (worldBtn) worldBtn.classList.toggle("active",_chatChannel === "world");
  if (raidBtn) raidBtn.classList.toggle("active",hasRaid && _chatChannel === "raid");
  if (heading) heading.textContent = (_chatChannel === "raid" && hasRaid) ? "🐉 Raid Chat" : "💬 World Chat";
  const inp = document.getElementById("realm-chat-input");
  if (inp) inp.placeholder = (_chatChannel === "raid" && hasRaid) ? "Message Raid…" : "Message World…";
}
function activateRaidPartyChat(partyId,autoFocus = false) {
  if (!partyId) return;
  if (_raidChatPartyId && _raidChatPartyId !== partyId && _raidChatCompleted) {
    const oldPid = _raidChatPartyId;
    if (currentSessionToken) {
      try {sb.rpc("cleanup_raid_party_chat",{p_session_token: currentSessionToken,p_party_id: oldPid });} catch (_) {}
    }
  }
  if (_raidChatPartyId !== partyId) {
    _raidChatPartyId = partyId;
    _chatCache.raid = [];
    _chatLastId.raid = 0;
    _chatUnread.raid = false;
  }
  _raidChatCompleted = false;
  if (autoFocus) _chatChannel = "raid";
  syncChatTabVisibility();
  renderChatMessages(true);
  pollChatChannel("raid",true);
}
function markRaidPartyChatCompleted(partyId) {
  if (partyId) _raidChatPartyId = partyId;
  if (_raidChatPartyId) _raidChatCompleted = true;
  syncChatTabVisibility();
}
function deactivateRaidPartyChat(deleteOnServer = true) {
  const pidToClean = _raidChatPartyId;
  _raidChatPartyId = null;
  _raidChatCompleted = false;
  _chatCache.raid = [];
  _chatLastId.raid = 0;
  _chatUnread.raid = false;
  const rDot = document.getElementById("chat-dot-raid");
  if (rDot) rDot.classList.add("hidden");
  if (_chatChannel === "raid") _chatChannel = "world";
  syncChatTabVisibility();
  renderChatMessages(true);
  if (deleteOnServer && pidToClean && currentSessionToken) {
    try {
      sb.rpc("cleanup_raid_party_chat",{
          p_session_token: currentSessionToken,
          p_party_id: pidToClean
      });
    } catch (_) {}
  }
}
function resetChatClientState() {
  if (_raidChatPartyId && _raidChatCompleted && currentSessionToken) {
    try {sb.rpc("cleanup_raid_party_chat",{p_session_token: currentSessionToken,p_party_id: _raidChatPartyId });} catch (_) {}
  }
  _chatChannel = "world";
  _raidChatPartyId = null;
  _raidChatCompleted = false;
  _chatCache.world = [];_chatCache.raid = [];
  _chatLastId.world = 0;_chatLastId.raid = 0;
  _chatUnread.world = false;_chatUnread.raid = false;
  _chatMobileUnread = 0;
  syncChatTabVisibility();
  syncMobileChatPip();
}
function renderChatMessages(forceScroll = false) {
  const log = document.getElementById("realm-chat-log");
  if (!log) return;
  const msgs = _chatCache[_chatChannel] || [];
  const nearBottom = forceScroll || (log.scrollHeight - log.scrollTop - log.clientHeight < 60);
  if (!msgs.length) {
    log.innerHTML = `<div class="muted">No ${_chatChannel === "raid" ? "Raid" : "World"} messages yet. Say hello!</div>`;
    return;
  }
  const isAdm = isAdminUser();
  log.innerHTML = msgs.map(m => {
      const isSys = m.race === "system" || !m.player_id;
      const isMe = !isSys && m.player_id === currentPlayerId;
      const rKey = ["human","elf","orc"].includes(m.race) ? m.race : "human";
      const dt = m.created_at ? new Date(m.created_at) : null;
      const hhmm = dt ? `${String(dt.getHours()).padStart(2,"0")}:${String(dt.getMinutes()).padStart(2,"0")}` : "";
      if (isSys) {
        const sysTitleUpper = String(m.nickname || "").toUpperCase();
        let safeBody = escapeHtmlStr(m.body)
        .replace(/(\[GODLIKE\]\s*[^,!]+)/g,'<span class="rarity-godlike">$1</span>')
        .replace(/(\[LEGENDARY\]\s*[^,!]+)/g,'<span class="rarity-mythic" style="font-weight:800">$1</span>')
        .replace(/(\[EPIC\]\s*[^,!]+)/g,'<span class="rarity-legendary" style="font-weight:800">$1</span>')
        .replace(/(\[SET\]\s*[^,!]+)/g,'<span class="rarity-set" style="font-weight:800">$1</span>')
        .replace(/([\d,]+\s*♛)/g,'<strong style="color:var(--accent)">$1</strong>');
        if (/ Has found /.test(safeBody) && !safeBody.includes("<span class=")) {
          const dropCls = sysTitleUpper.includes("LEGENDARY") ? "rarity-mythic" : (sysTitleUpper.includes("SET") ? "rarity-set" : "rarity-legendary");
          safeBody = safeBody.replace(/^(.+? Has found )(.+?)(!)$/,`$1<span class="${dropCls}" style="font-weight:800">$2</span>$3`);
        }
        return `
 <div class="chat-msg is-system">
 <div class="chat-msg-head">
 <span class="chat-sys-title">${escapeHtmlStr(m.nickname || "🐉 REALM")}</span>
 <span class="chat-ts">${hhmm}</span>
 ${isAdm ? `<button type="button" class="chat-del-btn" title="Delete message" onclick="onAdminDeleteChat(${m.id})">×</button>` : ""}
 </div>
 <div class="chat-body">${safeBody}</div>
 </div>`;
      }
      return `
 <div class="chat-msg ${isMe ? "is-me" : ""} ${m.is_admin ? "is-admin" : ""}">
 <div class="chat-msg-head">
 <span class="chat-lv">${m.hero_level || 1}</span>
 ${m.is_admin ? `<span title="Realm Master">👑</span>` : ""}
 <span class="chat-name-${rKey}">${escapeHtmlStr(m.nickname || "Hero")}</span>
 <span class="chat-ts">${hhmm}</span>
 ${isAdm ? `<button type="button" class="chat-del-btn" title="Delete message" onclick="onAdminDeleteChat(${m.id})">×</button>` : ""}
 </div>
 <div class="chat-body">${escapeHtmlStr(m.body)}</div>
 </div>`;
  }).join("");
  if (nearBottom) log.scrollTop = log.scrollHeight;
}
function switchChatChannel(ch) {
  if (ch !== "world" && ch !== "raid") return;
  if (ch === "raid" && !_raidChatPartyId) return;
  _chatChannel = ch;
  _chatUnread[ch] = false;
  ["world","raid"].forEach(k => {
      const dot = document.getElementById("chat-dot-" + k);
      if (dot) dot.classList.toggle("hidden",!_chatUnread[k]);
  });
  syncChatTabVisibility();
  renderChatMessages(true);
  pollChatChannel(ch,true);
}
window.switchChatChannel = switchChatChannel;
async function pollChatChannel(ch,forceScroll = false) {
  if (!currentSessionToken || !currentPlayerId) return;
  if (ch === "raid" && !_raidChatPartyId) return;
  const srvCh = getServerChannelKey(ch);
  const afterId = _chatLastId[ch] || 0;
  try {
    const {data,error } = await sb.rpc("get_chat_messages",{
        p_session_token: currentSessionToken,
        p_channel: srvCh,
        p_after_id: afterId,
        p_limit: 50
    });
    if (error || !data || !Array.isArray(data.messages)) return;
    if (ch === "raid" && srvCh !== getServerChannelKey("raid")) return;
    if (!data.messages.length) {
      if (afterId === 0 && ch === _chatChannel) renderChatMessages(true);
      return;
    }
    const existingIds = new Set(_chatCache[ch].map(x => x.id));
    let added = 0;
    data.messages.forEach(m => {
        if (!existingIds.has(m.id)) {
          _chatCache[ch].push(m);
          existingIds.add(m.id);
          added += 1;
        }
        if (m.id > _chatLastId[ch]) _chatLastId[ch] = m.id;
    });
    if (_chatCache[ch].length > 80) _chatCache[ch] = _chatCache[ch].slice(-80);
    if (added > 0) {
      const isInitial = afterId === 0;
      if (ch === _chatChannel) {
        renderChatMessages(forceScroll || isInitial);
      } else if (!isInitial) {
        _chatUnread[ch] = true;
        const dot = document.getElementById("chat-dot-" + ch);
        if (dot) dot.classList.remove("hidden");
      }
      if (!isInitial) {
        const rs = document.getElementById("right-sidebar-panel");
        const isMobileHidden = window.innerWidth <= 768 && rs && !rs.classList.contains("mobile-open");
        if (isMobileHidden) {
          const othersAdded = data.messages.filter(m => m.player_id !== currentPlayerId).length;
          if (othersAdded > 0) {
            _chatMobileUnread += othersAdded;
            syncMobileChatPip();
          }
        }
      }
    }
  } catch (_) {}
}
function startChatPolling() {
  if (chatPollTimer) {clearInterval(chatPollTimer);chatPollTimer = null;}
  syncChatTabVisibility();
  pollChatChannel("world",true);
  if (_raidChatPartyId) pollChatChannel("raid",false);
  chatPollTimer = setInterval(() => {
      if (document.hidden || !currentSessionToken || appView.classList.contains("hidden")) return;
      pollChatChannel("world",false);
      if (_raidChatPartyId) pollChatChannel("raid",false);
    },6000);
}
async function onSendChatMessage(ev) {
  if (ev) ev.preventDefault();
  const inp = document.getElementById("realm-chat-input");
  const btn = document.getElementById("realm-chat-send");
  const errEl = document.getElementById("realm-chat-err");
  if (!inp || !currentSessionToken) return;
  const body = inp.value.trim();
  if (!body) return;
  if (errEl) errEl.textContent = "";
  if (btn) btn.disabled = true;
  const ch = (_chatChannel === "raid" && _raidChatPartyId) ? "raid" : "world";
  const srvCh = getServerChannelKey(ch);
  try {
    const {data,error } = await sb.rpc("send_chat_message",{
        p_session_token: currentSessionToken,
        p_channel: srvCh,
        p_body: body
    });
    if (error) {
      if (errEl) errEl.textContent = error.message;
      return;
    }
    if (!data || data.error) {
      if (errEl) errEl.textContent = (data && data.error) || "Could not send message.";
      return;
    }
    inp.value = "";
    if (data.message) {
      const m = data.message;
      if (!_chatCache[ch].some(x => x.id === m.id)) {
        _chatCache[ch].push(m);
        if (_chatCache[ch].length > 80) _chatCache[ch] = _chatCache[ch].slice(-80);
      }
      if (m.id > _chatLastId[ch]) _chatLastId[ch] = m.id;
      renderChatMessages(true);
    }
  } finally {
    if (btn) btn.disabled = false;
    if (inp) inp.focus();
  }
}
window.onSendChatMessage = onSendChatMessage;
async function onAdminDeleteChat(msgId) {
  if (!isAdminUser() || !currentSessionToken) return;
  const data = await callRpc("admin_delete_chat_message",{
      p_session_token: currentSessionToken,
      p_message_id: msgId
    },null);
  if (!data) return;
  ["world","raid"].forEach(k => {
      _chatCache[k] = _chatCache[k].filter(m => m.id !== msgId);
  });
  renderChatMessages(false);
}
window.onAdminDeleteChat = onAdminDeleteChat;
async function announceNotableDrop(itemName,rarity) {
  const r = String(rarity || "").toLowerCase();
  if ((!currentSessionToken && !currentPlayerId) || !itemName || (r !== "legendary" && r !== "mythic" && r !== "godlike" && r !== "set")) return;
  try {
    const {data,error } = await sb.rpc("announce_world_drop",{
        p_session_token: currentSessionToken || null,
        p_item_name: String(itemName),
        p_rarity: r,
        p_player_id: currentPlayerId || null
    });
    if (error) {
      prLogDebug("error","announce_world_drop",error.message);
      return;
    }
    if (data && data.announced) {
      pollChatChannel("world",false);
    }
  } catch (e) {
    prLogDebug("error","announce_world_drop",String(e && e.message || e));
  }
}
window.announceNotableDrop = announceNotableDrop;

async function onRefillAllPlayersTurns() {
  if (!isAdminUser() || !currentPlayerId || !currentSessionToken) {
    return showDashMsg("Admin privileges required.","error");
  }
  const btn1 = document.getElementById("btn-admin-refill-turns");
  const btn2 = document.getElementById("df-btn-admin-refill-turns");
  const msgEl = document.getElementById("admin-refill-msg");
  if (btn1) btn1.disabled = true;
  if (btn2) btn2.disabled = true;
  if (msgEl) {msgEl.textContent = "Refilling turns for all players…";msgEl.style.color = "var(--muted)";}
  try {
    let rpcErrMsg = "";
    const data = await callRpc("refill_all_players_turns",{p_requester_id: currentPlayerId,p_session_token: currentSessionToken },(m,t) => {
        rpcErrMsg = m;
        showDashMsg(m,t);
    });
    if (!data) {
      if (msgEl) {msgEl.textContent = rpcErrMsg || "Failed to refill turns.";msgEl.style.color = "var(--error)";}
      return;
    }
    const refilledAtMs = data.refilled_at ? new Date(data.refilled_at).getTime() : Date.now();
    try {
      localStorage.setItem("pr_last_turn_refill_ack_" + currentPlayerId,String(refilledAtMs));
    } catch (_) {}
    if (window.DimForestRPG && window.DimForestRPG.applyGlobalTurnRefill) {
      window.DimForestRPG.applyGlobalTurnRefill(refilledAtMs,true);
    }
    const cnt = data.players_refilled ?? "all";
    const txt = `⚡ Refilled turns for ${cnt} player(s) (online & offline)!`;
    showDashMsg(txt,"success");
    if (msgEl) {msgEl.textContent = txt;msgEl.style.color = "var(--success)";}
  } finally {
    if (btn1) btn1.disabled = false;
    if (btn2) btn2.disabled = false;
  }
}
window.onRefillAllPlayersTurns = onRefillAllPlayersTurns;
async function checkGlobalTurnRefill() {
  if (!currentPlayerId) return;
  try {
    const {data,error } = await sb.rpc("get_my_turn_refill",{p_player_id: currentPlayerId });
    if (error || !data || !data.turns_refilled_at) return;
    const srvMs = new Date(data.turns_refilled_at).getTime();
    if (!Number.isFinite(srvMs) || srvMs <= 0) return;
    const ackKey = "pr_last_turn_refill_ack_" + currentPlayerId;
    const lastAck = Number(localStorage.getItem(ackKey) || "0") || 0;
    if (srvMs > lastAck) {
      try {localStorage.setItem(ackKey,String(srvMs));} catch (_) {}
      if (window.DimForestRPG && window.DimForestRPG.applyGlobalTurnRefill) {
        window.DimForestRPG.applyGlobalTurnRefill(srvMs,false);
      }
      showDashMsg("⚡ The Realm Master refilled everyone's turns!","success");
    }
  } catch (_) {}
}
async function checkPendingPvpXp() {
  if (!currentPlayerId) return;
  try {
    const {data,error } = await sb.rpc("claim_pending_pvp_xp",{p_player_id: currentPlayerId });
    if (error || !data) return;
    const xp = Number(data.pending_xp || 0);
    if (xp > 0 && window.DimForestRPG && window.DimForestRPG.grantRawXp) {
      window.DimForestRPG.grantRawXp(xp,"PvP defense win");
      showDashMsg(`🛡️ Your kingdom won a PvP defense! Claimed +${xp} XP!`,"success");
    }
  } catch (_) {}
}

/* ============================================================
   v81 CLASSES & TALENTS SYSTEM (Unlocks at Lv. 10, Cap Lv. 40)
   ============================================================ */
const HERO_MAX_LEVEL = 40;
window.HERO_MAX_LEVEL = HERO_MAX_LEVEL;
const CLASS_NAMES_BY_RACE = {
  elf:   {raid: "Weaver",   world: "Ranger",  pvp: "Duelist"   },
  orc:   {raid: "Axer",     world: "Roamer",  pvp: "Bleeder"   },
  human: {raid: "Dreng",    world: "Hunter",  pvp: "Gladiator" }
};
const CLASS_META = {
  raid:  {id: "raid",  icon: "🐉", focus: "Raid Specialist",  blurb: "Excels in group Raid Boss fights with dodge, raid lifesteal, extra boss drops, raid crowns, double strikes, extra potions, and reduced raid turn costs." },
  world: {id: "world", icon: "🌲", focus: "World Explorer",   blurb: "Dominates World exploration with higher turn cap, dodge, extra HP, bonus quest drops, adaptive elemental strikes, 2× swift hits, World Rage stacks, and critical strikes." },
  pvp:   {id: "pvp",   icon: "⚔️", focus: "PvP Conqueror",    blurb: "Built for Kingdom warfare with bonus PvP ATK/HP, extra hourly hits, 100% crown Devour procs, PvP lifesteal, double PvP XP, Revenge power, and defensive stuns." }
};
const TALENT_TREES = {
  raid: [
    {tier: 1, req: 0, pair: [
        {id: "raid_avoidance", name: "Avoidance", max: 5, desc: "+1% Dodge chance in Raids per point.", fmt: n => `+${n}% Raid Dodge` },
        {id: "raid_hungry",    name: "Hungry",    max: 5, desc: "+1% Lifesteal on Raid attacks per point.", fmt: n => `${n}% Raid Lifesteal` }
    ]},
    {tier: 2, req: 5, pair: [
        {id: "raid_greedy", name: "Greedy", max: 5, desc: "+1% chance per point to get an extra Raid Boss drop.", fmt: n => `+${n}% Extra Raid Drop` },
        {id: "raid_goblin", name: "Goblin", max: 5, desc: "+10% Crowns from Raid Bosses per point.", fmt: n => `+${n * 10}% Raid Crowns` }
    ]},
    {tier: 3, req: 10, pair: [
        {id: "raid_swift_hitter", name: "Swift Hitter", max: 5, desc: "+1% Double Attack chance in Raids per point.", fmt: n => `+${n}% Raid Double Hit` },
        {id: "raid_drinker",      name: "Drinker",      max: 5, desc: "+1 extra Potion drinkable per Raid per point.", fmt: n => `+${n} Max Raid Potion${n === 1 ? "" : "s"}` }
    ]},
    {tier: 4, req: 15, pair: [
        {id: "raid_hardened",      name: "Hardened",      max: 5, desc: "-1% damage taken from Raid Bosses per point.", fmt: n => `-${n}% Boss Damage Taken` },
        {id: "raid_secret_finder", name: "Secret Finder", max: 5, desc: "-20% World Turn cost to enter Raids per point (0 turns at 5/5).", fmt: n => `-${n * 20}% Raid Turn Cost` }
    ]}
  ],
  world: [
    {tier: 1, req: 0, pair: [
        {id: "world_quick", name: "Quick", max: 5, desc: "+10 Max World Turns per point.", fmt: n => `+${n * 10} Max World Turns` },
        {id: "world_ghost", name: "Ghost", max: 5, desc: "+1% Dodge chance in World combat per point.", fmt: n => `+${n}% World Dodge` }
    ]},
    {tier: 2, req: 5, pair: [
        {id: "world_solid",     name: "Solid",     max: 5, desc: "+5% Max HP in World combat per point.", fmt: n => `+${n * 5}% World Max HP` },
        {id: "world_effective", name: "Effective", max: 5, desc: "+10% chance per point for +1 extra quest item when a quest item drops.", fmt: n => `+${n * 10}% Extra Quest Drop` }
    ]},
    {tier: 3, req: 10, pair: [
        {id: "world_elemental", name: "Elemental", max: 5, desc: "+2 adaptive Elemental damage per point (auto-targets enemy weakness).", fmt: n => `+${n * 2} Adaptive Elem DMG` },
        {id: "world_swift",     name: "Swift",     max: 5, desc: "+1% chance per point for a Swift Double Attack dealing 2× damage.", fmt: n => `+${n}% Swift 2× Strike` }
    ]},
    {tier: 4, req: 15, pair: [
        {id: "world_rage",     name: "World Rage", max: 5, desc: "Kills grant a stack (+1% Crowns, HP, ATK & DEF per point, up to 3 stacks for 20s).", fmt: n => `+${n}%/stack (max +${n * 3}%)` },
        {id: "world_weakness", name: "Weakness",   max: 5, desc: "+2% Critical Strike chance (1.75× damage) in World combat per point.", fmt: n => `+${n * 2}% World Crit` }
    ]}
  ],
  pvp: [
    {tier: 1, req: 0, pair: [
        {id: "pvp_damage", name: "Damage", max: 5, desc: "+1% Attack in PvP per point.", fmt: n => `+${n}% PvP ATK` },
        {id: "pvp_health", name: "Health", max: 5, desc: "+1% Max HP in PvP per point.", fmt: n => `+${n}% PvP Max HP` }
    ]},
    {tier: 2, req: 5, pair: [
        {id: "pvp_menace", name: "Menace", max: 5, desc: "+1 attack past the 3-hit hourly PvP limit per point.", fmt: n => `${3 + n} Hits/hr Limit` },
        {id: "pvp_devour", name: "Devour", max: 5, desc: "+1% chance per point on PvP win to steal 100% of the defender's Crowns.", fmt: n => `${n}% Steal 100% Crowns` }
    ]},
    {tier: 3, req: 10, pair: [
        {id: "pvp_blood_drinker", name: "Blood-drinker", max: 5, desc: "+1% Lifesteal on PvP attacks per point.", fmt: n => `${n}% PvP Lifesteal` },
        {id: "pvp_gainer",        name: "Gainer",        max: 5, desc: "+20% PvP XP gained on victory per point.", fmt: n => `+${n * 20}% PvP XP` }
    ]},
    {tier: 4, req: 15, pair: [
        {id: "pvp_revenge",  name: "Revenge",  max: 5, desc: "For 15 min after someone attacks you, attacking them grants +4% ATK/DEF/HP per point (+20% at 5/5).", fmt: n => `+${n * 4}% Revenge Stats (15m)` },
        {id: "pvp_the_wall", name: "The Wall", max: 5, desc: "Defensive: stuns attackers every other turn (+1 stun trigger per point; dodgeable/blockable).", fmt: n => `${n} Defensive Stun${n === 1 ? "" : "s"}` }
    ]}
  ]
};
window.TALENT_TREES = TALENT_TREES;
function getClassDisplayName(race,clsId) {
  if (!clsId) return "";
  const r = ["human","elf","orc"].includes(race) ? race : "human";
  return (CLASS_NAMES_BY_RACE[r] && CLASS_NAMES_BY_RACE[r][clsId]) || clsId;
}
window.getClassDisplayName = getClassDisplayName;
function getMyTalentSummary() {
  const rpg = window.DimForestRPG;
  const snap = (rpg && rpg.getStateSnapshot) ? rpg.getStateSnapshot() : null;
  const lv = snap ? (snap.level || 1) : 1;
  const race = (lastDashboard && lastDashboard.player && lastDashboard.player.race) || (snap && snap.race) || "human";
  const cls = snap ? (snap.playerClass || null) : null;
  const talents = (snap && snap.talents) ? snap.talents : {};
  const totalEarned = lv < 10 ? 0 : Math.min(30,lv <= 29 ? (lv - 9) : (lv - 10));
  const spent = Object.values(talents).reduce((a,b) => a + (Number(b) || 0),0);
  const available = Math.max(0,totalEarned - spent);
  return {unlocked: lv >= 10,level: lv,race,cls,className: getClassDisplayName(race,cls),talents,totalEarned,spent,available };
}
window.getMyTalentSummary = getMyTalentSummary;
function getMyTalentPts(key) {
  const ts = getMyTalentSummary();
  if (!ts.cls) return 0;
  if (key.startsWith("raid_") && ts.cls !== "raid") return 0;
  if (key.startsWith("world_") && ts.cls !== "world") return 0;
  if (key.startsWith("pvp_") && ts.cls !== "pvp") return 0;
  return Math.max(0,Math.min(5,Number(ts.talents[key] || 0)));
}
window.getMyTalentPts = getMyTalentPts;
function syncTalentsNavAndBadge() {
  const ts = getMyTalentSummary();
  const charBtn = document.getElementById("nav-btn-inventory");
  const badge = document.getElementById("nav-talents-badge");
  const mobBtn = document.getElementById("mob-more-talents");
  const mobBadge = document.getElementById("mob-talents-badge");
  const mobTabTal = document.getElementById("inv-mob-tab-talents");
  const needsAttention = ts.unlocked && (!ts.cls || ts.available > 0);
  if (charBtn) {
    charBtn.classList.toggle("nav-talents-glow",needsAttention && currentTab !== "inventory");
  }
  if (badge) {
    if (needsAttention) {
      badge.textContent = !ts.cls ? "!" : String(ts.available);
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  }
  if (mobBtn) {
    mobBtn.classList.toggle("hidden",!ts.unlocked);
    mobBtn.classList.toggle("nav-talents-glow",needsAttention);
  }
  if (mobBadge) {
    if (needsAttention) {
      mobBadge.textContent = !ts.cls ? "!" : String(ts.available);
      mobBadge.classList.remove("hidden");
    } else {
      mobBadge.classList.add("hidden");
    }
  }
  if (mobTabTal) {
    mobTabTal.textContent = needsAttention ? `✨ Talents (${!ts.cls ? "!" : ts.available})` : "✨ Talents";
  }
  const topCls = document.getElementById("d-class-badge");
  if (topCls) {
    if (ts.cls && ts.className) {
      topCls.textContent = ts.className.toUpperCase();
      topCls.classList.remove("hidden");
    } else {
      topCls.classList.add("hidden");
    }
  }
  syncMobileNavBadges();
}
window.syncTalentsNavAndBadge = syncTalentsNavAndBadge;
function onSelectHeroClass(clsId) {
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.selectClass) return;
  const res = rpg.selectClass(clsId);
  if (res && res.error) return showDashMsg(res.error,"error");
  const ts = getMyTalentSummary();
  showDashMsg(`✨ Class chosen: ${ts.className}! Spend your talent points below.`,"success");
  syncTalentsNavAndBadge();
  renderTalentsTab();
  if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
}
window.onSelectHeroClass = onSelectHeroClass;
function onInvestTalent(talentId,amount = 1) {
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.investTalent) return;
  const res = rpg.investTalent(talentId,amount);
  if (res && res.error) return showDashMsg(res.error,"error");
  if (talentId === "mastery_stats" && res && res.added > 0) {
    showDashMsg(`⚔️🛡️❤️ Paragon Mastery +${res.added}! (+${res.added} ATK · +${res.added} DEF · +${res.added * 5} HP)`,"success");
  }
  syncTalentsNavAndBadge();
  renderTalentsTab();
  if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
}
window.onInvestTalent = onInvestTalent;
window.updateCachedDashboardRpgState = function(rpgPayload) {
  if (lastDashboard && lastDashboard.player && rpgPayload && typeof rpgPayload === "object") {
    lastDashboard.player.rpg_state = {...rpgPayload };
  }
};
function renderTalentsTab() {
  const ts = getMyTalentSummary();
  const body = document.getElementById("talents-body");
  const clsBadge = document.getElementById("talents-class-badge");
  const ptsBadge = document.getElementById("talents-pts-badge");
  const heading = document.getElementById("talents-heading");
  if (!body) return;
  if (!ts.unlocked) {
    if (clsBadge) clsBadge.classList.add("hidden");
    if (ptsBadge) ptsBadge.textContent = "Unlocks at Lv. 10";
    body.innerHTML = `<div class="muted">Reach Hero Level 10 to choose your Class and unlock Talents.</div>`;
    return;
  }
  if (ptsBadge) {
    ptsBadge.textContent = `${ts.available} Available · ${ts.spent}/${ts.totalEarned} Spent (Max 30)`;
    ptsBadge.className = "badge " + (ts.available > 0 ? "on" : "set");
  }
  if (!ts.cls) {
    if (heading) heading.textContent = "✨ Choose Your Class";
    if (clsBadge) clsBadge.classList.add("hidden");
    const order = ["raid","world","pvp"];
    body.innerHTML = `
 <p class="subtitle" style="margin-bottom:10px">You reached Level 10! Pick a specialization for your <strong>${String(ts.race || "human").toUpperCase()}</strong> hero. You earn 1 Talent Point per level from Lv. 10–29 (20 class pts) and Lv. 31–40 (10 Mastery pts for +ATK/+DEF/+HP). You can reset &amp; switch later using a <strong class="rarity-legendary">Tome of New Beginnings</strong> at Kael the Hungerer.</p>
 <div class="class-pick-grid">
 ${order.map(cid => {
          const cm = CLASS_META[cid];
          const cname = getClassDisplayName(ts.race,cid);
          const tiers = TALENT_TREES[cid] || [];
          return `
 <div class="class-pick-card">
 <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
 <h3 class="class-pick-title">${cm.icon} ${cname}</h3>
 <span class="badge set">${cm.focus}</span>
 </div>
 <div class="muted" style="line-height:1.35">${cm.blurb}</div>
 <ul class="class-pick-preview">
 ${tiers.map(t => `<li><strong>T${t.tier}:</strong> ${t.pair[0].name} <em>or</em> ${t.pair[1].name}</li>`).join("")}
 </ul>
 <button type="button" class="full" style="margin-top:6px" onclick="onSelectHeroClass('${cid}')">Choose ${cname}</button>
 </div>`;
      }).join("")}
 </div>`;
    return;
  }
  const cm = CLASS_META[ts.cls] || {icon: "✨",focus: "" };
  if (heading) heading.textContent = `${cm.icon} ${ts.className} Talents`;
  if (clsBadge) {
    clsBadge.textContent = `${String(ts.className || "").toUpperCase()} · ${cm.focus}`;
    clsBadge.classList.remove("hidden");
  }
  const tiers = TALENT_TREES[ts.cls] || [];
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  const hasTome = snap && (snap.inventory.tome_of_new_beginnings || 0) > 0;
  body.innerHTML = `
 <div class="muted" style="margin-bottom:8px">Pick <strong>1 of 2</strong> talents per tier. Spend 5 points in a tier to unlock the next tier.${hasTome ? ` <span class="rarity-legendary">📘 You carry a Tome of New Beginnings — visit Kael the Hungerer in the Red Mountains to switch class &amp; reset.</span>` : ` Need a respec? Bring a <strong class="rarity-legendary">Tome of New Beginnings</strong> (1/200 World drop or 20,000 ♛ Market) to Kael the Hungerer.`}</div>
 <div class="talent-tiers-wrap">
 ${(() => {
        const mPts = Number((ts.talents && ts.talents.mastery_stats) || 0);
        const classSpent = Object.entries(ts.talents || {}).reduce((acc,[k,v]) => acc + (k === "mastery_stats" ? 0 : (Number(v) || 0)),0);
        const mUnlocked = classSpent >= 20 && ts.level >= 31;
        const mCanAdd = mUnlocked && mPts < 10 && ts.available > 0;
        const mMaxAdd = Math.min(ts.available,10 - mPts);
        const mBtnLabel = mPts >= 10
          ? "Paragon Mastery Maxed (10 / 10)"
          : (!mUnlocked
            ? "Locked — Requires Lv. 31+ & 20 Class Points"
            : (ts.available <= 0
              ? "No Paragon Points Available (Level Up 31–40)"
              : "Invest +1 Paragon Mastery"));
        window._masteryTierHtmlTmp = `
 <div class="talent-tier-block ${mUnlocked ? "" : "locked"}">
 <div class="talent-tier-head"><strong>Tier 5 · Paragon Mastery (Lv. 31–40)</strong><span class="badge ${mPts >= 10 ? "on" : (mUnlocked ? "set" : "")}">${mPts} / 10 pts</span></div>
 <div class="talent-node ${mPts > 0 ? "invested" : ""} ${mPts >= 10 ? "maxed" : ""}">
 <div>
 <div class="talent-node-head"><span class="talent-node-name">⚔️🛡️❤️ Veteran's Mastery</span><span class="badge ${mPts >= 10 ? "on" : (mPts > 0 ? "set" : "")}">${mPts} / 10</span></div>
 <div class="talent-node-desc" style="margin-top:4px">Extra points earned from Levels 31–40 grant <strong>+1 ATK, +1 DEF &amp; +5 HP</strong> per point.</div>
 ${mPts > 0 ? `<div class="talent-node-cur" style="margin-top:5px">Active: +${mPts} ATK · +${mPts} DEF · +${mPts * 5} HP</div>` : ""}
 </div>
 <div class="paragon-btn-row">
 <button type="button" class="paragon-invest-btn" onclick="onInvestTalent('mastery_stats', 1)" ${mCanAdd ? "" : "disabled"}>
 <span class="paragon-invest-ico">⚔️🛡️❤️</span>
 <span>${mBtnLabel}</span>
 ${mCanAdd ? `<span class="paragon-invest-sub">+1 ATK · +1 DEF · +5 HP</span>` : ""}
 </button>
 ${mCanAdd && mMaxAdd > 1 ? `<button type="button" class="paragon-invest-all-btn" onclick="onInvestTalent('mastery_stats', ${mMaxAdd})">⚡ +${mMaxAdd} All</button>` : ""}
 </div>
 </div>
 </div>`;
        return "";
    })()}${tiers.map(t => {
        const tierUnlocked = ts.spent >= t.req;
        const p0 = Number(ts.talents[t.pair[0].id] || 0);
        const p1 = Number(ts.talents[t.pair[1].id] || 0);
        const tierPts = p0 + p1;
        const renderNode = (node,myPts,otherPts) => {
          const excluded = otherPts > 0;
          const maxed = myPts >= node.max;
          const canAdd = tierUnlocked && !excluded && !maxed && ts.available > 0;
          const maxAddable = Math.min(ts.available,node.max - myPts);
          return `
 <div class="talent-node ${myPts > 0 ? "invested" : ""} ${maxed ? "maxed" : ""} ${excluded ? "excluded" : ""}">
 <div>
 <div class="talent-node-head">
 <span class="talent-node-name">${node.name}</span>
 <span class="badge ${maxed ? "on" : (myPts > 0 ? "set" : "")}">${myPts} / ${node.max}</span>
 </div>
 <div class="talent-node-desc" style="margin-top:4px">${node.desc}</div>
 ${myPts > 0 ? `<div class="talent-node-cur" style="margin-top:5px">Active: ${node.fmt(myPts)}</div>` : ""}
 </div>
 <div class="talent-node-foot">
 <span class="muted" style="font-size:0.72rem">${excluded ? "Locked (other choice picked)" : (maxed ? "MAXED" : (!tierUnlocked ? `Needs ${t.req} pts spent` : "Available"))}</span>
 <div style="display:flex;gap:5px">
 ${canAdd ? `<button type="button" style="padding:5px 10px;font-size:0.76rem" onclick="onInvestTalent('${node.id}', 1)">+1</button>` : ""}
 ${canAdd && maxAddable > 1 ? `<button type="button" class="secondary" style="padding:5px 8px;font-size:0.74rem" onclick="onInvestTalent('${node.id}', ${maxAddable})">+${maxAddable}</button>` : ""}
 </div>
 </div>
 </div>`;
        };
        return `
 <div class="talent-tier-block ${tierUnlocked ? "" : "locked"}">
 <div class="talent-tier-head">
 <strong>Tier ${t.tier}</strong>
 <span class="badge ${tierPts >= 5 ? "on" : (tierUnlocked ? "set" : "")}">${tierUnlocked ? `${tierPts} / 5 Spent` : `🔒 Requires ${t.req} pts spent`}</span>
 </div>
 <div class="talent-pair">
 ${renderNode(t.pair[0],p0,p1)}
 <div class="talent-or">OR</div>
 ${renderNode(t.pair[1],p1,p0)}
 </div>
 </div>`;
    }).join("")}
 ${window._masteryTierHtmlTmp || ""}
 </div>`;
}
window.renderTalentsTab = renderTalentsTab;

function renderWikiTab() {
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.getWikiProgress) return;
  const p = rpg.getWikiProgress();
  const qt = document.getElementById("wiki-quests-total");
  const qd = document.getElementById("wiki-quests-done");
  const it = document.getElementById("wiki-items-total");
  const id = document.getElementById("wiki-items-done");
  if (qt) qt.textContent = String(p.questsTotal);
  if (qd) qd.textContent = String(p.questsCompleted);
  if (it) it.textContent = String(p.itemsTotal);
  if (id) id.textContent = String(p.itemsFound);
}
window.renderWikiTab = renderWikiTab;

// ============================================================
// v100 BATTLE CONSUMABLE SLOTS (Hotkeys 2 & 3 · Slot 2 unlocks Lv. 15)
// ============================================================
const HEAL_ITEM_META = {
  full_health_potion:     {key: "full_health_potion",     name: "Full HP Potion",  short: "Full HP",    icon: "❤️",  calcAmt: maxHp => maxHp,                        desc: "100% HP" },
  fried_giant_beetle_leg: {key: "fried_giant_beetle_leg", name: "Fried Giant Leg", short: "Fried Giant",icon: "🍗",  calcAmt: maxHp => maxHp,                        desc: "100% HP" },
  medium_potion:          {key: "medium_potion",          name: "Med Potion",      short: "Med Pot",    icon: "🧴",  calcAmt: maxHp => Math.max(1,Math.round(maxHp * 0.50)), desc: "+50% HP" },
  giant_beetle_leg:       {key: "giant_beetle_leg",       name: "Giant Leg",       short: "Giant Leg",  icon: "🪲",  calcAmt: () => 45,                              desc: "+45 HP"  },
  fried_beetle_leg:       {key: "fried_beetle_leg",       name: "Fried Leg",       short: "Fried Leg",  icon: "🍗",  calcAmt: () => 30,                              desc: "+30 HP"  },
  small_potion:           {key: "small_potion",           name: "Small Potion",    short: "Small Pot",  icon: "🧪",  calcAmt: maxHp => Math.max(1,Math.round(maxHp * 0.25)), desc: "+25% HP" },
  beetle_leg:             {key: "beetle_leg",             name: "Beetle Leg",      short: "Beetle Leg", icon: "🪲",  calcAmt: () => 7,                               desc: "+7 HP"   }
};
const ALL_HEAL_KEYS = Object.keys(HEAL_ITEM_META);
window.HEAL_ITEM_META = HEAL_ITEM_META;
window.ALL_HEAL_KEYS = ALL_HEAL_KEYS;
function getCombatPrefsKey() { return "pr_combat_prefs_" + (currentPlayerId || "guest"); }
function getSortedHealKeysByMode(mode, maxHp) {
  const m = Math.max(10, Number(maxHp) || 100);
  const arr = [...ALL_HEAL_KEYS];
  arr.sort((a, b) => {
      const va = HEAL_ITEM_META[a].calcAmt(m);
      const vb = HEAL_ITEM_META[b].calcAmt(m);
      return mode === "lowest" ? (va - vb) : (vb - va);
  });
  return arr;
}
const COMBAT_SPEED_UNLOCK_LEVEL = 12;
function getCombatPrefs() {
  let prefs = {healMode: "highest", hotkeySwap: false, spaceHeal: false, fastCombat: false, healOrder: [...ALL_HEAL_KEYS]};
  try {
    const raw = JSON.parse(localStorage.getItem(getCombatPrefsKey()) || "null");
    if (raw && typeof raw === "object") {
      if (["highest","lowest","custom"].includes(raw.healMode)) prefs.healMode = raw.healMode;
      prefs.hotkeySwap = !!raw.hotkeySwap;
      prefs.spaceHeal = !!raw.spaceHeal;
      prefs.fastCombat = !!raw.fastCombat;
      if (Array.isArray(raw.healOrder) && raw.healOrder.length) {
        const cleaned = raw.healOrder.filter(k => !!HEAL_ITEM_META[k]);
        ALL_HEAL_KEYS.forEach(k => { if (!cleaned.includes(k)) cleaned.push(k); });
        prefs.healOrder = cleaned;
      }
    }
  } catch (_) {}
  return prefs;
}
function saveCombatPrefs(prefs) {
  try { localStorage.setItem(getCombatPrefsKey(), JSON.stringify(prefs)); } catch (_) {}
}
function getEffectiveHealOrder(maxHp) {
  const prefs = getCombatPrefs();
  if (prefs.healMode === "highest" || prefs.healMode === "lowest") {
    return getSortedHealKeysByMode(prefs.healMode, maxHp);
  }
  return prefs.healOrder;
}
window.getCombatPrefs = getCombatPrefs;
window.getEffectiveHealOrder = getEffectiveHealOrder;
window.onChangeCombatSetting = function(field, val) {
  const prefs = getCombatPrefs();
  const rpg = window.DimForestRPG;
  const snap = (rpg && rpg.getStateSnapshot) ? rpg.getStateSnapshot() : null;
  const maxHp = (snap && snap.stats && snap.stats.maxHp) || 100;
  if (field === "healMode") {
    prefs.healMode = val;
    if (val === "highest" || val === "lowest") {
      prefs.healOrder = getSortedHealKeysByMode(val, maxHp);
    }
  } else if (field === "hotkeySwap") {
    prefs.hotkeySwap = !!val;
  } else if (field === "spaceHeal") {
    prefs.spaceHeal = !!val;
  } else if (field === "fastCombat") {
    if (val && !isCombatSpeedUnlocked()) {
      showDashMsg(`⏩ Speed Up Combat (2×) unlocks at Hero Level ${COMBAT_SPEED_UNLOCK_LEVEL}.`,"error");
      syncCombatSettingsUi();
      return;
    }
    prefs.fastCombat = !!val;
  }
  saveCombatPrefs(prefs);
  syncCombatSettingsUi();
  if (rpg && rpg.renderMap10) rpg.renderMap10();
};
function isCombatSpeedUnlocked() {
  const rpg = window.DimForestRPG;
  const snap = (rpg && rpg.getStateSnapshot) ? rpg.getStateSnapshot() : null;
  const lv = snap ? Number(snap.level || 1) : Number((lastDashboard && lastDashboard.player && lastDashboard.player.hero_level) || 1);
  return lv >= COMBAT_SPEED_UNLOCK_LEVEL;
}
function isFastCombatActive() {
  return isCombatSpeedUnlocked() && !!getCombatPrefs().fastCombat;
}
function getCombatDelay(ms,minMs = 120) {
  const base = Math.max(0,Number(ms) || 0);
  if (!isFastCombatActive()) return base;
  return Math.max(minMs,Math.round(base * 0.5));
}
function syncCombatSpeedButtons() {
  const unlocked = isCombatSpeedUnlocked();
  const fast = unlocked && !!getCombatPrefs().fastCombat;
  ["df-btn-combat-speed","pvp-btn-speed","raid-btn-speed"].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn || !btn.classList) return;
    btn.classList.toggle("is-fast",fast);
    btn.classList.toggle("is-locked",!unlocked);
    btn.disabled = !unlocked;
    btn.title = unlocked
      ? (fast ? "Combat Speed: 2× (Click to switch back to 1×)" : "Speed up combat animations & turns to 2×")
      : `Unlocks at Hero Level ${COMBAT_SPEED_UNLOCK_LEVEL}`;
    btn.textContent = unlocked
      ? (fast ? "⚡ Speed 2× ON" : "⏩ Speed Up (1×)")
      : `🔒 2× Speed (Lv. ${COMBAT_SPEED_UNLOCK_LEVEL})`;
  });
}
function toggleFastCombat() {
  if (!isCombatSpeedUnlocked()) {
    showDashMsg(`⏩ Speed Up Combat (2×) unlocks at Hero Level ${COMBAT_SPEED_UNLOCK_LEVEL}.`,"error");
    syncCombatSpeedButtons();
    return;
  }
  const prefs = getCombatPrefs();
  prefs.fastCombat = !prefs.fastCombat;
  saveCombatPrefs(prefs);
  syncCombatSettingsUi();
  syncCombatSpeedButtons();
}
window.COMBAT_SPEED_UNLOCK_LEVEL = COMBAT_SPEED_UNLOCK_LEVEL;
window.isCombatSpeedUnlocked = isCombatSpeedUnlocked;
window.isFastCombatActive = isFastCombatActive;
window.getCombatDelay = getCombatDelay;
window.syncCombatSpeedButtons = syncCombatSpeedButtons;
window.toggleFastCombat = toggleFastCombat;
window.moveHealOrderItem = function(itemKey, delta) {
  const rpg = window.DimForestRPG;
  const snap = (rpg && rpg.getStateSnapshot) ? rpg.getStateSnapshot() : null;
  const maxHp = (snap && snap.stats && snap.stats.maxHp) || 100;
  const prefs = getCombatPrefs();
  const order = [...getEffectiveHealOrder(maxHp)];
  const i = order.indexOf(itemKey);
  if (i === -1) return;
  const j = i + delta;
  if (j < 0 || j >= order.length) return;
  const tmp = order[i];
  order[i] = order[j];
  order[j] = tmp;
  prefs.healOrder = order;
  prefs.healMode = "custom";
  saveCombatPrefs(prefs);
  syncCombatSettingsUi();
  if (rpg && rpg.renderMap10) rpg.renderMap10();
};
window.reorderHealItemDrag = function(fromKey, toKey) {
  if (!fromKey || !toKey || fromKey === toKey) return;
  const rpg = window.DimForestRPG;
  const snap = (rpg && rpg.getStateSnapshot) ? rpg.getStateSnapshot() : null;
  const maxHp = (snap && snap.stats && snap.stats.maxHp) || 100;
  const prefs = getCombatPrefs();
  const order = [...getEffectiveHealOrder(maxHp)];
  const fi = order.indexOf(fromKey);
  const ti = order.indexOf(toKey);
  if (fi === -1 || ti === -1) return;
  order.splice(fi, 1);
  order.splice(ti, 0, fromKey);
  prefs.healOrder = order;
  prefs.healMode = "custom";
  saveCombatPrefs(prefs);
  syncCombatSettingsUi();
  if (rpg && rpg.renderMap10) rpg.renderMap10();
};
function syncCombatSettingsUi() {
  const prefs = getCombatPrefs();
  const hm = document.getElementById("setting-heal-mode");
  const hs = document.getElementById("setting-hotkey-swap");
  const sh = document.getElementById("setting-space-heal");
  const fc = document.getElementById("setting-fast-combat");
  const fcLbl = document.getElementById("setting-fast-combat-label");
  const unlocked = isCombatSpeedUnlocked();
  if (hm) hm.value = prefs.healMode;
  if (hs) hs.value = prefs.hotkeySwap ? "true" : "false";
  if (sh) sh.checked = !!prefs.spaceHeal;
  if (fc) {
    fc.disabled = !unlocked;
    fc.checked = unlocked && !!prefs.fastCombat;
  }
  if (fcLbl) {
    fcLbl.textContent = unlocked ? "Enable 2× Combat Speed" : `Locked (Unlocks at Lv. ${COMBAT_SPEED_UNLOCK_LEVEL})`;
  }
  syncCombatSpeedButtons();
}
window.syncCombatSettingsUi = syncCombatSettingsUi;
window.renderConsumableEquipBar = function() {
  const old = document.getElementById("battle-consumable-slots-bar");
  if (old) old.remove();
};

function renderSettingsTab() {
  syncSteveAdminControls();
  const p = (lastDashboard && lastDashboard.player) || {};
  const rKey = ["human","elf","orc"].includes(p.race) ? p.race : getCurrentPlayerRace();
  const nameEl = document.getElementById("settings-hero-name");
  const userTag = document.getElementById("settings-username-tag");
  const raceBadge = document.getElementById("settings-race-badge");
  const adminBadge = document.getElementById("settings-admin-badge");
  const bonusEl = document.getElementById("settings-race-bonus");
  if (nameEl) nameEl.textContent = p.nickname || "Hero";
  if (userTag) userTag.textContent = (p.username || currentUsername) ? `@${p.username || currentUsername}` : "";
  if (raceBadge) raceBadge.textContent = rKey.toUpperCase();
  if (adminBadge) adminBadge.classList.toggle("hidden",!isAdminUser());
  if (isAdminUser()) {loadAdminInviteCodes();loadAdminBugReports();}
  if (bonusEl && RACE_BONUSES[rKey]) {
    bonusEl.textContent = `${RACE_BONUSES[rKey].label}: ${RACE_BONUSES[rKey].desc}`;
  }
  const sel = document.getElementById("reset-race");
  if (sel && !sel.dataset.userTouched) sel.value = rKey;
  renderResetPortraits(sel ? sel.value : rKey);
  const msgEl = document.getElementById("reset-account-msg");
  if (msgEl) msgEl.textContent = "";
  if (typeof syncCombatSettingsUi === "function") syncCombatSettingsUi();
}
async function onResetAccount() {
  const confInput = document.getElementById("reset-confirm-input");
  const msgEl = document.getElementById("reset-account-msg");
  if (!confInput || confInput.value.trim().toUpperCase() !== "RESET") {
    if (msgEl) {msgEl.textContent = "Type RESET in the box above to confirm.";msgEl.style.color = "var(--error)";}
    return;
  }
  if (activePartyId) {
    if (msgEl) {msgEl.textContent = "Leave or cancel your active raid lobby before resetting.";msgEl.style.color = "var(--error)";}
    return;
  }
  const raceSel = document.getElementById("reset-race");
  const portInput = document.getElementById("reset-portrait");
  const newRace = (raceSel && ["human","elf","orc"].includes(raceSel.value)) ? raceSel.value : "human";
  const newPortrait = (portInput && portInput.value && portInput.value.startsWith(newRace + "_")) ? portInput.value : `${newRace}_1`;
  const btn = document.getElementById("btn-reset-account");
  if (btn) btn.disabled = true;
  if (msgEl) {msgEl.textContent = "Resetting account…";msgEl.style.color = "var(--muted)";}
  try {
    if (currentPlayerId) {
      try {
        await sb.rpc("reset_player_account",{
            p_player_id: currentPlayerId,
            p_new_race: newRace,
            p_new_portrait: newPortrait,
            p_session_token: currentSessionToken
        });
      } catch (_) {}
    }
    const pid = currentPlayerId || "guest";
    try {
      [
        "pr_atk_log_" + pid,
        "pr_raid_log_" + pid,
        "pr_crown_frac_" + pid,
        "pr_npc_hide_" + pid,
        "pr_atklog_seen_" + pid,
        "pr_turns_" + pid,
        "pr_disc_raids_" + pid,
        "pr_disc_tiles_" + pid,
        "pr_rpg_state_" + pid,
        "pr_world_turns_" + pid,
        "pr_base_extras_" + pid,
        "pr_blood_turns_" + pid,
        "pr_daily_merc_" + pid,
        "pr_mines_seen_" + pid,
        "pr_last_turn_refill_ack_" + pid
      ].forEach(k => localStorage.removeItem(k));
    } catch (_) {}
    currentPortraitId = newPortrait;
    savePortraitLocally(currentPlayerId,newPortrait);
    applyRaceTheme(newRace);
    _newGearIds.clear();
    _unviewedInvCount = 0;
    _invSelectedKey = null;
    _scryResults = {};
    setBackpackExtraSlots(0);
    updateInvNavBadge();
    if (window.DimForestRPG && window.DimForestRPG.resetAll) {
      window.DimForestRPG.resetAll(newRace,newPortrait);
    }
    if (lastDashboard && lastDashboard.player) {
      lastDashboard.player.race = newRace;
      lastDashboard.player.portrait = newPortrait;
    }
    confInput.value = "";
    if (raceSel) delete raceSel.dataset.userTouched;
    showDashMsg(`Account reset! Started anew as a ${newRace.toUpperCase()} (${RACE_BONUSES[newRace].desc}).`,"success");
    currentTab = "home";
    await loadDashboard();
  } finally {
    if (btn) btn.disabled = false;
  }
}
window.onResetAccount = onResetAccount;
async function onManualCloudSync() {
  const btn = document.getElementById("btn-manual-sync");
  if (btn) btn.disabled = true;
  try {
    const rpg = window.DimForestRPG;
    if (!rpg || !rpg.forceCloudSync) return;
    const res = await rpg.forceCloudSync();
    if (res && res.ok) {
      showDashMsg(`☁️ Cloud sync complete! (Lv.${res.level}${res.rev ? ` · Rev #${res.rev}` : ""})`,"success");
    } else {
      showDashMsg((res && res.error) || "Cloud sync failed — will keep retrying.","error");
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}
window.onManualCloudSync = onManualCloudSync;
function selectRegPortrait(portraitId) {
  const hidden = document.getElementById("reg-portrait");
  if (hidden) hidden.value = portraitId;
  const raceSel = document.getElementById("reg-race");
  renderRegPortraits(raceSel ? raceSel.value : "human");
}
const ITEM_ICONS = {
  wooden_sword: "🗡️",
  sharp_dragon_bone: "🦴",
  green_mail: "🦺",
  beetle_shell: "🛡️",
  dead_beetle: "🪲",
  small_bones: "💀",
  wingskin: "🪽",
  dried_dragon_blood: "🩸",
  t1_iron_sword: "⚔️",
  t1_wood_shield: "🛡️",
  t1_leather_helm: "🪖",
  t1_leather_chest: "🧥",
  t1_leather_legs: "👖",
  t1_buckler: "🔰",
  moss_hide: "🌿",
  cracked_tusk: "🦷",
  tangled_roots: "🪹",
  troll_pebble: "🪨",
  venom_sac: "🧪",
  bog_scale: "🐊",
  slime_gland: "🫧",
  hydra_fang: "🐍",
  swamp_mist: "🌫️",
  sticky_fabrics: "🕸️",
  pale_ectoplasm: "👻",
  hollow_reed: "🎋",
  obsidian_shard: "⬛",
  molten_core: "🌋",
  scorched_basalt: "🧱",
  cracked_ember: "🔥",
  crimson_fang: "🩸",
  ash_wing: "🦇",
  charred_scale: "🐉",
  smoke_heart: "💨",
  mossy_legwraps: "👖",
  tusk_club: "🪵",
  venom_fang_blade: "🗡️",
  bog_scale_buckler: "🛡️",
  mistweave_hood: "🪖",
  wraiththread_greaves: "👖",
  obsidian_waraxe: "🪓",
  basalt_plate: "🦺",
  cinderfang_visor: "🪖",
  ashwing_aegis: "🛡️"
};
/* ============================================================
   FUTURE ROADMAP RESERVATIONS (Post-Beta — do not enable yet):
   - Final 2 World Zones:
       1) The Swamps (links from Red Mountains Swamp Portal)
       2) The Crownlands (final endgame region)
   - Extreme Raid Tier (`extreme`):
       4 Elemental Extreme Bosses (Frost, Fire, Holy, Poison)
       + Final Boss: The King of Crownland (utilizes all 4 elements)
   ============================================================ */
const BOSS_ROTATION = {
  easy: [{id: "wild_dragon",name: "Wild Dragon",emoji: "🐉" },{id: "mossback_troll",name: "Mosshide Troll",emoji: "👹" }],
  medium: [{id: "ruul_the_mummy",name: "Ruul the Mummy",emoji: "🤕" },{id: "ashen_warlord",name: "Ashen Warlord",emoji: "🔥" },{id: "bog_hydra",name: "Bog Hydra",emoji: "🐍" },{id: "mire_wraith",name: "Mire Wraith",emoji: "👻" }],
  hard: [{id: "magma_golem",name: "Magma Golem",emoji: "🌋" },{id: "cinder_drake",name: "Cinder Drake",emoji: "🔥" }]
  // extreme: [] // Reserved for 4 Elemental Extreme Bosses + The King of Crownland (4 elements)
};
function getCurrentRotation() {
  const nowSec = Math.floor(Date.now() / 1000);
  const hourIdx = Math.floor(nowSec / 3600);
  const rem = 3600 - (nowSec % 3600);
  return {
    slot: hourIdx % 2,
    rem,
    easy: BOSS_ROTATION.easy[hourIdx % BOSS_ROTATION.easy.length],
    medium: BOSS_ROTATION.medium[hourIdx % BOSS_ROTATION.medium.length],
    hard: BOSS_ROTATION.hard[hourIdx % BOSS_ROTATION.hard.length]
  };
}
function formatMMSS(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2,"0");
  const s = String(sec % 60).padStart(2,"0");
  return `${m}:${s}`;
}
function formatHHMMSS(totalSec) {
  const sAll = Math.max(0,Math.floor(totalSec));
  const h = String(Math.floor(sAll / 3600)).padStart(2,"0");
  const m = String(Math.floor((sAll % 3600) / 60)).padStart(2,"0");
  const s = String(sAll % 60).padStart(2,"0");
  return `${h}:${m}:${s}`;
}
function getSecUntilNextUtcMidnight() {
  const now = Date.now();
  const d = new Date(now);
  const nextMid = Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate() + 1,0,0,0);
  return Math.max(0,Math.ceil((nextMid - now) / 1000));
}
let _lastRenderedSafeDate = "";
function updateSafeCountdownTimer() {
  const today = getTodayUtcStr();
  if (_lastRenderedSafeDate && _lastRenderedSafeDate !== today) {
    _lastRenderedSafeDate = today;
    if (currentTab === "home") renderMinesTab();
    syncMinesNavAndHome();
    return;
  }
  const el = document.getElementById("safe-reset-timer");
  if (!el) return;
  const safe = getSafeState();
  const hhmmss = formatHHMMSS(getSecUntilNextUtcMidnight());
  if (safe.remaining <= 0) {
    el.innerHTML = `⏳ Next Store / Withdraw available in <strong style="color:var(--accent)">${hhmmss}</strong>`;
  } else {
    el.innerHTML = `⏳ Daily uses reset in <strong>${hhmmss}</strong>`;
  }
}
function getItemIcon(itemId,slot) {
  if (GEAR_SVG_ICONS[itemId]) return renderGearIcon(itemId);
  if (ITEM_ICONS[itemId]) return ITEM_ICONS[itemId];
  if (slot === "helm") return "🪖";
  if (slot === "chest") return "🧥";
  if (slot === "legs") return "👖";
  if (slot === "main_hand" || slot === "weapon") return "⚔️";
  if (slot === "off_hand" || slot === "armor") return "🛡️";
  if (slot === "army_gear") return "⚒️";
  if (slot === "ingredient") return "🧪";
  return "📦";
}
function hpColor(pct) {
  if (pct > 55) return "#98c379";
  if (pct > 25) return "#e5c07b";
  return "#e06c75";
}
function setHpBar(barEl,textEl,cur,max,isPoisoned = false,includePct = true) {
  const pct = Math.max(0,Math.min(100,Math.round((cur / Math.max(1,max)) * 100)));
  const poisoned = !!isPoisoned && cur > 0;
  barEl.style.width = pct + "%";
  barEl.classList.toggle("poisoned",poisoned);
  barEl.style.backgroundColor = poisoned ? "#14532d" : hpColor(pct);
  const track = barEl.parentElement;
  if (track && track.classList) {
    track.classList.toggle("poisoned",poisoned);
    let lbl = track.querySelector(".hp-poison-label");
    if (poisoned) {
      if (!lbl) {
        lbl = document.createElement("span");
        lbl.className = "hp-poison-label";
        lbl.textContent = "☠️ POISONED";
        track.appendChild(lbl);
      }
    } else if (lbl) {
      lbl.remove();
    }
  }
  if (textEl) textEl.textContent = includePct ? `${cur} / ${max} HP (${pct}%)` : `${cur} / ${max} HP`;
}
function renderHpBarHtml(cur,max,isPoisoned = false) {
  const safeCur = Math.max(0,Number(cur) || 0);
  const pct = Math.max(0,Math.min(100,Math.round((safeCur / Math.max(1,Number(max) || 1)) * 100)));
  const psn = !!isPoisoned && safeCur > 0;
  return `<div class="hp-bar-bg ${psn ? "poisoned" : ""}"><div class="hp-bar-fill ${psn ? "poisoned" : ""}" style="width:${pct}%;background:${psn ? "#14532d" : hpColor(pct)}"></div>${psn ? '<span class="hp-poison-label">☠️ POISONED</span>' : ""}</div>`;
}
function parsePoisonEventInfo(text) {
  const str = String(text || "");
  const isTick = /^☠️\s*Poison/i.test(str);
  return {
    isTick,
    isDealsTick: /^☠️\s*Poison deals/i.test(str),
    inflicts: !isTick && /Poison/i.test(str),
    inflictsStack: !isTick && /inflicts\s*☠️|Poison\s*\(Stack:/i.test(str),
    cleared: isTick && /Next stack:\s*0|Next tick:\s*0/i.test(str)
  };
}
window.setHpBar = setHpBar;
window.renderHpBarHtml = renderHpBarHtml;
window.parsePoisonEventInfo = parsePoisonEventInfo;
const authView = document.getElementById("auth-view");
const appView = document.getElementById("app-view");
const battleView = document.getElementById("battle-view");
const pvpBattleView = document.getElementById("pvp-battle-view");
const stepRegister = document.getElementById("step-register");
const stepLogin = document.getElementById("step-login");
const authMsg = document.getElementById("auth-msg");
const dashMsg = document.getElementById("dash-msg");
const lobbyMsg = document.getElementById("lobby-msg");
function showOnlyView(view) {
  [authView,appView,battleView,pvpBattleView].forEach(v => v.classList.add("hidden"));
  view.classList.remove("hidden");
}
function stopTimers() {
  if (lobbyPollTimer) {clearInterval(lobbyPollTimer);lobbyPollTimer = null;}
  if (invitePollTimer) {clearInterval(invitePollTimer);invitePollTimer = null;}
  if (battleReplayTimer) {clearTimeout(battleReplayTimer);clearInterval(battleReplayTimer);battleReplayTimer = null;}
  if (raidCountdownTimer) {clearInterval(raidCountdownTimer);raidCountdownTimer = null;}
  if (pvpBattleTimer) {clearInterval(pvpBattleTimer);clearTimeout(pvpBattleTimer);pvpBattleTimer = null;}
  if (pvpTimerTick) {clearInterval(pvpTimerTick);pvpTimerTick = null;}
  if (rotationTimer) {clearInterval(rotationTimer);rotationTimer = null;}
  if (raidTabRefreshTimer) {clearInterval(raidTabRefreshTimer);raidTabRefreshTimer = null;}
  if (pvpTabRefreshTimer) {clearInterval(pvpTabRefreshTimer);pvpTabRefreshTimer = null;}
  if (chatPollTimer) {clearInterval(chatPollTimer);chatPollTimer = null;}
}
function startRotationLoop() {
  if (rotationTimer) clearInterval(rotationTimer);
  const tick = () => {
    if (document.hidden) return;
    const rot = getCurrentRotation();
    const mmss = formatMMSS(rot.rem);
    const tEl = document.getElementById("info-boss-timer");
    if (tEl) tEl.textContent = mmss;
    const raidBadge = document.getElementById("raid-tab-timer");
    if (raidBadge) raidBadge.textContent = "All Bosses Active · 1m Respawn";
    const lbBadge = document.getElementById("pvp-lb-timer");
    if (lbBadge) lbBadge.textContent = `Updates in ${mmss}`;
    if (rot.rem === 3600 && currentTab === "pvp" && typeof loadPvpLeaderboard === "function") {
      loadPvpLeaderboard(true);
    }
    if (typeof updateCitizenAndMineProgressBars === "function") updateCitizenAndMineProgressBars();
    if (typeof renderBloodTurnsHud === "function") renderBloodTurnsHud();
    if (typeof updateSafeCountdownTimer === "function") updateSafeCountdownTimer();
    if (typeof updateWorldBossTimers === "function") updateWorldBossTimers();
  };
  tick();
  rotationTimer = setInterval(tick,1000);
}
function toggleMobileMore(force) {
  const bd = document.getElementById("mobile-more-backdrop");
  const sh = document.getElementById("mobile-more-sheet");
  if (!bd || !sh) return;
  const open = typeof force === "boolean" ? force : !sh.classList.contains("open");
  bd.classList.toggle("open",open);
  sh.classList.toggle("open",open);
  if (open) toggleMobileStatsDrawer(false);
}
window.toggleMobileMore = toggleMobileMore;
function toggleMobileStatsDrawer(force) {
  const rs = document.getElementById("right-sidebar-panel");
  if (!rs) return;
  const open = typeof force === "boolean" ? force : !rs.classList.contains("mobile-open");
  rs.classList.toggle("mobile-open",open);
  if (open) {
    toggleMobileMore(false);
    _chatMobileUnread = 0;
    syncMobileChatPip();
    const log = document.getElementById("realm-chat-log");
    if (log) log.scrollTop = log.scrollHeight;
  }
}
window.toggleMobileStatsDrawer = toggleMobileStatsDrawer;
function switchTabFromMobile(tab) {
  toggleMobileMore(false);
  toggleMobileStatsDrawer(false);
  switchTab(tab);
}
window.switchTabFromMobile = switchTabFromMobile;
function syncMobileNavBadges() {
  const invDesk = document.getElementById("nav-inv-badge");
  const invMob = document.getElementById("mob-inv-badge");
  if (invDesk && invMob) {
    invMob.textContent = invDesk.textContent;
    invMob.classList.toggle("hidden",invDesk.classList.contains("hidden"));
  }
  const atkDesk = document.getElementById("nav-atklog-badge");
  const atkMob = document.getElementById("mob-atklog-badge");
  const atkUnread = atkDesk && !atkDesk.classList.contains("hidden");
  if (atkDesk && atkMob) {
    atkMob.textContent = atkDesk.textContent;
    atkMob.classList.toggle("hidden",!atkUnread);
  }
  const raidDesk = document.getElementById("nav-raid-badge");
  const raidMob = document.getElementById("mob-raid-badge");
  const raidBtnDesk = document.getElementById("nav-btn-raiding");
  const raidBtnMob = document.getElementById("mob-more-raiding");
  const raidUnread = raidDesk && !raidDesk.classList.contains("hidden");
  if (raidDesk && raidMob) {
    raidMob.textContent = raidDesk.textContent;
    raidMob.classList.toggle("hidden",!raidUnread);
  }
  if (raidBtnDesk && raidBtnMob) {
    raidBtnMob.classList.toggle("nav-raid-glow",raidBtnDesk.classList.contains("nav-raid-glow"));
  }
  const minesMob = document.getElementById("mob-more-mines");
  const minesUnlocked = typeof isMinesUnlocked === "function" && isMinesUnlocked();
  const minesSeen = currentPlayerId ? localStorage.getItem("pr_mines_seen_" + currentPlayerId) === "1" : true;
  const minesGlow = !!(minesUnlocked && !minesSeen);
  if (minesMob) {
    minesMob.classList.remove("hidden");
    minesMob.classList.toggle("nav-mines-glow",minesGlow);
  }
  const morePip = document.getElementById("mob-more-pip");
  if (morePip) {
    const talMob = document.getElementById("mob-more-talents");
    const talGlow = talMob && talMob.classList.contains("nav-talents-glow");
    const hasMoreAlert = !!(atkUnread || raidUnread || minesGlow || talGlow);
    morePip.classList.toggle("hidden",!hasMoreAlert);
  }
}
(function initUnifiedBattleLogMirrors() {
    const wirePair = (leftId,rightId,unifiedId) => {
      const left = document.getElementById(leftId);
      const right = document.getElementById(rightId);
      const uni = document.getElementById(unifiedId);
      if (!left || !right || !uni || typeof MutationObserver === "undefined") return;
      const obs = new MutationObserver(muts => {
          if (left.children.length === 0 && right.children.length === 0) {
            uni.innerHTML = "";
            return;
          }
          muts.forEach(m => {
              m.addedNodes.forEach(n => {
                  if (n.nodeType === 1) {
                    uni.appendChild(n.cloneNode(true));
                    uni.scrollTop = uni.scrollHeight;
                  }
              });
          });
      });
      obs.observe(left,{childList: true });
      obs.observe(right,{childList: true });
    };
    wirePair("pvp-log-left","pvp-log-right","pvp-log-unified");
    wirePair("log-left","log-right","raid-log-unified");
})();
function openEconomySection(fromMobile = false) {
  if (fromMobile) {
    toggleMobileMore(false);
    toggleMobileStatsDrawer(false);
  }
  switchTab("home");
  if (isMinesUnlocked()) markMinesTabSeen();
  renderMinesTab();
  loadEconomyState();
  requestAnimationFrame(() => {
      const el = document.getElementById("home-economy-section");
      if (el && el.scrollIntoView) el.scrollIntoView({behavior: "smooth",block: "start" });
  });
}
window.openEconomySection = openEconomySection;
function openTalentsSection(fromMobile = false) {
  if (fromMobile) {
    toggleMobileMore(false);
    toggleMobileStatsDrawer(false);
  }
  switchTab("inventory");
  if (window.innerWidth <= 768) switchMobileInvSubtab("talents");
  syncTalentsNavAndBadge();
  renderTalentsTab();
  requestAnimationFrame(() => {
      const el = document.getElementById("character-talents-section");
      if (el && el.scrollIntoView) el.scrollIntoView({behavior: "smooth",block: "start" });
  });
}
window.openTalentsSection = openTalentsSection;
function switchTab(tab) {
  if (tab === "armorer") tab = "market";
  if (tab === "mines") {openEconomySection(false);return;}
  if (tab === "talents") {openTalentsSection(false);return;}
  const prevTab = currentTab;
  currentTab = tab;
  if (prevTab === "raiding" && tab !== "raiding" && _raidChatCompleted && _raidChatPartyId) {
    deactivateRaidPartyChat(true);
  }
  if (document.body) document.body.dataset.tab = tab;
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active",b.dataset.tab === tab));
  document.querySelectorAll("[data-mob-tab]").forEach(b => b.classList.toggle("active",b.dataset.mobTab === tab));
  const moreTabs = ["quests","attacklog","raiding","wiki","settings"];
  const moreBtn = document.getElementById("mob-btn-more");
  if (moreBtn) moreBtn.classList.toggle("active",moreTabs.includes(tab));
  ["home","world","inventory","market","quests","pvp","attacklog","raiding","wiki","settings"].forEach(t => {
      const sec = document.getElementById("tab-" + t);
      if (sec) sec.classList.toggle("hidden",t !== tab);
  });
  if (tab === "home") {
    if (isMinesUnlocked()) markMinesTabSeen();
    renderMinesTab();
    loadEconomyState();
  }
  if (tab === "world" && window.DimForestRPG && window.DimForestRPG.renderMap10) window.DimForestRPG.renderMap10();
  if (tab === "inventory") {
    if (window.onInventoryTabOpened) window.onInventoryTabOpened();
    syncTalentsNavAndBadge();
    renderTalentsTab();
  }
  if (tab !== "inventory" && typeof clearInvSelection === "function" && isTouchInventoryUi()) clearInvSelection();
  if ((tab === "home" || tab === "inventory" || tab === "market") && window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
  if (tab === "market") renderMarketTab();
  if (pvpTabRefreshTimer) {clearInterval(pvpTabRefreshTimer);pvpTabRefreshTimer = null;}
  if (tab !== "pvp" && pvpTimerTick) {clearInterval(pvpTimerTick);pvpTimerTick = null;}
  if (tab === "pvp" && currentPlayerId) {
    const refreshPvpTab = async () => {
      if (!currentPlayerId || document.hidden || currentTab !== "pvp" || appView.classList.contains("hidden")) return;
      await loadOtherPlayers();
      await loadPvpLeaderboard(false);
    };
    refreshPvpTab();
    pvpTabRefreshTimer = setInterval(refreshPvpTab,Math.round(45000 * (0.9 + Math.random() * 0.2)));
  }
  if (tab === "attacklog" && currentPlayerId) loadAttackLog();
  if (tab === "quests" && lastDashboard) renderAll(lastDashboard);
  if (raidTabRefreshTimer) {clearInterval(raidTabRefreshTimer);raidTabRefreshTimer = null;}
  if (tab === "raiding") {
    loadOtherPlayers();
    const refreshRaidTabAll = async () => {
      if (!currentPlayerId || document.hidden || currentTab !== "raiding" || appView.classList.contains("hidden")) return;
      await pollInvites();
      await loadWorldBossState();
      await renderRaidingTab();
      await loadRaidLog();
      if (activePartyId) await refreshLobby();
      else renderLobbyInviteSuggestions();
    };
    refreshRaidTabAll();
    raidTabRefreshTimer = setInterval(refreshRaidTabAll,Math.round(35000 * (0.9 + Math.random() * 0.2)));
  }
  if (tab === "talents") {syncTalentsNavAndBadge();renderTalentsTab();}
  if (tab === "wiki") renderWikiTab();
  if (tab === "settings") renderSettingsTab();
}
function showAuthMsg(text,type = "error") {
  authMsg.textContent = text;
  authMsg.className = "msg " + type;
}
function showDashMsg(text,type = "success") {
  dashMsg.textContent = text;
  dashMsg.className = "msg " + type;
}
function showLobbyMsg(text,type = "success") {
  lobbyMsg.textContent = text;
  lobbyMsg.className = "msg " + type;
}
function switchAuthMode(mode) {
  const isReg = mode === "register";
  stepLogin.classList.toggle("hidden",isReg);
  stepRegister.classList.toggle("hidden",!isReg);
  const tLog = document.getElementById("auth-tab-login");
  const tReg = document.getElementById("auth-tab-register");
  if (tLog) tLog.classList.toggle("active",!isReg);
  if (tReg) tReg.classList.toggle("active",isReg);
  showAuthMsg("");
  if (isReg) {
    const rSel = document.getElementById("reg-race");
    renderRegPortraits(rSel ? rSel.value : "human");
  } else {
    applyRaceTheme("human");
  }
}
window.switchAuthMode = switchAuthMode;
function resetAuth() {
  applyRaceTheme("human");
  currentRealName = "";
  currentUsername = "";
  currentIsAdmin = false;
  stepRegister.reset();stepLogin.reset();
  switchAuthMode("login");
}
const SESSION_STORAGE_KEY = "pr_beta_session_v1";
function saveLoginSession(token,playerId,username) {
  if (!token || !playerId) return;
  currentSessionToken = token;
  try {localStorage.setItem(SESSION_STORAGE_KEY,JSON.stringify({sessionToken: token,playerId,username: username || "" }));} catch (_) {}
}
function clearLoginSession() {
  currentSessionToken = null;
  try {localStorage.removeItem(SESSION_STORAGE_KEY);} catch (_) {}
}
async function logout() {
  const tok = currentSessionToken;
  stopTimers();
  if (window.DimForestRPG && window.DimForestRPG.saveRpgStateNow) {
    window.DimForestRPG.saveRpgStateNow();
  }
  clearLoginSession();
  if (tok) {
    try {await sb.rpc("logout_beta_session",{p_session_token: tok });} catch (_) {}
  }
  currentPlayerId = null;
  window.currentPlayerId = null;
  currentUsername = "";
  currentIsAdmin = false;
  activePartyId = null;
  resetChatClientState();
  setRaidLockUi(false);
  syncFullInventoryWarning(null);
  showOnlyView(authView);
  resetAuth();
}
async function loadDashboard(isAutoRestore = false) {
  stopTimers();
  try {await sb.rpc("sync_player_citizens",{p_player_id: currentPlayerId });} catch (_) {}
  const data = await callRpc("get_player_dashboard",{p_player_id: currentPlayerId },isAutoRestore ? null : showDashMsg);
  if (!data || !data.player) {
    if (isAutoRestore) {
      clearLoginSession();
      currentPlayerId = null;
      window.currentPlayerId = null;
      showOnlyView(authView);
    }
    return false;
  }
  if (data.player.username) currentUsername = data.player.username;
  if (typeof data.player.is_admin === "boolean") currentIsAdmin = data.player.is_admin;
  if (data.player.real_name && !currentRealName) currentRealName = data.player.real_name;
  const raidsData = await callRpc("get_active_raids",{p_player_id: currentPlayerId },null);
  const raids = Array.isArray(raidsData) ? raidsData : [];
  const joinedLobby = raids.find(r => r.my_status === "joined" && r.status === "lobby");
  lastDashboard = data;
  renderAll(data);
  await checkGlobalTurnRefill();
  await checkPendingPvpXp();
  await loadEconomyState();
  if (window.DimForestRPG && window.DimForestRPG.syncLeaderToSupabase) window.DimForestRPG.syncLeaderToSupabase();
  renderInvites(raids.filter(r => r.my_status === "invited" && r.status === "lobby"));
  checkAtkLogUnread();
  showOnlyView(appView);
  if (joinedLobby) {
    attachActiveLobby(joinedLobby.party_id,false);
  } else {
    activePartyId = null;
    const lp = document.getElementById("active-raid-lobby-panel");
    if (lp) lp.classList.add("hidden");
  }
  switchTab(currentTab);
  if (currentTab === "pvp" || currentTab === "raiding") await loadOtherPlayers();
  invitePollTimer = setInterval(pollInvites,Math.round(45000 * (0.9 + Math.random() * 0.2)));
  startRotationLoop();
  startChatPolling();
}
window.refreshDashboardLightweight = async function() {
  if (!currentPlayerId || document.hidden || appView.classList.contains("hidden")) return;
  const data = await callRpc("get_player_dashboard",{p_player_id: currentPlayerId },null);
  if (!data || !data.player) return;
  lastDashboard = data;
  renderAll(data);
  checkPendingPvpXp();
  if (currentTab === "home") renderMinesTab();
  if (currentTab === "market") renderMarketTab();
  if (currentTab === "wiki") renderWikiTab();
};
window.isInRaidLobby = function() {
  return !!activePartyId;
};
async function pollInvites() {
  if (!currentPlayerId || appView.classList.contains("hidden") || document.hidden) return;
  const raidsData = await callRpc("get_active_raids",{p_player_id: currentPlayerId },null);
  const raids = Array.isArray(raidsData) ? raidsData : [];
  const joinedLobby = raids.find(r => r.my_status === "joined" && r.status === "lobby");
  if (joinedLobby && activePartyId !== joinedLobby.party_id) {
    attachActiveLobby(joinedLobby.party_id,false);
  }
  renderInvites(raids.filter(r => r.my_status === "invited" && r.status === "lobby"));
}
function renderFloatingRaidInviteToast(invites) {
  const el = document.getElementById("raid-invite-toast");
  if (!el) return;
  const list = Array.isArray(invites) ? invites : [];
  if (!list.length || activePartyId || !document.getElementById("battle-view").classList.contains("hidden")) {
    el.classList.add("hidden");
    return;
  }
  const r = list[0];
  const cost = getRaidTurnCost(r.boss_tier);
  el.classList.remove("hidden");
  el.innerHTML = `
 <div class="raid-invite-toast-head">
 <span>🐉 Raid Invite${list.length > 1 ? ` (${list.length})` : ""}</span>
 <span class="turn-cost-pill" style="margin:0">${cost}T</span>
 </div>
 <div class="raid-invite-toast-body">
 Invited to fight <strong>${escapeHtmlStr(r.boss_name || "Raid Boss")}</strong> <span class="badge">${escapeHtmlStr(String(r.boss_tier || "").toUpperCase())}</span>
 </div>
 <div class="raid-invite-toast-btns">
 <button type="button" onclick="onJoinRaidNowFromToast('${r.party_id}')">⚔️ Join Raid Now</button>
 <button type="button" class="secondary" style="flex:0 0 auto" onclick="onRespondInvite('${r.party_id}', false)">Decline</button>
 </div>`;
}
async function onJoinRaidNowFromToast(partyId) {
  await onRespondInvite(partyId,true);
  if (currentTab !== "raiding") switchTab("raiding");
}
window.onJoinRaidNowFromToast = onJoinRaidNowFromToast;
function renderInvites(invites) {
  const panel = document.getElementById("invites-panel");
  const list = document.getElementById("invites-list");
  const navBtn = document.getElementById("nav-btn-raiding");
  const navBadge = document.getElementById("nav-raid-badge");
  const hasInv = invites.length > 0;
  if (navBtn) navBtn.classList.toggle("nav-raid-glow",hasInv);
  if (navBadge) {
    if (hasInv) {
      navBadge.textContent = invites.length > 9 ? "9+" : String(invites.length);
      navBadge.classList.remove("hidden");
    } else {
      navBadge.classList.add("hidden");
    }
  }
  syncMobileNavBadges();
  renderFloatingRaidInviteToast(invites);
  if (!hasInv) {
    if (panel) panel.classList.add("hidden");
    return;
  }
  if (panel) panel.classList.remove("hidden");
  if (list) list.innerHTML = invites.map(r => `
 <div class="row">
 <div><strong>${r.boss_name}</strong> <span class="badge">${String(r.boss_tier || "").toUpperCase()}</span> <span class="turn-cost-pill">${getRaidTurnCost(r.boss_tier)} Turns</span></div>
 <div style="display:flex;gap:6px">
 <button type="button" onclick="onRespondInvite('${r.party_id}', true)">Accept &amp; Join Lobby</button>
 <button type="button" class="secondary" onclick="onRespondInvite('${r.party_id}', false)">Decline</button>
 </div>
 </div>
 `).join("");
}
