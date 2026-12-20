async function chargerCommercesCarte() {
  const resultat = await Donnees.lireCommercesCarte();

  if (resultat.error) {
    console.error(resultat.error);
    return [];
  }
  return resultat.data;
}

const zoneCarte = document.getElementById("map");
const listeCommerces = document.getElementById("liste-commerces");

// Si Leaflet ne charge pas, on cache la carte et on garde la liste
let map = null;
if (typeof L !== "undefined") {
  map = L.map("map").setView([48.428, -71.0686], 9);
  L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    {
      attribution: "Tiles &copy; Esri",
      maxZoom: 19,
    },
  ).addTo(map);

  // Un cercle autour de la zone de Chicoutimi
  L.circle([48.4284, -71.0686], {
    color: "#d84322",
    fillColor: "#d75949",
    fillOpacity: 0.3,
    radius: 3000,
  }).addTo(map);
} else {
  zoneCarte.hidden = true;
}

function creerPopup(commerce) {
  const popup = document.createElement("div");

  const titre = document.createElement("strong");
  titre.textContent = commerce.nom;
  popup.appendChild(titre);

  const adresse = document.createElement("p");
  adresse.textContent = commerce.adresse + ", " + commerce.ville;
  popup.appendChild(adresse);
  const itineraire = document.createElement("a");
  itineraire.href =
    "https://www.google.com/maps/dir/?api=1&destination=" +
    commerce.latitude +
    "," +
    commerce.longitude;
  itineraire.target = "_blank";
  itineraire.rel = "noopener";
  itineraire.textContent = "Y aller";
  popup.appendChild(itineraire);

  if (commerce.paniers.length === 0) {
    const vide = document.createElement("p");
    vide.textContent = "Aucun panier pour le moment.";
    popup.appendChild(vide);
  }

  for (const panier of commerce.paniers) {
    const ligne = document.createElement("p");
    const prix = Number(panier.prix).toFixed(2).replace(".", ",");
    ligne.textContent = panier.nom + " : " + prix + " $ ";

    const lien = document.createElement("a");
    lien.href = "html/paniers.html";
    lien.textContent = "Voir le panier";
    ligne.appendChild(lien);

    popup.appendChild(ligne);
  }
  return popup;
}
const marqueurs = {};
function afficherCommerces(commerces) {
  listeCommerces.innerHTML = "";

  for (const commerce of commerces) {
    let marqueur = null;

    if (map && commerce.latitude && commerce.longitude) {
      marqueur = L.marker([commerce.latitude, commerce.longitude])
        .addTo(map)
        .bindPopup(creerPopup(commerce));
    }
    if (marqueur) {
      marqueurs[commerce.id] = { marqueur: marqueur, commerce: commerce };
    }
    const ligne = document.createElement("li");

    const nom = document.createElement("strong");
    nom.textContent = commerce.nom;
    ligne.appendChild(nom);

    const nb = commerce.paniers.length;
    const detail = document.createElement("span");
    detail.textContent =
      " – " +
      commerce.adresse +
      ", " +
      commerce.ville +
      " (" +
      nb +
      (nb > 1 ? " paniers" : " panier") +
      ")";
    ligne.appendChild(detail);
    ligne.dataset.paniers =
      commerce.paniers
        .map(function (p) {
          return p.nom;
        })
        .join(" ") +
      " " +
      (commerce.type || "");

    if (marqueur) {
      ligne.classList.add("cliquable");
      ligne.addEventListener("click", function () {
        map.setView([commerce.latitude, commerce.longitude], 15, {
          animate: false,
        });
        marqueur.openPopup();
        zoneCarte.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    listeCommerces.appendChild(ligne);
  }
}
function ouvrirCommerceDeLUrl() {
  const id = new URLSearchParams(window.location.search).get("commerce");
  if (!id) {
    return;
  }

  zoneCarte.scrollIntoView({ behavior: "smooth", block: "center" });

  const trouve = marqueurs[id];
  if (trouve) {
    map.setView([trouve.commerce.latitude, trouve.commerce.longitude], 15, {
      animate: false,
    });
    trouve.marqueur.openPopup();
  }
}
async function demarrer() {
  const commerces = await chargerCommercesCarte();

  if (commerces.length === 0) {
    const vide = document.createElement("li");
    vide.textContent = "Aucun commerce pour le moment.";
    listeCommerces.appendChild(vide);
    return;
  }
  afficherCommerces(commerces);
  ouvrirCommerceDeLUrl();
}

// ===== Recherche simple =====
const champRecherche = document.getElementById("recherche");

if (champRecherche) {
  champRecherche.addEventListener("input", function () {
    const texte = champRecherche.value.trim().toLowerCase();
    const lignes = listeCommerces.querySelectorAll("li");

    lignes.forEach(function (ligne) {
      const contenu = (
        ligne.textContent +
        " " +
        (ligne.dataset.paniers || "")
      ).toLowerCase();
      const visible = contenu.includes(texte);
      ligne.style.display = visible ? "" : "none";
    });
  });
}

// ===== Suggestions de paniers sous la barre de recherche =====
const listeSuggestions = document.createElement("ul");
listeSuggestions.id = "suggestions";
listeSuggestions.hidden = true;
champRecherche.parentElement.appendChild(listeSuggestions);

let paniersSuggestion = [];

function simplifierTexte(texte) {
  return (texte || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

async function chargerSuggestions() {
  const resultat = await Donnees.lirePaniers();
  if (resultat.error) {
    console.error(resultat.error);
    return;
  }
  paniersSuggestion = resultat.data;
}

champRecherche.addEventListener("input", function () {
  const texte = simplifierTexte(champRecherche.value.trim());
  listeSuggestions.innerHTML = "";

  if (texte === "") {
    listeSuggestions.hidden = true;
    return;
  }

  // Un panier est gardé si un des mots de son nom commence par le texte tapé
  const trouves = paniersSuggestion
    .filter(function (p) {
      return simplifierTexte(p.nom)
        .split(" ")
        .some(function (mot) {
          return mot.startsWith(texte);
        });
    })
    .slice(0, 8);

  if (trouves.length === 0) {
    const vide = document.createElement("li");
    vide.textContent = "Aucun panier trouvé.";
    listeSuggestions.appendChild(vide);
  }

  for (const p of trouves) {
    const ligne = document.createElement("li");
    const lien = document.createElement("a");
    lien.href = "html/paniers.html?recherche=" + encodeURIComponent(p.nom);
    lien.textContent = p.nom + " – " + p.commerces.nom;
    ligne.appendChild(lien);
    listeSuggestions.appendChild(ligne);
  }
  listeSuggestions.hidden = false;
});

// La liste se ferme avec Échap ou en cliquant ailleurs
champRecherche.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    listeSuggestions.hidden = true;
  }
});
document.addEventListener("click", function (e) {
  if (e.target !== champRecherche) {
    listeSuggestions.hidden = true;
  }
});

chargerSuggestions();
demarrer();
