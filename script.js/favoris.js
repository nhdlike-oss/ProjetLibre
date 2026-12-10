const listeFavoris = document.getElementById("liste-favoris");
const messageVide  = document.getElementById("aucun-favori");



// Lit les id enregistrés dans le navigateur, puis demande les paniers
// correspondants à Supabase.
async function chargerFavoris() {
  const ids = Local.lireFavoris();

  // Aucun favori : inutile d'interroger Supabase.
  if (ids.length === 0) {
    afficherFavoris([]);
    return;
  }

  const { data, error } = await Donnees.lirePaniersParIds(ids);

  if (error) {
    console.error(error);
    messageVide.textContent = "Impossible de charger vos favoris pour le moment.";
    messageVide.hidden = false;
    return;
  }

  // Un panier supprimé par le commerçant n'existe plus dans la base :
  // on retire son id du navigateur pour garder une liste propre.
  const idsTrouves = data.map((p) => p.id);
  ids
    .filter((id) => !idsTrouves.includes(id))
    .forEach((id) => Local.retirerFavori(id));

  afficherFavoris(data);
}


// Formate un montant en dollars canadiens (ex. : « 5,00 $ »).
function formaterPrix(montant) {
  return Number(montant).toLocaleString("fr-CA", { style: "currency", currency: "CAD" });
}

// Zone qui remplace la photo quand le commerçant n'en a pas mis.
function creerPhotoVide() {
  const vide = document.createElement("div");
  vide.className = "photo-vide";
  vide.textContent = "Photo non disponible";
  return vide;
}

// Construit la carte d'un panier favori (même structure que sur la page Paniers,
function creerCarte(p) {
  const carte = document.createElement("article");
  carte.className = "carte-panier";

  // Sur cette page, le cœur est toujours plein : cliquer retire le panier des favoris.
  const coeur = document.createElement("button");
  coeur.type = "button";
  coeur.className = "coeur actif";
  coeur.textContent = "♥";
  coeur.setAttribute("aria-label", "Retirer des favoris");
  coeur.addEventListener("click", () => {
    Local.retirerFavori(p.id);
    carte.remove();
    messageVide.hidden = listeFavoris.children.length > 0;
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

  // Le nom du commerce renvoie vers sa localisation sur la carte.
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

  // Un favori peut être épuisé depuis qu'on l'a ajouté : on le signale.
  const quantite = document.createElement("p");
  quantite.textContent = p.quantite > 0 ? "Quantité : " + p.quantite : "Épuisé pour aujourd'hui";

  // La base renvoie "17:00:00" : on garde "17:00".
  const heure = document.createElement("p");
  heure.textContent = "Ramassage : " + p.heure_ramassage.slice(0, 5);

  carte.append(titre, commerce, prix, quantite, heure);
  return carte;
}

// Affiche les cartes, ou le message « aucun favori » si la liste est vide.
function afficherFavoris(paniers) {
  listeFavoris.replaceChildren(...paniers.map(creerCarte));
  messageVide.textContent = "Vous n'avez pas encore de panier favori.";
  messageVide.hidden = paniers.length > 0;
}


// -- Démarrage --

chargerFavoris();