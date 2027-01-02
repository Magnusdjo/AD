// ============================================================================
// Dragoncrown Raids, World Boss, Attack Log, PvP & Auth Boot
// ============================================================================
function setRaidLockUi(locked,info = {}) {
  if (document.body) document.body.classList.toggle("raid-locked",!!locked);
  const bar = document.getElementById("raid-lock-bottom-bar");
  if (!bar) return;
  bar.classList.toggle("hidden",!locked);
  if (!locked) return;
  const rolePill = document.getElementById("raid-lock-role-pill");
  const bossLbl = document.getElementById("raid-lock-boss-label");
  const leaderLbl = document.getElementById("raid-lock-leader-label");
  const leaveBtn = document.getElementById("btn-bottom-leave-raid");
  const isLeader = !!info.isLeader;
  if (rolePill) rolePill.textContent = isLeader ? "LEADER" : "MEMBER";
  if (bossLbl) bossLbl.textContent = `🔒 Locked in Raid: ${info.bossName || "Active Raid"}`;
  if (leaderLbl) leaderLbl.textContent = info.leaderName ? `Raid Leader: ${info.leaderName}` : "Character locked until raid ends";
  if (leaveBtn) {
    leaveBtn.textContent = isLeader ? "Cancel Raid" : "Leave Raid";
    leaveBtn.onclick = isLeader ? onCancelRaid : onLeaveRaid;
  }
}
function attachActiveLobby(partyId,switchToLobbyTab = true) {
  activePartyId = partyId;
  activateRaidPartyChat(partyId,switchToLobbyTab);
  setRaidLockUi(true,{bossName: "Raid",isLeader: false });
  showLobbyMsg("");
  const panel = document.getElementById("active-raid-lobby-panel");
  if (panel) panel.classList.remove("hidden");
  if (lobbyPollTimer) clearInterval(lobbyPollTimer);
  refreshLobby();
  lobbyPollTimer = setInterval(refreshLobby,1500);
  if (switchToLobbyTab) switchTab("raiding");
}
async function enterLobby(partyId) {
  showOnlyView(appView);
  attachActiveLobby(partyId,true);
}
function setPortraitKo(wrapEl,isKo,instant = false) {
  if (!wrapEl || !wrapEl.classList) return;
  const existing = wrapEl.querySelector(".ko-portrait-overlay");
  if (!isKo) {
    wrapEl.classList.remove("is-ko");
    if (existing) existing.remove();
    return;
  }
  wrapEl.classList.add("is-ko");
  if (!existing) {
    const ov = document.createElement("div");
    ov.className = "ko-portrait-overlay" + (instant ? " settled" : "");
    ov.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><line class="ko-cross-line l1" x1="12" y1="12" x2="52" y2="52"/><line class="ko-cross-line l2" x1="52" y1="12" x2="12" y2="52"/></svg>';
    wrapEl.appendChild(ov);
  } else if (instant) {
    existing.classList.add("settled");
  }
}
function triggerCardFx(cardEl,animClass,popText,popKind) {
  if (!cardEl) return;
  if (animClass) {
    cardEl.classList.remove("df-lunge-right","df-lunge-left","df-hit-enemy","df-hit-player");
    void cardEl.offsetWidth;
    cardEl.classList.add(animClass);
    setTimeout(() => cardEl.classList.remove(animClass),420);
  }
  if (popText) {
    const pop = document.createElement("div");
    pop.className = "df-float-pop " + (popKind || "player-hit");
    pop.textContent = popText;
    cardEl.appendChild(pop);
    setTimeout(() => pop.remove(),popKind === "poison-pop" ? 1120 : 760);
  }
}
let raidBossStates = {};
async function fetchRaidBossStates() {
  raidBossStates = {};
  try {
    const {data,error } = await sb.rpc("get_raid_boss_states");
    if (!error && Array.isArray(data)) {
      data.forEach(row => {
          if (row && row.boss_id) raidBossStates[row.boss_id] = row;
      });
    }
  } catch (_) {}
}
const _playerHeroMetaById = {};
async function fetchPlayersHeroLevels(playerIds) {
  const ids = Array.from(new Set((playerIds || []).filter(Boolean)));
  if (!ids.length) return _playerHeroMetaById;
  let loaded = false;
  try {
    const {data,error } = await sb.rpc("get_players_pvp_snapshot",{p_player_ids: ids });
    if (!error && Array.isArray(data)) {
      data.forEach(row => {
          if (row && row.player_id) _playerHeroMetaById[row.player_id] = row;
      });
      loaded = true;
    }
  } catch (_) {}
  if (!loaded) {
    try {
      const {data,error } = await sb.rpc("get_players_hero_levels",{p_player_ids: ids });
      if (!error && Array.isArray(data)) {
        data.forEach(row => {
            if (row && row.player_id) _playerHeroMetaById[row.player_id] = row;
        });
      }
    } catch (_) {}
  }
  return _playerHeroMetaById;
}
function resolveMemberHeroMeta(m,isMe,mySnap) {
  const cached = (m && m.player_id && _playerHeroMetaById[m.player_id]) || null;
  if (isMe && mySnap) {
    return {
      level: Math.max(1,mySnap.level || 1),
      xp: mySnap.xp || 0,
      xpNext: Math.max(1,mySnap.xpToNext || 25),
      portrait: (m && m.portrait) || (cached && cached.portrait) || currentPortraitId
    };
  }
  const lv = Math.max(1,Number((cached && cached.hero_level) || 0),Number((m && m.hero_level) || 0));
  const xp = (cached && typeof cached.hero_xp === "number") ? cached.hero_xp : ((m && typeof m.hero_xp === "number") ? m.hero_xp : 0);
  const xpNext = Math.max(1,(cached && typeof cached.hero_xp_next === "number") ? cached.hero_xp_next : ((m && typeof m.hero_xp_next === "number") ? m.hero_xp_next : 25));
  const portrait = (cached && cached.portrait) || (m && m.portrait) || null;
  return {level: lv,xp,xpNext,portrait };
}

let _raidSyncTimer = null;
let _raidSyncActivePartyId = null;
function hideRaidSyncCountdown() {
  if (_raidSyncTimer) {clearInterval(_raidSyncTimer);_raidSyncTimer = null;}
  _raidSyncActivePartyId = null;
  const ov = document.getElementById("raid-sync-countdown-overlay");
  if (ov) ov.classList.add("hidden");
}
function showRaidSyncCountdown(partyId,bossName,endsAtMs,onDone) {
  const ov = document.getElementById("raid-sync-countdown-overlay");
  const titleEl = document.getElementById("raid-sync-title");
  const numEl = document.getElementById("raid-sync-num");
  const subEl = document.getElementById("raid-sync-sub");
  if (_raidSyncTimer && _raidSyncActivePartyId === partyId) return;
  hideRaidSyncCountdown();
  _raidSyncActivePartyId = partyId;
  if (titleEl) titleEl.textContent = `⚔️ ${bossName || "RAID"} STARTING`;
  if (subEl) subEl.textContent = "All party members synced — get ready!";
  if (ov) ov.classList.remove("hidden");
  let lastDisplayed = "";
  const tick = () => {
    const remMs = endsAtMs - Date.now();
    const sec = Math.ceil(remMs / 1000);
    const label = sec > 0 ? String(sec) : "FIGHT!";
    if (numEl && label !== lastDisplayed) {
      lastDisplayed = label;
      numEl.textContent = label;
      numEl.style.animation = "none";
      void numEl.offsetWidth;
      numEl.style.animation = "";
    }
    if (remMs <= 0) {
      clearInterval(_raidSyncTimer);
      _raidSyncTimer = null;
      setTimeout(() => {
          hideRaidSyncCountdown();
          if (typeof onDone === "function") onDone();
        },350);
    }
  };
  tick();
  _raidSyncTimer = setInterval(tick,120);
}
const _launchedRaidPartyIds = new Set();
async function enterCompletedRaidBattle(partyId,baseBattle) {
  const finPartyId = partyId || (baseBattle && baseBattle.party_id) || null;
  if (finPartyId && _launchedRaidPartyIds.has(finPartyId)) return;
  if (finPartyId) _launchedRaidPartyIds.add(finPartyId);
  hideRaidSyncCountdown();
  if (finPartyId) markRaidPartyChatCompleted(finPartyId);
  stopTimers();
  activePartyId = null;
  setRaidLockUi(false);
  const lp = document.getElementById("active-raid-lobby-panel");
  if (lp) lp.classList.add("hidden");
  let merged = Object.assign({},baseBattle || {});
  if (finPartyId && !merged.party_id) merged.party_id = finPartyId;
  if (!Array.isArray(merged.battle_log) || !merged.battle_log.length) {
    for (let attempt = 0;attempt < 2;attempt++) {
      if (!finPartyId) break;
      try {
        const {data: v54b,error: v54e } = await sb.rpc("get_raid_battle_v54",{p_party_id: finPartyId });
        if (!v54e && v54b && Array.isArray(v54b.battle_log) && v54b.battle_log.length) {
          merged = Object.assign({},merged,v54b);
          break;
        }
      } catch (_) {}
      if (attempt === 0) await new Promise(r => setTimeout(r,260));
    }
  }
  const rawMembers = Array.isArray(merged.members) ? merged.members : [];
  if (rawMembers.length) {
    try {await fetchPlayersHeroLevels(rawMembers.map(m => m.player_id));} catch (_) {}
  }
  if (window.DimForestRPG && window.DimForestRPG.spendTurns) {
    window.DimForestRPG.spendTurns(getRaidTurnCost(merged.boss_tier),true);
  }
  return launchBattleWindow(merged);
}
async function refreshLobby() {
  const pollPartyId = activePartyId;
  if (!pollPartyId || _launchedRaidPartyIds.has(pollPartyId)) return;
  const data = await callRpc("get_raid_battle",{
      p_party_id: pollPartyId,p_player_id: currentPlayerId
    },showLobbyMsg);
  if (!data || _launchedRaidPartyIds.has(pollPartyId)) return;
  const rawMembers = Array.isArray(data.members) ? data.members : [];
  if (rawMembers.length) {
    await fetchPlayersHeroLevels(rawMembers.map(m => m.player_id));
  }
  if (_launchedRaidPartyIds.has(pollPartyId)) return;
  if (data.status === "cancelled") {
    if (activePartyId !== pollPartyId) return;
    hideRaidSyncCountdown();
    if (lobbyPollTimer) {clearInterval(lobbyPollTimer);lobbyPollTimer = null;}
    activePartyId = null;
    deactivateRaidPartyChat(true);
    setRaidLockUi(false);
    const lp = document.getElementById("active-raid-lobby-panel");
    if (lp) lp.classList.add("hidden");
    showDashMsg("The raid was cancelled.","error");
    return;
  }
  if (data.status === "won" || data.status === "lost") {
    return enterCompletedRaidBattle(pollPartyId,data);
  }
  if (activePartyId !== pollPartyId) return;
  const members = Array.isArray(data.members) ? data.members : [];
  const joinedCount = members.filter(m => m.status === "joined").length;
  document.getElementById("lobby-boss-name").textContent = `⚔️ ${data.boss_name || "Raid Boss"}`;
  document.getElementById("lobby-boss-tier").textContent = `${(data.boss_tier || "").toUpperCase()} · ${getRaidTurnCost(data.boss_tier)} TURNS`;
  document.getElementById("lobby-members").innerHTML = members.map(m => {
      const isMe = m.player_id === currentPlayerId;
      const snap = isMe && window.DimForestRPG && window.DimForestRPG.getStateSnapshot ? window.DimForestRPG.getStateSnapshot() : null;
      const hm = resolveMemberHeroMeta(m,isMe,snap);
      const pSrc = getPortraitSrc(hm.portrait,m.race,m.player_id || m.nickname);
      const hLv = hm.level;
      const hXp = hm.xp;
      const hXpNext = hm.xpNext;
      return `
 <div class="row">
 <div style="display:flex;align-items:center;gap:10px">
 <img class="row-avatar" src="${pSrc}" alt="${m.nickname}" />
 <span class="hero-level-crest sm" title="Hero Level ${hLv}">${hLv}</span>
 <div>
 <strong>${m.nickname}</strong> <span class="muted">(${m.race})</span>
 ${m.player_id === data.leader_id ? `<span class="badge set" style="margin-left:6px">LEADER</span>` : `<span class="badge" style="margin-left:6px">MEMBER</span>`}
 <div class="muted" style="font-size:0.72rem">${hXp} / ${hXpNext} XP</div>
 </div>
 </div>
 <span class="badge ${m.status === "joined" ? "on" : ""}">${String(m.status || "").toUpperCase()}</span>
 </div>
 `;
  }).join("");
  _lastLobbyMembers = members;
  const leaderObj = members.find(m => m.player_id === data.leader_id);
  const leaderName = leaderObj ? leaderObj.nickname : "Unknown";
  const roleSummary = document.getElementById("lobby-role-summary");
  if (roleSummary) {
    roleSummary.innerHTML = data.is_leader
    ? `Your Role: <span class="badge set">LEADER</span> · Raid Leader: <strong>${leaderName}</strong>`
    : `Your Role: <span class="badge off">MEMBER</span> · Raid Leader: <strong>${leaderName}</strong>`;
  }
  setRaidLockUi(true,{bossName: data.boss_name || "Raid Boss",isLeader: !!data.is_leader,leaderName });
  document.getElementById("lobby-leader-controls").classList.toggle("hidden",!data.is_leader);
  document.getElementById("lobby-waiting-note").classList.toggle("hidden",!!data.is_leader);
  if (data.is_leader) renderLobbyInviteSuggestions(members);
  const isGauntletLobby = data.boss_id === "death_gauntlet";
  const adminSoloOk = typeof isAdminUser === "function" && isAdminUser();
  const minReq = adminSoloOk ? 1 : (isGauntletLobby ? 4 : 2);
  const maxCap = isGauntletLobby ? 6 : 4;
  const startBtn = document.getElementById("btn-start-raid");
  if (startBtn) {
    startBtn.disabled = joinedCount < minReq || joinedCount > maxCap || !!_raidSyncTimer;
    startBtn.textContent = joinedCount < minReq
    ? `⚔️ Start Raid (Need ${minReq}+ · ${joinedCount}/${maxCap})`
    : (adminSoloOk && joinedCount === 1
      ? `⚡ Start Raid Solo (Admin · 1/${maxCap})`
      : `⚔️ Start Raid (${joinedCount}/${maxCap})`);
  }
  if (!data.is_leader && activePartyId && !_raidSyncTimer) {
    try {
      const {data: cdData} = await sb.rpc("get_raid_countdown",{p_party_id: activePartyId });
      if (cdData && cdData.countdown_ends_at) {
        const srvNow = cdData.server_now ? new Date(cdData.server_now).getTime() : Date.now();
        const endsMs = new Date(cdData.countdown_ends_at).getTime();
        const skew = Date.now() - srvNow;
        const localEnds = endsMs + skew;
        if (localEnds > Date.now() + 200) {
          showRaidSyncCountdown(activePartyId,data.boss_name || "Raid Boss",localEnds,() => {
              if (activePartyId) refreshLobby();
          });
        }
      }
    } catch (_) {}
  }
}
async function onCreateRaid(bossId) {
  const meta = RAID_BOSS_META[bossId];
  const rpg = window.DimForestRPG;
  const adminBypass = typeof isAdminUser === "function" && isAdminUser();
  const standingBoss = rpg && rpg.getCurrentRaidBoss ? rpg.getCurrentRaidBoss() : null;
  if (bossId === "death_gauntlet" && !adminBypass) {
    const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
    const killedGrumdor = !!(snap && snap.raidKills && snap.raidKills.sir_grumdor > 0);
    if (!killedGrumdor) {
      return showDashMsg("Defeat Sir Grumdor the Everflame first to unlock the Death Gauntlet Grotto!","error");
    }
  }
  const isDiscovered = adminBypass || !meta || !meta.requiresDiscovery || (rpg && rpg.isRaidDiscovered && rpg.isRaidDiscovered(bossId));
  if (standingBoss !== bossId && !isDiscovered) {
    return showDashMsg(`Meet ${meta ? meta.name : bossId} in ${meta && meta.worldHint ? meta.worldHint : "the World"} first to unlock starting this raid from the Raid tab.`,"error");
  }
  if (activePartyId) {
    return showDashMsg("You are already in an active raid.","error");
  }
  const cost = meta ? getRaidTurnCost(meta.tier) : 8;
  if (!adminBypass && bossId === "sir_grumdor" && !(rpg && rpg.isGrumdorSummoned && rpg.isGrumdorSummoned())) {
    return showDashMsg("Summon Sir Grumdor the Everflame at Arod the Grey using 1 Spectral Eye first.","error");
  }
  const st = raidBossStates[bossId];
  if (st && st.defeated_until && new Date(st.defeated_until).getTime() > Date.now()) {
    const remSec = Math.max(1,Math.ceil((new Date(st.defeated_until).getTime() - Date.now()) / 1000));
    return showDashMsg(`${meta ? meta.name : bossId} was recently defeated! Respawns in ${remSec}s.`,"error");
  }
  if (rpg && rpg.getTurnInfo) {
    const ti = rpg.getTurnInfo();
    if (ti.turns < cost) {
      return showDashMsg(`Need ${cost} turns (have ${ti.turns}/${ti.maxTurns}).`,"error");
    }
  }
  const data = await callRpc("create_raid_party",{p_leader_id: currentPlayerId,p_boss_id: bossId });
  if (data && data.party_id) enterLobby(data.party_id);
}
window.onCreateRaid = onCreateRaid;
const RAID_TURN_COSTS = {easy: 3,medium: 8,hard: 15,super_hard: 22,extreme: 30,gauntlet: 35 };
function getRaidTurnCost(tier) {
  const base = RAID_TURN_COSTS[String(tier || "easy").toLowerCase()] || 5;
  const sfPts = typeof getMyTalentPts === "function" ? getMyTalentPts("raid_secret_finder") : 0;
  if (sfPts <= 0) return base;
  return Math.max(0,Math.round(base * (1 - sfPts * 0.20)));
}
window.getRaidTurnCost = getRaidTurnCost;
const RAID_BOSS_META = {
  wild_dragon: {id: "wild_dragon",name: "Wild Dragon",tier: "easy",turnCost: 3,emoji: "🐉",hp: 598,atk: 31,def: 12,crowns: 200,requiresDiscovery: true,worldHint: "Dim Forest",loot: ["Dim Forest, Crossway & Dunes Rares (Blue)","Gems","Potions"] },
  mossback_troll: {id: "mossback_troll",name: "Mosshide Troll",tier: "easy",turnCost: 3,emoji: "👹",hp: 546,atk: 34,def: 11,crowns: 200,requiresDiscovery: true,worldHint: "The Dunes",loot: ["Dim Forest, Crossway & Dunes Rares (Blue)","Gems","Potions"] },
  ruul_the_mummy: {id: "ruul_the_mummy",name: "Ruul the Mummy",tier: "medium",turnCost: 8,emoji: "🤕",hp: 1144,atk: 58,def: 19,crowns: 400,requiresDiscovery: true,worldHint: "The Dunes",undead: true,loot: ["Dunes & Red Mountains Rares (Blue)","Medium Epics (Purple)","Tier 5 Relics"] },
  bog_hydra: {id: "bog_hydra",name: "Bog Hydra",tier: "medium",turnCost: 8,emoji: "🐍",hp: 1170,atk: 41,def: 20,crowns: 400,requiresDiscovery: true,worldHint: "The Swamplands",poison: true,loot: ["Dunes & Red Mountains Rares (Blue)","Medium Epics (Purple)","Hydra Fang Totem"] },
  mire_wraith: {id: "mire_wraith",name: "Mire Wraith",tier: "medium",turnCost: 8,emoji: "👻",hp: 1092,atk: 58,def: 18,crowns: 400,requiresDiscovery: true,worldHint: "Thorned Crossway",undead: true,dark: true,loot: ["Dunes & Red Mountains Rares (Blue)","Medium Epics (Purple)","Spectral Eye"] },
  ashen_warlord: {id: "ashen_warlord",name: "Ashen Warlord",tier: "medium",turnCost: 8,emoji: "⚔️",hp: 1365,atk: 62,def: 22,crowns: 400,requiresDiscovery: true,worldHint: "Red Mountains",loot: ["Dunes & Red Mountains Rares (Blue)","Medium Epics (Purple)","Building Relics"] },
  magma_golem: {id: "magma_golem",name: "Magma Golem",tier: "hard",turnCost: 15,emoji: "🌋",hp: 3200,atk: 108,def: 36,crowns: 600,requiresDiscovery: true,worldHint: "Red Mountains",loot: ["Obsidian Greatsword (Yellow)","Heart of the Caldera (Yellow)","Red Mtns+ Rares & Epics"] },
  cinder_drake: {id: "cinder_drake",name: "Cinder Drake",tier: "hard",turnCost: 15,emoji: "🔥",hp: 3000,atk: 114,def: 32,crowns: 600,requiresDiscovery: true,worldHint: "Red Mountains",loot: ["Pyre Heart Amulet (Yellow)","Cinderclaw Blade (Yellow)","Red Mtns+ Rares & Epics"] },
  groffin_the_poisonous: {id: "groffin_the_poisonous",name: "Groffin the Poisonous",tier: "super_hard",turnCost: 22,emoji: "☠️",hp: 4667,atk: 66,def: 52,crowns: 800,poison: true,requiresDiscovery: true,worldHint: "The Swamplands",loot: ["Groffin's Blightfang Cleaver (Yellow)","Red Mtns+ Rares & Swamplands/Tunnels Epics","Venomcrown Signet"] },
  polarif_the_golden: {id: "polarif_the_golden",name: "Polarif the Golden",tier: "super_hard",turnCost: 22,emoji: "✨",hp: 4800,atk: 132,def: 50,crowns: 800,holy: true,requiresDiscovery: true,worldHint: "The Swamplands",loot: ["Polarif's Radiant Aegis (Yellow)","Red Mtns+ Rares & Swamplands/Tunnels Epics","Gilded Halo Crest"] },
  sir_grumdor: {id: "sir_grumdor",name: "Sir Grumdor the Everflame",tier: "extreme",turnCost: 30,emoji: "☄️",hp: 6400,atk: 162,def: 72,crowns: 1000,fire: true,weakToFrost: true,requiresDiscovery: true,summonOnly: true,worldHint: "The Swamplands (Arod)",loot: ["All Yellow Legendaries","1/100 Mythics (Glaives, Bahalo Scepter, Sunless Bulwark)","All Relics"] },
  death_gauntlet: {id: "death_gauntlet",name: "Death Gauntlet Grotto",tier: "gauntlet",turnCost: 35,emoji: "🕳️",hp: 14080,atk: 356,def: 158,crowns: 100000,requiresGrumdorKill: true,minPlayers: 4,maxPlayers: 6,loot: ["100,000 ♛","Godlike Crown, Aegis & Greaves of Dragoncrown","1/100 Mythics (Glaives, Bahalo Scepter, Sunless Bulwark)"] }
};
async function renderRaidingTab() {
  const el = document.getElementById("raiding-boss-list");
  if (!el) return;
  await fetchRaidBossStates();
  const tierOrder = [
    {key: "easy",label: "Easy Tier (3T)" },
    {key: "medium",label: "Medium Tier (8T)" },
    {key: "hard",label: "Hard Tier (15T · 2× Hits/Turn)" },
    {key: "super_hard",label: "Super-Hard Tier (22T · The Swamplands · 2× Hits/Turn)" },
    {key: "extreme",label: "Extreme Tier (30T · Summoned)" }
  ];
  const rpg = window.DimForestRPG;
  const grumdorUp = !!(rpg && rpg.isGrumdorSummoned && rpg.isGrumdorSummoned());
  el.innerHTML = tierOrder.map(t => {
      const bosses = Object.values(RAID_BOSS_META).filter(b => b.tier === t.key);
      return `
 <div style="margin-bottom:10px">
 <div class="muted" style="font-weight:700;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:5px">${t.label}</div>
 <div class="raid-boss-grid">
 ${bosses.map(b => {
            const downRow = raidBossStates[b.id];
            const downMs = (downRow && downRow.defeated_until) ? (new Date(downRow.defeated_until).getTime() - Date.now()) : 0;
            const isDown = downMs > 0;
            const downSec = isDown ? Math.max(1,Math.ceil(downMs / 1000)) : 0;
            const adminBypass = typeof isAdminUser === "function" && isAdminUser();
            const discovered = adminBypass || !b.requiresDiscovery || (rpg && rpg.isRaidDiscovered && rpg.isRaidDiscovered(b.id));
            const effCost = getRaidTurnCost(b.tier);
            const canLaunch = discovered && !isDown && !activePartyId && (adminBypass || !b.summonOnly || grumdorUp);
            const traitTag = b.poison ? " · ☠️ 1/3 Poison DoT" : (b.holy ? " · ✨ 1/3 Holy (+10% Vuln)" : "");
            return `
 <div class="row" style="flex-wrap:wrap;${discovered ? "" : "opacity:0.65"}">
 <div style="display:flex;align-items:center;gap:10px;min-width:210px;flex:1">
 <span class="item-icon" style="width:36px;height:36px;font-size:1.3rem">${b.emoji}</span>
 <div>
 <strong>${b.name}</strong>
 ${!discovered
              ? `<span class="badge" style="margin-left:6px">UNDISCOVERED</span>`
              : (isDown
                ? `<span class="badge off" style="margin-left:6px">DOWN ${downSec}s</span>`
                : (b.summonOnly
                  ? (grumdorUp
                    ? `<span class="badge on" style="margin-left:6px">SUMMONED</span>`
                    : `<span class="badge set" style="margin-left:6px">SUMMON (1 SPECTRAL EYE)</span>`)
                  : `<span class="badge on" style="margin-left:6px">ACTIVE</span>`))}
 <span class="turn-cost-pill">${effCost}T</span>
 <div class="muted">${discovered ? `${b.hp.toLocaleString()} HP · ${b.atk} ATK · ${b.def} DEF · ${b.crowns.toLocaleString()} ♛${traitTag}` : `Meet this boss in ${b.worldHint || "the World"} first to unlock.`}</div>
 </div>
 </div>
 <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
 ${discovered
              ? `<button type="button" onclick="onCreateRaid('${b.id}')" ${canLaunch ? "" : "disabled"} title="${isDown ? `Respawns in ${downSec}s` : (b.summonOnly && !grumdorUp ? "Summon at Arod the Grey first" : `Start ${b.name} Raid (${effCost}T)`)}">${isDown ? `⏳ ${downSec}s` : "⚔️ Open Raid"}</button>`
              : `<span class="badge">${b.worldHint || "World"}</span>`}
 </div>
 </div>
 `;
        }).join("")}
 </div>
 </div>
 `;
  }).join("");
  renderDeathGauntletPanel();
  const timerEl = document.getElementById("raid-tab-timer");
  if (timerEl) timerEl.textContent = "All Bosses Active · 1m Respawn";
}
function renderDeathGauntletPanel() {
  const panel = document.getElementById("death-gauntlet-panel");
  const badge = document.getElementById("dg-status-badge");
  const btn = document.getElementById("btn-open-death-gauntlet");
  const costPill = document.getElementById("dg-turn-cost-pill");
  if (!panel || !btn) return;
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  const adminBypass = typeof isAdminUser === "function" && isAdminUser();
  const killedGrumdor = adminBypass || !!(snap && snap.raidKills && snap.raidKills.sir_grumdor > 0);
  const effCost = getRaidTurnCost("gauntlet");
  if (costPill) costPill.textContent = `${effCost}T`;
  const downRow = raidBossStates["death_gauntlet"];
  const downMs = (downRow && downRow.defeated_until) ? (new Date(downRow.defeated_until).getTime() - Date.now()) : 0;
  const isDown = downMs > 0;
  const downSec = isDown ? Math.max(1,Math.ceil(downMs / 1000)) : 0;
  panel.classList.toggle("locked",!killedGrumdor);
  if (!killedGrumdor) {
    if (badge) {badge.className = "badge";badge.textContent = "LOCKED";}
    btn.disabled = true;
    btn.textContent = "🔒 Defeat Sir Grumdor to Unlock";
  } else if (isDown) {
    if (badge) {badge.className = "badge off";badge.textContent = `RESPAWN ${downSec}s`;}
    btn.disabled = true;
    btn.textContent = `⏳ Grotto Resetting (${downSec}s)`;
  } else {
    if (badge) {badge.className = "badge on";badge.textContent = "UNLOCKED · 4–6 PLAYERS";}
    btn.disabled = !!activePartyId;
    btn.textContent = `🕳️ Open Death Gauntlet Raid (${effCost}T)`;
  }
}
window.renderRaidingTab = renderRaidingTab;
function renderLobbyInviteSuggestions(membersOverride = null) {
  const box = document.getElementById("lobby-invite-suggestions");
  if (!box) return;
  const members = Array.isArray(membersOverride) ? membersOverride : _lastLobbyMembers;
  const takenIds = new Set((members || []).map(m => m.player_id));
  const takenNicks = new Set((members || []).map(m => String(m.nickname || "").toLowerCase()));
  const input = document.getElementById("lobby-invite-input");
  const filter = (input && input.value ? input.value.trim().toLowerCase() : "");
  const candidates = (_cachedOtherPlayers || []).filter(p => {
      if (!p || !p.nickname) return false;
      if (p.id === currentPlayerId || takenIds.has(p.id)) return false;
      if (takenNicks.has(String(p.nickname).toLowerCase())) return false;
      if (filter && !String(p.nickname).toLowerCase().includes(filter)) return false;
      return true;
  });
  if (!candidates.length) {
    box.innerHTML = `<span class="muted" style="font-size:0.76rem">${filter ? "No matching players to invite." : "All other players are already in this raid."}</span>`;
    return;
  }
  box.innerHTML = `<span class="muted" style="font-size:0.75rem;margin-right:2px">Suggested invites:</span>` + candidates.slice(0,8).map(p => {
      const pSrc = getPortraitSrc(p.portrait,p.race,p.id || p.nickname);
      const lv = Math.max(1,Number(p.hero_level || 1));
      const safeNick = String(p.nickname).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
      return `<button type="button" class="invite-suggest-chip" onclick="onLobbyInvite('${safeNick}')" title="Click to invite ${safeNick} (Hero Lv.${lv} ${String(p.race || "").toUpperCase()})">
 <img src="${pSrc}" alt="${safeNick}" />
 <span class="invite-suggest-lv">Lv.${lv}</span>
 <span>${safeNick}</span>
 <span style="color:var(--accent)">+</span>
 </button>`;
  }).join("");
}
window.renderLobbyInviteSuggestions = renderLobbyInviteSuggestions;
async function onLobbyInvite(nickOverride = null) {
  const input = document.getElementById("lobby-invite-input");
  const nick = (typeof nickOverride === "string" && nickOverride.trim()) ? nickOverride.trim() : (input ? input.value.trim() : "");
  if (!nick) return;
  const data = await callRpc("invite_to_raid",{
      p_party_id: activePartyId,p_leader_id: currentPlayerId,p_friend_nickname: nick
    },showLobbyMsg);
  if (!data) return;
  if (input) input.value = "";
  showLobbyMsg(`Invited ${data.invited || nick}!`);
  refreshLobby();
}
async function onRespondInvite(partyId,accept) {
  if (accept) {
    const rpg = window.DimForestRPG;
    try {
      const raidsData = await callRpc("get_active_raids",{p_player_id: currentPlayerId },null);
      const found = (Array.isArray(raidsData) ? raidsData : []).find(r => r.party_id === partyId);
      if (found && rpg && rpg.getTurnInfo) {
        const cost = getRaidTurnCost(found.boss_tier);
        const ti = rpg.getTurnInfo();
        if (ti.turns < cost) {
          return showDashMsg(`Need ${cost} turns to join ${found.boss_name} (have ${ti.turns}/${ti.maxTurns}).`,"error");
        }
      }
    } catch (_) {}
  }
  const data = await callRpc("respond_raid_invite",{
      p_party_id: partyId,p_player_id: currentPlayerId,p_accept: accept
  });
  if (!data) return;
  if (accept) return enterLobby(partyId);
  pollInvites();
}
async function onStartRaid() {
  const btn = document.getElementById("btn-start-raid");
  if (btn) btn.disabled = true;
  const partyIdAtClick = activePartyId;
  const bossTitle = (document.getElementById("lobby-boss-name") && document.getElementById("lobby-boss-name").textContent) || "Raid Boss";
  let endsAtMs = Date.now() + 3000;
  try {
    const {data: cdRes,error: cdErr} = await sb.rpc("begin_raid_countdown",{
        p_party_id: partyIdAtClick,
        p_leader_id: currentPlayerId,
        p_seconds: 3
    });
    if (!cdErr && cdRes && cdRes.error) {
      showLobbyMsg(cdRes.error,"error");
      if (btn) btn.disabled = false;
      return;
    }
    if (!cdErr && cdRes && cdRes.countdown_ends_at) {
      const srvNow = cdRes.server_now ? new Date(cdRes.server_now).getTime() : Date.now();
      endsAtMs = new Date(cdRes.countdown_ends_at).getTime() + (Date.now() - srvNow);
    }
  } catch (_) {}
  showRaidSyncCountdown(partyIdAtClick,bossTitle.replace(/^⚔️\s*/,""),endsAtMs,async () => {
      if (!activePartyId || activePartyId !== partyIdAtClick) {
        if (btn) btn.disabled = false;
        return;
      }
      if (lobbyPollTimer) {clearInterval(lobbyPollTimer);lobbyPollTimer = null;}
      let launchedDirect = false;
      try {
        const joinedIds = (_lastLobbyMembers || []).filter(m => m.status === "joined").map(m => m.player_id).filter(Boolean);
        let data = null;
        try {
          const {data: r54,error: e54 } = await sb.rpc("start_raid_party_v54",{
              p_party_id: partyIdAtClick,
              p_leader_id: currentPlayerId,
              p_member_ids: joinedIds.length ? joinedIds : null
          });
          if (!e54 && r54 && !r54.error) {
            data = r54;
          } else if (e54 && /start_raid_party_v54|function/i.test(e54.message || "")) {
            data = await callRpc("start_raid_party",{
                p_party_id: partyIdAtClick,p_leader_id: currentPlayerId
              },showLobbyMsg);
          } else if (e54) {
            showLobbyMsg(e54.message,"error");
          } else if (r54 && r54.error) {
            showLobbyMsg(r54.error,"error");
          }
        } catch (_) {
          data = await callRpc("start_raid_party",{
              p_party_id: partyIdAtClick,p_leader_id: currentPlayerId
            },showLobbyMsg);
        }
        if (data && (data.status === "won" || data.status === "lost")) {
          launchedDirect = true;
          await enterCompletedRaidBattle(partyIdAtClick,data);
        } else if (data) {
          launchedDirect = true;
          await refreshLobby();
        }
      } finally {
        if (!launchedDirect && activePartyId === partyIdAtClick && !lobbyPollTimer) {
          lobbyPollTimer = setInterval(refreshLobby,1500);
        }
        if (btn) btn.disabled = false;
      }
  });
}
async function onCancelRaid() {
  const data = await callRpc("cancel_raid_party",{
      p_party_id: activePartyId,p_leader_id: currentPlayerId
    },showLobbyMsg);
  if (!data) return;
  if (lobbyPollTimer) {clearInterval(lobbyPollTimer);lobbyPollTimer = null;}
  activePartyId = null;
  deactivateRaidPartyChat(true);
  setRaidLockUi(false);
  const lp = document.getElementById("active-raid-lobby-panel");
  if (lp) lp.classList.add("hidden");
  showDashMsg("Raid cancelled.","error");
  loadDashboard();
}
async function onLeaveRaid() {
  const data = await callRpc("leave_raid_party",{
      p_party_id: activePartyId,p_player_id: currentPlayerId
    },showLobbyMsg);
  if (!data) return;
  if (lobbyPollTimer) {clearInterval(lobbyPollTimer);lobbyPollTimer = null;}
  activePartyId = null;
  deactivateRaidPartyChat(false);
  setRaidLockUi(false);
  const lp = document.getElementById("active-raid-lobby-panel");
  if (lp) lp.classList.add("hidden");
  showDashMsg("Left raid lobby.","error");
  loadDashboard();
}
function getLocalRaidLog() {
  if (!currentPlayerId) return [];
  try {
    return JSON.parse(localStorage.getItem("pr_raid_log_" + currentPlayerId) || "[]");
  } catch (_) {return [];}
}
function saveLocalRaidLogEntry(entry) {
  if (!currentPlayerId) return;
  try {
    const list = getLocalRaidLog();
    list.unshift(entry);
    localStorage.setItem("pr_raid_log_" + currentPlayerId,JSON.stringify(list.slice(0,5)));
  } catch (_) {}
}
async function recordRaidHistory(entry) {
  saveLocalRaidLogEntry(entry);
  if (currentPlayerId) {
    try {
      await sb.rpc("record_raid_log",{
          p_player_id: currentPlayerId,
          p_party_id: entry.party_id || null,
          p_boss_id: entry.boss_id || "",
          p_boss_name: entry.boss_name || "Raid Boss",
          p_boss_tier: entry.boss_tier || "easy",
          p_outcome: entry.outcome || "lost",
          p_damage_dealt: entry.damage_dealt || 0,
          p_crowns_earned: entry.crowns_earned || 0,
          p_loot: entry.loot || []
      });
    } catch (_) {}
  }
}
async function loadRaidLog() {
  const el = document.getElementById("raid-log-list");
  if (!el) return;
  let rows = null;
  if (currentPlayerId) {
    try {
      const {data,error } = await sb.rpc("get_raid_log",{p_player_id: currentPlayerId });
      if (!error && Array.isArray(data)) rows = data;
    } catch (_) {}
  }
  const list = ((rows && rows.length) ? rows : getLocalRaidLog()).slice(0,5);
  if (!list.length) {
    el.innerHTML = `<div class="muted">No previous raids recorded yet.</div>`;
    return;
  }
  el.innerHTML = list.map(r => {
      const isWin = r.outcome === "won" || r.outcome === "win";
      const lootArr = Array.isArray(r.loot) ? r.loot : [];
      const lootText = lootArr.length ? lootArr.map(l => (typeof l === "string" ? l : (l.name || l.item_id || "Item"))).join(", ") : "None";
      const crowns = r.crowns_earned || 0;
      const dmg = r.damage_dealt || 0;
      const ts = r.created_at ? new Date(r.created_at).toLocaleString() : (r.time || "");
      return `
 <div class="raid-log-row">
 <div>
 <div>
 <strong>${r.boss_name || "Raid Boss"}</strong>
 <span class="badge ${isWin ? "on" : "off"}" style="margin-left:6px">${isWin ? "VICTORY" : "DEFEAT"}</span>
 </div>
 <div class="raid-log-meta">
 <span>⚔️ Damage dealt: <strong style="color:var(--accent)">${dmg}</strong></span>
 ${crowns > 0 ? `<span>👑 Crowns: <strong>+${crowns}</strong></span>` : ""}
 <span>🎁 Loot: <strong style="color:${lootArr.length ? "#4ce0b3" : "var(--muted)"}">${lootText}</strong></span>
 </div>
 </div>
 <span class="muted" style="font-size:0.74rem;white-space:nowrap">${ts}</span>
 </div>
 `;
  }).join("");
}
window.loadRaidLog = loadRaidLog;
let _activeRaidSkipFn = null;
let _activeRaidCtx = null;
function onSkipRaidReplay() {
  if (typeof _activeRaidSkipFn === "function") _activeRaidSkipFn();
}
window.onSkipRaidReplay = onSkipRaidReplay;
function updateRaidPotionUi() {
  const ctx = _activeRaidCtx;
  const cntEl = document.getElementById("raid-potion-count");
  const medBtn = document.getElementById("raid-btn-med-pot");
  const fullBtn = document.getElementById("raid-btn-full-pot");
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  const medQty = (snap && snap.inventory && snap.inventory.medium_potion) || 0;
  const fullQty = (snap && snap.inventory && snap.inventory.full_health_potion) || 0;
  const left = ctx ? Math.max(0,ctx.maxPotions - ctx.potionsUsed) : 0;
  const me = ctx && ctx.state && ctx.state[currentPlayerId];
  const canDrink = !!(ctx && !ctx.finished && left > 0 && me && me.hp > 0 && me.hp < me.max_hp);
  if (cntEl) cntEl.textContent = `🧪 Potions: ${left}/${ctx ? ctx.maxPotions : 2}`;
  if (medBtn) {
    medBtn.innerHTML = `<span class="df-hotkey">1</span>🧴 Med (+50% HP · ${medQty})`;
    medBtn.disabled = !canDrink || medQty <= 0;
  }
  if (fullBtn) {
    fullBtn.innerHTML = `<span class="df-hotkey">2</span>❤️ Full HP (${fullQty})`;
    fullBtn.disabled = !canDrink || fullQty <= 0;
  }
  const antiBtn = document.getElementById("raid-btn-antidote");
  const antiQty = (snap && snap.inventory && snap.inventory.antidote_potion) || 0;
  const canCure = !!(ctx && !ctx.finished && me && me.hp > 0 && me.poisoned && antiQty > 0);
  if (antiBtn) {
    antiBtn.innerHTML = `<span class="df-hotkey">3</span>🧪 Antidote (${antiQty})`;
    antiBtn.disabled = !canCure;
  }
  const skipBtn = document.getElementById("raid-btn-skip");
  if (skipBtn) {
    skipBtn.innerHTML = `<span class="df-hotkey">4</span>Skip ⏭`;
  }
  if (typeof syncCombatSpeedButtons === "function") syncCombatSpeedButtons();
}
function onRaidDrinkAntidote() {
  const ctx = _activeRaidCtx;
  if (!ctx || ctx.finished) return;
  const me = ctx.state[currentPlayerId];
  if (!me || me.hp <= 0 || !me.poisoned) return;
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.consumeWorldItem || !rpg.consumeWorldItem("antidote_potion",1)) return;
  me.poisoned = false;
  me.antidoteCured = true;
  const left = document.getElementById("log-left");
  if (left) {
    const line = document.createElement("div");
    line.className = "log-entry log-heal";
    line.innerHTML = `<span class="badge turn">ANTIDOTE</span> 🧪 ${me.nickname} drinks Antidote Potion (Thick goo, cures poison) — <span class="heal-glow">Poison Cured!</span>`;
    left.appendChild(line);
    left.scrollTop = left.scrollHeight;
  }
  triggerCardFx(document.getElementById(`raid-card-${me.id}`),"","CURED!","heal-pop");
  ctx.syncPartyCardsAndScoreboard();
  updateRaidPotionUi();
}
window.onRaidDrinkAntidote = onRaidDrinkAntidote;
function onRaidDrinkPotion(potionKey) {
  const ctx = _activeRaidCtx;
  if (!ctx || ctx.finished) return;
  if (ctx.potionsUsed >= ctx.maxPotions) return;
  const me = ctx.state[currentPlayerId];
  if (!me || me.hp <= 0 || me.hp >= me.max_hp) return;
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.consumeWorldItem || !rpg.consumeWorldItem(potionKey,1)) return;
  ctx.potionsUsed += 1;
  const before = me.hp;
  const healAmt = potionKey === "full_health_potion"
  ? (me.max_hp - me.hp)
  : Math.max(1,Math.round(me.max_hp * 0.5));
  me.hp = Math.min(me.max_hp,me.hp + healAmt);
  const actualHeal = me.hp - before;
  const left = document.getElementById("log-left");
  if (left) {
    const line = document.createElement("div");
    line.className = "log-entry log-heal";
    const lbl = potionKey === "full_health_potion" ? "Full Health Potion" : "Medium Potion";
    line.innerHTML = `<span class="badge turn">POTION</span> ${me.nickname} drinks ${lbl} and restores <span class="heal-glow">+${actualHeal} HP</span> (${me.hp}/${me.max_hp})!`;
    left.appendChild(line);
    left.scrollTop = left.scrollHeight;
  }
  triggerCardFx(document.getElementById(`raid-card-${me.id}`),"",`+${actualHeal} HP`,"heal-pop");
  ctx.syncPartyCardsAndScoreboard();
  updateRaidPotionUi();
}
window.onRaidDrinkPotion = onRaidDrinkPotion;
if (!window._raidPotionHotkeyBound) {
  window._raidPotionHotkeyBound = true;
  document.addEventListener("keydown",e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      const bv = document.getElementById("battle-view");
      if (!bv || bv.classList.contains("hidden")) return;
      if (!_activeRaidCtx || _activeRaidCtx.finished) return;
      if (e.key === "1") {
        const b = document.getElementById("raid-btn-med-pot");
        if (b && !b.disabled) {e.preventDefault();onRaidDrinkPotion("medium_potion");}
      } else if (e.key === "2") {
        const b = document.getElementById("raid-btn-full-pot");
        if (b && !b.disabled) {e.preventDefault();onRaidDrinkPotion("full_health_potion");}
      } else if (e.key === "3") {
        const b = document.getElementById("raid-btn-antidote");
        if (b && !b.disabled) {e.preventDefault();onRaidDrinkAntidote();}
      } else if (e.key === "4") {
        const b = document.getElementById("raid-btn-skip");
        if (b && !b.disabled) {e.preventDefault();onSkipRaidReplay();}
      } else if (e.code === "Space" && typeof getCombatPrefs === "function" && getCombatPrefs().spaceHeal) {
        const prefs = getCombatPrefs();
        const b1 = document.getElementById(prefs.healMode === "lowest" ? "raid-btn-med-pot" : "raid-btn-full-pot");
        const b2 = document.getElementById(prefs.healMode === "lowest" ? "raid-btn-full-pot" : "raid-btn-med-pot");
        if (b1 && !b1.disabled) {e.preventDefault();b1.click();}
        else if (b2 && !b2.disabled) {e.preventDefault();b2.click();}
      }
  });
}

let _fwAnimId = null;
function stopDragoncrownFireworks() {
  if (_fwAnimId) {cancelAnimationFrame(_fwAnimId);_fwAnimId = null;}
  const c = document.getElementById("gauntlet-fireworks-canvas");
  if (c) c.classList.add("hidden");
}
function launchDragoncrownFireworks(durationMs = 8500) {
  const canvas = document.getElementById("gauntlet-fireworks-canvas");
  if (!canvas || !canvas.getContext) return;
  stopDragoncrownFireworks();
  canvas.classList.remove("hidden");
  const ctx = canvas.getContext("2d");
  const resize = () => {canvas.width = window.innerWidth;canvas.height = window.innerHeight;};
  resize();
  const colors = ["#fffbe6","#fde047","#4ade80","#fb923c","#38bdf8","#e879f9","#ffffff"];
  const particles = [];
  const spawnBurst = () => {
    const cx = canvas.width * (0.15 + Math.random() * 0.7);
    const cy = canvas.height * (0.14 + Math.random() * 0.44);
    const col = colors[Math.floor(Math.random() * colors.length)];
    const count = 42 + Math.floor(Math.random() * 24);
    for (let i = 0;i < count;i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const spd = 2.2 + Math.random() * 4.8;
      particles.push({
          x: cx,y: cy,
          vx: Math.cos(ang) * spd,vy: Math.sin(ang) * spd,
          life: 1.0,decay: 0.012 + Math.random() * 0.014,
          color: Math.random() < 0.25 ? "#ffffff" : col,
          size: 2 + Math.random() * 2.6
      });
    }
  };
  const started = Date.now();
  let lastBurst = 0;
  spawnBurst();
  spawnBurst();
  const loop = () => {
    const now = Date.now();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (now - started < durationMs - 1400 && now - lastBurst > 420) {
      spawnBurst();
      lastBurst = now;
    }
    for (let i = particles.length - 1;i >= 0;i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.065;
      p.vx *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) {particles.splice(i,1);continue;}
      ctx.globalAlpha = Math.max(0,p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.size,0,Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (now - started < durationMs || particles.length > 0) {
      _fwAnimId = requestAnimationFrame(loop);
    } else {
      stopDragoncrownFireworks();
    }
  };
  _fwAnimId = requestAnimationFrame(loop);
}
window.launchDragoncrownFireworks = launchDragoncrownFireworks;
function launchBattleWindow(battle) {
  if (battleReplayTimer) {clearTimeout(battleReplayTimer);clearInterval(battleReplayTimer);battleReplayTimer = null;}
  if (raidCountdownTimer) {clearInterval(raidCountdownTimer);raidCountdownTimer = null;}
  showOnlyView(battleView);
  document.querySelectorAll(".raid-potion-bar").forEach(b => b.classList.remove("hidden"));
  const members = Array.isArray(battle.members) ? battle.members : [];
  const joined = members.filter(m => m.status === "joined");
  const mySnap = window.DimForestRPG && window.DimForestRPG.getStateSnapshot ? window.DimForestRPG.getStateSnapshot() : null;
  const state = {};
  joined.forEach(m => {
      const isMe = m.player_id === currentPlayerId;
      const hm = resolveMemberHeroMeta(m,isMe,mySnap);
      state[m.player_id] = {
        id: m.player_id,
        nickname: m.nickname,
        race: m.race,
        portraitSrc: getPortraitSrc(hm.portrait,m.race,m.player_id || m.nickname),
        level: hm.level,
        xp: hm.xp,
        xpNext: hm.xpNext,
        hp: m.max_hp,
        max_hp: m.max_hp,
        dmg: 0,
        poisoned: false,
        antidoteCured: false
      };
  });
  stopDragoncrownFireworks();
  const isGauntletBattle = battle.boss_id === "death_gauntlet";
  const waveBannerEl = document.getElementById("gauntlet-wave-banner");
  const waveTextEl = document.getElementById("gauntlet-wave-text");
  const wavePillEl = document.getElementById("gauntlet-wave-pill");
  const twinsWrapEl = document.getElementById("gauntlet-twins-wrap");
  if (waveBannerEl) {waveBannerEl.classList.add("hidden");waveBannerEl.classList.remove("dragoncrown-entry");}
  if (twinsWrapEl) {twinsWrapEl.classList.add("hidden");twinsWrapEl.innerHTML = "";}
  const renderTwinsUi = (twins) => {
    if (!twinsWrapEl) return;
    if (!Array.isArray(twins) || !twins.length) {
      twinsWrapEl.classList.add("hidden");
      return;
    }
    twinsWrapEl.classList.remove("hidden");
    twinsWrapEl.innerHTML = twins.map(tw => {
        const pct = Math.max(0,Math.min(100,Math.round((Math.max(0,tw.hp || 0) / Math.max(1,tw.max_hp || 1)) * 100)));
        const elemCls = String(tw.element || "").toLowerCase() === "frost" ? "frost" : "poison";
        return `<div class="gauntlet-twin-card ${elemCls} ${tw.hp <= 0 ? "ko" : ""}">
 <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:0.8rem;font-weight:700">
 <span>${tw.emoji || "⚔️"} ${escapeHtmlStr(tw.name)}</span>
 <span>${Math.max(0,tw.hp || 0).toLocaleString()} / ${(tw.max_hp || 1).toLocaleString()}</span>
 </div>
 <div class="hp-bar-bg"><div class="hp-bar-fill" style="width:${pct}%;background:${hpColor(pct)}"></div></div>
 </div>`;
    }).join("");
  };
  let curWaveMaxHp = isGauntletBattle ? 598 : (battle.max_boss_hp || 1);
  let curWaveName = isGauntletBattle ? "Wild Dragon" : (battle.boss_name || "Boss");
  let curWaveNum = 1;
  const maxBossHp = battle.max_boss_hp || 1;
  document.getElementById("battle-boss-name").textContent = isGauntletBattle ? `🕳️ Death Gauntlet Grotto` : `🐉 ${battle.boss_name || "Boss"}`;
  setHpBar(document.getElementById("battle-boss-hp-bar"),document.getElementById("battle-boss-hp-text"),curWaveMaxHp,curWaveMaxHp);
  document.getElementById("log-left").innerHTML = "";
  document.getElementById("log-right").innerHTML = "";
  document.getElementById("battle-result").classList.add("hidden");
  const skipBtn = document.getElementById("raid-btn-skip");
  if (skipBtn) skipBtn.classList.remove("hidden");
  if (typeof syncCombatSpeedButtons === "function") syncCombatSpeedButtons();
  const partyWrap = document.getElementById("battle-party-cards");
  if (partyWrap) {
    partyWrap.innerHTML = Object.values(state).map(s => {
        const xpPct = Math.max(0,Math.min(100,Math.round((s.xp / s.xpNext) * 100)));
        return `
 <div id="raid-card-${s.id}" class="raid-member-card">
 <div class="raid-member-top">
 <div id="raid-portrait-wrap-${s.id}" class="ko-portrait-wrap"><img class="topbar-avatar" style="width:42px;height:42px" src="${s.portraitSrc}" alt="${s.nickname}" /></div>
 <span class="hero-level-crest sm" title="Hero Level ${s.level}">${s.level}</span>
 <div style="flex:1;min-width:0">
 <strong style="color:var(--accent);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${s.nickname}</strong>
 <div class="raid-xp-mini"><div class="raid-xp-mini-fill" style="width:${xpPct}%"></div></div>
 <div class="muted" style="font-size:0.68rem">${s.xp} / ${s.xpNext} XP</div>
 </div>
 </div>
 <div class="hp-bar-bg">
 <div id="raid-hp-bar-${s.id}" class="hp-bar-fill" style="width:100%"></div>
 </div>
 <div style="display:flex;justify-content:space-between;font-size:0.74rem">
 <span id="raid-hp-txt-${s.id}" style="font-weight:700">${s.hp} / ${s.max_hp} HP</span>
 <span id="raid-dmg-txt-${s.id}" class="muted">0 dmg</span>
 </div>
 </div>
 `;
    }).join("");
  }
  let _raidSkipInstant = false;
  const syncPartyCardsAndScoreboard = () => {
    Object.values(state).forEach(s => {
        const card = document.getElementById(`raid-card-${s.id}`);
        const pWrap = document.getElementById(`raid-portrait-wrap-${s.id}`);
        const bar = document.getElementById(`raid-hp-bar-${s.id}`);
        const txt = document.getElementById(`raid-hp-txt-${s.id}`);
        const dmgEl = document.getElementById(`raid-dmg-txt-${s.id}`);
        if (card) card.classList.toggle("ko",s.hp <= 0);
        if (pWrap) setPortraitKo(pWrap,s.hp <= 0,_raidSkipInstant);
        if (bar && txt) setHpBar(bar,txt,s.hp,s.max_hp,!!s.poisoned,false);
        if (dmgEl) dmgEl.textContent = `${s.dmg} dmg`;
    });
    document.getElementById("battle-scoreboard").innerHTML = Object.values(state).map(s => `
 <tr>
 <td><img class="table-avatar" src="${s.portraitSrc}" alt="${s.nickname}" /><strong>${s.nickname}</strong></td>
 <td><span class="hero-level-crest sm">${s.level}</span></td>
 <td>${s.hp} / ${s.max_hp}</td>
 <td><strong class="dmg-glow-player" style="font-size:1rem">${s.dmg}</strong></td>
 <td><span class="badge ${s.hp > 0 ? "on" : "off"}">${s.hp > 0 ? "ALIVE" : "KO"}</span></td>
 </tr>
 `).join("");
  };
  syncPartyCardsAndScoreboard();
  const events = Array.isArray(battle.battle_log) ? battle.battle_log : [];
  let idx = 0;
  const EASY_RAID_RARE_POOL = [
    "frost_dagger","frost_armor","frost_shield","mossweave_hood","chest_of_dim_courage","boots_of_evergreen","mossgrip_gloves",
    "bramblehide_helm","vineweave_jerkin","goblin_lords_helm","goblin_lords_boots","thornbarks_sword","thornbarks_shield",
    "briarfang_stiletto","rimebranch_guard","the_dune_burden","sandfire","vulture_chestplate","skull_of_bones"
  ];
  const MEDIUM_RAID_RARE_POOL = [
    "the_dune_burden","sandfire","vulture_chestplate","skull_of_bones",
    "cinder_fang_blade","basalt_bulwark","cinderweave_gloves","ashen_mantle","volcanic_greaves","crown_of_embers",
    "magmaforged_pauldrons","caldera_stompers","drakewing_visor","ashen_scale_buckler","glacier_cinder_treads","obsidian_bulwark_helm"
  ];
  const MEDIUM_RAID_EPIC_POOL = ["frostfang_sovereign","aegis_of_the_dawn","emberheart_cuirass","venomfang_medallion"];
  const RED_MOUNTAINS_UP_RARE_POOL = [
    "cinder_fang_blade","basalt_bulwark","cinderweave_gloves","ashen_mantle","volcanic_greaves","crown_of_embers",
    "magmaforged_pauldrons","caldera_stompers","drakewing_visor","ashen_scale_buckler","glacier_cinder_treads","obsidian_bulwark_helm"
  ];
  const RED_MOUNTAINS_UP_EPIC_POOL = [
    "shatterflame_pendant","aegis_of_frozen_magma","mireglass_dirk","bog_iron_pauldrons",
    "frostfire_executioner","sunken_sovereigns_plate","sandfang_sabre","chitinous_carapace_shield"
  ];
  const ALL_LEGENDARY_POOL = [
    "obsidian_greatsword","heart_of_the_caldera","pyre_heart_amulet","cinderclaw_blade",
    "groffins_blightfang_cleaver","polarifs_radiant_aegis"
  ];
  const RAID_MYTHIC_POOL = ["glaives_of_ahrmatus","scepter_of_buried_bahalo","bulwark_of_sunless_tomb"];
  const V57_RAID_LOOT_TABLES = {
    wild_dragon: {
      gear: EASY_RAID_RARE_POOL,
      relics: [],
      extras: ["white_gem","black_orb","blue_crystal","turn_potion","full_health_potion","army_t2_weapon","army_t2_shield"]
    },
    mossback_troll: {
      gear: EASY_RAID_RARE_POOL,
      relics: [],
      extras: ["white_gem","black_orb","blue_crystal","turn_potion","full_health_potion","army_t2_weapon","army_t2_shield"]
    },
    bog_hydra: {
      epics: MEDIUM_RAID_EPIC_POOL,
      rares: MEDIUM_RAID_RARE_POOL,
      relics: ["relic_hydra_fang_totem","relic_sunken_vein_crystal","relic_cursed_war_ankh","relic_gilded_scarab_key"],
      extras: ["turn_potion","full_health_potion","block_potion","white_gem","blue_crystal","black_orb"]
    },
    mire_wraith: {
      epics: MEDIUM_RAID_EPIC_POOL,
      rares: MEDIUM_RAID_RARE_POOL,
      relics: ["relic_mirebound_crest","relic_spectral_eye","relic_pharaoh_aegis_seal","relic_sandglass_relic"],
      extras: ["block_potion","turn_potion","full_health_potion","white_gem","blue_crystal","black_orb"]
    },
    ruul_the_mummy: {
      epics: MEDIUM_RAID_EPIC_POOL,
      rares: MEDIUM_RAID_RARE_POOL,
      relics: ["relic_cursed_war_ankh","relic_pharaoh_aegis_seal","relic_sandglass_relic","relic_gilded_scarab_key"],
      extras: ["turn_potion","full_health_potion","white_gem","blue_crystal","black_orb"]
    },
    ashen_warlord: {
      epics: MEDIUM_RAID_EPIC_POOL,
      rares: MEDIUM_RAID_RARE_POOL,
      relics: ["relic_hydra_fang_totem","relic_mirebound_crest","relic_spectral_eye","relic_sunken_vein_crystal","relic_cursed_war_ankh","relic_pharaoh_aegis_seal"],
      extras: ["turn_potion","full_health_potion"]
    },
    magma_golem: {
      legendaries: ["obsidian_greatsword","heart_of_the_caldera"],
      hardEpics: RED_MOUNTAINS_UP_EPIC_POOL,
      rares: RED_MOUNTAINS_UP_RARE_POOL,
      relics: ["relic_molten_warcore","relic_magma_forge_ingot","relic_volcanic_sovereign_seal","relic_cursed_war_ankh","relic_gilded_scarab_key"],
      extras: ["full_health_potion","turn_potion","white_gem","blue_crystal","black_orb"]
    },
    cinder_drake: {
      legendaries: ["pyre_heart_amulet","cinderclaw_blade"],
      hardEpics: RED_MOUNTAINS_UP_EPIC_POOL,
      rares: RED_MOUNTAINS_UP_RARE_POOL,
      relics: ["relic_cinderplate_heart","relic_emberseer_prism","relic_pyre_dominion_core","relic_pharaoh_aegis_seal","relic_sandglass_relic"],
      extras: ["full_health_potion","block_potion","white_gem","blue_crystal","black_orb"]
    },
    groffin_the_poisonous: {
      legendaries: ["groffins_blightfang_cleaver","groffins_blightfang_cleaver","obsidian_greatsword","heart_of_the_caldera"],
      hardEpics: RED_MOUNTAINS_UP_EPIC_POOL,
      rares: RED_MOUNTAINS_UP_RARE_POOL,
      relics: ["relic_venomcrown_signet","relic_venomcrown_signet","relic_molten_warcore","relic_magma_forge_ingot","relic_hydra_fang_totem","relic_cursed_war_ankh"],
      extras: ["full_health_potion","turn_potion","block_potion","white_gem","blue_crystal","black_orb"]
    },
    polarif_the_golden: {
      legendaries: ["polarifs_radiant_aegis","polarifs_radiant_aegis","pyre_heart_amulet","cinderclaw_blade"],
      hardEpics: RED_MOUNTAINS_UP_EPIC_POOL,
      rares: RED_MOUNTAINS_UP_RARE_POOL,
      relics: ["relic_gilded_halo_crest","relic_gilded_halo_crest","relic_cinderplate_heart","relic_emberseer_prism","relic_mirebound_crest","relic_pharaoh_aegis_seal"],
      extras: ["full_health_potion","turn_potion","block_potion","white_gem","blue_crystal","black_orb"]
    },
    sir_grumdor: {
      legendaries: ALL_LEGENDARY_POOL,
      hardEpics: RED_MOUNTAINS_UP_EPIC_POOL,
      rares: RED_MOUNTAINS_UP_RARE_POOL,
      relics: ["relic_molten_warcore","relic_cinderplate_heart","relic_emberseer_prism","relic_magma_forge_ingot","relic_venomcrown_signet","relic_gilded_halo_crest","relic_volcanic_sovereign_seal","relic_pyre_dominion_core"],
      extras: ["full_health_potion","turn_potion","block_potion","white_gem","blue_crystal","black_orb"],
      extreme: true
    }
  };
  function rollClientV57RaidLoot(bossKey,tier,rolls) {
    const key = String(bossKey || "").toLowerCase().replace(/\s+/g,"_");
    const cfg = V57_RAID_LOOT_TABLES[key];
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const n = Math.max(1,rolls || 1);
    if (!cfg) return rollClientV45RaidLoot(n);
    const out = [];
    for (let i = 0;i < n;i++) {
      const r = Math.random();
      if (cfg.extreme) {
        if (r < 0.28) out.push(pick(cfg.legendaries));
        else if (r < 0.48) out.push(pick(cfg.hardEpics));
        else if (r < 0.64) out.push(pick(cfg.rares));
        else if (r < 0.84) out.push(pick(cfg.relics));
        else out.push(pick(cfg.extras));
      } else if (cfg.legendaries) {
        if (r < 0.16) out.push(pick(cfg.legendaries));
        else if (cfg.hardEpics && r < 0.34) out.push(pick(cfg.hardEpics));
        else if (r < 0.56) out.push(pick(cfg.rares));
        else if (r < 0.80) out.push(pick(cfg.relics));
        else out.push(pick(cfg.extras));
      } else if (cfg.epics) {
        if (r < 0.16) out.push(pick(cfg.epics));
        else if (cfg.rares && r < 0.46) out.push(pick(cfg.rares));
        else if (cfg.relics && cfg.relics.length && r < 0.74) out.push(pick(cfg.relics));
        else out.push(pick(cfg.extras));
      } else {
        if (r < 0.44) out.push(pick(cfg.gear));
        else out.push(pick(cfg.extras));
      }
    }
    if (cfg.extreme) {
      RAID_MYTHIC_POOL.forEach(mid => {
        if (Math.random() < 0.01) out.push(mid);
      });
    }
    return out;
  }
  function calcRaidRollsForRank(rank,totalPlayers) {
    const n = Math.max(1,totalPlayers || 1);
    if (n === 1) return 3;
    if (n === 2) return rank === 1 ? 3 : 2;
    if (n === 3) return rank === 1 ? 3 : (rank === 2 ? 2 : 1);
    const top3 = Math.max(1,Math.floor(n * 0.20));
    const mid2 = Math.max(1,Math.floor(n * 0.20));
    if (rank <= top3) return 3;
    if (rank <= top3 + mid2) return 2;
    return 1;
  }
  function rollClientV45RaidLoot(rolls) {
    const legPool = [
      {id: "frostfang_sovereign",item_id: "frostfang_sovereign",name: "Frostfang, Blade of the Sovereign",rarity: "legendary",kind: "hero_gear" },
      {id: "aegis_of_the_dawn",item_id: "aegis_of_the_dawn",name: "Aegis of the Dawn",rarity: "legendary",kind: "hero_gear" },
      {id: "emberheart_cuirass",item_id: "emberheart_cuirass",name: "Emberheart Cuirass",rarity: "legendary",kind: "hero_gear" },
      {id: "venomfang_medallion",item_id: "venomfang_medallion",name: "Medallion of the Pale Viper",rarity: "legendary",kind: "hero_gear" }
    ];
    const epicPool = [
      {id: "goblin_lords_helm",item_id: "goblin_lords_helm",name: "The Goblin Lord's Helm",rarity: "epic",kind: "hero_gear" },
      {id: "goblin_lords_boots",item_id: "goblin_lords_boots",name: "The Goblin Lord's Boots",rarity: "epic",kind: "hero_gear" },
      {id: "vulture_chestplate",item_id: "vulture_chestplate",name: "Vulture Chestplate",rarity: "epic",kind: "hero_gear" },
      {id: "skull_of_bones",item_id: "skull_of_bones",name: "Skull of Bones",rarity: "epic",kind: "hero_gear" }
    ];
    const gemPool = [
      {id: "white_gem",item_id: "white_gem",name: "White Gem",rarity: "common",kind: "gem" },
      {id: "black_orb",item_id: "black_orb",name: "Black Orb",rarity: "common",kind: "gem" },
      {id: "blue_crystal",item_id: "blue_crystal",name: "Blue Crystal",rarity: "common",kind: "gem" }
    ];
    const commonPool = [
      {id: "turn_potion",item_id: "turn_potion",name: "Turn Potion",rarity: "rare",kind: "consumable" },
      {id: "full_health_potion",item_id: "full_health_potion",name: "Full Health Potion",rarity: "rare",kind: "consumable" },
      {id: "army_t2_weapon",item_id: "army_t2_weapon",name: "T2 Army Weapon",rarity: "uncommon",kind: "army_gear" },
      {id: "army_t2_shield",item_id: "army_t2_shield",name: "T2 Army Shield",rarity: "uncommon",kind: "army_gear" }
    ];
    const out = [];
    const count = Math.max(1,Math.min(3,rolls || 1));
    for (let i = 0;i < count;i++) {
      if (Math.random() < 0.35) {
        out.push({...epicPool[Math.floor(Math.random() * epicPool.length)] });
      } else if (Math.random() < 0.50) {
        out.push({...gemPool[Math.floor(Math.random() * gemPool.length)] });
      } else {
        out.push({...commonPool[Math.floor(Math.random() * commonPool.length)] });
      }
    }
    return out;
  }
  const showOutcome = async () => {
    _activeRaidSkipFn = null;
    if (skipBtn) skipBtn.classList.add("hidden");
    const resEl = document.getElementById("battle-result");
    const resTxt = document.getElementById("battle-result-text");
    const lootTxt = document.getElementById("battle-loot-text");
    resEl.classList.remove("hidden");
    document.querySelectorAll(".raid-potion-bar").forEach(b => b.classList.add("hidden"));
    try { resEl.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {}
    if (battle.status === "won") {
      if (!battle._v45LootResolved) {
        battle._v45LootResolved = true;
        const rankings = Object.values(state)
        .map(s => ({player_id: s.id,damage: s.dmg || 0 }))
        .sort((a,b) => b.damage - a.damage);
        const myIdx = rankings.findIndex(r => r.player_id === currentPlayerId);
        const myRank = myIdx >= 0 ? myIdx + 1 : rankings.length;
        const myRolls = calcRaidRollsForRank(myRank,rankings.length);
        let claimedLoot = null;
        if (battle.boss_id === "death_gauntlet") {
          claimedLoot = [
            "godlike_crown_dragoncrown",
            "godlike_aegis_dragoncrown",
            "godlike_greaves_dragoncrown"
          ];
          RAID_MYTHIC_POOL.forEach(mid => {
            if (Math.random() < 0.01) claimedLoot.push(mid);
          });
        } else {
          if (currentPlayerId) {
            try {
              const {data: claimData,error: claimErr } = await sb.rpc("claim_raid_loot",{
                  p_party_id: battle.party_id || null,
                  p_player_id: currentPlayerId,
                  p_boss_tier: battle.boss_tier || "easy",
                  p_damage_rankings: rankings,
                  p_boss_id: battle.boss_id || null
              });
              if (!claimErr && claimData && Array.isArray(claimData.loot) && claimData.loot.length) {
                claimedLoot = claimData.loot;
                battle._v45LootServerClaimed = true;
                if (claimData.announced) {
                  battle._notableDropsAnnounced = true;
                  pollChatChannel("world",false);
                }
              }
            } catch (_) {}
          }
          if (!claimedLoot) {
            const claimKey = "pr_raid_claim_" + (battle.party_id || Date.now()) + "_" + (currentPlayerId || "guest");
            try {
              const existing = localStorage.getItem(claimKey);
              if (existing) claimedLoot = JSON.parse(existing);
            } catch (_) {}
            if (!Array.isArray(claimedLoot) || !claimedLoot.length) {
              claimedLoot = rollClientV57RaidLoot(battle.boss_id || battle.boss_name || "",battle.boss_tier || "easy",myRolls);
              try {localStorage.setItem(claimKey,JSON.stringify(claimedLoot));} catch (_) {}
            }
          }
        }
        battle.my_loot = claimedLoot;
        battle._myDamageRank = myRank;
        battle._myLootRolls = claimedLoot.length;
      }
      if (!battle._raidVictoryRecorded && window.DimForestRPG && window.DimForestRPG.recordRaidVictory) {
        battle._raidVictoryRecorded = true;
        let recId = battle.boss_id || "";
        if (!recId && battle.boss_name) {
          const bn = battle.boss_name.toLowerCase();
          if (bn.includes("mummy") || bn.includes("ruul")) recId = "ruul_the_mummy";
          else if (bn.includes("troll")) recId = "mossback_troll";
          else if (bn.includes("wild dragon")) recId = "wild_dragon";
          else if (bn.includes("ashen")) recId = "ashen_warlord";
          else if (bn.includes("magma")) recId = "magma_golem";
          else if (bn.includes("cinder")) recId = "cinder_drake";
          else if (bn.includes("hydra")) recId = "bog_hydra";
          else if (bn.includes("wraith")) recId = "mire_wraith";
          else if (bn.includes("groffin") || bn.includes("poisonous")) recId = "groffin_the_poisonous";
          else if (bn.includes("polarif") || bn.includes("golden")) recId = "polarif_the_golden";
          else if (bn.includes("grumdor") || bn.includes("everflame")) recId = "sir_grumdor";
          else if (bn.includes("gauntlet") || bn.includes("dragoncrown")) recId = "death_gauntlet";
        }
        if (recId) window.DimForestRPG.recordRaidVictory(recId);
      }
      const goblinPts = typeof getMyTalentPts === "function" ? getMyTalentPts("raid_goblin") : 0;
      const baseCrowns = battle.boss_id === "death_gauntlet"
      ? 100000
      : Math.round((battle.crowns_reward || 0) * (1 + goblinPts * 0.10));
      const bonusCrowns = battle.boss_id === "death_gauntlet" ? 0 : Math.round(calcCrownGainBonus(baseCrowns,false));
      if (bonusCrowns > 0 && !battle._bootsBonusPaid) {
        battle._bootsBonusPaid = true;
        awardPlayerCrowns(bonusCrowns,{skipBonuses: true });
      }
      if (!battle._greedyExtraRolled && battle.boss_id !== "death_gauntlet") {
        battle._greedyExtraRolled = true;
        const greedyPts = typeof getMyTalentPts === "function" ? getMyTalentPts("raid_greedy") : 0;
        if (greedyPts > 0 && Math.random() < (greedyPts * 0.01)) {
          const extraDrop = rollClientV57RaidLoot(battle.boss_id || battle.boss_name || "",battle.boss_tier || "easy",1);
          if (Array.isArray(extraDrop) && extraDrop.length) {
            if (!Array.isArray(battle.my_loot)) battle.my_loot = [];
            battle.my_loot.push(extraDrop[0]);
            battle._greedyProc = true;
          }
        }
      }
      if (!battle._elfRaidPotionRolled) {
        battle._elfRaidPotionRolled = true;
        if (getCurrentPlayerRace() === "elf" && Math.random() < 0.01) {
          const pots = [
            {id: "turn_potion",name: "Turn Potion",rarity: "rare" },
            {id: "full_health_potion",name: "Full Health Potion",rarity: "rare" },
            {id: "block_potion",name: "Block Potion",rarity: "rare" }
          ];
          const pick = pots[Math.floor(Math.random() * pots.length)];
          if (!Array.isArray(battle.my_loot)) battle.my_loot = [];
          battle.my_loot.push(pick);
        }
      }
      let dupCrownBonus = 0;
      if (!battle._raidLootGranted && Array.isArray(battle.my_loot) && battle.my_loot.length) {
        battle._raidLootGranted = true;
        battle.my_loot.forEach(entry => {
            const id = typeof entry === "string" ? entry : (entry && (entry.id || entry.item_id));
            if (id === "army_t2_weapon" && lastDashboard && lastDashboard.player) {
              lastDashboard.player.army_t2_swords = (lastDashboard.player.army_t2_swords || 0) + 1;
            } else if (id === "army_t2_shield" && lastDashboard && lastDashboard.player) {
              lastDashboard.player.army_t2_shields = (lastDashboard.player.army_t2_shields || 0) + 1;
            }
        });
        if (window.DimForestRPG && window.DimForestRPG.grantRaidLoot) {
          const res = window.DimForestRPG.grantRaidLoot(battle.my_loot);
          if (res && res.duplicateCrowns > 0) {
            dupCrownBonus = res.duplicateCrowns;
            awardPlayerCrowns(dupCrownBonus,{isMarket: false });
          }
        }
      }
      const rpgSnap = (window.DimForestRPG && window.DimForestRPG.getStateSnapshot) ? window.DimForestRPG.getStateSnapshot() : null;
      const RAID_BOSS_XP = {
        wild_dragon: 1200,mossback_troll: 1200,
        bog_hydra: 3000,mire_wraith: 1000,ruul_the_mummy: 3400,ashen_warlord: 3500,
        magma_golem: 6800,cinder_drake: 7200,
        groffin_the_poisonous: 9500,polarif_the_golden: 9500,
        sir_grumdor: 12000,
        death_gauntlet: 25000
      };
      const tierXpFallback = {easy: 1200,medium: 1000,hard: 7000,super_hard: 9500,extreme: 12000,gauntlet: 25000 };
      const raidXp = RAID_BOSS_XP[battle.boss_id] || tierXpFallback[battle.boss_tier || "easy"] || 1200;
      if (!battle._raidXpGranted && window.DimForestRPG && window.DimForestRPG.grantRawXp) {
        battle._raidXpGranted = true;
        window.DimForestRPG.grantRawXp(raidXp,`${battle.boss_name || "Raid Boss"} victory`);
      }
      const totalCrownsWon = baseCrowns + bonusCrowns + dupCrownBonus;
      resTxt.style.color = "var(--success)";
      if (battle.boss_id === "death_gauntlet") {
        resTxt.innerHTML = `<div class="gauntlet-victory-box">🎆 Congratulations! You have defeated the Dragoncrown and reached the top of the mountain, be proud of your achievement! 🎆</div><div>👑 VICTORY! +${totalCrownsWon.toLocaleString()} ♛ · <span style="color:#6cc4ff">+${raidXp.toLocaleString()} XP</span></div>`;
        if (!battle._fwFired) {
          battle._fwFired = true;
          launchDragoncrownFireworks(9500);
        }
      } else {
        resTxt.innerHTML = `VICTORY! +${totalCrownsWon.toLocaleString()} ♛${bonusCrowns > 0 ? ` (+${bonusCrowns.toLocaleString()} bonus)` : ""}${dupCrownBonus > 0 ? ` (+${dupCrownBonus.toLocaleString()} duplicate gear)` : ""} · <span style="color:#6cc4ff">+${raidXp.toLocaleString()} XP</span>`;
      }
      const resolveRaidLootMeta = (entry) => {
        const id = typeof entry === "string" ? entry : (entry && (entry.id || entry.item_id)) || "";
        const gearMeta = (rpgSnap && rpgSnap.items && id && rpgSnap.items[id]) ? rpgSnap.items[id] : null;
        const bagMeta = (window.WORLD_BAG_CATALOG && id && window.WORLD_BAG_CATALOG[id]) ? window.WORLD_BAG_CATALOG[id] : null;
        const name = (typeof entry === "object" && entry && entry.name) || (gearMeta && gearMeta.name) || (bagMeta && bagMeta.name) || id || "Item";
        const rarity = String((typeof entry === "object" && entry && entry.rarity) || (gearMeta && gearMeta.rarity) || (bagMeta && bagMeta.rarity) || "").toLowerCase();
        return {id,name,rarity };
      };
      if (Array.isArray(battle.my_loot) && battle.my_loot.length) {
        const resolvedLoot = battle.my_loot.map(resolveRaidLootMeta);
        const formatted = resolvedLoot.map(l => {
            const r = l.rarity;
            const cls = r === "godlike" ? "rarity-godlike" : (r === "mythic" ? "rarity-mythic" : (r === "legendary" ? "rarity-legendary" : (r === "set" ? "rarity-set" : (r === "epic" ? "rarity-epic" : (r === "rare" ? "rarity-rare" : (r === "uncommon" ? "rarity-uncommon" : ""))))));
            return cls ? `<span class="${cls}" style="font-weight:700">${l.name}</span>` : l.name;
        }).join(", ");
        const rankNote = battle._myDamageRank ? ` · Damage Rank #${battle._myDamageRank}` : "";
        lootTxt.innerHTML = `<strong style="color:#6cc4ff">+${raidXp.toLocaleString()} XP</strong> · <strong>+${totalCrownsWon.toLocaleString()} ♛</strong> · Drops (${battle.my_loot.length}${rankNote}): ${formatted}`;
        if (!battle._raidDropsFloated && window.animateDropFromProfileToInventory) {
          battle._raidDropsFloated = true;
          setTimeout(() => {
              const lootSrc = document.getElementById("battle-loot-text");
              resolvedLoot.forEach((l,idx) => {
                  const gm = rpgSnap && rpgSnap.items && rpgSnap.items[l.id];
                  const bm = WORLD_BAG_CATALOG[l.id];
                  window.animateDropFromProfileToInventory({
                      id: l.id,
                      name: l.name,
                      icon: (gm && gm.icon) || (bm && bm.icon) || "📦",
                      rarity: l.rarity || "rare"
                    },idx * 260,lootSrc);
              });
            },2000);
        }
        if (!battle._notableDropsAnnounced && (currentSessionToken || currentPlayerId)) {
          const notableDrops = resolvedLoot.filter(l => l.rarity === "godlike" || l.rarity === "mythic" || l.rarity === "legendary" || l.rarity === "set").map(l => ({name: l.name,rarity: l.rarity }));
          if (notableDrops.length) {
            battle._notableDropsAnnounced = true;
            sb.rpc("announce_raid_notable_drops",{
                p_session_token: currentSessionToken || null,
                p_party_id: battle.party_id || activePartyId || null,
                p_drops: notableDrops,
                p_player_id: currentPlayerId || null
            }).then(({error}) => {
                if (error) prLogDebug("error","announce_raid_notable_drops",error.message);
                else pollChatChannel("world",false);
            }).catch(e => prLogDebug("error","announce_raid_notable_drops",String(e && e.message || e)));
          }
        }
      } else {
        lootTxt.innerHTML = `<strong style="color:#6cc4ff">+${raidXp.toLocaleString()} XP</strong> · <strong>+${totalCrownsWon.toLocaleString()} ♛</strong> · No item drops this time.`;
      }
    } else {
      resTxt.style.color = "var(--error)";
      resTxt.textContent = `DEFEATED by ${battle.boss_name || "Boss"}`;
      lootTxt.textContent = "Train more units or upgrade your gear.";
    }
    if (!battle._raidLogSaved) {
      battle._raidLogSaved = true;
      const myState = state[currentPlayerId];
      const myDmg = myState ? (myState.dmg || 0) : 0;
      const baseCrowns = battle.status === "won" ? (battle.crowns_reward || 0) : 0;
      const bootsBonus = battle.status === "won" ? calcCrownGainBonus(baseCrowns) : 0;
      const myLootNames = Array.isArray(battle.my_loot) ? battle.my_loot.map(l => (typeof l === "string" ? l : (l.name || l.item_id || "Item"))) : [];
      recordRaidHistory({
          party_id: battle.party_id || activePartyId || null,
          boss_id: battle.boss_id || "",
          boss_name: battle.boss_name || "Raid Boss",
          boss_tier: battle.boss_tier || "easy",
          outcome: battle.status === "won" ? "won" : "lost",
          damage_dealt: myDmg,
          crowns_earned: baseCrowns + bootsBonus,
          loot: myLootNames,
          time: new Date().toLocaleString()
      });
    }
  };
  const bossMeta = RAID_BOSS_META[battle.boss_id] || Object.values(RAID_BOSS_META).find(b => b.name === battle.boss_name) || {};
  const bossAtk = Number(battle.boss_atk || bossMeta.atk || 52);
  const bossDef = Number(battle.boss_def || bossMeta.def || 10);
  const powerSkills = {
    wild_dragon: {freq: 3,name: "Raging Wing Buffet" },
    mossback_troll: {freq: 3,name: "Seismic Club Slam" },
    ruul_the_mummy: {freq: 2,name: "Sandstorm of Curses" },
    bog_hydra: {freq: 2,name: "Tri-Headed Venom Spray" },
    mire_wraith: {freq: 2,name: "Soul-Rending Wail" },
    ashen_warlord: {freq: 2,name: "Cinder Cleave" },
    magma_golem: {freq: 2,name: "Erupting Magma Quake" },
    cinder_drake: {freq: 2,name: "Cataclysmic Firebreath" },
    groffin_the_poisonous: {freq: 2,name: "Toxic Deluge" },
    polarif_the_golden: {freq: 2,name: "Solar Judgment" }
  };
  const pwrSpec = powerSkills[battle.boss_id] || {freq: battle.boss_tier === "easy" ? 3 : 2,name: "Devastating Cleave" };
  joined.forEach(m => {
      if (state[m.player_id]) {
        state[m.player_id].str = Number(m.str || 10);
        state[m.player_id].def = Number(m.def || 5);
        state[m.player_id].dodge_ch = Number(m.dodge_ch || 0);
        state[m.player_id].block_ch = Number(m.block_ch || 0);
        state[m.player_id].hardened_pct = Number(m.hardened_pct || 0);
      }
  });
  let curBossHp = maxBossHp;
  let bossAtkCount = 0;
  let divergedLive = false;
  let liveTurn = 1;
  const timerWrap = document.getElementById("raid-boss-timer-wrap");
  const timerLbl = document.getElementById("raid-boss-timer-label");
  const timerVal = document.getElementById("raid-boss-timer-val");
  const timerFill = document.getElementById("raid-boss-timer-fill");
  const hideBossTimer = () => {
    if (raidCountdownTimer) {clearInterval(raidCountdownTimer);raidCountdownTimer = null;}
    if (timerWrap) timerWrap.classList.add("hidden");
  };
  _activeRaidCtx = {
    state,
    potionsUsed: 0,
    maxPotions: 2 + (typeof getMyTalentPts === "function" ? getMyTalentPts("raid_drinker") : 0),
    finished: false,
    syncPartyCardsAndScoreboard
  };
  updateRaidPotionUi();
  const isSingleTargetBoss = ["hard","super_hard","extreme","gauntlet"].includes(battle.boss_tier || "");
  const applyEvent = (ev,animate) => {
    if (ev.actor_type === "wave") {
      curWaveNum = ev.wave || curWaveNum;
      curWaveMaxHp = ev.wave_boss_max_hp || curWaveMaxHp;
      curWaveName = ev.wave_boss_name || curWaveName;
      curBossHp = typeof ev.boss_hp === "number" ? ev.boss_hp : curWaveMaxHp;
      document.getElementById("battle-boss-name").textContent = `${ev.wave_boss_emoji || "🐉"} ${curWaveName}`;
      if (waveBannerEl) {
        waveBannerEl.classList.remove("hidden");
        waveBannerEl.classList.toggle("dragoncrown-entry",!!ev.dragoncrown_entry);
        if (waveTextEl) waveTextEl.textContent = ev.dragoncrown_entry ? "🐉 DRAGONCROWN FLIES INTO THE GROTTO!" : (ev.wave_label || `Wave ${curWaveNum}/7`);
        if (wavePillEl) wavePillEl.textContent = `WAVE ${curWaveNum} / 7`;
      }
      renderTwinsUi(ev.twin_bosses || null);
      setHpBar(document.getElementById("battle-boss-hp-bar"),document.getElementById("battle-boss-hp-text"),curBossHp,curWaveMaxHp);
      const wLine = document.createElement("div");
      wLine.className = "log-entry log-powered";
      wLine.innerHTML = `<span class="badge set">WAVE ${curWaveNum}</span> ${escapeHtmlStr(ev.text || "")}`;
      const lCol = document.getElementById("log-left");
      const rCol = document.getElementById("log-right");
      if (lCol) {lCol.appendChild(wLine);lCol.scrollTop = lCol.scrollHeight;}
      if (rCol) {const c2 = wLine.cloneNode(true);rCol.appendChild(c2);rCol.scrollTop = rCol.scrollHeight;}
      return;
    }
    if (typeof ev.wave_boss_max_hp === "number" && ev.wave_boss_max_hp > 0) curWaveMaxHp = ev.wave_boss_max_hp;
    if (ev.twin_bosses) renderTwinsUi(ev.twin_bosses);
    const isPlayer = ev.actor_type === "player";
    const line = document.createElement("div");
    const isPowered = !isPlayer && !!ev.powered;
    const evRawTxt = String(ev.text || "");
    const evStyleCls = (/CRIT!|CRITICAL HIT!/i.test(evRawTxt) ? " log-crit" : "") + (/Double Attack!|Swift Hitter!/i.test(evRawTxt) ? " log-double" : "") + (ev.special === "dodge" || /\bdodges?\b|\bdodged\b/i.test(evRawTxt) ? " log-dodge" : "");
    line.className = "log-entry " + (isPlayer ? "log-player" : ("log-boss" + (isPowered ? " log-powered" : ""))) + evStyleCls;
    const popClass = isPlayer ? "dmg-glow-player" : "dmg-glow-enemy";
    const highlighted = highlightElemLogText(ev.text || "",popClass);
    const el = document.getElementById(isPlayer ? "log-left" : "log-right");
    const pwrTag = isPowered ? `<span class="raid-powered-tag">⚡ ${ev.skill_name || "POWERED"}</span>` : "";
    line.innerHTML = `<span class="badge turn">T${ev.turn}</span> ${pwrTag}${highlighted}`;
    el.appendChild(line);
    el.scrollTop = el.scrollHeight;
    const bossCard = document.getElementById("raid-boss-card");
    if (isPlayer) {
      const member = Object.values(state).find(s => s.id === ev.actor_id || s.nickname === ev.actor);
      if (member) {
        member.dmg += ev.damage || 0;
        if (typeof ev.actor_hp === "number" && !(member.id === currentPlayerId && _activeRaidCtx && _activeRaidCtx.potionsUsed > 0)) {
          member.hp = Math.min(member.max_hp,Math.max(0,ev.actor_hp));
        }
        if (animate) {
          triggerCardFx(document.getElementById(`raid-card-${member.id}`),"df-lunge-right","","");
          triggerCardFx(bossCard,"df-hit-enemy",ev.damage ? `-${ev.damage}` : "","player-hit");
          if (/Swift Hitter/i.test(ev.text || "")) {
            triggerSwiftHitterHpBarFx();
          }
        }
      }
      if (typeof ev.boss_hp === "number") curBossHp = ev.boss_hp;
    } else if (ev.target_id && state[ev.target_id]) {
      const targetObj = state[ev.target_id];
      const prevHp = targetObj.hp;
      const evTxt = String(ev.text || "");
      const psnInfo = parsePoisonEventInfo(evTxt);
      const isPoisonTickEv = psnInfo.isDealsTick;
      if (psnInfo.inflictsStack) {
        targetObj.poisoned = true;
        targetObj.antidoteCured = false;
      }
      if (isPoisonTickEv && psnInfo.cleared) {
        targetObj.poisoned = false;
      }
      if (isPoisonTickEv && targetObj.id === currentPlayerId && targetObj.antidoteCured) {
        line.className = "log-entry log-heal";
        line.innerHTML = `<span class="badge turn">T${ev.turn}</span> 🧪 Antidote neutralized the Poison tick on ${targetObj.nickname}!`;
        if (animate) triggerCardFx(document.getElementById(`raid-card-${ev.target_id}`),"","CURED!","heal-pop");
        if ((ev.target_hp ?? 0) <= 0 && targetObj.hp > 0) divergedLive = true;
      } else {
        const dealt = (ev.special === "dodge") ? 0 : (ev.damage || Math.max(0,prevHp - (ev.target_hp ?? 0)));
        if (ev.target_id === currentPlayerId && _activeRaidCtx && (_activeRaidCtx.potionsUsed > 0 || targetObj.antidoteCured)) {
          targetObj.hp = Math.max(0,prevHp - dealt);
          if ((ev.target_hp ?? 0) <= 0 && targetObj.hp > 0) divergedLive = true;
        } else {
          targetObj.hp = typeof ev.target_hp === "number" ? ev.target_hp : Math.max(0,prevHp - dealt);
        }
        if (targetObj.hp <= 0) targetObj.poisoned = false;
        if (animate) {
          const cardEl = document.getElementById(`raid-card-${ev.target_id}`);
          if (isPoisonTickEv) {
            triggerCardFx(cardEl,"df-hit-player",dealt ? `☠️ -${dealt}` : "","poison-pop");
          } else {
            triggerCardFx(bossCard,"df-lunge-left","","");
            const elemMatch = evTxt.match(/\((?:🔥|❄️|✨)\s*(\d+)\s*(Fire|Frost|Holy)/i);
            const elemVal = elemMatch ? parseInt(elemMatch[1],10) : 0;
            const physVal = elemVal > 0 ? Math.max(0,dealt - elemVal) : dealt;
            if (ev.special === "dodge") {
              triggerCardFx(cardEl,"","DODGE!","heal-pop");
            } else if (ev.special === "block") {
              triggerCardFx(cardEl,dealt ? "df-hit-player" : "",physVal ? `BLOCK! -${physVal}` : "BLOCK!","heal-pop");
              if (elemVal > 0) setTimeout(() => triggerCardFx(cardEl,"",`-${elemVal} ${elemMatch[2]}`,"elem-pop"),260);
            } else {
              triggerCardFx(cardEl,"df-hit-player",physVal ? `-${physVal}` : (dealt ? `-${dealt}` : ""),"enemy-hit");
              if (elemVal > 0) setTimeout(() => triggerCardFx(cardEl,"",`-${elemVal} ${elemMatch[2]}`,"elem-pop"),260);
            }
          }
        }
      }
    }
    setHpBar(document.getElementById("battle-boss-hp-bar"),document.getElementById("battle-boss-hp-text"),curBossHp,curWaveMaxHp);
    syncPartyCardsAndScoreboard();
    updateRaidPotionUi();
  };
  const turnGroups = [];
  events.forEach(ev => {
      const t = ev.turn || 1;
      let grp = turnGroups.length && turnGroups[turnGroups.length - 1].turn === t ? turnGroups[turnGroups.length - 1] : null;
      if (!grp) {
        grp = {turn: t,playerEvents: [],bossEvents: [],isPowered: false,skillName: "" };
        turnGroups.push(grp);
      }
      if (ev.actor_type === "wave") {
        grp = {turn: t,playerEvents: [ev],bossEvents: [],isPowered: false,skillName: "",isWaveHeader: true };
        turnGroups.push(grp);
      } else if (ev.actor_type === "player") {
        if (grp.isWaveHeader) {
          grp = {turn: t,playerEvents: [],bossEvents: [],isPowered: false,skillName: "" };
          turnGroups.push(grp);
        }
        grp.playerEvents.push(ev);
      } else {
        if (grp.isWaveHeader) {
          grp = {turn: t,playerEvents: [],bossEvents: [],isPowered: false,skillName: "" };
          turnGroups.push(grp);
        }
        grp.bossEvents.push(ev);
        if (ev.powered) {grp.isPowered = true;grp.skillName = ev.skill_name || pwrSpec.name;}
      }
  });
  let groupIdx = 0;
  const finishRaidBattle = async () => {
    hideBossTimer();
    if (battleReplayTimer) {clearTimeout(battleReplayTimer);battleReplayTimer = null;}
    if (_activeRaidCtx) _activeRaidCtx.finished = true;
    updateRaidPotionUi();
    if (divergedLive) {
      const wonLive = curBossHp <= 0;
      const wasWon = battle.status === "won";
      battle.status = wonLive ? "won" : "lost";
      if (wonLive && !wasWon && (battle.crowns_reward || 0) > 0) {
        await awardPlayerCrowns(battle.crowns_reward,{skipBonuses: true });
      }
    }
    showOutcome();
  };
  const buildLiveBossEvents = (turnNum) => {
    const alive = Object.values(state).filter(s => s.hp > 0);
    if (!alive.length) return [];
    bossAtkCount += 1;
    const isPowered = (bossAtkCount % pwrSpec.freq === 0);
    let targets;
    if (isSingleTargetBoss) {
      const shuffled = [...alive].sort(() => Math.random() - 0.5);
      targets = shuffled.slice(0,1);
    } else if (isPowered) {
      targets = alive;
    } else {
      const shuffled = [...alive].sort(() => Math.random() - 0.5);
      targets = shuffled.slice(0,Math.min(2,shuffled.length));
    }
    const out = [];
    targets.forEach(t => {
        if (Math.random() < (t.dodge_ch || 0)) {
          out.push({
              turn: turnNum,actor_type: "boss",powered: isPowered,skill_name: isPowered ? pwrSpec.name : "",
              special: "dodge",target_id: t.id,target_hp: t.hp,damage: 0,boss_hp: curBossHp,
              text: `${t.nickname} dodges ${battle.boss_name}'s ${isPowered ? pwrSpec.name : "attack"}!`
          });
        } else if (Math.random() < Math.min(0.65,t.block_ch || 0)) {
          let dmg = rollCombatDamage(isPowered ? bossAtk * 1.30 : bossAtk,t.def || 0);
          if ((t.hardened_pct || 0) > 0) dmg = Math.max(1,Math.round(dmg * (1 - t.hardened_pct)));
          dmg = Math.max(1,Math.round(dmg * 0.5));
          const newHp = Math.max(0,t.hp - dmg);
          out.push({
              turn: turnNum,actor_type: "boss",powered: isPowered,skill_name: isPowered ? pwrSpec.name : "",
              special: "block",target_id: t.id,target_hp: newHp,damage: dmg,boss_hp: curBossHp,
              text: `🛡️ ${t.nickname} blocks ${battle.boss_name}'s ${isPowered ? pwrSpec.name : "attack"} for ${dmg} damage!`
          });
        } else {
          let dmg = rollCombatDamage(isPowered ? bossAtk * 1.30 : bossAtk,t.def || 0);
          if ((t.hardened_pct || 0) > 0) dmg = Math.max(1,Math.round(dmg * (1 - t.hardened_pct)));
          const newHp = Math.max(0,t.hp - dmg);
          out.push({
              turn: turnNum,actor_type: "boss",powered: isPowered,skill_name: isPowered ? pwrSpec.name : "",
              target_id: t.id,target_hp: newHp,damage: dmg,boss_hp: curBossHp,
              text: isPowered
              ? `${battle.boss_name} unleashes ${pwrSpec.name} on ${t.nickname} for ${dmg} damage!`
              : `${battle.boss_name} hits ${t.nickname} for ${dmg} damage`
          });
        }
    });
    return out;
  };
  const runBossCountdown = (isPowered,skillName,onReady) => {
    const totalMs = (typeof getCombatDelay === "function") ? getCombatDelay(2000,1000) : 2000;
    const started = Date.now();
    if (timerWrap) {
      timerWrap.classList.remove("hidden");
      timerWrap.classList.toggle("powered",!!isPowered);
    }
    if (timerLbl) {
      const tgtLabel = isSingleTargetBoss ? "1 target" : (isPowered ? "ALL players" : "2 targets");
      timerLbl.textContent = isPowered
      ? `⚡ ${skillName || pwrSpec.name} (${tgtLabel}) incoming`
      : `⏳ ${curWaveName || battle.boss_name} attacks (${tgtLabel}) in`;
    }
    if (timerVal) timerVal.textContent = (totalMs / 1000).toFixed(1) + "s";
    if (timerFill) timerFill.style.width = "100%";
    if (raidCountdownTimer) clearInterval(raidCountdownTimer);
    raidCountdownTimer = setInterval(() => {
        const rem = Math.max(0,totalMs - (Date.now() - started));
        if (timerVal) timerVal.textContent = (rem / 1000).toFixed(1) + "s";
        if (timerFill) timerFill.style.width = Math.round((rem / totalMs) * 100) + "%";
        if (rem <= 0) {
          clearInterval(raidCountdownTimer);
          raidCountdownTimer = null;
          onReady();
        }
      },80);
  };
  const runLiveTurn = (animate) => {
    if (curBossHp <= 0 || liveTurn > 40) return finishRaidBattle();
    const alivePlayers = Object.values(state).filter(s => s.hp > 0);
    if (!alivePlayers.length) return finishRaidBattle();
    const pEvents = [];
    alivePlayers.forEach(m => {
        if (curBossHp <= 0) return;
        const dmg = rollCombatDamage(m.str || 10,bossDef);
        curBossHp = Math.max(0,curBossHp - dmg);
        pEvents.push({
            turn: liveTurn,actor_type: "player",actor_id: m.id,actor: m.nickname,
            damage: dmg,boss_hp: curBossHp,
            text: `${m.nickname} deals ${dmg} damage to ${battle.boss_name}`
        });
    });
    if (!animate) {
      pEvents.forEach(ev => applyEvent(ev,false));
      if (curBossHp > 0) {
        const bEvs = buildLiveBossEvents(liveTurn);
        bEvs.forEach(ev => applyEvent(ev,false));
      }
      liveTurn += 1;
      return;
    }
    let pi = 0;
    const stepP = () => {
      if (pi < pEvents.length) {
        applyEvent(pEvents[pi++],true);
        battleReplayTimer = setTimeout(stepP,getCombatDelay(280,120));
        return;
      }
      if (curBossHp <= 0) {
        battleReplayTimer = setTimeout(finishRaidBattle,800);
        return;
      }
      const nextPowered = ((bossAtkCount + 1) % pwrSpec.freq === 0);
      runBossCountdown(nextPowered,pwrSpec.name,() => {
          const bEvs = buildLiveBossEvents(liveTurn);
          bEvs.forEach(ev => applyEvent(ev,true));
          liveTurn += 1;
          const allDeadLive = !Object.values(state).some(s => s.hp > 0);
          battleReplayTimer = setTimeout(() => runLiveTurn(true),allDeadLive ? 800 : getCombatDelay(420,180));
      });
    };
    stepP();
  };
  const playNextGroup = () => {
    if (divergedLive) {
      return runLiveTurn(true);
    }
    if (groupIdx >= turnGroups.length) {
      if (curBossHp > 0 && Object.values(state).some(s => s.hp > 0)) {
        divergedLive = true;
        liveTurn = (turnGroups.length ? turnGroups[turnGroups.length - 1].turn : 0) + 1;
        return runLiveTurn(true);
      }
      return finishRaidBattle();
    }
    const grp = turnGroups[groupIdx++];
    liveTurn = grp.turn + 1;
    let pi = 0;
    const stepPlayer = () => {
      if (pi < grp.playerEvents.length) {
        applyEvent(grp.playerEvents[pi++],true);
        battleReplayTimer = setTimeout(stepPlayer,getCombatDelay(280,120));
        return;
      }
      if (!grp.bossEvents.length || curBossHp <= 0) {
        const isFinalBossKill = curBossHp <= 0 && groupIdx >= turnGroups.length;
        battleReplayTimer = setTimeout(playNextGroup,isFinalBossKill ? 800 : getCombatDelay(320,140));
        return;
      }
      runBossCountdown(grp.isPowered,grp.skillName,() => {
          bossAtkCount += 1;
          const hitEvs = grp.bossEvents.filter(ev => !/^☠️\s*Poison deals/i.test(String(ev.text || "")));
          const psnEvs = grp.bossEvents.filter(ev => /^☠️\s*Poison deals/i.test(String(ev.text || "")));
          hitEvs.forEach(ev => applyEvent(ev,true));
          const nextStep = () => {
            const allDeadNow = !Object.values(state).some(s => s.hp > 0);
            const waitMs = allDeadNow ? 800 : getCombatDelay(450,180);
            if (divergedLive) {
              battleReplayTimer = setTimeout(() => runLiveTurn(true),waitMs);
            } else {
              battleReplayTimer = setTimeout(playNextGroup,waitMs);
            }
          };
          if (psnEvs.length) {
            battleReplayTimer = setTimeout(() => {
                psnEvs.forEach(ev => applyEvent(ev,true));
                battleReplayTimer = setTimeout(nextStep,getCombatDelay(650,280));
              },getCombatDelay(950,450));
          } else {
            nextStep();
          }
      });
    };
    stepPlayer();
  };
  _activeRaidSkipFn = () => {
    _raidSkipInstant = true;
    hideBossTimer();
    if (battleReplayTimer) {clearTimeout(battleReplayTimer);battleReplayTimer = null;}
    while (!divergedLive && groupIdx < turnGroups.length) {
      const grp = turnGroups[groupIdx++];
      liveTurn = grp.turn + 1;
      grp.playerEvents.forEach(ev => applyEvent(ev,false));
      if (grp.bossEvents.length && curBossHp > 0) {
        bossAtkCount += 1;
        grp.bossEvents.forEach(ev => applyEvent(ev,false));
      }
    }
    if (divergedLive || (curBossHp > 0 && Object.values(state).some(s => s.hp > 0))) {
      divergedLive = true;
      while (curBossHp > 0 && liveTurn <= 40 && Object.values(state).some(s => s.hp > 0)) {
        runLiveTurn(false);
      }
    }
    finishRaidBattle();
  };
  if (!events.length) return finishRaidBattle();
  battleReplayTimer = setTimeout(playNextGroup,getCombatDelay(750,350));
}

function triggerSwiftHitterHpBarFx() {
  const fxLayer = document.getElementById("raid-boss-hp-fx");
  const hpBg = document.getElementById("raid-boss-hp-bg");
  if (hpBg) {
    hpBg.classList.remove("boss-hp-jolt");
    void hpBg.offsetWidth;
    hpBg.classList.add("boss-hp-jolt");
    setTimeout(() => hpBg.classList.remove("boss-hp-jolt"),460);
  }
  if (!fxLayer) return;
  const spawnSlash = (leftPct,rotDeg,delayMs) => {
    setTimeout(() => {
        const s = document.createElement("div");
        s.className = "swift-slash-fx";
        s.style.left = leftPct + "%";
        s.style.setProperty("--slash-rot",rotDeg + "deg");
        fxLayer.appendChild(s);
        setTimeout(() => s.remove(),380);
      },delayMs);
  };
  spawnSlash(44,-26,0);
  spawnSlash(56,26,145);
  const tag = document.createElement("div");
  tag.className = "swift-slash-tag";
  tag.textContent = "⚡ SWIFT HITTER ×2!";
  fxLayer.appendChild(tag);
  setTimeout(() => tag.remove(),680);
}
window.triggerSwiftHitterHpBarFx = triggerSwiftHitterHpBarFx;

let _wbStateCache = null;
let _wbManualExpand = false;
function toggleWorldBossDetails() {
  _wbManualExpand = !_wbManualExpand;
  const drawer = document.getElementById("wb-body-content");
  const btn = document.getElementById("btn-wb-toggle");
  if (drawer) drawer.classList.toggle("hidden",!_wbManualExpand);
  if (btn) btn.textContent = _wbManualExpand ? "▴ Hide" : "🏆 Board";
}
window.toggleWorldBossDetails = toggleWorldBossDetails;
function onWorldBossTileClick(ev) {
  if (ev && ev.target && ev.target.closest("button,a,input")) return;
  const st = _wbStateCache;
  if (st && st.claimable_cycle_id) return onClaimWorldBossReward();
  const isActive = !st || (st.status === "active" && (st.current_hp || 0) > 0);
  if (isActive) {
    onAttackWorldBoss();
  } else {
    toggleWorldBossDetails();
  }
}
window.onWorldBossTileClick = onWorldBossTileClick;
function onDeathGauntletTileClick(ev) {
  if (ev && ev.target && ev.target.closest("button,a,input")) return;
  const btn = document.getElementById("btn-open-death-gauntlet");
  if (btn && !btn.disabled) onCreateRaid("death_gauntlet");
}
window.onDeathGauntletTileClick = onDeathGauntletTileClick;

async function loadWorldBossState() {
  if (!currentPlayerId) return null;
  try {
    const {data,error } = await sb.rpc("get_world_boss_state",{p_player_id: currentPlayerId });
    if (error || !data || data.error) {
      const lb = document.getElementById("wb-leaderboard-list");
      if (lb && !_wbStateCache) lb.innerHTML = `<div class="muted">Run supabase-v98-patch.sql in Supabase to enable v98 Raids & Crownland King.</div>`;
      return null;
    }
    _wbStateCache = data;
    renderWorldBossPanel(data);
    return data;
  } catch (_) {
    return null;
  }
}
window.loadWorldBossState = loadWorldBossState;

function renderWorldBossPanel(st) {
  if (!st) return;
  const panelEl = document.getElementById("world-boss-panel");
  const colSumEl = document.getElementById("wb-collapsed-summary");
  const toggleBtn = document.getElementById("btn-wb-toggle");
  const nameEl = document.getElementById("wb-boss-name");
  const statusEl = document.getElementById("wb-status-badge");
  const atkBadge = document.getElementById("wb-attacks-badge");
  const hpBar = document.getElementById("wb-hp-bar");
  const hpTxt = document.getElementById("wb-hp-text");
  const myDmgEl = document.getElementById("wb-my-dmg-pill");
  const atkBtn = document.getElementById("btn-attack-world-boss");
  const claimBtn = document.getElementById("btn-claim-wb-reward");
  const claimBtnBar = document.getElementById("btn-claim-wb-reward-bar");
  const adminBtn = document.getElementById("btn-admin-respawn-wb");
  const adminBtnBar = document.getElementById("btn-admin-respawn-wb-bar");
  const legBox = document.getElementById("wb-leg-winners-box");
  const contribEl = document.getElementById("wb-contrib-count");
  const lbEl = document.getElementById("wb-leaderboard-list");
  const isActive = st.status === "active" && (st.current_hp || 0) > 0;
  const remAtk = Math.max(0,Number(st.attacks_remaining ?? 0));
  const hasClaim = !!st.claimable_cycle_id;
  const drawerEl = document.getElementById("wb-body-content");
  if (panelEl) panelEl.classList.remove("wb-collapsed");
  if (drawerEl) drawerEl.classList.toggle("hidden",!_wbManualExpand);
  if (toggleBtn) {
    toggleBtn.classList.remove("hidden");
    toggleBtn.textContent = _wbManualExpand ? "▴ Hide" : "🏆 Board";
  }
  if (colSumEl) colSumEl.classList.add("hidden");
  if (nameEl) nameEl.textContent = st.boss_name || "Crownland King";
  if (statusEl) {
    statusEl.className = "badge " + (isActive ? "on" : "off");
    statusEl.textContent = isActive ? "ACTIVE" : "DEFEATED";
  }
  if (atkBadge) {
    atkBadge.classList.toggle("hidden",!isActive);
    atkBadge.className = "badge " + (remAtk > 0 ? "set" : "off") + (!isActive ? " hidden" : "");
    atkBadge.textContent = `⚔️ ${remAtk} / ${st.attacks_max || 3} Attacks Left`;
  }
  if (hpBar && hpTxt) {
    const cur = Math.max(0,Number(st.current_hp || 0));
    const max = Math.max(1,Number(st.max_hp || 100000));
    const pct = Math.max(0,Math.min(100,Math.round((cur / max) * 100)));
    hpBar.style.width = pct + "%";
    hpBar.style.backgroundColor = hpColor(pct);
    hpTxt.textContent = `${cur.toLocaleString()} / ${max.toLocaleString()} HP (${pct}%)`;
  }
  if (myDmgEl) {
    const rankTxt = st.my_rank ? ` (#${st.my_rank})` : "";
    myDmgEl.innerHTML = `Your Damage: <strong style="color:var(--accent)">${Number(st.my_damage || 0).toLocaleString()}</strong>${rankTxt}`;
  }
  if (atkBtn) {
    const extraCost = Number(st.extra_attack_cost || 2000);
    const myCrowns = Number((lastDashboard && lastDashboard.player && lastDashboard.player.crowns) || 0);
    const isPaidMode = isActive && remAtk <= 0;
    atkBtn.dataset.paid = isPaidMode ? "1" : "0";
    if (!isActive) {
      atkBtn.disabled = true;
      atkBtn.textContent = "👑 Crownland King Defeated";
    } else if (remAtk > 0) {
      atkBtn.disabled = false;
      atkBtn.textContent = `⚔️ Attack Crownland King (${remAtk}/3)`;
    } else {
      atkBtn.disabled = myCrowns < extraCost;
      atkBtn.textContent = myCrowns >= extraCost
      ? `💰 Extra Attack (${extraCost.toLocaleString()} ♛)`
      : `💰 Extra Attack (${extraCost.toLocaleString()} ♛ · Need Crowns)`;
    }
  }
  const claimLabel = `🎁 Claim Top 5 Reward (Rank #${st.claimable_rank || 1})`;
  if (claimBtn) {
    claimBtn.classList.toggle("hidden",!hasClaim);
    if (hasClaim) {
      claimBtn.dataset.cycleId = String(st.claimable_cycle_id);
      claimBtn.textContent = claimLabel;
    }
  }
  if (claimBtnBar) claimBtnBar.classList.add("hidden");
  if (adminBtn) adminBtn.classList.toggle("hidden",!isAdminUser() || isActive);
  if (adminBtnBar) adminBtnBar.classList.add("hidden");
  if (legBox) {
    const wins = Array.isArray(st.legendary_winners) ? st.legendary_winners : [];
    if (!isActive && wins.length) {
      legBox.innerHTML = `<strong style="color:#fb923c">🔥 Random Top 5 Legendary Drops</strong>` + wins.map(w => {
          const cls = w.rarity === "mythic" ? "rarity-mythic" : "rarity-legendary";
          return `<div><strong>${escapeHtmlStr(w.nickname || "Hero")}</strong> won <span class="${cls}" style="font-weight:800">${escapeHtmlStr(w.item_name || w.item_id)}</span>!</div>`;
      }).join("");
      legBox.classList.remove("hidden");
    } else {
      legBox.classList.add("hidden");
    }
  }
  if (contribEl) {
    const cnt = Number(st.total_contributors || 0);
    contribEl.textContent = `${cnt} warrior${cnt === 1 ? "" : "s"}`;
  }
  if (lbEl) {
    const rows = Array.isArray(st.leaderboard) ? st.leaderboard : [];
    if (!rows.length) {
      lbEl.innerHTML = `<div class="muted">No warriors have struck the Crownland King yet — be the first!</div>`;
    } else {
      lbEl.innerHTML = rows.map(r => {
          const isMe = r.player_id === currentPlayerId;
          const medal = r.rank === 1 ? "🥇" : (r.rank === 2 ? "🥈" : (r.rank === 3 ? "🥉" : `#${r.rank}`));
          const topTag = r.rank <= 5 ? ` <span class="badge set" style="font-size:0.62rem">TOP 5</span>` : "";
          const estCrowns = r.rank <= 5 && r.est_crowns ? ` <span class="muted">· ~${Number(r.est_crowns).toLocaleString()} ♛</span>` : "";
          const pSrc = getPortraitSrc(r.portrait,r.race,r.player_id);
          return `<div class="wb-lb-row ${isMe ? "is-me" : ""}">
 <div style="display:flex;align-items:center;gap:7px;min-width:0">
 <strong style="min-width:24px;color:var(--accent)">${medal}</strong>
 <img class="table-avatar" style="width:24px;height:24px;margin-right:0" src="${pSrc}" alt="" />
 <span class="hero-level-crest sm" style="min-width:22px;height:22px;font-size:0.8rem">${r.hero_level || 1}</span>
 <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtmlStr(r.nickname || "Hero")}</strong>${topTag}
 <span class="muted">(${r.hits || 1} hit${(r.hits || 1) === 1 ? "" : "s"})</span>
 </div>
 <span style="flex-shrink:0"><strong style="color:#ffd166">${Number(r.total_damage || 0).toLocaleString()} dmg</strong>${estCrowns}</span>
 </div>`;
      }).join("");
    }
  }
  updateWorldBossTimers();
}

function updateWorldBossTimers() {
  const el = document.getElementById("wb-timer-text");
  if (!el || !_wbStateCache) return;
  const st = _wbStateCache;
  const now = Date.now();
  if (st.status === "defeated") {
    const kb = st.killing_blow_nickname ? `Slain by ${st.killing_blow_nickname} · ` : "";
    el.textContent = `${kb}10% chance to respawn when any Raid Boss dies`;
  } else if ((st.attacks_remaining ?? 3) <= 0 && st.next_attack_at) {
    const rem = Math.max(0,Math.ceil((new Date(st.next_attack_at).getTime() - now) / 1000));
    el.textContent = rem > 0 ? `Next free attack in ${formatMMSS(rem)} · or pay 2,000 ♛` : "Free attack ready!";
    if (rem === 0 && currentTab === "raiding") loadWorldBossState();
  } else {
    el.textContent = "";
  }
}
window.updateWorldBossTimers = updateWorldBossTimers;

async function onAttackWorldBoss() {
  if (!currentPlayerId) return;
  const btn = document.getElementById("btn-attack-world-boss");
  const st = _wbStateCache || {};
  const remAtk = Math.max(0,Number(st.attacks_remaining ?? 0));
  const extraCost = Number(st.extra_attack_cost || 2000);
  const payExtra = (btn && btn.dataset.paid === "1") || remAtk <= 0;
  if (payExtra) {
    const myCrowns = Number((lastDashboard && lastDashboard.player && lastDashboard.player.crowns) || 0);
    if (myCrowns < extraCost) {
      return showDashMsg(`Not enough Crowns (${extraCost.toLocaleString()} ♛ required for an extra attack).`,"error");
    }
  }
  if (btn) btn.disabled = true;
  try {
    if (window.DimForestRPG && window.DimForestRPG.saveRpgStateNow) window.DimForestRPG.saveRpgStateNow();
    const data = await callRpc("attack_world_boss",{p_player_id: currentPlayerId,p_pay_extra: !!payExtra });
    if (!data || !data.ok) {
      await loadWorldBossState();
      return;
    }
    if (typeof data.player_crowns === "number") {
      if (lastDashboard && lastDashboard.player) lastDashboard.player.crowns = data.player_crowns;
      const cEl = document.getElementById("d-crowns");
      if (cEl) cEl.textContent = data.player_crowns;
    }
    launchWorldBossReplay(data);
  } finally {
    if (btn) btn.disabled = false;
  }
}
window.onAttackWorldBoss = onAttackWorldBoss;

function launchWorldBossReplay(res) {
  stopTimers();
  showOnlyView(battleView);
  const maxBossHp = res.max_boss_hp || 100000;
  let curBossHp = typeof res.start_boss_hp === "number" ? res.start_boss_hp : maxBossHp;
  const me = (res.members && res.members[0]) || {
    player_id: currentPlayerId,
    nickname: (lastDashboard && lastDashboard.player && lastDashboard.player.nickname) || "You",
    race: getCurrentPlayerRace(),
    portrait: currentPortraitId,
    hero_level: 1,
    max_hp: 100
  };
  const stateMap = {};
  stateMap[me.player_id] = {
    id: me.player_id,
    nickname: me.nickname,
    race: me.race,
    portraitSrc: getPortraitSrc(me.portrait,me.race,me.player_id),
    level: me.hero_level || 1,
    hp: me.max_hp || 100,
    max_hp: me.max_hp || 100,
    dmg: 0
  };
  document.getElementById("battle-boss-name").textContent = `👑 ${res.boss_name || "Crownland King"} (Solo World Boss)`;
  setHpBar(document.getElementById("battle-boss-hp-bar"),document.getElementById("battle-boss-hp-text"),curBossHp,maxBossHp);
  document.getElementById("log-left").innerHTML = "";
  document.getElementById("log-right").innerHTML = "";
  document.getElementById("battle-result").classList.add("hidden");
  const timerWrap = document.getElementById("raid-boss-timer-wrap");
  if (timerWrap) timerWrap.classList.add("hidden");
  document.querySelectorAll(".raid-potion-bar").forEach(b => b.classList.remove("hidden"));
  const potCount = document.getElementById("raid-potion-count");
  if (potCount) potCount.textContent = "👑 Solo World Boss Assault";
  ["raid-btn-med-pot","raid-btn-full-pot"].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.disabled = true;
  });
  const skipBtn = document.getElementById("raid-btn-skip");
  if (skipBtn) skipBtn.classList.remove("hidden");
  if (typeof syncCombatSpeedButtons === "function") syncCombatSpeedButtons();
  const partyWrap = document.getElementById("battle-party-cards");
  if (partyWrap) {
    const s = stateMap[me.player_id];
    partyWrap.innerHTML = `
 <div id="raid-card-${s.id}" class="raid-member-card">
 <div class="raid-member-top">
 <div id="raid-portrait-wrap-${s.id}" class="ko-portrait-wrap"><img class="topbar-avatar" style="width:42px;height:42px" src="${s.portraitSrc}" alt="${s.nickname}" /></div>
 <span class="hero-level-crest sm">${s.level}</span>
 <div style="flex:1;min-width:0"><strong style="color:var(--accent)">${s.nickname}</strong></div>
 </div>
 <div class="hp-bar-bg"><div id="raid-hp-bar-${s.id}" class="hp-bar-fill" style="width:100%"></div></div>
 <div style="display:flex;justify-content:space-between;font-size:0.74rem">
 <span id="raid-hp-txt-${s.id}" style="font-weight:700">${s.hp} / ${s.max_hp} HP</span>
 <span id="raid-dmg-txt-${s.id}" class="muted">0 dmg</span>
 </div>
 </div>`;
  }
  let _wbSkipInstant = false;
  const syncWbCard = () => {
    const s = stateMap[me.player_id];
    const bar = document.getElementById(`raid-hp-bar-${s.id}`);
    const txt = document.getElementById(`raid-hp-txt-${s.id}`);
    const dEl = document.getElementById(`raid-dmg-txt-${s.id}`);
    const card = document.getElementById(`raid-card-${s.id}`);
    const pWrap = document.getElementById(`raid-portrait-wrap-${s.id}`);
    const pct = Math.max(0,Math.min(100,Math.round((s.hp / Math.max(1,s.max_hp)) * 100)));
    if (bar) {bar.style.width = pct + "%";bar.style.backgroundColor = hpColor(pct);}
    if (txt) txt.textContent = `${s.hp} / ${s.max_hp} HP`;
    if (dEl) dEl.textContent = `${s.dmg.toLocaleString()} dmg`;
    if (card) card.classList.toggle("ko",s.hp <= 0);
    if (pWrap) setPortraitKo(pWrap,s.hp <= 0,_wbSkipInstant);
    const sbEl = document.getElementById("battle-scoreboard");
    if (sbEl) {
      sbEl.innerHTML = `<tr><td><img class="table-avatar" src="${s.portraitSrc}" alt="" /><strong>${s.nickname}</strong></td><td><span class="hero-level-crest sm">${s.level}</span></td><td>${s.hp} / ${s.max_hp}</td><td>${s.dmg.toLocaleString()}</td><td>${s.hp > 0 ? '<span class="badge on">ALIVE</span>' : '<span class="badge off">KO</span>'}</td></tr>`;
    }
  };
  syncWbCard();
  const log = Array.isArray(res.battle_log) ? res.battle_log : [];
  let idx = 0;
  let done = false;
  const bossCard = document.getElementById("raid-boss-card");
  const applyEv = (ev,animate) => {
    const isPlayer = ev.actor_type === "player";
    const line = document.createElement("div");
    const isPowered = !isPlayer && !!ev.powered;
    const evRawTxt = String(ev.text || "");
    const evStyleCls = (/CRIT!|CRITICAL HIT!/i.test(evRawTxt) ? " log-crit" : "") + (/Double Attack!|Swift Hitter!/i.test(evRawTxt) ? " log-double" : "") + (ev.special === "dodge" || /\bdodges?\b|\bdodged\b/i.test(evRawTxt) ? " log-dodge" : "");
    line.className = "log-entry " + (isPlayer ? "log-player" : ("log-boss" + (isPowered ? " log-powered" : ""))) + evStyleCls;
    const popClass = isPlayer ? "dmg-glow-player" : "dmg-glow-enemy";
    const pwrTag = !isPlayer && ev.skill_name ? `<span class="raid-powered-tag">${ev.skill_name}</span>` : "";
    line.innerHTML = `<span class="badge turn">T${ev.turn}</span> ${pwrTag}${highlightElemLogText(ev.text || "",popClass)}`;
    const col = document.getElementById(isPlayer ? "log-left" : "log-right");
    if (col) {col.appendChild(line);col.scrollTop = col.scrollHeight;}
    const s = stateMap[me.player_id];
    if (isPlayer) {
      s.dmg += ev.damage || 0;
      if (typeof ev.actor_hp === "number") s.hp = Math.min(s.max_hp,Math.max(0,ev.actor_hp));
      if (typeof ev.boss_hp === "number") curBossHp = ev.boss_hp;
      if (animate) {
        triggerCardFx(document.getElementById(`raid-card-${s.id}`),"df-lunge-right","","");
        triggerCardFx(bossCard,"df-hit-enemy",ev.damage ? `-${ev.damage}` : "","player-hit");
        if (/Swift Hitter/i.test(ev.text || "")) triggerSwiftHitterHpBarFx();
      }
    } else {
      if (typeof ev.target_hp === "number") s.hp = Math.max(0,ev.target_hp);
      if (animate) {
        triggerCardFx(bossCard,"df-lunge-left","","");
        if (ev.special === "dodge") triggerCardFx(document.getElementById(`raid-card-${s.id}`),"","DODGE!","heal-pop");
        else if (ev.special === "block") triggerCardFx(document.getElementById(`raid-card-${s.id}`),"","BLOCK!","heal-pop");
        else triggerCardFx(document.getElementById(`raid-card-${s.id}`),"df-hit-player",ev.damage ? `-${ev.damage}` : "","enemy-hit");
      }
    }
    setHpBar(document.getElementById("battle-boss-hp-bar"),document.getElementById("battle-boss-hp-text"),curBossHp,maxBossHp);
    syncWbCard();
  };
  const finishWb = () => {
    if (done) return;
    done = true;
    _activeRaidSkipFn = null;
    if (battleReplayTimer) {clearTimeout(battleReplayTimer);battleReplayTimer = null;}
    if (skipBtn) skipBtn.classList.add("hidden");
    const resBox = document.getElementById("battle-result");
    const resTxt = document.getElementById("battle-result-text");
    const lootTxt = document.getElementById("battle-loot-text");
    if (resBox) resBox.classList.remove("hidden");
    const wbXp = Math.max(10,Math.round(Number(res.xp_earned || (Number(res.damage_dealt || 0) * 1.5))));
    if (!res._wbXpGranted && window.DimForestRPG && window.DimForestRPG.grantRawXp) {
      res._wbXpGranted = true;
      window.DimForestRPG.grantRawXp(wbXp,"Crownland King assault");
    }
    if (res.defeated) {
      const wins = Array.isArray(res.legendary_winners) ? res.legendary_winners : [];
      const winStr = wins.length ? ` · Legendary drops: ${wins.map(w => `${w.nickname} (${w.item_name})`).join(", ")}` : "";
      if (resTxt) {resTxt.style.color = "var(--success)";resTxt.textContent = `👑 CROWNLAND KING SLAIN! Dealt ${Number(res.damage_dealt || 0).toLocaleString()} dmg (+${wbXp.toLocaleString()} XP)!`;}
      if (lootTxt) lootTxt.textContent = `Top 5 share 50,000 ♛ + 6 Gems & 1 Tier Relic each${winStr}! Return to Raid to claim.`;
    } else {
      if (resTxt) {resTxt.style.color = "var(--accent)";resTxt.textContent = `⚔️ Solo Assault Ended! Dealt ${Number(res.damage_dealt || 0).toLocaleString()} dmg (+${wbXp.toLocaleString()} XP)!`;}
      if (lootTxt) lootTxt.textContent = `Shared HP remaining: ${Number(res.end_boss_hp || 0).toLocaleString()} / ${maxBossHp.toLocaleString()} (No Regen) · Free attacks left: ${res.attacks_remaining ?? 0}/3`;
    }
  };
  _activeRaidSkipFn = () => {
    _wbSkipInstant = true;
    if (battleReplayTimer) {clearTimeout(battleReplayTimer);battleReplayTimer = null;}
    while (idx < log.length) applyEv(log[idx++],false);
    finishWb();
  };
  const tick = () => {
    if (done) return;
    if (idx >= log.length) {finishWb();return;}
    applyEv(log[idx++],true);
    if (idx >= log.length) {
      const meKo = stateMap[me.player_id].hp <= 0;
      battleReplayTimer = setTimeout(finishWb,meKo ? 800 : getCombatDelay(340,160));
      return;
    }
    battleReplayTimer = setTimeout(tick,getCombatDelay(340,160));
  };
  battleReplayTimer = setTimeout(tick,getCombatDelay(750,350));
}

async function onClaimWorldBossReward() {
  if (!currentPlayerId) return;
  const btn = document.getElementById("btn-claim-wb-reward");
  const btnBar = document.getElementById("btn-claim-wb-reward-bar");
  const cycleId = (btn && btn.dataset.cycleId ? Number(btn.dataset.cycleId) : null) || (btnBar && btnBar.dataset.cycleId ? Number(btnBar.dataset.cycleId) : null);
  if (btn) btn.disabled = true;
  if (btnBar) btnBar.disabled = true;
  try {
    const data = await callRpc("claim_world_boss_reward",{
        p_player_id: currentPlayerId,
        p_cycle_id: cycleId || null
    });
    if (!data || !data.ok) return;
    let dupCrowns = 0;
    const lootArr = Array.isArray(data.loot) ? data.loot : [];
    if (lootArr.length && window.DimForestRPG && window.DimForestRPG.grantRaidLoot) {
      const gRes = window.DimForestRPG.grantRaidLoot(lootArr);
      if (window.animateDropFromProfileToInventory) {
        const _snapWb = window.DimForestRPG.getStateSnapshot ? window.DimForestRPG.getStateSnapshot() : null;
        const _uniqueFloat = Array.from(new Set(lootArr));
        _uniqueFloat.forEach((id,idx) => {
            const gm = _snapWb && _snapWb.items && _snapWb.items[id];
            const bm = WORLD_BAG_CATALOG[id];
            window.animateDropFromProfileToInventory({id,name: (gm && gm.name) || (bm && bm.name) || id,icon: (gm && gm.icon) || (bm && bm.icon) || "📦",rarity: (gm && gm.rarity) || (bm && bm.rarity) || "rare"},idx * 180);
        });
      }
      if (gRes && gRes.duplicateCrowns > 0) {
        dupCrowns = gRes.duplicateCrowns;
        awardPlayerCrowns(dupCrowns,{isMarket: false });
      }
      if (gRes && Array.isArray(gRes.duplicates) && gRes.duplicates.length) data._dupNames = gRes.duplicates;
      if (window.DimForestRPG.forceCloudSync) await window.DimForestRPG.forceCloudSync();
    }
    const rpgSnap = (window.DimForestRPG && window.DimForestRPG.getStateSnapshot) ? window.DimForestRPG.getStateSnapshot() : null;
    const counts = {};
    lootArr.forEach(id => {
        const gm = rpgSnap && rpgSnap.items && rpgSnap.items[id];
        const bm = window.WORLD_BAG_CATALOG && window.WORLD_BAG_CATALOG[id];
        const nm = (gm && gm.name) || (bm && bm.name) || id;
        counts[nm] = (counts[nm] || 0) + 1;
    });
    const dupNote = (Array.isArray(data._dupNames) && data._dupNames.length) ? ` (Duplicate → +${dupCrowns} ♛: ${data._dupNames.join(", ")})` : "";
    const lootSummary = Object.entries(counts).map(([n,c]) => c > 1 ? `${c}× ${n}` : n).join(", ");
    const shareTxt = data.dmg_share != null ? ` · ${data.dmg_share}% dmg share` : "";
    showDashMsg(`👑 Claimed Crownland King Top 5 Reward (Rank #${data.rank}${shareTxt}): +${(Number(data.crowns || 0) + dupCrowns).toLocaleString()} ♛${lootSummary ? ` · Loot: ${lootSummary}` : ""}${dupNote}!`,"success");
    await loadDashboard();
    await loadWorldBossState();
  } finally {
    if (btn) btn.disabled = false;
    if (btnBar) btnBar.disabled = false;
  }
}
window.onClaimWorldBossReward = onClaimWorldBossReward;

async function onAdminRespawnWorldBoss() {
  if (!isAdminUser() || !currentSessionToken) return;
  const data = await callRpc("admin_respawn_world_boss",{p_session_token: currentSessionToken });
  if (!data || !data.ok) return;
  showDashMsg("👑 Crownland King respawned at full 100,000 HP (618 ATK · 3× Hits/Turn) & announced in World Chat!","success");
  pollChatChannel("world",false);
  await loadWorldBossState();
}
window.onAdminRespawnWorldBoss = onAdminRespawnWorldBoss;
function exitBattleToTown() {
  stopDragoncrownFireworks();
  hideRaidSyncCountdown();
  activePartyId = null;
  currentTab = "raiding";
  loadDashboard();
}
let _xpGlowTimer = null;
window.triggerTopbarXpGlow = function() {
  const track = document.getElementById("d-xp-track");
  if (!track) return;
  track.classList.remove("xp-glow");
  void track.offsetWidth;
  track.classList.add("xp-glow");
  if (_xpGlowTimer) clearTimeout(_xpGlowTimer);
  _xpGlowTimer = setTimeout(() => track.classList.remove("xp-glow"),900);
};
function getLocalAttackLog() {
  if (!currentPlayerId) return [];
  try {
    return JSON.parse(localStorage.getItem("pr_atk_log_" + currentPlayerId) || "[]");
  } catch (_) {return [];}
}
function saveLocalAttackLogEntry(entry) {
  if (!currentPlayerId) return;
  try {
    const list = getLocalAttackLog();
    list.unshift(entry);
    localStorage.setItem("pr_atk_log_" + currentPlayerId,JSON.stringify(list.slice(0,50)));
  } catch (_) {}
}
const PVP_NPC_CHALLENGERS = [
  {
    id: "npc_dim_usurper",
    name: "Dim Forest Usurper",
    race: "orc",
    portrait: "orc_2",
    level: 5,
    unlockKey: "dim_forest",
    unlockHint: "Defeat the Dim Forest boss to unlock",
    str: 11,
    def: 11,
    maxHp: 45,
    rewardCrowns: 150,
    rewardCitizens: 1
  },
  {
    id: "npc_living_bark",
    name: "Living Bark",
    race: "elf",
    portrait: "elf_2",
    level: 10,
    unlockKey: "crossway",
    unlockHint: "Defeat the Crossway boss to unlock",
    str: 22,
    def: 18,
    maxHp: 58,
    rewardCrowns: 250,
    rewardCitizens: 1
  },
  {
    id: "npc_khan_maata_brother",
    name: "Khan Maata's Brother",
    race: "human",
    portrait: "npc_khan_brother",
    level: 15,
    unlockKey: "dunes_maata",
    unlockHint: "Defeat Khan Maata in The Dunes to unlock",
    str: 42,
    def: 30,
    maxHp: 110,
    rewardCrowns: 350,
    rewardCitizens: 2
  },
  {
    id: "npc_spawn_of_hungerer",
    name: "Spawn of the Hungerer",
    race: "orc",
    portrait: "npc_hungerer_spawn",
    level: 20,
    unlockKey: "red_mountains_gate",
    unlockHint: "Defeat the Ashen Gatekeeper to unlock",
    str: 72,
    def: 46,
    maxHp: 180,
    rewardCrowns: 500,
    rewardCitizens: 2
  }
];
let _cachedOtherPlayers = [];
let _scryResults = {};
let _activePvp = null;
function getAtkLogSeenKey() {
  return "pr_atklog_seen_" + (currentPlayerId || "guest");
}
function updateAtkLogUnreadBadge(totalCount) {
  const badge = document.getElementById("nav-atklog-badge");
  if (!badge) return;
  if (currentTab === "attacklog") {
    try {localStorage.setItem(getAtkLogSeenKey(),String(totalCount));} catch (_) {}
    badge.classList.add("hidden");
    return;
  }
  let seen = 0;
  try {seen = parseInt(localStorage.getItem(getAtkLogSeenKey()) || "0",10) || 0;} catch (_) {}
  const unread = Math.max(0,totalCount - seen);
  if (unread > 0) {
    badge.textContent = unread > 9 ? "9+" : String(unread);
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
  syncMobileNavBadges();
}
async function checkAtkLogUnread() {
  if (!currentPlayerId) return;
  let count = getLocalAttackLog().length;
  try {
    const {data,error } = await sb.rpc("get_pvp_log",{p_player_id: currentPlayerId });
    if (!error && Array.isArray(data)) count = data.length;
  } catch (_) {}
  updateAtkLogUnreadBadge(count);
}
async function loadAttackLog() {
  const el = document.getElementById("attack-log-list");
  if (!el) return;
  checkPendingPvpXp();
  let rows = null;
  try {
    const {data,error } = await sb.rpc("get_pvp_log",{p_player_id: currentPlayerId });
    if (!error && Array.isArray(data)) rows = data;
  } catch (_) {}
  const list = rows !== null ? rows : getLocalAttackLog();
  try {localStorage.setItem(getAtkLogSeenKey(),String(list.length));} catch (_) {}
  updateAtkLogUnreadBadge(list.length);
  if (!list.length) {
    el.innerHTML = `<div class="muted">None.</div>`;
    return;
  }
  el.innerHTML = list.map(entry => {
      const isWin = entry.outcome ? entry.outcome === "win" : !!entry.won;
      const cls = isWin ? "atk-log-win" : "atk-log-loss";
      const ts = entry.created_at ? new Date(entry.created_at).toLocaleString() : (entry.time || "");
      let text = entry.text || "";
      if (!text) {
        const crowns = entry.crowns_delta ?? entry.crowns_stolen ?? 0;
        const cits = entry.citizens_delta ?? entry.citizens_stolen ?? 0;
        const opp = entry.opponent_name || entry.defender || entry.attacker || "Unknown";
        if (isWin) {
          text = `Victory vs ${opp} — +${crowns} ♛${cits > 0 ? `, +${cits} citizen(s)` : ""}`;
        } else {
          text = `Defeated by ${opp} — -${crowns} ♛${cits > 0 ? `, -${cits} citizen(s)` : ""}`;
        }
      }
      return `
 <div class="atk-log-row">
 <span class="${cls}">${text}</span>
 <span class="muted" style="font-size:0.74rem;white-space:nowrap">${ts}</span>
 </div>
 `;
  }).join("");
}
function formatHidingRemaining(untilIso) {
  if (!untilIso) return "";
  const diffMs = new Date(untilIso).getTime() - Date.now();
  if (diffMs <= 0) return "";
  const sec = Math.ceil(diffMs / 1000);
  return formatMMSS(sec);
}
function getNpcHidingMap() {
  try {
    return JSON.parse(localStorage.getItem("pr_npc_hide_" + (currentPlayerId || "guest")) || "{}");
  } catch (_) {return {};}
}
function setNpcHiding(npcId,minutes) {
  const map = getNpcHidingMap();
  map[npcId] = new Date(Date.now() + minutes * 60 * 1000).toISOString();
  try {localStorage.setItem("pr_npc_hide_" + (currentPlayerId || "guest"),JSON.stringify(map));} catch (_) {}
}
function isZoneChallengerUnlocked(unlockKey) {
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  if (!snap) return false;
  if (unlockKey === "dim_forest") return !!(snap.bubbleFirstKillDone || (snap.defeatedBosses && snap.defeatedBosses.dim_forest));
  if (unlockKey === "crossway") return !!(snap.defeatedBosses && snap.defeatedBosses.crossway);
  if (unlockKey === "dunes_maata") return !!snap.maataDefeated;
  if (unlockKey === "red_mountains_gate") return !!(snap.marfUnlocked || (snap.quests && snap.quests.marf === "completed"));
  return false;
}
function startPvpLiveTimers() {
  if (pvpTimerTick) clearInterval(pvpTimerTick);
  pvpTimerTick = setInterval(() => {
      if (document.hidden || currentTab !== "pvp" || appView.classList.contains("hidden")) return;
      const banner = document.getElementById("pvp-hiding-banner");
      if (banner) {
        const myHide = lastDashboard && lastDashboard.player ? lastDashboard.player.hiding_until : null;
        const rem = formatHidingRemaining(myHide);
        if (rem) {
          banner.className = "badge hiding";
          banner.textContent = `HIDING (${rem})`;
        } else {
          banner.className = "badge hidden";
        }
      }
      let anyExpired = false;
      document.querySelectorAll("[data-hiding-until]").forEach(el => {
          const rem = formatHidingRemaining(el.dataset.hidingUntil);
          if (rem) {
            el.textContent = `HIDING (${rem})`;
          } else {
            anyExpired = true;
          }
      });
      if (anyExpired) loadOtherPlayers();
    },1000);
}
function renderNpcChallengers() {
  const npcEl = document.getElementById("pvp-npc-list");
  if (!npcEl) return;
  const hideMap = getNpcHidingMap();
  npcEl.innerHTML = PVP_NPC_CHALLENGERS.map(npc => {
      const unlocked = isZoneChallengerUnlocked(npc.unlockKey);
      const pSrc = getPortraitSrc(npc.portrait,npc.race,npc.id);
      const hideIso = hideMap[npc.id];
      const hideRem = formatHidingRemaining(hideIso);
      const isHiding = !!hideRem;
      if (!unlocked) {
        return `
 <div class="row pvp-challenger-row" style="opacity:0.6">
 <div style="display:flex;align-items:center;gap:10px">
 <img class="row-avatar" src="${pSrc}" alt="${npc.name}" style="filter:grayscale(0.8)" />
 <div>
 <strong>${formatItemNameHtml(npc.name)}</strong> <span class="badge">LOCKED</span>
 <div class="muted">${npc.unlockHint}</div>
 </div>
 </div>
 <button type="button" class="secondary" disabled>Locked</button>
 </div>
 `;
      }
      return `
 <div class="row pvp-challenger-row">
 <div style="display:flex;align-items:center;gap:10px">
 <img class="row-avatar" src="${pSrc}" alt="${npc.name}" />
 <div>
 <strong>${formatItemNameHtml(npc.name)}</strong> <span class="badge set">NPC</span>
 ${isHiding ? `<span class="badge hiding" data-hiding-until="${hideIso}" style="margin-left:4px">HIDING ${hideRem}</span>` : ""}
 <div class="muted">Lv.${npc.level || 5} · ATK ${formatAtkRange(npc.str)} · DEF ${npc.def} · ${calcDefPct(npc.def)}% DR · ${npc.maxHp} HP · ${npc.rewardCrowns} ♛ + ${npc.rewardCitizens} citizens + PvP XP</div>
 </div>
 </div>
 <button type="button" onclick="onAttackNpcChallenger('${npc.id}')" ${isHiding ? "disabled" : ""}>${isHiding ? "Hiding" : "Attack"}</button>
 </div>
 `;
  }).join("");
}
let _pvpLbCache = null;
let _pvpLbHourBucket = "";
async function loadPvpLeaderboard(force = false) {
  const grid = document.getElementById("pvp-leaderboard-grid");
  if (!grid) return;
  const curHourKey = new Date().toISOString().slice(0,13);
  if (!force && _pvpLbCache && _pvpLbHourBucket === curHourKey) {
    renderPvpLeaderboard(_pvpLbCache);
    return;
  }
  try {
    const {data,error } = await sb.rpc("get_pvp_leaderboard");
    if (!error && data && !data.error) {
      _pvpLbCache = data;
      _pvpLbHourBucket = curHourKey;
      renderPvpLeaderboard(data);
      return;
    }
  } catch (_) {}
  renderPvpLeaderboard(_pvpLbCache || {});
}
window.loadPvpLeaderboard = loadPvpLeaderboard;
function renderPvpLeaderboard(lb) {
  const grid = document.getElementById("pvp-leaderboard-grid");
  if (!grid) return;
  const rpgSnap = (window.DimForestRPG && window.DimForestRPG.getStateSnapshot) ? window.DimForestRPG.getStateSnapshot() : null;
  const cats = [
    {key: "best_attacker",title: "⚔️ Most Attack Wins",fmt: (v) => `${v.toLocaleString()} Attack Win${v === 1 ? "" : "s"}` },
    {key: "best_defender",title: "🛡️ Most Defense Wins",fmt: (v) => `${v.toLocaleString()} Defense Win${v === 1 ? "" : "s"}` },
    {key: "most_valuable_steal",title: "🕵️ Most Valuable Steal",fmt: (v,e) => {
        const iid = e && e.item_id;
        const gm = iid && rpgSnap && rpgSnap.items && rpgSnap.items[iid];
        const bm = iid && WORLD_BAG_CATALOG[iid];
        const nm = (e && e.item_name) || (gm && gm.name) || (bm && bm.name) || iid || "Item";
        const ico = (bm && bm.icon) || (gm && gm.icon) || "📦";
        const rarity = (gm && gm.rarity) || (bm && bm.rarity) || "rare";
        const fromTxt = e && e.target_nickname ? ` <span class="muted" style="font-family:var(--font-body);font-size:0.7rem;font-weight:400">from ${escapeHtmlStr(e.target_nickname)}</span>` : "";
        return `<span class="rarity-${rarity}">${ico} ${escapeHtmlStr(nm)}</span>${e && e.was_equipped ? ' <span class="badge off" style="font-size:0.56rem;padding:0 4px">EQ</span>' : ""}<div style="font-size:0.74rem;color:var(--accent);font-family:var(--font-body)">${v.toLocaleString()} ♛ Market Value${fromTxt}</div>`;
      } },
    {key: "most_crowns_stolen",title: "👑 Most Crowns Stolen",fmt: (v) => `${v.toLocaleString()} ♛` }
  ];
  grid.innerHTML = cats.map(c => {
      const entry = lb && lb[c.key];
      if (!entry || !entry.nickname) {
        return `
 <div class="pvp-lb-card">
 <div class="pvp-lb-cat">${c.title}</div>
 <div class="muted" style="font-size:0.78rem">No contender yet</div>
 </div>
 `;
      }
      const pSrc = getPortraitSrc(entry.portrait,entry.race,entry.id || entry.nickname);
      const lv = Math.max(1,Number(entry.hero_level || 1));
      return `
 <div class="pvp-lb-card">
 <div class="pvp-lb-cat">${c.title}</div>
 <div class="pvp-lb-body">
 <img class="row-avatar" style="width:34px;height:34px" src="${pSrc}" alt="${escapeHtmlStr(entry.nickname)}" />
 <div style="min-width:0;flex:1">
 <div style="display:flex;align-items:center;gap:5px">
 <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtmlStr(entry.nickname)}</strong>
 <span class="badge" style="font-size:0.62rem">Lv.${lv}</span>
 </div>
 <div class="pvp-lb-val">${c.fmt(Number(entry.value || 0),entry)}</div>
 </div>
 </div>
 </div>
 `;
  }).join("");
}
function getWinChanceVerdict(myStr,myDef,myHp,oppStr,oppDef,oppHp) {
  const myDps = Math.max(1,myStr * (1 - calcDefMitigation(oppDef)));
  const oppDps = Math.max(1,oppStr * (1 - calcDefMitigation(myDef)));
  const myTurnsToKill = oppHp / myDps;
  const oppTurnsToKill = myHp / oppDps;
  const ratio = oppTurnsToKill / Math.max(0.01,myTurnsToKill);
  if (ratio >= 1.35) return {cls: "scry-verdict-good",text: "High chance of winning" };
  if (ratio >= 1.05) return {cls: "scry-verdict-mid",text: "You have a decent chance of winning" };
  if (ratio >= 0.85) return {cls: "scry-verdict-warn",text: "Close fight — ±25% variance could decide it" };
  return {cls: "scry-verdict-bad",text: "Risky — opponent outpowers you" };
}
let _pvpExpandedGearId = null;
let _pvpRevengeMap = {};
const _playerGearById = {};
function togglePvpPlayerGear(playerId) {
  _pvpExpandedGearId = (_pvpExpandedGearId === playerId) ? null : playerId;
  renderOtherPlayersList();
}
window.togglePvpPlayerGear = togglePvpPlayerGear;
const _pvpSelectedGearKey = {};
function getEffectivePvpGearItem(item,upg) {
  if (!item) return null;
  const u = Math.max(0,Number(upg) || 0);
  if (u <= 0) return item;
  const clone = {...item,name: `${item.name} +${u}` };
  ["atk","frostAtk","fireAtk","holyAtk","poisonAtk","adaptiveAtk","def","hp"].forEach(stat => {
      if ((clone[stat] || 0) > 0) clone[stat] += u * 2;
  });
  ["dodgeChance","doubleAttackChance","critChance","lifestealChance","stunChance"].forEach(stat => {
      if ((clone[stat] || 0) > 0) clone[stat] = Math.round((clone[stat] + 0.01 * u) * 1000) / 1000;
  });
  ["fullBlockChance","elemBlockChance"].forEach(stat => {
      if ((clone[stat] || 0) > 0) clone[stat] = Math.min(0.02,Math.round((clone[stat] + 0.005 * u) * 1000) / 1000);
  });
  if (clone.crownGainPct > 0) clone.crownGainPct += u * 2;
  if (clone.poisonResistPct > 0) clone.poisonResistPct += u * 2;
  return clone;
}
function buildPvpGearStatSummary(item) {
  if (!item) return "No stat bonuses";
  const parts = [];
  if (item.atk) parts.push(`+${item.atk} ATK`);
  if (item.frostAtk) parts.push(`+${item.frostAtk}❄`);
  if (item.fireAtk) parts.push(`+${item.fireAtk}🔥`);
  if (item.holyAtk) parts.push(`+${item.holyAtk}✨`);
  if (item.poisonAtk) parts.push(`+${item.poisonAtk}☠`);
  if (item.adaptiveAtk) parts.push(`+${item.adaptiveAtk}🌈`);
  if (item.def) parts.push(`+${item.def} DEF`);
  if (item.elemBlockChance) parts.push(`+${Math.round(Math.min(0.02,item.elemBlockChance) * 1000) / 10}% Elem block`);
  if (item.hp) parts.push(`+${item.hp} HP`);
  if (item.poisonResistPct) parts.push(`-${item.poisonResistPct}% PSN`);
  if (item.twoHanded) parts.push("2H");
  if (item.bonusNote) parts.push(item.bonusNote);
  return parts.length ? parts.join(" · ") : "No stat bonuses";
}
function onPvpGearHover(ev,key) {
  const entry = _invRenderedItems[key];
  if (!entry) return;
  showInvTooltip(key,ev);
}
function onPvpGearMove(ev) {
  positionInvTooltip(ev);
}
function onPvpGearLeave() {
  hideInvTooltip();
}
function onPvpGearClick(ev,playerId,slotKey,key) {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  _pvpSelectedGearKey[playerId] = (_pvpSelectedGearKey[playerId] === slotKey) ? null : slotKey;
  renderOtherPlayersList();
  const tip = document.getElementById("inv-hover-tooltip");
  if (tip && _invRenderedItems[key] && ev) {
    showInvTooltip(key,ev);
  }
}
window.onPvpGearHover = onPvpGearHover;
window.onPvpGearMove = onPvpGearMove;
window.onPvpGearLeave = onPvpGearLeave;
window.onPvpGearClick = onPvpGearClick;
function renderPvpPlayerGearDrawer(player) {
  const gData = _playerGearById[player.id] || {};
  const equipped = (gData && typeof gData.equipped === "object" && gData.equipped) ? gData.equipped : {};
  const upgrades = (gData && typeof gData.gear_upgrades === "object" && gData.gear_upgrades) ? gData.gear_upgrades : {};
  const rpg = window.DimForestRPG;
  const catalog = (rpg && rpg.getStateSnapshot && rpg.getStateSnapshot().items) || {};
  const slots = [
    {key: "head",label: "Helm" },
    {key: "shoulder",label: "Shoulder" },
    {key: "necklace",label: "Necklace" },
    {key: "mainHand",label: "Main Hand" },
    {key: "chest",label: "Chest" },
    {key: "offHand",label: "Off Hand" },
    {key: "gloves",label: "Gloves" },
    {key: "feet",label: "Boots" }
  ];
  const selectedSlot = _pvpSelectedGearKey[player.id] || null;
  let selectedDetailHtml = "";
  const chips = slots.map(sl => {
      const itemId = equipped[sl.key];
      const rawItem = itemId ? catalog[itemId] : null;
      if (!rawItem) {
        return `<div class="pvp-gear-chip empty">
 <span class="pvp-gear-chip-ico"><span class="muted">∅</span></span>
 <div class="pvp-gear-chip-info">
 <span class="pvp-gear-chip-slot">${sl.label}</span>
 <span class="pvp-gear-chip-name muted">Empty</span>
 </div>
 </div>`;
      }
      const upg = Number(upgrades[itemId] || 0);
      const item = getEffectivePvpGearItem(rawItem,upg);
      const rCls = item.rarity ? `rarity-${item.rarity}` : "";
      const key = `pvpgear:${player.id}:${sl.key}`;
      _invRenderedItems[key] = {kind: "equipped",slotKey: sl.key,item,rarity: item.rarity,equippedOverride: equipped };
      const isSel = selectedSlot === sl.key;
      const statSummary = buildPvpGearStatSummary(item);
      if (isSel) {
        const pills = buildReadableGearPills(item);
        const setHtml = buildSetInfoHtml(item,equipped);
        selectedDetailHtml = `<div class="pvp-gear-detail" style="margin-top:6px;padding:7px 9px;border-radius:6px;background:rgba(201,162,75,0.08);border:1px solid rgba(201,162,75,0.35);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px">
 <div><strong class="${rCls}">${formatItemNameHtml(item.name)}</strong> <span class="muted">(${sl.label})</span></div>
 <div class="inv-stat-pills">${pills.join("") || `<span class="muted">No stat bonuses</span>`}</div>
 ${setHtml}
 </div>`;
      }
      return `<div class="pvp-gear-chip ${isSel ? "selected" : ""}" style="cursor:pointer;${isSel ? "outline:1.5px solid var(--accent);border-color:var(--accent)" : ""}"
 title="${item.name} — ${statSummary}"
 onclick="onPvpGearClick(event, '${player.id}', '${sl.key}', '${key}')"
 onmouseenter="onPvpGearHover(event, '${key}')"
 onmousemove="onPvpGearMove(event)"
 onmouseleave="onPvpGearLeave()">
 <span class="pvp-gear-chip-ico">${renderGearIcon(item)}</span>
 <div class="pvp-gear-chip-info">
 <span class="pvp-gear-chip-slot">${sl.label}</span>
 <span class="pvp-gear-chip-name ${rCls}">${formatItemNameHtml(item.name)}</span>
 </div>
 </div>`;
  }).join("");
  return `<div class="pvp-gear-drawer">
 <div class="pvp-gear-drawer-head">
 <span>🛡️ ${player.nickname}'s Equipped Gear</span>
 <span class="muted" style="font-weight:400">Hover or click a slot for stats · Scry for Crowns &amp; STR/DEF</span>
 </div>
 <div class="pvp-gear-grid">${chips}</div>
 ${selectedDetailHtml}
 </div>`;
}

function closeStealModal() {
  const bd = document.getElementById("steal-modal-backdrop");
  if (bd) bd.classList.add("hidden");
}
window.closeStealModal = closeStealModal;
async function onStealPlayer(targetId) {
  return showDashMsg("PvP stealing has been removed in Dragoncrown 0.3.","error");
  if (!currentPlayerId || !targetId) return;
  const p = (lastDashboard && lastDashboard.player) || {};
  const meta = getScryerMeta(p.race);
  if ((p.scry_units || 0) < 1) {
    return showDashMsg(`Train at least 1 ${meta.singular} to steal from rival kingdoms.`,"error");
  }
  const bt = getBloodTurnState();
  if (bt.turns < 1) {
    return showDashMsg("Not enough Blood Turns (1 Blood Turn required to steal). Buy a Blood Turn Potion in the Market!","error");
  }
  const target = _cachedOtherPlayers.find(x => x.id === targetId);
  const targetName = target ? target.nickname : "Rival";
  const data = await callRpc("steal_from_player",{p_thief_id: currentPlayerId,p_target_id: targetId });
  if (!data || !data.ok) return;
  spendBloodTurn(1);

  const rpg = window.DimForestRPG;
  const snap = (rpg && rpg.getStateSnapshot) ? rpg.getStateSnapshot() : null;
  let stolenName = "";
  let stolenIconHtml = "💰";
  let stolenRarity = "rare";
  if (data.success && data.stolen_item_id) {
    const gid = data.stolen_item_id;
    const gm = snap && snap.items && snap.items[gid];
    const bm = WORLD_BAG_CATALOG[gid];
    if (gm) {
      stolenName = gm.name;
      stolenIconHtml = renderGearIcon(gm);
      stolenRarity = gm.rarity || "rare";
    } else if (bm) {
      stolenName = bm.name;
      stolenIconHtml = renderGearIcon(gid,bm.icon);
      stolenRarity = bm.rarity || "rare";
    } else {
      stolenName = gid;
      stolenIconHtml = "📦";
    }
  }

  const bd = document.getElementById("steal-modal-backdrop");
  const stage = document.getElementById("steal-stage");
  const titleEl = document.getElementById("steal-modal-title");
  const badgeEl = document.getElementById("steal-modal-tier-badge");
  const tgtSlot = document.getElementById("steal-target-slot");
  const tgtLbl = document.getElementById("steal-target-lbl");
  const carried = document.getElementById("steal-carried-item");
  const resEl = document.getElementById("steal-modal-result");
  const subEl = document.getElementById("steal-modal-sub");
  if (titleEl) titleEl.textContent = `🕵️ Stealing from ${data.target_nickname || targetName}`;
  if (badgeEl) {
    const diffSign = (data.scry_diff || 0) >= 0 ? `+${data.scry_diff || 0}` : `${data.scry_diff || 0}`;
    badgeEl.textContent = `Scry ${diffSign} (${data.my_scry || 0} vs ${data.target_scry || 0})`;
    badgeEl.className = "badge " + ((data.scry_diff || 0) >= 10 ? "on" : ((data.scry_diff || 0) > 0 ? "set" : "off"));
  }
  if (tgtLbl) tgtLbl.textContent = (data.target_nickname || targetName).slice(0,10);
  if (tgtSlot) tgtSlot.innerHTML = data.success ? (data.stolen_item_id ? stolenIconHtml : "👑") : "🔒";
  if (carried) carried.innerHTML = data.stolen_item_id ? stolenIconHtml : "👑";
  if (resEl) {resEl.style.color = "var(--accent)";resEl.textContent = "Reaching into rival vault…";}
  if (subEl) subEl.textContent = `Tier: ${data.tier_label || "Scry"}`;
  if (stage) {
    stage.classList.remove("anim-success","anim-fail");
    void stage.offsetWidth;
    stage.classList.add(data.success ? "anim-success" : "anim-fail");
  }
  if (bd) bd.classList.remove("hidden");

  if (data.success) {
    if (typeof data.thief_crowns === "number") {
      p.crowns = clampCrowns(data.thief_crowns);
      const cEl = document.getElementById("d-crowns");
      if (cEl) cEl.textContent = p.crowns.toLocaleString();
    }
    if (data.stolen_item_id && rpg && rpg.grantRaidLoot) {
      rpg.grantRaidLoot([data.stolen_item_id]);
    }
    if (typeof loadPvpLeaderboard === "function") loadPvpLeaderboard(true);
    setTimeout(() => {
        if (resEl) {
          resEl.style.color = "var(--success)";
          const itemTxt = data.stolen_item_id
          ? ` + Stole ${stolenName}${data.was_equipped ? " (EQUIPPED!)" : ""}!`
          : "";
          resEl.textContent = `✅ Heist Successful! +${Number(data.crowns_stolen || 0).toLocaleString()} ♛${itemTxt}`;
        }
        if (subEl) subEl.textContent = `Stole 20%–30% on-hand Crowns · Flat Scry Lead: ${data.scry_diff >= 0 ? "+" : ""}${data.scry_diff}`;
        if (data.stolen_item_id && window.animateDropFromProfileToInventory) {
          window.animateDropFromProfileToInventory({id: data.stolen_item_id,name: stolenName,icon: "📦",rarity: stolenRarity },0,document.getElementById("steal-target-slot"));
        }
      },1150);
  } else {
    if (typeof data.remaining_scry === "number") {
      p.scry_units = data.remaining_scry;
      renderArmyRanks(p.race,p.strength_units,p.defense_units,p.scry_units);
      if (rpg && rpg.setScryUnits) rpg.setScryUnits(p.scry_units);
    }
    setTimeout(() => {
        if (resEl) {resEl.style.color = "var(--error)";resEl.textContent = `✕ Heist Failed! ${data.message || "Caught by rival wards!"}`;}
        if (subEl) subEl.textContent = `Your Scry (${data.my_scry || 0}) vs Target Scry (${data.target_scry || 0}) · Train more Scryers or equip Scry gear!`;
      },950);
  }
}
window.onStealPlayer = onStealPlayer;
async function onScryPlayer(targetId) {
  const p = (lastDashboard && lastDashboard.player) || {};
  const meta = getScryerMeta(p.race);
  const myScry = p.scry_units || 0;
  if (myScry < 1) {
    return showDashMsg(`Train at least 1 ${meta.singular} to scry rival kingdoms.`,"error");
  }
  const target = _cachedOtherPlayers.find(x => x.id === targetId);
  if (!target) return;
  if (Number(target.scries_last_hour || 0) >= 3) {
    return showDashMsg(`${target.nickname} has already been scryed 3 times in the last hour.`,"error");
  }
  let scout = null;
  try {
    const {data,error } = await sb.rpc("scry_player",{
        p_scryer_id: currentPlayerId,
        p_target_id: targetId
    });
    if (error) return showDashMsg(error.message,"error");
    if (data && data.error) return showDashMsg(data.error,"error");
    scout = data;
  } catch (err) {
    return showDashMsg(err && err.message ? err.message : "Scry error.","error");
  }
  if (!scout) return;
  if (typeof scout.scries_last_hour === "number") {
    target.scries_last_hour = scout.scries_last_hour;
  } else {
    target.scries_last_hour = Number(target.scries_last_hour || 0) + 1;
  }
  if (scout.failed) {
    const remScry = typeof scout.remaining_scry_units === "number" ? scout.remaining_scry_units : Math.max(0,myScry - 1);
    if (lastDashboard && lastDashboard.player) {
      lastDashboard.player.scry_units = remScry;
      renderArmyRanks(p.race,p.strength_units,p.defense_units,remScry);
      if (window.DimForestRPG && window.DimForestRPG.setScryUnits) window.DimForestRPG.setScryUnits(remScry);
    }
    const fPct = scout.fail_chance_pct != null ? ` (${scout.fail_chance_pct}% risk)` : "";
    const failMsg = `Scry failed${fPct}! 1 ${meta.singular} died infiltrating ${target.nickname}'s kingdom (${remScry} left).`;
    _scryResults[targetId] = {failed: true,msg: failMsg };
    showDashMsg(`💀 ${failMsg}`,"error");
    renderOtherPlayersList();
    return;
  }
  const hero = getHeroStatsForPvp();
  const myStr = Math.max(1,(p.total_strength || 0) + hero.atk);
  const myDef = Math.max(0,(p.total_defense || 0) + hero.def);
  const myHp = calcArmyHp(p.strength_units,p.defense_units,p.scry_units,hero.maxHp,getMyBuildingHpBonus(),p.untrained_units || 0);
  const oppStr = Number(scout.str || 1);
  const oppDef = Number(scout.def || 0);
  const oppHp = Number(scout.max_hp || 10);
  const oppLv = Math.max(1,Number(scout.hero_level || 0),Number(target.hero_level || 0));
  const isExact = scout.exact !== false;
  const verdict = getWinChanceVerdict(myStr,myDef,myHp,oppStr,oppDef,oppHp);
  _scryResults[targetId] = {
    failed: false,
    exact: isExact,
    fuzzyPct: Number(scout.fuzzy_pct || 0),
    crowns: Number(scout.crowns ?? target.crowns ?? 0),
    crownsMin: Number(scout.crowns_min ?? scout.crowns ?? 0),
    crownsMax: Number(scout.crowns_max ?? scout.crowns ?? 0),
    untrained: Number(scout.untrained_units ?? target.untrained_units ?? 0),
    str: oppStr,
    strMin: Number(scout.str_min ?? oppStr),
    strMax: Number(scout.str_max ?? oppStr),
    def: oppDef,
    defMin: Number(scout.def_min ?? oppDef),
    defMax: Number(scout.def_max ?? oppDef),
    hp: oppHp,
    hpMin: Number(scout.hp_min ?? oppHp),
    hpMax: Number(scout.hp_max ?? oppHp),
    lv: oppLv,
    verdict
  };
  const clarityNote = isExact ? "Exact intel" : `Estimated (±${scout.fuzzy_pct || 15}% · enemy scryers resisted)`;
  showDashMsg(`🔮 Scouted ${target.nickname} (${clarityNote}): ${verdict.text}.`,"success");
  renderOtherPlayersList();
}
window.onScryPlayer = onScryPlayer;
function getMyPvpHeroLevel() {
  const rpg = window.DimForestRPG;
  if (rpg && rpg.getStateSnapshot) {
    const lv = Number(rpg.getStateSnapshot().level || 1);
    if (lv >= 1) return lv;
  }
  return Math.max(1,Number((lastDashboard && lastDashboard.player && lastDashboard.player.hero_level) || 1));
}
function checkPvpLevelRange(oppLevel) {
  const myLv = getMyPvpHeroLevel();
  const tLv = Math.max(1,Number(oppLevel || 1));
  const diff = tLv - myLv;
  if (diff <= -10) return {blocked: true,msg: "This player is too low level to attack" };
  if (diff >= 10) return {blocked: true,msg: "This player is too high level to attack" };
  return {blocked: false,msg: "" };
}
function renderOtherPlayersList() {
  const el = document.getElementById("pvp-list");
  if (!el) return;
  if (!_cachedOtherPlayers.length) {
    el.innerHTML = `<div class="muted">No other kingdoms yet.</div>`;
    return;
  }
  el.innerHTML = _cachedOtherPlayers.map(p => {
      const pSrc = getPortraitSrc(p.portrait,p.race,p.id || p.nickname);
      const hideRem = formatHidingRemaining(p.hiding_until);
      const isHiding = !!hideRem;
      const hitsHr = Number(p.attacks_last_hour || 0);
      const maxHitsHr = 3 + (typeof getMyTalentPts === "function" ? getMyTalentPts("pvp_menace") : 0);
      const hitCapped = hitsHr >= maxHitsHr;
      const revPts = typeof getMyTalentPts === "function" ? getMyTalentPts("pvp_revenge") : 0;
      const revEntry = revPts > 0 ? _pvpRevengeMap[p.id] : null;
      const revRem = revEntry && revEntry.expires_at ? formatHidingRemaining(revEntry.expires_at) : "";
      const scriesHr = Number(p.scries_last_hour || 0);
      const scryCapped = scriesHr >= 3;
      const isExpanded = _pvpExpandedGearId === p.id;
      const gearDrawerHtml = isExpanded ? renderPvpPlayerGearDrawer(p) : "";
      const scry = _scryResults[p.id];
      let scryHtml = "";
      if (scry) {
        if (scry.failed || scry.blocked) {
          scryHtml = `<div class="pvp-scry-box"><span class="scry-verdict-bad">💀 ${scry.msg}</span></div>`;
        } else {
          const crownsTxt = scry.exact
          ? `${scry.crowns.toLocaleString()} ♛`
          : `~${scry.crownsMin.toLocaleString()}–${scry.crownsMax.toLocaleString()} ♛`;
          const strTxt = scry.exact
          ? `STR ${scry.str} (${formatAtkRange(scry.str)})`
          : `STR ~${scry.strMin}–${scry.strMax}`;
          const defTxt = scry.exact
          ? `DEF ${scry.def} (${calcDefPct(scry.def)}% DR)`
          : `DEF ~${scry.defMin}–${scry.defMax}`;
          const hpTxt = scry.exact
          ? `HP ${scry.hp}`
          : `HP ~${scry.hpMin}–${scry.hpMax}`;
          const clarityBadge = scry.exact
          ? `<span class="badge on" style="margin-left:4px">EXACT</span>`
          : `<span class="badge set" style="margin-left:4px">EST ±${scry.fuzzyPct}%</span>`;
          scryHtml = `<div class="pvp-scry-box">
 <span>🔮 <strong style="color:var(--accent)">👑 ${crownsTxt}</strong> · <strong>${strTxt}</strong> · <strong>${defTxt}</strong> · <strong>${hpTxt}</strong> · ${scry.untrained} citizens ${clarityBadge}</span>
 <span class="${scry.verdict.cls}">${scry.verdict.text}</span>
 </div>`;
        }
      }
      return `
 <div class="row">
 <div class="pvp-player-trigger" onclick="togglePvpPlayerGear('${p.id}')" title="Click to inspect ${p.nickname}'s equipped gear">
 <img class="row-avatar" src="${pSrc}" alt="${p.nickname}" />
 <span class="hero-level-crest sm" title="Hero Level ${Math.max(1,Number(p.hero_level || 1))}">${Math.max(1,Number(p.hero_level || 1))}</span>
 <div style="min-width:0">
 <strong>${p.nickname}</strong> <span class="badge">${String(p.race || "human").toUpperCase()}</span>
 ${isHiding ? `<span class="badge hiding" data-hiding-until="${p.hiding_until}" style="margin-left:4px">HIDING ${hideRem}</span>` : ""}
 ${revRem ? `<span class="badge revenge" style="margin-left:4px" title="+${revPts * 4}% ATK/DEF/HP Revenge active">🔥 REVENGE +${revPts * 4}% (${revRem})</span>` : ""}
 ${hitsHr > 0 ? `<span class="badge ${hitCapped ? "off" : ""}" style="margin-left:4px">${hitsHr}/${maxHitsHr} hits/hr</span>` : ""}
 ${scriesHr > 0 ? `<span class="badge ${scryCapped ? "off" : ""}" style="margin-left:4px">${scriesHr}/3 scries/hr</span>` : ""}
 <div class="muted">Hero Lv.${Math.max(1,Number(p.hero_level || 1))} · Town T${p.town_level || 1} · <span style="color:var(--accent)">${isExpanded ? "▲ Hide Gear" : "🛡️ View Gear"}</span></div>
 </div>
 </div>
 <div style="display:flex;gap:6px;flex-wrap:wrap">
 <button type="button" class="secondary" onclick="onScryPlayer('${p.id}')" ${scryCapped ? "disabled" : ""}>${scryCapped ? "3/3 Scry" : "Scry"}</button>
 ${(() => {
            const lvChk = checkPvpLevelRange(p.hero_level);
            if (isHiding || hitCapped) return `<button type="button" disabled>${isHiding ? "Hiding" : `${maxHitsHr}/${maxHitsHr} hr`}</button>`;
            if (lvChk.blocked) return `<button type="button" class="btn-soft-disabled btn-cant-afford" title="${lvChk.msg}" onclick="showDashMsg('${lvChk.msg}', 'error')">Attack</button>`;
            return `<button type="button" onclick="onAttackPlayer('${p.id}')">Attack</button>`;
        })()}
 </div>
 </div>
 ${gearDrawerHtml}
 ${scryHtml}
 `;
  }).join("");
}
async function loadOtherPlayers() {
  const data = await callRpc("get_other_players",{p_player_id: currentPlayerId },null);
  const banner = document.getElementById("pvp-hiding-banner");
  if (banner) {
    const myHide = lastDashboard && lastDashboard.player ? lastDashboard.player.hiding_until : null;
    const rem = formatHidingRemaining(myHide);
    if (rem) {
      banner.className = "badge hiding";
      banner.textContent = `HIDING (${rem})`;
    } else {
      banner.className = "badge hidden";
      banner.textContent = "";
    }
  }
  _cachedOtherPlayers = Array.isArray(data) ? data : [];
  if (_cachedOtherPlayers.length) {
    const otherIds = _cachedOtherPlayers.map(p => p.id);
    await fetchPlayersHeroLevels(otherIds);
    const hourlyHitsMap = {};
    const hourlyScriesMap = {};
    await Promise.all([
        (async () => {
            try {
              const {data: hData,error: hErr } = await sb.rpc("get_pvp_hourly_attack_counts",{p_player_ids: otherIds });
              if (!hErr && Array.isArray(hData)) {
                hData.forEach(r => {if (r && r.player_id) hourlyHitsMap[r.player_id] = Number(r.attacks_last_hour || 0);});
              }
            } catch (_) {}
        })(),
        (async () => {
            try {
              const {data: sData,error: sErr } = await sb.rpc("get_pvp_hourly_scry_counts",{p_player_ids: otherIds });
              if (!sErr && Array.isArray(sData)) {
                sData.forEach(r => {if (r && r.player_id) hourlyScriesMap[r.player_id] = Number(r.scries_last_hour || 0);});
              }
            } catch (_) {}
        })(),
        (async () => {
            try {
              const {data: gData,error: gErr } = await sb.rpc("get_players_gear_snapshot",{p_player_ids: otherIds });
              if (!gErr && Array.isArray(gData)) {
                gData.forEach(r => {if (r && r.player_id) _playerGearById[r.player_id] = r;});
              }
            } catch (_) {}
        })(),
        (async () => {
            _pvpRevengeMap = {};
            try {
              const {data: rData,error: rErr } = await sb.rpc("get_pvp_revenge_targets",{p_player_id: currentPlayerId });
              if (!rErr && Array.isArray(rData)) {
                rData.forEach(r => {if (r && r.attacker_id) _pvpRevengeMap[r.attacker_id] = r;});
              }
            } catch (_) {}
        })()
    ]);
    _cachedOtherPlayers = _cachedOtherPlayers.map(p => {
        const hm = _playerHeroMetaById[p.id];
        const base = hm ? Object.assign({},p,{
            hero_level: Math.max(1,Number(hm.hero_level || 0),Number(p.hero_level || 0)),
            hero_xp: typeof hm.hero_xp === "number" ? hm.hero_xp : p.hero_xp,
            hero_xp_next: typeof hm.hero_xp_next === "number" ? hm.hero_xp_next : p.hero_xp_next,
            portrait: hm.portrait || p.portrait,
            town_level: typeof hm.town_level === "number" ? hm.town_level : p.town_level,
            hiding_until: hm.hiding_until !== undefined ? hm.hiding_until : p.hiding_until
        }) : Object.assign({},p);
        base.attacks_last_hour = hourlyHitsMap[p.id] || 0;
        base.scries_last_hour = hourlyScriesMap[p.id] || 0;
        return base;
    });
  }
  renderOtherPlayersList();
  renderNpcChallengers();
  if (activePartyId) renderLobbyInviteSuggestions();
  checkAtkLogUnread();
  startPvpLiveTimers();
}
function getHeroStatsForPvp() {
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.getStateSnapshot) {
    return {atk: 1,frostAtk: 0,fireAtk: 0,holyAtk: 0,poisonAtk: 0,adaptiveAtk: 0,frostDef: 0,fireDef: 0,elemBlockChance: 0,def: 1,maxHp: 10,dodgeChance: 0,doubleAttackChance: 0,fullBlockChance: 0,critChance: 0,crownGainPct: 0 };
  }
  const snap = rpg.getStateSnapshot();
  const s = snap.stats || {};
  return {
    atk: s.atk || 0,
    frostAtk: s.frostAtk || 0,
    fireAtk: s.fireAtk || 0,
    holyAtk: s.holyAtk || 0,
    poisonAtk: s.poisonAtk || 0,
    adaptiveAtk: s.adaptiveAtk || 0,
    frostDef: s.frostDef || 0,
    fireDef: s.fireDef || 0,
    elemBlockChance: s.elemBlockChance || 0,
    def: s.def || 0,
    maxHp: s.maxHp || 10,
    pvpDmgMult: s.pvpDmgMult || 1,
    pvpCrownsMult: s.pvpCrownsMult || 1,
    pvpXpMult: s.pvpXpMult || 1,
    bloodHunger2Active: !!s.bloodHunger2Active,
    bloodHunger4Active: !!s.bloodHunger4Active,
    dodgeChance: s.dodgeChance || 0,
    doubleAttackChance: s.doubleAttackChance || 0,
    fullBlockChance: s.fullBlockChance || 0,
    critChance: s.critChance || 0,
    lifestealChance: s.lifestealChance || 0,
    lifestealAmt: s.lifestealAmt || 10,
    stunChance: s.stunChance || 0,
    poisonResistPct: s.poisonResistPct || 0,
    crownGainPct: s.crownGainPct || 0
  };
}
function getPvpTopHealKey() {
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  const inv = (snap && snap.inventory) || {};
  const maxHp = (_activePvp && _activePvp.aMax) || (snap && snap.stats && snap.stats.maxHp) || 100;
  const order = typeof getEffectiveHealOrder === "function" ? getEffectiveHealOrder(maxHp) : ["beetle_leg"];
  return order.find(k => (inv[k] || 0) > 0) || null;
}
function updatePvpHealButtons() {
  const rpg = window.DimForestRPG;
  const snap = rpg && rpg.getStateSnapshot ? rpg.getStateSnapshot() : null;
  const inv = (snap && snap.inventory) || {};
  const done = !_activePvp || _activePvp.finished;
  const legBtn = document.getElementById("pvp-btn-eat-leg");
  const friedBtn = document.getElementById("pvp-btn-eat-fried");
  const antiBtn = document.getElementById("pvp-btn-antidote");
  const topKey = getPvpTopHealKey();
  if (legBtn) {
    if (topKey && HEAL_ITEM_META[topKey]) {
      const hm = HEAL_ITEM_META[topKey];
      legBtn.textContent = `${hm.icon} ${hm.short} (${hm.desc} · ${inv[topKey] || 0})`;
      legBtn.setAttribute("onclick",`onPvpUseHeal('${topKey}')`);
      legBtn.disabled = done || (_activePvp && _activePvp.aHp >= _activePvp.aMax);
    } else {
      legBtn.textContent = `❤️ No Heals (0)`;
      legBtn.disabled = true;
    }
  }
  if (friedBtn) friedBtn.classList.add("hidden");
  if (antiBtn) {
    const antiQty = inv.antidote_potion || 0;
    const isPsn = !!(_activePvp && (_activePvp.aPoison || 0) > 0);
    antiBtn.classList.toggle("hidden",antiQty <= 0 && !isPsn);
    antiBtn.textContent = `🧪 Antidote (${antiQty})`;
    antiBtn.disabled = done || !isPsn || antiQty <= 0;
  }
  if (typeof syncCombatSpeedButtons === "function") syncCombatSpeedButtons();
}
function onPvpUseHeal(itemKey) {
  if (!_activePvp || _activePvp.finished) return;
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.consumeWorldItem) return;
  const key = itemKey || getPvpTopHealKey();
  const hm = key && HEAL_ITEM_META[key];
  if (!hm) return;
  if (_activePvp.aHp >= _activePvp.aMax) return;
  const healAmt = Math.max(1,hm.calcAmt(_activePvp.aMax));
  if (!rpg.consumeWorldItem(key,1)) return;
  _activePvp.aHp = Math.min(_activePvp.aMax,_activePvp.aHp + healAmt);
  _activePvp.healedBonus = (_activePvp.healedBonus || 0) + healAmt;
  setHpBar(document.getElementById("pvp-atk-hp-bar"),document.getElementById("pvp-atk-hp-text"),_activePvp.aHp,_activePvp.aMax,(_activePvp.aPoison || 0) > 0);
  triggerCardFx(document.getElementById("pvp-atk-card"),"",`+${healAmt} HP`,"heal-pop");
  const left = document.getElementById("pvp-log-left");
  const line = document.createElement("div");
  line.className = "log-entry log-heal";
  line.innerHTML = `<span class="badge turn">HEAL</span> Used ${hm.name} for <span class="heal-glow">+${healAmt} HP</span>`;
  left.appendChild(line);
  left.scrollTop = left.scrollHeight;
  updatePvpHealButtons();
}
window.onPvpUseHeal = onPvpUseHeal;
function onPvpUseAntidote() {
  if (!_activePvp || _activePvp.finished) return;
  if ((_activePvp.aPoison || 0) <= 0) return;
  const rpg = window.DimForestRPG;
  if (!rpg || !rpg.consumeWorldItem || !rpg.consumeWorldItem("antidote_potion",1)) return;
  _activePvp.aPoison = 0;
  _activePvp.antidoteCured = true;
  setHpBar(document.getElementById("pvp-atk-hp-bar"),document.getElementById("pvp-atk-hp-text"),_activePvp.aHp,_activePvp.aMax,false);
  triggerCardFx(document.getElementById("pvp-atk-card"),"","CURED!","heal-pop");
  const left = document.getElementById("pvp-log-left");
  const line = document.createElement("div");
  line.className = "log-entry log-heal";
  line.innerHTML = `<span class="badge turn">ANTIDOTE</span> 🧪 Drank Antidote Potion (Thick goo, cures poison) — <span class="heal-glow">Poison Cured!</span>`;
  left.appendChild(line);
  left.scrollTop = left.scrollHeight;
  updatePvpHealButtons();
}
window.onPvpUseAntidote = onPvpUseAntidote;
if (!window._pvpSpaceHotkeyBound) {
  window._pvpSpaceHotkeyBound = true;
  document.addEventListener("keydown",e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      const pv = document.getElementById("pvp-battle-view");
      if (!pv || pv.classList.contains("hidden")) return;
      if (!_activePvp || _activePvp.finished) return;
      if (e.code === "Space" && typeof getCombatPrefs === "function" && getCombatPrefs().spaceHeal) {
        const b = document.getElementById("pvp-btn-eat-leg");
        if (b && !b.disabled) {e.preventDefault();b.click();}
      }
  });
}
function onSkipPvpBattle() {
  if (_activePvp && typeof _activePvp.skipFn === "function") _activePvp.skipFn();
}
window.onSkipPvpBattle = onSkipPvpBattle;
let _pvpSavedScrollY = 0;
let _pvpReturnWasNpc = false;
function capturePvpScrollPos(isNpc = false) {
  _pvpSavedScrollY = Math.max(0,window.scrollY || document.documentElement.scrollTop || 0);
  _pvpReturnWasNpc = !!isNpc;
}
function onAttackNpcChallenger(npcId) {
  capturePvpScrollPos(true);
  const npc = PVP_NPC_CHALLENGERS.find(n => n.id === npcId);
  if (!npc) return;
  const hideMap = getNpcHidingMap();
  if (formatHidingRemaining(hideMap[npc.id])) return showDashMsg(`${npc.name} is currently hiding.`,"error");
  const p = (lastDashboard && lastDashboard.player) || {};
  const hero = getHeroStatsForPvp();
  const atkStats = {
    maxHp: calcArmyHp(p.strength_units,p.defense_units,p.scry_units,hero.maxHp,getMyBuildingHpBonus(),p.untrained_units || 0),
    str: Math.max(1,(p.total_strength || 0) + hero.atk),
    def: Math.max(0,(p.total_defense || 0) + hero.def)
  };
  launchInteractivePvpBattle({
      isNpc: true,
      npc,
      defender: npc.name,
      defender_id: npc.id,
      defender_race: npc.race,
      defender_portrait: npc.portrait,
      attacker_max_hp: atkStats.maxHp,
      attacker_str: atkStats.str,
      attacker_def: atkStats.def,
      defender_max_hp: npc.maxHp,
      defender_str: npc.str,
      defender_def: npc.def
  });
}
window.onAttackNpcChallenger = onAttackNpcChallenger;
function launchInteractivePvpBattle(cfg) {
  stopTimers();
  showOnlyView(pvpBattleView);
  const myName = (lastDashboard && lastDashboard.player && lastDashboard.player.nickname) || "You";
  const myRace = (lastDashboard && lastDashboard.player && lastDashboard.player.race) || "human";
  const defName = cfg.defender || "Opponent";
  document.getElementById("pvp-battle-title").innerHTML = `⚔️ ${myName} vs ${formatItemNameHtml(defName)}`;
  document.getElementById("pvp-battle-status").textContent = "FIGHTING";
  document.getElementById("pvp-battle-status").className = "badge set";
  document.getElementById("pvp-atk-avatar").src = getPortraitSrc(currentPortraitId,myRace,currentPlayerId);
  document.getElementById("pvp-atk-name").textContent = myName;
  document.getElementById("pvp-atk-meta").textContent = `ATK ${formatAtkRange(cfg.attacker_str)} · DEF ${cfg.attacker_def} (${calcDefPct(cfg.attacker_def)}% DR)`;
  document.getElementById("pvp-def-avatar").src = getPortraitSrc(cfg.defender_portrait,cfg.defender_race,cfg.defender_id);
  document.getElementById("pvp-def-name").innerHTML = formatItemNameHtml(defName);
  document.getElementById("pvp-def-meta").textContent = `ATK ${formatAtkRange(cfg.defender_str)} · DEF ${cfg.defender_def} (${calcDefPct(cfg.defender_def)}% DR)`;
  const left = document.getElementById("pvp-log-left");
  const right = document.getElementById("pvp-log-right");
  left.innerHTML = "";
  right.innerHTML = "";
  document.getElementById("pvp-battle-result").classList.add("hidden");
  const skipBtn = document.getElementById("pvp-btn-skip");
  if (skipBtn) skipBtn.classList.remove("hidden");
  _activePvp = {
    aHp: cfg.attacker_max_hp,
    aMax: cfg.attacker_max_hp,
    dHp: cfg.defender_max_hp,
    dMax: cfg.defender_max_hp,
    aPoison: 0,
    dPoison: 0,
    antidoteCured: false,
    turn: 1,
    phase: "attacker",
    finished: false,
    healedBonus: 0,
    skipFn: null
  };
  setPortraitKo(document.getElementById("pvp-atk-portrait-wrap"),false);
  setPortraitKo(document.getElementById("pvp-def-portrait-wrap"),false);
  setHpBar(document.getElementById("pvp-atk-hp-bar"),document.getElementById("pvp-atk-hp-text"),_activePvp.aHp,_activePvp.aMax);
  setHpBar(document.getElementById("pvp-def-hp-bar"),document.getElementById("pvp-def-hp-text"),_activePvp.dHp,_activePvp.dMax,(_activePvp.dPoison || 0) > 0);
  updatePvpHealButtons();
  const rollDmg = (str,oppDef) => rollCombatDamage(str,oppDef);
  const finalizeLive = async () => {
    if (_activePvp.outcomeShown) return;
    _activePvp.outcomeShown = true;
    _activePvp.finished = true;
    if (pvpBattleTimer) {clearInterval(pvpBattleTimer);clearTimeout(pvpBattleTimer);pvpBattleTimer = null;}
    if (skipBtn) skipBtn.classList.add("hidden");
    updatePvpHealButtons();
    const won = _activePvp.aHp > 0 && _activePvp.aHp >= _activePvp.dHp;
    const resEl = document.getElementById("pvp-battle-result");
    const resTxt = document.getElementById("pvp-battle-result-text");
    const lootTxt = document.getElementById("pvp-battle-loot-text");
    const stBadge = document.getElementById("pvp-battle-status");
    resEl.classList.remove("hidden");
    if (won && cfg.isNpc && cfg.npc) {
      const hideMins = Math.floor(Math.random() * 21) + 30;
      setNpcHiding(cfg.npc.id,hideMins);
      const crownRes = await awardPlayerCrowns(cfg.npc.rewardCrowns,{isMarket: false });
      const totalCrowns = crownRes && crownRes.whole ? crownRes.whole : cfg.npc.rewardCrowns;
      if (currentPlayerId) {
        try {
          await sb.rpc("claim_npc_pvp_reward",{
              p_player_id: currentPlayerId,
              p_crowns: 0,
              p_citizens: cfg.npc.rewardCitizens
          });
        } catch (_) {}
      }
      saveLocalAttackLogEntry({
          won: true,
          opponent_name: defName,
          crowns_delta: totalCrowns,
          citizens_delta: cfg.npc.rewardCitizens,
          time: new Date().toLocaleTimeString()
      });
      const pvpXp = rollPvpWinXp(cfg.npc.level || 5);
      if (pvpXp > 0 && window.DimForestRPG && window.DimForestRPG.grantRawXp) {
        window.DimForestRPG.grantRawXp(pvpXp,`PvP victory vs ${defName}`);
      }
      stBadge.textContent = "VICTORY";
      stBadge.className = "badge on";
      resTxt.style.color = "var(--success)";
      resTxt.textContent = `VICTORY vs ${defName}!`;
      lootTxt.textContent = `Earned +${totalCrowns} ♛${crownRes && crownRes.bonus ? ` (+${crownRes.bonus} boots)` : ""}, +${cfg.npc.rewardCitizens} citizens & +${pvpXp} XP! ${defName} is hiding for ${hideMins}m.`;
    } else {
      saveLocalAttackLogEntry({
          won: false,
          opponent_name: defName,
          crowns_delta: 0,
          citizens_delta: 0,
          time: new Date().toLocaleTimeString()
      });
      stBadge.textContent = "DEFEAT";
      stBadge.className = "badge off";
      resTxt.style.color = "var(--error)";
      resTxt.textContent = `DEFEATED by ${defName}.`;
      lootTxt.textContent = "Heal up or train more units and try again.";
    }
  };
  const finishLive = (animate = true) => {
    if (_activePvp.finished) return;
    _activePvp.finished = true;
    if (pvpBattleTimer) {clearInterval(pvpBattleTimer);clearTimeout(pvpBattleTimer);pvpBattleTimer = null;}
    if (skipBtn) skipBtn.classList.add("hidden");
    updatePvpHealButtons();
    if (_activePvp.aHp <= 0) setPortraitKo(document.getElementById("pvp-atk-portrait-wrap"),true,!animate);
    if (_activePvp.dHp <= 0) setPortraitKo(document.getElementById("pvp-def-portrait-wrap"),true,!animate);
    if (animate && (_activePvp.aHp <= 0 || _activePvp.dHp <= 0)) {
      pvpBattleTimer = setTimeout(() => {
        pvpBattleTimer = null;
        finalizeLive();
      },800);
    } else {
      finalizeLive();
    }
  };
  const heroPassives = getHeroStatsForPvp();
  const stepRound = (animate) => {
    if (_activePvp.finished) return;
    if (_activePvp.aHp <= 0 || _activePvp.dHp <= 0 || _activePvp.turn > 30) return finishLive();
    if (_activePvp.phase === "attacker") {
      const calcElemStrike = () => {
        const phys = rollDmg(cfg.attacker_str,cfg.defender_def,true);
        const fr = heroPassives.frostAtk || 0;
        const fi = heroPassives.fireAtk || 0;
        const ho = heroPassives.holyAtk || 0;
        const po = heroPassives.poisonAtk || 0;
        const ad = heroPassives.adaptiveAtk || 0;
        const parts = [];
        if (fr > 0) parts.push(`${fr} Frost`);
        if (fi > 0) parts.push(`${fi} Fire`);
        if (ho > 0) parts.push(`${ho} Holy`);
        if (po > 0) parts.push(`${po} Poison`);
        if (ad > 0) parts.push(`${ad} Adaptive`);
        const baseTotal = phys + fr + fi + ho + po + ad;
        const frenzyMult = calcBloodHungerFrenzyMult(_activePvp.aHp,_activePvp.aMax,!!heroPassives.bloodHunger2Active);
        if (frenzyMult > 1) parts.push("🩸 Frenzy +25%");
        let multTotal = heroPassives.pvpDmgMult > 1 ? Math.round(baseTotal * heroPassives.pvpDmgMult) : baseTotal;
        if (frenzyMult > 1) multTotal = Math.max(1,Math.round(multTotal * frenzyMult));
        const isCrit = (heroPassives.critChance || 0) > 0 && Math.random() < Math.min(0.75,heroPassives.critChance);
        const finalTotal = isCrit ? Math.max(1,Math.round(multTotal * 1.75)) : multTotal;
        return {total: finalTotal,isCrit,isFrenzy: frenzyMult > 1,suffix: parts.length ? ` (${parts.join(", ")})` : "" };
      };
      const strike1 = calcElemStrike();
      const dmg = strike1.total;
      _activePvp.dHp = Math.max(0,_activePvp.dHp - dmg);
      if ((heroPassives.poisonAtk || 0) > 0) _activePvp.dPoison = (_activePvp.dPoison || 0) + heroPassives.poisonAtk;
      const line = document.createElement("div");
      line.className = "log-entry log-player" + (strike1.isCrit ? " log-crit" : "");
      line.innerHTML = `<span class="badge turn">T${_activePvp.turn}</span> ${highlightElemLogText(`${strike1.isCrit ? "💥 CRIT! " : ""}Your army deals ${dmg} damage${strike1.suffix} to ${defName}`,"dmg-glow-player")}`;
      left.appendChild(line);
      let popTxt = strike1.isCrit ? `-${dmg} CRIT!` : `-${dmg}`;
      if (_activePvp.dHp > 0 && heroPassives.doubleAttackChance > 0 && Math.random() < heroPassives.doubleAttackChance) {
        const strike2 = calcElemStrike();
        const dmg2 = strike2.total;
        _activePvp.dHp = Math.max(0,_activePvp.dHp - dmg2);
        const line2 = document.createElement("div");
        line2.className = "log-entry log-player log-double" + (strike2.isCrit ? " log-crit" : "");
        line2.innerHTML = `<span class="badge turn">T${_activePvp.turn}</span> ${highlightElemLogText(`Double Attack! ${strike2.isCrit ? "💥 CRIT! " : ""}You deal an extra ${dmg2} damage${strike2.suffix} to ${defName}`,"dmg-glow-player")}`;
        left.appendChild(line2);
        popTxt = `-${dmg + dmg2} ×2`;
      }
      left.scrollTop = left.scrollHeight;
      setHpBar(document.getElementById("pvp-def-hp-bar"),document.getElementById("pvp-def-hp-text"),_activePvp.dHp,_activePvp.dMax,(_activePvp.dPoison || 0) > 0);
      if (animate) {
        triggerCardFx(document.getElementById("pvp-atk-card"),"df-lunge-right","","");
        triggerCardFx(document.getElementById("pvp-def-card"),"df-hit-enemy",popTxt,"player-hit");
      }
      if (_activePvp.dHp <= 0) return finishLive(animate);
      _activePvp.phase = "defender";
    } else if (_activePvp.phase === "defender") {
      if (heroPassives.dodgeChance > 0 && Math.random() < heroPassives.dodgeChance) {
        const line = document.createElement("div");
        line.className = "log-entry log-dodge";
        line.innerHTML = `<span class="badge turn">T${_activePvp.turn}</span> ${highlightElemLogText(`You dodged ${defName}'s attack!`,"dmg-glow-player")}`;
        right.appendChild(line);
        right.scrollTop = right.scrollHeight;
        if (animate) {
          triggerCardFx(document.getElementById("pvp-def-card"),"df-lunge-left","","");
          triggerCardFx(document.getElementById("pvp-atk-card"),"","DODGE!","heal-pop");
        }
      } else if ((window.DimForestRPG && window.DimForestRPG.consumeBlockCharge && window.DimForestRPG.consumeBlockCharge()) || (heroPassives.fullBlockChance > 0 && Math.random() < Math.min(0.65,heroPassives.fullBlockChance))) {
        const dmg = Math.max(1,Math.round(rollDmg(cfg.defender_str,cfg.attacker_def,false) * 0.5));
        _activePvp.aHp = Math.max(0,_activePvp.aHp - dmg);
        const line = document.createElement("div");
        line.className = "log-entry log-heal";
        line.innerHTML = `<span class="badge turn">T${_activePvp.turn}</span> 🛡️ Blocked! ${defName} deals <span class="dmg-glow-enemy">${dmg} damage</span> to you`;
        right.appendChild(line);
        right.scrollTop = right.scrollHeight;
        setHpBar(document.getElementById("pvp-atk-hp-bar"),document.getElementById("pvp-atk-hp-text"),_activePvp.aHp,_activePvp.aMax);
        if (animate) {
          triggerCardFx(document.getElementById("pvp-def-card"),"df-lunge-left","","");
          triggerCardFx(document.getElementById("pvp-atk-card"),"df-hit-player",`BLOCK! -${dmg}`,"heal-pop");
        }
      } else {
        const dmg = rollDmg(cfg.defender_str,cfg.attacker_def,false);
        _activePvp.aHp = Math.max(0,_activePvp.aHp - dmg);
        const line = document.createElement("div");
        line.className = "log-entry log-boss";
        line.innerHTML = `<span class="badge turn">T${_activePvp.turn}</span> ${defName} deals <span class="dmg-glow-enemy">${dmg} damage</span> to you`;
        right.appendChild(line);
        right.scrollTop = right.scrollHeight;
        setHpBar(document.getElementById("pvp-atk-hp-bar"),document.getElementById("pvp-atk-hp-text"),_activePvp.aHp,_activePvp.aMax);
        if (animate) {
          triggerCardFx(document.getElementById("pvp-def-card"),"df-lunge-left","","");
          triggerCardFx(document.getElementById("pvp-atk-card"),"df-hit-player",`-${dmg}`,"enemy-hit");
        }
      }
      _activePvp.phase = "poison";
      if (_activePvp.aHp <= 0) return finishLive(animate);
    } else if (_activePvp.phase === "poison") {
      if (_activePvp.dHp > 0 && (_activePvp.dPoison || 0) > 0) {
        const pDmgD = Math.max(1,_activePvp.dPoison);
        _activePvp.dHp = Math.max(0,_activePvp.dHp - pDmgD);
        _activePvp.dPoison = Math.floor(_activePvp.dPoison / 2);
        const line = document.createElement("div");
        line.className = "log-entry log-player";
        line.innerHTML = `<span class="badge turn">T${_activePvp.turn}</span> ☠️ Poison ticks on ${defName} for <span class="df-dmg-poison">${pDmgD} Poison</span> (Next stack: ${_activePvp.dPoison})`;
        left.appendChild(line);
        left.scrollTop = left.scrollHeight;
        setHpBar(document.getElementById("pvp-def-hp-bar"),document.getElementById("pvp-def-hp-text"),_activePvp.dHp,_activePvp.dMax,_activePvp.dPoison > 0);
        if (animate) triggerCardFx(document.getElementById("pvp-def-card"),"df-hit-enemy",`☠️ -${pDmgD}`,"poison-pop");
        if (_activePvp.dHp <= 0) return finishLive(animate);
      }
      if (_activePvp.aHp > 0 && (_activePvp.aPoison || 0) > 0) {
        const pRes = Math.min(80,Math.max(0,heroPassives.poisonResistPct || 0));
        const pDmgA = Math.max(1,Math.round(_activePvp.aPoison * (1 - pRes / 100)));
        _activePvp.aHp = Math.max(0,_activePvp.aHp - pDmgA);
        _activePvp.aPoison = Math.floor(_activePvp.aPoison / 2);
        const line = document.createElement("div");
        line.className = "log-entry log-boss";
        line.innerHTML = `<span class="badge turn">T${_activePvp.turn}</span> ☠️ Poison deals <span class="df-dmg-poison">${pDmgA} Poison</span> to you (Next stack: ${_activePvp.aPoison})`;
        right.appendChild(line);
        right.scrollTop = right.scrollHeight;
        setHpBar(document.getElementById("pvp-atk-hp-bar"),document.getElementById("pvp-atk-hp-text"),_activePvp.aHp,_activePvp.aMax,_activePvp.aPoison > 0);
        if (animate) triggerCardFx(document.getElementById("pvp-atk-card"),"df-hit-player",`☠️ -${pDmgA}`,"poison-pop");
        if (_activePvp.aHp <= 0) return finishLive(animate);
      }
      _activePvp.phase = "attacker";
      _activePvp.turn += 1;
      if (_activePvp.turn > 30) return finishLive();
    }
    updatePvpHealButtons();
  };
  const scheduleLivePvp = (isFirst = false) => {
    if (!_activePvp || _activePvp.finished) return;
    const hasPsnPending = _activePvp.phase === "poison" && ((_activePvp.aPoison || 0) > 0 || (_activePvp.dPoison || 0) > 0);
    const delay = getCombatDelay(isFirst ? 750 : (hasPsnPending ? 950 : 750),320);
    pvpBattleTimer = setTimeout(() => {
        stepRound(true);
        if (_activePvp && !_activePvp.finished) {
          if (_activePvp.phase === "poison" && !((_activePvp.aPoison || 0) > 0 || (_activePvp.dPoison || 0) > 0)) {
            _activePvp.phase = "attacker";
            _activePvp.turn += 1;
            if (_activePvp.turn > 30) return finishLive();
          }
          scheduleLivePvp(false);
        }
      },delay);
  };
  _activePvp.skipFn = () => {
    if (pvpBattleTimer) {clearInterval(pvpBattleTimer);clearTimeout(pvpBattleTimer);pvpBattleTimer = null;}
    while (!_activePvp.finished) stepRound(false);
    finalizeLive();
  };
  scheduleLivePvp(true);
}
function simulateClientPvp(defenderName,atkStats,defStats,defenderCrowns,defenderUntrained) {
  let aHp = atkStats.maxHp;
  let dHp = defStats.maxHp;
  const log = [];
  let turn = 1;
  const maxTurns = 30;
  const rollDmg = (str,oppDef) => rollCombatDamage(str,oppDef);
  const hpv = getHeroStatsForPvp();
  while (aHp > 0 && dHp > 0 && turn <= maxTurns) {
    const pvpFrenzyMult = calcBloodHungerFrenzyMult(aHp,atkStats.maxHp,!!hpv.bloodHunger2Active);
    const crit1 = (hpv.critChance || 0) > 0 && Math.random() < Math.min(0.75,hpv.critChance);
    let rawA = rollDmg(atkStats.str,defStats.def,true);
    if (hpv.pvpDmgMult > 1) rawA = Math.max(1,Math.round(rawA * hpv.pvpDmgMult));
    if (pvpFrenzyMult > 1) rawA = Math.max(1,Math.round(rawA * pvpFrenzyMult));
    const dmgA = crit1 ? Math.max(1,Math.round(rawA * 1.75)) : rawA;
    dHp = Math.max(0,dHp - dmgA);
    log.push({
        turn,actor_type: "attacker",damage: dmgA,attacker_hp: aHp,defender_hp: dHp,
        text: `${pvpFrenzyMult > 1 ? "🩸 FRENZY! " : ""}${crit1 ? "💥 CRIT! " : ""}Your army does ${dmgA} damage to ${defenderName}`
    });
    if (dHp > 0 && hpv.doubleAttackChance > 0 && Math.random() < hpv.doubleAttackChance) {
      const crit2 = (hpv.critChance || 0) > 0 && Math.random() < Math.min(0.75,hpv.critChance);
      let rawA2 = rollDmg(atkStats.str,defStats.def,true);
      if (hpv.pvpDmgMult > 1) rawA2 = Math.max(1,Math.round(rawA2 * hpv.pvpDmgMult));
      if (pvpFrenzyMult > 1) rawA2 = Math.max(1,Math.round(rawA2 * pvpFrenzyMult));
      const dmgA2 = crit2 ? Math.max(1,Math.round(rawA2 * 1.75)) : rawA2;
      dHp = Math.max(0,dHp - dmgA2);
      log.push({
          turn,actor_type: "attacker",damage: dmgA2,attacker_hp: aHp,defender_hp: dHp,
          text: `Double Attack! ${crit2 ? "💥 CRIT! " : ""}Extra ${dmgA2} damage to ${defenderName}`
      });
    }
    if (dHp <= 0) break;
    if (hpv.dodgeChance > 0 && Math.random() < hpv.dodgeChance) {
      log.push({
          turn,actor_type: "defender",damage: 0,attacker_hp: aHp,defender_hp: dHp,special: "dodge",
          text: `You dodged ${defenderName}'s attack!`
      });
    } else if (hpv.fullBlockChance > 0 && Math.random() < Math.min(0.65,hpv.fullBlockChance)) {
      const dmgD = Math.max(1,Math.round(rollDmg(defStats.str,atkStats.def,false) * 0.5));
      aHp = Math.max(0,aHp - dmgD);
      log.push({
          turn,actor_type: "defender",damage: dmgD,attacker_hp: aHp,defender_hp: dHp,special: "block",
          text: `🛡️ Blocked! ${defenderName}'s army does ${dmgD} damage to you`
      });
    } else {
      const dmgD = rollDmg(defStats.str,atkStats.def,false);
      aHp = Math.max(0,aHp - dmgD);
      log.push({
          turn,actor_type: "defender",damage: dmgD,attacker_hp: aHp,defender_hp: dHp,
          text: `${defenderName}'s army does ${dmgD} damage to you`
      });
    }
    turn++;
  }
  const won = aHp >= dHp && aHp > 0;
  const hpRatio = won ? Math.max(0,Math.min(1,aHp / Math.max(1,atkStats.maxHp))) : 0;
  let fightTier = "Defeat",crownPct = 0,citPct = 0;
  if (won) {
    if (hpRatio >= 0.85) {fightTier = "Stomp";crownPct = 0.30;citPct = 0.10;}
    else if (hpRatio >= 0.60) {fightTier = "Clean Win";crownPct = 0.40;citPct = 0.15;}
    else if (hpRatio >= 0.25) {fightTier = "Even Fight";crownPct = 0.50;citPct = 0.20;}
    else {fightTier = "Nail-Biter";crownPct = 0.65;citPct = 0.30;}
  }
  const crownsStolen = won ? Math.floor((defenderCrowns || 0) * crownPct) : 0;
  const stealableCits = Math.max(0,(defenderUntrained || 0) - 10);
  const citizensStolen = won ? Math.min(stealableCits,Math.floor((defenderUntrained || 0) * citPct)) : 0;
  return {
    won,fight_tier: fightTier,defender: defenderName,
    attacker_max_hp: atkStats.maxHp,defender_max_hp: defStats.maxHp,
    attacker_end_hp: aHp,defender_end_hp: dHp,
    attacker_str: atkStats.str,attacker_def: atkStats.def,
    defender_str: defStats.str,defender_def: defStats.def,
    crowns_stolen: crownsStolen,citizens_stolen: citizensStolen,
    battle_log: log
  };
}
let _pendingHideyCancelDefenderId = null;
function openHideyCancelModal(defenderId,targetName,remText) {
  _pendingHideyCancelDefenderId = defenderId;
  const modal = document.getElementById("hidey-cancel-modal");
  const desc = document.getElementById("hidey-warn-desc");
  if (desc) {
    desc.innerHTML = `You currently have a <strong>Hidey Potion</strong> active${remText ? ` (<strong>${remText}</strong> left)` : ""}. Attacking <strong>${escapeHtmlStr(targetName || "this player")}</strong> will immediately cancel your Hidey Potion protection and make your kingdom attackable by other players.`;
  }
  if (modal) modal.classList.remove("hidden");
}
function closeHideyCancelModal() {
  _pendingHideyCancelDefenderId = null;
  const modal = document.getElementById("hidey-cancel-modal");
  if (modal) modal.classList.add("hidden");
}
window.closeHideyCancelModal = closeHideyCancelModal;
async function confirmCancelHideyAndAttack() {
  const defId = _pendingHideyCancelDefenderId;
  closeHideyCancelModal();
  if (!defId) return;
  const st = getBloodTurnState();
  st.hideyPotionUntil = 0;
  saveBloodTurnState({turns: st.turns,lastRegenMs: st.lastRegenMs,pvpPotionUntil: st.pvpPotionUntil,hideyPotionUntil: 0 });
  if (lastDashboard && lastDashboard.player) lastDashboard.player.hiding_until = null;
  const banner = document.getElementById("pvp-hiding-banner");
  if (banner) {banner.className = "badge hidden";banner.textContent = "";}
  if (currentPlayerId) {
    try {await sb.rpc("cancel_hidey_potion",{p_player_id: currentPlayerId });} catch (_) {}
  }
  showDashMsg("Hidey Potion cancelled! Launching attack…","success");
  await onAttackPlayer(defId,true);
}
window.confirmCancelHideyAndAttack = confirmCancelHideyAndAttack;
async function onAttackPlayer(defenderId,skipHideyWarn = false) {
  capturePvpScrollPos(false);
  const bt = getBloodTurnState();
  const myHide = lastDashboard && lastDashboard.player ? lastDashboard.player.hiding_until : null;
  const hideMs = Math.max(bt.hideyActive ? (bt.hideyPotionUntil || 0) : 0,myHide ? new Date(myHide).getTime() : 0);
  if (!skipHideyWarn && hideMs > Date.now()) {
    if (bt.turns < 1) {
      return showDashMsg(`No Blood Turns left! Next Blood Turn in ${formatMMSS(Math.ceil(bt.remMs / 1000))}.`,"error");
    }
    const cachedTarget = _cachedOtherPlayers.find(x => x.id === defenderId);
    const remStr = formatHidingRemaining(new Date(hideMs).toISOString());
    openHideyCancelModal(defenderId,(cachedTarget && cachedTarget.nickname) || "this player",remStr);
    return;
  }
  if (bt.turns < 1) {
    return showDashMsg(`No Blood Turns left! Next Blood Turn in ${formatMMSS(Math.ceil(bt.remMs / 1000))}.`,"error");
  }
  const cachedDef = _cachedOtherPlayers.find(x => x.id === defenderId);
  if (cachedDef) {
    const lvChk = checkPvpLevelRange(cachedDef.hero_level);
    if (lvChk.blocked) return showDashMsg(lvChk.msg,"error");
  }
  const maxHitsHr = 3 + (typeof getMyTalentPts === "function" ? getMyTalentPts("pvp_menace") : 0);
  if (cachedDef && Number(cachedDef.attacks_last_hour || 0) >= maxHitsHr) {
    return showDashMsg(`${cachedDef.nickname} has already been attacked ${maxHitsHr} times in the last hour.`,"error");
  }
  const hero = getHeroStatsForPvp();
  if (bt.potActive) {
    hero.atk = Math.max(1,Math.round(hero.atk * 1.50));
    if (hero.frostAtk > 0) hero.frostAtk = Math.round(hero.frostAtk * 1.50);
    if (hero.fireAtk > 0) hero.fireAtk = Math.round(hero.fireAtk * 1.50);
    if (hero.holyAtk > 0) hero.holyAtk = Math.round(hero.holyAtk * 1.50);
    if (hero.poisonAtk > 0) hero.poisonAtk = Math.round(hero.poisonAtk * 1.50);
    if (hero.adaptiveAtk > 0) hero.adaptiveAtk = Math.round(hero.adaptiveAtk * 1.50);
  }
  let data = null;
  try {
    const {data: rpcData,error } = await sb.rpc("attack_player",{
        p_attacker_id: currentPlayerId,
        p_defender_id: defenderId,
        p_hero_atk: hero.atk,
        p_hero_def: hero.def,
        p_hero_hp: hero.maxHp,
        p_hero_frost_atk: hero.frostAtk || 0,
        p_hero_fire_atk: hero.fireAtk || 0,
        p_hero_holy_atk: (hero.holyAtk || 0) + (hero.adaptiveAtk || 0),
        p_hero_poison_atk: hero.poisonAtk || 0,
        p_hero_frost_def: hero.frostDef || 0,
        p_hero_fire_def: hero.fireDef || 0,
        p_pvp_dmg_mult: hero.pvpDmgMult || 1,
        p_pvp_crowns_mult: hero.pvpCrownsMult || 1,
        p_pvp_xp_mult: hero.pvpXpMult || 1
    });
    if (!error && rpcData && !rpcData.error) {
      data = rpcData;
    } else if (error && /p_pvp_dmg_mult|p_hero_frost_atk|p_hero_atk|function/i.test(error.message || "")) {
      const {data: d11,error: e11 } = await sb.rpc("attack_player",{
          p_attacker_id: currentPlayerId,
          p_defender_id: defenderId,
          p_hero_atk: hero.atk,
          p_hero_def: hero.def,
          p_hero_hp: hero.maxHp,
          p_hero_frost_atk: hero.frostAtk || 0,
          p_hero_fire_atk: hero.fireAtk || 0,
          p_hero_holy_atk: (hero.holyAtk || 0) + (hero.adaptiveAtk || 0),
          p_hero_poison_atk: hero.poisonAtk || 0,
          p_hero_frost_def: hero.frostDef || 0,
          p_hero_fire_def: hero.fireDef || 0
      });
      if (!e11 && d11 && !d11.error) {
        data = d11;
      } else if (e11 && /p_hero_frost_atk|p_hero_atk|function/i.test(e11.message || "")) {
        const combinedAtk = (hero.atk || 0) + (hero.frostAtk || 0) + (hero.fireAtk || 0) + (hero.holyAtk || 0) + (hero.poisonAtk || 0);
        const {data: d5,error: e5 } = await sb.rpc("attack_player",{
            p_attacker_id: currentPlayerId,
            p_defender_id: defenderId,
            p_hero_atk: combinedAtk,
            p_hero_def: hero.def,
            p_hero_hp: hero.maxHp
        });
        if (!e5 && d5 && !d5.error) {
          data = d5;
        } else if (e5 && /p_hero_atk|function/i.test(e5.message || "")) {
          data = await callRpc("attack_player",{
              p_attacker_id: currentPlayerId,
              p_defender_id: defenderId
          });
        } else if (e5) {
          return showDashMsg(e5.message,"error");
        } else if (d5 && d5.error) {
          return showDashMsg(d5.error,"error");
        }
      } else if (e11) {
        return showDashMsg(e11.message,"error");
      } else if (d11 && d11.error) {
        return showDashMsg(d11.error,"error");
      }
    } else if (error) {
      return showDashMsg(error.message,"error");
    } else if (rpcData && rpcData.error) {
      return showDashMsg(rpcData.error,"error");
    }
  } catch (err) {
    return showDashMsg(err.message || "PvP error.","error");
  }
  if (!data) return;
  spendBloodTurn(1);
  if (!Array.isArray(data.battle_log) || !data.battle_log.length) {
    const p = (lastDashboard && lastDashboard.player) || {};
    const atkStats = {
      maxHp: calcArmyHp(p.strength_units,p.defense_units,p.scry_units,hero.maxHp,getMyBuildingHpBonus(),p.untrained_units || 0),
      str: Math.max(1,(p.total_strength || 0) + hero.atk),
      def: Math.max(0,(p.total_defense || 0) + hero.def)
    };
    const defStats = {
      maxHp: Math.max(10,data.defender_max_hp || atkStats.maxHp),
      str: Math.max(1,data.defender_str || atkStats.str),
      def: Math.max(0,data.defender_def || atkStats.def)
    };
    const sim = simulateClientPvp(data.defender || "Opponent",atkStats,defStats,data.defender_crowns || 0,data.defender_untrained || 0);
    data = Object.assign({},sim,data,{battle_log: sim.battle_log });
  }
  saveLocalAttackLogEntry({
      won: !!data.won,
      opponent_name: data.defender || "Opponent",
      crowns_delta: data.crowns_stolen ?? 0,
      citizens_delta: data.citizens_stolen ?? 0,
      time: new Date().toLocaleTimeString()
  });
  launchPvpBattleWindow(data);
}
function launchPvpBattleWindow(battle) {
  stopTimers();
  showOnlyView(pvpBattleView);
  const myName = (lastDashboard && lastDashboard.player && lastDashboard.player.nickname) || "You";
  const myRace = (lastDashboard && lastDashboard.player && lastDashboard.player.race) || "human";
  const defName = battle.defender || "Opponent";
  const defRace = battle.defender_race || "human";
  document.getElementById("pvp-battle-title").textContent = `⚔️ ${myName} vs ${defName}`;
  document.getElementById("pvp-battle-status").textContent = "FIGHTING";
  document.getElementById("pvp-battle-status").className = "badge set";
  document.getElementById("pvp-atk-avatar").src = getPortraitSrc(currentPortraitId,myRace,currentPlayerId);
  document.getElementById("pvp-atk-name").textContent = myName;
  document.getElementById("pvp-atk-meta").textContent = `ATK ${battle.attacker_str != null ? formatAtkRange(battle.attacker_str) : "?"} · DEF ${battle.attacker_def ?? "?"} (${calcDefPct(battle.attacker_def)}% DR)`;
  document.getElementById("pvp-def-avatar").src = getPortraitSrc(battle.defender_portrait,defRace,battle.defender_id || defName);
  document.getElementById("pvp-def-name").textContent = defName;
  document.getElementById("pvp-def-meta").textContent = `ATK ${battle.defender_str != null ? formatAtkRange(battle.defender_str) : "?"} · DEF ${battle.defender_def ?? "?"} (${calcDefPct(battle.defender_def)}% DR)`;
  const aMax = Math.max(1,battle.attacker_max_hp || 1);
  const dMax = Math.max(1,battle.defender_max_hp || 1);
  _activePvp = {aHp: aMax,aMax,dHp: dMax,dMax,aPoison: 0,dPoison: 0,antidoteCured: false,finished: false,healedBonus: 0,skipFn: null };
  setPortraitKo(document.getElementById("pvp-atk-portrait-wrap"),false);
  setPortraitKo(document.getElementById("pvp-def-portrait-wrap"),false);
  setHpBar(document.getElementById("pvp-atk-hp-bar"),document.getElementById("pvp-atk-hp-text"),aMax,aMax);
  setHpBar(document.getElementById("pvp-def-hp-bar"),document.getElementById("pvp-def-hp-text"),dMax,dMax);
  const left = document.getElementById("pvp-log-left");
  const right = document.getElementById("pvp-log-right");
  left.innerHTML = "";
  right.innerHTML = "";
  document.getElementById("pvp-battle-result").classList.add("hidden");
  const skipBtn = document.getElementById("pvp-btn-skip");
  if (skipBtn) skipBtn.classList.remove("hidden");
  updatePvpHealButtons();
  const events = Array.isArray(battle.battle_log) ? battle.battle_log : [];
  let idx = 0;
  const showOutcome = () => {
    _activePvp.finished = true;
    if (skipBtn) skipBtn.classList.add("hidden");
    updatePvpHealButtons();
    const resEl = document.getElementById("pvp-battle-result");
    const resTxt = document.getElementById("pvp-battle-result-text");
    const lootTxt = document.getElementById("pvp-battle-loot-text");
    const stBadge = document.getElementById("pvp-battle-status");
    resEl.classList.remove("hidden");
    if (battle.won) {
      stBadge.textContent = "VICTORY";
      stBadge.className = "badge on";
      resTxt.style.color = "var(--success)";
      resTxt.textContent = `VICTORY vs ${defName}!`;
      const c = battle.crowns_stolen ?? 0;
      const bootsBonus = calcCrownGainBonus(c);
      if (bootsBonus > 0 && !battle._bootsBonusPaid) {
        battle._bootsBonusPaid = true;
        awardPlayerCrowns(bootsBonus,{isMarket: true });
      }
      const u = battle.citizens_stolen ?? 0;
      const xpWon = Number(battle.xp_gained || 0) || rollPvpWinXp(battle.defender_level || 1);
      if (xpWon > 0 && !battle._pvpXpPaid) {
        battle._pvpXpPaid = true;
        if (window.DimForestRPG && window.DimForestRPG.grantRawXp) {
          window.DimForestRPG.grantRawXp(xpWon,`PvP victory vs ${defName}`);
        }
      }
      const closePct = typeof battle.closeness_pct === "number" ? battle.closeness_pct : 50;
      const bhRewards = (!battle._bloodHungerDone && window.DimForestRPG && window.DimForestRPG.onPvpMatchComplete)
      ? (battle._bloodHungerDone = true,window.DimForestRPG.onPvpMatchComplete({won: true,closenessPct: closePct,opponentName: defName }))
      : {notes: [] };
      const bhHero = getHeroStatsForPvp();
      const bhSetTag = (bhHero.bloodHunger4Active ? ` · 🩸 ${formatItemNameHtml("Blood Hunger")} 4-Set (+20% ♛, +100% XP)` : "") + (battle.revenge_active ? ` · 🔥 REVENGE (+${getMyTalentPts("pvp_revenge") * 4}% Stats)` : "") + (battle.devour_triggered ? ` · 💀 DEVOUR! (100% Crowns stolen!)` : "");
      const tierLbl = battle.fight_tier || (closePct > 75 ? "Nail-Biter" : (closePct > 40 ? "Even Fight" : (closePct > 15 ? "Clean Win" : "Stomp")));
      const fightTag = ` · ${tierLbl}`;
      const extraHtml = bhRewards.notes.length ? `<div style="margin-top:6px;color:#ff8fa0;font-weight:700">${bhRewards.notes.join("<br>")}</div>` : "";
      lootTxt.innerHTML = `Stole ${c + bootsBonus} ♛${bootsBonus > 0 ? ` (+${bootsBonus} boots)` : ""}, ${u} citizen(s) &amp; gained +${xpWon} XP${fightTag}${bhSetTag}${extraHtml}`;
    } else {
      stBadge.textContent = "DEFEAT";
      stBadge.className = "badge off";
      resTxt.style.color = "var(--error)";
      resTxt.textContent = `DEFEATED by ${defName}.`;
      const closePct = typeof battle.closeness_pct === "number" ? battle.closeness_pct : 50;
      const bhRewards = (!battle._bloodHungerDone && window.DimForestRPG && window.DimForestRPG.onPvpMatchComplete)
      ? (battle._bloodHungerDone = true,window.DimForestRPG.onPvpMatchComplete({won: false,closenessPct: closePct,opponentName: defName }))
      : {notes: [] };
      const lostCrowns = battle.crowns_given ?? 0;
      const lostSoldiers = battle.soldiers_lost ?? 0;
      const baseLossTxt = (lostCrowns > 0 || lostSoldiers > 0) ? `Lost ${lostCrowns} ♛ &amp; ${lostSoldiers} strength soldier(s).` : `No loot lost.`;
      const extraHtml = bhRewards.notes.length ? `<div style="margin-top:6px;color:#ff8fa0;font-weight:700">${bhRewards.notes.join("<br>")}</div>` : "";
      lootTxt.innerHTML = `${baseLossTxt}${extraHtml}`;
    }
  };
  const applyEv = (ev,animate) => {
    const isAtk = ev.actor_type === "attacker" || ev.actor_type === "player";
    const line = document.createElement("div");
    const popClass = isAtk ? "dmg-glow-player" : "dmg-glow-enemy";
    const rawText = String(ev.text || (isAtk ? `Your army does ${ev.damage ?? 0} damage to ${defName}` : `${defName}'s army does ${ev.damage ?? 0} damage to you`));
    const pvpEvCls = (/CRIT!|CRITICAL HIT!/i.test(rawText) ? " log-crit" : "") + (/Double Attack!|Swift Hitter!/i.test(rawText) ? " log-double" : "") + (ev.special === "dodge" || /\bdodged?\b|\bdodges\b/i.test(rawText) ? " log-dodge" : "");
    line.className = "log-entry " + (isAtk ? "log-player" : "log-boss") + pvpEvCls;
    const highlighted = highlightElemLogText(rawText,popClass);
    line.innerHTML = `<span class="badge turn">T${ev.turn}</span> ${highlighted}`;
    const targetEl = isAtk ? left : right;
    targetEl.appendChild(line);
    targetEl.scrollTop = targetEl.scrollHeight;
    const psnInfo = parsePoisonEventInfo(rawText);
    const isPsnTick = psnInfo.isTick;
    if (!isAtk && psnInfo.inflicts) {
      _activePvp.aPoison = (_activePvp.aPoison || 0) + 1;
      _activePvp.antidoteCured = false;
    } else if (isAtk && psnInfo.inflicts) {
      _activePvp.dPoison = (_activePvp.dPoison || 0) + 1;
    }
    if (psnInfo.cleared) {
      if (isAtk) _activePvp.dPoison = 0; else _activePvp.aPoison = 0;
    }
    if (isPsnTick && !isAtk && _activePvp.antidoteCured) {
      _activePvp.healedBonus = (_activePvp.healedBonus || 0) + (ev.damage || 0);
      line.className = "log-entry log-heal";
      line.innerHTML = `<span class="badge turn">T${ev.turn}</span> 🧪 Antidote neutralized Poison tick!`;
    }
    _activePvp.aHp = Math.min(aMax,(ev.attacker_hp ?? 0) + (_activePvp.healedBonus || 0));
    _activePvp.dHp = ev.defender_hp ?? 0;
    setHpBar(document.getElementById("pvp-atk-hp-bar"),document.getElementById("pvp-atk-hp-text"),_activePvp.aHp,aMax,(_activePvp.aPoison || 0) > 0);
    setHpBar(document.getElementById("pvp-def-hp-bar"),document.getElementById("pvp-def-hp-text"),_activePvp.dHp,dMax,(_activePvp.dPoison || 0) > 0);
    if (_activePvp.aHp <= 0) setPortraitKo(document.getElementById("pvp-atk-portrait-wrap"),true,!animate);
    if (_activePvp.dHp <= 0) setPortraitKo(document.getElementById("pvp-def-portrait-wrap"),true,!animate);
    if (animate) {
      if (isPsnTick) {
        if (isAtk) triggerCardFx(document.getElementById("pvp-def-card"),"df-hit-enemy",ev.damage ? `☠️ -${ev.damage}` : "","poison-pop");
        else triggerCardFx(document.getElementById("pvp-atk-card"),"df-hit-player",_activePvp.antidoteCured ? "CURED!" : (ev.damage ? `☠️ -${ev.damage}` : ""),_activePvp.antidoteCured ? "heal-pop" : "poison-pop");
      } else if (isAtk) {
        triggerCardFx(document.getElementById("pvp-atk-card"),"df-lunge-right","","");
        triggerCardFx(document.getElementById("pvp-def-card"),"df-hit-enemy",ev.damage ? `-${ev.damage}` : "","player-hit");
      } else {
        triggerCardFx(document.getElementById("pvp-def-card"),"df-lunge-left","","");
        if (ev.special === "dodge") {
          triggerCardFx(document.getElementById("pvp-atk-card"),"","DODGE!","heal-pop");
        } else if (ev.special === "block") {
          triggerCardFx(document.getElementById("pvp-atk-card"),"","BLOCK!","heal-pop");
        } else {
          triggerCardFx(document.getElementById("pvp-atk-card"),"df-hit-player",ev.damage ? `-${ev.damage}` : "","enemy-hit");
        }
      }
    }
    updatePvpHealButtons();
  };
  _activePvp.skipFn = () => {
    if (pvpBattleTimer) {clearInterval(pvpBattleTimer);clearTimeout(pvpBattleTimer);pvpBattleTimer = null;}
    while (idx < events.length) applyEv(events[idx++],false);
    showOutcome();
  };
  if (!events.length) return showOutcome();
  const schedulePvpReplay = (isFirst = false) => {
    if (idx >= events.length) {
      const anyKo = _activePvp && (_activePvp.aHp <= 0 || _activePvp.dHp <= 0);
      const lingerMs = anyKo ? 800 : 350;
      pvpBattleTimer = setTimeout(() => {
        pvpBattleTimer = null;
        showOutcome();
      },lingerMs);
      return;
    }
    const nextEv = events[idx];
    const nextIsPsn = nextEv && /^☠️\s*Poison/i.test(String(nextEv.text || ""));
    const delay = getCombatDelay(isFirst ? 750 : (nextIsPsn ? 950 : 750),320);
    pvpBattleTimer = setTimeout(() => {
        applyEv(events[idx++],true);
        schedulePvpReplay(false);
      },delay);
  };
  schedulePvpReplay(true);
}
async function exitPvpBattleToTown() {
  if (pvpBattleTimer) {clearInterval(pvpBattleTimer);clearTimeout(pvpBattleTimer);pvpBattleTimer = null;}
  _activePvp = null;
  const targetScrollY = _pvpSavedScrollY || 0;
  const wasNpc = _pvpReturnWasNpc;
  currentTab = "pvp";
  showOnlyView(appView);
  switchTab("pvp");
  const restoreScroll = () => {
    if (targetScrollY > 0) {
      window.scrollTo({top: targetScrollY,left: 0,behavior: "instant" });
    } else if (wasNpc) {
      const npcEl = document.getElementById("pvp-npc-list");
      if (npcEl && npcEl.scrollIntoView) npcEl.scrollIntoView({block: "center",behavior: "instant" });
    }
  };
  requestAnimationFrame(restoreScroll);
  try {
    const data = await callRpc("get_player_dashboard",{p_player_id: currentPlayerId },null);
    if (data && data.player) {
      lastDashboard = data;
      renderAll(data);
    }
    await checkPendingPvpXp();
    await loadOtherPlayers();
    await loadPvpLeaderboard(false);
  } catch (_) {}
  if (!invitePollTimer) invitePollTimer = setInterval(pollInvites,Math.round(45000 * (0.9 + Math.random() * 0.2)));
  startRotationLoop();
  startChatPolling();
  requestAnimationFrame(() => requestAnimationFrame(restoreScroll));
}
stepRegister.addEventListener("submit",async (e) => {
    e.preventDefault();
    const inviteCode = document.getElementById("reg-invite-code").value.trim().toUpperCase();
    const username = document.getElementById("reg-username").value.trim();
    const password = document.getElementById("reg-password").value;
    const pwConfirm = document.getElementById("reg-password-confirm").value;
    const nickname = document.getElementById("reg-nickname").value.trim();
    if (!inviteCode) return showAuthMsg("Beta invite code is required.");
    if (password.length < 8) return showAuthMsg("Password must be at least 8 characters.");
    if (password !== pwConfirm) return showAuthMsg("Passwords do not match.");
    const chosenRace = document.getElementById("reg-race").value;
    const chosenPortrait = document.getElementById("reg-portrait").value || (chosenRace + "_1");
    showAuthMsg("Creating account…","success");
    try {
      const {data,error } = await sb.rpc("register_beta_account",{
          p_invite_code: inviteCode,
          p_username: username,
          p_password: password,
          p_nickname: nickname,
          p_race: chosenRace,
          p_portrait: chosenPortrait
      });
      if (error) return showAuthMsg("Database error: " + error.message);
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) return showAuthMsg("Empty response from server.");
      if (row.error) return showAuthMsg(row.error);
      currentPlayerId = row.id || null;
      if (!currentPlayerId || !row.session_token) return showAuthMsg("Registration failed.");
      window.currentPlayerId = currentPlayerId;
      currentUsername = row.username || username;
      currentRealName = currentUsername;
      currentIsAdmin = !!row.is_admin;
      currentPortraitId = row.portrait || chosenPortrait;
      savePortraitLocally(currentPlayerId,currentPortraitId);
      saveLoginSession(row.session_token,currentPlayerId,currentUsername);
      await loadDashboard();
    } catch (err) {
      showAuthMsg("Registration error: " + (err && err.message ? err.message : String(err)));
    }
});
stepLogin.addEventListener("submit",async (e) => {
    e.preventDefault();
    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value;
    if (!username || !password) return showAuthMsg("Enter your username and password.");
    showAuthMsg("Logging in…","success");
    try {
      const {data,error } = await sb.rpc("login_beta_account",{
          p_username: username,
          p_password: password
      });
      if (error) return showAuthMsg("Database error: " + error.message);
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) return showAuthMsg("Empty response from server.");
      if (row.error) return showAuthMsg(row.error);
      currentPlayerId = row.id || null;
      if (!currentPlayerId || !row.session_token) return showAuthMsg("Invalid username or password.");
      window.currentPlayerId = currentPlayerId;
      currentUsername = row.username || username;
      currentRealName = currentUsername;
      currentIsAdmin = !!row.is_admin;
      if (row.portrait) {
        currentPortraitId = row.portrait;
        savePortraitLocally(currentPlayerId,row.portrait);
      }
      saveLoginSession(row.session_token,currentPlayerId,currentUsername);
      await loadDashboard();
    } catch (err) {
      showAuthMsg("Login error: " + (err && err.message ? err.message : String(err)));
    }
});
(async function autoRestoreSession() {
    try {
      if (!SUPABASE_URL || SUPABASE_URL.includes("YOUR-PROJECT")) return;
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || !saved.sessionToken) return;
      showAuthMsg("Restoring session…","success");
      const {data,error } = await sb.rpc("validate_beta_session",{p_session_token: saved.sessionToken });
      if (error || !data || data.error || !data.id) {
        clearLoginSession();
        showAuthMsg("");
        return;
      }
      currentSessionToken = saved.sessionToken;
      currentPlayerId = data.id;
      window.currentPlayerId = data.id;
      currentUsername = data.username || saved.username || "";
      currentRealName = currentUsername;
      currentIsAdmin = !!data.is_admin;
      if (data.portrait) {
        currentPortraitId = data.portrait;
        savePortraitLocally(currentPlayerId,data.portrait);
      }
      await loadDashboard(true);
    } catch (_) {
      clearLoginSession();
      showAuthMsg("");
    }
})();
