async function chargerCommercesCarte() {
    const resultat = await client.from('commerces').select('*, paniers(*)');

    if (resultat.error) {
        console.error(resultat.error);
        return [];
    }
    return resultat.data;
}

const zoneCarte = document.getElementById("map");
const listeCommerces = document.getElementById("liste-commerces");

let map = null;

if (typeof L !== "undefined" && zoneCarte) {

    map = L.map("map").setView([48.4280, -71.0686], 12);

    const fondCarte = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap",
            maxZoom: 19
        }
    );

    fondCarte.addTo(map);

    fondCarte.on("tileerror", function (e) {
        console.error("Erreur de chargement des tuiles :", e);
    });

    L.circle([48.4284, -71.0686], {
        color: "#347B42",
        fillColor: "#347B42",
        fillOpacity: 0.15,
        radius: 3000
    }).addTo(map);

    map.whenReady(function () {
        map.invalidateSize();
    });

} else {
    if (zoneCarte) zoneCarte.hidden = true;
}
function creerPopup(commerce) {
    const popup = document.createElement("div");

    const titre = document.createElement("strong");
    titre.textContent = commerce.nom;
    popup.appendChild(titre);

    const adresse = document.createElement("p");
    adresse.textContent = commerce.adresse + ", " + commerce.ville;
    popup.appendChild(adresse);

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

function afficherCommerces(commerces) {
    listeCommerces.innerHTML = "";

    for (const commerce of commerces) {
        let marqueur = null;

        if (map && commerce.latitude && commerce.longitude) {
           marqueur = L.marker([commerce.latitude, commerce.longitude])
    .addTo(map)
    .bindPopup(creerPopup(commerce));
        }

        const ligne = document.createElement("li");

        const nom = document.createElement("strong");
        nom.textContent = commerce.nom;
        ligne.appendChild(nom);

        const nb = commerce.paniers.length;
        const detail = document.createElement("span");
        detail.textContent = " – " + commerce.adresse + ", " + commerce.ville +
            " (" + nb + (nb > 1 ? " paniers" : " panier") + ")";
        ligne.appendChild(detail);
        ligne.dataset.paniers = commerce.paniers.map(function (p) { return p.nom; }).join(" ");

        if (marqueur) {
            ligne.classList.add("cliquable");
            ligne.addEventListener("click", function () {
                map.setView([commerce.latitude, commerce.longitude], 14);
                marqueur.openPopup();
                zoneCarte.scrollIntoView({ behavior: "smooth", block: "center" });
            });
        }

        listeCommerces.appendChild(ligne);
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
}
// ===== Recherche simple =====
const champRecherche = document.getElementById("recherche");

if (champRecherche) {
    champRecherche.addEventListener("input", function () {
        const texte = champRecherche.value.trim().toLowerCase();
        const lignes = listeCommerces.querySelectorAll("li");

        lignes.forEach(function (ligne) {
            const visible = ligne.textContent.toLowerCase().includes(texte);
            ligne.style.display = visible ? "" : "none";
        });
    });
}

demarrer();