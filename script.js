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

// Dessins des ingrédients (petits SVG, aucune image à héberger)
const ICONES = {
  concombre: `<svg viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate(-35 16 16)"><rect x="2" y="10.5" width="28" height="11" rx="5.5" fill="#4a9b3c"/><rect x="5" y="13" width="22" height="2.4" rx="1.2" fill="#7fc766"/><circle cx="9" cy="18.5" r="0.9" fill="#2f6f27"/><circle cx="15" cy="19" r="0.9" fill="#2f6f27"/><circle cx="21" cy="18.5" r="0.9" fill="#2f6f27"/></g></svg>`,
  grenade: `<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="#c4213a"><circle cx="12" cy="12" r="5"/><circle cx="21" cy="13" r="5"/><circle cx="16" cy="20" r="5"/><circle cx="8" cy="21" r="4"/><circle cx="24" cy="22" r="4"/></g><g fill="#ffffff" opacity="0.45"><circle cx="10.5" cy="10.5" r="1.4"/><circle cx="19.5" cy="11.5" r="1.4"/><circle cx="14.5" cy="18.5" r="1.4"/></g></svg>`,
  feta: `<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#d9c27a" stroke-width="1.2" stroke-linejoin="round"><path d="M4 12 L16 6 L28 12 L16 18 Z" fill="#fffbe6"/><path d="M4 12 L16 18 V27 L4 21 Z" fill="#f7eec0"/><path d="M28 12 L16 18 V27 L28 21 Z" fill="#efe3a8"/></g><g fill="#d9c27a"><circle cx="8" cy="18" r="1.1"/><circle cx="12" cy="22" r="1"/><circle cx="21" cy="21" r="1.1"/><circle cx="24" cy="18" r="0.9"/></g></svg>`,
  menthe: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 29 V14" stroke="#3b7d2c" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="16" cy="9" rx="4.2" ry="6.5" fill="#4fa23a"/><ellipse cx="9.5" cy="18" rx="4" ry="6" transform="rotate(-50 9.5 18)" fill="#5db547"/><ellipse cx="22.5" cy="18" rx="4" ry="6" transform="rotate(50 22.5 18)" fill="#5db547"/><path d="M16 4.5 V14" stroke="#2f6f27" stroke-width="0.8" opacity="0.6"/></svg>`,
  olive: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M19 10 Q21 6 25 5" stroke="#5b6b1f" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="26.5" cy="5.5" rx="3.6" ry="1.9" transform="rotate(-20 26.5 5.5)" fill="#6aa84f"/><ellipse cx="14" cy="19" rx="8.5" ry="10.5" transform="rotate(25 14 19)" fill="#7a8f2a"/><ellipse cx="11" cy="16" rx="2" ry="3.5" transform="rotate(25 11 16)" fill="#a3b84a" opacity="0.7"/></svg>`,
  citron: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#f4c430"/><circle cx="16" cy="16" r="10.5" fill="#fff3a8"/><g stroke="#f4c430" stroke-width="1.2" stroke-linecap="round"><line x1="16" y1="16" x2="16" y2="6.5"/><line x1="16" y1="16" x2="24.2" y2="11.25"/><line x1="16" y1="16" x2="24.2" y2="20.75"/><line x1="16" y1="16" x2="16" y2="25.5"/><line x1="16" y1="16" x2="7.8" y2="20.75"/><line x1="16" y1="16" x2="7.8" y2="11.25"/></g><circle cx="16" cy="16" r="1.4" fill="#f4c430"/></svg>`
};

const ingredientsBase = [
  { nom: "Concombre", quantite: 1, unite: "", icone: ICONES.concombre },
  { nom: "Graines de grenade", quantite: 80, unite: "g", icone: ICONES.grenade },
  { nom: "Feta", quantite: 100, unite: "g", icone: ICONES.feta },
  { nom: "Feuilles de menthe fraîche", quantite: 6, unite: "", icone: ICONES.menthe },
  { nom: "Huile d'olive", quantite: 2, unite: "c. à soupe", icone: ICONES.olive },
  { nom: "Jus de citron", quantite: 1, unite: "c. à soupe", icone: ICONES.citron }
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
    const icone = document.createElement("span");
    icone.className = "icone-ingredient";
    icone.innerHTML = item.icone; // SVG défini dans ce fichier, pas de contenu externe
    const texte = document.createElement("span");
    texte.textContent = `${total}${espaceUnite} — ${item.nom}`;
    li.append(icone, texte);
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
