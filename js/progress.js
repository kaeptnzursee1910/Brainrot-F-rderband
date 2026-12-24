"use strict";
/* =========================================================
   ZIELE: Erfolge, tägliche Aufgaben, Tagesbelohnung, Rebirth-Shop
   Wird nach game.js geladen und hängt sich über on()/emit() ein.
   ========================================================= */

const pad2 = n => String(n).padStart(2, "0");
function dayKey(d = new Date()) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }
function seeded(str) {            // einfacher Zufallsgenerator, der pro Tag gleich bleibt
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
}
// Belohnung in Lire: mitwachsend mit dem Einkommen
function rewardLire(seconds, min) { return Math.max(min, Math.round(totalIncome() * seconds)); }

/* ---------- Erfolge ---------- */
const mutFound = id => SPECIES.some(sp => S.index[sp.id] && S.index[sp.id][MUTATIONS.findIndex(m => m.id === id)]);
const rarFound = r => SPECIES.filter(sp => sp.r === r).every(sp => S.index[sp.id] && S.index[sp.id].some(Boolean));
const ACHIEVEMENTS = [
  { id: "buy1",    icon: "🛒", name: "Erster Einkauf",        desc: "Kaufe deinen ersten Brainrot.",            ok: () => S.stats.bought >= 1,   secs: 30,   min: 100 },
  { id: "buy50",   icon: "🛍️", name: "Shopping-Queen",        desc: "Kaufe 50 Brainrots.",                      ok: () => S.stats.bought >= 50,  secs: 120,  min: 2000 },
  { id: "buy250",  icon: "🏬", name: "Großeinkauf",           desc: "Kaufe 250 Brainrots.",                     ok: () => S.stats.bought >= 250, secs: 300,  min: 20000 },
  { id: "merge1",  icon: "✨", name: "Erste Fusion",           desc: "Fusioniere zwei Brainrots.",               ok: () => S.stats.merged >= 1,   secs: 60,   min: 200 },
  { id: "merge25", icon: "⚡", name: "Fusions-Profi",         desc: "Fusioniere 25-mal.",                       ok: () => S.stats.merged >= 25,  secs: 180,  min: 5000 },
  { id: "merge100",icon: "🌀", name: "Fusions-Meister",       desc: "Fusioniere 100-mal.",                      ok: () => S.stats.merged >= 100, secs: 400,  min: 50000 },
  { id: "max1",    icon: "🌟", name: "Fünf Sterne",           desc: "Bringe einen Brainrot auf ★★★★★.",        ok: () => (S.stats.maxed || 0) >= 1, secs: 300, min: 10000 },
  { id: "def1",    icon: "🛡️", name: "Wachsam",               desc: "Verjage deinen ersten Dieb.",              ok: () => S.stats.defended >= 1, secs: 60,   min: 300 },
  { id: "def10",   icon: "🚓", name: "Diebe-Schreck",         desc: "Verjage 10 Diebe.",                        ok: () => S.stats.defended >= 10, secs: 240, min: 5000 },
  { id: "def50",   icon: "🏰", name: "Festung",               desc: "Verjage 50 Diebe.",                        ok: () => S.stats.defended >= 50, secs: 600, min: 50000 },
  { id: "boss1",   icon: "👹", name: "Boss besiegt",           desc: "Verjage einen Boss-Dieb.",                 ok: () => (S.stats.boss || 0) >= 1, secs: 600, min: 20000 },
  { id: "sell10",  icon: "💰", name: "Händler",               desc: "Verkaufe 10 Brainrots.",                   ok: () => S.stats.sold >= 10,    secs: 90,   min: 1000 },
  { id: "earn1m",  icon: "💵", name: "Millionär",             desc: "Verdiene insgesamt 1 Mio. Lire.",          ok: () => S.stats.earned >= 1e6, secs: 120,  min: 20000 },
  { id: "earn1b",  icon: "💎", name: "Milliardär",            desc: "Verdiene insgesamt 1 Mrd. Lire.",          ok: () => S.stats.earned >= 1e9, secs: 300,  min: 1e6 },
  { id: "earn1t",  icon: "👑", name: "Billionär",             desc: "Verdiene insgesamt 1 Bio. Lire.",          ok: () => S.stats.earned >= 1e12, secs: 600, min: 1e9 },
  { id: "idx5",    icon: "📖", name: "Sammler",               desc: "Entdecke 5 Brainrot-Arten.",               ok: () => discoveredCount() >= 5,  secs: 60,  min: 500 },
  { id: "idx15",   icon: "📚", name: "Forscher",              desc: "Entdecke 15 Brainrot-Arten.",              ok: () => discoveredCount() >= 15, secs: 240, min: 20000 },
  { id: "idxAll",  icon: "🏆", name: "Alle gefunden",          desc: "Entdecke alle Brainrot-Arten.",            ok: () => discoveredCount() >= SPECIES.filter(sp => !sp.season).length, secs: 900, min: 1e6 },
  { id: "common",  icon: "⚪", name: "Alle Gewöhnlichen",      desc: "Entdecke alle gewöhnlichen Brainrots.",   ok: () => rarFound(0), secs: 60,  min: 1000 },
  { id: "legend",  icon: "🟡", name: "Legenden-Jäger",         desc: "Entdecke alle legendären Brainrots.",     ok: () => rarFound(3), secs: 300, min: 50000 },
  { id: "gold",    icon: "🥇", name: "Goldrausch",            desc: "Finde einen Gold-Brainrot.",              ok: () => mutFound("gold"),    secs: 90,  min: 1000 },
  { id: "diamond", icon: "💠", name: "Diamantfieber",         desc: "Finde einen Diamant-Brainrot.",           ok: () => mutFound("diamond"), secs: 240, min: 10000 },
  { id: "rainbow", icon: "🌈", name: "Regenbogen-Glück",      desc: "Finde einen Regenbogen-Brainrot.",        ok: () => mutFound("rainbow"), secs: 600, min: 100000 },
  { id: "full",    icon: "🏠", name: "Volles Haus",           desc: "Fülle alle Plätze deiner Basis.",         ok: () => S.slots.length > 0 && S.slots.every(Boolean), secs: 120, min: 2000 },
  { id: "reb1",    icon: "♻️", name: "Wiedergeburt",          desc: "Mache deinen ersten Rebirth.",             ok: () => S.rebirths >= 1, secs: 300, min: 5000 },
  { id: "reb5",    icon: "🔁", name: "Unsterblich",           desc: "Mache 5 Rebirths.",                        ok: () => S.rebirths >= 5, secs: 600, min: 1e6 },
  { id: "streak7", icon: "📅", name: "Treue Woche",           desc: "Hole dir 7 Tage hintereinander die Tagesbelohnung.", ok: () => S.login && S.login.best >= 7, secs: 600, min: 50000 }
];

function checkAchievements() {
  if (!S.ach) S.ach = {};
  for (const a of ACHIEVEMENTS) {
    if (S.ach[a.id]) continue;
    let ok = false;
    try { ok = a.ok(); } catch (e) { ok = false; }
    if (!ok) continue;
    S.ach[a.id] = Date.now();
    const r = rewardLire(a.secs, a.min);
    earn(r);
    SFX.legendary();
    buzz([30, 40, 30]);
    announce(`${a.icon} Erfolg: ${a.name}! +₤ ${fmt(r)}`, "good");
    log(`🏅 Erfolg „${a.name}“ (+₤ ${fmt(r)})`);
    emit("achievement", a);
    updateGoalsBadge();
    save();
    return;     // höchstens einer pro Prüfung, damit Ansagen nicht übereinander liegen
  }
}

/* ---------- Tägliche Aufgaben ---------- */
const QUEST_POOL = [
  { id: "buyAny",   icon: "🛒", text: n => `Kaufe ${n} Brainrots`,                 target: () => 15, ev: "buy" },
  { id: "buyRare",  icon: "🔵", text: n => `Kaufe ${n} Brainrots ab Selten`,       target: () => 6,  ev: "buy", cond: d => d.sp.r >= 1 },
  { id: "buyEpic",  icon: "🟣", text: n => `Kaufe ${n} Brainrots ab Episch`,       target: () => 3,  ev: "buy", cond: d => d.sp.r >= 2 },
  { id: "buyMut",   icon: "🥇", text: n => `Kaufe ${n} Brainrot mit Mutation`,     target: () => 1,  ev: "buy", cond: d => d.mut > 0 },
  { id: "merge",    icon: "✨", text: n => `Fusioniere ${n}-mal`,                  target: () => 6,  ev: "merge" },
  { id: "merge3",   icon: "⭐", text: n => `Erreiche ${n}-mal Stufe ★★★`,          target: () => 2,  ev: "merge", cond: d => d.lvl >= 3 },
  { id: "defend",   icon: "🛡️", text: n => `Verjage ${n} Diebe`,                   target: () => 2,  ev: "defend" },
  { id: "sell",     icon: "💰", text: n => `Verkaufe ${n} Brainrots`,              target: () => 3,  ev: "sell" },
  { id: "earn",     icon: "💵", text: n => `Verdiene ₤ ${fmt(n)}`,                 target: () => Math.max(5000, Math.round(totalIncome() * 900)), ev: "earn" }
];
function ensureDaily() {
  const today = dayKey();
  if (S.daily && S.daily.day === today && Array.isArray(S.daily.q)) return;
  const rnd = seeded(today + (S.owner || ""));
  const pool = QUEST_POOL.slice();
  const q = [];
  while (q.length < 3 && pool.length) {
    const def = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
    q.push({ id: def.id, target: def.target(), progress: 0, claimed: false });
  }
  S.daily = { day: today, q, earnStart: S.stats.earned || 0, bonus: false };
  updateGoalsBadge();
}
function questDef(id) { return QUEST_POOL.find(d => d.id === id); }
function trackQuest(ev, data) {
  ensureDaily();
  let changed = false;
  for (const q of S.daily.q) {
    const d = questDef(q.id);
    if (!d || d.ev !== ev || q.progress >= q.target) continue;
    if (d.cond && !d.cond(data)) continue;
    q.progress = Math.min(q.target, q.progress + ((data && data.count) || 1));
    if (q.progress >= q.target) { announce(`🎯 Aufgabe geschafft: ${d.text(q.target)} – Belohnung abholen!`, "good"); SFX.merge(); }
    changed = true;
  }
  if (changed) { updateGoalsBadge(); refreshGoals(); }
}
function questReward() { return rewardLire(400, 1500); }
function claimQuest(i) {
  ensureDaily();
  const q = S.daily.q[i];
  if (!q || q.claimed || q.progress < q.target) return;
  q.claimed = true;
  const r = questReward();
  earn(r);
  SFX.buy();
  log(`🎯 Aufgabe erledigt: +₤ ${fmt(r)}`);
  if (!S.daily.bonus && S.daily.q.every(x => x.claimed)) {
    S.daily.bonus = true;
    S.rp = (S.rp || 0) + 1;
    announce("🎉 Alle Tagesaufgaben geschafft! +1 Rebirth-Punkt", "good");
    SFX.legendary();
    renderRebirth();
  } else {
    announce(`🎯 +₤ ${fmt(r)}`, "good");
  }
  updateGoalsBadge();
  refreshGoals();
  save();
}

/* ---------- Tagesbelohnung (Serie) ---------- */
function loginReward(day) {           // day = 1..7
  return { lire: rewardLire(240 * day, 500 * day), rp: day === 7 ? 2 : 0 };
}
function pendingLogin() {
  const today = dayKey();
  return !S.login || S.login.last !== today;
}
function nextStreakDay() {
  if (!S.login || !S.login.last) return 1;
  if (S.login.last === dayKey()) return S.login.streak;
  return S.login.last === yesterdayKey() ? (S.login.streak % 7) + 1 : 1;
}
function openDailyReward() {
  if (!pendingLogin()) return;
  const day = nextStreakDay();
  const cells = Array.from({ length: 7 }, (_, i) => {
    const d = i + 1, r = loginReward(d);
    const cls = d < day ? "done" : d === day ? "today" : "";
    return `<div class="dcell ${cls}"><b>Tag ${d}</b><span class="emoji">${d === 7 ? "🎁" : "🪙"}</span><small>₤ ${fmt(r.lire)}${r.rp ? ` +${r.rp} RP` : ""}</small></div>`;
  }).join("");
  openModal(`<h2>📅 Tagesbelohnung</h2>
    <p>Komm jeden Tag vorbei – die Belohnung wächst mit deiner Serie. ${day > 1 ? `Du bist am <b>${day}. Tag</b> in Folge da! 🔥` : ""}</p>
    <div class="dgrid">${cells}</div>
    <p><button class="bigbtn" data-goal="login">Abholen</button></p>
    <p class="statsline">Verpasst du einen Tag, beginnt die Serie wieder bei Tag 1.</p>`);
}
function claimLogin() {
  if (!pendingLogin()) return;
  const day = nextStreakDay(), r = loginReward(day);
  S.login = { last: dayKey(), streak: day, best: Math.max(day, (S.login && S.login.best) || 0) };
  earn(r.lire);
  if (r.rp) { S.rp = (S.rp || 0) + r.rp; renderRebirth(); }
  SFX.legendary();
  buzz([40, 40, 40]);
  log(`📅 Tagesbelohnung Tag ${day}: +₤ ${fmt(r.lire)}${r.rp ? ` und +${r.rp} Rebirth-Punkte` : ""}`);
  closeModal();
  announce(`📅 Tag ${day}: +₤ ${fmt(r.lire)}${r.rp ? ` · +${r.rp} Rebirth-Punkte` : ""}`, "good");
  updateGoalsBadge();
  save();
}

/* ---------- Ziele-Fenster ---------- */
let goalsTab = "quests";
function goalsHTML() {
  ensureDaily();
  const tabs = `<div class="tabs"><button class="tab ${goalsTab === "quests" ? "on" : ""}" data-goaltab="quests">🎯 Aufgaben</button>` +
    `<button class="tab ${goalsTab === "ach" ? "on" : ""}" data-goaltab="ach">🏅 Erfolge (${Object.keys(S.ach || {}).length}/${ACHIEVEMENTS.length})</button></div>`;
  if (goalsTab === "ach") {
    const list = ACHIEVEMENTS.map(a => {
      const got = S.ach && S.ach[a.id];
      return `<div class="ach ${got ? "got" : ""}"><span class="ach-ic emoji">${got ? a.icon : "🔒"}</span><div><b>${a.name}</b><small>${a.desc}</small></div>${got ? `<span class="ach-ok">✓</span>` : ""}</div>`;
    }).join("");
    return `<h2>🎯 Ziele</h2>${tabs}<div class="achlist">${list}</div>`;
  }
  const qs = S.daily.q.map((q, i) => {
    const d = questDef(q.id); if (!d) return "";
    const pct = Math.round(q.progress / q.target * 100);
    const btn = q.claimed ? `<span class="ach-ok">✓</span>` : q.progress >= q.target
      ? `<button class="buybtn" data-goal="quest" data-i="${i}">+₤ ${fmt(questReward())}</button>`
      : `<span class="qprog">${d.id === "earn" ? fmt(q.progress) + " / " + fmt(q.target) : q.progress + " / " + q.target}</span>`;
    return `<div class="quest ${q.claimed ? "got" : ""}"><span class="ach-ic emoji">${d.icon}</span><div class="qmain"><b>${d.text(q.target)}</b>` +
      `<div class="qbar"><i style="width:${pct}%"></i></div></div>${btn}</div>`;
  }).join("");
  const h = new Date(); const left = 24 - h.getHours();
  return `<h2>🎯 Ziele</h2>${tabs}
    <p class="statsline">Neue Aufgaben in etwa ${left} ${left === 1 ? "Stunde" : "Stunden"}. Alle drei geschafft: <b>+1 Rebirth-Punkt</b>.</p>
    <div class="questlist">${qs}</div>
    ${pendingLogin() ? `<p><button class="bigbtn" data-goal="openlogin">📅 Tagesbelohnung abholen</button></p>` : `<p class="statsline">📅 Tagesbelohnung für heute abgeholt · Serie: ${S.login.streak} ${S.login.streak === 1 ? "Tag" : "Tage"}</p>`}`;
}
function openGoals(tab) { if (tab) goalsTab = tab; openModal(goalsHTML()); }
function refreshGoals() { if (modalOpen && $("modalBody").querySelector(".tabs [data-goaltab]")) $("modalBody").innerHTML = goalsHTML(); }
function goalsClaimable() {
  ensureDaily();
  return pendingLogin() || S.daily.q.some(q => !q.claimed && q.progress >= q.target);
}
function updateGoalsBadge() {
  const b = $("btnGoals");
  if (b) b.classList.toggle("badge", goalsClaimable());
}

/* ---------- Rebirth-Shop ---------- */
const RSHOP = [
  { id: "income",  icon: "💵", name: "Dauer-Einkommen", desc: l => `+10 % Einkommen je Stufe (jetzt +${l * 10} %)`, max: 10, cost: l => 2 + l },
  { id: "luck",    icon: "🍀", name: "Dauer-Glück",     desc: l => `Seltene Brainrots häufiger (+${l * 5} %)`,      max: 5,  cost: l => 2 + 2 * l },
  { id: "slots",   icon: "🏠", name: "Extra-Plätze",    desc: l => `+1 Platz in der Basis je Stufe (jetzt +${l})`,   max: 4,  cost: l => 3 * (l + 1) },
  { id: "cash",    icon: "💼", name: "Startkapital",    desc: l => `+₤ 5.000 nach jedem Rebirth je Stufe (jetzt ₤ ${fmt(5000 * l)})`, max: 5, cost: l => 1 + l },
  { id: "offline", icon: "💤", name: "Offline-Bonus",   desc: l => `Offline-Einnahmen ${50 + l * 10} % statt 50 %`,  max: 3,  cost: l => 3 + 2 * l },
  { id: "guard",   icon: "⏱️", name: "Diebe-Bremse",    desc: l => `Diebe brauchen +${l} s länger`,                   max: 3,  cost: l => 2 + l }
];
function rshopHTML() {
  const rows = RSHOP.map(it => {
    const l = rs(it.id), max = l >= it.max, c = it.cost(l);
    return `<div class="up"><div><b>${it.icon} ${it.name}</b> <span class="lvl">Stufe ${l}/${it.max}</span><br><small>${it.desc(l)}</small></div>` +
      `<button class="buybtn" data-rshop="${it.id}" ${max || (S.rp || 0) < c ? "disabled" : ""}>${max ? "MAX" : c + " RP"}</button></div>`;
  }).join("");
  return `<h2>🛍️ Rebirth-Shop</h2><p>Rebirth-Punkte: <b>${S.rp || 0}</b> · Du bekommst 3 je Rebirth, 1 für alle Tagesaufgaben und 2 am 7. Tag der Tagesbelohnung. Die Boni bleiben für immer.</p>${rows}`;
}
function openRShop() { openModal(rshopHTML()); }
function buyRShop(id) {
  const it = RSHOP.find(x => x.id === id);
  if (!it) return;
  const l = rs(id), c = it.cost(l);
  if (l >= it.max || (S.rp || 0) < c) { SFX.deny(); return; }
  S.rp -= c;
  S.rshop[id] = l + 1;
  if (id === "slots") S.slots.push(null);
  SFX.legendary();
  log(`🛍️ Rebirth-Shop: ${it.name} → Stufe ${l + 1}`);
  $("modalBody").innerHTML = rshopHTML();
  renderShop();
  renderBase();
  save();
}

/* ---------- Einhängen ---------- */
on("buy", d => { trackQuest("buy", d); });
on("merge", d => {
  if (d.lvl >= MAX_LVL) S.stats.maxed = (S.stats.maxed || 0) + 1;
  trackQuest("merge", d);
});
on("defend", d => trackQuest("defend", d));
on("sell", d => trackQuest("sell", d));
let progAcc = 0;
on("frame", dt => {
  progAcc += dt;
  if (progAcc < 1) return;
  progAcc = 0;
  ensureDaily();
  const eq = S.daily.q.find(q => q.id === "earn");
  if (eq && eq.progress < eq.target) {
    const before = eq.progress;
    eq.progress = Math.min(eq.target, Math.max(0, (S.stats.earned || 0) - S.daily.earnStart));
    if (eq.progress >= eq.target && before < eq.target) { announce("🎯 Aufgabe geschafft: Lire verdient – Belohnung abholen!", "good"); updateGoalsBadge(); }
    if (Math.floor(before / eq.target * 50) !== Math.floor(eq.progress / eq.target * 50)) refreshGoals();
  }
  checkAchievements();
});
on("ready", () => {
  ensureDaily();
  updateGoalsBadge();
  // Tagesbelohnung anbieten, sobald kein anderes Fenster offen ist
  const tryOffer = () => {
    if (!pendingLogin()) return;
    if (modalOpen || paused || tutActive() || (S.stats.bought || 0) < 1) { setTimeout(tryOffer, 1500); return; }
    openDailyReward();
  };
  setTimeout(tryOffer, 1200);
});
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { ensureDaily(); updateGoalsBadge(); } });

$("btnGoals").addEventListener("click", () => openGoals());
$("modal").addEventListener("click", e => {
  const t = e.target.closest("[data-goaltab]");
  if (t) { goalsTab = t.dataset.goaltab; $("modalBody").innerHTML = goalsHTML(); return; }
  const g = e.target.closest("[data-goal]");
  if (g) {
    if (g.dataset.goal === "quest") claimQuest(Number(g.dataset.i));
    else if (g.dataset.goal === "login") claimLogin();
    else if (g.dataset.goal === "openlogin") openDailyReward();
    return;
  }
  const r = e.target.closest("[data-rshop]");
  if (r) buyRShop(r.dataset.rshop);
});
