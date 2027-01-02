// ============================================================================
// Dragoncrown Town: Training, Buildings, Safe, Mines, Inventory & Market
// ============================================================================
const UNIT_TRAIN_COSTS = {strength: 150,defense: 150,scry: 50,mines: 300 };
function getUnitTrainCost(k) {return UNIT_TRAIN_COSTS[k] ?? 150;}
const BASE_UNIT_CAPS = {strength: 25,defense: 25,scry: 10 };
const UNIT_CAPS_BY_TIER = {
  strength: [5000, 5000, 5000, 5000, 5000, 5000],
  defense:  [5000, 5000, 5000, 5000, 5000, 5000],
  scry:     [10, 20, 32, 46, 62, 80]
};
function getBuildingTier(buildingKey) {
  return getBuildingTierV57(buildingKey);
}
function getUnitCap(buildingKey) {
  if (buildingKey === "strength" || buildingKey === "defense") return 5000;
  const tier = Math.max(1, Math.min(6, getBuildingTier(buildingKey)));
  const arr = UNIT_CAPS_BY_TIER[buildingKey];
  if (arr) return arr[tier - 1];
  return 80;
}
const BUILDING_UPGRADE_COSTS = {
  2: {crowns: 200 },
  3: {crowns: 500 },
  4: {crowns: 1000,relics: {strength: "relic_hydra_fang_totem",defense: "relic_mirebound_crest",scry: "relic_spectral_eye",mines: "relic_sunken_vein_crystal" } },
  5: {crowns: 2000,relics: {strength: "relic_cursed_war_ankh",defense: "relic_pharaoh_aegis_seal",scry: "relic_sandglass_relic",mines: "relic_gilded_scarab_key" } },
  6: {crowns: 3000,relics: {strength: "relic_molten_warcore",defense: "relic_cinderplate_heart",scry: "relic_emberseer_prism",mines: "relic_magma_forge_ingot" } }
};
const MAIN_BUILDING_TIERS = {
  1:  {citizensPerHr: 1,  mineBonus: 0,   minerCap: 3  },
  2:  {citizensPerHr: 2,  mineBonus: 0,   minerCap: 6,  crowns: 150,   relicId: null },
  3:  {citizensPerHr: 4,  mineBonus: 0,   minerCap: 9,  crowns: 350,   relicId: null },
  4:  {citizensPerHr: 8,  mineBonus: 0,   minerCap: 12, crowns: 650,   relicId: null },
  5:  {citizensPerHr: 16, mineBonus: 0,   minerCap: 15, crowns: 3500,  relicId: "relic_molten_warcore" },
  6:  {citizensPerHr: 21, mineBonus: 100, minerCap: 18, crowns: 6500,  relicId: "relic_cinderplate_heart" },
  7:  {citizensPerHr: 26, mineBonus: 200, minerCap: 21, crowns: 10000, relicId: "relic_venomcrown_signet" },
  8:  {citizensPerHr: 31, mineBonus: 300, minerCap: 24, crowns: 15000, relicId: "relic_gilded_halo_crest" },
  9:  {citizensPerHr: 36, mineBonus: 400, minerCap: 27, crowns: 22000, relicId: "relic_volcanic_sovereign_seal" },
  10: {citizensPerHr: 41, mineBonus: 500, minerCap: 30, crowns: 10000, relicId: "relic_pyre_dominion_core" }
};
function getMainBuildingInfo(tierOverride = null) {
  const tier = Math.min(10,Math.max(1,tierOverride != null ? Number(tierOverride) : getBuildingTierV57("main")));
  return {tier,...(MAIN_BUILDING_TIERS[tier] || MAIN_BUILDING_TIERS[1]) };
}
window.getMainBuildingInfo = getMainBuildingInfo;
const MINE_TIERS = {
  1: {cap: 10,rate: 10 },
  2: {cap: 20,rate: 10 },
  3: {cap: 30,rate: 10 },
  4: {cap: 40,rate: 10 },
  5: {cap: 50,rate: 10 }
};
const BUILDING_TIER_STATS = {
  strength: {1: {str: 0,hp: 0 },2: {str: 8,hp: 12 },3: {str: 20,hp: 28 },4: {str: 36,hp: 48 },5: {str: 60,hp: 80 },6: {str: 92,hp: 120 } },
  defense: {1: {def: 0,hp: 0 },2: {def: 4,hp: 56 },3: {def: 10,hp: 128 },4: {def: 18,hp: 224 },5: {def: 28,hp: 360 },6: {def: 44,hp: 536 } },
  scry: {1: {scry: 0,hp: 0 },2: {scry: 2,hp: 8 },3: {scry: 6,hp: 20 },4: {scry: 10,hp: 36 },5: {scry: 16,hp: 60 },6: {scry: 24,hp: 96 } }
};
function getBuildingStatBonus(buildingKey,tierOverride = null) {
  const t = Math.max(1,Math.min(6,tierOverride != null ? Number(tierOverride) : getBuildingTierV57(buildingKey)));
  const map = BUILDING_TIER_STATS[buildingKey];
  return (map && map[t]) ? map[t] : {str: 0,def: 0,scry: 0,hp: 0 };
}
function getMyBuildingHpBonus() {
  return (getBuildingStatBonus("strength").hp || 0) + (getBuildingStatBonus("defense").hp || 0) + (getBuildingStatBonus("scry").hp || 0);
}
window.getBuildingStatBonus = getBuildingStatBonus;
function getLocalBaseExtras() {
  const pid = currentPlayerId || "guest";
  try {return JSON.parse(localStorage.getItem("pr_base_extras_" + pid) || "{}");} catch (_) {return {};}
}
function saveLocalBaseExtras(obj) {
  const pid = currentPlayerId || "guest";
  try {localStorage.setItem("pr_base_extras_" + pid,JSON.stringify(obj));} catch (_) {}
}
function getBuildingTierV57(buildingKey) {
  const maxT = buildingKey === "main" ? 10 : ((buildingKey === "market" || buildingKey === "mines") ? 5 : 6);
  if (lastDashboard && lastDashboard.player) {
    const p = lastDashboard.player;
    const srv = buildingKey === "main" ? p.town_level
    : (buildingKey === "strength" ? p.strength_hall_tier
      : (buildingKey === "defense" ? p.defense_barrack_tier
        : (buildingKey === "scry" ? p.scry_tower_tier
          : (buildingKey === "market" ? p.market_tier : p.mine_tier))));
    if (typeof srv === "number" && srv >= 1) return Math.min(maxT,srv);
  }
  const ex = getLocalBaseExtras();
  const localTier = ex.tiers && ex.tiers[buildingKey] ? Number(ex.tiers[buildingKey]) : 1;
  return Math.min(maxT,Math.max(1,localTier));
}
function getMinerCount() {
  if (lastDashboard && lastDashboard.player && typeof lastDashboard.player.mine_units === "number") {
    return Math.max(0,lastDashboard.player.mine_units);
  }
  const ex = getLocalBaseExtras();
  return Math.max(0,Number(ex.miners || 0));
}
const SAFE_UPGRADE_COSTS = {2: 1500,3: 5000 };
const MINE_EQUIP_UPGRADES = [
  {tier: 1,id: "copper_pickaxes",name: "Copper Pickaxes",icon: "⛏️",cost: 4250,mult: 1.27,bonusPct: 27,desc: "Sturdy copper tools (+27% Mine income)." },
  {tier: 2,id: "steel_pickaxes",name: "Steel Pickaxes",icon: "⚒️",cost: 12750,mult: 1.57,bonusPct: 57,desc: "Tempered steel blades (+57% Mine income)." },
  {tier: 3,id: "mining_carts",name: "Mining Carts",icon: "🚃",cost: 30600,mult: 1.93,bonusPct: 93,desc: "Iron rail carts (+93% Mine income)." },
  {tier: 4,id: "crown_scryers",name: "Crown-scryers",icon: "🔮",cost: 68000,mult: 2.33,bonusPct: 133,desc: "Scryers locating gold veins (+133% Mine income · up to 699 ♛/hr at 30 miners)." }
];
const MINE_INTRICACY_TIERS = [
  {tier: 1,cost: 4000,perDay: 1,desc: "1 White Gem, 1 Blue Crystal & 1 Black Orb / day" },
  {tier: 2,cost: 8000,perDay: 3,desc: "3 White Gems, 3 Blue Crystals & 3 Black Orbs / day" },
  {tier: 3,cost: 16000,perDay: 5,desc: "5 White Gems, 5 Blue Crystals & 5 Black Orbs / day (Max)" }
];
function getMineIntricacyTier() {
  if (lastDashboard && lastDashboard.player && typeof lastDashboard.player.mine_intricacy_tier === "number") {
    return Math.max(0,Math.min(3,lastDashboard.player.mine_intricacy_tier));
  }
  const ex = getLocalBaseExtras();
  return Math.max(0,Math.min(3,Number(ex.mineIntricacyTier || 0)));
}
async function onUpgradeMineIntricacy() {
  if (_marketTxInFlight || !currentPlayerId) return;
  const cur = getMineIntricacyTier();
  if (cur >= 3) return showDashMsg("Mining Intricacy is already at Max Level 3.","error");
  const spec = MINE_INTRICACY_TIERS[cur];
  const p = (lastDashboard && lastDashboard.player) || {};
  if ((p.crowns || 0) < spec.cost) return showDashMsg(`Not enough Crowns (${spec.cost.toLocaleString()} ♛ required).`,"error");
  _marketTxInFlight = true;
  try {
    const data = await callRpc("upgrade_mine_intricacy",{p_player_id: currentPlayerId });
    if (!data || !data.ok) return;
    p.crowns = clampCrowns(data.crowns);
    p.mine_intricacy_tier = data.mine_intricacy_tier;
    const ex = getLocalBaseExtras();
    ex.mineIntricacyTier = data.mine_intricacy_tier;
    saveLocalBaseExtras(ex);
    const cEl = document.getElementById("d-crowns");
    if (cEl) cEl.textContent = p.crowns.toLocaleString();
    showDashMsg(`💎 Mining Intricacy upgraded to Level ${data.mine_intricacy_tier}! (${spec.desc})`,"success");
    renderMinesTab();
  } finally {
    _marketTxInFlight = false;
  }
}
window.onUpgradeMineIntricacy = onUpgradeMineIntricacy;
function getMineEquipTier() {
  if (lastDashboard && lastDashboard.player && typeof lastDashboard.player.mine_equip_tier === "number") {
    return Math.max(0,Math.min(4,lastDashboard.player.mine_equip_tier));
  }
  const ex = getLocalBaseExtras();
  return Math.max(0,Math.min(4,Number(ex.mineEquipTier || 0)));
}
function getMineEquipInfo(tierOverride = null) {
  const t = tierOverride != null ? Number(tierOverride) : getMineEquipTier();
  return MINE_EQUIP_UPGRADES.find(u => u.tier === t) || {tier: 0,name: "None",mult: 1.0,bonusPct: 0 };
}
function getMineTierInfo() {
  const main = getMainBuildingInfo();
  const cap = Math.min(30,Number(main.minerCap || (main.tier * 3)));
  return {tier: main.tier,cap,rate: 10 };
}
function getMineHourlyProduction() {
  const info = getMineTierInfo();
  const miners = getMinerCount();
  const mainBonus = isMinesUnlocked() ? (getMainBuildingInfo().mineBonus || 0) : 0;
  const eq = getMineEquipInfo();
  const minerBase = miners * info.rate;
  return Math.round(minerBase * eq.mult) + mainBonus;
}
function getTodayUtcStr() {
  return new Date().toISOString().slice(0,10);
}
function getSafeState() {
  const today = getTodayUtcStr();
  const p = (lastDashboard && lastDashboard.player) || null;
  const ex = getLocalBaseExtras();
  const sg = (ex.safe && ex.safe.gems) || {};
  const gems = {
    white_gem: (p && typeof p.safe_white_gems === "number") ? Math.max(0,p.safe_white_gems) : Math.max(0,Number(sg.white_gem || 0)),
    blue_crystal: (p && typeof p.safe_blue_crystals === "number") ? Math.max(0,p.safe_blue_crystals) : Math.max(0,Number(sg.blue_crystal || 0)),
    black_orb: (p && typeof p.safe_black_orbs === "number") ? Math.max(0,p.safe_black_orbs) : Math.max(0,Number(sg.black_orb || 0))
  };
  if (p && typeof p.safe_crowns === "number") {
    const tier = Math.max(1,Math.min(3,Number(p.safe_tier || 1)));
    const srvDate = p.safe_last_use_date ? String(p.safe_last_use_date).slice(0,10) : "";
    const usesToday = srvDate === today ? Math.max(0,Number(p.safe_uses_today || 0)) : 0;
    return {stored: clampSafeCrowns(p.safe_crowns || 0),tier,usesToday,maxUses: tier,remaining: Math.max(0,tier - usesToday),gems };
  }
  const s = ex.safe || {};
  const tier = Math.max(1,Math.min(3,Number(s.tier || 1)));
  const usesToday = s.lastDate === today ? Math.max(0,Number(s.usesToday || 0)) : 0;
  return {stored: clampSafeCrowns(s.stored || 0),tier,usesToday,maxUses: tier,remaining: Math.max(0,tier - usesToday),gems };
}
function getArmyHourlyCrownIncome(p) {
  const pl = p || (lastDashboard && lastDashboard.player) || {};
  const totalUnits = Math.max(0,Number(pl.untrained_units || 0))
  + Math.max(0,Number(pl.strength_units || 0))
  + Math.max(0,Number(pl.defense_units || 0))
  + Math.max(0,Number(pl.scry_units || 0))
  + Math.max(0,Number(pl.mine_units || 0));
  return Math.floor(totalUnits / 10);
}
function getTotalHourlyCrownBreakdown(p) {
  const pl = p || (lastDashboard && lastDashboard.player) || {};
  const unitHr = getArmyHourlyCrownIncome(pl);
  const mineHr = (typeof isMinesUnlocked === "function" && isMinesUnlocked()) ? getMineHourlyProduction() : 0;
  return {unitHr,mineHr,totalHr: unitHr + mineHr };
}
function getMiningGemHourlyDesc(tier,eqMult) {
  const t = Math.max(1,Math.min(6,Number(tier || 1)));
  const m = Number(eqMult || 1);
  if (t === 1) return `${Math.min(95,Math.round(35 * m))}% 💎+🔷 · ${Math.min(95,Math.round(15 * m))}% ⚫ /hr`;
  if (t === 2) return `${Math.round(1 * m)}💎 ${Math.round(1 * m)}🔷 · 35% ⚫ /hr`;
  if (t === 3) return `${Math.round(2 * m)}💎 ${Math.round(2 * m)}🔷 · 55% ⚫ /hr`;
  if (t === 4) return `${Math.round(3 * m)}💎 ${Math.round(3 * m)}🔷 + 1⚫ /hr`;
  if (t === 5) return `${Math.round(5 * m)}💎 ${Math.round(5 * m)}🔷 + 1⚫ /hr`;
  return `${Math.round(7 * m)}💎 ${Math.round(7 * m)}🔷 + ${Math.round(2 * m)}⚫ /hr (~1 Smith Upgrade/hr)`;
}
function applyEconomyFieldsToLocal(data) {
  if (!data || typeof data !== "object") return;
  const p = (lastDashboard && lastDashboard.player) || null;
  const today = getTodayUtcStr();
  const ex = getLocalBaseExtras();
  ex.safe = ex.safe || {};
  if (typeof data.crowns === "number" && p) {
    p.crowns = clampCrowns(data.crowns);
    const cEl = document.getElementById("d-crowns");
    if (cEl) cEl.textContent = p.crowns.toLocaleString();
  }
  if (typeof data.safe_crowns === "number") {
    const sc = clampSafeCrowns(data.safe_crowns);
    if (p) p.safe_crowns = sc;
    ex.safe.stored = sc;
  }
  if (typeof data.safe_tier === "number") {
    if (p) p.safe_tier = data.safe_tier;
    ex.safe.tier = data.safe_tier;
  }
  if (typeof data.safe_uses_today === "number") {
    if (p) {
      p.safe_uses_today = data.safe_uses_today;
      p.safe_last_use_date = today;
    }
    ex.safe.usesToday = data.safe_uses_today;
    ex.safe.lastDate = today;
  }
  if (typeof data.mine_equip_tier === "number") {
    if (p) p.mine_equip_tier = data.mine_equip_tier;
    ex.mineEquipTier = data.mine_equip_tier;
  }
  if (p) {
    if (typeof data.town_level === "number") p.town_level = data.town_level;
    if (typeof data.strength_hall_tier === "number") p.strength_hall_tier = data.strength_hall_tier;
    if (typeof data.defense_barrack_tier === "number") p.defense_barrack_tier = data.defense_barrack_tier;
    if (typeof data.scry_tower_tier === "number") p.scry_tower_tier = data.scry_tower_tier;
    if (typeof data.market_tier === "number") p.market_tier = data.market_tier;
    if (typeof data.mine_tier === "number") p.mine_tier = data.mine_tier;
  }
  ex.tiers = ex.tiers || {};
  [["town_level","main"],["strength_hall_tier","strength"],["defense_barrack_tier","defense"],["scry_tower_tier","scry"],["market_tier","market"],["mine_tier","mines"]].forEach(([sk,lk]) => {
      if (typeof data[sk] === "number" && data[sk] >= 1) ex.tiers[lk] = data[sk];
  });
  ex.safe.gems = ex.safe.gems || {};
  if (typeof data.safe_white_gems === "number") {if (p) p.safe_white_gems = data.safe_white_gems;ex.safe.gems.white_gem = data.safe_white_gems;}
  if (typeof data.safe_blue_crystals === "number") {if (p) p.safe_blue_crystals = data.safe_blue_crystals;ex.safe.gems.blue_crystal = data.safe_blue_crystals;}
  if (typeof data.safe_black_orbs === "number") {if (p) p.safe_black_orbs = data.safe_black_orbs;ex.safe.gems.black_orb = data.safe_black_orbs;}
  ex.armyGear = ex.armyGear || {};
  const agMap = [
    ["army_swords","t1Sw"],["army_t2_swords","t2Sw"],["army_t3_swords","t3Sw"],["army_t4_swords","t4Sw"],["army_t5_swords","t5Sw"],
    ["army_shields","t1Sh"],["army_t2_shields","t2Sh"],["army_t3_shields","t3Sh"],["army_t4_shields","t4Sh"],["army_t5_shields","t5Sh"],
    ["army_t1_scry","t1Sc"],["army_t2_scry","t2Sc"],["army_t3_scry","t3Sc"]
  ];
  agMap.forEach(([srvK,locK]) => {
      if (typeof data[srvK] === "number") {
        if (p) p[srvK] = data[srvK];
        ex.armyGear[locK] = data[srvK];
      }
  });
  saveLocalBaseExtras(ex);
  if (data.army_crowns_paid > 0) {
    const gf = data.gems_found || {};
    const gTotal = (gf.white_gem || 0) + (gf.blue_crystal || 0) + (gf.black_orb || 0);
    showDashMsg(`👑 Collected +${Number(data.army_crowns_paid).toLocaleString()} ♛ Citizen/Army income${gTotal > 0 ? ` & +${gTotal} Safe Gem(s)!` : "!"}`,"success");
  }
}
async function onWithdrawSafeGems() {
  if (_marketTxInFlight || !currentPlayerId) return;
  const safe = getSafeState();
  const total = (safe.gems.white_gem || 0) + (safe.gems.blue_crystal || 0) + (safe.gems.black_orb || 0);
  if (total <= 0) return showDashMsg("No gems in your Safe to withdraw.","error");
  _marketTxInFlight = true;
  try {
    const data = await callRpc("withdraw_safe_gems",{p_player_id: currentPlayerId });
    if (!data || !data.ok) return;
    const rpg = window.DimForestRPG;
    const wg = Number(data.white_gem || 0);
    const bc = Number(data.blue_crystal || 0);
    const bo = Number(data.black_orb || 0);
    if (rpg && rpg.grantWorldBagItem) {
      if (wg > 0) rpg.grantWorldBagItem("white_gem",wg);
      if (bc > 0) rpg.grantWorldBagItem("blue_crystal",bc);
      if (bo > 0) rpg.grantWorldBagItem("black_orb",bo);
    }
    applyEconomyFieldsToLocal({safe_white_gems: 0,safe_blue_crystals: 0,safe_black_orbs: 0 });
    renderMinesTab();
    if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
    const parts = [];
    if (wg > 0) parts.push(`${wg}× White Gem`);
    if (bc > 0) parts.push(`${bc}× Blue Crystal`);
    if (bo > 0) parts.push(`${bo}× Black Orb`);
    showDashMsg(`💎 Withdrew ${parts.join(", ")} from your Safe (no cooldown used)!`,"success");
  } finally {
    _marketTxInFlight = false;
  }
}
window.onWithdrawSafeGems = onWithdrawSafeGems;
async function loadEconomyState() {
  if (!currentPlayerId) return;
  try {
    const {data,error } = await sb.rpc("get_economy_state",{p_player_id: currentPlayerId });
    if (!error && data && data.ok) {
      applyEconomyFieldsToLocal(data);
      if (lastDashboard) renderAll(lastDashboard);
      if (currentTab === "home") renderMinesTab();
      syncMinesNavAndHome();
    }
  } catch (_) {}
}
async function onSafeAction(action,useAll = false) {
  if (_marketTxInFlight) return;
  const p = (lastDashboard && lastDashboard.player) || {};
  const safe = getSafeState();
  if (safe.remaining <= 0) {
    return showDashMsg(`Daily Safe limit reached (${safe.usesToday}/${safe.maxUses} used today).`,"error");
  }
  const curCrowns = clampCrowns(p.crowns || 0);
  const safeRoom = Math.max(0,MAX_SAFE_CROWNS - safe.stored);
  const handRoom = Math.max(0,MAX_CROWNS - curCrowns);
  let amt = 0;
  if (useAll) {
    amt = action === "deposit" ? Math.min(curCrowns,safeRoom) : Math.min(safe.stored,handRoom);
    if (amt < 1) {
      if (action === "deposit" && safeRoom <= 0) return showDashMsg(`Your Safe is full (${MAX_SAFE_CROWNS.toLocaleString()} ♛ cap).`,"error");
      if (action === "withdraw" && handRoom <= 0) return showDashMsg(`Your on-hand Crowns are full (${MAX_CROWNS.toLocaleString()} ♛ cap).`,"error");
      return showDashMsg(action === "deposit" ? "No Crowns on hand to store." : "No Crowns in your Safe to withdraw.","error");
    }
  } else {
    const inp = document.getElementById("safe-amount-input");
    amt = Math.floor(Number(inp ? inp.value : 0));
  }
  if (!Number.isFinite(amt) || amt < 1) {
    return showDashMsg(action === "deposit" ? "Enter an amount >= 1 to store." : "Enter an amount >= 1 to withdraw.","error");
  }
  if (action === "deposit" && amt > curCrowns) {
    return showDashMsg(`Not enough Crowns on hand (${curCrowns.toLocaleString()} ♛ available).`,"error");
  }
  if (action === "deposit" && safe.stored + amt > MAX_SAFE_CROWNS) {
    return showDashMsg(`Safe cap is ${MAX_SAFE_CROWNS.toLocaleString()} ♛ (${safeRoom.toLocaleString()} ♛ room left).`,"error");
  }
  if (action === "withdraw" && amt > safe.stored) {
    return showDashMsg(`Not enough Crowns in your Safe (${safe.stored.toLocaleString()} ♛ stored).`,"error");
  }
  if (action === "withdraw" && curCrowns + amt > MAX_CROWNS) {
    return showDashMsg(`On-hand Crown cap is ${MAX_CROWNS.toLocaleString()} ♛ (${handRoom.toLocaleString()} ♛ room left).`,"error");
  }
  _marketTxInFlight = true;
  try {
    let handled = false;
    if (currentPlayerId) {
      try {
        const {data,error } = await sb.rpc("safe_transaction",{
            p_player_id: currentPlayerId,
            p_action: action,
            p_amount: amt
        });
        if (!error && data && data.ok) {
          handled = true;
          applyEconomyFieldsToLocal(data);
        } else if (error && /safe_transaction|function/i.test(error.message || "")) {
          const delta = action === "deposit" ? -amt : amt;
          const {error: gErr } = await sb.rpc("grant_crowns",{p_player_id: currentPlayerId,p_amount: delta });
          if (gErr) return showDashMsg(gErr.message || "Safe transaction failed.","error");
        } else if (error) {
          return showDashMsg(error.message,"error");
        } else if (data && data.error) {
          if (typeof data.safe_uses_today === "number") applyEconomyFieldsToLocal(data);
          return showDashMsg(data.error,"error");
        }
      } catch (e) {
        return showDashMsg((e && e.message) || "Safe transaction failed.","error");
      }
    }
    if (!handled) {
      const nextCrowns = action === "deposit" ? Math.max(0,curCrowns - amt) : (curCrowns + amt);
      const nextStored = action === "deposit" ? (safe.stored + amt) : Math.max(0,safe.stored - amt);
      applyEconomyFieldsToLocal({
          crowns: nextCrowns,
          safe_crowns: nextStored,
          safe_tier: safe.tier,
          safe_uses_today: safe.usesToday + 1
      });
    }
    const verb = action === "deposit" ? `Stored ${amt.toLocaleString()} ♛ in your Safe` : `Withdrew ${amt.toLocaleString()} ♛ from your Safe`;
    showDashMsg(`🔒 ${verb}!`,"success");
    renderMinesTab();
    syncMinesNavAndHome();
  } finally {
    _marketTxInFlight = false;
  }
}
window.onSafeAction = onSafeAction;
async function onUpgradeSafe() {
  if (_marketTxInFlight) return;
  const safe = getSafeState();
  if (safe.tier >= 3) return showDashMsg("Your Safe is already at maximum Tier 3 (3 uses/day).","error");
  const nextTier = safe.tier + 1;
  const cost = SAFE_UPGRADE_COSTS[nextTier];
  const p = (lastDashboard && lastDashboard.player) || {};
  if ((p.crowns || 0) < cost) return showDashMsg(`Need ${cost.toLocaleString()} ♛ to upgrade your Safe.`,"error");
  _marketTxInFlight = true;
  try {
    let handled = false;
    if (currentPlayerId) {
      try {
        const {data,error } = await sb.rpc("upgrade_safe",{p_player_id: currentPlayerId });
        if (!error && data && data.ok) {
          handled = true;
          applyEconomyFieldsToLocal(data);
        } else if (error && /upgrade_safe|function/i.test(error.message || "")) {
          const sp = await spendCrownsServerSafe(cost,"upgrade_safe");
          if (!sp.ok) return showDashMsg(sp.error,"error");
        } else if (error) {
          return showDashMsg(error.message,"error");
        } else if (data && data.error) {
          return showDashMsg(data.error,"error");
        }
      } catch (e) {
        return showDashMsg((e && e.message) || "Could not upgrade Safe.","error");
      }
    }
    if (!handled) {
      applyEconomyFieldsToLocal({
          crowns: Math.max(0,(p.crowns || 0) - cost),
          safe_tier: nextTier
      });
    }
    showDashMsg(`🔒 Safe upgraded to Tier ${nextTier}! Now usable ${nextTier} times per day.`,"success");
    renderMinesTab();
    syncMinesNavAndHome();
  } finally {
    _marketTxInFlight = false;
  }
}
window.onUpgradeSafe = onUpgradeSafe;
async function onUpgradeMineEquipment() {
  if (_marketTxInFlight) return;
  if (!isMinesUnlocked()) return showDashMsg("The Mines unlock at Hero Level 7.","error");
  const curTier = getMineEquipTier();
  if (curTier >= 4) return showDashMsg("All Mining Equipment upgrades are already unlocked.","error");
  const next = MINE_EQUIP_UPGRADES.find(u => u.tier === curTier + 1);
  if (!next) return;
  const p = (lastDashboard && lastDashboard.player) || {};
  if ((p.crowns || 0) < next.cost) {
    return showDashMsg(`Need ${next.cost.toLocaleString()} ♛ for ${next.name} (you have ${(p.crowns || 0).toLocaleString()} ♛).`,"error");
  }
  _marketTxInFlight = true;
  try {
    let handled = false;
    if (currentPlayerId) {
      try {
        const {data,error } = await sb.rpc("upgrade_mine_equipment",{p_player_id: currentPlayerId });
        if (!error && data && data.ok) {
          handled = true;
          applyEconomyFieldsToLocal(data);
        } else if (error && /upgrade_mine_equipment|function/i.test(error.message || "")) {
          const sp = await spendCrownsServerSafe(next.cost,"mine_equip_" + next.id);
          if (!sp.ok) return showDashMsg(sp.error,"error");
        } else if (error) {
          return showDashMsg(error.message,"error");
        } else if (data && data.error) {
          return showDashMsg(data.error,"error");
        }
      } catch (e) {
        return showDashMsg((e && e.message) || "Could not purchase Mine upgrade.","error");
      }
    }
    if (!handled) {
      applyEconomyFieldsToLocal({
          crowns: Math.max(0,(p.crowns || 0) - next.cost),
          mine_equip_tier: next.tier
      });
    }
    showDashMsg(`${next.icon} Unlocked ${next.name}! Mine income boosted to +${next.bonusPct}%!`,"success");
    renderMinesTab();
    syncMinesNavAndHome();
  } finally {
    _marketTxInFlight = false;
  }
}
window.onUpgradeMineEquipment = onUpgradeMineEquipment;
const UPG_ARROW_HTML = '<span class="upg-arrow-up" aria-hidden="true">↑</span>';
function canAffordUpgradeReq(req,curCrowns,rpgSnap) {
  if (!req) return false;
  if (Number(curCrowns || 0) < Number(req.crowns || 0)) return false;
  if (req.relicId) {
    const inv = (rpgSnap && rpgSnap.inventory) || {};
    if ((inv[req.relicId] || 0) <= 0) return false;
  }
  return true;
}
function getBuildingUpgradeReq(buildingKey) {
  if (buildingKey === "main") {
    const cur = getBuildingTierV57("main");
    if (cur >= 10) return null;
    const next = cur + 1;
    const spec = MAIN_BUILDING_TIERS[next];
    const relicId = spec.relicId || null;
    const relicMeta = relicId ? WORLD_BAG_CATALOG[relicId] : null;
    return {nextTier: next,crowns: spec.crowns,relicId,relicName: relicMeta ? relicMeta.name : null };
  }
  if (buildingKey === "mines") {
    const cur = getBuildingTierV57("mines");
    if (cur >= 5) return null;
    const next = cur + 1;
    return {nextTier: next,crowns: (next - 1) * 2000,relicId: null,relicName: null };
  }
  const maxT = buildingKey === "market" ? 5 : 6;
  const cur = getBuildingTierV57(buildingKey);
  if (cur >= maxT) return null;
  const next = cur + 1;
  const spec = BUILDING_UPGRADE_COSTS[next];
  const relicId = (buildingKey !== "market" && spec.relics) ? spec.relics[buildingKey] : null;
  const relicMeta = relicId ? WORLD_BAG_CATALOG[relicId] : null;
  return {nextTier: next,crowns: spec.crowns,relicId,relicName: relicMeta ? relicMeta.name : null };
}
async function onUpgradeBuilding(buildingKey) {
  if (_marketTxInFlight) return;
  _marketTxInFlight = true;
  try {
    const req = getBuildingUpgradeReq(buildingKey);
    if (!req) return showDashMsg(`This building is already at maximum Tier ${buildingKey === "main" ? 10 : (buildingKey === "market" ? 5 : 6)}.`,"error");
    const p = (lastDashboard && lastDashboard.player) || {};
    const curCrowns = p.crowns || 0;
    if (curCrowns < req.crowns) {
      return showDashMsg(`Need ${req.crowns} ♛ to upgrade to Tier ${req.nextTier} (you have ${curCrowns} ♛).`,"error");
    }
    const rpg = window.DimForestRPG;
    const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
    if (req.relicId) {
      const hasRelic = snap && (snap.inventory[req.relicId] || 0) > 0;
      if (!hasRelic) {
        return showDashMsg(`Missing required raid boss relic: ${req.relicName}.`,"error");
      }
    }
    let serverHandled = false;
    let finalTier = req.nextTier;
    if (currentPlayerId) {
      try {
        const {data,error } = await sb.rpc("upgrade_building",{
            p_player_id: currentPlayerId,
            p_building: buildingKey,
            p_cost: req.crowns,
            p_next_tier: req.nextTier
        });
        if (!error && data && !data.error) {
          serverHandled = true;
          if (typeof data.tier === "number" && data.tier >= 1) finalTier = data.tier;
          if (lastDashboard && lastDashboard.player) {
            const pl = lastDashboard.player;
            if (typeof data.crowns === "number") pl.crowns = data.crowns;
            if (typeof data.untrained_units === "number") pl.untrained_units = data.untrained_units;
            if (typeof data.town_level === "number") pl.town_level = data.town_level;
            if (typeof data.strength_hall_tier === "number") pl.strength_hall_tier = data.strength_hall_tier;
            if (typeof data.defense_barrack_tier === "number") pl.defense_barrack_tier = data.defense_barrack_tier;
            if (typeof data.scry_tower_tier === "number") pl.scry_tower_tier = data.scry_tower_tier;
            if (typeof data.market_tier === "number") pl.market_tier = data.market_tier;
            if (typeof data.mine_tier === "number") pl.mine_tier = data.mine_tier;
          }
        } else if (error && /upgrade_building|function/i.test(error.message || "")) {
          await sb.rpc("grant_crowns",{p_player_id: currentPlayerId,p_amount: -req.crowns });
        } else if (error) {
          return showDashMsg(error.message,"error");
        } else if (data && data.error) {
          return showDashMsg(data.error,"error");
        }
      } catch (_) {}
    }
    if (req.relicId && rpg && rpg.consumeWorldItem) rpg.consumeWorldItem(req.relicId,1);
    const ex = getLocalBaseExtras();
    ex.tiers = ex.tiers || {};
    ex.tiers[buildingKey] = finalTier;
    saveLocalBaseExtras(ex);
    if (lastDashboard && lastDashboard.player) {
      const pl = lastDashboard.player;
      if (!serverHandled) {
        pl.crowns = Math.max(0,(pl.crowns || 0) - req.crowns);
        pl.untrained_units = (pl.untrained_units || 0) + 5;
      }
      if (buildingKey === "main") pl.town_level = finalTier;
      else if (buildingKey === "strength") pl.strength_hall_tier = finalTier;
      else if (buildingKey === "defense") pl.defense_barrack_tier = finalTier;
      else if (buildingKey === "scry") pl.scry_tower_tier = finalTier;
      else if (buildingKey === "market") pl.market_tier = finalTier;
      else if (buildingKey === "mines") pl.mine_tier = finalTier;
      document.getElementById("d-crowns").textContent = pl.crowns;
    }
    const bStat = getBuildingStatBonus(buildingKey,finalTier);
    const mainNext = buildingKey === "main" ? getMainBuildingInfo(finalTier) : null;
    const statMsg = buildingKey === "main"
    ? ` (+${mainNext.citizensPerHr} citizens/hr${mainNext.mineBonus > 0 ? `, +${mainNext.mineBonus} ♛/hr Mines` : ""})`
    : (buildingKey === "strength" ? ` (+${bStat.str} STR, +${bStat.hp} HP)` : (buildingKey === "defense" ? ` (+${bStat.def} DEF, +${bStat.hp} HP)` : (buildingKey === "scry" ? ` (+${bStat.scry} Scry, +${bStat.hp} HP)` : (buildingKey === "mines" ? ` (${(MINE_TIERS[finalTier] || {}).rate || 30} ♛/hr per miner)` : ""))));
    showDashMsg(`⬆️ Upgraded to Tier ${finalTier}! +5 Citizens${statMsg}`,"success");
    if (lastDashboard) renderAll(lastDashboard);
    if (currentTab === "home") renderMinesTab();
  } finally {
    _marketTxInFlight = false;
  }
}
window.onUpgradeBuilding = onUpgradeBuilding;
function isMinesUnlocked() {
  const rpg = window.DimForestRPG;
  const lv = (rpg && rpg.getStateSnapshot) ? (rpg.getStateSnapshot().level || 1) : 1;
  return lv >= 7;
}
function markMinesTabSeen() {
  if (!currentPlayerId) return;
  try {localStorage.setItem("pr_mines_seen_" + currentPlayerId,"1");} catch (_) {}
  const btn = document.getElementById("nav-btn-mines");
  if (btn) btn.classList.remove("nav-mines-glow");
  syncMobileNavBadges();
}
function syncMinesNavAndHome() {
  syncMobileNavBadges();
  if (currentTab === "home") renderMinesTab();
  updateCitizenAndMineProgressBars();
}
async function onUntrainMiners() {
  if (!isMinesUnlocked()) return showDashMsg("The Mines unlock at Hero Level 7.","error");
  const inp = document.getElementById("mine-train-qty");
  const amt = parseInt(inp ? inp.value : "1",10);
  if (!Number.isFinite(amt) || amt < 1) return showDashMsg("Enter a valid miner count.","error");
  const p = (lastDashboard && lastDashboard.player) || {};
  const curMiners = getMinerCount();
  if (curMiners < amt) return showDashMsg(`Only ${curMiners} miner(s) available to untrain.`,"error");
  let srvOk = false;
  if (currentPlayerId) {
    try {
      const {data,error } = await sb.rpc("untrain_miners",{p_player_id: currentPlayerId,p_amount: amt });
      if (!error && data && !data.error) {
        srvOk = true;
        if (typeof data.untrained_units === "number") p.untrained_units = data.untrained_units;
        if (typeof data.mine_units === "number") p.mine_units = data.mine_units;
      } else if (error && !/untrain_miners|function/i.test(error.message || "")) {
        return showDashMsg(error.message,"error");
      } else if (data && data.error) {
        return showDashMsg(data.error,"error");
      }
    } catch (_) {}
  }
  const ex = getLocalBaseExtras();
  const nextMiners = srvOk && typeof p.mine_units === "number" ? p.mine_units : Math.max(0,curMiners - amt);
  ex.miners = nextMiners;
  saveLocalBaseExtras(ex);
  if (!srvOk) {
    p.untrained_units = (p.untrained_units || 0) + amt;
    p.mine_units = nextMiners;
  }
  showDashMsg(`⛏️ Untrained ${amt} Miner(s) back to citizens.`,"success");
  renderAll(lastDashboard);
  renderMinesTab();
}
window.onUntrainMiners = onUntrainMiners;
async function onTrainMiners() {
  if (!isMinesUnlocked()) return showDashMsg("The Mines unlock at Hero Level 7.","error");
  const inp = document.getElementById("mine-train-qty");
  const amt = parseInt(inp ? inp.value : "1",10);
  if (!Number.isFinite(amt) || amt < 1) return showDashMsg("Enter a valid miner count.","error");
  const p = (lastDashboard && lastDashboard.player) || {};
  const untrained = p.untrained_units || 0;
  const info = getMineTierInfo();
  const curMiners = getMinerCount();
  const cost = amt * getUnitTrainCost("mines");
  if (untrained < amt) return showDashMsg(`Need ${amt} untrained citizens (have ${untrained}).`,"error");
  const cityName = MAIN_BLDG_NAMES[p.race] || "City";
  if (curMiners + amt > info.cap) return showDashMsg(`Exceeds Miner capacity (${curMiners}/${info.cap}). Upgrade your ${cityName} to raise the cap (max 30 at T10).`,"error");
  if ((p.crowns || 0) < cost) return showDashMsg(`Not enough Crowns (${cost} ♛ required).`,"error");
  let srvOk = false;
  if (currentPlayerId) {
    try {
      const {data,error } = await sb.rpc("train_miners",{p_player_id: currentPlayerId,p_amount: amt });
      if (!error && data && !data.error) {
        srvOk = true;
        if (typeof data.crowns === "number") p.crowns = data.crowns;
        if (typeof data.untrained_units === "number") p.untrained_units = data.untrained_units;
        if (typeof data.mine_units === "number") p.mine_units = data.mine_units;
      } else if (error && /train_miners|function/i.test(error.message || "")) {
        await sb.rpc("grant_crowns",{p_player_id: currentPlayerId,p_amount: -cost });
      } else if (error) {
        return showDashMsg(error.message,"error");
      } else if (data && data.error) {
        return showDashMsg(data.error,"error");
      }
    } catch (_) {}
  }
  const ex = getLocalBaseExtras();
  ex.miners = curMiners + amt;
  if (!ex.lastMinePayoutMs) ex.lastMinePayoutMs = Date.now();
  saveLocalBaseExtras(ex);
  if (!srvOk) {
    p.crowns = Math.max(0,(p.crowns || 0) - cost);
    p.untrained_units = Math.max(0,untrained - amt);
    p.mine_units = ex.miners;
  }
  document.getElementById("d-crowns").textContent = p.crowns;
  showDashMsg(`⛏️ Trained ${amt} Miner(s)! Mine now produces ${getMineHourlyProduction().toLocaleString()} ♛/hr.`,"success");
  renderAll(lastDashboard);
  renderMinesTab();
}
window.onTrainMiners = onTrainMiners;
function renderMinesTab() {
  const p = (lastDashboard && lastDashboard.player) || {};
  const curCrowns = Math.max(0,Number(p.crowns || 0));
  const safe = getSafeState();
  const safeBadge = document.getElementById("safe-uses-badge");
  if (safeBadge) {
    safeBadge.className = "badge " + (safe.remaining > 0 ? "on" : "off");
    safeBadge.textContent = `${safe.remaining} / ${safe.maxUses} Uses Left Today · T${safe.tier}/3`;
  }
  const safeBody = document.getElementById("economy-safe-body");
  _lastRenderedSafeDate = getTodayUtcStr();
  if (safeBody) {
    const nextSafeTier = safe.tier < 3 ? safe.tier + 1 : null;
    const nextSafeCost = nextSafeTier ? SAFE_UPGRADE_COSTS[nextSafeTier] : 0;
    const disabledByLimit = safe.remaining <= 0;
    safeBody.innerHTML = `
 <div class="muted" style="margin-bottom:6px">Store Crowns safely away from PvP raiders. For security, the Safe can only be used <strong>${safe.maxUses} time${safe.maxUses === 1 ? "" : "s"} per day</strong> (deposit or withdraw).</div>
 <div class="safe-grid">
 <div class="safe-box">
 <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
 <span class="muted">Stored in Safe</span>
 <strong style="color:var(--accent);font-size:1.1rem;display:inline-flex;align-items:center"><span class="safe-title-ico" style="width:19px;height:19px"><svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="3" y="4" width="26" height="23" rx="3.5" fill="#2c3340" stroke="#c9a24b" stroke-width="1.8"/><rect x="6.5" y="7.5" width="19" height="16" rx="2" fill="#191e27" stroke="#64748b" stroke-width="1.2"/><rect x="2" y="9" width="2.8" height="4" rx="1" fill="#c9a24b"/><rect x="2" y="18" width="2.8" height="4" rx="1" fill="#c9a24b"/><rect x="6" y="27" width="4" height="2.4" rx="0.8" fill="#8b92a1"/><rect x="22" y="27" width="4" height="2.4" rx="0.8" fill="#8b92a1"/><path d="M13 14.5V12.5a3 3 0 0 1 6 0v2" fill="none" stroke="#ffd166" stroke-width="2" stroke-linecap="round"/><rect x="11.5" y="14.2" width="9" height="7" rx="1.6" fill="#c9a24b" stroke="#111317" stroke-width="1"/><circle cx="16" cy="17.2" r="1.2" fill="#111317"/><rect x="15.4" y="17.8" width="1.2" height="2.1" rx="0.5" fill="#111317"/></svg></span>${safe.stored.toLocaleString()} / ${MAX_SAFE_CROWNS.toLocaleString()} ♛</strong>
 </div>
 <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
 <span class="muted">On Hand</span>
 <strong>👑 ${curCrowns.toLocaleString()} / ${MAX_CROWNS.toLocaleString()} ♛</strong>
 </div>
 <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
 <input id="safe-amount-input" type="number" min="1" placeholder="Amount of Crowns" style="flex:1 1 110px;padding:6px 9px" />
 </div>
 <div style="display:flex;gap:6px;flex-wrap:wrap">
 <button type="button" onclick="onSafeAction('deposit', false)" ${disabledByLimit || curCrowns <= 0 ? "disabled" : ""}>Store</button>
 <button type="button" class="secondary" onclick="onSafeAction('deposit', true)" ${disabledByLimit || curCrowns <= 0 ? "disabled" : ""}>Store All</button>
 <button type="button" onclick="onSafeAction('withdraw', false)" ${disabledByLimit || safe.stored <= 0 ? "disabled" : ""}>Withdraw</button>
 <button type="button" class="secondary" onclick="onSafeAction('withdraw', true)" ${disabledByLimit || safe.stored <= 0 ? "disabled" : ""}>Withdraw All</button>
 </div>
 <div id="safe-reset-timer" class="muted" style="font-size:0.78rem;padding-top:2px;${disabledByLimit ? "color:var(--warn);" : ""}"></div>
 ${nextSafeTier ? `
 <div style="margin-top:6px;padding-top:8px;border-top:1px dashed var(--border);display:flex;flex-direction:column;gap:5px">
 <div class="muted" style="font-size:0.76rem">More guards will enable you to store / withdraw an additional time per day.</div>
 <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
 <button type="button" class="upgrade-btn ${curCrowns >= nextSafeCost ? "upg-ready" : "btn-cant-afford"}" onclick="onUpgradeSafe()" ${curCrowns < nextSafeCost ? "disabled" : ""}>${curCrowns >= nextSafeCost ? UPG_ARROW_HTML : ""}Hire additional safe guards</button>
 <span style="color:var(--accent);font-weight:700;font-size:0.8rem">${nextSafeCost.toLocaleString()} ♛ (T${safe.tier} → T${nextSafeTier}/3)</span>
 </div>
 </div>` : `<div style="margin-top:6px;padding-top:7px;border-top:1px dashed var(--border)"><span class="badge on">MAX GUARDS (T3 · 3 uses/day)</span></div>`}
 </div>
 
 <div class="safe-box" style="justify-content:space-between;border-color:#2b6cb0">
 <div>
 <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
 <strong>💎 Safe Gem Vault</strong>
 <span class="badge on">No Cooldown</span>
 </div>
 <div class="muted" style="font-size:0.75rem;margin-bottom:6px">Gems found by your miners are stored here and can be withdrawn anytime without using your daily Safe limit.</div>
 <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:0.84rem;font-weight:700">
 <span>💎 ${safe.gems.white_gem} White</span>
 <span>🔷 ${safe.gems.blue_crystal} Blue</span>
 <span>⚫ ${safe.gems.black_orb} Black</span>
 </div>
 </div>
 <div style="margin-top:6px">
 <button type="button" onclick="onWithdrawSafeGems()" ${(safe.gems.white_gem + safe.gems.blue_crystal + safe.gems.black_orb) <= 0 ? "disabled" : ""}>Withdraw All Gems (Free)</button>
 </div>
 </div></div>
 `;
  }
  const unlocked = isMinesUnlocked();
  const lockNote = document.getElementById("mines-locked-note");
  const unlockWrap = document.getElementById("mines-unlocked-content");
  const tierBadge = document.getElementById("mines-tier-badge");
  updateSafeCountdownTimer();
  if (lockNote) lockNote.classList.toggle("hidden",unlocked);
  if (unlockWrap) unlockWrap.classList.toggle("hidden",!unlocked);
  if (!unlocked) {
    if (tierBadge) {tierBadge.className = "badge";tierBadge.textContent = "Unlocks at Lv. 7";}
    return;
  }
  const info = getMineTierInfo();
  const miners = getMinerCount();
  const eqTier = getMineEquipTier();
  const eqInfo = getMineEquipInfo(eqTier);
  const hourly = getMineHourlyProduction();
  const untrained = p.untrained_units || 0;
  const remCap = Math.max(0,info.cap - miners);
  const cityBldgName = MAIN_BLDG_NAMES[p.race] || "City";
  if (tierBadge) {
    tierBadge.className = "badge set";
    tierBadge.textContent = `${cityBldgName} T${info.tier} (Cap ${info.cap}/30) · ${Math.round(info.rate * eqInfo.mult)} ♛/hr/miner`;
  }
  const rateEl = document.getElementById("mines-hourly-rate");
  if (rateEl) rateEl.textContent = hourly.toLocaleString();
  const trainEl = document.getElementById("mines-train-controls");
  if (trainEl) {
    trainEl.innerHTML = `
 <div class="mine-cap-banner">
 <span class="mine-cap-main">👷 ${miners} / ${info.cap} Miners</span>
 <span class="mine-cap-space ${remCap <= 0 ? "full" : ""}">${remCap > 0 ? `+${remCap} Space Open` : "Mine Full"}</span>
 </div>
 <div class="muted" style="margin-bottom:8px;font-size:0.84rem">${untrained} Untrained Citizens · <span class="train-cost-tag">${getUnitTrainCost("mines")} ♛ per miner</span>${info.tier < 10 ? ` · Upgrade <strong>${cityBldgName}</strong> for +3 cap (max 30)` : " · Max Cap Reached (30)"}</div>
 <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
 <input id="mine-train-qty" class="train-input" type="number" min="1" max="${Math.max(1,Math.max(untrained,miners))}" value="1" />
 <button type="button" class="${(remCap <= 0 || untrained <= 0 || curCrowns < getUnitTrainCost("mines")) ? "btn-cant-afford" : ""}" onclick="onTrainMiners()" ${remCap <= 0 || untrained <= 0 ? "disabled" : ""}>Train Miner</button>
 <button type="button" class="secondary" onclick="onUntrainMiners()" ${miners <= 0 ? "disabled" : ""} title="Free · Returns miners to Untrained Citizens">Untrain</button>
 </div>
 `;
  }
  const upgEl = document.getElementById("mines-upgrade-controls");
  if (upgEl) {
    const intrLv = getMineIntricacyTier();
    const intrPerDay = intrLv === 1 ? 1 : (intrLv === 2 ? 3 : (intrLv >= 3 ? 5 : 0));
    const nextIntr = intrLv < 3 ? MINE_INTRICACY_TIERS[intrLv] : null;
    const canIntrUpg = !!(nextIntr && curCrowns >= nextIntr.cost);
    upgEl.innerHTML = nextIntr
      ? `<button type="button" class="mine-big-upg-btn ${canIntrUpg ? "upg-ready" : "btn-cant-afford"}" onclick="onUpgradeMineIntricacy()" title="Upgrade Mining Intricacy for daily Gems in Safe Vault">
 <span class="mine-big-upg-ico">💎</span>
 <span class="mine-big-upg-body">
 <span class="mine-big-upg-title">${canIntrUpg ? UPG_ARROW_HTML : ""}Upgrade Intricacy · Lv.${intrLv} → ${nextIntr.tier}</span>
 <span class="mine-big-upg-sub">${intrPerDay} → ${nextIntr.perDay} of each gem / day (White · Blue · Black)</span>
 <span class="mine-big-upg-cost">${nextIntr.cost.toLocaleString()} ♛</span>
 </span>
 </button>`
      : `<div class="mine-max-pill"><span class="mine-big-upg-ico">💎</span><span>MAX MINING INTRICACY (LV.3)<br><small style="color:#7cd4ff">5 of each gem / day into Safe Vault</small></span></div>`;
  }
  const eqBadge = document.getElementById("mines-equip-badge");
  if (eqBadge) {
    eqBadge.className = "badge " + (eqTier > 0 ? "on" : "set");
    eqBadge.textContent = eqTier > 0 ? `${eqInfo.icon} ${eqInfo.name} · +${eqInfo.bonusPct}% Income` : "No Equipment Yet";
  }
  const eqWrap = document.getElementById("mines-equip-upgrades");
  if (eqWrap) {
    eqWrap.innerHTML = MINE_EQUIP_UPGRADES.map(u => {
        const owned = eqTier >= u.tier;
        const isNext = eqTier === u.tier - 1;
        const cls = owned ? "owned" : (isNext ? "next" : "locked");
        return `
 <div class="mine-equip-card ${cls}">
 <div>
 <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
 <strong>${u.icon} ${u.name}</strong>
 <span class="badge ${owned ? "on" : (isNext ? "set" : "")}">+${u.bonusPct}%</span>
 </div>
 <div class="muted" style="margin-top:4px;font-size:0.75rem;line-height:1.3">${u.desc}</div>
 </div>
 <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:6px">
 ${owned
          ? `<span class="badge on">OWNED</span>`
          : (isNext
            ? `<span style="color:var(--accent);font-weight:700">${u.cost.toLocaleString()} ♛</span><button type="button" class="upgrade-btn ${curCrowns >= u.cost ? "upg-ready" : "btn-cant-afford"}" onclick="onUpgradeMineEquipment()" ${curCrowns < u.cost ? "disabled" : ""}>${curCrowns >= u.cost ? UPG_ARROW_HTML : ""}Upgrade</button>`
            : `<span class="muted">${u.cost.toLocaleString()} ♛ · 🔒 Requires ${MINE_EQUIP_UPGRADES[u.tier - 2].name}</span>`)}
 </div>
 </div>
 `;
    }).join("");
  }
  updateCitizenAndMineProgressBars();
}
let _lastMineSyncTrigger = 0;
let _lastArmySyncTrigger = 0;
function updateCitizenAndMineProgressBars() {
  const now = Date.now();
  const hourMs = 3600000;
  const citIntervalMs = 86400000;
  const p = (lastDashboard && lastDashboard.player) || {};
  const mainInfo = getMainBuildingInfo();
  const citRateEl = document.getElementById("home-cit-incoming-rate");
  if (citRateEl) citRateEl.textContent = `+${mainInfo.citizensPerHr} / day`;
  const citBase = p.last_citizen_at ? new Date(p.last_citizen_at).getTime() : (Math.floor(now / citIntervalMs) * citIntervalMs);
  const citElapsed = ((now - citBase) % citIntervalMs + citIntervalMs) % citIntervalMs;
  const citRemSec = Math.max(0,Math.ceil((citIntervalMs - citElapsed) / 1000));
  const citPct = Math.min(100,Math.round((citElapsed / citIntervalMs) * 100));
  const citHrs = Math.floor(citRemSec / 3600);
  const citMins = Math.floor((citRemSec % 3600) / 60);
  const citStr = citHrs > 0 ? `${citHrs}h ${String(citMins).padStart(2,"0")}m` : formatMMSS(citRemSec);
  ["home-cit","mines-cit"].forEach(prefix => {
      const bar = document.getElementById(prefix + "-bar");
      const tm = document.getElementById(prefix + "-timer");
      if (bar) bar.style.width = citPct + "%";
      if (tm) tm.textContent = `in ${citStr}`;
  });
  const inc = getTotalHourlyCrownBreakdown(p);
  const hourlyProd = inc.mineHr;
  const totalHourly = inc.totalHr;
  const topRateEl = document.getElementById("home-total-hourly-rate");
  if (topRateEl) topRateEl.textContent = totalHourly.toLocaleString();
  const topBreakEl = document.getElementById("home-total-hourly-breakdown");
  if (topBreakEl) {
    const parts = [];
    if (inc.unitHr > 0) parts.push(`Units +${inc.unitHr.toLocaleString()}`);
    if (inc.mineHr > 0) parts.push(`Mines +${inc.mineHr.toLocaleString()}`);
    topBreakEl.textContent = parts.length ? `(${parts.join(" · ")})` : "";
  }
  const legacyRateEl = document.getElementById("mines-hourly-rate");
  if (legacyRateEl) legacyRateEl.textContent = totalHourly.toLocaleString();
  if (currentPlayerId && !window._dailySafeGemsSyncedOnce) {
    window._dailySafeGemsSyncedOnce = true;
    sb.rpc("sync_daily_safe_gems",{p_player_id: currentPlayerId }).then(({data}) => {
        if (data && data.ok) {
          applyEconomyFieldsToLocal({safe_white_gems: data.safe_white_gems,safe_blue_crystals: data.safe_blue_crystals,safe_black_orbs: data.safe_black_orbs });
          if (typeof data.mine_intricacy_tier === "number" && lastDashboard && lastDashboard.player) {
            lastDashboard.player.mine_intricacy_tier = data.mine_intricacy_tier;
          }
          if (data.added_each > 0) {
            showDashMsg(`💎 Mining Intricacy added +${data.added_each} of each Gem to your Safe Vault!`,"success");
            renderMinesTab();
          }
        }
    }).catch(() => {});
  }
  const ex = getLocalBaseExtras();
  const mineBase = p.last_mine_payout_at ? new Date(p.last_mine_payout_at).getTime() : (ex.lastMinePayoutMs || (Math.floor(now / hourMs) * hourMs));
  const elapsedTotal = Math.max(0,now - mineBase);
  const hoursReady = Math.floor(elapsedTotal / hourMs);
  if (hourlyProd > 0 && hoursReady >= 1 && now - _lastMineSyncTrigger > 10000) {
    _lastMineSyncTrigger = now;
    const payout = Math.min(24,hoursReady) * hourlyProd;
    ex.lastMinePayoutMs = now;
    saveLocalBaseExtras(ex);
    if (p) p.last_mine_payout_at = new Date(now).toISOString();
    awardPlayerCrowns(payout,{isMarket: false }).then(() => {
        showDashMsg(`⛏️ The Mines produced +${payout} ♛!`,"success");
    });
  }
  const armyBase = p.last_army_income_at ? new Date(p.last_army_income_at).getTime() : (Math.floor(now / hourMs) * hourMs);
  const armyElapsedTotal = Math.max(0,now - armyBase);
  if (inc.unitHr > 0 && armyElapsedTotal >= hourMs && currentPlayerId && now - _lastArmySyncTrigger > 30000) {
    _lastArmySyncTrigger = now;
    if (p) p.last_army_income_at = new Date(now).toISOString();
    if (typeof loadEconomyState === "function") loadEconomyState();
  }
  const barElapsed = (hourlyProd > 0 ? elapsedTotal : armyElapsedTotal) % hourMs;
  const barRemSec = Math.max(0,Math.ceil((hourMs - barElapsed) / 1000));
  const barPct = totalHourly > 0 ? Math.min(100,Math.round((barElapsed / hourMs) * 100)) : 0;
  const barStr = totalHourly > 0 ? `in ${formatMMSS(barRemSec)}` : "--:--";
  ["home-income","home-mine","mines-income"].forEach(prefix => {
      const bar = document.getElementById(prefix + "-bar");
      const tm = document.getElementById(prefix + "-timer");
      if (bar) bar.style.width = barPct + "%";
      if (tm) tm.textContent = barStr;
  });
}
function getBloodTurnState() {
  const pid = currentPlayerId || "guest";
  const now = Date.now();
  let st = {turns: 8,lastRegenMs: now,pvpPotionUntil: 0,hideyPotionUntil: 0 };
  try {
    const raw = JSON.parse(localStorage.getItem("pr_blood_turns_" + pid) || "null");
    if (raw && typeof raw === "object") st = {...st,...raw };
  } catch (_) {}
  const potActive = (st.pvpPotionUntil || 0) > now;
  const maxTurns = potActive ? 11 : 8;
  const regenMs = potActive ? (10 * 60 * 1000) : (15 * 60 * 1000);
  if (st.turns < maxTurns) {
    const elapsed = Math.max(0,now - (st.lastRegenMs || now));
    const gained = Math.floor(elapsed / regenMs);
    if (gained > 0) {
      st.turns = Math.min(maxTurns,st.turns + gained);
      st.lastRegenMs = st.turns >= maxTurns ? now : ((st.lastRegenMs || now) + gained * regenMs);
      try {localStorage.setItem("pr_blood_turns_" + pid,JSON.stringify(st));} catch (_) {}
    }
  } else {
    st.lastRegenMs = now;
  }
  const remMs = st.turns >= maxTurns ? 0 : Math.max(0,regenMs - (now - (st.lastRegenMs || now)));
  return {...st,maxTurns,regenMs,remMs,potActive,hideyActive: (st.hideyPotionUntil || 0) > now };
}
window.getBloodTurnState = getBloodTurnState;
function saveBloodTurnState(st,skipCloud = false) {
  const pid = currentPlayerId || "guest";
  try {localStorage.setItem("pr_blood_turns_" + pid,JSON.stringify(st));} catch (_) {}
  if (!skipCloud && window.DimForestRPG && window.DimForestRPG.saveRpgStateNow) {
    window.DimForestRPG.saveRpgStateNow();
  }
}
window.saveBloodTurnState = saveBloodTurnState;
function onUseBloodTurnPotion() {
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.getStateSnapshot || !rpg.consumeWorldItem) return;
  const snap = rpg.getStateSnapshot();
  if ((snap.inventory.blood_turn_potion || 0) <= 0) return showDashMsg("No Blood Turn Potion in your bag.","error");
  rpg.consumeWorldItem("blood_turn_potion",1);
  const st = getBloodTurnState();
  st.turns = (st.turns || 0) + 5;
  saveBloodTurnState({turns: st.turns,lastRegenMs: st.lastRegenMs,pvpPotionUntil: st.pvpPotionUntil,hideyPotionUntil: st.hideyPotionUntil });
  renderBloodTurnsHud();
  renderHomeHeroEquipmentAndInventory();
  showDashMsg(`🩸 Drank Blood Turn Potion! +5 Blood Turns (now ${st.turns}).`,"success");
}
window.onUseBloodTurnPotion = onUseBloodTurnPotion;
function spendBloodTurn(amount = 1) {
  const st = getBloodTurnState();
  if (st.turns < amount) return false;
  const wasFull = st.turns >= st.maxTurns;
  st.turns = Math.max(0,st.turns - amount);
  if (wasFull) st.lastRegenMs = Date.now();
  saveBloodTurnState({turns: st.turns,lastRegenMs: st.lastRegenMs,pvpPotionUntil: st.pvpPotionUntil,hideyPotionUntil: st.hideyPotionUntil });
  renderBloodTurnsHud();
  return true;
}
function renderBloodTurnsHud() {
  const st = getBloodTurnState();
  const valEl = document.getElementById("pvp-blood-turns-val");
  const tmEl = document.getElementById("pvp-blood-turns-timer");
  const potEl = document.getElementById("pvp-potion-badge");
  let btDrinkBtn = document.getElementById("pvp-btn-drink-bt-pot");
  const rpgSnapBt = (window.DimForestRPG && window.DimForestRPG.getStateSnapshot) ? window.DimForestRPG.getStateSnapshot() : null;
  const btPotQty = (rpgSnapBt && rpgSnapBt.inventory && rpgSnapBt.inventory.blood_turn_potion) || 0;
  if (!btDrinkBtn && potEl && potEl.parentNode) {
    btDrinkBtn = document.createElement("button");
    btDrinkBtn.id = "pvp-btn-drink-bt-pot";
    btDrinkBtn.type = "button";
    btDrinkBtn.className = "secondary";
    btDrinkBtn.style.cssText = "padding:4px 9px;font-size:0.75rem";
    btDrinkBtn.onclick = onUseBloodTurnPotion;
    potEl.parentNode.appendChild(btDrinkBtn);
  }
  if (btDrinkBtn) {
    btDrinkBtn.classList.toggle("hidden",btPotQty <= 0);
    btDrinkBtn.textContent = `🩸 Drink Blood Turn Potion (+5 · ${btPotQty})`;
  }
  if (valEl) valEl.textContent = `🩸 Blood Turns: ${st.turns} / ${st.maxTurns}`;
  if (tmEl) tmEl.textContent = st.turns >= st.maxTurns ? "FULL" : `+1 in ${formatMMSS(Math.ceil(st.remMs / 1000))}`;
  if (potEl) {
    if (st.potActive) {
      const remMin = Math.ceil((st.pvpPotionUntil - Date.now()) / 60000);
      potEl.textContent = `🧪 Attack Buff · +50% ATK · ${remMin}m`;
      potEl.classList.remove("hidden");
    } else {
      potEl.classList.add("hidden");
    }
  }
}
function getDailyMercState() {
  const pid = currentPlayerId || "guest";
  const today = new Date().toISOString().slice(0,10);
  let st = {date: today,strBought: 0,defBought: 0 };
  try {
    const raw = JSON.parse(localStorage.getItem("pr_daily_merc_" + pid) || "null");
    if (raw && raw.date === today) st = raw;
  } catch (_) {}
  return st;
}
function saveDailyMercState(st,skipCloud = false) {
  const pid = currentPlayerId || "guest";
  try {localStorage.setItem("pr_daily_merc_" + pid,JSON.stringify(st));} catch (_) {}
  if (!skipCloud && window.DimForestRPG && window.DimForestRPG.saveRpgStateNow) {
    window.DimForestRPG.saveRpgStateNow();
  }
}
window.getDailyMercState = getDailyMercState;
window.saveDailyMercState = saveDailyMercState;
let _marketTxInFlight = false;
async function spendCrownsServerSafe(cost,reason = "purchase") {
  const p = (lastDashboard && lastDashboard.player) || {};
  if ((p.crowns || 0) < cost) {
    return {ok: false,error: `Not enough Crowns (${cost} ♛ required).` };
  }
  if (!currentPlayerId) {
    p.crowns = Math.max(0,(p.crowns || 0) - cost);
    document.getElementById("d-crowns").textContent = p.crowns;
    return {ok: true,crowns: p.crowns };
  }
  try {
    const {data,error } = await sb.rpc("spend_crowns",{
        p_player_id: currentPlayerId,
        p_cost: cost,
        p_reason: reason
    });
    if (!error && data && data.ok) {
      p.crowns = typeof data.crowns === "number" ? data.crowns : Math.max(0,(p.crowns || 0) - cost);
      document.getElementById("d-crowns").textContent = p.crowns;
      return {ok: true,crowns: p.crowns };
    }
    if (data && data.error) {
      if (typeof data.crowns === "number") {
        p.crowns = data.crowns;
        document.getElementById("d-crowns").textContent = p.crowns;
      }
      return {ok: false,error: data.error };
    }
    if (error && /spend_crowns|function/i.test(error.message || "")) {
      const {error: gErr } = await sb.rpc("grant_crowns",{p_player_id: currentPlayerId,p_amount: -cost });
      if (gErr) return {ok: false,error: gErr.message || "Purchase failed." };
      p.crowns = Math.max(0,(p.crowns || 0) - cost);
      document.getElementById("d-crowns").textContent = p.crowns;
      return {ok: true,crowns: p.crowns };
    }
    return {ok: false,error: (error && error.message) || "Purchase failed." };
  } catch (e) {
    return {ok: false,error: (e && e.message) || "Purchase failed." };
  }
}
const MARKET_POTIONS = {
  medium_potion:          {cost: 100,   msg: "🧴 Purchased Medium Potion (+50% HP heal)!" },
  antidote_potion:        {cost: 500,   msg: "🧪 Purchased Antidote Potion (Thick goo, cures poison)!" },
  turn_potion:            {cost: 1000,  msg: "⏳ Purchased Turn Potion (+20 World Turns)!" },
  blood_turn_potion:      {cost: 2500,  msg: "🩸 Purchased Blood Turn Potion (+5 Blood Turns)! Drink it from your Character Bag or PvP tab." },
  hidey_potion:           {cost: 5000,  msg: "🫥 Purchased Hidey Potion! Stored in your Inventory." },
  pvp_potion:             {cost: 10000, msg: "🧪 Purchased PvP Potion! Stored in your Inventory." },
  tome_of_new_beginnings: {cost: 20000, msg: "📘 Purchased Tome of New Beginnings! Bring it to Kael the Hungerer in the Red Mountains to switch class & reset talents." }
};
async function onBuyMarketPotion(potionKey) {
  if (_marketTxInFlight) return;
  const spec = MARKET_POTIONS[potionKey];
  if (!spec) return;
  const p = (lastDashboard && lastDashboard.player) || {};
  if ((p.crowns || 0) < spec.cost) return showDashMsg(`Not enough Crowns (${spec.cost} ♛ required).`,"error");
  const rpg = window.DimForestRPG;
  if (rpg && rpg.canAddBagItem && !rpg.canAddBagItem(potionKey)) {
    return showDashMsg("Inventory full! Free a slot or buy a Bigger Bag.","error");
  }
  _marketTxInFlight = true;
  try {
    const sp = await spendCrownsServerSafe(spec.cost,potionKey);
    if (!sp.ok) return showDashMsg(sp.error,"error");
    if (rpg && rpg.grantWorldBagItem) rpg.grantWorldBagItem(potionKey,1);
    showDashMsg(spec.msg,"success");
    renderMarketTab();
  } finally {
    _marketTxInFlight = false;
  }
}
window.onBuyMarketPotion = onBuyMarketPotion;
async function onBuyMercenary(kind) {
  if (_marketTxInFlight) return;
  _marketTxInFlight = true;
  try {
    const st = getDailyMercState();
    const boughtKey = kind === "defense" ? "defBought" : "strBought";
    if ((st[boughtKey] || 0) >= 5) {
      return showDashMsg(`Daily limit reached (5/5 ${kind} mercenaries bought today).`,"error");
    }
    const p = (lastDashboard && lastDashboard.player) || {};
    if ((p.crowns || 0) < 300) return showDashMsg("Not enough Crowns (300 ♛ required).","error");
    const cap = getUnitCap(kind);
    const curUnits = kind === "defense" ? (p.defense_units || 0) : (p.strength_units || 0);
    if (curUnits >= cap) return showDashMsg(`Your ${kind} soldier cap (${cap}) is full. Upgrade your building first.`,"error");
    let srvOk = false;
    if (currentPlayerId) {
      try {
        const {data,error } = await sb.rpc("buy_mercenary",{p_player_id: currentPlayerId,p_kind: kind });
        if (!error && data && !data.error) {
          srvOk = true;
          if (typeof data.crowns === "number") p.crowns = data.crowns;
          if (typeof data.strength_units === "number") p.strength_units = data.strength_units;
          if (typeof data.defense_units === "number") p.defense_units = data.defense_units;
        } else if (error && /buy_mercenary|function/i.test(error.message || "")) {
          await sb.rpc("grant_crowns",{p_player_id: currentPlayerId,p_amount: -300 });
        } else if (error) {
          return showDashMsg(error.message,"error");
        } else if (data && data.error) {
          return showDashMsg(data.error,"error");
        }
      } catch (_) {}
    }
    st[boughtKey] = (st[boughtKey] || 0) + 1;
    saveDailyMercState(st);
    if (!srvOk) {
      p.crowns = Math.max(0,(p.crowns || 0) - 300);
      if (kind === "defense") p.defense_units = (p.defense_units || 0) + 1;
      else p.strength_units = (p.strength_units || 0) + 1;
    }
    document.getElementById("d-crowns").textContent = p.crowns;
    showDashMsg(`🪖 Hired 1 ${kind === "defense" ? "Defense" : "Strength"} Mercenary! (${5 - st[boughtKey]}/5 left today)`,"success");
    renderAll(lastDashboard);
    renderMarketTab();
  } finally {
    _marketTxInFlight = false;
  }
}
window.onBuyMercenary = onBuyMercenary;
function calcKingdomPowerScore(totalHp, totalStr, totalDef, critPct, blockPct, dodgePct) {
  return Math.round((totalStr * 3.0) + (totalDef * 2.2) + (totalHp * 0.45) + (critPct * 12) + (blockPct * 12) + (dodgePct * 14));
}
window.calcKingdomPowerScore = calcKingdomPowerScore;
function renderArmyRanks(race,strCount,defCount,scryCount) {
  const listEl = document.getElementById("army-visual-list");
  const raceBadge = document.getElementById("army-race-label");
  if (!listEl) return;
  const rKey = ["human","elf","orc"].includes(race) ? race : "human";
  if (raceBadge) raceBadge.textContent = rKey.toUpperCase();
  const p = (lastDashboard && lastDashboard.player) || {};
  const rpg = window.DimForestRPG;
  const snap = (rpg && rpg.getStateSnapshot) ? rpg.getStateSnapshot() : null;
  const s = (snap && snap.stats) ? snap.stats : {atk: 1, def: 1, maxHp: 10, critChance: 0, fullBlockChance: 0, elemBlockChance: 0, dodgeChance: 0};
  const g = typeof getPlayerArmyGearCounts === "function" ? getPlayerArmyGearCounts(p) : {strEq: {bonus: 0, critPct: 0}, defEq: {bonus: 0, blockPct: 0, reflectPct: 0}, scryEq: {bonus: 0, hpBonus: 0, gemFindPct: 0}};
  const bStr = typeof calcBuildingStrBonus === "function" ? calcBuildingStrBonus(getBuildingTier("strength")) : 0;
  const bDef = typeof calcBuildingDefBonus === "function" ? calcBuildingDefBonus(getBuildingTier("defense")) : 0;
  const bHp = typeof calcBuildingHpBonus === "function" ? calcBuildingHpBonus(getBuildingTier("strength"), getBuildingTier("defense"), getBuildingTier("scry")) : 0;
  const totalStr = (strCount || 0) + (g.strEq.bonus || 0) + bStr + (s.atk || 1);
  const totalDef = (defCount || 0) + (g.defEq.bonus || 0) + bDef + (s.def || 1);
  const totalHp = calcArmyHp(strCount || 0, defCount || 0, scryCount || 0, s.maxHp || 10, bHp, p.untrained_units || 0, g.scryEq.hpBonus || 0);
  const rawCritPct = Math.round(((s.critChance || 0) + (g.strEq.critPct || 0)) * 1000) / 10;
  const rawPhysBlockPct = Math.round(((s.fullBlockChance || 0) + (g.defEq.blockPct || 0) + (!snap && rKey === "orc" ? 0.01 : 0)) * 1000) / 10;
  const rawElemBlockPct = Math.round((s.elemBlockChance || 0) * 1000) / 10;
  const scryDodgeBonus = Math.min(0.10, (scryCount || 0) * 0.0005);
  const rawDodgePct = Math.round(((s.dodgeChance || 0) + scryDodgeBonus) * 1000) / 10;
  const rawReflectPct = Math.round((g.defEq.reflectPct || 0) * 1000) / 10;
  const critPct = Math.min(75, rawCritPct);
  const physBlockPct = Math.min(65, rawPhysBlockPct);
  const elemBlockPct = Math.min(65, rawElemBlockPct);
  const dodgePct = Math.min(65, rawDodgePct);
  const reflectPct = Math.min(45, rawReflectPct);
  const fmtCappedStat = (capped, raw, cap) => raw > cap ? `${capped}% <span class="muted" style="font-size:0.72rem">(raw ${raw}%)</span>` : `${capped}%`;
  const power = calcKingdomPowerScore(totalHp, totalStr, totalDef, critPct, physBlockPct, dodgePct);
  const pEl = document.getElementById("d-kingdom-power");
  if (pEl) pEl.textContent = `⚔️ ${power.toLocaleString()}`;
  const _tPts = (k) => (typeof getMyTalentPts === "function" ? getMyTalentPts(k) : 0);
  const _rAvoid = _tPts("raid_avoidance");
  const _rHard = _tPts("raid_hardened");
  const _rSwift = _tPts("raid_swift_hitter");
  const _rHungry = _tPts("raid_hungry");
  const _rGob = _tPts("raid_goblin");
  const _wGhost = _tPts("world_ghost");
  const _wSolid = _tPts("world_solid");
  const _wWeak = _tPts("world_weakness");
  const _mast = Number((s && s.masteryPts) || 0);
  const _gTag = (txt) => `<span class="stat-bonus-green">(${txt})</span>`;
  const _strExtras = [
    _mast > 0 ? `+${_mast} Mastery` : "",
    s.bloodHunger2Active ? "+10% PvP · +25% Frenzy <40% HP" : "",
    _rSwift > 0 ? `+${_rSwift}% Raid 2×` : ""
  ].filter(Boolean).join(" · ");
  const _defExtras = [
    _mast > 0 ? `+${_mast} Mastery` : "",
    _rHard > 0 ? `-${_rHard}% Boss Dmg` : ""
  ].filter(Boolean).join(" · ");
  const _hpExtras = [
    _mast > 0 ? `+${_mast * 5} Mastery` : "",
    _wSolid > 0 ? `+${_wSolid * 5}% Solid` : ""
  ].filter(Boolean).join(" · ");
  const _critExtras = _wWeak > 0 ? `+${_wWeak * 2}% World` : "";
  const _blkExtras = rKey === "orc" ? "+1% Orc" : "";
  const _dodgeExtras = [
    _rAvoid > 0 ? `+${_rAvoid}% Raid` : "",
    _wGhost > 0 ? `+${_wGhost}% World` : ""
  ].filter(Boolean).join(" · ");
  const _elemList = [
    (s.frostAtk || 0) > 0 ? `<span>❄️ Frost</span><strong>${s.frostAtk}${s.frostSetActive ? _gTag("+20% Set") : ""}</strong>` : "",
    (s.fireAtk || 0) > 0 ? `<span>🔥 Fire</span><strong>${s.fireAtk}${s.fireSetActive ? _gTag("+20% Set") : ""}</strong>` : "",
    (s.holyAtk || 0) > 0 ? `<span>✨ Holy</span><strong>${s.holyAtk}</strong>` : "",
    (s.poisonAtk || 0) > 0 ? `<span>☠️ Poison</span><strong>${s.poisonAtk}</strong>` : "",
    (s.adaptiveAtk || 0) > 0 ? `<span>🔮 Adaptive</span><strong>${s.adaptiveAtk}</strong>` : ""
  ].filter(Boolean).map(h => `<div class="inv-stat-box">${h}</div>`).join("");
  const _extraBadges = [
    s.bloodHunger4Active ? _gTag("Blood Hunger 4-Set: +20% ♛ & +100% XP PvP") : "",
    _rHungry > 0 ? _gTag(`Hungry: ${_rHungry}% Raid Lifesteal`) : "",
    _rGob > 0 ? _gTag(`Goblin: +${_rGob * 10}% Raid Crowns`) : ""
  ].filter(Boolean).join(" ");
  listEl.innerHTML = `
 <div class="inv-stats-strip" style="margin-top:0">
 <div class="inv-stat-box"><span>⚔️ Total STR</span><strong>${totalStr.toLocaleString()}${_strExtras ? _gTag(_strExtras) : ""}</strong></div>
 <div class="inv-stat-box"><span>🛡️ Total DEF</span><strong>${totalDef.toLocaleString()} (${calcDefPct(totalDef)}%)${_defExtras ? _gTag(_defExtras) : ""}</strong></div>
 <div class="inv-stat-box"><span>❤️ Total HP</span><strong>${totalHp.toLocaleString()}${_hpExtras ? _gTag(_hpExtras) : ""}</strong></div>
 <div class="inv-stat-box"><span>💥 Crit Chance</span><strong>${fmtCappedStat(critPct, rawCritPct, 75)}${_critExtras ? _gTag(_critExtras) : ""}</strong></div>
 <div class="inv-stat-box"><span>🧱 Phys block</span><strong>${fmtCappedStat(physBlockPct, rawPhysBlockPct, 65)}${_blkExtras ? _gTag(_blkExtras) : ""}</strong></div>
 <div class="inv-stat-box"><span>✨ Elem block</span><strong>${fmtCappedStat(elemBlockPct, rawElemBlockPct, 65)}</strong></div>
 <div class="inv-stat-box"><span>💨 Dodge Chance</span><strong>${fmtCappedStat(dodgePct, rawDodgePct, 65)}${_dodgeExtras ? _gTag(_dodgeExtras) : ""}</strong></div>
 <div class="inv-stat-box"><span>↩️ Reflect</span><strong>${fmtCappedStat(reflectPct, rawReflectPct, 45)}</strong></div>
 ${_elemList}
 </div>
 ${_extraBadges ? `<div style="margin-top:5px;font-size:0.74rem;display:flex;flex-wrap:wrap;gap:4px">${_extraBadges}</div>` : ""}
 <div class="muted" style="margin-top:6px;font-size:0.74rem">Army: ${strCount || 0} STR · ${defCount || 0} DEF · ${scryCount || 0} ${getScryerMeta(rKey).plural}</div>`;
}
function formatStatDelta(candVal,eqVal,label) {
  const diff = (candVal || 0) - (eqVal || 0);
  if (diff > 0) return `<span class="delta-pos">+${diff} ${label}</span>`;
  if (diff < 0) return `<span class="delta-neg">${diff} ${label}</span>`;
  return "";
}
function isRelicBagKey(k) {
  return String(k || "").startsWith("relic_");
}
const SCRAP_BAG_MAX_SLOTS = 5;
const BLACK_BG_BAG_KEYS = new Set(["beetle_leg","fried_beetle_leg","giant_beetle_leg","fried_giant_beetle_leg","small_potion","medium_potion","full_health_potion","turn_potion","block_potion","antidote_potion","blood_turn_potion","pvp_potion","hidey_potion"]);
const CRAFT_MAT_BAG_KEYS = new Set(["linen_shirt","ghoul_leather","worm_innards","cultist_robe","animal_leather","steel_scrap"]);
function isScrapBagKey(k) {
  const m = WORLD_BAG_CATALOG[k];
  return !!(m && m.rarity === "scrap");
}
window.isRelicBagKey = isRelicBagKey;
window.isScrapBagKey = isScrapBagKey;
function renderBuildingRelicSocket(req,snap) {
  if (!req || !req.relicId) return "";
  const meta = WORLD_BAG_CATALOG[req.relicId] || {name: req.relicName || req.relicId,icon: "🏺",rarity: "epic" };
  const qty = (snap && snap.inventory && snap.inventory[req.relicId]) || 0;
  const filled = qty > 0;
  const legCls = meta.rarity === "legendary" ? "legendary" : "";
  const tip = filled
  ? `${meta.name} (${qty} owned) — Ready to upgrade!`
  : `Empty Relic Socket — Needs ${meta.name}`;
  return `<span class="relic-socket ${filled ? "filled " + legCls : ""}" title="${tip}">${filled ? meta.icon : "🏺"}${qty > 1 ? `<span class="relic-socket-qty">×${qty}</span>` : ""}</span>`;
}
function getInventorySlotCount(snap) {
  if (!snap) return 0;
  const equippedIds = new Set(Object.values(snap.equipped || {}).filter(Boolean));
  const unequippedGearCount = (snap.ownedGear || []).filter(id => !equippedIds.has(id)).length;
  let scrapKindsCount = 0;
  let hasGems = false;
  let nonScrapBagStacks = 0;
  Object.keys(WORLD_BAG_CATALOG).forEach(k => {
      if ((snap.inventory[k] || 0) <= 0) return;
      if (isRelicBagKey(k)) return;
      if (["white_gem","blue_crystal","black_orb"].includes(k)) {hasGems = true;return;}
      if (isScrapBagKey(k)) {scrapKindsCount += 1;return;}
      nonScrapBagStacks += 1;
  });
  const scrapSlotsUsed = scrapKindsCount > 0 ? (1 + Math.max(0,scrapKindsCount - SCRAP_BAG_MAX_SLOTS)) : 0;
  const sbStacks = (lastDashboard && Array.isArray(lastDashboard.inventory)) ? lastDashboard.inventory.length : 0;
  return unequippedGearCount + nonScrapBagStacks + scrapSlotsUsed + (hasGems ? 1 : 0) + sbStacks;
}
window.getInventorySlotCount = getInventorySlotCount;
function syncFullInventoryWarning(snapOverride = null) {
  const border = document.getElementById("inv-full-border-overlay");
  const banner = document.getElementById("inv-full-banner");
  const loggedIn = !!currentPlayerId && appView && !appView.classList.contains("hidden");
  if (!loggedIn) {
    if (document.body) document.body.classList.remove("inv-full");
    if (border) border.classList.add("hidden");
    if (banner) banner.classList.add("hidden");
    return false;
  }
  const rpg = window.DimForestRPG;
  const snap = snapOverride || (rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null);
  const used = snap ? getInventorySlotCount(snap) : 0;
  const maxSlots = getMaxInventorySlots();
  const isFull = used >= maxSlots;
  if (document.body) document.body.classList.toggle("inv-full",isFull);
  if (border) border.classList.toggle("hidden",!isFull);
  if (banner) banner.classList.toggle("hidden",!isFull);
  return isFull;
}
window.syncFullInventoryWarning = syncFullInventoryWarning;
function triggerItemIconShake(keyOrId) {
  const targets = [];
  const pushEl = el => {if (el && !targets.includes(el)) targets.push(el);};
  if (keyOrId && typeof keyOrId === "object" && keyOrId.classList) {
    pushEl(keyOrId);
  } else if (typeof keyOrId === "string" && keyOrId) {
    const keys = keyOrId.includes(":") ? [keyOrId] : [`gear:${keyOrId}`,`bag:${keyOrId}`,`eq:${keyOrId}`];
    keys.forEach(k => {
        const slot = document.querySelector(`[data-inv-key="${k}"]`);
        if (slot) pushEl(slot.querySelector(".inv-slot-icon, .slot-icon-box") || slot);
        if (_invSelectedKey === k) {
          pushEl(document.querySelector("#inv-inspector .inv-insp-icon"));
        }
    });
    const eqCard = document.querySelector(`.equip-slot-card[data-equip-slot="${keyOrId}"]`);
    if (eqCard) pushEl(eqCard.querySelector(".slot-icon-box") || eqCard);
  }
  if (!targets.length) {
    pushEl(document.querySelector("#inv-inspector .inv-insp-icon"));
  }
  targets.forEach(el => {
      el.classList.remove("item-icon-shake");
      void el.offsetWidth;
      el.classList.add("item-icon-shake");
      setTimeout(() => el.classList.remove("item-icon-shake"),460);
  });
}
window.triggerItemIconShake = triggerItemIconShake;
const _newGearIds = new Set();
let _unviewedInvCount = 0;
let _floatDropQueue = 0;
function updateInvNavBadge() {
  const badge = document.getElementById("nav-inv-badge");
  if (!badge) return;
  if (_unviewedInvCount > 0 && currentTab !== "inventory") {
    badge.textContent = _unviewedInvCount > 9 ? "9+" : String(_unviewedInvCount);
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
  syncMobileNavBadges();
}
window.markNewInventoryGear = function(gearId) {
  if (!gearId) return;
  _newGearIds.add(gearId);
  if (currentTab !== "inventory") _unviewedInvCount += 1;
  updateInvNavBadge();
};
window.onInventoryTabOpened = function() {
  _unviewedInvCount = 0;
  updateInvNavBadge();
};
window.triggerFloatingDropToInventory = function(item) {
  if (!item) return;
  if (item.rarity !== "rare" && item.rarity !== "epic" && item.rarity !== "legendary" && item.rarity !== "set") return;
  const delay = _floatDropQueue * 260;
  _floatDropQueue += 1;
  setTimeout(() => {
      _floatDropQueue = Math.max(0,_floatDropQueue - 1);
      const invBtn = document.querySelector('button.nav-btn[data-tab="inventory"]');
      if (!invBtn) return;
      const srcEl = document.getElementById("df-enemy-card") || document.getElementById("df-combat-view") || document.getElementById("tab-world");
      const srcRect = srcEl ? srcEl.getBoundingClientRect() : {left: window.innerWidth * 0.6,top: window.innerHeight * 0.35,width: 120,height: 80 };
      const dstRect = invBtn.getBoundingClientRect();
      const startX = srcRect.left + srcRect.width * 0.5 - 27;
      const startY = srcRect.top + Math.min(80,srcRect.height * 0.45) - 27;
      const endX = dstRect.left + dstRect.width * 0.45 - 27;
      const endY = dstRect.top + dstRect.height * 0.5 - 27;
      const ctrlX = (startX + endX) * 0.5;
      const ctrlY = Math.min(startY,endY) - 95;
      const orb = document.createElement("div");
      orb.className = `floating-drop-orb rarity-${item.rarity}`;
      orb.innerHTML = `${renderGearIcon(item)}<span class="orb-label">${formatItemNameHtml(item.name)}</span>`;
      document.body.appendChild(orb);
      const frames = [];
      const steps = 20;
      for (let i = 0;i <= steps;i++) {
        const t = i / steps;
        const omt = 1 - t;
        const x = omt * omt * startX + 2 * omt * t * ctrlX + t * t * endX;
        const y = omt * omt * startY + 2 * omt * t * ctrlY + t * t * endY;
        const scale = t < 0.2 ? (0.65 + t * 2.5) : (1.15 - (t - 0.2) * 0.85);
        const opacity = t > 0.88 ? Math.max(0,(1 - t) / 0.12) : 1;
        frames.push({
            transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(2)})`,
            opacity
        });
      }
      if (orb.animate) {
        const anim = orb.animate(frames,{duration: 920,easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",fill: "forwards" });
        anim.onfinish = () => {
          orb.remove();
          invBtn.classList.remove("nav-inv-pulse");
          void invBtn.offsetWidth;
          invBtn.classList.add("nav-inv-pulse");
          setTimeout(() => invBtn.classList.remove("nav-inv-pulse"),700);
        };
      } else {
        setTimeout(() => orb.remove(),900);
      }
    },delay);
};
let _battleInvTargetHideTimer = null;
function getOrShowBattleInvTarget() {
  let el = document.getElementById("battle-inv-drop-target");
  if (!el) {
    el = document.createElement("div");
    el.id = "battle-inv-drop-target";
    el.innerHTML = '<span>🎒</span><span>Inventory</span>';
    document.body.appendChild(el);
  }
  el.style.opacity = "1";
  el.classList.remove("hidden");
  if (_battleInvTargetHideTimer) clearTimeout(_battleInvTargetHideTimer);
  _battleInvTargetHideTimer = setTimeout(() => {
      if (el) {
        el.style.opacity = "0";
        setTimeout(() => {if (el && el.style.opacity === "0") el.classList.add("hidden");},380);
      }
    },2800);
  return el;
}
window.animateDropFromProfileToInventory = function(item,delay = 0,customSrcEl = null) {
  if (!item) return;
  setTimeout(() => {
      let invBtn = (window.innerWidth <= 768
        ? document.querySelector('.mob-nav-btn[data-mob-tab="inventory"]')
        : document.getElementById("nav-btn-inventory")) || document.getElementById("nav-btn-inventory");
      let dstRect = (invBtn && invBtn.getBoundingClientRect) ? invBtn.getBoundingClientRect() : {width: 0,height: 0,left: 0,top: 0 };
      if (!invBtn || dstRect.width <= 0 || dstRect.height <= 0) {
        invBtn = getOrShowBattleInvTarget();
        dstRect = invBtn.getBoundingClientRect();
      }
      let srcEl = customSrcEl;
      if (!srcEl) {
        const lootBox = document.getElementById("battle-loot-text");
        if (lootBox && lootBox.offsetParent !== null) srcEl = lootBox;
      }
      if (!srcEl && currentPlayerId) {
        const raidCardAvatar = document.querySelector(`#raid-card-${currentPlayerId} .topbar-avatar`);
        if (raidCardAvatar && raidCardAvatar.offsetParent !== null) srcEl = raidCardAvatar;
      }
      if (!srcEl) srcEl = document.getElementById("d-portrait");
      const srcRect = (srcEl && srcEl.getBoundingClientRect && srcEl.getBoundingClientRect().width > 0)
      ? srcEl.getBoundingClientRect()
      : {left: window.innerWidth * 0.5 - 24,top: window.innerHeight * 0.5 - 24,width: 48,height: 48 };
      const startX = srcRect.left + srcRect.width * 0.5 - 27;
      const startY = srcRect.top + srcRect.height * 0.5 - 27;
      const endX = dstRect.left + dstRect.width * 0.5 - 27;
      const endY = dstRect.top + dstRect.height * 0.5 - 27;
      const ctrlX = (startX + endX) * 0.5 + 35;
      const ctrlY = Math.min(startY,endY) - 85;
      const orb = document.createElement("div");
      orb.className = `floating-drop-orb rarity-${item.rarity || "rare"}`;
      orb.innerHTML = `${renderGearIcon(item,item.icon || "📦")}<span class="orb-label">${formatItemNameHtml(item.name || "Loot")}</span>`;
      document.body.appendChild(orb);
      const frames = [];
      const steps = 20;
      for (let i = 0;i <= steps;i++) {
        const t = i / steps;
        const omt = 1 - t;
        const x = omt * omt * startX + 2 * omt * t * ctrlX + t * t * endX;
        const y = omt * omt * startY + 2 * omt * t * ctrlY + t * t * endY;
        const scale = t < 0.2 ? (0.6 + t * 2.6) : (1.12 - (t - 0.2) * 0.8);
        const opacity = t > 0.88 ? Math.max(0,(1 - t) / 0.12) : 1;
        frames.push({transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(2)})`,opacity });
      }
      if (orb.animate) {
        const anim = orb.animate(frames,{duration: 980,easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",fill: "forwards" });
        anim.onfinish = () => {
          orb.remove();
          invBtn.classList.remove("nav-inv-pulse");
          void invBtn.offsetWidth;
          invBtn.classList.add("nav-inv-pulse");
          setTimeout(() => invBtn.classList.remove("nav-inv-pulse"),700);
        };
      } else {
        setTimeout(() => orb.remove(),950);
      }
    },delay);
};
let _invSelectedKey = null;
let _invDragPayload = null;
let _invRenderedItems = {};
const SLOT_LABELS = {
  head: "Helm",
  shoulder: "Shoulder",
  necklace: "Necklace",
  mainHand: "Main Hand",
  chest: "Chest",
  offHand: "Off Hand",
  gloves: "Gloves",
  feet: "Boots",
  weapon: "Main / Off Hand"
};
const SLOT_UNLOCK_LEVELS = {
  shoulder: 10,
  necklace: 15
};
const RARITY_LABELS = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  epic: "Rare",
  legendary: "Epic",
  mythic: "Legendary",
  set: "Set",
  quest: "Quest",
  scrap: "Scrap"
};
function formatItemNameHtml(name) {
  return String(name || "").replace(/(hunger)/gi,'<span class="hunger-glow">$1</span>');
}
window.formatItemNameHtml = formatItemNameHtml;
const GEAR_SETS = {
  frostbound: {
    id: "frostbound",
    name: "Frostbound",
    element: "frost",
    bonusPct: 20,
    bonuses: [{req: 3,label: "3 set bonus: +20% Frost dmg" }],
    pieces: ["cold_embrace","slippery_sandals","frostbite"]
  },
  emberbrand: {
    id: "emberbrand",
    name: "Emberbrand",
    element: "fire",
    bonusPct: 20,
    bonuses: [{req: 3,label: "3 set bonus: +20% Fire dmg" }],
    pieces: ["cinder_shroud","scorched_mantle","emberbrand_buckler"]
  },
  blood_hunger: {
    id: "blood_hunger",
    name: "Blood Hunger",
    bonuses: [
      {req: 2,label: "2 set bonus: +10% dmg in PvP · Frenzy (+25% dmg when below 40% HP)" },
      {req: 4,label: "4 set bonus: +20% Crowns stolen & +100% XP on PvP win" }
    ],
    pieces: ["club_of_blood_hunger","robe_of_blood_hunger","hood_of_blood_hunger","toe_ring_of_blood_hunger"]
  }
};
window.GEAR_SETS = GEAR_SETS;
function countEquippedSetPieces(setId,equippedObj) {
  const s = GEAR_SETS[setId];
  if (!s || !equippedObj || typeof equippedObj !== "object") return 0;
  const eqIds = new Set(Object.values(equippedObj).filter(Boolean));
  return s.pieces.reduce((acc,pid) => acc + (eqIds.has(pid) ? 1 : 0),0);
}
window.countEquippedSetPieces = countEquippedSetPieces;
function buildSetInfoHtml(item,equippedObj) {
  if (!item || !item.setId || !GEAR_SETS[item.setId]) return "";
  const s = GEAR_SETS[item.setId];
  const cnt = countEquippedSetPieces(item.setId,equippedObj);
  const total = s.pieces.length;
  const bonusLines = (s.bonuses || []).map(b => {
      const active = cnt >= b.req;
      return `<div class="${active ? "set-bonus-active" : "set-bonus-inactive"}">${b.label}</div>`;
  }).join("");
  return `<div class="set-info-block">
 <div class="set-info-title">Part of the ${formatItemNameHtml(s.name)} set, ${cnt} of ${total}</div>
 ${bonusLines}
 </div>`;
}
window.buildSetInfoHtml = buildSetInfoHtml;
const DOUBLE_SLASH_SVG = '<svg class="df-double-slashes" viewBox="0 0 20 18" aria-hidden="true"><path d="M9.5 1.5 L3.2 16.5 L6.3 16.5 L12.4 1.5 Z" fill="#fb923c"/><path d="M15.8 1.5 L9.5 16.5 L12.6 16.5 L18.7 1.5 Z" fill="#fdba74"/></svg>';
window.DOUBLE_SLASH_SVG = DOUBLE_SLASH_SVG;
function boldYouInCombatHtml(html) {
  return String(html || "").replace(/(<[^>]+>)|\b(You|Your)\b/g,(m,tag,word) => tag ? tag : `<strong class="df-log-you">${word}</strong>`);
}
window.boldYouInCombatHtml = boldYouInCombatHtml;
function highlightElemLogText(rawText,popClass) {
  let out = String(rawText || "");
  const isCrit = /CRITICAL HIT!|CRIT!/i.test(out);
  const isDouble = /Double Attack!|Swift Hitter!|Swift Strike!/i.test(out);
  const isDodge = /\bdodged?\b|\bdodges\b/i.test(out);
  if (isDodge) {
    out = `<span class="df-log-dodge">${boldYouInCombatHtml(out)}</span>`;
    return out;
  }
  const dmgCls = isCrit ? "df-dmg-crit" : (isDouble ? "df-dmg-double" : popClass);
  const dmgPost = (isDouble && !isCrit) ? DOUBLE_SLASH_SVG : "";
  out = out.replace(/(\d+)(\s*(?:damage|dmg))/i,`<span class="${dmgCls}">$1${dmgPost}</span>$2`);
  out = out.replace(/(\d+\s+Frost)/gi,'<span class="df-dmg-frost" style="font-size:1.05rem">$1</span>');
  out = out.replace(/(\d+\s+Fire)/gi,'<span class="df-dmg-fire" style="font-size:1.05rem">$1</span>');
  out = out.replace(/(\d+\s+Holy)/gi,'<span class="df-dmg-holy" style="font-size:1.05rem">$1</span>');
  out = out.replace(/(\d+\s+Poison)/gi,'<span class="df-dmg-poison" style="font-size:1.05rem">$1</span>');
  if (isCrit) {
    out = out.replace(/(💥\s*(?:CRITICAL HIT!|CRIT!))/gi,'<span class="df-crit-tag">$1</span>');
  }
  if (isDouble) {
    out = out.replace(/((?:⚡\s*)?(?:Double Attack!|Swift Hitter!|Swift Strike!))/gi,`<span class="df-double-tag">$1${DOUBLE_SLASH_SVG}</span>`);
  }
  if (popClass === "dmg-glow-player") {
    out = boldYouInCombatHtml(out);
  }
  return out;
}
window.highlightElemLogText = highlightElemLogText;
function getValidSlotsForGear(it) {
  if (!it) return [];
  if (it.slot === "weapon") return it.offhandEligible ? ["mainHand","offHand"] : ["mainHand"];
  if (it.slot === "mainHand") return it.offhandEligible ? ["mainHand","offHand"] : ["mainHand"];
  return [it.slot];
}
function buildReadableGearPills(it) {
  if (!it) return [];
  const pills = [];
  if (it.atk) pills.push(`<span class="inv-stat-pill">+${it.atk} ATK</span>`);
  if (it.frostAtk) pills.push(`<span class="inv-stat-pill frost">+${it.frostAtk} Frost ATK</span>`);
  if (it.fireAtk) pills.push(`<span class="inv-stat-pill fire">+${it.fireAtk} Fire ATK</span>`);
  if (it.holyAtk) pills.push(`<span class="inv-stat-pill holy">+${it.holyAtk} Holy ATK</span>`);
  if (it.poisonAtk) pills.push(`<span class="inv-stat-pill poison">+${it.poisonAtk} Poison ATK</span>`);
  if (it.adaptiveAtk) pills.push(`<span class="inv-stat-pill special">+${it.adaptiveAtk} 🌈 Adaptive Elem</span>`);
  if (it.def) pills.push(`<span class="inv-stat-pill">+${it.def} DEF</span>`);
  if (it.elemBlockChance) pills.push(`<span class="inv-stat-pill frost">+${Math.round(Math.min(0.02,it.elemBlockChance) * 1000) / 10}% Elem block</span>`);
  if (it.hp) pills.push(`<span class="inv-stat-pill">+${it.hp} HP</span>`);
  if (it.poisonResistPct) pills.push(`<span class="inv-stat-pill poison">-${it.poisonResistPct}% Poison/Dark</span>`);
  if (it.twoHanded) pills.push(`<span class="inv-stat-pill special">Two-Handed</span>`);
  if (it.bonusNote) pills.push(`<span class="inv-stat-pill special">${it.bonusNote}</span>`);
  if (it.offhandEligible && it.slot === "weapon") pills.push(`<span class="inv-stat-pill">Main or Off Hand</span>`);
  return pills;
}
function buildGearCompactText(it) {
  if (!it) return "";
  const core = [
    it.atk ? `+${it.atk} ATK` : "",
    it.frostAtk ? `+${it.frostAtk}❄` : "",
    it.fireAtk ? `+${it.fireAtk}🔥` : "",
    it.holyAtk ? `+${it.holyAtk}✨` : "",
    it.poisonAtk ? `+${it.poisonAtk}☠` : "",
    it.adaptiveAtk ? `+${it.adaptiveAtk}🌈` : "",
    it.def ? `+${it.def} DEF` : "",
    it.elemBlockChance ? `+${Math.round(Math.min(0.02,it.elemBlockChance) * 1000) / 10}%✨BLK` : "",
    it.hp ? `+${it.hp} HP` : "",
    it.poisonResistPct ? `-${it.poisonResistPct}% PSN` : ""
  ].filter(Boolean).join(" · ");
  return core;
}
function buildGearDeltaHtml(it,snap,isEquipped) {
  if (!it || isEquipped || !snap) return "";
  const compareSlot = it.slot === "weapon" ? "mainHand" : it.slot;
  const curEq = snap.equipped[compareSlot] ? snap.items[snap.equipped[compareSlot]] : null;
  if (!curEq) return `<div class="muted" style="font-size:0.74rem">Empty ${SLOT_LABELS[compareSlot] || compareSlot} slot</div>`;
  const parts = [
    formatStatDelta(it.atk,curEq.atk,"ATK"),
    formatStatDelta(it.frostAtk,curEq.frostAtk,"❄"),
    formatStatDelta(it.def,curEq.def,"DEF"),
    formatStatDelta(it.hp,curEq.hp,"HP")
  ].filter(Boolean);
  return parts.length
  ? `<div style="font-size:0.76rem"><span class="muted">vs ${curEq.name}:</span> ${parts.join(" ")}</div>`
  : `<div class="muted" style="font-size:0.74rem">Same base stats as ${curEq.name}</div>`;
}
function isTouchInventoryUi() {
  return window.innerWidth <= 768 || (window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches);
}
function clearInvSelection() {
  _invSelectedKey = null;
  document.querySelectorAll(".inv-slot.selected, .equip-slot-card.selected").forEach(el => el.classList.remove("selected"));
  renderInspectorEntry(null);
}
window.clearInvSelection = clearInvSelection;
function switchMobileInvSubtab(mode) {
  const sec = document.getElementById("tab-inventory");
  const bBag = document.getElementById("inv-mob-tab-bag");
  const bEq = document.getElementById("inv-mob-tab-equip");
  const bTal = document.getElementById("inv-mob-tab-talents");
  if (!sec) return;
  const m = (mode === "equip" || mode === "talents") ? mode : "bag";
  sec.classList.toggle("mob-inv-bag",m === "bag");
  sec.classList.toggle("mob-inv-equip",m === "equip");
  sec.classList.toggle("mob-inv-talents",m === "talents");
  if (bBag) bBag.classList.toggle("active",m === "bag");
  if (bEq) bEq.classList.toggle("active",m === "equip");
  if (bTal) bTal.classList.toggle("active",m === "talents");
  if (m === "talents") {
    clearInvSelection();
    renderTalentsTab();
  }
}
window.switchMobileInvSubtab = switchMobileInvSubtab;
function renderInspectorEntry(entryKey) {
  const box = document.getElementById("inv-inspector");
  if (!box) return;
  const entry = entryKey ? _invRenderedItems[entryKey] : null;
  if (!entry) {
    box.classList.remove("has-selection");
    box.innerHTML = `<div class="muted">Tap or click an item to view stats.</div>`;
    return;
  }
  box.classList.add("has-selection");
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  const rCls = entry.rarity ? `rarity-${entry.rarity}` : "";
  const rLabel = RARITY_LABELS[entry.rarity] || (entry.rarity ? entry.rarity.toUpperCase() : "");
  if (entry.kind === "gear" || entry.kind === "equipped") {
    const it = entry.item;
    const isEq = entry.kind === "equipped";
    const pills = buildReadableGearPills(it);
    const deltaHtml = buildGearDeltaHtml(it,snap,isEq);
    const slotTxt = isEq ? `Equipped · ${SLOT_LABELS[entry.slotKey] || entry.slotKey}` : (SLOT_LABELS[it.slot] || it.slot);
    let buttons = "";
    const heroLv = (snap && snap.level) || 1;
    const destSlotCheck = it.slot === "weapon" ? "mainHand" : it.slot;
    const reqLvCheck = it.reqLevel || (destSlotCheck === "shoulder" ? 10 : (destSlotCheck === "necklace" ? 15 : 1));
    const unmetReq = heroLv < reqLvCheck;
    const mainEquippedItem = (snap && snap.equipped && snap.equipped.mainHand && snap.items) ? snap.items[snap.equipped.mainHand] : null;
    const offBlocked = !!(mainEquippedItem && mainEquippedItem.twoHanded);
    if (isEq) {
      buttons = `<button type="button" class="secondary" onclick="DimForestRPG.unequipSlot('${entry.slotKey}')">Unequip</button>`;
      if (it.id === "frost_dagger") {
        buttons = `<button type="button" class="secondary" onclick="DimForestRPG.toggleFrostDaggerSlot()">Swap Hand</button> ` + buttons;
      }
    } else {
      if (it.slot === "weapon" && it.offhandEligible) {
        buttons = `<button type="button" class="${unmetReq ? "btn-soft-disabled" : ""}" onclick="DimForestRPG.equipGearById('${it.id}', 'mainHand')">${unmetReq ? `Req Lv.${reqLvCheck}` : "Equip Main"}</button>
 <button type="button" class="secondary ${unmetReq || offBlocked ? "btn-soft-disabled" : ""}" onclick="DimForestRPG.equipGearById('${it.id}', 'offHand')">Equip Off</button>`;
      } else {
        const blocked = unmetReq || (it.slot === "offHand" && offBlocked);
        buttons = `<button type="button" class="${blocked ? "btn-soft-disabled" : ""}" onclick="DimForestRPG.equipGearById('${it.id}')">${unmetReq ? `Req Lv.${reqLvCheck}` : "Equip"}</button>`;
      }
    }
    box.innerHTML = `
 <div class="inv-insp-head">
 <div class="inv-insp-title">
 <span class="inv-insp-icon">${renderGearIcon(it)}</span>
 <div>
 <strong class="${rCls}" style="font-size:1rem">${formatItemNameHtml(it.name)}</strong>
 <div class="muted" style="font-size:0.74rem">${slotTxt}${rLabel ? ` · ${rLabel}` : ""}${reqLvCheck > 1 ? ` · <span class="${unmetReq ? "rarity-mythic" : ""}" style="${unmetReq ? "color:#fca5a5;font-weight:700" : ""}">Lv.${reqLvCheck}</span>` : ""} · ${it.sellPrice || 25} ♛</div>
 </div>
 </div>
 <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${buttons}<button type="button" class="secondary inv-insp-close" onclick="clearInvSelection()" aria-label="Close item details">✕</button></div>
 </div>
 <div class="inv-stat-pills">${pills.join("") || `<span class="muted">No stat bonuses</span>`}</div>
 ${buildSetInfoHtml(it,entry.equippedOverride || (snap ? snap.equipped : null))}
 ${deltaHtml}
 `;
  } else if (entry.kind === "gem_pouch") {
    const gLines = (entry.gemItems || []).map(x => `<span class="inv-stat-pill">${renderGearIcon(x.key,x.meta.icon || "💎")} ${x.meta.name} ×${x.qty}</span>`).join("");
    box.innerHTML = `
 <div class="inv-insp-head">
 <div class="inv-insp-title">
 <span class="inv-insp-icon">💎</span>
 <div>
 <strong style="font-size:1rem;color:#7cd4ff">Gem Pouch</strong>
 <div class="muted">${entry.slotsUsed} / ${entry.maxSlots} Gem Pouch Slots · ${entry.totalGemQty} total gems (Inventory only)</div>
 </div>
 </div>
 <button type="button" class="secondary inv-insp-close" onclick="clearInvSelection()" title="Close">✕</button>
 </div>
 <div class="inv-stat-pills">${gLines || `<span class="muted">No gems in inventory.</span>`}</div>
 `;
  } else if (entry.kind === "scrap_bag") {
    const lines = (entry.scrapItems || []).map(x => `<span class="inv-stat-pill">${x.meta.icon || "🪨"} ${x.meta.name} ×${x.qty} (${(x.qty * (x.meta.sellPrice || 0)).toLocaleString()}♛)</span>`).join("");
    box.innerHTML = `
 <div class="inv-insp-head">
 <div class="inv-insp-title">
 <span class="inv-insp-icon">🎒</span>
 <div>
 <strong style="font-size:1rem;color:#d9b37c">Scrap Bag</strong>
 <div class="muted">${entry.slotsUsed || 0}/${entry.maxSlots || 5} Scrap Slots (1 Inventory Slot) · ${entry.totalScrapQty} total scrap · Worth ${entry.totalScrapVal.toLocaleString()} ♛</div>
 </div>
 </div>
 <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
 <button type="button" onclick="onSellAllScrap()">Sell All Scrap (${entry.totalScrapVal.toLocaleString()} ♛)</button>
 <button type="button" class="secondary inv-insp-close" onclick="clearInvSelection()" title="Close">✕</button>
 </div>
 </div>
 <div class="inv-stat-pills">${lines}</div>
 `;
  } else if (entry.kind === "bag") {
    const meta = entry.meta;
    const s = snap ? snap.stats : {maxHp: 10 };
    let actBtn = "";
    const atFullHp = !!(snap && snap.hp >= s.maxHp);
    const healMeta = window.HEAL_ITEM_META && window.HEAL_ITEM_META[entry.bagKey];
    if (healMeta) {
      const verb = entry.bagKey.includes("potion") ? "Drink" : "Eat";
      actBtn = `<button type="button" class="${atFullHp ? "btn-soft-disabled" : ""}" onclick="DimForestRPG.useHealKey('${entry.bagKey}',false)">${verb} (${healMeta.desc})</button>`;
    } else if (entry.bagKey === "pouch_of_crowns") {
      actBtn = `<button type="button" onclick="onOpenCrownPouch()">Open (+50 ♛)</button>`;
    } else if (entry.bagKey === "turn_potion") {
      actBtn = `<button type="button" onclick="DimForestRPG.useTurnPotion()">Drink (+20 Turns)</button>`;
    } else if (entry.bagKey === "blood_turn_potion") {
      actBtn = `<button type="button" onclick="onUseBloodTurnPotion()">Drink (+5 Blood Turns)</button>`;
    } else if (entry.bagKey === "block_potion") {
      actBtn = `<button type="button" onclick="DimForestRPG.useBlockPotion(false)">Drink (Block 2 Hits)</button>`;
    } else if (entry.bagKey === "antidote_potion") {
      actBtn = `<button type="button" onclick="DimForestRPG.useAntidotePotion(false)">Drink (Cure Poison)</button>`;
    }
    const priceTxt = meta.unsellable ? "Cannot be sold" : `Sells for ${meta.sellPrice} ♛ ea`;
    box.innerHTML = `
 <div class="inv-insp-head">
 <div class="inv-insp-title">
 <span class="inv-insp-icon">${renderGearIcon(entry.bagKey,meta.icon)}</span>
 <div>
 <strong class="${rCls}" style="font-size:1rem">${meta.name}</strong> <span class="muted">×${entry.qty}</span>
 <div class="muted" style="font-size:0.74rem">${rLabel} · ${priceTxt}</div>
 </div>
 </div>
 <div style="display:flex;gap:6px;align-items:center">${actBtn}<button type="button" class="secondary inv-insp-close" onclick="clearInvSelection()" aria-label="Close item details">✕</button></div>
 </div>
 <div style="font-size:0.86rem;color:var(--text)">${meta.desc}</div>
 `;
  } else if (entry.kind === "sb") {
    const i = entry.sbItem;
    const equipSlots = ["helm","chest","legs","main_hand","off_hand"];
    const pills = [];
    if (i.str_bonus) pills.push(`<span class="inv-stat-pill">+${i.str_bonus} STR</span>`);
    if (i.def_bonus) pills.push(`<span class="inv-stat-pill">+${i.def_bonus} DEF</span>`);
    box.innerHTML = `
 <div class="inv-insp-head">
 <div class="inv-insp-title">
 <span class="inv-insp-icon">${getItemIcon(i.item_id,i.slot)}</span>
 <div>
 <strong style="font-size:1rem">${i.name}</strong> <span class="muted">×${i.quantity}</span>
 <div class="muted" style="font-size:0.74rem">${i.slot} · ${i.sell_price || 0} ♛ ea</div>
 </div>
 </div>
 <div style="display:flex;gap:6px;align-items:center">${equipSlots.includes(i.slot) ? `<button type="button" onclick="onEquipPlayerItem('${i.item_id}')">Equip</button>` : ""}<button type="button" class="secondary inv-insp-close" onclick="clearInvSelection()" aria-label="Close item details">✕</button></div>
 </div>
 <div class="inv-stat-pills">${pills.join("") || `<span class="muted">${i.slot}</span>`}</div>
 `;
  }
}
function showInvTooltip(entryKey,ev) {
  const tip = document.getElementById("inv-hover-tooltip");
  const entry = entryKey ? _invRenderedItems[entryKey] : null;
  if (!tip || !entry) return;
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  const rCls = entry.rarity ? `rarity-${entry.rarity}` : "";
  const rLabel = RARITY_LABELS[entry.rarity] || "";
  if (entry.kind === "gear" || entry.kind === "equipped") {
    const it = entry.item;
    const pills = buildReadableGearPills(it);
    const _tipLv = (snap && snap.level) || 1;
    const _tipDest = it.slot === "weapon" ? "mainHand" : it.slot;
    const _tipReqLv = it.reqLevel || (_tipDest === "shoulder" ? 10 : (_tipDest === "necklace" ? 15 : 1));
    if (_tipReqLv > 1) pills.unshift(`<span class="inv-stat-pill inv-req-pill ${_tipLv < _tipReqLv ? "unmet" : ""}">Req Lv.${_tipReqLv}</span>`);
    const deltaHtml = buildGearDeltaHtml(it,snap,entry.kind === "equipped");
    tip.className = `inv-hover-tooltip r-${it.rarity || "common"}`;
    tip.innerHTML = `
 <div style="display:flex;align-items:center"><span class="tooltip-icon-inline">${renderGearIcon(it,"")}</span><strong class="${rCls}">${formatItemNameHtml(it.name)}</strong></div>
 <div class="muted" style="font-size:0.7rem">${SLOT_LABELS[entry.slotKey || it.slot] || it.slot}${rLabel ? ` · ${rLabel}` : ""} · ${it.sellPrice || 25} ♛</div>
 <div class="inv-stat-pills">${pills.join("")}</div>
 ${buildSetInfoHtml(it,entry.equippedOverride || (snap ? snap.equipped : null))}
 ${entry.equippedOverride ? "" : deltaHtml}
 
 `;
  } else if (entry.kind === "scrap_bag") {
    tip.className = "inv-hover-tooltip r-scrap";
    tip.innerHTML = `<strong>🎒 Scrap Bag (${entry.slotsUsed || 0}/${entry.maxSlots || 5} slots · ×${entry.totalScrapQty})</strong><div class="muted">Stores up to 5 scrap types in 1 slot · Worth ${entry.totalScrapVal.toLocaleString()} ♛</div>`;
  } else if (entry.kind === "bag") {
    const meta = entry.meta;
    const priceTxt = meta.unsellable ? "Cannot be sold" : `${meta.sellPrice} ♛ ea`;
    tip.className = `inv-hover-tooltip r-${meta.rarity || "common"}`;
    tip.innerHTML = `
 <div style="display:flex;align-items:center"><span class="tooltip-icon-inline">${renderGearIcon(entry.bagKey,meta.icon)}</span><strong class="${rCls}">${meta.name}</strong> <span class="muted" style="margin-left:5px">×${entry.qty}</span></div>
 <div style="font-size:0.76rem;color:var(--text)">${meta.desc}</div>
 <div class="muted" style="font-size:0.7rem">${rLabel} · ${priceTxt}</div>
 `;
  } else if (entry.kind === "sb") {
    const i = entry.sbItem;
    tip.className = "inv-hover-tooltip";
    tip.innerHTML = `
 <div><strong>${i.name}</strong> <span class="muted">×${i.quantity}</span></div>
 <div class="muted">${i.slot}${i.str_bonus ? " · +" + i.str_bonus + " STR" : ""}${i.def_bonus ? " · +" + i.def_bonus + " DEF" : ""}</div>
 `;
  }
  positionInvTooltip(ev);
}
function positionInvTooltip(ev) {
  const tip = document.getElementById("inv-hover-tooltip");
  if (!tip || tip.classList.contains("hidden") || !ev) return;
  const pad = 14;
  let left = ev.clientX + pad;
  let top = ev.clientY + pad;
  const rect = tip.getBoundingClientRect();
  if (left + rect.width > window.innerWidth - 10) left = Math.max(10,ev.clientX - rect.width - pad);
  if (top + rect.height > window.innerHeight - 10) top = Math.max(10,ev.clientY - rect.height - pad);
  tip.style.left = left + "px";
  tip.style.top = top + "px";
}
function hideInvTooltip() {
  const tip = document.getElementById("inv-hover-tooltip");
  if (tip) tip.classList.add("hidden");
}
window.onInvSlotHover = function(entryKey,ev) {
  if (isTouchInventoryUi()) return;
  const entry = _invRenderedItems[entryKey];
  if (entry && entry.kind === "gear" && _newGearIds.has(entry.item.id)) {
    _newGearIds.delete(entry.item.id);
    const badge = document.querySelector(`[data-inv-key="${entryKey}"] .inv-slot-new`);
    if (badge) badge.remove();
  }
  showInvTooltip(entryKey,ev);
  if (!_invSelectedKey) renderInspectorEntry(entryKey);
};
window.onInvSlotMove = function(ev) {
  if (isTouchInventoryUi()) return;
  positionInvTooltip(ev);
};
window.onInvSlotLeave = function() {
  if (isTouchInventoryUi()) return;
  hideInvTooltip();
  if (!_invSelectedKey) renderInspectorEntry(null);
};
window.onBagSlotDblClick = function(entryKey,bagKey) {
  const rpg = window.DimForestRPG;
  if (!rpg) return;
  if (window.HEAL_ITEM_META && window.HEAL_ITEM_META[bagKey]) rpg.useHealKey(bagKey,false);
  else if (bagKey === "turn_potion") rpg.useTurnPotion();
  else if (bagKey === "block_potion") rpg.useBlockPotion(false);
  else if (bagKey === "antidote_potion") rpg.useAntidotePotion(false);
  else if (bagKey === "pouch_of_crowns") onOpenCrownPouch();
  else {
    triggerItemIconShake(entryKey);
    showDashMsg("This item cannot be used directly from your bag.","error");
  }
};
window.onInvSlotClick = function(entryKey) {
  if (isTouchInventoryUi() && _invSelectedKey === entryKey) {
    clearInvSelection();
    return;
  }
  _invSelectedKey = entryKey;
  const entry = _invRenderedItems[entryKey];
  if (entry && entry.kind === "gear") {
    _newGearIds.delete(entry.item.id);
    const rpg = window.DimForestRPG;
    const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
    const reqLv = entry.item.reqLevel || (entry.item.slot === "shoulder" ? 10 : (entry.item.slot === "necklace" ? 15 : 1));
    if (snap && (snap.level || 1) < reqLv) setTimeout(() => triggerItemIconShake(entryKey),20);
  }
  document.querySelectorAll(".inv-slot.selected, .equip-slot-card.selected").forEach(el => el.classList.remove("selected"));
  const target = document.querySelector(`[data-inv-key="${entryKey}"]`);
  if (target) target.classList.add("selected");
  const pip = target ? target.querySelector(".inv-slot-new") : null;
  if (pip) pip.remove();
  renderInspectorEntry(entryKey);
};
window.onInvDragStart = function(ev,source,gearId,fromSlot) {
  hideInvTooltip();
  _invDragPayload = {source,gearId,fromSlot: fromSlot || null };
  if (ev.dataTransfer) {
    ev.dataTransfer.effectAllowed = "move";
    try {ev.dataTransfer.setData("text/plain",JSON.stringify(_invDragPayload));} catch (_) {}
  }
  if (ev.currentTarget) ev.currentTarget.classList.add("dragging");
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  if (source === "grid" && snap && snap.items[gearId]) {
    const valid = new Set(getValidSlotsForGear(snap.items[gearId]));
    document.querySelectorAll(".equip-slot-card[data-equip-slot]").forEach(el => {
        el.classList.toggle("drop-valid",valid.has(el.dataset.equipSlot));
    });
  } else if (source === "equip") {
    const grid = document.getElementById("inventory-list");
    if (grid) grid.classList.add("drop-valid-grid");
  }
};
window.onInvDragEnd = function(ev) {
  if (ev && ev.currentTarget) ev.currentTarget.classList.remove("dragging");
  _invDragPayload = null;
  document.querySelectorAll(".equip-slot-card").forEach(el => el.classList.remove("drop-valid","drop-over"));
  const grid = document.getElementById("inventory-list");
  if (grid) grid.classList.remove("drop-valid-grid");
};
window.onEquipSlotDragOver = function(ev,slotKey) {
  if (!_invDragPayload) return;
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  if (!snap) return;
  const it = snap.items[_invDragPayload.gearId];
  if (!it) return;
  const valid = getValidSlotsForGear(it);
  if (!valid.includes(slotKey)) return;
  const reqLv = SLOT_UNLOCK_LEVELS[slotKey] || 1;
  if ((snap.level || 1) < reqLv) return;
  ev.preventDefault();
  if (ev.dataTransfer) ev.dataTransfer.dropEffect = "move";
  if (ev.currentTarget) ev.currentTarget.classList.add("drop-over");
};
window.onEquipSlotDragLeave = function(ev) {
  if (ev && ev.currentTarget) ev.currentTarget.classList.remove("drop-over");
};
window.onEquipSlotDrop = function(ev,slotKey) {
  ev.preventDefault();
  if (ev && ev.currentTarget) ev.currentTarget.classList.remove("drop-over");
  let payload = _invDragPayload;
  if (!payload && ev.dataTransfer) {
    try {payload = JSON.parse(ev.dataTransfer.getData("text/plain") || "null");} catch (_) {}
  }
  window.onInvDragEnd();
  if (!payload || !payload.gearId) return;
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.equipGearById) return;
  _newGearIds.delete(payload.gearId);
  const prevKey = _invSelectedKey;
  _invSelectedKey = `gear:${payload.gearId}`;
  rpg.equipGearById(payload.gearId,slotKey);
  const afterSnap = rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  if (afterSnap && afterSnap.equipped && afterSnap.equipped[slotKey] === payload.gearId) _invSelectedKey = `eq:${slotKey}`;
  else if (prevKey) _invSelectedKey = prevKey;
};
window.onInvGridDragOver = function(ev) {
  if (!_invDragPayload || _invDragPayload.source !== "equip") return;
  ev.preventDefault();
  if (ev.dataTransfer) ev.dataTransfer.dropEffect = "move";
};
window.onInvGridDrop = function(ev) {
  ev.preventDefault();
  let payload = _invDragPayload;
  if (!payload && ev.dataTransfer) {
    try {payload = JSON.parse(ev.dataTransfer.getData("text/plain") || "null");} catch (_) {}
  }
  window.onInvDragEnd();
  if (!payload || payload.source !== "equip" || !payload.fromSlot) return;
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.unequipSlot) return;
  _invSelectedKey = `gear:${payload.gearId}`;
  rpg.unequipSlot(payload.fromSlot);
};
function renderHomeHeroEquipmentAndInventory() {
  const equipEl = document.getElementById("player-equip-list");
  const invEl = document.getElementById("inventory-list");
  const bonusBadge = document.getElementById("home-hero-bonus-badge");
  const slotsBadge = document.getElementById("inv-slots-badge");
  const statsStrip = document.getElementById("inv-hero-stats-strip");
  const rpg = window.DimForestRPG;
  if (!equipEl || !invEl || !rpg || !rpg.getStateSnapshot) return;
  const snap = rpg.getStateSnapshot();
  const s = snap.stats;
  const maxSlots = getMaxInventorySlots();
  _invRenderedItems = {};
  const elemSummary = [
    s.frostAtk ? `+${s.frostAtk}❄` : "",
    s.fireAtk ? `+${s.fireAtk}🔥` : "",
    s.holyAtk ? `+${s.holyAtk}✨` : "",
    s.poisonAtk ? `+${s.poisonAtk}☠` : "",
    s.adaptiveAtk ? `+${s.adaptiveAtk}🌈` : ""
  ].filter(Boolean).join("");
  if (bonusBadge) {
    bonusBadge.textContent = `ATK ${s.atk}${elemSummary} · DEF ${s.def} · HP ${snap.hp}/${s.maxHp}`;
  }
  if (window.renderConsumableEquipBar) window.renderConsumableEquipBar();
  if (statsStrip) {
    const passiveRows = [];
    const rKey = snap.race || getCurrentPlayerRace();
    if (RACE_BONUSES[rKey]) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:var(--accent)"><span style="color:var(--accent);font-weight:700">⭐ ${RACE_BONUSES[rKey].label}</span><strong style="color:var(--text)">${RACE_BONUSES[rKey].desc}</strong></div>`);
    }
    if (snap.equipped.mainHand === "dragon_whip") {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#2b6cb0"><span class="rarity-rare" style="display:inline-flex;align-items:center">${renderGearIcon("dragon_whip","🐉","stat-icon-inline")}Dragon Whip</span><strong class="rarity-rare">2× vs dragons</strong></div>`);
    }
    if (s.adaptiveAtk > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#f97316"><span class="rarity-mythic" style="display:inline-flex;align-items:center">🌈 Adaptive Element</span><strong class="rarity-mythic">+${s.adaptiveAtk} (Weakest Elem)</strong></div>`);
    }
    if (s.dodgeChance > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#8b4eb8"><span class="rarity-epic" style="display:inline-flex;align-items:center">${renderGearIcon("goblin_lords_helm","👑","stat-icon-inline")}Dodge</span><strong class="rarity-epic">${Math.round(s.dodgeChance * 100)}%</strong></div>`);
    }
    if (s.crownGainPct > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#8b4eb8"><span class="rarity-epic" style="display:inline-flex;align-items:center">${renderGearIcon("goblin_lords_boots","🥾","stat-icon-inline")}Crown Gain</span><strong class="rarity-epic">+${s.crownGainPct}%</strong></div>`);
    }
    if (s.doubleAttackChance > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#8b4eb8"><span class="rarity-epic" style="display:inline-flex;align-items:center">${renderGearIcon("thornbarks_sword","🗡️","stat-icon-inline")}Double Attack</span><strong class="rarity-epic">${Math.round(s.doubleAttackChance * 100)}%</strong></div>`);
    }
    if (s.critChance > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#eab308"><span class="rarity-legendary" style="display:inline-flex;align-items:center">💥 Crit Chance (1.75×)</span><strong class="rarity-legendary">${Math.round(s.critChance * 100)}%</strong></div>`);
    }
    if (s.fullBlockChance > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#8b4eb8"><span class="rarity-epic" style="display:inline-flex;align-items:center">${renderGearIcon("thornbarks_shield","🛡️","stat-icon-inline")}Phys block</span><strong class="rarity-epic">${Math.round(Math.min(0.65,s.fullBlockChance) * 1000) / 10}%</strong></div>`);
    }
    if (s.lifestealChance > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#8b4eb8"><span class="rarity-epic" style="display:inline-flex;align-items:center">${renderGearIcon("vulture_chestplate","🦺","stat-icon-inline")}Lifesteal</span><strong class="rarity-epic">${Math.round(s.lifestealChance * 100)}% · +${s.lifestealAmt} HP</strong></div>`);
    }
    if (s.stunChance > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#8b4eb8"><span class="rarity-epic" style="display:inline-flex;align-items:center">${renderGearIcon("skull_of_bones","💀","stat-icon-inline")}Counter Stun</span><strong class="rarity-epic">${Math.round(s.stunChance * 100)}% · 1t</strong></div>`);
    }
    if (s.poisonResistPct > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#4d7c0f"><span class="rarity-uncommon" style="display:inline-flex;align-items:center">${renderGearIcon("serpent_chest","🐍","stat-icon-inline")}Poison/Dark Resist</span><strong class="rarity-uncommon">-${s.poisonResistPct}%</strong></div>`);
    }
    if (s.frostSetActive) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#49a838"><span class="rarity-set">❄️ Frostbound Set (3/3)</span><strong class="rarity-set">+20% Frost dmg</strong></div>`);
    }
    if (s.fireSetActive) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#49a838"><span class="rarity-set">🔥 Emberbrand Set (3/3)</span><strong class="rarity-set">+20% Fire dmg</strong></div>`);
    }
    if (s.bloodHunger2Active) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#49a838"><span class="rarity-set">🩸 ${formatItemNameHtml("Blood Hunger")} (${s.bloodHungerSetCount}/4)</span><strong class="rarity-set">+10% PvP dmg${s.bloodHunger4Active ? " · +20% Crowns · +100% XP" : ""}</strong></div>`);
    }
    if ((s.masteryPts || 0) > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#eab308"><span class="rarity-legendary">⚔️🛡️❤️ Paragon Mastery (${s.masteryPts}/10)</span><strong class="rarity-legendary">+${s.masteryPts} ATK · +${s.masteryPts} DEF · +${s.masteryPts * 5} HP</strong></div>`);
    }
    if ((snap.blockCharges || 0) > 0) {
      passiveRows.push(`<div class="inv-stat-box" style="grid-column:1/-1;border-color:#2b6cb0"><span class="rarity-rare" style="display:inline-flex;align-items:center">${renderGearIcon("block_potion","🧪","stat-icon-inline")}Block Potion</span><strong class="rarity-rare">${snap.blockCharges} left</strong></div>`);
    }
    statsStrip.innerHTML = `
 <div class="inv-stat-box"><span class="muted">Level</span><strong>${snap.level}</strong></div>
 <div class="inv-stat-box"><span class="muted">Health</span><strong>${snap.hp} / ${s.maxHp}</strong></div>
 <div class="inv-stat-box"><span class="muted">Attack</span><strong>${formatAtkRange(s.atk)}${elemSummary ? ` ${elemSummary}` : ""}</strong></div>
 <div class="inv-stat-box"><span class="muted">Defense</span><strong>${s.def} <span class="muted">· ${calcDefPct(s.def)}% DR</span></strong></div>
 ${s.elemBlockChance > 0 ? `<div class="inv-stat-box" style="grid-column:1/-1;border-color:#2b6cb0"><span class="rarity-rare">✨ Elem block</span><strong class="rarity-rare">${Math.round(Math.min(0.65,s.elemBlockChance) * 1000) / 10}%</strong></div>` : ""}
 ${passiveRows.join("")}
 `;
  }
  const usedSlots = getInventorySlotCount(snap);
  if (slotsBadge) {
    slotsBadge.textContent = `${usedSlots} / ${maxSlots} Slots`;
    slotsBadge.className = "badge " + (usedSlots >= maxSlots ? "off" : "set");
  }
  syncFullInventoryWarning(snap);
  const slots = [
    {key: "shoulder",label: "Shoulder",area: "area-shoulder",reqLevel: 10 },
    {key: "head",label: "Helm",area: "area-helm",reqLevel: 1 },
    {key: "necklace",label: "Necklace",area: "area-necklace",reqLevel: 15 },
    {key: "mainHand",label: "Main Hand",area: "area-main",reqLevel: 1 },
    {key: "chest",label: "Chest",area: "area-chest",reqLevel: 1 },
    {key: "offHand",label: "Off Hand",area: "area-off",reqLevel: 1 },
    {key: "gloves",label: "Gloves",area: "area-gloves",reqLevel: 1 },
    {key: "feet",label: "Boots",area: "area-boots",reqLevel: 1 }
  ];
  const mainItem = snap.equipped.mainHand ? snap.items[snap.equipped.mainHand] : null;
  const offBlockedBy2H = !!(mainItem && mainItem.twoHanded);
  equipEl.innerHTML = slots.map(sl => {
      const isLocked = (snap.level || 1) < (sl.reqLevel || 1);
      const is2HBlocked = sl.key === "offHand" && offBlockedBy2H;
      const id = isLocked || is2HBlocked ? null : snap.equipped[sl.key];
      const it = id ? snap.items[id] : null;
      const rCls = it && it.rarity ? `rarity-${it.rarity}` : "";
      const entryKey = `eq:${sl.key}`;
      if (it) {
        _invRenderedItems[entryKey] = {kind: "equipped",slotKey: sl.key,item: it,rarity: it.rarity };
      }
      const compactStats = it ? buildGearCompactText(it) : "";
      const specialNote = it && it.bonusNote ? it.bonusNote : "";
      const isSel = _invSelectedKey === entryKey;
      return `
 <div class="equip-slot-card ${sl.area} ${it ? "filled" : ""} ${isLocked ? "locked" : ""} ${is2HBlocked ? "two-handed-blocked" : ""} ${isSel ? "selected" : ""}"
 data-equip-slot="${sl.key}"
 ${it ? (isTouchInventoryUi() ? `data-inv-key="${entryKey}" onclick="onInvSlotClick('${entryKey}')"` : `data-inv-key="${entryKey}" draggable="true" ondragstart="onInvDragStart(event, 'equip', '${it.id}', '${sl.key}')" ondragend="onInvDragEnd(event)" onclick="onInvSlotClick('${entryKey}')" ondblclick="DimForestRPG.unequipSlot('${sl.key}')" onmouseenter="onInvSlotHover('${entryKey}', event)" onmousemove="onInvSlotMove(event)" onmouseleave="onInvSlotLeave()"`) : (isLocked ? `onclick="triggerItemIconShake('${sl.key}');showDashMsg('${sl.label} slot unlocks at Hero Level ${sl.reqLevel}.', 'error')"` : (is2HBlocked ? `onclick="triggerItemIconShake('${sl.key}');showDashMsg('Off Hand is occupied by your two-handed weapon.', 'error')"` : ""))}
 ${!isLocked ? `ondragover="onEquipSlotDragOver(event, '${sl.key}')" ondragleave="onEquipSlotDragLeave(event)" ondrop="onEquipSlotDrop(event, '${sl.key}')"` : ""}>
 <span class="slot-label">${sl.label}</span>
 <div class="slot-icon-box">${isLocked ? `<span style="font-size:1rem">🔒</span>` : (is2HBlocked ? `<span style="color:#fde047;font-size:0.78rem;font-weight:800">2H</span>` : (it ? renderGearIcon(it) : `<span style="color:#3a404f;font-size:0.75rem">∅</span>`))}</div>
 <span class="slot-item-name ${rCls}">${isLocked ? `<span class="muted">Lv.${sl.reqLevel}</span>` : (is2HBlocked ? `<span class="rarity-legendary" style="font-size:0.65rem">Occupied (2H)</span>` : (it ? formatItemNameHtml(it.name) : `<span class="muted">Empty</span>`))}</span>
 ${compactStats ? `<span class="slot-mini-stats">${compactStats}</span>` : ""}
 ${specialNote ? `<span class="slot-special-note">${specialNote}</span>` : ""}
 </div>
 `;
  }).join("");
  const gridEntries = [];
  const equippedIds = new Set(Object.values(snap.equipped).filter(Boolean));
  snap.ownedGear.forEach(id => {
      if (equippedIds.has(id)) return;
      const it = snap.items[id];
      if (!it) return;
      const key = `gear:${id}`;
      _invRenderedItems[key] = {kind: "gear",item: it,rarity: it.rarity };
      gridEntries.push({
          key,
          draggable: true,
          gearId: id,
          icon: renderGearIcon(it),
          rarity: it.rarity || "common",
          qty: 0,
          isNew: _newGearIds.has(id),
          tag: it.slot === "weapon" ? "WPN" : (SLOT_LABELS[it.slot] || "").slice(0,4).toUpperCase()
      });
  });
  const scrapItems = [];
  const overflowScrap = [];
  let totalScrapQty = 0;
  let totalScrapVal = 0;
  Object.entries(WORLD_BAG_CATALOG).forEach(([bagKey,meta]) => {
      const qty = snap.inventory[bagKey] || 0;
      if (qty <= 0) return;
      if (isRelicBagKey(bagKey)) return;
      if (["white_gem","blue_crystal","black_orb"].includes(bagKey)) return;
      if (isScrapBagKey(bagKey)) {
        if (scrapItems.length < SCRAP_BAG_MAX_SLOTS) {
          scrapItems.push({bagKey,meta,qty });
          totalScrapQty += qty;
          totalScrapVal += qty * (meta.sellPrice || 0);
        } else {
          overflowScrap.push({bagKey,meta,qty });
        }
        return;
      }
      const key = `bag:${bagKey}`;
      const isCraftMat = CRAFT_MAT_BAG_KEYS.has(bagKey);
      const tileRarity = BLACK_BG_BAG_KEYS.has(bagKey) ? "black-bg" : (isCraftMat ? "mat" : (meta.rarity || "common"));
      _invRenderedItems[key] = {kind: "bag",bagKey,meta,qty,rarity: meta.rarity };
      gridEntries.push({
          key,
          draggable: false,
          icon: renderGearIcon(bagKey,meta.icon),
          rarity: tileRarity,
          qty,
          isNew: false,
          tag: isCraftMat ? "MAT" : ""
      });
  });
  if (totalScrapQty > 0) {
    const key = "scrap_bag";
    _invRenderedItems[key] = {kind: "scrap_bag",scrapItems,totalScrapQty,totalScrapVal,slotsUsed: scrapItems.length,maxSlots: SCRAP_BAG_MAX_SLOTS,rarity: "scrap" };
    gridEntries.push({
        key,
        draggable: false,
        icon: "🎒",
        rarity: "scrap-bag",
        qty: totalScrapQty,
        isNew: false,
        tag: `${scrapItems.length}/${SCRAP_BAG_MAX_SLOTS}`
    });
  }
  overflowScrap.forEach(s => {
      const key = `bag:${s.bagKey}`;
      _invRenderedItems[key] = {kind: "bag",bagKey: s.bagKey,meta: s.meta,qty: s.qty,rarity: "scrap" };
      gridEntries.push({
          key,
          draggable: false,
          icon: renderGearIcon(s.bagKey,s.meta.icon),
          rarity: "scrap",
          qty: s.qty,
          isNew: false,
          tag: "SCRAP"
      });
  });
  const _gemKeys = ["white_gem","blue_crystal","black_orb"];
  const _gemItems = _gemKeys.map(gk => {
      const gq = Number((snap.inventory && snap.inventory[gk]) || 0);
      return {key: gk, meta: WORLD_BAG_CATALOG[gk] || {name: gk, icon: "💎"}, qty: gq};
  }).filter(x => x.qty > 0);
  const _totalGemQty = _gemItems.reduce((a,b) => a + b.qty, 0);
  if (_totalGemQty > 0) {
    const key = "gem_pouch";
    _invRenderedItems[key] = {kind: "gem_pouch", gemItems: _gemItems, totalGemQty: _totalGemQty, slotsUsed: _gemItems.length, maxSlots: 5, rarity: "rare"};
    gridEntries.push({
        key,
        draggable: false,
        icon: "💎",
        rarity: "rare",
        qty: _totalGemQty,
        isNew: false,
        tag: "GEMS"
    });
  }
  if (lastDashboard && Array.isArray(lastDashboard.inventory)) {
    lastDashboard.inventory.forEach(i => {
        const key = `sb:${i.item_id}`;
        _invRenderedItems[key] = {kind: "sb",sbItem: i,rarity: "common" };
        gridEntries.push({
            key,
            draggable: false,
            icon: getItemIcon(i.item_id,i.slot),
            rarity: "common",
            qty: i.quantity || 1,
            isNew: false,
            tag: ""
        });
    });
  }
  invEl.setAttribute("ondragover","onInvGridDragOver(event)");
  invEl.setAttribute("ondrop","onInvGridDrop(event)");
  const totalCells = Math.max(maxSlots,gridEntries.length);
  let cellsHtml = "";
  for (let idx = 0;idx < totalCells;idx++) {
    const cell = gridEntries[idx];
    if (!cell) {
      cellsHtml += `<div class="inv-slot empty" aria-label="Empty inventory slot"></div>`;
    } else {
      const isSel = _invSelectedKey === cell.key;
      const touchUi = isTouchInventoryUi();
      const dragAttrs = (!touchUi && cell.draggable)
      ? `draggable="true" ondragstart="onInvDragStart(event, 'grid', '${cell.gearId}', null)" ondragend="onInvDragEnd(event)" ondblclick="DimForestRPG.equipGearById('${cell.gearId}')"`
      : ((!touchUi && cell.key && cell.key.startsWith("bag:")) ? `ondblclick="onBagSlotDblClick('${cell.key}', '${cell.key.slice(4)}')"` : "");
      const hoverAttrs = touchUi
      ? ""
      : `onmouseenter="onInvSlotHover('${cell.key}', event)" onmousemove="onInvSlotMove(event)" onmouseleave="onInvSlotLeave()"`;
      cellsHtml += `
 <div class="inv-slot filled r-${cell.rarity} ${isSel ? "selected" : ""}"
 data-inv-key="${cell.key}"
 ${dragAttrs}
 onclick="onInvSlotClick('${cell.key}')"
 ${hoverAttrs}>
 ${cell.isNew ? `<span class="inv-slot-new">NEW</span>` : ""}
 <span class="inv-slot-icon">${cell.icon}</span>
 ${cell.tag ? `<span class="inv-slot-tag">${cell.tag}</span>` : ""}
 ${cell.qty > 1 ? `<span class="inv-slot-qty">×${cell.qty}</span>` : ""}
 </div>
 `;
    }
  }
  invEl.innerHTML = cellsHtml;
  const relicEl = document.getElementById("relic-inventory-list");
  const relicBadge = document.getElementById("inv-relics-badge");
  if (relicEl) {
    const relicTierTags = {
      relic_hydra_fang_totem: "T4",
      relic_mirebound_crest: "T4",
      relic_spectral_eye: "T4",
      relic_sunken_vein_crystal: "T4",
      relic_cursed_war_ankh: "T5",
      relic_pharaoh_aegis_seal: "T5",
      relic_sandglass_relic: "T5",
      relic_gilded_scarab_key: "T5",
      relic_molten_warcore: "T6",
      relic_cinderplate_heart: "T6",
      relic_emberseer_prism: "T6",
      relic_magma_forge_ingot: "T6",
      relic_venomcrown_signet: "T7",
      relic_gilded_halo_crest: "T8",
      relic_volcanic_sovereign_seal: "T9",
      relic_pyre_dominion_core: "T10"
    };
    const allRelicKeys = Object.keys(WORLD_BAG_CATALOG).filter(k => isRelicBagKey(k));
    const relicEntries = [];
    let totalRelicCount = 0;
    allRelicKeys.forEach(bagKey => {
      const qty = Number((snap.inventory && snap.inventory[bagKey]) || 0);
      if (qty <= 0) return;
      totalRelicCount += qty;
      const meta = WORLD_BAG_CATALOG[bagKey];
      if (!meta) return;
      const key = `bag:${bagKey}`;
      _invRenderedItems[key] = {kind: "bag",bagKey,meta,qty,rarity: meta.rarity || "epic" };
      relicEntries.push({
        key,
        bagKey,
        icon: renderGearIcon(bagKey,meta.icon),
        rarity: meta.rarity || "epic",
        qty,
        tag: relicTierTags[bagKey] || "RELIC"
      });
    });
    if (relicBadge) {
      relicBadge.className = "badge " + (relicEntries.length > 0 ? "on" : "set");
      relicBadge.textContent = totalRelicCount > relicEntries.length
        ? `${relicEntries.length} / ${allRelicKeys.length} · ${totalRelicCount} total`
        : `${relicEntries.length} / ${allRelicKeys.length}`;
    }
    const relicSlotsCount = Math.max(allRelicKeys.length,relicEntries.length);
    const touchUi = isTouchInventoryUi();
    let relicHtml = "";
    for (let rIdx = 0;rIdx < relicSlotsCount;rIdx++) {
      const cell = relicEntries[rIdx];
      if (!cell) {
        relicHtml += `<div class="inv-slot empty" aria-label="Empty relic slot"></div>`;
      } else {
        const isSel = _invSelectedKey === cell.key;
        const hoverAttrs = touchUi
          ? ""
          : `onmouseenter="onInvSlotHover('${cell.key}', event)" onmousemove="onInvSlotMove(event)" onmouseleave="onInvSlotLeave()"`;
        relicHtml += `
 <div class="inv-slot filled r-${cell.rarity} ${isSel ? "selected" : ""}"
 data-inv-key="${cell.key}"
 onclick="onInvSlotClick('${cell.key}')"
 ${hoverAttrs}>
 <span class="inv-slot-icon">${cell.icon}</span>
 <span class="inv-slot-tag">${cell.tag}</span>
 ${cell.qty > 1 ? `<span class="inv-slot-qty">×${cell.qty}</span>` : ""}
 </div>`;
      }
    }
    relicEl.innerHTML = relicHtml;
  }
  if (_invSelectedKey && !_invRenderedItems[_invSelectedKey]) {
    _invSelectedKey = null;
  }
  renderInspectorEntry(_invSelectedKey);
  if (currentTab === "market") renderMarketTab();
}
function getHeroCrownGainPct() {
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.getStateSnapshot) return 0;
  const s = rpg.getStateSnapshot().stats || {};
  return s.crownGainPct || 0;
}
window.getHeroCrownGainPct = getHeroCrownGainPct;
function getHumanCrownBonusPct() {
  return getCurrentPlayerRace() === "human" ? 1 : 0;
}
function calcCrownGainBonus(baseAmount,isMarket = false) {
  if (!baseAmount || baseAmount <= 0) return 0;
  const bootsPct = isMarket ? 0 : getHeroCrownGainPct();
  const racePct = getHumanCrownBonusPct();
  const totalPct = bootsPct + racePct;
  if (!totalPct) return 0;
  return Math.round(baseAmount * (totalPct / 100) * 100) / 100;
}
function getHalfCrownCarry() {
  try {
    return parseFloat(localStorage.getItem("pr_crown_frac_" + (currentPlayerId || "guest")) || "0") || 0;
  } catch (_) {return 0;}
}
function setHalfCrownCarry(val) {
  try {
    localStorage.setItem("pr_crown_frac_" + (currentPlayerId || "guest"),String(Math.round(val * 100) / 100));
  } catch (_) {}
}
async function awardPlayerCrowns(amount,opts = {}) {
  if (!amount || amount <= 0) return 0;
  const isMarket = !!opts.isMarket;
  const skipBonuses = !!opts.skipBonuses;
  const bonus = skipBonuses ? 0 : calcCrownGainBonus(amount,isMarket);
  const rawTotal = amount + bonus;
  const prevCarry = getHalfCrownCarry();
  const combined = rawTotal + prevCarry;
  const wholeCrowns = Math.floor(combined + 1e-9);
  const rem = Math.max(0,Math.round((combined - wholeCrowns) * 100) / 100);
  setHalfCrownCarry(rem);
  if (wholeCrowns > 0) {
    let grantAmt = wholeCrowns;
    if (lastDashboard && lastDashboard.player) {
      const curC = clampCrowns(lastDashboard.player.crowns || 0);
      const nextC = clampCrowns(curC + wholeCrowns);
      grantAmt = Math.max(0,nextC - curC);
      lastDashboard.player.crowns = nextC;
      document.getElementById("d-crowns").textContent = nextC.toLocaleString();
    }
    if (currentPlayerId && grantAmt > 0) {
      try {
        await sb.rpc("grant_crowns",{p_player_id: currentPlayerId,p_amount: grantAmt });
      } catch (_) {}
    }
  }
  return {total: rawTotal,whole: wholeCrowns,bonus,carry: rem };
}
window.awardPlayerCrowns = awardPlayerCrowns;
async function onOpenCrownPouch() {
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.consumeWorldItem) return;
  if (!rpg.consumeWorldItem("pouch_of_crowns",1)) return;
  const res = await awardPlayerCrowns(50,{isMarket: false });
  showDashMsg(`Opened Pouch of Crowns for +${res.whole} ♛${res.bonus ? ` (+${res.bonus} boots bonus)` : ""}!`,"success");
  renderHomeHeroEquipmentAndInventory();
}
window.onOpenCrownPouch = onOpenCrownPouch;
async function onSellWorldItem(itemKey,qty,isGear = false) {
  const rpg = window.DimForestRPG;
  if (!rpg) return;
  if (isGear) {
    const snap = rpg.getStateSnapshot();
    const it = snap.items[itemKey];
    if (!it) return;
    const equippedIds = new Set(Object.values(snap.equipped).filter(Boolean));
    if (equippedIds.has(itemKey)) {
      return showDashMsg(`Unequip ${it.name} before selling it.`,"error");
    }
    if (!rpg.removeOwnedGear || !rpg.removeOwnedGear(itemKey)) return;
    const price = it.sellPrice || 25;
    await awardPlayerCrowns(price,{isMarket: true });
    showDashMsg(`Sold ${it.name} for ${price} ♛!`,"success");
    renderMarketTab();
    return;
  }
  const meta = WORLD_BAG_CATALOG[itemKey];
  if (!meta || meta.unsellable || !rpg.consumeWorldItem) return;
  const removed = rpg.consumeWorldItem(itemKey,qty);
  if (!removed) return;
  const earned = Math.round(removed * meta.sellPrice * 100) / 100;
  const res = await awardPlayerCrowns(earned,{isMarket: true });
  const carryNote = res.carry > 0 ? ` (${res.carry} ♛ saved toward next crown)` : "";
  showDashMsg(`Sold ${removed}x ${meta.name} for ${earned} ♛${carryNote}`,"success");
  renderMarketTab();
}
window.onSellWorldItem = onSellWorldItem;
async function onBuyBiggerBag() {
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  if ((snap && snap.biggerBagOwned) || backpackExtraSlots >= BIGGER_BAG_EXTRA_SLOTS) {
    return showDashMsg("You already own the Bigger Bag (40 slots).","error");
  }
  const curCrowns = (lastDashboard && lastDashboard.player && lastDashboard.player.crowns) || 0;
  if (curCrowns < BIGGER_BAG_COST) {
    return showDashMsg(`Need ${BIGGER_BAG_COST} ♛ to buy the Bigger Bag (you have ${curCrowns} ♛).`,"error");
  }
  const btn = document.getElementById("btn-buy-bigger-bag");
  if (btn) btn.disabled = true;
  try {
    let serverOk = false;
    if (currentPlayerId) {
      try {
        const {data,error } = await sb.rpc("buy_bigger_bag",{p_player_id: currentPlayerId });
        if (!error && data && !data.error) {
          serverOk = true;
          if (lastDashboard && lastDashboard.player && typeof data.crowns === "number") {
            lastDashboard.player.crowns = data.crowns;
            lastDashboard.player.bigger_bag = true;
          }
        } else if (error && /buy_bigger_bag|function/i.test(error.message || "")) {
          const {error: gErr } = await sb.rpc("grant_crowns",{p_player_id: currentPlayerId,p_amount: -BIGGER_BAG_COST });
          if (!gErr) {
            serverOk = true;
            if (lastDashboard && lastDashboard.player) {
              lastDashboard.player.crowns = Math.max(0,(lastDashboard.player.crowns || 0) - BIGGER_BAG_COST);
            }
          }
        } else if (error) {
          return showDashMsg(error.message,"error");
        } else if (data && data.error) {
          return showDashMsg(data.error,"error");
        }
      } catch (e) {
        return showDashMsg(e.message || "Could not purchase Bigger Bag.","error");
      }
    } else {
      serverOk = true;
    }
    if (!serverOk) return showDashMsg("Could not purchase Bigger Bag.","error");
    setBackpackExtraSlots(BIGGER_BAG_EXTRA_SLOTS);
    if (rpg && rpg.unlockBiggerBag) rpg.unlockBiggerBag(false);
    if (lastDashboard && lastDashboard.player) {
      document.getElementById("d-crowns").textContent = lastDashboard.player.crowns;
    }
    showDashMsg(`🎒 Purchased Bigger Bag! Inventory space increased to ${getMaxInventorySlots()} slots.`,"success");
    renderHomeHeroEquipmentAndInventory();
    renderMarketTab();
  } finally {
    if (btn) btn.disabled = false;
  }
}
window.onBuyBiggerBag = onBuyBiggerBag;
function renderMarketBagUpgrades() {
  const bagEl = document.getElementById("market-bag-upgrades");
  if (!bagEl) return;
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  const owned = !!(snap && snap.biggerBagOwned) || backpackExtraSlots >= BIGGER_BAG_EXTRA_SLOTS;
  const curCrowns = (lastDashboard && lastDashboard.player && lastDashboard.player.crowns) || 0;
  bagEl.innerHTML = `
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px">
 <span class="item-icon">🎒</span>
 <div><strong class="rarity-rare">Bigger Bag</strong> <span class="muted">25 → 40 slots</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:7px">
 ${owned
    ? `<span class="badge on">OWNED</span>`
    : `<span style="color:var(--accent);font-weight:700">${BIGGER_BAG_COST} ♛</span>
 <button type="button" id="btn-buy-bigger-bag" onclick="onBuyBiggerBag()" ${curCrowns < BIGGER_BAG_COST ? "disabled" : ""}>Buy</button>`}
 </div>
 </div>
 `;
}
function renderMarketPotionsAndMercs() {
  const p = (lastDashboard && lastDashboard.player) || {};
  const curCrowns = p.crowns || 0;
  const potEl = document.getElementById("market-potions-list");
  if (potEl) {
    const bt = getBloodTurnState();
    potEl.innerHTML = `
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px">
 <span class="item-icon">🧴</span>
 <div><strong class="rarity-uncommon">Medium Potion</strong> <span class="muted">50% HP</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:7px">
 <span style="color:var(--accent);font-weight:700">100 ♛</span>
 <button type="button" onclick="onBuyMarketPotion('medium_potion')" ${curCrowns < 100 ? "disabled" : ""}>Buy</button>
 </div>
 </div>
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px">
 <span class="item-icon">${renderGearIcon("antidote_potion","🧪")}</span>
 <div><strong class="rarity-uncommon">Antidote Potion</strong> <span class="muted">Thick goo, cures poison</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:7px">
 <span style="color:var(--accent);font-weight:700">500 ♛</span>
 <button type="button" onclick="onBuyMarketPotion('antidote_potion')" ${curCrowns < 500 ? "disabled" : ""}>Buy</button>
 </div>
 </div>
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px">
 <span class="item-icon">${renderGearIcon("turn_potion","⏳")}</span>
 <div><strong class="rarity-rare">Turn Potion</strong> <span class="muted">+20 Turns</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:7px">
 <span style="color:var(--accent);font-weight:700">1,000 ♛</span>
 <button type="button" onclick="onBuyMarketPotion('turn_potion')" ${curCrowns < 1000 ? "disabled" : ""}>Buy</button>
 </div>
 </div>
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px">
 <span class="item-icon">🩸</span>
 <div><strong class="rarity-rare">Blood Turn Potion</strong> <span class="muted">+5 Blood Turns</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:7px">
 <span style="color:var(--accent);font-weight:700">2,500 ♛</span>
 <button type="button" onclick="onBuyMarketPotion('blood_turn_potion')" ${curCrowns < 2500 ? "disabled" : ""}>Buy</button>
 </div>
 </div>
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px">
 <span class="item-icon">🧪</span>
 <div><strong class="rarity-rare">Attack Potion</strong> <span class="muted">+50% ATK · 11 BT · 2h</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:7px">
 <span style="color:var(--accent);font-weight:700">10,000 ♛</span>
 <button type="button" onclick="onBuyMarketPotion('pvp_potion')" ${curCrowns < 10000 ? "disabled" : ""}>${bt.potActive ? "Refresh" : "Drink"}</button>
 </div>
 </div>
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px">
 <span class="item-icon">🫥</span>
 <div><strong class="rarity-epic">Hidey Potion</strong> <span class="muted">No PvP · 5h</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:7px">
 <span style="color:var(--accent);font-weight:700">5,000 ♛</span>
 <button type="button" onclick="onBuyMarketPotion('hidey_potion')" ${curCrowns < 5000 ? "disabled" : ""}>Drink</button>
 </div>
 </div>
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px">
 <span class="item-icon">📘</span>
 <div><strong class="rarity-legendary">Tome of New Beginnings</strong> <span class="muted">Reset Class &amp; Talents</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:7px">
 <span style="color:var(--accent);font-weight:700">20,000 ♛</span>
 <button type="button" onclick="onBuyMarketPotion('tome_of_new_beginnings')" ${curCrowns < 20000 ? "disabled" : ""}>Buy</button>
 </div>
 </div>
 `;
  }
  const mercEl = document.getElementById("market-mercenaries-list");
  if (mercEl) {
    const ms = getDailyMercState();
    const defLeft = Math.max(0,5 - (ms.defBought || 0));
    const strLeft = Math.max(0,5 - (ms.strBought || 0));
    mercEl.innerHTML = `
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px">
 <span class="item-icon">🛡️</span>
 <div><strong>Def Mercenary</strong> <span class="badge ${defLeft > 0 ? "set" : "off"}">${defLeft}/5</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:7px">
 <span style="color:var(--accent);font-weight:700">300 ♛</span>
 <button type="button" onclick="onBuyMercenary('defense')" ${defLeft <= 0 || curCrowns < 300 ? "disabled" : ""}>Hire</button>
 </div>
 </div>
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px">
 <span class="item-icon">⚔️</span>
 <div><strong>Str Mercenary</strong> <span class="badge ${strLeft > 0 ? "set" : "off"}">${strLeft}/5</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:7px">
 <span style="color:var(--accent);font-weight:700">300 ♛</span>
 <button type="button" onclick="onBuyMercenary('strength')" ${strLeft <= 0 || curCrowns < 300 ? "disabled" : ""}>Hire</button>
 </div>
 </div>
 `;
  }
}
const ARMY_GEAR_CATALOG = [
  {id: "army_t1_weapon",tier: 1,kind: "str",price: 100,sellPrice: 75,bonus: 2,statDesc: "+2 STR · +0.01% crit",names: {human: "Iron Sword",orc: "Iron Sword",elf: "Iron Sword"} },
  {id: "army_t2_weapon",tier: 2,kind: "str",price: 400,sellPrice: 300,bonus: 4,statDesc: "+4 STR · +0.02% crit",names: {human: "Steel Sword",orc: "Steel Axe",elf: "Steel Blade"} },
  {id: "army_t3_weapon",tier: 3,kind: "str",price: 1000,sellPrice: 750,bonus: 6,statDesc: "+6 STR · +0.03% crit",names: {human: "Longsword",orc: "Big Axe",elf: "Scimitar"} },
  {id: "army_t4_weapon",tier: 4,kind: "str",price: 2400,sellPrice: 1800,bonus: 7,statDesc: "+7 STR · +0.09% crit",names: {human: "Ball & Chain",orc: "Giant Maul",elf: "Halberd"} },
  {id: "army_t5_weapon",tier: 5,kind: "str",price: 5600,sellPrice: 4200,bonus: 10,statDesc: "+10 STR · +0.09% crit",names: {human: "Zweihander",orc: "Spiked Greatclub",elf: "Onyx Glaives"} },
  {id: "army_t1_shield",tier: 1,kind: "def",price: 100,sellPrice: 75,bonus: 2,statDesc: "+2 DEF · +0.01% block",names: {human: "Iron Shield",orc: "Iron Shield",elf: "Iron Shield"} },
  {id: "army_t2_shield",tier: 2,kind: "def",price: 400,sellPrice: 300,bonus: 4,statDesc: "+4 DEF · +0.02% block",names: {human: "Steel Shield",orc: "Steel Chains",elf: "Long Shield"} },
  {id: "army_t3_shield",tier: 3,kind: "def",price: 1000,sellPrice: 750,bonus: 5,statDesc: "+5 DEF · +0.02% blk · +0.01% ref",names: {human: "Mithril Wall",orc: "Bulwark",elf: "Elven Shield"} },
  {id: "army_t4_shield",tier: 4,kind: "def",price: 2400,sellPrice: 1800,bonus: 6,statDesc: "+6 DEF · +0.03% blk · +0.02% ref",names: {human: "Obsidian Block",orc: "Spiked Gauntlet",elf: "Master Shield"} },
  {id: "army_t5_shield",tier: 5,kind: "def",price: 5600,sellPrice: 4200,bonus: 7,statDesc: "+7 DEF · +0.04% blk · +0.025% ref",names: {human: "Onyx Armshield",orc: "Blood-Infused Gauntlet",elf: "Golden Shield"} },
  {id: "army_t1_scry",tier: 1,kind: "scry",price: 75,sellPrice: 56,bonus: 1,statDesc: "+1 Scry · +1 HP · +0.01% gem",names: {human: "Tattered Scrolls",orc: "Old Teeth",elf: "Magic Soil"} },
  {id: "army_t2_scry",tier: 2,kind: "scry",price: 250,sellPrice: 188,bonus: 2,statDesc: "+2 Scry · +2 HP · +0.01% gem",names: {human: "Book of Knowledge",orc: "Preserved Teeth",elf: "Preserved Root"} },
  {id: "army_t3_scry",tier: 3,kind: "scry",price: 600,sellPrice: 450,bonus: 3,statDesc: "+3 Scry · +4 HP · +0.01% gem",names: {human: "Divine Tablet",orc: "Prisoner's Teeth",elf: "Angelic Bark"} }
];
function getArmyGearRaceName(item,race) {
  const r = ["human","elf","orc"].includes(race) ? race : getCurrentPlayerRace();
  return (item.names && item.names[r]) || (item.names && item.names.human) || item.id;
}
function getPlayerArmyGearCounts(p) {
  const pl = p || (lastDashboard && lastDashboard.player) || {};
  const ex = getLocalBaseExtras();
  const lg = ex.armyGear || {};
  const pick = (srvVal,locVal) => (typeof srvVal === "number" ? Math.max(0,srvVal) : Math.max(0,Number(locVal || 0)));
  const t1Sw = pick(pl.army_swords,lg.t1Sw);
  const t2Sw = pick(pl.army_t2_swords,lg.t2Sw);
  const t3Sw = pick(pl.army_t3_swords,lg.t3Sw);
  const t4Sw = pick(pl.army_t4_swords,lg.t4Sw);
  const t5Sw = pick(pl.army_t5_swords,lg.t5Sw);
  const t1Sh = pick(pl.army_shields,lg.t1Sh);
  const t2Sh = pick(pl.army_t2_shields,lg.t2Sh);
  const t3Sh = pick(pl.army_t3_shields,lg.t3Sh);
  const t4Sh = pick(pl.army_t4_shields,lg.t4Sh);
  const t5Sh = pick(pl.army_t5_shields,lg.t5Sh);
  const t1Sc = pick(pl.army_t1_scry,lg.t1Sc);
  const t2Sc = pick(pl.army_t2_scry,lg.t2Sc);
  const t3Sc = pick(pl.army_t3_scry,lg.t3Sc);
  const strEq = calcEquippedArmyGear(pl.strength_units || 0,t1Sw,t2Sw,t3Sw,t4Sw,t5Sw,"str");
  const defEq = calcEquippedArmyGear(pl.defense_units || 0,t1Sh,t2Sh,t3Sh,t4Sh,t5Sh,"def");
  const scryEq = calcEquippedArmyGear(pl.scry_units || 0,t1Sc,t2Sc,t3Sc,0,0,"scry");
  return {t1Sw,t2Sw,t3Sw,t4Sw,t5Sw,t1Sh,t2Sh,t3Sh,t4Sh,t5Sh,t1Sc,t2Sc,t3Sc,strEq,defEq,scryEq };
}
window.getPlayerArmyGearCounts = getPlayerArmyGearCounts;
function _syncArmyGearRespToPlayer(p,data) {
  const ex = getLocalBaseExtras();
  ex.armyGear = ex.armyGear || {};
  const pairs = [
    ["army_swords","t1Sw"],["army_t2_swords","t2Sw"],["army_t3_swords","t3Sw"],["army_t4_swords","t4Sw"],["army_t5_swords","t5Sw"],
    ["army_shields","t1Sh"],["army_t2_shields","t2Sh"],["army_t3_shields","t3Sh"],["army_t4_shields","t4Sh"],["army_t5_shields","t5Sh"],
    ["army_t1_scry","t1Sc"],["army_t2_scry","t2Sc"],["army_t3_scry","t3Sc"]
  ];
  if (typeof data.crowns === "number") p.crowns = clampCrowns(data.crowns);
  pairs.forEach(([sk,lk]) => {
      if (typeof data[sk] === "number") {p[sk] = data[sk];ex.armyGear[lk] = data[sk];}
  });
  saveLocalBaseExtras(ex);
}
async function onSellArmyGear(gearId) {
  const item = ARMY_GEAR_CATALOG.find(x => x.id === gearId);
  if (!item) return;
  const p = (lastDashboard && lastDashboard.player) || {};
  const dispName = getArmyGearRaceName(item,p.race);
  const counts = getPlayerArmyGearCounts(p);
  const ownedMap = {
    army_t1_weapon: counts.t1Sw,army_t2_weapon: counts.t2Sw,army_t3_weapon: counts.t3Sw,army_t4_weapon: counts.t4Sw,army_t5_weapon: counts.t5Sw,
    army_t1_shield: counts.t1Sh,army_t2_shield: counts.t2Sh,army_t3_shield: counts.t3Sh,army_t4_shield: counts.t4Sh,army_t5_shield: counts.t5Sh,
    army_t1_scry: counts.t1Sc,army_t2_scry: counts.t2Sc,army_t3_scry: counts.t3Sc
  };
  if ((ownedMap[gearId] || 0) < 1) return showDashMsg(`No ${dispName} owned to sell.`,"error");
  if (currentPlayerId) {
    const {data,error } = await sb.rpc("sell_army_gear",{p_player_id: currentPlayerId,p_gear_id: gearId,p_amount: 1 });
    if (error) return showDashMsg(error.message,"error");
    if (data && data.error) return showDashMsg(data.error,"error");
    if (data) _syncArmyGearRespToPlayer(p,data);
  }
  const cEl = document.getElementById("d-crowns");
  if (cEl) cEl.textContent = clampCrowns(p.crowns || 0).toLocaleString();
  showDashMsg(`Sold 1 ${dispName} for +${item.sellPrice.toLocaleString()} ♛!`,"success");
  if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
  renderMarketTab();
}
window.onSellArmyGear = onSellArmyGear;
window.onBuyAllArmyGear = async function(gearId) {
  if (_marketTxInFlight) return;
  const item = ARMY_GEAR_CATALOG.find(x => x.id === gearId);
  if (!item) return;
  const p = (lastDashboard && lastDashboard.player) || {};
  const dispName = getArmyGearRaceName(item,p.race);
  const marketTier = getBuildingTierV57("market");
  if (marketTier < item.tier) return showDashMsg(`Upgrade Market to Tier ${item.tier} to unlock ${dispName}.`,"error");
  const curCrowns = clampCrowns(p.crowns || 0);
  const qty = Math.floor(curCrowns / item.price);
  if (qty < 1) return showDashMsg(`Not enough Crowns (${item.price.toLocaleString()} ♛ required).`,"error");
  const totalCost = qty * item.price;
  if (!confirm(`Spend ${totalCost.toLocaleString()} ♛ to buy ${qty}x ${dispName}?\n\nPress OK (Yes) to confirm.`)) return;
  _marketTxInFlight = true;
  try {
    let bought = 0;
    for (let i = 0; i < qty; i++) {
      if (currentPlayerId) {
        const {data,error} = await sb.rpc("buy_army_gear",{p_player_id: currentPlayerId,p_gear_id: gearId});
        if (error || (data && data.error)) break;
        if (data) _syncArmyGearRespToPlayer(p,data);
      } else {
        p.crowns = Math.max(0,(p.crowns || 0) - item.price);
      }
      bought++;
    }
    const cEl = document.getElementById("d-crowns");
    if (cEl) cEl.textContent = clampCrowns(p.crowns || 0).toLocaleString();
    showDashMsg(`Purchased ${bought}x ${dispName} (${(bought * item.price).toLocaleString()} ♛)!`,"success");
    if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
    renderMarketTab();
  } finally {
    _marketTxInFlight = false;
  }
};
function getArmyGearOwnedCount(p,gearId) {
  const counts = getPlayerArmyGearCounts(p);
  const map = {
    army_t1_weapon: counts.t1Sw,army_t2_weapon: counts.t2Sw,army_t3_weapon: counts.t3Sw,army_t4_weapon: counts.t4Sw,army_t5_weapon: counts.t5Sw,
    army_t1_shield: counts.t1Sh,army_t2_shield: counts.t2Sh,army_t3_shield: counts.t3Sh,army_t4_shield: counts.t4Sh,army_t5_shield: counts.t5Sh,
    army_t1_scry: counts.t1Sc,army_t2_scry: counts.t2Sc,army_t3_scry: counts.t3Sc
  };
  return Math.max(0,Number(map[gearId] || 0));
}
window.onSellAllArmyGear = async function(gearId) {
  if (_marketTxInFlight) return;
  const item = ARMY_GEAR_CATALOG.find(x => x.id === gearId);
  if (!item) return;
  const p = (lastDashboard && lastDashboard.player) || {};
  const dispName = getArmyGearRaceName(item,p.race);
  const owned = getArmyGearOwnedCount(p,gearId);
  if (owned < 1) return showDashMsg(`You do not own any ${dispName}.`,"error");
  const totalGain = owned * item.sellPrice;
  if (!confirm(`Sell ALL ${owned}x ${dispName} for ${totalGain.toLocaleString()} ♛?\n\nPress OK (Yes) to confirm.`)) return;
  _marketTxInFlight = true;
  try {
    let sold = 0;
    if (currentPlayerId) {
      const {data,error} = await sb.rpc("sell_army_gear",{p_player_id: currentPlayerId,p_gear_id: gearId,p_amount: owned });
      if (!error && data && !data.error) {
        _syncArmyGearRespToPlayer(p,data);
        sold = Math.max(0,owned - getArmyGearOwnedCount(p,gearId)) || owned;
      } else {
        for (let i = 0; i < owned; i++) {
          const {data: d2,error: e2} = await sb.rpc("sell_army_gear",{p_player_id: currentPlayerId,p_gear_id: gearId,p_amount: 1 });
          if (e2 || (d2 && d2.error)) break;
          _syncArmyGearRespToPlayer(p,d2);
          sold++;
        }
      }
    } else {
      p.crowns = clampCrowns((p.crowns || 0) + totalGain);
      sold = owned;
    }
    const cEl = document.getElementById("d-crowns");
    if (cEl) cEl.textContent = clampCrowns(p.crowns || 0).toLocaleString();
    showDashMsg(`Sold ${sold}x ${dispName} for ${(sold * item.sellPrice).toLocaleString()} ♛!`,"success");
    if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
    renderMarketTab();
  } finally {
    _marketTxInFlight = false;
  }
};
function calcUnusedArmyWeapons(p) {
  const strCap = Math.max(0,Number((p && p.strength_units) || 0));
  const counts = getPlayerArmyGearCounts(p || {});
  const tiers = [
    {id: "army_t5_weapon",qty: counts.t5Sw},
    {id: "army_t4_weapon",qty: counts.t4Sw},
    {id: "army_t3_weapon",qty: counts.t3Sw},
    {id: "army_t2_weapon",qty: counts.t2Sw},
    {id: "army_t1_weapon",qty: counts.t1Sw}
  ];
  let rem = strCap;
  const toSell = [];
  let totalCount = 0, totalCrowns = 0;
  tiers.forEach(t => {
      const cat = ARMY_GEAR_CATALOG.find(x => x.id === t.id);
      const price = cat ? (cat.sellPrice || 0) : 0;
      const used = Math.min(rem,t.qty); rem -= used;
      const unused = Math.max(0,t.qty - used);
      if (unused > 0) {
        toSell.push({id: t.id,unused,price});
        totalCount += unused;
        totalCrowns += unused * price;
      }
  });
  return {toSell,totalCount,totalCrowns};
}
window.onSellUnusedWeapons = async function() {
  if (_marketTxInFlight) return;
  const p = (lastDashboard && lastDashboard.player) || {};
  const info = calcUnusedArmyWeapons(p);
  if (!info.toSell.length) return showDashMsg("No unused army weapons to sell.","error");
  if (!confirm(`Sell ${info.totalCount} unused army weapon(s) for +${info.totalCrowns.toLocaleString()} ♛?`)) return;
  _marketTxInFlight = true;
  try {
    let totalSold = 0;
    let totalEarned = 0;
    for (const entry of info.toSell) {
      if (currentPlayerId) {
        const before = getArmyGearOwnedCount(p,entry.id);
        const {data,error} = await sb.rpc("sell_army_gear",{p_player_id: currentPlayerId,p_gear_id: entry.id,p_amount: entry.unused });
        if (!error && data && !data.error) {
          _syncArmyGearRespToPlayer(p,data);
          const delta = Math.max(0,before - getArmyGearOwnedCount(p,entry.id)) || entry.unused;
          totalSold += delta;
          totalEarned += delta * entry.price;
        } else {
          for (let i = 0;i < entry.unused;i++) {
            const {data: d2,error: e2} = await sb.rpc("sell_army_gear",{p_player_id: currentPlayerId,p_gear_id: entry.id,p_amount: 1 });
            if (e2 || (d2 && d2.error)) break;
            _syncArmyGearRespToPlayer(p,d2);
            totalSold += 1;
            totalEarned += entry.price;
          }
        }
      } else {
        p.crowns = clampCrowns((p.crowns || 0) + entry.unused * entry.price);
        totalSold += entry.unused;
        totalEarned += entry.unused * entry.price;
      }
    }
    const cEl = document.getElementById("d-crowns");
    if (cEl) cEl.textContent = clampCrowns(p.crowns || 0).toLocaleString();
    showDashMsg(`Sold ${totalSold} unused army weapon(s) for +${totalEarned.toLocaleString()} ♛!`,"success");
    if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
    renderMarketTab();
  } finally {
    _marketTxInFlight = false;
  }
};

async function onBuyArmyGear(gearId) {
  if (_marketTxInFlight) return;
  _marketTxInFlight = true;
  try {
    const item = ARMY_GEAR_CATALOG.find(x => x.id === gearId);
    if (!item) return;
    const p = (lastDashboard && lastDashboard.player) || {};
    const dispName = getArmyGearRaceName(item,p.race);
    const marketTier = getBuildingTierV57("market");
    if (marketTier < item.tier) return showDashMsg(`Upgrade Market to Tier ${item.tier} to unlock ${dispName}.`,"error");
    if ((p.crowns || 0) < item.price) return showDashMsg(`Not enough Crowns (${item.price.toLocaleString()} ♛ required).`,"error");
    if (currentPlayerId) {
      const {data,error } = await sb.rpc("buy_army_gear",{p_player_id: currentPlayerId,p_gear_id: gearId });
      if (error) return showDashMsg(error.message,"error");
      if (data && data.error) return showDashMsg(data.error,"error");
      if (data) _syncArmyGearRespToPlayer(p,data);
    }
    const cEl = document.getElementById("d-crowns");
    if (cEl) cEl.textContent = clampCrowns(p.crowns || 0).toLocaleString();
    showDashMsg(`Purchased ${dispName} (${item.statDesc})!`,"success");
    if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
    renderMarketTab();
  } finally {
    _marketTxInFlight = false;
  }
}
window.onBuyArmyGear = onBuyArmyGear;
function renderArmyGearMarket() {
  const ctrlEl = document.getElementById("market-tier-controls");
  const listEl = document.getElementById("armorer-list");
  if (!listEl) return;
  const p = (lastDashboard && lastDashboard.player) || {};
  const curCrowns = clampCrowns(p.crowns || 0);
  const marketTier = getBuildingTierV57("market");
  const req = getBuildingUpgradeReq("market");
  if (ctrlEl) {
    const _mktSnap = (window.DimForestRPG && window.DimForestRPG.getStateSnapshot) ? window.DimForestRPG.getStateSnapshot() : null;
    const canMktUpg = canAffordUpgradeReq(req,curCrowns,_mktSnap);
    ctrlEl.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;width:100%"><span class="badge set">Army Gear · Market T${marketTier}/5</span>` + (req
      ? `<button type="button" class="upgrade-btn ${canMktUpg ? "upg-ready" : "btn-cant-afford"}" style="padding:4px 8px;font-size:0.74rem" onclick="onUpgradeBuilding('market')">${canMktUpg ? UPG_ARROW_HTML : ""}Upgrade T${req.nextTier} · ${req.crowns.toLocaleString()} ♛</button>`
      : `<span class="badge on">MAX T5</span>`) + `</div><div class="muted" style="font-size:0.78rem;width:100%;margin-top:2px">The army gear is worn only by trained units in your army, not your hero.</div>`;
  }
  const g = getPlayerArmyGearCounts(p);
  const usageMap = {
    army_t1_weapon: {used: g.strEq.usedT1,unused: Math.max(0,g.strEq.c1 - g.strEq.usedT1) },
    army_t2_weapon: {used: g.strEq.usedT2,unused: Math.max(0,g.strEq.c2 - g.strEq.usedT2) },
    army_t3_weapon: {used: g.strEq.usedT3,unused: Math.max(0,g.strEq.c3 - g.strEq.usedT3) },
    army_t4_weapon: {used: g.strEq.usedT4,unused: Math.max(0,g.strEq.c4 - g.strEq.usedT4) },
    army_t5_weapon: {used: g.strEq.usedT5,unused: Math.max(0,g.strEq.c5 - g.strEq.usedT5) },
    army_t1_shield: {used: g.defEq.usedT1,unused: Math.max(0,g.defEq.c1 - g.defEq.usedT1) },
    army_t2_shield: {used: g.defEq.usedT2,unused: Math.max(0,g.defEq.c2 - g.defEq.usedT2) },
    army_t3_shield: {used: g.defEq.usedT3,unused: Math.max(0,g.defEq.c3 - g.defEq.usedT3) },
    army_t4_shield: {used: g.defEq.usedT4,unused: Math.max(0,g.defEq.c4 - g.defEq.usedT4) },
    army_t5_shield: {used: g.defEq.usedT5,unused: Math.max(0,g.defEq.c5 - g.defEq.usedT5) },
    army_t1_scry:   {used: g.scryEq.usedT1,unused: Math.max(0,g.scryEq.c1 - g.scryEq.usedT1) },
    army_t2_scry:   {used: g.scryEq.usedT2,unused: Math.max(0,g.scryEq.c2 - g.scryEq.usedT2) },
    army_t3_scry:   {used: g.scryEq.usedT3,unused: Math.max(0,g.scryEq.c3 - g.scryEq.usedT3) }
  };
  const sections = [
    {kind: "str",title: "⚔️ Strength Weapons"},
    {kind: "def",title: "🛡️ Defense Gear"},
    {kind: "scry",title: `🔮 ${getScryerMeta(p.race).singular} Gear`}
  ];
  listEl.innerHTML = sections.map(sec => {
      const rows = ARMY_GEAR_CATALOG.filter(it => it.kind === sec.kind).map(it => {
          const locked = marketTier < it.tier;
          const u = usageMap[it.id] || {used: 0,unused: 0 };
          const owned = u.used + u.unused;
          const nm = getArmyGearRaceName(it,p.race);
          return `
 <div class="market-row" style="${locked ? "opacity:0.55" : ""}">
 <div style="min-width:0">
 <strong>T${it.tier} ${nm}</strong> <span class="muted" style="font-size:0.72rem">${it.statDesc} · ${u.used} used${u.unused > 0 ? `, ${u.unused} spare` : ""}</span>
 </div>
 <div style="display:flex;align-items:center;gap:4px;flex-shrink:0">
 <span style="color:var(--accent);font-weight:700;font-size:0.76rem">${it.price.toLocaleString()}♛</span>
 ${locked
            ? `<span class="badge off">T${it.tier}</span>`
            : `<button type="button" onclick="onBuyArmyGear('${it.id}')" ${curCrowns < it.price ? "disabled" : ""}>Buy</button><button type="button" class="secondary" onclick="onBuyAllArmyGear('${it.id}')" ${curCrowns < it.price ? "disabled" : ""} title="Spend all available Crowns">Buy All</button>`}
 ${owned > 0 ? `<button type="button" class="secondary" onclick="onSellArmyGear('${it.id}')" title="Sell 1 for ${it.sellPrice.toLocaleString()} ♛">Sell</button><button type="button" class="secondary" onclick="onSellAllArmyGear('${it.id}')" title="Sell all ${owned} owned">Sell All</button>` : ""}
 </div>
 </div>`;
      }).join("");
      return `<div style="font-size:0.74rem;font-weight:700;color:var(--accent);margin:5px 0 3px">${sec.title}</div>` + rows;
  }).join("");
}
const TIER4_MARKET_RELICS = [
  {id: "relic_hydra_fang_totem",name: "Hydra Fang Totem",icon: "🐍",forBldg: "Strength Hall T4",price: 3000,sellPrice: 1000 },
  {id: "relic_mirebound_crest",name: "Mirebound Crest",icon: "👻",forBldg: "Defense Barrack T4",price: 3000,sellPrice: 1000 },
  {id: "relic_spectral_eye",name: "Spectral Eye",icon: "👁️",forBldg: "Scryer Tower T4",price: 3000,sellPrice: 1000 },
  {id: "relic_sunken_vein_crystal",name: "Sunken Vein Crystal",icon: "💎",forBldg: "The Mines T4",price: 3000,sellPrice: 1000 },
  {id: "relic_cursed_war_ankh",name: "Cursed War Ankh",icon: "☥",forBldg: "Strength Hall T5",price: 6000,sellPrice: 2000 },
  {id: "relic_pharaoh_aegis_seal",name: "Pharaoh's Aegis Seal",icon: "🛡️",forBldg: "Defense Barrack T5",price: 6000,sellPrice: 2000 },
  {id: "relic_sandglass_relic",name: "Sandglass Relic",icon: "⏳",forBldg: "Scryer Tower T5",price: 6000,sellPrice: 2000 },
  {id: "relic_gilded_scarab_key",name: "Gilded Scarab Key",icon: "🪲",forBldg: "The Mines T5",price: 6000,sellPrice: 2000 }
];
async function onBuyTier4Relic(relicId) {
  if (_marketTxInFlight) return;
  _marketTxInFlight = true;
  try {
    const rel = TIER4_MARKET_RELICS.find(r => r.id === relicId);
    if (!rel) return;
    const p = (lastDashboard && lastDashboard.player) || {};
    if ((p.crowns || 0) < rel.price) return showDashMsg(`Not enough Crowns (${rel.price} ♛ required).`,"error");
    const rpg = window.DimForestRPG;
    if (rpg && rpg.canAddBagItem && !rpg.canAddBagItem(relicId)) {
      return showDashMsg("Inventory full! Free a slot or buy a Bigger Bag.","error");
    }
    let srvOk = false;
    let srvUpdatedCrowns = false;
    if (currentPlayerId) {
      try {
        const {data,error } = await sb.rpc("buy_t4_relic",{p_player_id: currentPlayerId,p_relic_id: relicId });
        if (!error && data && !data.error) {
          srvOk = true;
          if (typeof data.crowns === "number") {p.crowns = data.crowns;srvUpdatedCrowns = true;}
        } else if (error && /buy_t4_relic|function/i.test(error.message || "")) {
          const {error: gErr } = await sb.rpc("grant_crowns",{p_player_id: currentPlayerId,p_amount: -rel.price });
          if (!gErr) srvOk = true;
        } else if (error) {
          return showDashMsg(error.message,"error");
        } else if (data && data.error) {
          return showDashMsg(data.error,"error");
        }
      } catch (e) {
        return showDashMsg(e.message || "Purchase failed.","error");
      }
    } else {
      srvOk = true;
    }
    if (!srvOk) return showDashMsg("Could not purchase relic.","error");
    if (!srvUpdatedCrowns) p.crowns = Math.max(0,(p.crowns || 0) - rel.price);
    document.getElementById("d-crowns").textContent = p.crowns;
    if (rpg && rpg.grantWorldBagItem) rpg.grantWorldBagItem(relicId,1);
    showDashMsg(`${rel.icon} Purchased ${rel.name} for ${rel.price} ♛!`,"success");
    renderMarketTab();
  } finally {
    _marketTxInFlight = false;
  }
}
window.onBuyTier4Relic = onBuyTier4Relic;
function renderMarketTier4Relics() {
  const el = document.getElementById("market-t4-relics");
  if (!el) return;
  const p = (lastDashboard && lastDashboard.player) || {};
  const curCrowns = p.crowns || 0;
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  el.innerHTML = TIER4_MARKET_RELICS.map(r => {
      const owned = (snap && snap.inventory && snap.inventory[r.id]) || 0;
      const shortBldg = r.forBldg.replace("Strength Hall","STR").replace("Defense Barrack","DEF").replace("Scryer Tower","SCRY").replace("The Mines","MINE");
      return `
 <div class="market-relic-chip" title="${r.name} — ${r.forBldg} (Buy ${r.price.toLocaleString()}♛ / Sell ${r.sellPrice.toLocaleString()}♛)">
 <div style="display:flex;align-items:center;gap:5px;min-width:0">
 <span>${r.icon}</span>
 <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><strong class="rarity-epic">${r.name}</strong> <span class="muted" style="font-size:0.66rem">${shortBldg}${owned > 0 ? ` ×${owned}` : ""}</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:3px;flex-shrink:0">
 <button type="button" onclick="onBuyTier4Relic('${r.id}')" ${curCrowns < r.price ? "disabled" : ""}>${(r.price/1000)}k♛</button>
 ${owned > 0 ? `<button type="button" class="secondary" onclick="onSellWorldItem('${r.id}', 1, false)">Sell</button>` : ""}
 </div>
 </div>
 `;
  }).join("");
}
function renderMarketTab() {
  renderArmyGearMarket();
  renderMarketPotionsAndMercs();
  renderMarketBagUpgrades();
  renderMarketTier4Relics();
  const el = document.getElementById("market-list");
  if (!el) return;
  const rows = [];
  const rpg = window.DimForestRPG;
  if (rpg && rpg.getStateSnapshot) {
    const snap = rpg.getStateSnapshot();
    const equippedIds = new Set(Object.values(snap.equipped).filter(Boolean));
    Object.entries(WORLD_BAG_CATALOG).forEach(([key,meta]) => {
        if (meta.unsellable) return;
        const qty = snap.inventory[key] || 0;
        if (qty <= 0) return;
        const rCls = meta.rarity ? `rarity-${meta.rarity}` : "";
        rows.push(`
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px;min-width:0">
 <span class="item-icon">${renderGearIcon(key,meta.icon)}</span>
 <div style="min-width:0">
 <strong class="${rCls}">${meta.name}</strong> <span class="muted">×${qty} · ${meta.sellPrice}♛</span>
 </div>
 </div>
 <div style="display:flex;gap:4px;flex-shrink:0">
 <button type="button" class="secondary" onclick="onSellWorldItem('${key}', 1, false)">1</button>
 ${qty > 1 ? `<button type="button" onclick="onSellWorldItem('${key}', ${qty}, false)">All (${Math.round(qty * meta.sellPrice * 100) / 100}♛)</button>` : ""}
 </div>
 </div>
 `);
    });
    snap.ownedGear.forEach(id => {
        const it = snap.items[id];
        if (!it) return;
        const isEq = equippedIds.has(id);
        const price = it.sellPrice || 25;
        const rCls = it.rarity ? `rarity-${it.rarity}` : "";
        rows.push(`
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px;min-width:0">
 <span class="item-icon">${renderGearIcon(it)}</span>
 <div style="min-width:0"><strong class="${rCls}">${formatItemNameHtml(it.name)}</strong> <span class="muted">${price}♛</span></div>
 </div>
 <div style="flex-shrink:0">
 ${isEq
            ? `<span class="badge on">EQ</span>`
            : `<button type="button" onclick="onSellWorldItem('${id}', 1, true)">Sell</button>`}
 </div>
 </div>
 `);
    });
  }
  if (lastDashboard && Array.isArray(lastDashboard.inventory)) {
    lastDashboard.inventory.forEach(i => {
        rows.push(`
 <div class="market-row">
 <div style="display:flex;align-items:center;gap:7px;min-width:0">
 <span class="item-icon">${getItemIcon(i.item_id,i.slot)}</span>
 <div style="min-width:0"><strong>${i.name}</strong> <span class="muted">×${i.quantity} · ${i.sell_price}♛</span></div>
 </div>
 <div style="display:flex;gap:4px;flex-shrink:0">
 <button type="button" class="secondary" onclick="onSellItem('${i.item_id}', 1)">1</button>
 ${i.quantity > 1 ? `<button type="button" onclick="onSellItem('${i.item_id}', ${i.quantity})">All</button>` : ""}
 </div>
 </div>
 `);
    });
  }
  const scrapBtn = document.getElementById("btn-sell-all-scrap");
  if (scrapBtn && rpg && rpg.getStateSnapshot) {
    const snap = rpg.getStateSnapshot();
    let scrapCount = 0,scrapGold = 0;
    Object.entries(WORLD_BAG_CATALOG).forEach(([k,m]) => {
        if (m.rarity === "scrap" && (snap.inventory[k] || 0) > 0) {
          scrapCount += snap.inventory[k];
          scrapGold += snap.inventory[k] * m.sellPrice;
        }
    });
    scrapBtn.disabled = scrapCount <= 0;
    scrapBtn.textContent = scrapCount > 0 ? `Sell All Scrap (+${scrapGold} ♛)` : "Sell All Scrap";
  }
  const unusedWepBtn = document.getElementById("btn-sell-unused-weapons");
  if (unusedWepBtn) {
    const uw = calcUnusedArmyWeapons((lastDashboard && lastDashboard.player) || {});
    unusedWepBtn.disabled = uw.totalCount <= 0;
    unusedWepBtn.textContent = uw.totalCount > 0 ? `Sell Unused Weapons (${uw.totalCount} · +${uw.totalCrowns.toLocaleString()} ♛)` : "Sell Unused Weapons";
  }
  el.innerHTML = rows.length === 0
  ? `<div class="muted">Nothing to sell.</div>`
  : rows.join("");
}
window.renderMarketTab = renderMarketTab;
async function onSellAllScrap() {
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.getStateSnapshot || !rpg.consumeWorldItem) return;
  const snap = rpg.getStateSnapshot();
  let totalItems = 0,totalGold = 0;
  Object.entries(WORLD_BAG_CATALOG).forEach(([k,m]) => {
      if (m.rarity === "scrap") {
        const qty = snap.inventory[k] || 0;
        if (qty > 0) {
          const taken = rpg.consumeWorldItem(k,qty);
          totalItems += taken;
          totalGold += taken * m.sellPrice;
        }
      }
  });
  if (totalItems <= 0) return showDashMsg("No scrap to sell.","error");
  await awardPlayerCrowns(totalGold,{isMarket: true });
  showDashMsg(`Sold ${totalItems} scrap item(s) for +${totalGold} ♛!`,"success");
  renderMarketTab();
}
window.onSellAllScrap = onSellAllScrap;
window.syncHomeAndBannerFromWorld = function() {
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.getStateSnapshot) return;
  const snap = rpg.getStateSnapshot();
  syncFullInventoryWarning(snap);
  const s = snap.stats;
  const heroStr = (s.atk || 0) + (s.frostAtk || 0) + (s.fireAtk || 0) + (s.holyAtk || 0) + (s.poisonAtk || 0) + (s.adaptiveAtk || 0);
  const heroDef = s.def || 0;
  const lvEl = document.getElementById("d-hero-level");
  if (lvEl) {
    lvEl.textContent = String(snap.level);
    lvEl.title = `Hero Level ${snap.level}`;
  }
  const xpFill = document.getElementById("d-xp-fill");
  const xpText = document.getElementById("d-xp-text");
  if (xpFill && xpText) {
    if ((snap.level || 1) >= HERO_MAX_LEVEL) {
      xpFill.style.width = "100%";
      xpText.textContent = `MAX LEVEL (${HERO_MAX_LEVEL})`;
    } else {
      const curXp = snap.xp || 0;
      const maxXp = Math.max(1,snap.xpToNext || 25);
      const pct = Math.max(0,Math.min(100,Math.round((curXp / maxXp) * 100)));
      xpFill.style.width = pct + "%";
      xpText.textContent = `${curXp} / ${maxXp} XP`;
    }
  }
  if (lastDashboard && lastDashboard.player) {
    const p = lastDashboard.player;
    const eq = lastDashboard.equipment || [];
    const gearStr = eq.reduce((sum,e) => sum + (e.str_bonus || 0),0);
    const gearDef = eq.reduce((sum,e) => sum + (e.def_bonus || 0),0);
    const g = getPlayerArmyGearCounts(p);
    const strBldgBonus = getBuildingStatBonus("strength").str || 0;
    const defBldgBonus = getBuildingStatBonus("defense").def || 0;
    const armyBaseStr = g.strEq.units + g.strEq.bonus + gearStr + strBldgBonus;
    const defUnitBonus = calcDefUnitBonus(g.defEq.units);
    const armyBaseDef = defUnitBonus + g.defEq.bonus + gearDef + defBldgBonus;
    p.total_strength = armyBaseStr;
    p.total_defense = armyBaseDef;
    const totalArmyStr = armyBaseStr + heroStr;
    const totalArmyDef = armyBaseDef + heroDef;
    const sbRow = document.getElementById("info-str-bldg-row");
    if (sbRow) sbRow.style.display = strBldgBonus > 0 ? "" : "none";
    document.getElementById("info-str-bldg").textContent = `+${strBldgBonus}`;
    const dbRow = document.getElementById("info-def-bldg-row");
    if (dbRow) dbRow.style.display = defBldgBonus > 0 ? "" : "none";
    document.getElementById("info-def-bldg").textContent = `+${defBldgBonus}`;
    document.getElementById("info-str-units").textContent = `+${g.strEq.units}`;
    document.getElementById("info-str-army").textContent = `+${g.strEq.usedT1}`;
    const t2SwRow = document.getElementById("info-str-t2-row");
    if (t2SwRow) t2SwRow.style.display = g.strEq.c2 > 0 ? "" : "none";
    document.getElementById("info-str-army-t2").textContent = `+${g.strEq.usedT2 * 2}`;
    const t3SwRow = document.getElementById("info-str-t3-row");
    if (t3SwRow) t3SwRow.style.display = g.strEq.c3 > 0 ? "" : "none";
    document.getElementById("info-str-army-t3").textContent = `+${g.strEq.usedT3 * 3}`;
    const unSwRow = document.getElementById("info-str-unused-row");
    if (unSwRow) unSwRow.style.display = g.strEq.unused > 0 ? "" : "none";
    document.getElementById("info-str-unused").textContent = `${g.strEq.unused}`;
    document.getElementById("info-def-units").textContent = `+${defUnitBonus}`;
    document.getElementById("info-def-army").textContent = `+${g.defEq.usedT1}`;
    const t2ShRow = document.getElementById("info-def-t2-row");
    if (t2ShRow) t2ShRow.style.display = g.defEq.c2 > 0 ? "" : "none";
    document.getElementById("info-def-army-t2").textContent = `+${g.defEq.usedT2 * 2}`;
    const t3ShRow = document.getElementById("info-def-t3-row");
    if (t3ShRow) t3ShRow.style.display = g.defEq.c3 > 0 ? "" : "none";
    document.getElementById("info-def-army-t3").textContent = `+${g.defEq.usedT3 * 3}`;
    const unShRow = document.getElementById("info-def-unused-row");
    if (unShRow) unShRow.style.display = g.defEq.unused > 0 ? "" : "none";
    document.getElementById("info-def-unused").textContent = `${g.defEq.unused}`;
    const _kpEl = document.getElementById("d-kingdom-power"); if (_kpEl && window.calcKingdomPowerScore) { const _hHp = (typeof heroMaxHp === "number" ? heroMaxHp : (p.hero_max_hp || 10)); const _kp = window.calcKingdomPowerScore(typeof calcArmyHp === "function" ? calcArmyHp(p.strength_units||0,p.defense_units||0,p.scry_units||0,_hHp,0,p.untrained_units||0,0) : _hHp, totalArmyStr, totalArmyDef, 0, 0, 0); _kpEl.textContent = `⚔️ ${_kp.toLocaleString()}`; }
    document.getElementById("info-str-gear").textContent = `+${gearStr + heroStr}`;
    document.getElementById("info-str-total").textContent = `${totalArmyStr} · ${formatAtkRange(totalArmyStr)}`;
    document.getElementById("info-def-gear").textContent = `+${gearDef + heroDef}`;
    document.getElementById("info-def-total").textContent = `${totalArmyDef} · ${calcDefPct(totalArmyDef)}% DR`;
  } else {
    document.getElementById("d-total-str").textContent = heroStr;
    document.getElementById("d-total-def").textContent = heroDef;
  }
  renderHomeHeroEquipmentAndInventory();
  if (typeof syncMinesNavAndHome === "function") syncMinesNavAndHome();
  if (typeof syncTalentsNavAndBadge === "function") syncTalentsNavAndBadge();
  if ((currentTab === "talents" || currentTab === "inventory") && typeof renderTalentsTab === "function") renderTalentsTab();
  if (currentTab === "wiki" && typeof renderWikiTab === "function") renderWikiTab();
};
function renderAll({player,equipment,inventory,officers,quests,shop }) {
  const mainBldgName = MAIN_BLDG_NAMES[player.race] || "Palace";
  const untrained = player.untrained_units || 0;
  document.getElementById("d-nickname").textContent = player.nickname;
  document.getElementById("d-race").textContent = String(player.race || "human").toUpperCase();
  applyRaceTheme(player.race);
  currentPortraitId = player.portrait || getSavedPortrait(currentPlayerId,player.race);
  savePortraitLocally(currentPlayerId,currentPortraitId);
  const topAvatar = document.getElementById("d-portrait");
  if (topAvatar) topAvatar.src = getPortraitSrc(currentPortraitId,player.race,currentPlayerId);
  if (window.DimForestRPG && window.DimForestRPG.setRace) window.DimForestRPG.setRace(player.race);
  if (window.DimForestRPG && window.DimForestRPG.setPlayerContext) window.DimForestRPG.setPlayerContext(currentPlayerId,player.world_turns,player.last_turn_regen_at,player.rpg_state || null,player.hero_level || null);
  syncSteveAdminControls();
  if (player.bigger_bag) {
    setBackpackExtraSlots(BIGGER_BAG_EXTRA_SLOTS);
    if (window.DimForestRPG && window.DimForestRPG.unlockBiggerBag) window.DimForestRPG.unlockBiggerBag(true);
  }
  if (window.DimForestRPG && window.DimForestRPG.setScryUnits) window.DimForestRPG.setScryUnits(player.scry_units || 0);
  if (window.DimForestRPG && window.DimForestRPG.setPortrait) window.DimForestRPG.setPortrait(currentPortraitId);
  document.getElementById("d-crowns").textContent = player.crowns;
  document.getElementById("info-str-units").textContent = `+${player.strength_units}`;
  document.getElementById("info-str-army").textContent = `+${player.army_swords}`;
  const t2Sw = player.army_t2_swords || 0;
  const t2SwRow = document.getElementById("info-str-t2-row");
  if (t2SwRow) t2SwRow.style.display = t2Sw > 0 ? "" : "none";
  document.getElementById("info-str-army-t2").textContent = `+${t2Sw * 2}`;
  document.getElementById("info-def-units").textContent = `+${calcDefUnitBonus(player.defense_units)}`;
  document.getElementById("info-def-army").textContent = `+${player.army_shields}`;
  const t2Sh = player.army_t2_shields || 0;
  const t2ShRow = document.getElementById("info-def-t2-row");
  if (t2ShRow) t2ShRow.style.display = t2Sh > 0 ? "" : "none";
  document.getElementById("info-def-army-t2").textContent = `+${t2Sh * 2}`;
  const mainInfo = getMainBuildingInfo();
  const mainReq = getBuildingUpgradeReq("main");
  const mainNext = mainReq ? getMainBuildingInfo(mainReq.nextTier) : null;
  document.getElementById("info-main-bldg-title").textContent = `🏛️ ${mainBldgName} T${mainInfo.tier}`;
  const mainCitEl = document.getElementById("info-main-cit-rate");
  if (mainCitEl) mainCitEl.textContent = `+${mainInfo.citizensPerHr} / day`;
  const mainMineRow = document.getElementById("info-main-mine-row");
  const mainMineVal = document.getElementById("info-main-mine-bonus");
  if (mainMineRow && mainMineVal) {
    mainMineRow.style.display = mainInfo.mineBonus > 0 ? "" : "none";
    mainMineVal.textContent = `+${mainInfo.mineBonus} ♛/hr`;
  }
  const trainRateNote = document.getElementById("home-train-rate-note");
  if (trainRateNote) trainRateNote.textContent = "";
  const trainRows = [
    {key: "strength",label: "Strength Hall",count: player.strength_units },
    {key: "defense",label: "Defense Barrack",count: player.defense_units },
    {key: "scry",label: getScryerMeta(player.race).building,count: player.scry_units }
  ];
  const _rpgSnapBldg = (window.DimForestRPG && window.DimForestRPG.getStateSnapshot) ? window.DimForestRPG.getStateSnapshot() : null;
  const _curCrownsBldg = clampCrowns(player.crowns || 0);
  const mainUpgHtml = mainReq
  ? (() => {
      const canMainUpg = canAffordUpgradeReq(mainReq,_curCrownsBldg,_rpgSnapBldg);
      const nextDesc = `+${mainNext.citizensPerHr} cit/day · ${mainNext.minerCap} Max Miners` + (mainNext.mineBonus > 0 ? ` · +${mainNext.mineBonus} ♛/hr Mines` : "");
      const tip = mainReq.relicName
      ? `Upgrade to T${mainReq.nextTier}: ${mainReq.crowns} ♛ + ${mainReq.relicName} (Hard Raid Boss drop) · ${nextDesc} (+5 citizens)`
      : `Upgrade to T${mainReq.nextTier}: ${mainReq.crowns} ♛ · ${nextDesc} (+5 citizens)`;
      return `${renderBuildingRelicSocket(mainReq,_rpgSnapBldg)}<div class="bldg-upg-wrap"><button type="button" class="upgrade-btn ${canMainUpg ? "upg-ready" : "btn-cant-afford"}" title="${tip}" onclick="onUpgradeBuilding('main')">${canMainUpg ? UPG_ARROW_HTML : ""}Upgrade</button><div class="bldg-upg-cost">${mainReq.crowns.toLocaleString()} ♛${mainReq.relicName ? " + Relic" : ""}</div></div>`;
  })()
  : `<span class="badge on">MAX T10</span>`;
  document.getElementById("buildings-list").innerHTML = `
 <div class="row">
 <div>
 <strong>🏛️ ${mainBldgName}</strong> <span class="muted">T${mainInfo.tier}/10</span>
 <div class="muted">${untrained} Untrained · ⛏️ Max ${mainInfo.minerCap} Miners${mainReq && mainReq.relicName ? ` · <span class="rarity-legendary">${mainReq.relicName}</span>` : ""}</div>
 </div>
 <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end">
 <span class="badge on">+${mainInfo.citizensPerHr}/DAY</span>
 ${mainUpgHtml}
 </div>
 </div>
 ` + trainRows.map(b => {
      const tier = getBuildingTier(b.key);
      const cap = getUnitCap(b.key);
      const rem = Math.max(0,cap - (b.count || 0));
      return `
 <div class="row">
 <div>
 <strong>${b.label}</strong> <span class="muted">T${tier}</span>
 <div class="muted">${(b.key === "strength" || b.key === "defense") ? `${b.count} trained` : `${b.count}/${cap}`} · <span class="train-cost-tag">${getUnitTrainCost(b.key)} ♛ to train</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end">
 <input id="train-qty-${b.key}" class="train-input" type="number" min="1" max="${Math.max(1,Math.max(untrained,b.count || 0))}" value="1" />
 <button type="button" class="${(rem <= 0 || untrained <= 0 || _curCrownsBldg < getUnitTrainCost(b.key)) ? "btn-cant-afford" : ""}" onclick="onTrainCitizens('${b.key}')" ${rem <= 0 || untrained <= 0 ? "disabled" : ""}>Train</button>
 <button type="button" class="secondary" onclick="onUntrainCitizens('${b.key}')" ${(b.count || 0) <= 0 ? "disabled" : ""} title="Free · Returns trained units to Untrained Citizens">Untrain</button>
 ${(() => {
            const req = getBuildingUpgradeReq(b.key);
            if (!req) return `<span class="badge on">MAX T6</span>`;
            const nxtSt = getBuildingStatBonus(b.key,req.nextTier);
            const statTip = b.key === "strength" ? ` · +${nxtSt.str} STR/+${nxtSt.hp} HP` : (b.key === "defense" ? ` · +${nxtSt.def} DEF/+${nxtSt.hp} HP` : ` · +${nxtSt.scry} Scry/+${nxtSt.hp} HP`);
            const title = req.relicName ? `Upgrade to T${req.nextTier}: ${req.crowns} ♛ + ${req.relicName} (+5 citizens${statTip})` : `Upgrade to T${req.nextTier}: ${req.crowns} ♛ (+5 citizens${statTip})`;
            const canBldgUpg = canAffordUpgradeReq(req,_curCrownsBldg,_rpgSnapBldg);
            return `${renderBuildingRelicSocket(req,_rpgSnapBldg)}<div class="bldg-upg-wrap"><button type="button" class="upgrade-btn ${canBldgUpg ? "upg-ready" : "btn-cant-afford"}" title="${title}" onclick="onUpgradeBuilding('${b.key}')">${canBldgUpg ? UPG_ARROW_HTML : ""}Upgrade</button><div class="bldg-upg-cost">${req.crowns.toLocaleString()} ♛${req.relicName ? " + Relic" : ""}</div></div>`;
        })()}
 </div>
 </div>
 `;
  }).join("");
  const _unitHrInc = getArmyHourlyCrownIncome(player);
  const _mineHrInc = (typeof isMinesUnlocked === "function" && isMinesUnlocked()) ? getMineHourlyProduction() : 0;
  const _totHrInc = _unitHrInc + _mineHrInc;
  const _hrIncNote = document.getElementById("home-train-rate-note");
  if (_hrIncNote) {
    _hrIncNote.innerHTML = `<span title="Units: +${_unitHrInc.toLocaleString()} ♛/hr · Mines: +${_mineHrInc.toLocaleString()} ♛/hr">👑 <strong>+${_totHrInc.toLocaleString()} ♛/hr</strong></span>`;
  }
  renderArmyRanks(player.race,player.strength_units,player.defense_units,player.scry_units);
  window.syncHomeAndBannerFromWorld();
  const qtyOf = id => (inventory.find(i => i.item_id === id) || {quantity: 0 }).quantity;
  renderMarketTab();
  const qDefs = [
    {
      id: "glenn_beetles",
      title: "Glenn's Beetle Shells",
      desc: "Collect 3 Beetle Shells from Black Beetles in the dark green woods. Reward: Wooden Sword (+1 STR).",
      progress: `${Math.min(qtyOf("beetle_shell"),3)}/3 Shells`
    },
    {
      id: "eimis_dragon_bone",
      title: "Eimis: Sharp Dragon Bone",
      desc: "Bring 1 Small Bones, 1 Wingskin, and 1 Dried Dragon Blood from the Wild Dragon. Reward: Sharp Dragon Bone (+5 STR).",
      progress: `Bones ${Math.min(qtyOf("small_bones"),1)}/1 · Wingskin ${Math.min(qtyOf("wingskin"),1)}/1 · Blood ${Math.min(qtyOf("dried_dragon_blood"),1)}/1`
    },
    {
      id: "eimis_green_mail",
      title: "Eimis: Green Mail",
      desc: "Bring 1 Wingskin and 3 Dead Beetles. Reward: Green Mail (+5 DEF).",
      progress: `Wingskin ${Math.min(qtyOf("wingskin"),1)}/1 · Dead Beetles ${Math.min(qtyOf("dead_beetle"),3)}/3`
    }
  ];
  const activeList = qDefs.filter(q => quests.some(pq => pq.quest_id === q.id));
  const worldQuests = (window.DimForestRPG && window.DimForestRPG.getWorldQuestsSummary) ? window.DimForestRPG.getWorldQuestsSummary() : [];
  const allQuestRows = [
    ...worldQuests.map(q => `
 <div class="row">
 <div>
 <strong>${q.title}</strong> <span class="badge" style="margin-left:4px">${q.zone}</span>
 <div class="muted">${q.desc}</div>
 ${q.progress ? `<div class="muted" style="color:var(--accent)">${q.progress}</div>` : ""}
 </div>
 <span class="badge ${q.status === "completed" ? "on" : "set"}">${String(q.status || "active").toUpperCase()}</span>
 </div>
 `),
    ...activeList.map(q => {
        const st = quests.find(pq => pq.quest_id === q.id).status;
        return `
 <div class="row">
 <div>
 <strong>${q.title}</strong>
 <div class="muted">${q.desc}</div>
 ${st === "active" ? `<div class="muted" style="color:var(--accent)">Progress: ${q.progress}</div>` : ""}
 </div>
 <span class="badge ${st === "completed" ? "on" : "set"}">${String(st || "active").toUpperCase()}</span>
 </div>
 `;
    })
  ];
  document.getElementById("quests-list").innerHTML = allQuestRows.length === 0
  ? `<div class="muted">No active quests.</div>`
  : allQuestRows.join("");
}
async function onUntrainCitizens(building) {
  const input = document.getElementById(`train-qty-${building}`);
  const amt = parseInt(input ? input.value : "1",10);
  if (!Number.isFinite(amt) || amt < 1) return showDashMsg("Enter a valid unit count.","error");
  const p = lastDashboard && lastDashboard.player;
  if (p) {
    const curCount = building === "strength" ? (p.strength_units || 0)
    : (building === "defense" ? (p.defense_units || 0) : (p.scry_units || 0));
    if (curCount < amt) return showDashMsg(`Only ${curCount} trained unit(s) available to untrain.`,"error");
  }
  const data = await callRpc("untrain_citizens",{
      p_player_id: currentPlayerId,p_building: building,p_amount: amt
  });
  if (!data) return;
  showDashMsg(data.message || `Untrained ${amt} unit(s) back to citizens.`,"success");
  loadDashboard();
}
window.onUntrainCitizens = onUntrainCitizens;
async function onTrainCitizens(building) {
  const input = document.getElementById(`train-qty-${building}`);
  const amt = parseInt(input.value,10);
  if (!Number.isFinite(amt) || amt < 1) return showDashMsg("Enter a valid citizen count.","error");
  const cost = amt * getUnitTrainCost(building);
  if (lastDashboard && lastDashboard.player) {
    if ((lastDashboard.player.untrained_units || 0) < amt) {
      return showDashMsg(`Not enough untrained citizens (have ${lastDashboard.player.untrained_units || 0}, need ${amt}).`,"error");
    }
    const curCount = building === "strength" ? (lastDashboard.player.strength_units || 0)
    : (building === "defense" ? (lastDashboard.player.defense_units || 0) : (lastDashboard.player.scry_units || 0));
    const cap = getUnitCap(building);
    if (curCount + amt > cap) {
      return showDashMsg(`Exceeds unit cap (${curCount}/${cap}). Upgrade this building for more capacity.`,"error");
    }
    if ((lastDashboard.player.crowns || 0) < cost) {
      return showDashMsg(`Not enough Crowns. Training ${amt} citizen(s) costs ${cost} ♛.`,"error");
    }
  }
  const data = await callRpc("train_citizens",{
      p_player_id: currentPlayerId,p_building: building,p_amount: amt
  });
  if (!data) return;
  showDashMsg(data.message || `Trained ${amt} citizen(s) for ${cost} ♛.`,"success");
  loadDashboard();
}
async function onSellItem(itemId,qty) {
  const data = await callRpc("sell_market_item",{p_player_id: currentPlayerId,p_item_id: itemId,p_qty: qty });
  if (!data) return;
  const baseEarned = data.crowns_earned ?? 0;
  let raceNote = "";
  if (baseEarned > 0 && getHumanCrownBonusPct() > 0) {
    const extra = calcCrownGainBonus(baseEarned,true);
    if (extra > 0) {
      const r = await awardPlayerCrowns(extra,{skipBonuses: true });
      raceNote = r.whole > 0 ? ` (+${r.whole} Human bonus)` : ` (+${extra} Human bonus saved)`;
    }
  }
  showDashMsg(`Sold ${data.qty ?? qty}x ${data.item || itemId} for ${baseEarned} Crowns${raceNote}.`);
  loadDashboard();
}
async function onEquipPlayerItem(itemId) {
  const data = await callRpc("equip_player_item",{p_player_id: currentPlayerId,p_item_id: itemId });
  if (!data) return;
  showDashMsg("Equipped!");
  loadDashboard();
}
