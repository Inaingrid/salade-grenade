// --- Clés de stockage localStorage ---
const CLE_PORTIONS = "salade_grenade_portions";
const CLE_ETAPES = "salade_grenade_etapes";

// --- Gestion des portions ---
const portionsSauvegardees = Number(localStorage.getItem(CLE_PORTIONS));
let portions =
  Number.isInteger(portionsSauvegardees) && portionsSauvegardees >= 1
    ? portionsSauvegardees
    : 2;

const ingredientsBase = [
  { nom: "Concombre", quantite: 1, unite: "" },
  { nom: "Graines de grenade", quantite: 80, unite: "g" },
  { nom: "Feta", quantite: 100, unite: "g" },
  { nom: "Feuilles de menthe fraîche", quantite: 6, unite: "" },
  { nom: "Huile d'olive", quantite: 2, unite: "c. à soupe" },
  { nom: "Jus de citron", quantite: 1, unite: "c. à soupe" }
];

const spanPortions = document.getElementById("portions");
const ulIngredients = document.getElementById("liste-ingredients");

function sauvegarderPortions() {
  localStorage.setItem(CLE_PORTIONS, String(portions));
}

function afficherRecette() {
  spanPortions.textContent = portions;
  ulIngredients.innerHTML = "";

  ingredientsBase.forEach((item) => {
    const li = document.createElement("li");
    const total = (item.quantite * (portions / 2)).toFixed(1).replace(/\.0$/, "");
    const espaceUnite = item.unite ? ` ${item.unite}` : "";
    li.textContent = `${total}${espaceUnite} — ${item.nom}`;
    ulIngredients.appendChild(li);
  });
}

document.getElementById("btn-plus").addEventListener("click", () => {
  portions += 1;
  sauvegarderPortions();
  afficherRecette();
});

document.getElementById("btn-moins").addEventListener("click", () => {
  if (portions > 1) {
    portions -= 1;
    sauvegarderPortions();
    afficherRecette();
  }
});

afficherRecette();

// --- Gestion de la minuterie ---
const DUREE_INITIALE = 15 * 60;
let tempsRestant = DUREE_INITIALE;
let intervalleTimer = null;

const timerDisplay = document.getElementById("timer-display");

function mettreAJourAffichageTimer() {
  const minutes = String(Math.floor(tempsRestant / 60)).padStart(2, "0");
  const secondes = String(tempsRestant % 60).padStart(2, "0");
  timerDisplay.textContent = `${minutes}:${secondes}`;
}

document.getElementById("timer-start").addEventListener("click", () => {
  if (intervalleTimer !== null || tempsRestant <= 0) return;

  intervalleTimer = setInterval(() => {
    tempsRestant -= 1;
    mettreAJourAffichageTimer();

    if (tempsRestant <= 0) {
      clearInterval(intervalleTimer);
      intervalleTimer = null;
      timerDisplay.textContent = "00:00 — Prêt !";
    }
  }, 1000);
});

document.getElementById("timer-pause").addEventListener("click", () => {
  clearInterval(intervalleTimer);
  intervalleTimer = null;
});

document.getElementById("timer-reset").addEventListener("click", () => {
  clearInterval(intervalleTimer);
  intervalleTimer = null;
  tempsRestant = DUREE_INITIALE;
  mettreAJourAffichageTimer();
});

// --- Gestion des cases à cocher des étapes + sauvegarde ---
const checkboxesEtapes = Array.from(document.querySelectorAll(".etape-check"));

function synchroniserApparenceEtape(checkbox) {
  const label = checkbox.closest("label");
  if (label) {
    label.classList.toggle("terminee", checkbox.checked);
  }
}

function sauvegarderEtapes() {
  const etats = checkboxesEtapes.map((checkbox) => checkbox.checked);
  localStorage.setItem(CLE_ETAPES, JSON.stringify(etats));
}

function restaurerEtapes() {
  try {
    const brut = localStorage.getItem(CLE_ETAPES);
    if (!brut) return;

    const etats = JSON.parse(brut);
    if (!Array.isArray(etats)) return;

    checkboxesEtapes.forEach((checkbox, index) => {
      if (typeof etats[index] === "boolean") {
        checkbox.checked = etats[index];
        synchroniserApparenceEtape(checkbox);
      }
    });
  } catch {
    // Ignore les données corrompues dans localStorage
  }
}

checkboxesEtapes.forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    synchroniserApparenceEtape(checkbox);
    sauvegarderEtapes();
  });
});

restaurerEtapes();