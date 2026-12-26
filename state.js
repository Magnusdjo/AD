export const byId = (id) => document.getElementById(id);

export const RealmState = {
  realName: "",
  playerId: null,
  tab: "home",
  dashboard: null,
  worldSpawns: {},
  activePartyId: null,
  portraitId: "human_1",
  isMoving: false,
  timers: new Map(),
};

window.RealmState = RealmState;

export function setTimer(key, fn, ms) {
  clearTimer(key);
  RealmState.timers.set(key, setInterval(fn, ms));
}

export function clearTimer(key) {
  const id = RealmState.timers.get(key);
  if (id) clearInterval(id);
  RealmState.timers.delete(key);
}

export function clearAllTimers() {
  for (const id of RealmState.timers.values()) clearInterval(id);
  RealmState.timers.clear();
}
