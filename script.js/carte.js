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

// Si Leaflet ne charge pas, on cache la carte et on garde la liste
let map = null;
if (typeof L !== "undefined") {
    map = L.map("map").setView([48.4280, -71.0686], 9);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap"
    }).addTo(map);

    // Un cercle autour de la zone de Chicoutimi
    L.circle([48.4284, -71.0686], {
        color: "#d84322",
        fillColor: "#d75949",
        fillOpacity: 0.3,
        radius: 3000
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

    if (commerce.paniers.length === 0) {
        const vide = document.createElement("p");
        vide.textContent = "Aucun panier pour le moment.";
        popup.appendChild(vide);
    }

    for (const panier of commerce.paniers) {
        const ligne = document.createElement("p");
        const prix = Number(panier.prix).toFixed(2).replace(".", ",");
        ligne.textContent = panier.nom + " : " + prix + " $";
        popup.appendChild(ligne);
    }
    return popup;
}

function afficherCommerces(commerces) {
    listeCommerces.innerHTML = "";

    for (const commerce of commerces) {
        // Marqueur rond  sur la carte
        if (map && commerce.latitude && commerce.longitude) {
            L.circleMarker([commerce.latitude, commerce.longitude], {
                color: "#1E6B45",
                fillOpacity: 0.8,
                radius: 10
            }).addTo(map).bindPopup(creerPopup(commerce));
        }

        // Ligne dans la liste
        const ligne = document.createElement("li");
        ligne.textContent = commerce.nom + " – " + commerce.adresse + ", " + commerce.ville;
        listeCommerces.appendChild(ligne);
    }
}

async function demarrer() {
    const commerces = await chargerCommerces();

    if (commerces.length === 0) {
        const vide = document.createElement("li");
        vide.textContent = "Aucun commerce pour le moment.";
        listeCommerces.appendChild(vide);
        return;
    }
    afficherCommerces(commerces);
}

demarrer();