// Balancing-Simulation:  npm run balance
// Ein einfacher, vernünftiger Spieler im Zeitraffer – mit den echten Formeln aus dem Spiel.
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const br = await chromium.launch(), p = await br.newPage();
  await p.goto("file://" + path.join(__dirname, "..", "index.html")); await p.waitForTimeout(500);
  const out = await p.evaluate(({ runs, hours }) => {
    const sum = [];
    for (let run = 0; run < runs; run++) {
      S = defaultState(); ev = { type: null, until: 0 };
      const t100 = {}, reb = []; let next = 0, thiefT = 60, items = [];
      for (let t = 0; t < hours * 3600; t += 0.5) {
        if (t % 5 === 0) recalc();
        S.money += totalIncome() * 0.5;
        if (t >= next) {
          next = t + spawnInterval();
          const r = rollRarity(), pool = SPECIES.filter(s => s.r === r && !s.season), sp = pool[Math.floor(Math.random() * pool.length)];
          let mut = rollMutation(); if (mut === 4) mut = 0;
          const price = sp.price * MUTATIONS[mut].priceMult, inc = sp.inc * MUTATIONS[mut].mult;
          if (Math.random() < 0.6 && price <= S.money) {              // nicht jede Karte wird erwischt
            let i = S.slots.indexOf(null);
            const worst = S.slots.reduce((a, b, k) => b && (a < 0 || incomeOf(b) < incomeOf(S.slots[a])) ? k : a, -1);
            if (i < 0 && worst >= 0 && inc > incomeOf(S.slots[worst])) { S.money += sellValue(S.slots[worst]); S.slots[worst] = null; i = worst; }
            if (i >= 0) { S.money -= price; S.slots[i] = { id: sp.id, mut, lvl: 1 }; discover(sp.id, mut); }
          }
          for (let a = 0; a < S.slots.length; a++) for (let b = a + 1; b < S.slots.length; b++) if (canMerge(S.slots[a], S.slots[b])) mergeInto(a, b);
          recalc();
        }
        if (t >= thiefT) { thiefT = t + 60; const occ = S.slots.map((b, i) => b ? i : -1).filter(i => i >= 0); if (occ.length >= 3 && Math.random() < 0.1) S.slots[occ[Math.floor(Math.random() * occ.length)]] = null; }
        if (t % 10 === 0) for (const k of ["slots", "tempo", "luck"]) { const u = UPGRADES[k], l = S.upg[k]; if (l < u.max && u.cost(l) < S.money * 0.35) { S.money -= u.cost(l); S.upg[k]++; if (k === "slots") S.slots.push(null); } }
        if (S.money >= rebirthCost()) {
          reb.push(Math.round(t / 60));
          S = Object.assign(defaultState(), { rebirths: S.rebirths + 1, index: S.index }); S.money = 100 * (1 + S.rebirths);
          if (reb.length >= 8) break;
        }
      }
      sum.push(reb);
    }
    return sum;
  }, { runs: 7, hours: 12 });
  const med = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
  console.log("Spielzeit bis zum Rebirth (Median aus " + out.length + " Durchläufen, aktives Spielen):");
  let last = 0;
  for (let i = 0; i < 8; i++) { const v = out.map(r => r[i]).filter(x => x !== undefined); if (v.length > out.length / 2) { const m = med(v); console.log(`  Rebirth ${i + 1}: nach ${m} min (+${m - last})  Spanne ${Math.min(...v)}–${Math.max(...v)}`); last = m; } else console.log(`  Rebirth ${i + 1}: nicht in 12 h erreicht`); }
  await br.close();
})();
