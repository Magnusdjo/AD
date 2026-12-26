import { sb, callRpc, calcDefPct, formatAtkRange, formatMMSS } from "./config.js";
import { byId, RealmState, clearAllTimers, setTimer } from "./state.js";
import {
  CHARACTER_PORTRAITS,
  MAIN_BLDG_NAMES,
  SCRYER_NAMES,
  RACE_BONUSES,
  RAID_TURN_COSTS,
  RAID_BOSS_META,
  WORLD_BAG_CATALOG,
  renderGearIcon,
  getPortraitSrc,
} from "./assets.js";

const TABS = ["home", "world", "inventory", "market", "quests", "pvp", "attacklog", "raiding", "settings"];

export function showMsg(elId, text, type = "success") {
  const el = byId(elId);
  if (!el) return;
  el.textContent = text;
  el.className = `msg ${type}`;
}

export function applyRaceTheme(race) {
  const rKey = ["human", "elf", "orc"].includes(race) ? race : "human";
  document.body?.setAttribute("data-race", rKey);
  document.querySelectorAll("[data-race-pill]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.racePill === rKey);
  });
}

export function getCurrentRotation() {
  const nowSec = Math.floor(Date.now() / 1000);
  const hourIdx = Math.floor(nowSec / 3600);
  const rem = 3600 - (nowSec % 3600);
  const bosses = Object.values(RAID_BOSS_META);
  const pick = (tier) => {
    const list = bosses.filter((b) => b.tier === tier);
    return list[hourIdx % list.length];
  };
  return { rem, easy: pick("easy"), medium: pick("medium"), hard: pick("hard") };
}

function startRotationLoop() {
  const tick = () => {
    const rot = getCurrentRotation();
    if (byId("info-boss-easy")) byId("info-boss-easy").textContent = rot.easy.name;
    if (byId("info-boss-med")) byId("info-boss-med").textContent = rot.medium.name;
    if (byId("info-boss-hard")) byId("info-boss-hard").textContent = rot.hard.name;
    const mmss = formatMMSS(rot.rem);
    if (byId("info-boss-timer")) byId("info-boss-timer").textContent = mmss;
    if (byId("raid-tab-timer")) byId("raid-tab-timer").textContent = `Rotation: ${mmss}`;
    if (byId("pvp-lb-timer")) byId("pvp-lb-timer").textContent = `Updates in ${mmss}`;
  };
  tick();
  setTimer("rotation", tick, 1000);
}

export function switchTab(tab) {
  const normalized = tab === "armorer" ? "market" : tab;
  RealmState.tab = normalized;

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === normalized);
  });

  for (const t of TABS) {
    byId(`tab-${t}`)?.classList.toggle("hidden", t !== normalized);
  }

  if (normalized === "world") window.DimForestRPG?.renderMap10?.();
  if (normalized === "inventory") window.onInventoryTabOpened?.();
  if (["home", "inventory", "market"].includes(normalized)) window.syncHomeAndBannerFromWorld?.();
  if (normalized === "market") window.renderMarketTab?.();
  if (normalized === "quests" && RealmState.dashboard) renderDashboardAll(RealmState.dashboard);
  if (normalized === "settings") renderSettingsTab();

  if (normalized === "pvp" && RealmState.playerId) {
    const run = async () => {
      if (!RealmState.playerId || RealmState.tab !== "pvp") return;
      await Promise.all([window.loadOtherPlayers?.(), window.loadPvpLeaderboard?.(false)]);
    };
    run();
    setTimer("pvp-refresh", run, 15000);
  }

  if (normalized === "attacklog" && RealmState.playerId) window.loadAttackLog?.();

  if (normalized === "raiding") {
    const run = async () => {
      if (!RealmState.playerId || RealmState.tab !== "raiding") return;
      await Promise.all([
        window.pollInvites?.(),
        window.renderRaidingTab?.(),
        window.loadRaidLog?.(),
        window.loadOtherPlayers?.(),
      ]);
      if (RealmState.activePartyId) await window.refreshLobby?.();
      else window.renderLobbyInviteSuggestions?.();
    };
    run();
    setTimer("raid-refresh", run, 15000);
  }
}

export function renderRegPortraits(race) {
  const rKey = ["human", "elf", "orc"].includes(race) ? race : "human";
  applyRaceTheme(rKey);
  const grid = byId("reg-portrait-grid");
  const hidden = byId("reg-portrait");
  const note = byId("reg-race-bonus-note");
  if (note && RACE_BONUSES[rKey]) note.textContent = `${RACE_BONUSES[rKey].label}: ${RACE_BONUSES[rKey].desc}`;
  if (!grid || !hidden) return;
  const list = CHARACTER_PORTRAITS[rKey] || CHARACTER_PORTRAITS.human;
  const curVal = hidden.value?.startsWith(`${rKey}_`) ? hidden.value : list[0].id;
  hidden.value = curVal;
  grid.innerHTML = list
    .map(
      (p) => `
      <button type="button" class="portrait-opt ${p.id === curVal ? "selected" : ""}" onclick="selectRegPortrait('${p.id}')" title="${p.label}">
        <img src="${p.src}" alt="${p.label}" />
        <span>${p.label}</span>
      </button>`
    )
    .join("");
}

export function selectRegPortrait(portraitId) {
  const hidden = byId("reg-portrait");
  if (hidden) hidden.value = portraitId;
  renderRegPortraits(byId("reg-race")?.value || "human");
}

function renderSettingsTab() {
  const p = RealmState.dashboard?.player || {};
  const rKey = ["human", "elf", "orc"].includes(p.race) ? p.race : "human";
  if (byId("settings-hero-name")) byId("settings-hero-name").textContent = p.nickname || "Hero";
  if (byId("settings-race-badge")) byId("settings-race-badge").textContent = rKey.toUpperCase();
  if (byId("settings-race-bonus") && RACE_BONUSES[rKey]) {
    byId("settings-race-bonus").textContent = `${RACE_BONUSES[rKey].label}: ${RACE_BONUSES[rKey].desc}`;
  }
}

export function renderDashboardAll(data) {
  if (!data?.player) return;
  RealmState.dashboard = data;
  const { player, quests = [] } = data;
  const mainBldg = MAIN_BLDG_NAMES[player.race] || "Palace";
  applyRaceTheme(player.race);

  if (byId("d-nickname")) byId("d-nickname").textContent = player.nickname;
  if (byId("d-race")) byId("d-race").textContent = String(player.race || "human").toUpperCase();
  if (byId("d-crowns")) byId("d-crowns").textContent = player.crowns ?? 0;
  if (byId("d-portrait")) {
    byId("d-portrait").src = getPortraitSrc(player.portrait || RealmState.portraitId, player.race, RealmState.playerId);
  }
  if (byId("info-main-bldg-title")) byId("info-main-bldg-title").textContent = `🏛️ ${mainBldg}`;
  if (byId("info-str-units")) byId("info-str-units").textContent = `+${player.strength_units ?? 0}`;
  if (byId("info-str-army")) byId("info-str-army").textContent = `+${player.army_swords ?? 0}`;
  if (byId("info-def-units")) byId("info-def-units").textContent = `+${player.defense_units ?? 0}`;
  if (byId("info-def-army")) byId("info-def-army").textContent = `+${player.army_shields ?? 0}`;

  const bList = byId("buildings-list");
  if (bList) {
    const trainRows = [
      { key: "strength", label: "Strength Hall", count: player.strength_units ?? 0, effect: "+1 STR · +1 HP each" },
      { key: "defense", label: "Defense Barrack", count: player.defense_units ?? 0, effect: "+1 DEF · +2 HP each" },
      { key: "scry", label: SCRYER_NAMES[player.race]?.building || "Scry Tower", count: player.scry_units ?? 0, effect: "Scout insight" },
    ];
    bList.innerHTML =
      `<div class="row"><div><strong>🏛️ ${mainBldg}</strong> <span class="muted">Lvl ${player.town_level ?? 1}</span><div class="muted">${player.untrained_units ?? 0} Untrained Citizen(s) ready · +1 / hr</div></div><span class="badge on">1 / HR</span></div>` +
      trainRows
        .map(
          (b) => `
          <div class="row">
            <div><strong>${b.label}</strong><div class="muted">${b.count} trained · ${b.effect} · <span class="train-cost-tag">100 ♛/ea</span></div></div>
            <div style="display:flex;align-items:center;gap:6px">
              <input id="train-qty-${b.key}" class="train-input" type="number" min="1" value="1" />
              <button type="button" onclick="onTrainCitizens('${b.key}')">Train</button>
            </div>
          </div>`
        )
        .join("");
  }

  const qList = byId("quests-list");
  if (qList) {
    const worldQuests = window.DimForestRPG?.getWorldQuestsSummary?.() || [];
    const rows = [
      ...worldQuests.map(
        (q) => `<div class="row"><div><strong>${q.title}</strong> <span class="badge">${q.zone}</span><div class="muted">${q.desc}</div></div><span class="badge set">${String(q.status || "active").toUpperCase()}</span></div>`
      ),
      ...quests.map(
        (q) => `<div class="row"><div><strong>${q.quest_id}</strong></div><span class="badge set">${String(q.status || "active").toUpperCase()}</span></div>`
      ),
    ];
    qList.innerHTML = rows.length ? rows.join("") : `<div class="muted">No quests yet.</div>`;
  }

  window.syncHomeAndBannerFromWorld?.();
}

export async function loadDashboard() {
  if (!RealmState.playerId) return;
  try {
    await sb.rpc("sync_player_citizens", { p_player_id: RealmState.playerId });
  } catch (_) {}
  const data = await callRpc("get_player_dashboard", { p_player_id: RealmState.playerId }, (m, t) => showMsg("dash-msg", m, t));
  if (!data?.player) return;
  renderDashboardAll(data);
  byId("auth-view")?.classList.add("hidden");
  byId("app-view")?.classList.remove("hidden");
  switchTab(RealmState.tab);
  startRotationLoop();
}

function resetAuth() {
  applyRaceTheme("human");
  RealmState.realName = "";
  byId("step-name")?.reset?.();
  byId("step-register")?.reset?.();
  byId("step-login")?.reset?.();
  showMsg("auth-msg", "");
  byId("step-name")?.classList.remove("hidden");
  byId("step-register")?.classList.add("hidden");
  byId("step-login")?.classList.add("hidden");
}

byId("step-name")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = byId("real-name")?.value?.trim() || "";
  if (!name) return;
  RealmState.realName = name;
  const res = await callRpc("check_player_name", { p_real_name: name }, (m, t) => showMsg("auth-msg", m, t));
  byId("step-name")?.classList.add("hidden");
  if (res?.exists) {
    if (byId("login-display-name")) byId("login-display-name").textContent = name;
    byId("step-login")?.classList.remove("hidden");
  } else {
    if (byId("reg-display-name")) byId("reg-display-name").textContent = name;
    renderRegPortraits("human");
    byId("step-register")?.classList.remove("hidden");
  }
});

byId("step-register")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nickname = byId("reg-nickname")?.value?.trim() || "";
  const race = byId("reg-race")?.value || "human";
  const portrait = byId("reg-portrait")?.value || `${race}_1`;
  const pin = byId("reg-pin")?.value || "";
  const confirmPin = byId("reg-pin-confirm")?.value || "";
  if (pin !== confirmPin) return showMsg("auth-msg", "PINs do not match.", "error");
  const res = await callRpc(
    "register_player",
    { p_real_name: RealmState.realName, p_nickname: nickname, p_race: race, p_pin: pin, p_portrait: portrait },
    (m, t) => showMsg("auth-msg", m, t)
  );
  if (!res?.player_id) return;
  RealmState.playerId = res.player_id;
  window.currentPlayerId = res.player_id;
  await loadDashboard();
});

byId("step-login")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const pin = byId("login-pin")?.value || "";
  const res = await callRpc(
    "login_player",
    { p_real_name: RealmState.realName, p_pin: pin },
    (m, t) => showMsg("auth-msg", m, t)
  );
  if (!res?.player_id) return;
  RealmState.playerId = res.player_id;
  window.currentPlayerId = res.player_id;
  await loadDashboard();
});

document.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  if (tag && ["INPUT", "SELECT", "TEXTAREA"].includes(tag)) return;
  if (RealmState.tab === "world") window.DimForestRPG?.handleKeydown?.(e);
});

Object.assign(window, {
  switchTab,
  renderRegPortraits,
  selectRegPortrait,
  resetAuth,
  logout: () => {
    clearAllTimers();
    window.DimForestRPG?.saveRpgStateNow?.();
    RealmState.playerId = null;
    RealmState.activePartyId = null;
    window.currentPlayerId = null;
    byId("app-view")?.classList.add("hidden");
    byId("auth-view")?.classList.remove("hidden");
    resetAuth();
  },
  onTrainCitizens: async (building) => {
    const amt = parseInt(byId(`train-qty-${building}`)?.value || "1", 10);
    if (!Number.isFinite(amt) || amt < 1) return showMsg("dash-msg", "Enter a valid count.", "error");
    const res = await callRpc("train_citizens", { p_player_id: RealmState.playerId, p_building: building, p_amount: amt }, (m, t) => showMsg("dash-msg", m, t));
    if (!res) return;
    showMsg("dash-msg", res.message || `Trained ${amt} citizen(s).`, "success");
    await loadDashboard();
  },
  renderGearIcon,
  RAID_TURN_COSTS,
  RAID_BOSS_META,
  WORLD_BAG_CATALOG,
  sb,
  callRpc,
});

renderRegPortraits("human");
