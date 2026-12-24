"use strict";
/* Geführte Einführung für neue Spieler (statt langem Hilfetext beim ersten Start) */
const TUTORIAL = [
  { at: ".belt", text: () => `Willkommen in der Brainrot-Fabrik! ${isTouch ? "Tippe" : "Klicke"} auf einen Brainrot mit <b>grünem Preis</b>, um ihn zu kaufen.`, wait: "buy" },
  { at: ".stats", text: () => "Sehr gut! Dein Brainrot verdient jetzt <b>jede Sekunde Lire</b>. Kaufe davon weitere und seltenere." },
  { at: "#base", text: () => "Hast du zwei <b>gleiche mit gleicher Stufe</b>, verschmilz sie: beide nacheinander antippen oder aufeinander ziehen. Sie verdienen dann viel mehr." },
  { at: "#btnLock", text: () => "Achtung, <b>Diebe</b>! Tippe sie schnell weg oder sperre deine Basis. Unter <b>Ziele</b> warten Aufgaben und Belohnungen. Viel Spaß!" }
];
let tutStep = -1;
function tutActive() { return tutStep >= 0; }
function tutShow(i) {
  document.querySelectorAll(".tut-focus").forEach(el => el.classList.remove("tut-focus"));
  let box = $("tutorial");
  if (i >= TUTORIAL.length) {
    tutStep = -1; S.tut = true; save();
    if (box) box.remove();
    return;
  }
  tutStep = i;
  const st = TUTORIAL[i], target = document.querySelector(st.at);
  if (!box) {
    box = document.createElement("div");
    box.id = "tutorial"; box.className = "tut"; box.setAttribute("role", "status");
    document.body.appendChild(box);
    box.addEventListener("click", e => {
      const a = e.target.closest("[data-tut]");
      if (a) tutShow(a.dataset.tut === "skip" ? TUTORIAL.length : tutStep + 1);
    });
  }
  box.innerHTML = `<p>${st.text()}</p><div class="tut-row"><span>${i + 1} von ${TUTORIAL.length}</span>` +
    `${i < TUTORIAL.length - 1 ? `<button class="tut-skip" data-tut="skip">Überspringen</button>` : ""}` +
    `${st.wait ? "" : `<button class="buybtn" data-tut="next">${i === TUTORIAL.length - 1 ? "Los geht’s" : "Weiter"}</button>`}</div>`;
  if (target) {
    target.classList.add("tut-focus");
    const r = target.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight - 180) target.scrollIntoView({ block: "start", behavior: reducedMotion() ? "auto" : "smooth" });
  }
}
on("ready", d => { if (!d.hadSave) tutShow(0); });
on("buy", () => { if (tutActive() && TUTORIAL[tutStep].wait === "buy") setTimeout(() => tutShow(tutStep + 1), 700); });
