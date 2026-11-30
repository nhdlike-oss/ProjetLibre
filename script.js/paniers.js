// Logique de la page Paniers : affichage des cartes, recherche, filtres.
// Les données viennent de Donnees.lirePaniers() (data.js).

let tousLesPaniers = [];
let typeChoisi = "";

const champRecherche = document.getElementById("recherche");
const boutonsFiltre  = document.querySelectorAll("#filtres button");
const liste          = document.getElementById("liste-paniers");
const messageVide    = document.getElementById("aucun-panier");

// -- Chargement --

async function chargerPaniers() {
  const { data, error } = await Donnees.lirePaniers();
  if (error) {
    console.error(error);
    messageVide.textContent = "Impossible de charger les paniers pour le moment.";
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
    const bonType  = typeChoisi === "" || p.commerces.type === typeChoisi;
    const bonTexte = p.nom.toLowerCase().includes(texte)
                  || p.commerces.nom.toLowerCase().includes(texte);
    return bonType && bonTexte;
  });
}
