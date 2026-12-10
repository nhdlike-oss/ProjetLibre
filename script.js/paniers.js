// affichage des cartes, recherche, filtres.
// Les données viennent de Donnees.lirePaniers() (data.js).

let tousLesPaniers = [];
let typeChoisi = "";

const champRecherche = document.getElementById("recherche");
const boutonsFiltre = document.querySelectorAll("#filtres button");
const liste = document.getElementById("liste-paniers");
const messageVide = document.getElementById("aucun-panier");
const params = new URLSearchParams(window.location.search);
champRecherche.value = params.get("recherche") || "";

// Récupère les paniers une seule fois au chargement de la page.
// En cas d'erreur (réseau, règle RLS…), on l'affiche dans la console
// et on prévient le visiteur au lieu de laisser une page vide.
async function chargerPaniers() {
  const { data, error } = await Donnees.lirePaniers();
  if (error) {
    console.error(error);
    messageVide.textContent =
      "Impossible de charger les paniers pour le moment.";
    messageVide.hidden = false;
    return;
  }
  tousLesPaniers = data;
  afficherPaniers();
}

// -- Recherche + filtre --

// Garde un panier s'il correspond au type choisi ET au texte cherché
// (dans le nom du panier ou le nom du commerce).
function paniersFiltres() {
  const texte = champRecherche.value.trim().toLowerCase();

  return tousLesPaniers.filter((p) => {
    const bonType = typeChoisi === "" || p.commerces.type === typeChoisi;
    const bonTexte =
      p.nom.toLowerCase().includes(texte) ||
      p.commerces.nom.toLowerCase().includes(texte);
    return bonType && bonTexte;
  });
}

// -- Affichage --
// Formate un montant en dollars canadiens, à la québécoise (ex. : « 5,00 $ »).
function formaterPrix(montant) {
  return Number(montant).toLocaleString("fr-CA", {
    style: "currency",
    currency: "CAD",
  });
}

// Cœur plein ou vide selon si le panier est dans les favoris.
function mettreAJourCoeur(bouton, id) {
  const favori = Local.estFavori(id);
  bouton.textContent = favori ? "♥" : "♡";
  bouton.classList.toggle("actif", favori);
  bouton.setAttribute(
    "aria-label",
    favori ? "Retirer des favoris" : "Ajouter aux favoris",
  );
}

// Zone qui remplace la photo quand le commerçant n'en a pas mis.
function creerPhotoVide() {
  const vide = document.createElement("div");
  vide.className = "photo-vide";
  vide.textContent = "Photo non disponible";
  return vide;
}

function creerCarte(p) {
  const carte = document.createElement("article");
  carte.className = "carte-panier";

  // Bouton cœur : ajoute ou retire le panier des favoris au clic.
  const coeur = document.createElement("button");
  coeur.type = "button";
  coeur.className = "coeur";
  mettreAJourCoeur(coeur, p.id);
  coeur.addEventListener("click", () => {
    Local.basculerFavori(p.id);
    mettreAJourCoeur(coeur, p.id);
  });
  carte.append(coeur);

   // La zone photo est toujours présente, pour que toutes les cartes aient la même forme.
  // Sans photo (ou si l'image ne se charge pas), on affiche une zone vide de même taille.
  if (p.photo) {
    const img = document.createElement("img");
    img.src = p.photo;
    img.alt = p.nom;
    img.addEventListener("error", () => img.replaceWith(creerPhotoVide()));
    carte.append(img);
  } else {
    carte.append(creerPhotoVide());
  }

  const titre = document.createElement("h3");
  titre.textContent = p.nom;

  //le nom du commerce renvoie vers sa localisation sur la carte.
  const commerce = document.createElement("a");
  commerce.href = "../index.html?commerce=" + p.commerces.id;
  commerce.textContent = p.commerces.nom;

  // Nouveau prix, suivi de l'ancien prix barré (<s>) s'il existe.
  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formaterPrix(p.prix);
  if (p.ancien_prix) {
    const ancien = document.createElement("s");
    ancien.textContent = formaterPrix(p.ancien_prix);
    prix.append(" ", ancien);
  }

  const quantite = document.createElement("p");
  quantite.textContent = "Quantité : " + p.quantite;

  const heure = document.createElement("p");
  heure.textContent = "Ramassage : " + p.heure_ramassage.slice(0, 5); // "17:00:00" → "17:00"

  carte.append(titre, commerce, prix, quantite, heure);
  return carte;
}

function afficherPaniers() {
  const resultats = paniersFiltres();
  liste.replaceChildren(...resultats.map(creerCarte));

  messageVide.textContent = "Aucun panier ne correspond à votre recherche.";
  messageVide.hidden = resultats.length > 0;
}

// -- Événements --
// La liste se met à jour à chaque lettre tapée dans la recherche
champRecherche.addEventListener("input", afficherPaniers);

boutonsFiltre.forEach((bouton) => {
  bouton.addEventListener("click", () => {
    typeChoisi = bouton.dataset.type;
    boutonsFiltre.forEach((b) => b.classList.remove("actif"));
    bouton.classList.add("actif");
    afficherPaniers();
  });
});

chargerPaniers();
