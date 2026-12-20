// 1. BASE DE DONNÉES D'EXEMPLE (15 personnalités)
const PEOPLE_DATA = [
  {
    id: 1,
    name: "Marie Curie",
    biopicHint: "Pionnière dans la recherche sur la radioactivité, elle est la première femme à avoir reçu un prix Nobel et la seule personne à en avoir reçu dans deux domaines scientifiques distincts. Ses travaux ont mené à la découverte du polonium et du radium."
  },
  {
    id: 2,
    name: "Nelson Mandela",
    biopicHint: "Homme d'État sud-africain et figure mondiale de la lutte contre l'apartheid. Emprisonné pendant 27 ans, il devient en 1994 le premier président noir de son pays après avoir reçu le prix Nobel de la paix."
  },
  {
    id: 3,
    name: "Léonard de Vinci",
    biopicHint: "Polymathe italien de la Renaissance, à la fois peintre, inventeur, anatomiste et ingénieur. Il est mondialement célèbre pour avoir peint La Joconde et La Cène."
  },
  {
    id: 4,
    name: "Simone Veil",
    biopicHint: "Magistrate et femme d'État française, rescapée d'Auschwitz. Elle est célèbre pour avoir porté la loi dépénalisant l'interruption volontaire de grossesse en France en 1975 et pour avoir été la première présidente du Parlement européen."
  },
  {
    id: 5,
    name: "Alan Turing",
    biopicHint: "Mathématicien et cryptologue britannique, considéré comme l'un des pères de l'informatique moderne. Durant la Seconde Guerre mondiale, il a joué un rôle décisif dans le décryptage de la machine allemande Enigma."
  },
  {
    id: 6,
    name: "Frida Kahlo",
    biopicHint: "Artiste peintre mexicaine célèbre pour ses autoportraits intenses et colorés inspirés de la culture populaire de son pays, explorant souvent les thèmes de la douleur physique et de l'identité."
  },
  {
    id: 7,
    name: "Albert Einstein",
    biopicHint: "Physicien théoricien d'origine allemande, célèbre pour avoir formulé la théorie de la relativité restreinte et générale ainsi que la célèbre équation E=mc²."
  },
  {
    id: 8,
    name: "Ada Lovelace",
    biopicHint: "Pionnière britannique de la science informatique au XIXe siècle. Elle est connue pour avoir écrit le tout premier algorithme destiné à être exécuté par une machine mécanique, celle de Charles Babbage."
  },
  {
    id: 9,
    name: "Victor Hugo",
    biopicHint: "Écrivain, poète et dramaturge français majeur du romantisme, auteur des romans monumentaux Les Misérables et Notre-Dame de Paris."
  },
  {
    id: 10,
    name: "Rosa Parks",
    biopicHint: "Figure emblématique de la lutte contre la ségrégation raciale aux États-Unis, devenue célèbre en 1955 pour avoir refusé de céder sa place à un passager blanc dans un bus à Montgomery."
  },
  {
    id: 11,
    name: "Galilée",
    biopicHint: "Astronome et physicien italien du XVIIe siècle, perfectionnant la lunette astronomique et défendant l'héliocentrisme, ce qui lui valut un célèbre procès devant l'Inquisition."
  },
  {
    id: 12,
    name: "Cléopâtre",
    biopicHint: "Dernière reine d'Égypte antique de la dynastie lagide, célèbre pour son intelligence politique et ses alliances avec Jules César puis Marc Antoine."
  },
  {
    id: 13,
    name: "Louis Pasteur",
    biopicHint: "Scientifique français du XIXe siècle, pionnier de la microbiologie. Il a mis au point le vaccin contre la rage et un procédé de conservation des aliments qui porte son nom."
  },
  {
    id: 14,
    name: "Amelia Earhart",
    biopicHint: "Aviatrice américaine, première femme à avoir traversé l'océan Atlantique en avion en solitaire en 1932, avant de disparaître mystérieusement dans le Pacifique en 1937."
  },
  {
    id: 15,
    name: "Molière",
    biopicHint: "Dramaturge et comédien français du XVIIe siècle, maître de la comédie de mœurs avec des pièces comme Le Malade imaginaire, Tartuffe ou L'Avare."
  }
];

const STORAGE_KEY = "biopic_quiz_history_v1";
const QUESTIONS_PER_QUIZ = 10;

// Variables d'état de la session en cours
let currentQuestions = [];
let currentIndex = 0;
let sessionResults = [];

// 2. GESTION DU LOCALSTORAGE (HISTORIQUE)
function loadHistory() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const history = raw ? JSON.parse(raw) : {};

  // Garantir que chaque ID possède bien sa structure exacte
  PEOPLE_DATA.forEach(person => {
    if (!history[person.id]) {
      history[person.id] = {
        lastCorrect: null,
        timesAsked: 0,
        timesCorrect: 0,
        lastIncorrect: null
      };
    }
  });

  saveHistory(history);
  return history;
}

function saveHistory(history) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

function recordAnswer(personId, isCorrect) {
  const history = loadHistory();
  const entry = history[personId];
  const nowISO = new Date().toISOString();

  entry.timesAsked += 1;
  if (isCorrect) {
    entry.timesCorrect += 1;
    entry.lastCorrect = nowISO;
  } else {
    entry.lastIncorrect = nowISO;
  }

  saveHistory(history);
}

// 3. ALGORITHME DE PRIORISATION INTELLIGENTE
function selectWeightedQuestions(count) {
  const history = loadHistory();
  const now = Date.now();

  // Calcul d'un poids (score de priorité) pour chaque personne
  const weightedPool = PEOPLE_DATA.map(person => {
    const stats = history[person.id];
    let weight = 10; // Poids de base

    if (stats.timesAsked === 0) {
      // Forte priorité pour les personnes jamais vues
      weight += 50;
    } else {
      // Priorité inversement proportionnelle au taux de réussite
      const successRate = stats.timesCorrect / stats.timesAsked;
      weight += (1 - successRate) * 40;

      // Bonus si la dernière réponse était une erreur
      if (stats.lastIncorrect) {
        const isLastWrong = !stats.lastCorrect || new Date(stats.lastIncorrect) > new Date(stats.lastCorrect);
        if (isLastWrong) {
          weight += 25;
        }
      }

      // Petit bonus d'ancienneté (pas vue depuis longtemps)
      const lastSeen = Math.max(
        stats.lastCorrect ? new Date(stats.lastCorrect).getTime() : 0,
        stats.lastIncorrect ? new Date(stats.lastIncorrect).getTime() : 0
      );
      const daysSinceLastSeen = (now - lastSeen) / (1000 * 60 * 60 * 24);
      weight += Math.min(daysSinceLastSeen * 2, 15);
    }

    return { person, weight };
  });

  // Tirage aléatoire pondéré sans remise (sans doublon)
  const selected = [];
  const pool = [...weightedPool];

  while (selected.length < count && pool.length > 0) {
    const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;

    for (let i = 0; i < pool.length; i++) {
      random -= pool[i].weight;
      if (random <= 0) {
        selected.push(pool[i].person);
        pool.splice(i, 1);
        break;
      }
    }
  }

  return selected;
}

// 4. VALIDATION SOUPLE (NORMALISATION + DISTANCE DE LEVENSHTEIN)
function normalizeString(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Supprime les accents
    .replace(/[^a-z0-9\s]/g, "")    // Supprime la ponctuation
    .replace(/\s+/g, " ")           // Réduit les espaces multiples
    .trim();
}

function levenshteinDistance(a, b) {
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = b[i - 1] === a[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,      // Suppression
        matrix[i][j - 1] + 1,      // Insertion
        matrix[i - 1][j - 1] + cost // Substitution
      );
    }
  }
  return matrix[b.length][a.length];
}

function isAnswerAccepted(userInput, expectedName) {
  const cleanUser = normalizeString(userInput);
  const cleanExpected = normalizeString(expectedName);

  if (!cleanUser) return false;
  if (cleanUser === cleanExpected) return true;

  // Tolérance : 1 faute pour les noms courts (<= 7 lettres), 2 fautes au-delà
  const maxErrors = cleanExpected.length <= 7 ? 1 : 2;
  return levenshteinDistance(cleanUser, cleanExpected) <= maxErrors;
}

// 5. GESTION DE L'INTERFACE UTILISATEUR (DOM)
const screens = {
  home: document.getElementById("screen-home"),
  quiz: document.getElementById("screen-quiz"),
  end: document.getElementById("screen-end")
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function updateHomeStats() {
  const history = loadHistory();
  const entries = Object.values(history);
  const totalAsked = entries.reduce((sum, e) => sum + e.timesAsked, 0);
  const totalCorrect = entries.reduce((sum, e) => sum + e.timesCorrect, 0);
  const discovered = entries.filter(e => e.timesAsked > 0).length;

  const statsEl = document.getElementById("global-stats");
  if (totalAsked === 0) {
    statsEl.textContent = `Aucune partie jouée pour le moment (${PEOPLE_DATA.length} personnalités disponibles).`;
  } else {
    const rate = Math.round((totalCorrect / totalAsked) * 100);
    statsEl.textContent = `Personnalités rencontrées : ${discovered}/${PEOPLE_DATA.length} • Taux de réussite global : ${rate}% (${totalCorrect}/${totalAsked})`;
  }
}

function startQuiz() {
  currentQuestions = selectWeightedQuestions(QUESTIONS_PER_QUIZ);
  currentIndex = 0;
  sessionResults = [];
  showScreen("quiz");
  renderQuestion();
}

function renderQuestion() {
  const person = currentQuestions[currentIndex];
  document.getElementById("question-counter").textContent = `Question ${currentIndex + 1} / ${QUESTIONS_PER_QUIZ}`;
  document.getElementById("progress-fill").style.width = `${((currentIndex + 1) / QUESTIONS_PER_QUIZ) * 100}%`;
  document.getElementById("hint-text").textContent = person.biopicHint;

  const input = document.getElementById("answer-input");
  input.value = "";
  input.disabled = false;
  input.focus();

  document.getElementById("btn-submit").disabled = false;
  document.getElementById("btn-skip").disabled = false;
  document.getElementById("feedback-box").classList.add("hidden");
}

function handleValidation(isSkipped = false) {
  const person = currentQuestions[currentIndex];
  const input = document.getElementById("answer-input");
  const userValue = input.value;
  const isCorrect = !isSkipped && isAnswerAccepted(userValue, person.name);

  // Enregistrer dans localStorage et dans le résumé de session
  recordAnswer(person.id, isCorrect);
  sessionResults.push({
  name: person.name,
  userAnswer: isSkipped ? "(Passé)" : userValue,
  isCorrect
  });
  
  // Verrouiller le formulaire et afficher le feedback
  input.disabled = true;
  document.getElementById("btn-submit").disabled = true;
  document.getElementById("btn-skip").disabled = true;
  const feedbackBox = document.getElementById("feedback-box");
  const feedbackMsg = document.getElementById("feedback-message");
  feedbackBox.className = 'feedback ${isCorrect ? "correct" : "incorrect"}';
  if (isCorrect) {
  feedbackMsg.textContent = `Bravo ! C'est bien ${person.name}.`;
  } else {
  feedbackMsg.textContent = `Raté ! La bonne réponse était : ${person.name}.`;
  }
  
  const nextBtn = document.getElementById("btn-next");
  nextBtn.textContent = currentIndex + 1 < QUESTIONS_PER_QUIZ ? "Question suivante" : "Voir les résultats";
  nextBtn.focus();
}

function endQuiz() {
  showScreen("end");
  const score = sessionResults.filter(r => r.isCorrect).length;
  document.getElementById("score-display").textContent = '${score} / ${QUESTIONS_PER_QUIZ}';
  
  const list = document.getElementById("summary-list");
  list.innerHTML = "";
  
  sessionResults.forEach(res => {
  const li = document.createElement("li");

  // Conteneur gauche (Nom + réponse de l'utilisateur si erreur)
  const infoDiv = document.createElement("div");

  const nameStrong = document.createElement("strong");
  nameStrong.textContent = res.name;
  infoDiv.appendChild(nameStrong);

  if (!res.isCorrect) {
    const userAnswerSmall = document.createElement("small");
    userAnswerSmall.style.display = "block";
    userAnswerSmall.style.color = "var(--muted)";
    userAnswerSmall.textContent = `Votre réponse : ${res.userAnswer || "Vide"}`;
    infoDiv.appendChild(userAnswerSmall);
  }

  // Badge droit (Statut)
  const statusSpan = document.createElement("span");
  statusSpan.className = res.isCorrect ? "badge-ok" : "badge-ko";
  statusSpan.textContent = res.isCorrect ? "✓ Correct" : "✗ Incorrect";

  li.append(infoDiv, statusSpan);
  list.appendChild(li);
  });
}

// 6. ÉCOUTEURS D'ÉVÉNEMENTS
document.getElementById("btn-start").addEventListener("click", startQuiz);

document.getElementById("btn-reset").addEventListener("click", () => {
  if (confirm("Voulez-vous vraiment effacer tout votre historique de réponses ?")) {
  localStorage.removeItem(STORAGE_KEY);
  updateHomeStats();
  }
});

document.getElementById("answer-form").addEventListener("submit", (e) => {
  e.preventDefault();
  handleValidation(false);
});

document.getElementById("btn-skip").addEventListener("click", () => {
  handleValidation(true);
});

document.getElementById("btn-next").addEventListener("click", () => {
  currentIndex++;
  if (currentIndex < QUESTIONS_PER_QUIZ) {
    renderQuestion();
    } else {
    endQuiz();
  }
});

document.getElementById("btn-restart").addEventListener("click", () => {
  updateHomeStats();
  showScreen("home");
});

// Initialisation au chargement
updateHomeStats();