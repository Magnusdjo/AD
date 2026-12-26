export const SUPABASE_URL = "https://ybmadvnbucwfzcfimhln.supabase.co";
export const SUPABASE_KEY = "sb_publishable_lGOEVkrjYTfcYs0WJJv_MQ_z3X7COhb";

export const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
window.sb = sb;

export async function callRpc(fn, args = {}, onError = null) {
  const { data, error } = await sb.rpc(fn, args);
  if (error) {
    onError?.(error.message, "error");
    return null;
  }
  if (!data) {
    onError?.(`Empty response from ${fn}.`, "error");
    return null;
  }
  if (typeof data === "object" && data.error) {
    onError?.(data.error, "error");
    return null;
  }
  return data;
}

export const calcDefMitigation = (defVal) => {
  const d = Math.max(0, Number(defVal) || 0);
  return Math.min(0.75, d / (d + 100));
};

export const calcDefPct = (defVal) => Math.round(calcDefMitigation(defVal) * 1000) / 10;

export function getAtkRange(atkVal) {
  const a = Math.max(1, Number(atkVal) || 1);
  const min = Math.max(1, Math.floor(a * 0.75));
  const max = Math.max(min, Math.ceil(a * 1.25));
  return { min, max };
}

export const formatAtkRange = (atkVal) => {
  const { min, max } = getAtkRange(atkVal);
  return `${min}–${max}`;
};

export function rollCombatDamage(atkVal, oppDefVal) {
  const a = Math.max(1, Number(atkVal) || 1);
  const rolled = a * (0.75 + Math.random() * 0.5);
  return Math.max(1, Math.round(rolled * (1 - calcDefMitigation(oppDefVal))));
}

export const calcArmyHp = (strUnits, defUnits, scryUnits, heroMaxHp) =>
  Math.max(10, (strUnits || 0) + (defUnits || 0) * 2 + (scryUnits || 0) + (heroMaxHp || 10));

export const rollPvpWinXp = (opponentLevel) =>
  Math.round(Math.max(1, Number(opponentLevel) || 1) * 10 * (1 + Math.random() * 0.37));

export function formatMMSS(sec) {
  const sTotal = Math.max(0, Math.floor(Number(sec) || 0));
  const m = String(Math.floor(sTotal / 60)).padStart(2, "0");
  const s = String(sTotal % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export function hpColor(pct) {
  if (pct > 55) return "#98c379";
  if (pct > 25) return "#e5c07b";
  return "#e06c75";
}

export function setHpBar(barEl, textEl, cur, max) {
  if (!barEl || !textEl) return;
  const pct = Math.max(0, Math.min(100, Math.round((cur / Math.max(1, max)) * 100)));
  barEl.style.width = `${pct}%`;
  barEl.style.backgroundColor = hpColor(pct);
  textEl.textContent = `${cur} / ${max} HP (${pct}%)`;
}
