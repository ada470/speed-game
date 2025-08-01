// Liste des mots à afficher dans le jeu
const mots = [
    "bonjour", "rêver", "ordinateur", "clavier", "chat", "musique", 
    "soleil", "travail", "école", "sport", "maison", "temps", 
    "monde", "France", "amour", "famille", "nature", "voyage",
    "création", "découverte", "aventure", "passion", "liberté"
];

// Récupération des éléments HTML
const elements = {
    wordDisplay: document.getElementById('word-display'),
    wordInput: document.getElementById('word-input'),
    score: document.getElementById('score'),
    time: document.getElementById('time'),
    mpm: document.getElementById('mpm'),
    accuracy: document.getElementById('accuracy'),
    progressBar: document.getElementById('progress-bar'),
    startBtn: document.getElementById('start-btn'),
    restartBtn: document.getElementById('restart-btn'),
    resultPanel: document.getElementById('result-panel'),
    resultStats: document.getElementById('result-stats')
};

// Variables du jeu
let motActuel = "";
let score = 0;
let totalLettresTapees = 0;
let lettresCorrectes = 0;
let mpm = 0;
let tempsRestant = 60;
let jeuEnCours = false;
let intervalTemps = null;
let derniereFrappe = null;
let intervalInactivite = null;

// Mélanger les mots pour ne pas avoir toujours le même ordre
function melangerMots(liste) {
    const nouveauTableau = [...liste];
    for (let i = nouveauTableau.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [nouveauTableau[i], nouveauTableau[j]] = [nouveauTableau[j], nouveauTableau[i]];
    }
    return nouveauTableau;
}

// Affiche un nouveau mot tiré au hasard
function afficherNouveauMot() {
    motActuel = melangerMots(mots)[0];
    elements.wordDisplay.textContent = motActuel;
    elements.wordDisplay.classList.add('ready');
    elements.wordInput.value = "";
    elements.wordInput.className = "";
}

// Met à jour les statistiques de score, MPM et précision
function mettreAJourStats() {
    elements.score.textContent = score;
    elements.mpm.textContent = mpm;

    // Calcul de la précision en %
    // Formule : (lettres correctes / total lettres tapées) * 100
    const precision = totalLettresTapees === 0 ? 100 : 
        Math.round((lettresCorrectes / totalLettresTapees) * 100);
    elements.accuracy.textContent = precision + "%";
}

// Réinitialisation des variables et interface
function reinitialiserJeu() {
    score = 0;
    mpm = 0;
    totalLettresTapees = 0;
    lettresCorrectes = 0;
    tempsRestant = 60;
    motActuel = "";
    
    elements.time.textContent = tempsRestant;
    elements.progressBar.style.width = "0%";
    elements.resultPanel.classList.remove('show');
    
    mettreAJourStats();
}

// Lancement du jeu
function demarrerJeu() {
    reinitialiserJeu();
    jeuEnCours = true;

    elements.wordInput.disabled = false;
    elements.wordInput.focus();
    elements.startBtn.disabled = true;
    elements.restartBtn.disabled = false;

    afficherNouveauMot();
    derniereFrappe = Date.now();

    // Timer principal du jeu : décompte de 60 secondes
    intervalTemps = setInterval(() => {
        tempsRestant--;
        elements.time.textContent = tempsRestant;

        const progress = ((60 - tempsRestant) / 60) * 100;
        elements.progressBar.style.width = progress + "%";

        if (tempsRestant <= 0) {
            finDuJeu();
        }
    }, 1000);

    // Timer d'inactivité : si aucune frappe en 2 secondes, la MPM diminue
    intervalInactivite = setInterval(() => {
        if (!jeuEnCours) return;

        const maintenant = Date.now();
        if (maintenant - derniereFrappe >= 2000) {
            // Réduction de la vitesse (MPM) par inactivité
            mpm = Math.max(0, mpm - 1);
            mettreAJourStats();
            derniereFrappe = maintenant;
        }
    }, 1000);
}

// Gestion des frappes clavier dans le champ de saisie
function gererSaisie(e) {
    if (!jeuEnCours) return;

    const saisie = e.target.value;
    totalLettresTapees++; // Chaque caractère compte
    derniereFrappe = Date.now();

    // Vérifie si la saisie actuelle correspond au début du mot à trouver
    if (motActuel.startsWith(saisie)) {
        lettresCorrectes++;
        elements.wordInput.className = 'correct';

        // Si le mot est entièrement correct, on le considère comme trouvé
        if (saisie === motActuel) {
            gererMotComplete();
        }
    } else {
        elements.wordInput.className = 'incorrect';
    }

    // Si l’utilisateur a écrit autant ou plus de lettres que le mot mais s’est trompé
    if (saisie.length >= motActuel.length && saisie !== motActuel) {
        setTimeout(() => afficherNouveauMot(), 500); // mot suivant automatiquement
    }

    mettreAJourStats();
}

// Appelé quand un mot est complété correctement
function gererMotComplete() {
    score++;

    // Calcul de la vitesse de frappe (MPM = mots par minute)
    // Ajoute un score basé sur la taille du mot, minimum 3
    mpm += Math.max(3, Math.floor(motActuel.length / 2));

    // Animation rapide pour montrer que le mot est réussi
    elements.wordDisplay.classList.add('pulsing');
    setTimeout(() => {
        elements.wordDisplay.classList.remove('pulsing');
        afficherNouveauMot(); // nouveau mot affiché
    }, 300);

    mettreAJourStats();
}

// Arrêt du jeu à la fin du chronomètre
function finDuJeu() {
    jeuEnCours = false;
    clearInterval(intervalTemps);
    clearInterval(intervalInactivite);

    elements.wordInput.disabled = true;
    elements.wordDisplay.textContent = "Partie terminée !";
    elements.wordDisplay.classList.remove('ready');
    elements.startBtn.disabled = false;

    afficherResultats();
}

// Affichage final des résultats du joueur
function afficherResultats() {
    const precision = totalLettresTapees === 0 ? 100 : 
        Math.round((lettresCorrectes / totalLettresTapees) * 100);

    elements.resultStats.innerHTML = `
        <div class="result-stat">
            <span class="result-label">Votre score final : ${score} mots</span>
        </div>
        <div class="result-stat">
            <span class="result-label">Vitesse moyenne : ${mpm} MPM</span>
        </div>
        <div class="result-stat">
            <span class="result-label">Précision finale : ${precision}%</span>
        </div>
    `;

    setTimeout(() => {
        elements.resultPanel.classList.add('show');
    }, 500);
}

// Redémarrage manuel du jeu
function redemarrerJeu() {
    clearInterval(intervalTemps);
    clearInterval(intervalInactivite);
    demarrerJeu();
}

// Événements 
elements.startBtn.addEventListener('click', demarrerJeu);
elements.restartBtn.addEventListener('click', redemarrerJeu);
elements.wordInput.addEventListener('input', gererSaisie);

// Si l'utilisateur appuie sur "Entrée" et que le mot est correct, on passe directement au suivant
elements.wordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && elements.wordInput.value.trim() === motActuel) {
        gererMotComplete();
    }
});

// Clique sur le mot à l’écran pour remettre le focus dans le champ de saisie
elements.wordDisplay.addEventListener('click', () => {
    if (!elements.wordInput.disabled) {
        elements.wordInput.focus();
    }
});
