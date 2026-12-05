
// --- Clés de stockage localStorage ---
const CLE_PORTIONS = "salade_grenade_portions";
const CLE_ETAPES = "salade_grenade_etapes";

// --- Limites des portions ---
const PORTIONS_MIN = 1;
const PORTIONS_MAX = 12;

// --- Accès sécurisé au localStorage (ne plante pas s'il est bloqué) ---
function lireStockage(cle) {
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
}

function ecrireStockage(cle, valeur) {
  try {
    localStorage.setItem(cle, valeur);
  } catch {
    // Stockage indisponible : on continue sans sauvegarder
  }
}

// --- Gestion des portions ---
const portionsSauvegardees = Number(lireStockage(CLE_PORTIONS));
let portions =
  Number.isInteger(portionsSauvegardees) &&
  portionsSauvegardees >= PORTIONS_MIN &&
  portionsSauvegardees <= PORTIONS_MAX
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
const btnMoins = document.getElementById("btn-moins");
const btnPlus = document.getElementById("btn-plus");

function sauvegarderPortions() {
  ecrireStockage(CLE_PORTIONS, String(portions));
}

function afficherRecette() {
  spanPortions.textContent = portions;
  ulIngredients.innerHTML = "";

  ingredientsBase.forEach((item) => {
    const li = document.createElement("li");
    // Format français : 1,5 au lieu de 1.5
    const total = (item.quantite * (portions / 2)).toLocaleString("fr-FR", {
      maximumFractionDigits: 1
    });
    const espaceUnite = item.unite ? ` ${item.unite}` : "";
    li.textContent = `${total}${espaceUnite} — ${item.nom}`;
    ulIngredients.appendChild(li);
  });

  btnMoins.disabled = portions <= PORTIONS_MIN;
  btnPlus.disabled = portions >= PORTIONS_MAX;
}

btnPlus.addEventListener("click", () => {
  if (portions < PORTIONS_MAX) {
    portions += 1;
    sauvegarderPortions();
    afficherRecette();
  }
});

btnMoins.addEventListener("click", () => {
  if (portions > PORTIONS_MIN) {
    portions -= 1;
    sauvegarderPortions();
    afficherRecette();
  }
});

afficherRecette();

// --- Gestion de la minuterie ---
// On mémorise l'heure de fin plutôt que de décompter 1 seconde à chaque tick :
// la minuterie reste juste même si l'onglet est en arrière-plan.
const DUREE_INITIALE = 15 * 60;
let tempsRestant = DUREE_INITIALE;
let heureFin = null;
let intervalleTimer = null;
let contexteAudio = null;

const timerDisplay = document.getElementById("timer-display");

function mettreAJourAffichageTimer() {
  const minutes = String(Math.floor(tempsRestant / 60)).padStart(2, "0");
  const secondes = String(tempsRestant % 60).padStart(2, "0");
  timerDisplay.textContent = `${minutes}:${secondes}`;
}

function calculerTempsRestant() {
  return Math.max(0, Math.ceil((heureFin - Date.now()) / 1000));
}

function arreterTimer() {
  clearInterval(intervalleTimer);
  intervalleTimer = null;
  heureFin = null;
}

// Le son doit être préparé après un clic (règle des navigateurs)
function preparerSon() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!contexteAudio) contexteAudio = new AudioCtx();
    if (contexteAudio.state === "suspended") contexteAudio.resume();
  } catch {
    // Pas de son disponible : on continue sans
  }
}

// --- Alarme : bips + vibration répétés jusqu'à l'arrêt (ou 60 s maximum) ---
const DUREE_MAX_ALARME = 60 * 1000;
const PAUSE_ENTRE_SEQUENCES = 2500;
let intervalleAlarme = null;
let arretAutoAlarme = null;

const btnAlarmeStop = document.getElementById("alarme-stop");

function jouerSequenceBips() {
  try {
    if (navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 400]);
  } catch {
    // Vibration non supportée
  }

  if (!contexteAudio) return;
  try {
    [0, 0.4, 0.8].forEach((decalage) => {
      const oscillateur = contexteAudio.createOscillator();
      const volume = contexteAudio.createGain();
      const debut = contexteAudio.currentTime + decalage;

      oscillateur.type = "square";
      oscillateur.frequency.value = 880;
      // Montée et descente rapides du volume pour éviter les claquements
      volume.gain.setValueAtTime(0.0001, debut);
      volume.gain.exponentialRampToValueAtTime(0.4, debut + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.0001, debut + 0.28);

      oscillateur.connect(volume);
      volume.connect(contexteAudio.destination);
      oscillateur.start(debut);
      oscillateur.stop(debut + 0.3);
    });
  } catch {
    // Son impossible : on ignore
  }
}

function arreterAlarme() {
  clearInterval(intervalleAlarme);
  clearTimeout(arretAutoAlarme);
  intervalleAlarme = null;
  arretAutoAlarme = null;
  btnAlarmeStop.hidden = true;
  try {
    if (navigator.vibrate) navigator.vibrate(0);
  } catch {
    // Vibration non supportée
  }
}

function demarrerAlarme() {
  arreterAlarme();
  btnAlarmeStop.hidden = false;
  jouerSequenceBips();
  intervalleAlarme = setInterval(jouerSequenceBips, PAUSE_ENTRE_SEQUENCES);
  arretAutoAlarme = setTimeout(arreterAlarme, DUREE_MAX_ALARME);
}

btnAlarmeStop.addEventListener("click", arreterAlarme);

function terminerTimer() {
  arreterTimer();
  tempsRestant = 0;
  timerDisplay.textContent = "00:00 — Prêt !";
  demarrerAlarme();
}

document.getElementById("timer-start").addEventListener("click", () => {
  if (intervalleTimer !== null || tempsRestant <= 0) return;

  preparerSon();
  heureFin = Date.now() + tempsRestant * 1000;

  intervalleTimer = setInterval(() => {
    tempsRestant = calculerTempsRestant();
    if (tempsRestant <= 0) {
      terminerTimer();
    } else {
      mettreAJourAffichageTimer();
    }
  }, 250);
});

document.getElementById("timer-pause").addEventListener("click", () => {
  if (intervalleTimer === null) return;
  tempsRestant = calculerTempsRestant();
  arreterTimer();
  mettreAJourAffichageTimer();
});

document.getElementById("timer-reset").addEventListener("click", () => {
  arreterAlarme();
  arreterTimer();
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
  ecrireStockage(CLE_ETAPES, JSON.stringify(etats));
}

function restaurerEtapes() {
  try {
    const brut = lireStockage(CLE_ETAPES);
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
