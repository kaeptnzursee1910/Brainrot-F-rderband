"use strict";
/* Weihnachts-Event: Schnee und Lichterkette (nur vom 1. Dezember bis 6. Januar) */
on("ready", () => {
  if (!isXmas()) return;
  document.body.classList.add("xmas");
  log("🎄 Weihnachts-Event: Halte Ausschau nach Pupazzo Espressino und Renna Panettona!");
  if (reducedMotion()) return;
  const box = document.createElement("div");
  box.className = "snow";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = Array.from({ length: 28 }, () => {
    const size = rand(3, 8);
    return `<i style="left:${rand(0, 100)}%;width:${size}px;height:${size}px;opacity:${rand(0.35, 0.85)};animation-duration:${rand(7, 15)}s;animation-delay:-${rand(0, 15)}s"></i>`;
  }).join("");
  document.body.appendChild(box);
});
