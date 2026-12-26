// Automatische Spieltests:  npm test
// Startet das Spiel in einem echten Browser und prüft die wichtigsten Abläufe.
const { chromium, devices } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), assert = require("assert");
const ROOT = path.join(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/json" };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
});
const MOCK = fs.readFileSync(path.join(__dirname, "mock-supabase.js"), "utf8");
const CONF = `window.BRAINROT_CONFIG={supabaseUrl:"https://m",supabaseAnonKey:"a",usernameEmailDomain:"spieler.test"};`;
const b = (id, lvl = 1, mut = 0) => ({ id, lvl, mut });
const pad = (a, n = 8) => a.concat(Array(n - a.length).fill(null));
let browser, url, only = process.argv[2];

async function open(save, { device = "iPhone 13", mock = true, date, init } = {}) {
  const ctx = await browser.newContext({ ...devices[device], serviceWorkers: "block" });
  if (mock) {
    await ctx.route("**/js/vendor/supabase-*.js", r => r.fulfill({ contentType: "text/javascript", body: MOCK }));
    await ctx.route("**/config.js", r => r.fulfill({ contentType: "text/javascript", body: CONF }));
  }
  const p = await ctx.newPage(); p.setDefaultTimeout(6000); p.errs = [];
  p.on("pageerror", e => p.errs.push(e.message)); p.on("console", m => { if (m.type() === "error") p.errs.push(m.text()); });
  if (date) await p.clock.install({ time: new Date(date) });
  if (init) await p.addInitScript(init);
  await p.addInitScript(s => {
    if (!s || sessionStorage.getItem("i")) return; sessionStorage.setItem("i", 1);
    const d = new Date(), k = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    localStorage.setItem("brainrot-fliessband-v1", JSON.stringify(Object.assign({ savedAt: Date.now(), login: { last: k, streak: 1, best: 1 }, stats: { bought: 5 }, ach: { buy1: 1 } }, s)));
  }, save);
  await p.goto(url); if (date) await p.clock.runFor(1500); else await p.waitForTimeout(1300);
  return p;
}
const slot = i => `#base .slot[data-i="${i}"]`;
const hide = (p, h) => p.evaluate(h => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => h ? "hidden" : "visible" }); document.dispatchEvent(new Event("visibilitychange")); }, h);
const eq = assert.deepStrictEqual, ok = assert.ok;

const tests = {
  async "Einführung führt neue Spieler durch den ersten Kauf"() {
    const p = await open(null);
    ok(await p.isVisible("#tutorial"));
    await p.evaluate(() => { const it = belt.find(x => x.price <= 100) || (belt[0].price = 25, belt[0]); buy(it, { clientX: 5, clientY: 5 }); });
    await p.waitForTimeout(900);
    for (let i = 0; i < 3; i++) await p.tap('[data-tut="next"]');
    eq(await p.locator("#tutorial").count(), 0); ok(await p.evaluate(() => S.tut)); return p;
  },
  async "Kaufen, Fusionieren und Verschieben"() {
    const p = await open({ money: 5e4, slots: pad([b("gattino"), b("gattino", 1, 1), b("tung")]) });
    await p.evaluate(() => { const it = belt[0]; it.price = 10; buy(it, { clientX: 5, clientY: 5 }); });
    ok(await p.evaluate(() => !!S.slots[3]));
    await p.tap(slot(0)); await p.tap(slot(1));
    eq(await p.evaluate(() => S.slots[1]), b("gattino", 2, 1));
    await p.tap(slot(2)); await p.tap(slot(5));
    eq(await p.evaluate(() => [S.slots[2], S.slots[5].id]), [null, "tung"]); return p;
  },
  async "Diebe: verjagen, Boss mit drei Zielen, Abwehrturm"() {
    const p = await open({ slots: pad(["leone", "frigo", "glorbo", "gusini", "tralalero", "pinguino"].map(x => b(x))) });
    await p.evaluate(() => { const r = Math.random; Math.random = () => 0.9; spawnThief(performance.now()); Math.random = r; });
    for (let i = 0; i < 5; i++) await p.locator(".thief").first().dispatchEvent("pointerdown");
    ok(await p.evaluate(() => !thief && S.stats.defended === 1));
    await p.evaluate(() => spawnThief(performance.now(), true)); eq(await p.locator(".thief.boss").count(), 3);
    await p.evaluate(() => { thief.start -= 1e6; }); await p.waitForTimeout(200);
    eq(await p.evaluate(() => S.slots.filter(Boolean).length), 3);
    ok(await p.evaluate(() => { S.upg.tower = 3; const r = Math.random; Math.random = () => 0.3; spawnThief(performance.now()); Math.random = r; return !thief && S.stats.defended === 2; })); return p;
  },
  async "Rebirths alter Spielstände bleiben erhalten"() {
    const p = await open({ rebirths: 4, money: 10, slots: pad([]) });
    eq(await p.evaluate(() => [S.rebirths, S.rp]), [4, 12]);
    await p.reload(); await p.waitForTimeout(800);
    eq(await p.evaluate(() => [S.rebirths, S.rp]), [4, 12]);
    await p.evaluate(() => { window.confirm = () => true; S.money = 1e12; S.rshop.slots = 1; doRebirth(); });
    eq(await p.evaluate(() => [S.rebirths, S.rp, S.slots.length]), [5, 15, 9]); return p;
  },
  async "Pause und Bildschirm aus: alles steht, Offline-Einnahmen 50 %"() {
    const p = await open({ slots: pad([b("tung")]) });
    await p.tap("#btnPause"); const m = await p.evaluate(() => S.money); await p.waitForTimeout(600);
    eq(await p.evaluate(() => S.money), m); await p.tap("#btnResume");
    await hide(p, true); const m1 = await p.evaluate(() => S.money);
    await p.evaluate(() => { hiddenAt = Date.now() - 3600e3; }); await hide(p, false);
    ok(Math.abs(await p.evaluate(m1 => (S.money - m1) / (totalIncome() * 1800), m1) - 1) < 0.01);
    ok(await p.isVisible("#pauseOverlay")); return p;
  },
  async "Musik läuft, stoppt bei Pause und lässt sich ausschalten"() {
    const p = await open({ slots: pad([b("tung")]) });
    await p.tap(slot(0)); await p.waitForTimeout(400); ok(await p.evaluate(() => !!MUSIC.timer));
    await p.evaluate(() => actx.suspend()); await p.waitForTimeout(1200); eq(await p.evaluate(() => actx.state), "running");
    await p.tap("#btnPause"); ok(await p.evaluate(() => !MUSIC.timer)); await p.tap("#btnResume");
    await p.tap("#btnSettings"); await p.tap('[data-set="music"]'); ok(await p.evaluate(() => !MUSIC.timer && !S.music)); return p;
  },
  async "Ziele: Aufgabe abholen, Tagesbelohnung, Rebirth-Shop"() {
    const p = await open({ login: null, rp: 3, rpMigrated: true, slots: pad([b("tung")]) });
    await p.tap('[data-goal="login"]'); eq(await p.evaluate(() => S.login.streak), 1);
    await p.evaluate(() => { S.daily.q[0] = { id: "sell", target: 1, progress: 0, claimed: false }; emit("sell", {}); });
    await p.tap("#btnGoals"); await p.tap('[data-goal="quest"]'); ok(await p.evaluate(() => S.daily.q[0].claimed));
    await p.evaluate(() => closeModal()); await p.tap("#btnRShop"); await p.tap('[data-rshop="slots"]');
    eq(await p.evaluate(() => [S.rp, S.slots.length]), [0, 9]); return p;
  },
  async "Einkaufs- und Fusions-Roboter lassen sich ein- und ausschalten"() {
    const p = await open({ money: 1e9, upg: { luck: 0, slots: 0, tempo: 0, alarm: 0, tower: 0, fuse: 1, buyer: 3 }, slots: pad([]) });
    const fill = () => p.evaluate(() => { rollRarity = () => 3; belt.forEach(x => x.el.remove()); belt = []; spawnBeltItem(20, true); });
    await p.tap('#shop [data-set="autoBuy"]'); await fill(); await p.waitForTimeout(900);
    eq(await p.evaluate(() => [S.autoBuy, S.slots.filter(Boolean).length]), [false, 0]);
    await p.reload(); await p.waitForTimeout(1000); eq(await p.evaluate(() => S.autoBuy), false);
    await p.tap('#shop [data-set="autoBuy"]'); await fill(); await p.waitForTimeout(900);
    ok(await p.evaluate(() => S.autoBuy && S.slots.some(Boolean)));
    await p.tap('#shop [data-set="autoFuse"]'); eq(await p.evaluate(() => S.autoFuse), false);
    await p.tap("#btnSettings"); eq(await p.locator('.modal [data-set="autoFuse"].on').count(), 0); return p;
  },
  async "Weihnachten nur in der Saison"() {
    const roll = () => Array.from({ length: 4000 }, rollMutation).includes(4);
    const w = await open({ slots: pad([b("renna")]) }, { date: "2026-12-24T12:00:00" }); ok(await w.evaluate(roll)); ok(await w.locator(".snow").count());
    const p = await open({ slots: pad([b("renna")]) }, { date: "2027-06-15T12:00:00" });
    ok(!(await p.evaluate(roll))); eq(await p.locator(".snow").count(), 0); eq(await p.evaluate(() => S.slots[0].id), "renna"); return p;
  },
  async "Konto: registrieren, Namensfilter, Bestenliste, Profil"() {
    const p = await open({ money: 5000, slots: pad([b("tung", 2)]) });
    await p.evaluate(() => { window.__week = weekStart(); });
    const reg = async (n, pw) => { await p.fill("#accName", n); await p.fill("#accPw", pw); await p.tap('[data-act="register"]'); await p.waitForTimeout(150); };
    await p.tap("#btnAccount");
    await reg("Hur3nS0hn", "langesPasswort"); ok(/nicht erlaubt/.test(await p.textContent("#accMsg")));
    await reg("Tester_1", "kurz"); ok(/mindestens 8/.test(await p.textContent("#accMsg")));
    await reg("Tester_1", "langesPasswort"); await p.waitForTimeout(400);
    eq(await p.evaluate(() => account.username), "Tester_1");
    await p.tap("#btnBoard"); await p.waitForTimeout(400); eq(await p.locator(".board tr.me").count(), 1);
    await p.tap(".board tr.me"); eq(await p.locator(".visit .slot").count(), 1); return p;
  },
  async "Bestenliste funktioniert auch mit alter Datenbank"() {
    const p = await open({ slots: pad([b("tung")]) }, { init: () => { window.__oldServer = true; } });
    await p.tap("#btnAccount"); await p.fill("#accName", "Tester_2"); await p.fill("#accPw", "langesPasswort"); await p.tap('[data-act="register"]'); await p.waitForTimeout(500);
    eq(await p.evaluate(() => cloudError), ""); await p.tap("#btnBoard"); await p.waitForTimeout(400); eq(await p.locator(".board tr.me").count(), 1); return p;
  },
  async "Fremde Profildaten können keinen Code einschleusen"() {
    const p = await open({ slots: pad([]) });
    await p.evaluate(() => { boardRows = [{ username: "<img src=x onerror=window.__x=1>", fav: "\"><script>", earned: 1, rebirths: "<b>", base: [{ id: "tung", mut: "0", lvl: 1 }, { id: "<i>", mut: 0, lvl: 1 }, { id: "tung", mut: 0, lvl: 99 }] }]; openModal(""); openProfile(0); });
    await p.waitForTimeout(200); ok(!(await p.evaluate(() => window.__x))); eq(await p.locator(".visit .slot").count(), 1); return p;
  },
  async "Kein seitliches Scrollen, Fließband-Karten passen"() {
    let p;
    for (const device of ["iPhone SE", "iPhone 13", "iPhone 13 landscape", "Galaxy S9+", "iPad Mini", "Desktop Chrome"]) {
      p = await open({ slots: pad([b("tung")]) }, { device });
      const m = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, Math.max(...[...document.querySelectorAll(".bitem")].map(e => e.getBoundingClientRect().bottom)) - $("belt").getBoundingClientRect().bottom]);
      ok(m[0] <= 0 && m[1] <= 0, device + " " + m);
    }
    return p;
  },
  async "Alle Dateien sind im Offline-Cache"() {
    const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"), list = [...sw.matchAll(/"\.\/([^"]+)"/g)].map(m => m[1]);
    for (const f of list) ok(fs.existsSync(path.join(ROOT, f)), "fehlt: " + f);
    for (const d of ["js", "css", "img/characters"]) for (const f of fs.readdirSync(path.join(ROOT, d))) if (/\.(js|css|svg)$/.test(f)) ok(list.includes(d + "/" + f), "nicht gecacht: " + f);
  }
};
(async () => {
  await new Promise(r => server.listen(0, r)); url = `http://localhost:${server.address().port}/`;
  browser = await chromium.launch(); let bad = 0;
  for (const [name, fn] of Object.entries(tests)) {
    if (only && !name.includes(only)) continue;
    try { const p = await fn(); if (p) eq(p.errs, []); console.log("✓ " + name); }
    catch (e) { bad++; console.log("✗ " + name + "\n   " + String(e.message).split("\n").slice(0, 12).join("\n   ")); }
    for (const c of browser.contexts()) await c.close();
  }
  await browser.close(); server.close(); console.log(bad ? `\n${bad} Test(s) fehlgeschlagen` : "\nAlle Tests bestanden"); process.exit(bad ? 1 : 0);
})();
