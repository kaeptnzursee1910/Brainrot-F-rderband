"use strict";

/* =========================================================
   DATEN
   ========================================================= */
const $ = id => document.getElementById(id);

// Kleine Ereignis-Schnittstelle: Erweiterungen (Erfolge, Aufgaben, Events …) hängen sich hier ein
const HOOKS = {};
let readyData = null;   // "ready" wird später geladenen Erweiterungen nachgereicht
function on(type, fn) {
  (HOOKS[type] = HOOKS[type] || []).push(fn);
  if (type === "ready" && readyData) fn(readyData);
}
function emit(type, data) {
  if (type === "ready") readyData = data || {};
  for (const fn of HOOKS[type] || []) { try { fn(data); } catch (e) { console.error(e); } }
}
const reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const RARITIES = [
  { id: "common",    name: "Gewöhnlich",    w: 60 },
  { id: "rare",      name: "Selten",        w: 25 },
  { id: "epic",      name: "Episch",        w: 10 },
  { id: "legendary", name: "Legendär",      w: 4 },
  { id: "mythic",    name: "Mythisch",      w: 0.9 },
  { id: "secret",    name: "Sowjet-Geheim", w: 0.09 },
  { id: "god",       name: "Brainrot-Gott", w: 0.012 }
];

const SPECIES = [
  { id: "piccione",    name: "Piccione Pizzanini",     body: "🐦", acc: "🍕", r: 0, price: 25,     inc: 1 },
  { id: "gattino",     name: "Gattino Spaghettino",    body: "🐱", acc: "🍝", r: 0, price: 60,     inc: 2 },
  { id: "ranocchio",   name: "Ranocchio Toastolino",   body: "🐸", acc: "🍞", r: 0, price: 120,    inc: 4 },
  { id: "bananita",    name: "Bananita Dolfinita",     body: "🐬", acc: "🍌", r: 0, price: 180,    inc: 6 },
  { id: "burbaloni",   name: "Burbaloni Luliloli",     body: "🦫", acc: "🥥", r: 0, price: 260,    inc: 8 },
  { id: "trippi",      name: "Trippi Troppi",          body: "🐱", acc: "🦐", r: 1, price: 400,    inc: 10 },
  { id: "chimpanzini", name: "Chimpanzini Bananini",   body: "🐒", acc: "🍌", r: 1, price: 900,    inc: 20 },
  { id: "camelini",    name: "Camelini Cactusini",     body: "🐫", acc: "🌵", r: 1, price: 1800,   inc: 36 },
  { id: "trulimero",   name: "Trulimero Trulicina",    body: "🐟", acc: "🦵", r: 1, price: 2500,   inc: 48 },
  { id: "boneca",      name: "Boneca Ambalabu",        body: "🐸", acc: "🛞", r: 1, price: 3400,   inc: 62 },
  { id: "ballerina",   name: "Ballerina Cappuccina",   body: "☕", acc: "🩰", r: 2, price: 5000,   inc: 90 },
  { id: "assassino",   name: "Cappuccino Assassino",   body: "🥷", acc: "☕", r: 2, price: 9000,   inc: 150 },
  { id: "leone",       name: "Leone Saponetto",        body: "🦁", acc: "🧼", r: 2, price: 16000,  inc: 250 },
  { id: "frigo",       name: "Frigo Camelo",           body: "🐪", acc: "🧊", r: 2, price: 22000,  inc: 330 },
  { id: "glorbo",      name: "Glorbo Fruttodrillo",    body: "🐊", acc: "🍉", r: 2, price: 30000,  inc: 420 },
  { id: "pupazzo",     name: "Pupazzo Espressino",     body: "⛄", acc: "☕", r: 2, price: 24000,  inc: 420, season: "xmas" },
  { id: "renna",       name: "Renna Panettona",        body: "🦌", acc: "🎄", r: 3, price: 120000, inc: 1900, season: "xmas" },
  { id: "gusini",      name: "Bombombini Gusini",      body: "🦆", acc: "✈️", r: 3, price: 40000,  inc: 550 },
  { id: "tralalero",   name: "Tralalero Tralala",      body: "🦈", acc: "👟", r: 3, price: 80000,  inc: 1000 },
  { id: "pinguino",    name: "Pinguino Gelatino",      body: "🐧", acc: "🍦", r: 3, price: 140000, inc: 1600 },
  { id: "bobritto",    name: "Bobritto Bandito",       body: "🦫", acc: "🎩", r: 3, price: 180000, inc: 2000 },
  { id: "lirili",      name: "Lirilì Larilà",          body: "🐘", acc: "🌵", r: 3, price: 220000, inc: 2400,
    say: "Lirilì larilà" },
  { id: "bombardiro",  name: "Bombardiro Crocodilo",   body: "🐊", acc: "✈️", r: 4, price: 250000, inc: 2800 },
  { id: "tung",        name: "Tung Tung Tung Sahur",   body: "🪵", acc: "🏏", r: 4, price: 600000, inc: 6000,
    say: "Tung tung tung tung tung tung tung tung tung sahur" },
  { id: "patapim",     name: "Brr Brr Patapim",        body: "🐒", acc: "🌳", r: 4, price: 900000, inc: 8500,
    say: "Brr brr patapim" },
  { id: "vaca",        name: "La Vaca Saturno Saturnita", body: "🐄", acc: "🪐", r: 4, price: 1.3e6, inc: 11500 },
  { id: "reaktor",     name: "Genosse Reaktorschwimmer", body: "🏊", acc: "☢️", r: 5, price: 2e6, inc: 18000,
    say: "Товарищ реакторный пловец", lang: "ru-RU" },
  { id: "kosmonaut",   name: "Kantinen-Kosmonaut",     body: "🧑‍🚀", acc: "🥣", r: 5, price: 5e6, inc: 40000,
    say: "Космонавт из столовой", lang: "ru-RU" },
  { id: "spaghettosauro", name: "Spaghettosauro Supremo", body: "🦖", acc: "👑", r: 6, price: 2e7, inc: 150000 }
];
// Bild jeder Figur: img/characters/<id>.svg (kann durch eigene Bilder ersetzt werden)
for (const s of SPECIES) if (!s.img) s.img = `img/characters/${s.id}.svg`;
const SP = Object.fromEntries(SPECIES.map(s => [s.id, s]));

// Reihenfolge nie ändern: Spielstände speichern die Position. Neue Mutationen nur anhängen.
const MUTATIONS = [
  { id: "normal",  name: "",           mult: 1,  priceMult: 1,   chance: 0 },
  { id: "gold",    name: "Gold",       mult: 2,  priceMult: 1.5, chance: 0.07 },
  { id: "diamond", name: "Diamant",    mult: 4,  priceMult: 3,   chance: 0.02 },
  { id: "rainbow", name: "Regenbogen", mult: 10, priceMult: 6,   chance: 0.004 }
];

MUTATIONS.push({ id: "xmas", name: "Weihnachten", mult: 6, priceMult: 4, chance: 0.03, season: "xmas" });
// Weihnachtszeit: 1. Dezember bis 6. Januar
function isXmas(d = new Date()) { return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6); }
function inSeason(x) { return !x.season || (x.season === "xmas" && isXmas()); }

const LEVEL_MULT = [1, 2.5, 6, 15, 40];
const MAX_LVL = 5;
const BASE_SLOTS = 8;
const OFFLINE_MAX_S = 7200;   // Offline-Einnahmen: höchstens 2 Stunden …
const OFFLINE_RATE = 0.5;     // … zu 50 % des normalen Einkommens

const UPGRADES = {
  luck:  { name: "🍀 Glück",            max: 10, cost: l => Math.round(500 * Math.pow(3, l)),
           desc: l => `Seltene Brainrots häufiger (Faktor ${(1 + 0.12 * l).toFixed(2)} je Stufe)` },
  slots: { name: "🏠 Mehr Plätze",      max: 12, cost: l => Math.round(300 * Math.pow(2.2, l)),
           desc: l => `${BASE_SLOTS + l} → ${BASE_SLOTS + l + 1} Plätze` },
  tempo: { name: "⚙️ Fließband-Turbo",  max: 8,  cost: l => Math.round(200 * Math.pow(2.6, l)),
           desc: l => `Neuer Brainrot alle ${spawnIntervalBase(l).toFixed(2).replace(".", ",")} s` },
  alarm: { name: "🚨 Alarmanlage",      max: 4,  cost: l => Math.round(1500 * Math.pow(5, l)),
           desc: l => `Dieb: ${Math.max(1, 5 - l)} Klicks nötig, ${(6 + 1.5 * l).toFixed(1).replace(".", ",")} s Zeit` },
  tower: { name: "🗼 Abwehrturm",       max: 3,  cost: l => Math.round(10000 * Math.pow(6, l)),
           desc: l => `Verjagt Diebe zu ${Math.round(towerChance(l + 1) * 100)} % von allein (Bosse nicht)` },
  fuse:  { name: "🤖 Fusions-Roboter",  max: 1,  cost: () => 25000,
           desc: () => "Fusioniert passende Paare alle 5 s automatisch" },
  buyer: { name: "🛒 Einkaufs-Roboter", max: 3,  cost: l => Math.round(50000 * Math.pow(6, l)),
           desc: l => `Kauft automatisch ab „${RARITIES[buyerMinRarity(l + 1)].name}“` }
};
function towerChance(l) { return [0, 0.2, 0.35, 0.5][l] || 0; }
function buyerMinRarity(l) { return [9, 4, 3, 2][l]; }          // Stufe 1: Mythisch+, 2: Legendär+, 3: Episch+

// Fähigkeiten: wirken, solange mindestens eine dieser Figuren in der Basis steht
const ABILITIES = {
  tung:       "Diebe brauchen 1 Klick weniger",
  bombardiro: "2 s mehr Zeit gegen Diebe",
  tralalero:  "Mutationen 1,5× so häufig",
  ballerina:  "Fließband liefert 15 % schneller",
  patapim:    "+5 % Einkommen",
  vaca:       "+10 % Offline-Einnahmen"
};
function hasAbility(id) { return S.slots.some(b => b && b.id === id); }

const EVENTS = {
  goldrain: { name: "🌟 Goldregen: Mutationen ×3", dur: 30000, start() { say("Pioggia d'oro!"); } },
  turbo:    { name: "🥁 Tung-Tung-Turbo: Einkommen ×2", dur: 25000, start() { SFX.tung(); say("Tung tung tung sahur", 0.7); } },
  rush:     { name: "🦈 Tralalero-Ansturm: Fließband ×2", dur: 20000, start() { say("Tralalero tralala"); } }
};

/* =========================================================
   ZUSTAND
   ========================================================= */
const SAVE_KEY = "brainrot-fliessband-v1";

function defaultState() {
  return {
    money: 100,
    slots: Array(BASE_SLOTS).fill(null),
    upg: { luck: 0, slots: 0, tempo: 0, alarm: 0, tower: 0, fuse: 0, buyer: 0 },
    autoBuy: true, autoFuse: true,   // Schalter für die gekauften Automatik-Upgrades
    rebirths: 0,
    index: {},
    stats: { bought: 0, merged: 0, stolen: 0, defended: 0, sold: 0, earned: 0 },
    sound: true,
    music: true,
    sfxVol: 0.8,
    ach: {},          // freigeschaltete Erfolge
    daily: null,      // tägliche Aufgaben
    login: null,      // Tagesbelohnung (Serie)
    rp: 0,            // Rebirth-Punkte
    rpMigrated: true, // neue Spielstände brauchen keine Umrechnung
    rshop: {},        // im Rebirth-Shop gekaufte Stufen
    musicVol: 0.6,
    vibrate: true,
    voice: true,
    savedAt: Date.now()
  };
}
let S = defaultState();

let belt = [], itemSeq = 0, spawnAcc = 0, uiAcc = 0, saveAcc = 0;
let last = performance.now();
let thief = null, nextThiefAt = performance.now() + 60000;
let ev = { type: null, until: 0 }, nextEventAt = performance.now() + 90000 + Math.random() * 60000;
let lockUntil = 0, lockCdUntil = 0;
let beltAnimDur = 0;
let dragFrom = null, pendingRender = false;
let selected = null;           // per Antippen ausgewählter Platz
let modalOpen = false;
let paused = false;
let baseIncome = 0;
const logLines = [];

const beltEl = $("belt");
const baseEl = $("base");
const isTouch = window.matchMedia("(hover: none)").matches || navigator.maxTouchPoints > 0;

/* =========================================================
   HILFSFUNKTIONEN
   ========================================================= */
function rand(a, b) { return a + Math.random() * (b - a); }
// Alle Einnahmen laufen hierüber – S.stats.earned ist die Punktzahl der Bestenliste
function earn(x) {
  if (!(x > 0)) return;
  S.money += x;
  S.stats.earned = (S.stats.earned || 0) + x;
}

function fmt(n) {
  n = Number(n) || 0;
  if (n < 1000) return (n < 10 && n % 1) ? n.toFixed(1).replace(".", ",") : String(Math.floor(n));
  const U = [[1e15, "Brd."], [1e12, "Bio."], [1e9, "Mrd."], [1e6, "Mio."], [1e3, "Tsd."]];
  for (const [v, u] of U) {
    if (n >= v) {
      const x = n / v;
      return x.toLocaleString("de-DE", { maximumFractionDigits: x < 10 ? 2 : (x < 100 ? 1 : 0) }) + " " + u;
    }
  }
  return String(n);
}
function fmtMult(x) { return x.toLocaleString("de-DE", { maximumFractionDigits: 2 }); }

function rs(k) { return (S.rshop && Number(S.rshop[k])) || 0; }   // Stufe im Rebirth-Shop
function slotCount() { return BASE_SLOTS + S.upg.slots + rs("slots"); }
function incomeOf(b) { return b ? SP[b.id].inc * MUTATIONS[b.mut].mult * LEVEL_MULT[b.lvl - 1] : 0; }
function sellValue(b) { return Math.round(0.5 * SP[b.id].price * Math.pow(2, b.lvl - 1) * MUTATIONS[b.mut].priceMult); }
function discoveredCount() { return SPECIES.filter(s => S.index[s.id] && S.index[s.id].some(Boolean)).length; }
function permMult() { return (1 + 0.5 * S.rebirths) * (1 + 0.02 * discoveredCount()) * (1 + 0.1 * rs("income")) * (hasAbility("patapim") ? 1.05 : 1); }
function eventMult() { return ev.type === "turbo" ? 2 : 1; }
function recalc() { baseIncome = S.slots.reduce((s, b) => s + incomeOf(b), 0); }
function totalIncome() { return baseIncome * permMult() * eventMult(); }

function spawnIntervalBase(l) { return 2.0 * Math.pow(0.88, l); }
function spawnInterval() { return spawnIntervalBase(S.upg.tempo) / (ev.type === "rush" ? 2 : 1) / (hasAbility("ballerina") ? 1.15 : 1); }
function travelTime() { return 14 * Math.pow(0.9, S.upg.tempo) / (ev.type === "rush" ? 1.6 : 1); }
function itemWidth() { return parseFloat(getComputedStyle(beltEl).getPropertyValue("--bw")) || 126; }

const ANIMS = {
  tralalero: "walk", trulimero: "walk", lirili: "walk", camelini: "walk", frigo: "walk", glorbo: "walk", pinguino: "walk",
  tung: "swing", bobritto: "swing", assassino: "swing",
  bombardiro: "fly", gusini: "fly", piccione: "fly", kosmonaut: "fly", vaca: "fly",
  ballerina: "dance", chimpanzini: "dance", patapim: "dance",
  reaktor: "swim", bananita: "swim", trippi: "swim", burbaloni: "swim",
  ranocchio: "hop", boneca: "hop", gattino: "hop",
  pupazzo: "hop", renna: "walk",
  leone: "pulse", spaghettosauro: "pulse"
};
function creatureHTML(sp, mut, cls, delayIdx) {
  const delay = -((delayIdx === undefined ? Math.random() * 7 : delayIdx) * 0.17 % 1.4).toFixed(2);
  const an = ANIMS[sp.id] ? " an-" + ANIMS[sp.id] : "";
  return `<div class="creature ${cls || ""}${an} mut-${MUTATIONS[mut].id}" style="animation-delay:${delay}s">` +
         `<img class="cimg" src="${sp.img}" alt="${sp.name}" draggable="false" data-sp="${sp.id}"></div>`;
}
function emojiHTML(sp) {
  return `<span class="body emoji">${sp.body}</span><span class="acc emoji">${sp.acc}</span>`;
}
// Fehlt ein Bild, wird stattdessen das Emoji angezeigt
document.addEventListener("error", e => {
  const t = e.target;
  if (t && t.classList && t.classList.contains("cimg") && SP[t.dataset.sp]) {
    t.parentNode.classList.add("noimg");
    t.outerHTML = emojiHTML(SP[t.dataset.sp]);
  }
}, true);

function discover(id, mut) {
  if (!Array.isArray(S.index[id])) S.index[id] = MUTATIONS.map(() => false);
  const isNew = !S.index[id].some(Boolean);
  S.index[id][mut] = true;
  return isNew;
}

function buzz(pattern) {
  if (S.vibrate === false) return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;   // erst nach einer Berührung erlaubt
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* nicht unterstützt */ }
}

/* =========================================================
   SOUND & STIMME
   ========================================================= */
let actx = null;
function audio() {
  if (!actx) {
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
    // iOS unterbricht die Wiedergabe z. B. während der Sprachausgabe ("interrupted") – danach fortsetzen
    if (actx) actx.onstatechange = () => { if (actx.state !== "running" && musicShouldPlay()) setTimeout(resumeAudio, 250); };
  }
  resumeAudio();
  return actx;
}
function resumeAudio() {
  if (actx && actx.state !== "running" && actx.state !== "closed") {
    try { const p = actx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* später nochmal */ }
  }
}
function sfxLevel() { return Math.max(0, Math.min(1, Number(S.sfxVol ?? 0.8))) * 1.25; }
function musicLevel() { return Math.max(0, Math.min(1, Number(S.musicVol ?? 0.6))) * 1.3; }
function tone(freq, dur, type = "square", vol = 0.08, delay = 0, slideTo = null) {
  if (!S.sound || !(S.sfxVol > 0)) return;
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(Math.max(0.0001, vol * sfxLevel()), t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
const SFX = {
  buy()   { tone(660, 0.08); tone(990, 0.12, "square", 0.08, 0.08); },
  deny()  { tone(160, 0.2, "sawtooth", 0.06); },
  pick()  { tone(520, 0.05, "triangle", 0.07); },
  merge() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.07)); },
  sell()  { tone(880, 0.12, "triangle", 0.08, 0, 440); },
  alarm() { for (let i = 0; i < 4; i++) { tone(900, 0.12, "sawtooth", 0.05, i * 0.25); tone(600, 0.12, "sawtooth", 0.05, i * 0.25 + 0.12); } },
  hit()   { tone(220, 0.07, "square", 0.1, 0, 110); },
  steal() { tone(400, 0.6, "sawtooth", 0.08, 0, 60); },
  lock()  { tone(300, 0.3, "sine", 0.12, 0, 900); },
  tung()  { for (let i = 0; i < 3; i++) tone(140, 0.15, "sine", 0.3, i * 0.18, 70); },
  legendary() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.18, "square", 0.06, i * 0.09)); }
};

/* =========================================================
   HINTERGRUNDMUSIK – eigene Tarantella in a-Moll (6/8), live erzeugt
   ========================================================= */
// Melodie als MIDI-Noten, je Takt 6 Achtel (null = Pause). Teil A und Teil B, je 8 Takte.
const TUNE = [
  [69, 72, 76, 81, 76, 72], [71, 72, 74, 76, null, 76], [68, 71, 76, 80, 76, 71], [74, 72, 71, 76, null, null],
  [69, 72, 76, 81, 76, 72], [84, 83, 81, 80, 81, 83], [76, 80, 83, 86, 84, 83], [81, 76, 72, 69, null, null],
  [77, 76, 74, 81, null, 77], [76, 74, 72, 76, null, 72], [74, 72, 71, 68, 71, 74], [72, 71, 69, 76, null, null],
  [74, 77, 81, 86, 81, 77], [76, 81, 84, 88, 84, 81], [83, 80, 76, 83, 86, 83], [81, null, 76, 69, null, null]
];
// Akkord je Takt: Grundton (Bass) und Dreiklang für die Begleitung
const CHORDS = { Am: [45, [57, 60, 64]], E: [40, [56, 59, 64]], Dm: [38, [57, 62, 65]] };
const PROG = ["Am", "Am", "E", "E", "Am", "Am", "E", "Am", "Dm", "Am", "E", "Am", "Dm", "Am", "E", "Am"];
const MUSIC = { step: 0, nextTime: 0, timer: null, gain: null };
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);

function mNote(m, t, dur, type, vol) {
  const a = actx, o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(midiHz(m), t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(MUSIC.gain);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function mTick(t, vol) {   // leises Tamburin aus Rauschen
  const a = actx, len = Math.floor(a.sampleRate * 0.04);
  const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = "highpass"; f.frequency.value = 6000; g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(MUSIC.gain);
  src.start(t);
}
function musicStepDur() { return ev.type === "rush" ? 0.12 : 0.15; }
function musicPlayStep(step, t) {
  const bar = Math.floor(step / 6) % TUNE.length, pos = step % 6, d = musicStepDur();
  const [root, triad] = CHORDS[PROG[bar]];
  const m = TUNE[bar][pos];
  const lift = ev.type === "turbo" ? 12 : 0;        // Tung-Tung-Turbo: eine Oktave höher
  if (m !== null) mNote(m + lift, t, d * 0.9, "square", 0.028);
  if (pos === 0) mNote(root, t, d * 2.6, "triangle", 0.09);
  if (pos === 3) mNote(root + 7, t, d * 2.6, "triangle", 0.07);
  if (pos === 1 || pos === 2 || pos === 4 || pos === 5) triad.forEach(n => mNote(n, t, d * 0.5, "triangle", 0.012));
  const xmas = isXmas();
  if (xmas && m !== null && pos % 3 === 0) mNote(m + 12, t, d * 4, "sine", 0.03);   // Glocken
  mTick(t, (pos === 0 || pos === 3 ? 0.05 : 0.018) * (xmas ? 1.8 : 1));              // Schellen
}
let lastResumeTry = 0;
function musicTick() {
  const a = actx;
  if (!a) return;
  if (a.state !== "running") {                       // unterbrochen: höchstens 2× pro Sekunde fortsetzen versuchen
    if (performance.now() - lastResumeTry > 500) { lastResumeTry = performance.now(); resumeAudio(); }
    return;
  }
  if (MUSIC.nextTime < a.currentTime - 0.1) MUSIC.nextTime = a.currentTime + 0.05;   // nach Hängern neu einsetzen
  while (MUSIC.nextTime < a.currentTime + 0.25) {
    musicPlayStep(MUSIC.step, MUSIC.nextTime);
    MUSIC.nextTime += musicStepDur();
    MUSIC.step = (MUSIC.step + 1) % (TUNE.length * 6);
  }
}
function musicShouldPlay() { return S.music && S.musicVol > 0 && !paused && document.visibilityState === "visible"; }
function setMusicVolume() {
  if (MUSIC.gain && actx && MUSIC.timer) MUSIC.gain.gain.setTargetAtTime(Math.max(0.0001, musicLevel()), actx.currentTime, 0.15);
  musicUpdate();
}
function musicStart() {
  if (MUSIC.timer || !musicShouldPlay()) return;
  const a = audio();
  if (!a) return;
  if (!MUSIC.gain) { MUSIC.gain = a.createGain(); MUSIC.gain.connect(a.destination); }
  const g = MUSIC.gain.gain;
  g.cancelScheduledValues(a.currentTime);
  g.setValueAtTime(0.0001, a.currentTime);
  g.exponentialRampToValueAtTime(Math.max(0.0001, musicLevel()), a.currentTime + 1.2);   // sanft einblenden
  MUSIC.nextTime = a.currentTime + 0.1;
  MUSIC.timer = setInterval(musicTick, 50);
}
function musicStop() {
  if (!MUSIC.timer) return;
  clearInterval(MUSIC.timer);
  MUSIC.timer = null;
  if (actx && MUSIC.gain) {
    const g = MUSIC.gain.gain, t = actx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(Math.max(g.value, 0.0001), t);
    g.linearRampToValueAtTime(0, t + 0.3);                     // sanft ausblenden
  }
}
function musicUpdate() { if (musicShouldPlay()) musicStart(); else musicStop(); }

function findVoice(lang) {
  if (!("speechSynthesis" in window)) return null;
  const p = lang.slice(0, 2).toLowerCase();
  return speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(p)) || null;
}
if ("speechSynthesis" in window) {
  speechSynthesis.getVoices();
  speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
}
function say(text, pitch = 1, rate = 1, lang = "it-IT") {
  if (!S.voice || !("speechSynthesis" in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = findVoice(lang);
    if (v) u.voice = v;
    u.pitch = pitch;
    u.rate = rate;
    u.volume = 0.9;
    // Nach der Sprachausgabe die (auf iOS unterbrochene) Musik wieder fortsetzen
    u.onend = u.onerror = () => { resumeAudio(); setTimeout(resumeAudio, 300); };
    speechSynthesis.speak(u);
  } catch (e) { /* Sprachausgabe nicht verfügbar */ }
}
function sayName(sp, pitch = 1, rate = 1) { say(sp.say || sp.name, pitch, rate, sp.lang || "it-IT"); }

/* =========================================================
   UI-HELFER
   ========================================================= */
function log(msg) {
  logLines.unshift(msg);
  if (logLines.length > 12) logLines.pop();
  const el = $("log");
  el.innerHTML = "";
  for (const l of logLines) {
    const d = document.createElement("div");
    d.textContent = l;
    el.appendChild(d);
  }
}

// Ansagen erscheinen nacheinander; Warnungen (Diebe) drängeln sich vor
const announceQueue = [];
let announceTimer = null;
function announce(text, cls = "") {
  if (cls === "bad") { announceQueue.length = 0; showAnnounce({ text, cls }); return; }
  if (announceTimer) { if (announceQueue.length < 4) announceQueue.push({ text, cls }); return; }
  showAnnounce({ text, cls });
}
function showAnnounce({ text, cls }) {
  const a = $("announce");
  a.textContent = text;
  a.className = "announce show " + cls;
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => {
    announceTimer = null;
    const next = announceQueue.shift();
    if (next) showAnnounce(next); else a.className = "announce";
  }, announceQueue.length ? 1700 : 2600);
}

function floatText(text, x, y, cls = "") {
  const d = document.createElement("div");
  d.className = "float " + cls;
  d.textContent = text;
  d.style.left = x + "px";
  d.style.top = y + "px";
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1000);
}

function openModal(html) {
  $("modalBody").innerHTML = html;
  $("modal").classList.remove("hidden");
  modalOpen = true;
}
function closeModal() {
  $("modal").classList.add("hidden");
  modalOpen = false;
}

function updateToggles() {
  if (modalOpen && $("modalBody").querySelector(".settings")) $("modalBody").innerHTML = settingsHTML();
}

/* ---------- Einstellungen ---------- */
function settingsHTML() {
  const pct = v => Math.round((Number(v) || 0) * 100);
  const sw = (key, on) => `<button class="switch${on ? " on" : ""}" data-set="${key}" aria-pressed="${on}"></button>`;
  return `<h2>⚙️ Einstellungen</h2><div class="settings">
    <div class="setrow"><label>🎵 Musik</label>${sw("music", S.music)}</div>
    <div class="setrow"><label for="setMusicVol">Lautstärke Musik</label><input id="setMusicVol" type="range" min="0" max="100" value="${pct(S.musicVol)}" data-vol="musicVol"><span class="val">${pct(S.musicVol)} %</span></div>
    <div class="setrow"><label>🔊 Soundeffekte</label>${sw("sound", S.sound)}</div>
    <div class="setrow"><label for="setSfxVol">Lautstärke Effekte</label><input id="setSfxVol" type="range" min="0" max="100" value="${pct(S.sfxVol)}" data-vol="sfxVol"><span class="val">${pct(S.sfxVol)} %</span></div>
    <div class="setrow"><label>🗣️ Sprachausgabe</label>${sw("voice", S.voice)}</div>
    <div class="setrow"><label>📳 Vibration</label>${sw("vibrate", S.vibrate !== false)}</div>
    ${S.upg.buyer ? `<div class="setrow"><label>🛒 Einkaufs-Roboter</label>${sw("autoBuy", S.autoBuy)}</div>` : ""}
    ${S.upg.fuse ? `<div class="setrow"><label>🤖 Fusions-Roboter</label>${sw("autoFuse", S.autoFuse)}</div>` : ""}
  </div>
  <p class="statsline">Tasten: M = Effekte an/aus · B = Musik an/aus</p>`;
}
function openSettings() { openModal(settingsHTML()); }
function toggleSetting(key) {
  if (key === "vibrate") S.vibrate = S.vibrate === false;
  else S[key] = !S[key];
  if (key === "voice" && !S.voice && "speechSynthesis" in window) speechSynthesis.cancel();
  if (key === "sound" && S.sound) SFX.pick();
  if (key === "vibrate" && S.vibrate) buzz(30);
  emit("setting", key);
  musicUpdate();
  updateToggles();
  if (key === "autoBuy" || key === "autoFuse") {
    renderShop();
    announce(`${key === "autoBuy" ? "🛒 Einkaufs-Roboter" : "🤖 Fusions-Roboter"} ${S[key] ? "eingeschaltet" : "ausgeschaltet"}`, S[key] ? "good" : "event");
  }
  save();
}

/* =========================================================
   FLIESSBAND
   ========================================================= */
function rollRarity() {
  const f = 1 + 0.12 * S.upg.luck + 0.05 * rs("luck");
  const ws = RARITIES.map((r, i) => r.w * Math.pow(f, i));
  const total = ws.reduce((a, b) => a + b, 0);
  let x = Math.random() * total;
  for (let i = 0; i < ws.length; i++) {
    x -= ws[i];
    if (x < 0) return i;
  }
  return 0;
}

function rollMutation() {
  const f = (ev.type === "goldrain" ? 3 : 1) * (hasAbility("tralalero") ? 1.5 : 1);
  const r = Math.random();
  let acc = 0;
  for (let i = MUTATIONS.length - 1; i >= 1; i--) {
    if (!inSeason(MUTATIONS[i])) continue;
    acc += MUTATIONS[i].chance * f;
    if (r < acc) return i;
  }
  return 0;
}

function spawnBeltItem(x = null, quiet = false) {
  if (x === null) x = -(itemWidth() + 4);
  const r = rollRarity();
  const pool = SPECIES.filter(s => s.r === r && inSeason(s));
  const sp = pool[Math.floor(Math.random() * pool.length)];
  const mut = rollMutation();
  const m = MUTATIONS[mut];
  const price = Math.round(sp.price * m.priceMult);
  const rar = RARITIES[r];

  const el = document.createElement("div");
  el.className = "bitem r-" + rar.id;
  el.dataset.id = String(++itemSeq);
  el.title = `${sp.name} – ${rar.name}${m.name ? " · " + m.name : ""}`;
  el.innerHTML =
    `<div class="rtag">${rar.name}${m.name ? " · " + m.name : ""}</div>` +
    creatureHTML(sp, mut) +
    `<div class="bname">${sp.name}</div>` +
    `<div class="bprice">₤ ${fmt(price)}</div>` +
    `<div class="binc">+${fmt(sp.inc * m.mult * permMult())}/s</div>`;
  el.style.transform = `translateX(${x}px)`;
  if (S.money < price) el.classList.add("cant");
  beltEl.appendChild(el);

  belt.push({ id: itemSeq, sp, mut, price, x, el });

  if (!quiet && (r >= 3 || mut >= 2)) {
    announce(`⚠️ ${rar.name.toUpperCase()}${m.name ? " (" + m.name + ")" : ""}: ${sp.name} auf dem Fließband!`, "event");
    SFX.legendary();
    buzz([40, 40, 40]);
    sayName(sp, 0.6, 0.85);
  }
}

function updateBelt(dt) {
  const W = beltEl.clientWidth;
  const speed = W / travelTime();
  for (let i = belt.length - 1; i >= 0; i--) {
    const it = belt[i];
    it.x += speed * dt;
    if (it.x > W + 10) {
      it.el.remove();
      belt.splice(i, 1);
      continue;
    }
    it.el.style.transform = `translateX(${it.x}px)`;
  }
  spawnAcc += dt;
  const newest = belt[belt.length - 1];
  if (spawnAcc >= spawnInterval() && (!newest || newest.x > 15)) {
    spawnAcc = 0;
    spawnBeltItem();
  }
  const dur = 80 / Math.max(speed, 1);
  if (Math.abs(dur - beltAnimDur) > 0.02) {
    beltAnimDur = dur;
    beltEl.style.animationDuration = dur.toFixed(3) + "s";
  }
}

function buy(it, e) {
  const free = S.slots.indexOf(null);
  if (free < 0) { deny("Basis voll! Verkaufen oder fusionieren.", it, e); return; }
  if (S.money < it.price) { deny("Zu teuer!", it, e); return; }

  S.money -= it.price;
  S.slots[free] = { id: it.sp.id, mut: it.mut, lvl: 1 };
  S.stats.bought++;
  const isNew = discover(it.sp.id, it.mut);

  const fromCreature = it.el.querySelector(".creature");
  const fromRect = fromCreature ? fromCreature.getBoundingClientRect() : null;
  const flyClone = fromCreature ? fromCreature.cloneNode(true) : null;
  it.el.remove();
  belt.splice(belt.indexOf(it), 1);

  SFX.buy();
  buzz(15);
  sayName(it.sp);
  floatText("-₤ " + fmt(it.price), e.clientX, e.clientY, "bad");
  log(`🛒 ${it.sp.name}${MUTATIONS[it.mut].name ? " (" + MUTATIONS[it.mut].name + ")" : ""} gekauft.`);
  if (isNew) {
    announce(`📖 NEU im Index: ${it.sp.name}! (+2 % Einkommen)`, "good");
    log(`📖 Neu entdeckt: ${it.sp.name}`);
  }
  renderBase();
  if (flyClone && fromRect) flyToSlot(flyClone, fromRect, free);
  emit("buy", { sp: it.sp, mut: it.mut, isNew });
}

function deny(msg, it, e) {
  SFX.deny();
  floatText(msg, e.clientX, e.clientY, "bad");
  it.el.classList.remove("shake");
  void it.el.offsetWidth;
  it.el.classList.add("shake");
}

/* =========================================================
   BASIS
   ========================================================= */
function renderBase() {
  recalc();
  if (selected !== null && (!S.slots[selected] || selected >= S.slots.length || isRobbed(selected))) selected = null;
  if (dragFrom !== null) { pendingRender = true; return; }
  const pm = permMult();
  const sel = selected !== null ? S.slots[selected] : null;
  baseEl.innerHTML = S.slots.map((b, i) => {
    if (!b) return `<div class="slot empty${sel ? " target" : ""}" data-i="${i}"><span>${sel ? "hierher" : "frei"}</span></div>`;
    const sp = SP[b.id], r = RARITIES[sp.r], m = MUTATIONS[b.mut];
    const robbed = isRobbed(i);
    const cls = (i === selected ? " selected" : "") + (sel && i !== selected && canMerge(sel, b) ? " can-merge" : "");
    return `<div class="slot r-${r.id}${cls}" data-i="${i}" ` +
      `title="${sp.name} – ${r.name}${m.name ? " · " + m.name : ""} · Stufe ${b.lvl} · Verkaufswert ₤ ${fmt(sellValue(b))}">` +
      `<button class="sell-btn" data-sell="${i}" title="Verkaufen für ₤ ${fmt(sellValue(b))}">💰</button>` +
      creatureHTML(sp, b.mut, "small", i) +
      `<div class="sname">${sp.name}</div>` +
      `<div class="slvl">${"★".repeat(b.lvl)}${"☆".repeat(MAX_LVL - b.lvl)}</div>` +
      `<div class="sinc">+${fmt(incomeOf(b) * pm)}/s</div>` +
      (robbed ? `<div class="thief${thief.boss ? " boss" : ""}"><div class="thief-face emoji">${thief.boss ? "👹" : "🦹"}</div><div class="thief-txt">${isTouch ? "Tipp" : "Klick"}! ×${thief.clicks}</div><div class="thief-bar"><i></i></div></div>` : "") +
      `</div>`;
  }).join("");
  $("slotInfo").textContent = `${S.slots.filter(Boolean).length}/${S.slots.length}`;
  $("income").textContent = fmt(totalIncome()) + "/s";
  renderHint();
}

function renderHint() {
  const h = $("hint");
  if (selected !== null && S.slots[selected]) {
    const sp = SP[S.slots[selected].id];
    h.innerHTML = `Ausgewählt: <b>${sp.name}</b> – tippe auf einen gleichen (leuchtend) zum Fusionieren, auf einen anderen Platz zum Tauschen oder nochmal auf ihn zum Abwählen.`;
  } else {
    h.textContent = isTouch
      ? "Tipp: Brainrot antippen und dann einen gleichen mit gleicher Stufe antippen – oder einfach aufeinander ziehen – zum Fusionieren (max. ★★★★★)."
      : "Tipp: Ziehe zwei gleiche Brainrots mit gleicher Stufe aufeinander (oder klicke nacheinander), um sie zu fusionieren (max. ★★★★★).";
  }
}

function canMerge(a, b) { return a && b && a.id === b.id && a.lvl === b.lvl && a.lvl < MAX_LVL; }

function mergeInto(target, source) {
  const a = S.slots[source], b = S.slots[target];
  S.slots[target] = { id: a.id, mut: MUTATIONS[a.mut].mult >= MUTATIONS[b.mut].mult ? a.mut : b.mut, lvl: a.lvl + 1 };
  S.slots[source] = null;
  S.stats.merged++;
  return S.slots[target];
}

function dropOn(from, to) {
  const A = S.slots[from], B = S.slots[to];
  if (from === to || !A) { renderBase(); return; }
  if (isRobbed(from) || isRobbed(to)) {
    SFX.deny();
    announce("🦹 Erst den Dieb verjagen!", "bad");
    renderBase();
    return;
  }
  if (canMerge(A, B)) {
    const res = mergeInto(to, from);
    const sp = SP[res.id];
    SFX.merge();
    buzz(30);
    sayName(sp, 1.4, 1.1);
    log(`✨ Fusion: ${sp.name} → Stufe ${res.lvl}`);
    if (res.lvl === MAX_LVL) announce(`🌟 MAX-STUFE: ${sp.name} ★★★★★`, "good");
    renderBase();
    mergeFx(to, res.lvl);
    emit("merge", { sp, lvl: res.lvl, count: 1 });
    return;
  } else {
    S.slots[from] = B;
    S.slots[to] = A;
  }
  renderBase();
}

function autoMerge(quiet = false) {
  let merged = 0, again = true;
  const targets = [];
  while (again) {
    again = false;
    outer:
    for (let i = 0; i < S.slots.length; i++) {
      if (!S.slots[i] || S.slots[i].lvl >= MAX_LVL) continue;
      for (let j = i + 1; j < S.slots.length; j++) {
        if (isRobbed(j) || isRobbed(i)) continue;
        if (canMerge(S.slots[i], S.slots[j])) {
          mergeInto(i, j);
          merged++;
          targets.push(i);
          again = true;
          break outer;
        }
      }
    }
  }
  if (merged) {
    SFX.merge();
    buzz(30);
    log(`⚡ Auto-Fusion: ${merged}× fusioniert.`);
    selected = null;
    renderBase();
    [...new Set(targets)].forEach(i => { const b = S.slots[i]; if (b) mergeFx(i, b.lvl); });
    targets.forEach(i => { const b = S.slots[i]; if (b) emit("merge", { sp: SP[b.id], lvl: b.lvl, count: 1 }); });
  } else if (!quiet) {
    SFX.deny();
    log("⚡ Keine passenden Paare zum Fusionieren.");
  }
  return merged;
}

function sell(i) {
  const b = S.slots[i];
  if (!b) return;
  if (isRobbed(i)) { SFX.deny(); return; }
  const sp = SP[b.id];
  const v = sellValue(b);
  if (sp.r >= 3 && !confirm(`${sp.name} wirklich für ₤ ${fmt(v)} verkaufen?`)) return;
  earn(v);
  S.slots[i] = null;
  S.stats.sold++;
  if (selected === i) selected = null;
  SFX.sell();
  log(`💰 ${sp.name} verkauft: +₤ ${fmt(v)}`);
  renderBase();
  emit("sell", { sp, value: v });
}

/* =========================================================
   ANTIPPEN & ZIEHEN (Maus, Finger, Stift)
   ========================================================= */
let press = null;   // { i, x, y, id }
let ghost = null;

function tapSlot(i) {
  const b = S.slots[i];
  if (selected === null) {
    if (b && !isRobbed(i)) {
      selected = i;
      SFX.pick();
      renderBase();
    }
    return;
  }
  if (selected === i) { selected = null; renderBase(); return; }
  const from = selected;
  selected = null;
  dropOn(from, i);
}

function startDrag(i, e) {
  const src = baseEl.querySelector(`.slot[data-i="${i}"]`);
  if (!src) return;
  selected = null;
  dragFrom = i;
  ghost = src.cloneNode(true);
  ghost.classList.remove("selected", "can-merge");
  ghost.classList.add("drag-ghost");
  const sb = ghost.querySelector(".sell-btn");
  if (sb) sb.remove();
  ghost.style.width = src.offsetWidth + "px";
  ghost.style.height = src.offsetHeight + "px";
  document.body.appendChild(ghost);
  src.classList.add("dragging");
  const a = S.slots[i];
  baseEl.querySelectorAll(".slot").forEach(el => {
    const j = Number(el.dataset.i);
    el.classList.remove("selected", "can-merge", "target");
    if (j !== i && canMerge(a, S.slots[j])) el.classList.add("can-merge");
  });
  SFX.pick();
  moveDrag(e);
}

function dropTargetAt(x, y) {
  const t = document.elementFromPoint(x, y);
  if (!t) return null;
  if (t.closest("#sellZone")) return { sell: true };
  const s = t.closest("#base .slot");
  return s ? { slot: Number(s.dataset.i), el: s } : null;
}

function moveDrag(e) {
  if (!ghost) return;
  ghost.style.left = e.clientX + "px";
  ghost.style.top = e.clientY + "px";
  const tgt = dropTargetAt(e.clientX, e.clientY);
  $("sellZone").classList.toggle("over", !!(tgt && tgt.sell));
  baseEl.querySelectorAll(".slot.over").forEach(el => { if (!tgt || el !== tgt.el) el.classList.remove("over"); });
  if (tgt && tgt.el && tgt.slot !== dragFrom) tgt.el.classList.add("over");
}

function cleanupDrag() {
  if (ghost) { ghost.remove(); ghost = null; }
  dragFrom = null;
  $("sellZone").classList.remove("over");
  baseEl.querySelectorAll(".slot").forEach(el => el.classList.remove("dragging", "over", "can-merge"));
  if (pendingRender) { pendingRender = false; renderBase(); }
}

function finishDrag(e) {
  const from = dragFrom;
  const tgt = dropTargetAt(e.clientX, e.clientY);
  cleanupDrag();
  if (!tgt) { renderBase(); return; }
  if (tgt.sell) sell(from);
  else dropOn(from, tgt.slot);
}

baseEl.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  if (e.target.closest(".thief")) { e.preventDefault(); hitThief(e); return; }
  if (e.target.closest(".sell-btn")) return;
  const s = e.target.closest(".slot");
  if (!s || press) return;
  press = { i: Number(s.dataset.i), x: e.clientX, y: e.clientY, id: e.pointerId };
});

document.addEventListener("pointermove", e => {
  if (!press || e.pointerId !== press.id) return;
  if (dragFrom === null) {
    if (!S.slots[press.i] || isRobbed(press.i)) return;
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10) return;
    startDrag(press.i, e);
  } else {
    moveDrag(e);
  }
  if (dragFrom !== null) e.preventDefault();
}, { passive: false });

document.addEventListener("pointerup", e => {
  if (!press || e.pointerId !== press.id) return;
  const p = press;
  press = null;
  if (dragFrom !== null) finishDrag(e);
  else tapSlot(p.i);
});

document.addEventListener("pointercancel", e => {
  if (!press || e.pointerId !== press.id) return;
  press = null;
  if (dragFrom !== null) cleanupDrag();
});

baseEl.addEventListener("click", e => {
  const sb = e.target.closest(".sell-btn");
  if (sb) sell(Number(sb.dataset.sell));
});

// Lange Fingerdrücke sollen kein Kontextmenü öffnen
["contextmenu", "selectstart", "dragstart"].forEach(t => {
  baseEl.addEventListener(t, e => e.preventDefault());
  beltEl.addEventListener(t, e => e.preventDefault());
});

/* =========================================================
   DIEBE & SPERRE
   ========================================================= */
function isRobbed(i) { return !!thief && thief.slots.includes(i); }
function thiefBlocked(how, msg) {
  S.stats.defended++;
  emit("defend", { how });
  log(msg);
}
function spawnThief(now, forceBoss = false) {
  nextThiefAt = now + rand(40000, 80000);
  const occ = [];
  S.slots.forEach((b, i) => { if (b) occ.push(i); });
  if (occ.length < 3) return;
  if (now < lockUntil) { thiefBlocked("lock", "🔒 Ein Dieb ist am Kraftfeld abgeprallt."); return; }
  const boss = forceBoss || (occ.length >= 6 && Math.random() < 0.15);
  if (!boss && Math.random() < towerChance(S.upg.tower)) {
    thiefBlocked("tower", "🗼 Der Abwehrturm hat einen Dieb verjagt.");
    announce("🗼 Der Abwehrturm hat einen Dieb verjagt!", "good");
    SFX.hit();
    return;
  }
  occ.sort((a, b) => incomeOf(S.slots[b]) - incomeOf(S.slots[a]));
  const slots = boss ? occ.slice(0, 3) : [occ[Math.floor(Math.random() * Math.min(3, occ.length))]];
  const target = slots[0];
  if (slots.includes(dragFrom)) cleanupDrag();
  const ease = S.upg.alarm + (hasAbility("tung") ? 1 : 0);
  thief = {
    slots, boss, start: now,
    dur: (boss ? 10000 : 6000) + 1500 * S.upg.alarm + 1000 * rs("guard") + (hasAbility("bombardiro") ? 2000 : 0),
    clicks: boss ? Math.max(6, 14 - ease) : Math.max(1, 5 - ease)
  };
  SFX.alarm();
  buzz([200, 100, 200, 100, 200]);
  say("Ladro! Ladro!", 1.2, 1.2);
  announce(boss
    ? `👹 BOSS-DIEB! Er greift ${slots.length} Brainrots an – ${thief.clicks}× ${isTouch ? "tippen" : "klicken"}!`
    : `🦹 DIEB! Er will ${SP[S.slots[target].id].name} klauen – ${isTouch ? "tipp" : "klick"} ihn weg!`, "bad");
  renderBase();
  const el = baseEl.querySelector(`.slot[data-i="${target}"]`);
  if (el && el.scrollIntoView) {
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function updateThief(now, dtMs) {
  if (modalOpen) {
    if (thief) thief.start += dtMs;
    nextThiefAt += dtMs;
    return;
  }
  if (thief) {
    thief.slots = thief.slots.filter(i => S.slots[i]);
    if (!thief.slots.length) {
      thief = null;
      nextThiefAt = now + rand(40000, 80000);
      log("🦹 Der Dieb zieht enttäuscht ab.");
      renderBase();
      return;
    }
    const p = (now - thief.start) / thief.dur;
    baseEl.querySelectorAll(".thief-bar i").forEach(bar => { bar.style.width = Math.min(100, p * 100) + "%"; });
    if (p >= 1) {
      const names = [];
      for (const i of thief.slots) {
        const b = S.slots[i];
        S.slots[i] = null;
        S.stats.stolen++;
        names.push(SP[b.id].name);
        log(`😱 Geklaut: ${SP[b.id].name} (Stufe ${b.lvl})`);
        emit("stolen", { sp: SP[b.id] });
      }
      SFX.steal();
      buzz(400);
      announce(`😱 ${names.join(", ")} ${names.length > 1 ? "wurden" : "wurde"} geklaut!`, "bad");
      thief = null;
      nextThiefAt = now + rand(40000, 80000);
      renderBase();
    }
  } else if (now >= nextThiefAt) {
    spawnThief(now);
  }
}

function hitThief(e) {
  if (!thief) return;
  thief.clicks--;
  SFX.hit();
  buzz(20);
  floatText("💥", e.clientX, e.clientY);
  if (thief.clicks <= 0) {
    const boss = thief.boss;
    const value = thief.slots.reduce((sum, i) => sum + incomeOf(S.slots[i]), 0);
    const reward = Math.max(boss ? 500 : 50, Math.round(value * permMult() * (boss ? 40 : 15)));
    earn(reward);
    S.stats.defended++;
    if (boss) { S.stats.boss = (S.stats.boss || 0) + 1; SFX.legendary(); shake(10); }
    burst(e.clientX, e.clientY, { count: boss ? 26 : 12, radius: boss ? 130 : 70 });
    announce(`${boss ? "🏆 Boss-Dieb besiegt!" : "🛡️ Dieb verjagt!"} Belohnung +₤ ${fmt(reward)}`, "good");
    log(`${boss ? "🏆 Boss-Dieb besiegt" : "🛡️ Dieb verjagt"} (+₤ ${fmt(reward)})`);
    emit("defend", { how: "click" });
    thief = null;
    nextThiefAt = performance.now() + rand(40000, 80000);
    renderBase();
  } else {
    baseEl.querySelectorAll(".thief-txt").forEach(t => { t.textContent = `${isTouch ? "Tipp" : "Klick"}! ×${thief.clicks}`; });
  }
}

function lockBase() {
  const now = performance.now();
  if (now < lockCdUntil) { SFX.deny(); return; }
  lockUntil = now + 20000;
  lockCdUntil = now + 90000;
  SFX.lock();
  buzz(50);
  log("🔒 Basis für 20 s gesperrt.");
  if (thief) {
    thief = null;
    S.stats.defended++;
    emit("defend", { how: "lock" });
    nextThiefAt = now + rand(40000, 80000);
    announce("🛡️ Kraftfeld! Der Dieb prallt ab.", "good");
    renderBase();
  }
  uiTick(now);
}

/* =========================================================
   EREIGNISSE
   ========================================================= */
function updateEvents(now) {
  if (ev.type && now >= ev.until) {
    log(`⏹️ Ereignis vorbei: ${EVENTS[ev.type].name}`);
    ev = { type: null, until: 0 };
    nextEventAt = now + rand(120000, 200000);
  } else if (!ev.type && now >= nextEventAt) {
    const keys = Object.keys(EVENTS);
    const k = keys[Math.floor(Math.random() * keys.length)];
    ev = { type: k, until: now + EVENTS[k].dur };
    EVENTS[k].start();
    announce(EVENTS[k].name, "event");
    log(`🎉 Ereignis: ${EVENTS[k].name}`);
  }
}

/* =========================================================
   SHOP & REBIRTH
   ========================================================= */
// Gekaufte Roboter lassen sich direkt in der Upgrade-Liste ein- und ausschalten
const ROBOT_SWITCH = { buyer: "autoBuy", fuse: "autoFuse" };
function robotSwitchHTML(k) {
  const key = ROBOT_SWITCH[k];
  if (!key || !S.upg[k]) return "";
  const on = !!S[key];
  return `<div class="robotrow"><button class="switch${on ? " on" : ""}" data-set="${key}" aria-pressed="${on}" aria-label="${UPGRADES[k].name} ein- oder ausschalten"></button>` +
    `<span>${on ? "Eingeschaltet" : "Ausgeschaltet"}</span></div>`;
}
function renderShop() {
  $("shop").innerHTML = Object.entries(UPGRADES).map(([k, u]) => {
    const l = S.upg[k], max = l >= u.max;
    return `<div class="up"><div><b>${u.name}</b> <span class="lvl">Stufe ${l}/${u.max}</span><br><small>${max ? "Maximal ausgebaut" : u.desc(l)}</small>${robotSwitchHTML(k)}</div>` +
      `<button class="buybtn" data-up="${k}" ${max ? "disabled" : ""}>${max ? "MAX" : "₤ " + fmt(u.cost(l))}</button></div>`;
  }).join("");
  renderRebirth();
}

function buyUpgrade(k) {
  const u = UPGRADES[k], l = S.upg[k];
  if (!u || l >= u.max) return;
  const c = u.cost(l);
  if (S.money < c) { SFX.deny(); return; }
  S.money -= c;
  S.upg[k]++;
  if (k === "slots") S.slots.push(null);
  SFX.buy();
  log(`⬆️ ${u.name} → Stufe ${S.upg[k]}`);
  renderShop();
  renderBase();
}

function rebirthCost() { return 1e6 * Math.pow(8, S.rebirths); }

function renderRebirth() {
  const next = 1 + 0.5 * (S.rebirths + 1);
  $("rebirth").innerHTML =
    `<div class="up"><div><b>♻️ Rebirth ${S.rebirths + 1}</b><br><small>Setzt Lire, Basis und Upgrades zurück. ` +
    `Dauerhafter Bonus: x${fmtMult(next)} Einkommen. Index bleibt erhalten.</small></div>` +
    `<button class="buybtn" id="btnRebirth">₤ ${fmt(rebirthCost())}</button></div>` +
    `<div class="up"><div><b>🛍️ Rebirth-Shop</b><br><small>Dauerhafte Boni für Rebirth-Punkte (+3 je Rebirth). Du hast <b>${S.rp || 0}</b> Punkte.</small></div>` +
    `<button class="buybtn" id="btnRShop">Öffnen</button></div>`;
}

function doRebirth() {
  if (S.money < rebirthCost()) { SFX.deny(); return; }
  if (!confirm("Rebirth durchführen? Lire, Basis und Upgrades werden zurückgesetzt.")) return;
  const RP_PER_REBIRTH = 3;
  const keep = { index: S.index, rebirths: S.rebirths + 1, stats: S.stats, sound: S.sound, voice: S.voice, music: S.music,
    sfxVol: S.sfxVol, musicVol: S.musicVol, vibrate: S.vibrate, autoBuy: S.autoBuy, autoFuse: S.autoFuse, fav: S.fav, owner: S.owner,
    ach: S.ach, daily: S.daily, login: S.login, rshop: S.rshop, rp: (S.rp || 0) + RP_PER_REBIRTH, rpMigrated: true, tut: S.tut, prefs: S.prefs };
  S = Object.assign(defaultState(), keep);
  while (S.slots.length < slotCount()) S.slots.push(null);
  S.money = 100 * (1 + keep.rebirths) + 5000 * rs("cash");
  thief = null;
  selected = null;
  SFX.legendary();
  say("Rinascita!", 0.8, 0.9);
  announce(`♻️ REBIRTH ${S.rebirths}! Einkommen dauerhaft x${fmtMult(1 + 0.5 * S.rebirths)}`, "good");
  log(`♻️ Rebirth ${S.rebirths} abgeschlossen (+${RP_PER_REBIRTH} Rebirth-Punkte).`);
  renderShop();
  renderBase();
  save();
  emit("rebirth", { n: S.rebirths });
}

/* =========================================================
   MODALE FENSTER
   ========================================================= */
function openIndex() {
  const found = discoveredCount();
  let html = `<h2>📖 Brainrot-Index</h2><p>Entdeckt: <b>${found}/${SPECIES.length}</b> · Bonus: <b>+${found * 2} % Einkommen</b> · ` +
             `Punkte = Normal / Gold / Diamant / Regenbogen / 🎄</p><div class="idx">`;
  for (const sp of SPECIES) {
    const e = S.index[sp.id];
    const r = RARITIES[sp.r];
    if (e && e.some(Boolean)) {
      html += `<div class="icard r-${r.id}">${creatureHTML(sp, 0)}<b>${sp.name}</b><small>${r.name} · ${fmt(sp.inc)}/s</small>${ABILITIES[sp.id] ? `<small class="abil">⚡ ${ABILITIES[sp.id]}</small>` : ""}` +
              `<div>${MUTATIONS.map((m, i) => `<span class="dot d-${m.id} ${e[i] ? "on" : ""}" title="${m.name || "Normal"}"></span>`).join("")}</div></div>`;
    } else {
      html += `<div class="icard unknown r-${r.id}"><div class="qmark">❓</div><b>???</b><small>${r.name}${sp.season ? " · 🎄 nur Weihnachten" : ""}</small></div>`;
    }
  }
  html += `</div><p class="statsline">Gekauft: ${S.stats.bought} · Fusioniert: ${S.stats.merged} · Verkauft: ${S.stats.sold} · ` +
          `Diebe abgewehrt: ${S.stats.defended} · Geklaut: ${S.stats.stolen} · Rebirths: ${S.rebirths}</p>`;
  openModal(html);
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}
function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function openHelp() {
  const install = isStandalone() ? "" : (isIOS()
    ? `<li><b>Als App installieren:</b> In Safari auf <b>Teilen</b> <span class="emoji">⬆️</span> → <b>„Zum Home-Bildschirm“</b> tippen. Dann startet das Spiel im Vollbild und funktioniert auch offline.</li>`
    : `<li><b>Als App installieren:</b> Im Browser-Menü <b>„App installieren“</b> bzw. <b>„Zum Startbildschirm hinzufügen“</b> wählen (oder den 📲-Knopf oben). Danach läuft das Spiel auch offline.</li>`);
  openModal(`
    <h2>❓ So funktioniert Brainrot-Fließband</h2>
    <ul>
      <li><b>Fließband:</b> Brainrots fahren von links nach rechts. <b>Antippen/Klicken = kaufen</b> (grüner Preis = leistbar).</li>
      <li><b>Basis:</b> Jeder Brainrot verdient automatisch Lire pro Sekunde. Geht der Bildschirm aus oder wechselst du die App, pausiert das Spiel (keine Diebe) – deine Brainrots verdienen in der Zeit aber offline weiter (50 %, max. 2 h).</li>
      <li><b>Fusion:</b> Einen Brainrot antippen, dann einen gleichen mit gleicher Stufe antippen – oder aufeinander ziehen → nächste Stufe (bis ★★★★★). <b>⚡ Auto-Fusion</b> erledigt alles auf einmal.</li>
      <li><b>Verschieben:</b> Antippen und dann einen freien Platz antippen (oder ziehen).</li>
      <li><b>Verkaufen:</b> 💰-Knopf auf dem Platz oder auf „💰 Verkaufen“ ziehen (50 % Wert).</li>
      <li><b>Diebe 🦹:</b> Sie greifen deine besten Brainrots an. Schnell mehrfach antippen! Oder <b>🔒 Sperren</b>: 20 s Kraftfeld, 90 s Abklingzeit.</li>
      <li><b>Boss-Dieb 👹:</b> greift bis zu drei Brainrots gleichzeitig an und braucht viele Klicks – dafür gibt es eine große Belohnung.</li>
      <li><b>Fähigkeiten ⚡:</b> ${Object.entries(ABILITIES).map(([k, t]) => `${SP[k].name}: ${t}`).join(" · ")}. Sie wirken, solange die Figur in deiner Basis steht.</li>
      <li><b>Weihnachten 🎄:</b> vom 1. Dezember bis 6. Januar gibt es zwei besondere Figuren und die Weihnachts-Mutation (×6).</li>
      <li><b>Mutationen:</b> Gold ×2, Diamant ×4, Regenbogen ×10 Einkommen.</li>
      <li><b>Seltenheiten:</b> Gewöhnlich → Selten → Episch → Legendär → Mythisch → Sowjet-Geheim → Brainrot-Gott.</li>
      <li><b>Ereignisse:</b> Goldregen, Tung-Tung-Turbo und Tralalero-Ansturm tauchen zufällig auf.</li>
      <li><b>Index:</b> Jede neu entdeckte Art gibt dauerhaft +2 % Einkommen.</li>
      <li><b>Rebirth:</b> Neustart mit dauerhaft +50 % Einkommen.</li>
      <li><b>Konto 👤 & Bestenliste 🏆:</b> Mit Spielername und Passwort anmelden – dann wird dein Spielstand im Konto gespeichert, du kannst auf jedem Gerät weiterspielen und dich mit anderen messen.</li>
      <li><b>Musik 🎵:</b> eine eigene Tarantella läuft im Hintergrund – Lautstärke und An/Aus unter ⚙️ Einstellungen. Beim Tralalero-Ansturm wird sie schneller, beim Tung-Tung-Turbo höher.</li>
      <li><b>Pause ⏸️:</b> hält das ganze Spiel an – Fließband, Einkommen, Diebe und Ereignisse.</li>
      ${install}
    </ul>
    <p><b>Tasten (Computer):</b> P = Pause · L = Sperre · F = Auto-Fusion · I = Index · M = Ton an/aus · B = Musik an/aus · Esc = Fenster schließen / Auswahl aufheben</p>
    <p class="statsline">Sprachausgabe: nutzt die auf dem Gerät verfügbaren Stimmen (auf iPhone/iPad und in Microsoft Edge sind italienische Stimmen meist vorhanden). Auf dem iPhone muss der Stumm-Schalter aus sein, damit Töne zu hören sind.</p>
    <p><button class="dangerbtn" id="btnReset">🗑️ Spielstand löschen</button></p>
  `);
}

function resetGame() {
  if (!confirm("Wirklich den kompletten Spielstand löschen? Das kann nicht rückgängig gemacht werden.")) return;
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* egal */ }
  resetting = true;
  location.reload();
}

/* =========================================================
   SPEICHERN / LADEN
   ========================================================= */
let resetting = false;
function save() {
  if (resetting) return;
  S.savedAt = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* Speicher nicht verfügbar */ }
}

function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    S = normalizeState(JSON.parse(raw));
    return true;
  } catch (e) {
    S = defaultState();
    return false;
  }
}

// Prüft und ergänzt einen gespeicherten Spielstand (lokal oder aus dem Konto)
function normalizeState(d) {
  if (!d || typeof d !== "object") throw new Error("ungültiger Spielstand");
  const st = Object.assign(defaultState(), d);
  st.upg = Object.assign(defaultState().upg, d.upg || {});
  st.stats = Object.assign(defaultState().stats, d.stats || {});
  for (const k of Object.keys(UPGRADES)) {
    st.upg[k] = Math.min(UPGRADES[k].max, Math.max(0, Math.floor(Number(st.upg[k]) || 0)));
  }
  st.money = Number.isFinite(Number(st.money)) ? Number(st.money) : 100;
  st.rebirths = Math.max(0, Math.floor(Number(st.rebirths) || 0));
  if (typeof st.index !== "object" || !st.index || Array.isArray(st.index)) st.index = {};
  for (const k of Object.keys(st.index)) {
    if (!SP[k] || !Array.isArray(st.index[k])) delete st.index[k];
  }
  if (typeof st.ach !== "object" || !st.ach || Array.isArray(st.ach)) st.ach = {};
  if (typeof st.rshop !== "object" || !st.rshop || Array.isArray(st.rshop)) st.rshop = {};
  st.rp = Math.max(0, Math.floor(Number(st.rp) || 0));
  // Einmalig: bereits gemachte Rebirths rückwirkend in Rebirth-Punkte umrechnen (3 je Rebirth)
  if (!d.rpMigrated) { st.rp += 3 * st.rebirths; st.rpMigrated = true; }
  const n = BASE_SLOTS + st.upg.slots + ((Number(st.rshop.slots) || 0));
  const slots = Array.isArray(d.slots) ? d.slots.slice(0, n) : [];
  while (slots.length < n) slots.push(null);
  st.slots = slots.map(b => (b && SP[b.id] && MUTATIONS[b.mut])
    ? { id: b.id, mut: b.mut, lvl: Math.min(MAX_LVL, Math.max(1, Math.floor(b.lvl) || 1)) }
    : null);
  st.stats.earned = Math.max(Number(st.stats.earned) || 0, st.money);
  st.savedAt = Number(st.savedAt) || Date.now();
  return st;
}

// Offline-Einnahmen für die Zeit seit "since" (ms) gutschreiben; gibt den Betrag zurück
function applyOfflineGain(since) {
  const away = (Date.now() - (Number(since) || Date.now())) / 1000;
  if (away <= 30) return 0;
  const gain = totalIncome() * Math.min(away, OFFLINE_MAX_S) * (OFFLINE_RATE + 0.1 * rs("offline") + (hasAbility("vaca") ? 0.1 : 0));
  if (gain > 0) {
    earn(gain);
    announce(`👋 Willkommen zurück! Deine Brainrots haben ₤ ${fmt(gain)} verdient.`, "good");
    log(`💤 Offline-Einnahmen: +₤ ${fmt(gain)}`);
    save();
  }
  return gain;
}

// Ganzen Spielstand ersetzen (z. B. nach dem Anmelden mit dem Konto-Spielstand)
function replaceState(d, withOffline = true) {
  const keepSettings = { sound: S.sound, voice: S.voice, music: S.music };
  S = normalizeState(d);
  if (typeof d.sound !== "boolean") S.sound = keepSettings.sound;
  if (typeof d.voice !== "boolean") S.voice = keepSettings.voice;
  if (typeof d.music !== "boolean") S.music = keepSettings.music;
  musicUpdate();
  thief = null;
  selected = null;
  if (dragFrom !== null) { press = null; cleanupDrag(); }
  nextThiefAt = performance.now() + 60000;
  recalc();
  updateToggles();
  renderShop();
  renderBase();
  if (withOffline) applyOfflineGain(S.savedAt);
  save();
}

/* =========================================================
   HAUPTSCHLEIFE
   ========================================================= */
function shiftTimers(gap, now) {
  if (thief) thief.start += gap;
  nextThiefAt += gap;
  nextEventAt += gap;
  if (ev.type) ev.until += gap;
  if (lockUntil > now - gap) lockUntil += gap;
  if (lockCdUntil > now - gap) lockCdUntil += gap;
}

function lockLabel(now) {
  if (now < lockUntil) return { t: `🛡️ ${Math.ceil((lockUntil - now) / 1000)} s`, d: true, locked: true };
  if (now < lockCdUntil) return { t: `⏳ ${Math.ceil((lockCdUntil - now) / 1000)} s`, d: true, locked: false };
  return { t: "🔒 Sperren", d: false, locked: false };
}

function uiTick(now) {
  $("income").textContent = fmt(totalIncome()) + "/s";
  $("mult").textContent = "x" + fmtMult(permMult() * eventMult());

  document.querySelectorAll("#shop .buybtn").forEach(b => {
    const k = b.dataset.up, u = UPGRADES[k];
    b.disabled = S.upg[k] >= u.max || S.money < u.cost(S.upg[k]);
  });
  const rb = $("btnRebirth");
  if (rb) rb.disabled = S.money < rebirthCost();

  for (const it of belt) it.el.classList.toggle("cant", S.money < it.price);

  const lb = $("btnLock"), st = lockLabel(now);
  if (lb.textContent !== st.t) lb.textContent = st.t;
  lb.disabled = st.d;
  baseEl.classList.toggle("locked", st.locked);

  const eb = $("eventBar");
  if (ev.type) {
    eb.classList.remove("hidden");
    eb.textContent = `${EVENTS[ev.type].name} – noch ${Math.max(0, Math.ceil((ev.until - now) / 1000))} s`;
  } else {
    eb.classList.add("hidden");
  }
}

function loop(now) {
  let dt = (now - last) / 1000;
  last = now;

  // Pause: nichts läuft weiter, alle Timer werden verschoben
  if (paused) {
    shiftTimers(dt * 1000, now);
    requestAnimationFrame(loop);
    return;
  }

  // Lange Lücke (Bildschirm aus, App im Hintergrund): das Spiel stand still –
  // keine Einnahmen nachzahlen, nur alle Timer verschieben
  if (dt > 2) {
    shiftTimers(dt * 1000, now);
    dt = 0;
  }

  earn(totalIncome() * dt);
  updateBelt(dt);
  updateThief(now, dt * 1000);
  updateEvents(now);

  $("money").textContent = "₤ " + fmt(moneyDisplay(dt));
  coinTick(dt);
  robots(dt);
  emit("frame", dt);

  uiAcc += dt;
  if (uiAcc >= 0.25) { uiAcc = 0; uiTick(now); }
  saveAcc += dt;
  if (saveAcc >= 15) { saveAcc = 0; save(); }

  requestAnimationFrame(loop);
}

/* =========================================================
   EFFEKTE (Flug in die Basis, Fusion, Münzen)
   ========================================================= */
function slotEl(i) { return baseEl.querySelector(`.slot[data-i="${i}"]`); }
function popSlot(i) {
  const el = slotEl(i);
  if (!el) return;
  el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
}
function flyToSlot(clone, fromRect, i) {
  const target = slotEl(i);
  const tc = target && target.querySelector(".creature");
  if (!tc || reducedMotion() || !clone.animate) { popSlot(i); return; }
  const to = tc.getBoundingClientRect();
  clone.classList.add("flyer");
  clone.style.width = fromRect.width + "px";
  clone.style.height = fromRect.height + "px";
  clone.style.animation = "none";
  document.body.appendChild(clone);
  tc.style.visibility = "hidden";
  const x0 = fromRect.left, y0 = fromRect.top;
  const dx = to.left + to.width / 2 - (x0 + fromRect.width / 2), dy = to.top + to.height / 2 - (y0 + fromRect.height / 2);
  const sc = to.width / fromRect.width;
  const anim = clone.animate([
    { transform: `translate(${x0}px,${y0}px) scale(1)` },
    { transform: `translate(${x0 + dx * 0.45}px,${y0 + Math.min(dy * 0.45, 0) - 70}px) scale(1.35) rotate(-12deg)`, offset: 0.45 },
    { transform: `translate(${x0 + dx}px,${y0 + dy}px) scale(${sc}) rotate(0deg)` }
  ], { duration: 600, easing: "cubic-bezier(.45,0,.4,1)" });
  const done = () => {
    clone.remove();
    const t2 = slotEl(i), c2 = t2 && t2.querySelector(".creature");
    if (c2) c2.style.visibility = "";
    popSlot(i);
  };
  anim.onfinish = done;
  anim.oncancel = done;
}
function burst(x, y, opts = {}) {
  if (reducedMotion()) return;
  const n = opts.count || 14, colors = opts.colors || ["#ffd23f", "#ff2d6f", "#3ddc84", "#4dd0ff", "#fff"];
  for (let k = 0; k < n; k++) {
    const d = document.createElement("div");
    d.className = "spark" + (opts.stars ? " star" : "");
    if (opts.stars) d.textContent = ["⭐", "✨", "🌟"][k % 3];
    else d.style.background = colors[k % colors.length];
    document.body.appendChild(d);
    const a = Math.random() * Math.PI * 2, r = (opts.radius || 70) * (0.5 + Math.random() * 0.7);
    d.animate([
      { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1 },
      { transform: `translate(${x + Math.cos(a) * r}px,${y + Math.sin(a) * r + 20}px) scale(.3)`, opacity: 0 }
    ], { duration: 550 + Math.random() * 350, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => d.remove();
  }
}
function shake(strength = 6) {
  const m = document.querySelector(".main");
  if (!m || reducedMotion() || !m.animate) return;
  m.animate([{ transform: "translate(0,0)" }, { transform: `translate(${-strength}px,${strength / 2}px)` }, { transform: `translate(${strength}px,${-strength / 2}px)` },
    { transform: `translate(${-strength / 2}px,0)` }, { transform: "translate(0,0)" }], { duration: 320 });
}
function mergeFx(i, lvl) {
  popSlot(i);
  const el = slotEl(i);
  if (!el) return;
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const max = lvl >= MAX_LVL;
  burst(x, y, { count: max ? 26 : 14, radius: max ? 120 : 70, colors: max ? ["#ffd23f", "#fff3a0", "#ffb300"] : undefined });
  if (max) burst(x, y, { count: 10, radius: 140, stars: true });
  shake(max ? 9 : 5);
}
// Einkaufs- und Fusions-Roboter
let fuseAcc = 0, buyerAcc = 0;
function robots(dt) {
  if (S.upg.fuse && S.autoFuse) {
    fuseAcc += dt;
    if (fuseAcc >= 5) { fuseAcc = 0; if (selected === null && dragFrom === null) autoMerge(true); }
  }
  if (S.upg.buyer && S.autoBuy) {
    buyerAcc += dt;
    if (buyerAcc >= 0.5) {
      buyerAcc = 0;
      if (dragFrom !== null || !S.slots.includes(null)) return;
      const min = buyerMinRarity(S.upg.buyer);
      const it = belt.find(x => x.sp.r >= min && x.price <= S.money && x.x > 0);
      if (it) { const r = it.el.getBoundingClientRect(); buy(it, { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); }
    }
  }
}
// Münzen fliegen von den Brainrots zur Lire-Anzeige
let coinAcc = 0, coinsInFlight = 0;
function coinTick(dt) {
  coinAcc += dt;
  if (coinAcc < 2.2 || paused || modalOpen || baseIncome <= 0 || reducedMotion()) return;
  coinAcc = 0;
  const occ = [];
  S.slots.forEach((b, i) => { if (b && !isRobbed(i)) occ.push(i); });
  if (!occ.length || coinsInFlight > 4) return;
  const el = slotEl(occ[Math.floor(Math.random() * occ.length)]);
  const target = $("money");
  if (!el || !target) return;
  const a = el.getBoundingClientRect(), b = target.getBoundingClientRect();
  if (a.bottom < 0 || a.top > window.innerHeight) return;     // nur sichtbare Plätze
  const c = document.createElement("div");
  c.className = "coin emoji";
  c.textContent = "🪙";
  document.body.appendChild(c);
  coinsInFlight++;
  const x0 = a.left + a.width / 2, y0 = a.top + a.height * 0.3, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
  c.animate([
    { transform: `translate(${x0}px,${y0}px) scale(.6)`, opacity: 0 },
    { transform: `translate(${x0}px,${y0 - 30}px) scale(1)`, opacity: 1, offset: 0.2 },
    { transform: `translate(${x1}px,${y1}px) scale(.7)`, opacity: 0.9 }
  ], { duration: 900, easing: "cubic-bezier(.5,0,.6,1)" }).onfinish = () => {
    c.remove(); coinsInFlight--;
    const st = target.closest(".stat");
    if (st) { st.classList.remove("bump"); void st.offsetWidth; st.classList.add("bump"); }
  };
}
// Lire-Anzeige zählt sanft hoch statt zu springen
let shownMoney = null;
function moneyDisplay(dt) {
  if (shownMoney === null || S.money < shownMoney || !isFinite(shownMoney)) shownMoney = S.money;
  else shownMoney += (S.money - shownMoney) * Math.min(1, dt * 6);
  if (S.money - shownMoney < Math.max(1, S.money * 0.0005)) shownMoney = S.money;
  return shownMoney;
}

/* =========================================================
   PAUSE
   ========================================================= */
function setPaused(p, reason = "") {
  if (p === paused) return;
  const r = $("pauseReason");
  if (r) { r.textContent = reason; r.classList.toggle("hidden", !reason); }
  paused = p;
  if (paused && dragFrom !== null) { press = null; cleanupDrag(); }
  document.body.classList.toggle("paused", paused);
  $("pauseOverlay").classList.toggle("hidden", !paused);
  $("btnPause").title = paused ? "Weiter (P)" : "Pause (P)";
  if (paused) {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    $("pauseStats").textContent = `₤ ${fmt(S.money)} · ${fmt(totalIncome())}/s · ${discoveredCount()}/${SPECIES.length} Brainrots entdeckt`;
    save();
  } else {
    last = performance.now();
    SFX.pick();
  }
  musicUpdate();
}
function togglePause() { setPaused(!paused); }

/* =========================================================
   EREIGNIS-HANDLER
   ========================================================= */
beltEl.addEventListener("click", e => {
  const el = e.target.closest(".bitem");
  if (!el) return;
  const it = belt.find(x => x.id === Number(el.dataset.id));
  if (it) buy(it, e);
});

$("shop").addEventListener("click", e => {
  const sw = e.target.closest("[data-set]");
  if (sw) { toggleSetting(sw.dataset.set); return; }
  const b = e.target.closest(".buybtn");
  if (b) buyUpgrade(b.dataset.up);
});
$("rebirth").addEventListener("click", e => {
  if (e.target.closest("#btnRebirth")) doRebirth();
  if (e.target.closest("#btnRShop") && typeof openRShop === "function") openRShop();
});
$("btnLock").addEventListener("click", lockBase);
$("btnPause").addEventListener("click", togglePause);
$("btnResume").addEventListener("click", () => setPaused(false));
$("btnMerge").addEventListener("click", () => autoMerge());
$("btnIndex").addEventListener("click", openIndex);
$("btnHelp").addEventListener("click", openHelp);
function toggleMusic() { toggleSetting("music"); }
$("btnSettings").addEventListener("click", openSettings);
$("modal").addEventListener("click", e => {
  const b = e.target.closest("[data-set]");
  if (b) toggleSetting(b.dataset.set);
});
$("modal").addEventListener("input", e => {
  const r = e.target.closest("[data-vol]");
  if (!r) return;
  S[r.dataset.vol] = Number(r.value) / 100;
  const v = r.parentNode.querySelector(".val");
  if (v) v.textContent = r.value + " %";
  if (r.dataset.vol === "musicVol") setMusicVolume();
});
$("modal").addEventListener("change", e => {
  const r = e.target.closest("[data-vol]");
  if (!r) return;
  if (r.dataset.vol === "sfxVol") SFX.buy();
  save();
});
$("modalClose").addEventListener("click", closeModal);
$("modal").addEventListener("click", e => {
  if (e.target.id === "modal") closeModal();
  if (e.target.closest("#btnReset")) resetGame();
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeModal();
    if (selected !== null) { selected = null; renderBase(); }
    return;
  }
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === "p") { togglePause(); return; }
  if (paused) return;
  if (k === "l") lockBase();
  else if (k === "f") autoMerge();
  else if (k === "i") { if (modalOpen) closeModal(); else openIndex(); }
  else if (k === "m") toggleSetting("sound");
  else if (k === "b") toggleMusic();
});

// Audio auf iOS/Android erst nach Nutzer-Geste möglich – bei jeder Berührung entsperren
document.addEventListener("pointerdown", () => { if (S.sound || S.music) audio(); musicUpdate(); }, { passive: true });
document.addEventListener("keydown", () => musicUpdate());

// Speichern, wenn die App in den Hintergrund geht (iOS feuert kein beforeunload)
window.addEventListener("beforeunload", save);
window.addEventListener("pagehide", save);
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    if (!paused) setPaused(true, "Pausiert, weil der Bildschirm aus war oder die App im Hintergrund lief.");
    hiddenAt = Date.now();
    save();
    if (dragFrom !== null) { press = null; cleanupDrag(); }
  } else if (hiddenAt) {
    const gain = applyOfflineGain(hiddenAt);
    hiddenAt = 0;
    if (gain > 0 && paused) $("pauseStats").textContent = `+₤ ${fmt(gain)} offline verdient · jetzt ₤ ${fmt(S.money)}`;
  }
  musicUpdate();
});

/* =========================================================
   PWA: Offline & Installation
   ========================================================= */
let installPrompt = null;
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  installPrompt = e;
  $("btnInstall").classList.remove("hidden");
});
$("btnInstall").addEventListener("click", async () => {
  if (!installPrompt) { openHelp(); return; }
  installPrompt.prompt();
  try { await installPrompt.userChoice; } catch (e) { /* abgebrochen */ }
  installPrompt = null;
  $("btnInstall").classList.add("hidden");
});
window.addEventListener("appinstalled", () => {
  $("btnInstall").classList.add("hidden");
  log("📲 Als App installiert!");
});

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => { /* offline nicht verfügbar */ });
  });
}

/* =========================================================
   START
   ========================================================= */
(function init() {
  if (isTouch) document.querySelectorAll(".tapword").forEach(el => { el.textContent = "tippe"; });
  else document.querySelectorAll(".tapword").forEach(el => { el.textContent = "klicke"; });

  const hadSave = load();
  recalc();
  updateToggles();
  renderShop();
  renderBase();

  // Fließband vorbefüllen
  const W = beltEl.clientWidth || 1000;
  const bw = itemWidth();
  for (let x = W - bw - 24; x > -bw; x -= bw + 44) spawnBeltItem(x, true);

  if (hadSave) {
    applyOfflineGain(S.savedAt);
    log("💾 Spielstand geladen.");
  } else {
    log("🎬 Neues Spiel gestartet – kaufe deinen ersten Brainrot!");
  }

  last = performance.now();
  requestAnimationFrame(loop);
  hideLoader();
  emit("ready", { hadSave });
})();

// Ladebildschirm: wartet, bis die Figurenbilder geladen sind (höchstens 2,5 s)
function hideLoader() {
  const el = $("loader"), bar = $("loaderBar");
  if (!el) return;
  let done = 0;
  const imgs = SPECIES.map(sp => sp.img);
  const finish = () => { el.classList.add("done"); setTimeout(() => el.remove(), 600); };
  const timer = setTimeout(finish, 2500);
  imgs.forEach(src => {
    const im = new Image();
    im.onload = im.onerror = () => {
      done++;
      if (bar) bar.style.width = Math.round(done / imgs.length * 100) + "%";
      if (done === imgs.length) { clearTimeout(timer); setTimeout(finish, 250); }
    };
    im.src = src;
  });
}
