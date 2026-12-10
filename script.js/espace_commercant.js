/* ====================================================================
   espace_commercant.js : espace commerçant de ZeroPerte
   - vérifie la connexion et trouve le commerce du commerçant
   - ajoute, modifie, met à jour la quantité et retire des paniers
   Les appels à Supabase sont dans Donnees (data.js).
   ==================================================================== */

const PAGE_CONNEXION = 'connexion_commercant.html';

// ===== ÉLÉMENTS DE LA PAGE ===========================================
const espace            = document.getElementById('espace');
const titreEspace       = document.getElementById('titreEspace');
const sectionFormulaire = document.getElementById('sectionFormulaire');
const sectionListe      = document.getElementById('sectionListe');
const sectionCommerce   = document.getElementById('sectionCommerce');
const formCommerce      = document.getElementById('formCommerce');
const commerceNom       = document.getElementById('commerceNom');
const commerceType      = document.getElementById('commerceType');
const commerceVille     = document.getElementById('commerceVille');
const commerceAdresse   = document.getElementById('commerceAdresse');
const boutonCommerce    = document.getElementById('boutonCommerce');
const messageCommerce   = document.getElementById('messageCommerce');
const titreFormulaire   = document.getElementById('titreFormulaire');
const formPanier        = document.getElementById('formPanier');
const idPanier          = document.getElementById('idPanier');
const nomPanier         = document.getElementById('nomPanier');
const prixPanier        = document.getElementById('prixPanier');
const ancienPrixPanier  = document.getElementById('ancienPrixPanier');
const quantitePanier    = document.getElementById('quantitePanier');
const heurePanier       = document.getElementById('heurePanier');
const photoPanier       = document.getElementById('photoPanier');
const apercuPhoto       = document.getElementById('apercuPhoto');
const textePhoto        = document.getElementById('textePhoto');
const boutonEnvoyer     = document.getElementById('boutonEnvoyer');
const boutonAnnuler     = document.getElementById('boutonAnnuler');
const messagePanier     = document.getElementById('messagePanier');
const messageListe      = document.getElementById('messageListe');
const listePaniers      = document.getElementById('listePaniers');
const boutonDeconnexion = document.getElementById('boutonDeconnexion');

// ===== ÉTAT ==========================================================
let utilisateur = null;        // le commerçant connecté
let commerce = null;           // le commerce du commerçant connecté
let panierEnEdition = null;    // le panier en cours de modification (ou null)

// ===== OUTILS ========================================================
// Donnees renvoie { data, error } : on lance l'erreur, ou "refus" si la
// base n'a touché aucune ligne (policy RLS), sinon on rend data.
function lireResultat(resultat, refus) {
    if (resultat.error) throw resultat.error;
    if (refus && resultat.data.length === 0) throw new Error(refus);
    return resultat.data;
}

function afficher(element, texte, estErreur = false) {
    element.textContent = texte;
    element.className = estErreur ? 'message-erreur' : 'message-succes';
}

function formaterHeure(heure) {
    // Postgres renvoie "17:30:00" : on garde "17:30"
    return heure ? String(heure).slice(0, 5) : '';
}

// ===== CONNEXION =====================================================
async function verifierSession() {
    const { data, error } = await client.auth.getUser();
    if (error || !data || !data.user) {
        window.location.href = PAGE_CONNEXION;
        return null;
    }
    return data.user;
}

boutonDeconnexion.addEventListener('click', async () => {
    await client.auth.signOut();
    window.location.href = PAGE_CONNEXION;
});

client.auth.onAuthStateChange((evenement) => {
    if (evenement === 'SIGNED_OUT') {
        window.location.href = PAGE_CONNEXION;
    }
});

// ===== PHOTO (prise avec la caméra ou choisie) ==========
function montrerApercu(adresse) {
    if (adresse) {
        apercuPhoto.src = adresse;
        apercuPhoto.hidden = false;
    } else {
        apercuPhoto.hidden = true;
        apercuPhoto.removeAttribute('src');
    }
}

apercuPhoto.addEventListener('error', () => { apercuPhoto.hidden = true; });

// Photo prise ou choisie : on vérifie, puis on montre un aperçu avant l'envoi
photoPanier.addEventListener('change', () => {
    const fichier = photoPanier.files[0];
    if (!fichier) return;
    if (!fichier.type.startsWith('image/')) {
        afficher(messagePanier, 'Le fichier doit être une image.', true);
        photoPanier.value = '';
        return;
    }
    if (fichier.size > 5 * 1024 * 1024) {
        afficher(messagePanier, 'La photo est trop lourde (5 Mo maximum).', true);
        photoPanier.value = '';
        return;
    }
    montrerApercu(URL.createObjectURL(fichier));
    textePhoto.textContent = 'Changer la photo';
});
// ===== FORMULAIRE ====================================================
function lireChampsFormulaire() {
    const nom      = nomPanier.value.trim();
    const prix     = Number.parseFloat(prixPanier.value);
    const quantite = Number.parseInt(quantitePanier.value, 10);
    const heure    = heurePanier.value;
    const ancienTexte = ancienPrixPanier.value.trim();

    if (!nom) throw new Error('Le nom est obligatoire.');
    if (!Number.isFinite(prix) || prix < 0) throw new Error('Le prix doit être un nombre positif ou nul.');
    if (!Number.isInteger(quantite) || quantite < 0) throw new Error('La quantité doit être un entier positif ou nul.');
    if (!heure) throw new Error("L'heure de ramassage est obligatoire.");

    let ancien_prix = null;
    if (ancienTexte !== '') {
        ancien_prix = Number.parseFloat(ancienTexte);
        if (!Number.isFinite(ancien_prix) || ancien_prix <= prix) {
            throw new Error("L'ancien prix doit être supérieur au prix actuel (ou laissé vide).");
        }
    }

        return { nom, prix, ancien_prix, quantite, heure_ramassage: heure };
}

function reinitialiserFormulaire() {
    panierEnEdition = null;
    formPanier.reset();
    idPanier.value = '';
    titreFormulaire.textContent = 'Ajouter un panier';
    boutonEnvoyer.textContent = 'Ajouter le panier';
    boutonAnnuler.hidden = true;
    montrerApercu('');
    textePhoto.textContent = 'Prendre une photo de votre panier';
}

function commencerModification(panier) {
    panierEnEdition = panier;
    idPanier.value = panier.id;
    nomPanier.value = panier.nom;
    prixPanier.value = panier.prix;
    ancienPrixPanier.value = panier.ancien_prix ?? '';
    quantitePanier.value = panier.quantite;
    heurePanier.value = formaterHeure(panier.heure_ramassage);
    photoPanier.value = '';   // un champ fichier ne peut pas être pré-rempli
    textePhoto.textContent = panier.photo ? 'Changer la photo' : 'Prendre une photo';
    montrerApercu(panier.photo);

    titreFormulaire.textContent = 'Modifier le panier';
    boutonEnvoyer.textContent = 'Enregistrer les modifications';
    boutonAnnuler.hidden = false;
    messagePanier.textContent = '';
    sectionFormulaire.scrollIntoView({ behavior: 'smooth' });
}

boutonAnnuler.addEventListener('click', () => {
    reinitialiserFormulaire();
    messagePanier.textContent = '';
});

formPanier.addEventListener('submit', async (evenement) => {
    evenement.preventDefault();
    boutonEnvoyer.disabled = true;
    afficher(messagePanier, 'Enregistrement en cours…');

    try {
        const champs = lireChampsFormulaire();

        
        // Une nouvelle photo a été prise : on l'envoie d'abord, puis on garde son URL
        const fichier = photoPanier.files[0];
        if (fichier) {
            champs.photo = lireResultat(await Donnees.envoyerPhoto(utilisateur.id, fichier));
        }
        if (panierEnEdition) {
            lireResultat(await Donnees.modifierPanier(panierEnEdition.id, champs),
                'Modification refusée : ce panier ne vous appartient pas.');
            afficher(messagePanier, 'Panier modifié.');
        } else {
            lireResultat(await Donnees.ajouterPanier({ ...champs, commerce: commerce.id }));
            afficher(messagePanier, 'Panier ajouté.');
        }

        const message = messagePanier.textContent;
        reinitialiserFormulaire();
        await chargerPaniers();
        afficher(messagePanier, message);
    } catch (erreur) {
        afficher(messagePanier, erreur.message || 'Une erreur est survenue.', true);
    } finally {
        boutonEnvoyer.disabled = false;
    }
});

// ===== LISTE DES PANIERS =============================================
async function chargerPaniers() {
    let paniers;
    try {
        paniers = lireResultat(await Donnees.lirePaniersDuCommerce(commerce.id));
    } catch (erreur) {
        afficher(messageListe, 'Impossible de charger vos paniers : ' + erreur.message, true);
        return;
    }

    listePaniers.replaceChildren();
    if (paniers.length === 0) {
        afficher(messageListe, "Vous n'avez aucun panier pour le moment.");
        return;
    }
    messageListe.textContent = '';
    paniers.forEach((panier) => listePaniers.appendChild(creerElementPanier(panier)));
}

function creerElementPanier(panier) {
    const li = document.createElement('li');
    li.className = 'panier';
    li.dataset.id = panier.id;

    if (panier.photo) {
        const img = document.createElement('img');
        img.className = 'panier-photo';
        img.src = panier.photo;
        img.alt = 'Photo du panier ' + panier.nom;
        img.addEventListener('error', () => img.remove());
        li.appendChild(img);
    }

    const titre = document.createElement('h3');
    titre.textContent = panier.nom;

    const details = document.createElement('p');
    let texte = `${Number(panier.prix).toFixed(2)} $`;
    if (panier.ancien_prix !== null && panier.ancien_prix !== undefined) {
        texte += ` (au lieu de ${Number(panier.ancien_prix).toFixed(2)} $)`;
    }
    texte += ` · Ramassage à ${formaterHeure(panier.heure_ramassage)}`;
    details.textContent = texte;

    // Mise à jour rapide de la quantité
    const blocQuantite = document.createElement('div');
    blocQuantite.className = 'panier-quantite';
    const etiquette = document.createElement('label');
    etiquette.textContent = 'Quantité disponible ';
    const champQuantite = document.createElement('input');
    champQuantite.type = 'number';
    champQuantite.min = '0';
    champQuantite.step = '1';
    champQuantite.value = panier.quantite;
    champQuantite.id = 'quantite-' + panier.id;
    etiquette.htmlFor = champQuantite.id;
    const boutonQuantite = document.createElement('button');
    boutonQuantite.type = 'button';
    boutonQuantite.textContent = 'Mettre à jour';
    boutonQuantite.addEventListener('click', () => mettreAJourQuantite(panier, champQuantite.value));
    blocQuantite.append(etiquette, champQuantite, boutonQuantite);

    // Boutons d'action
    const actions = document.createElement('div');
    actions.className = 'panier-actions';
    const boutonModifier = document.createElement('button');
    boutonModifier.type = 'button';
    boutonModifier.textContent = 'Modifier';
    boutonModifier.addEventListener('click', () => commencerModification(panier));
    const boutonRetirer = document.createElement('button');
    boutonRetirer.type = 'button';
    boutonRetirer.textContent = 'Retirer';
    boutonRetirer.addEventListener('click', () => retirerPanier(panier));
    actions.append(boutonModifier, boutonRetirer);

    li.append(titre, details, blocQuantite, actions);
    return li;
}

async function mettreAJourQuantite(panier, valeur) {
    const quantite = Number.parseInt(valeur, 10);
    if (!Number.isInteger(quantite) || quantite < 0) {
        afficher(messageListe, 'La quantité doit être un entier positif ou nul.', true);
        return;
    }
    try {
        lireResultat(await Donnees.modifierPanier(panier.id, { quantite }),
            'Modification refusée : ce panier ne vous appartient pas.');
        await chargerPaniers();
        afficher(messageListe, 'Quantité mise à jour.');
    } catch (erreur) {
        afficher(messageListe, 'Erreur : ' + erreur.message, true);
    }
}

async function retirerPanier(panier) {
    if (!confirm(`Retirer le panier « ${panier.nom} » ?`)) return;
    try {
        lireResultat(await Donnees.supprimerPanier(panier.id),
            'Suppression refusée : ce panier ne vous appartient pas.');
        if (panierEnEdition && panierEnEdition.id === panier.id) reinitialiserFormulaire();
        await chargerPaniers();
        afficher(messageListe, 'Panier retiré.');
    } catch (erreur) {
        afficher(messageListe, 'Erreur : ' + erreur.message, true);
    }
}

// ===== CRÉATION DU COMMERCE (premier passage) =======================
function afficherEspaceComplet() {
    sectionCommerce.hidden = true;
    sectionFormulaire.hidden = false;
    sectionListe.hidden = false;
    // Le titre de la page devient le nom du commerce du compte connecté
    titreEspace.textContent = commerce.nom;
    document.title = 'ZeroPerte – ' + commerce.nom;
}
// Transforme une adresse en coordonnées (latitude, longitude) avec Nominatim (OpenStreetMap).
// Renvoie null si l'adresse est introuvable : le commerce est quand même créé.
async function trouverCoordonnees(adresse, ville) {
    const texte = adresse + ', ' + ville + ', Québec, Canada';
    const url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ca&q='
              + encodeURIComponent(texte);
    try {
        const reponse = await fetch(url, { headers: { 'Accept-Language': 'fr' } });
        if (!reponse.ok) return null;
        const resultats = await reponse.json();
        if (resultats.length === 0) return null;
        return { latitude: Number(resultats[0].lat), longitude: Number(resultats[0].lon) };
    } catch {
        return null;
    }
}
formCommerce.addEventListener('submit', async (evenement) => {
    evenement.preventDefault();
    boutonCommerce.disabled = true;
    afficher(messageCommerce, 'Création en cours…');
    try {
        const champs = {
            nom: commerceNom.value.trim(),
            type: commerceType.value.trim(),
            ville: commerceVille.value.trim(),
            adresse: commerceAdresse.value.trim()
        };

        // Position sur la carte, trouvée à partir de l'adresse
        const position = await trouverCoordonnees(champs.adresse, champs.ville);
        if (position) {
            champs.latitude = position.latitude;
            champs.longitude = position.longitude;
        }

        const lignes = lireResultat(await Donnees.creerCommerce(utilisateur.id, champs));
        commerce = lignes[0];
        afficherEspaceComplet();
        await chargerPaniers();
    } catch (erreur) {
        afficher(messageCommerce, erreur.message || 'Une erreur est survenue.', true);
    } finally {
        boutonCommerce.disabled = false;
    }
});

// ===== DÉMARRAGE =====================================================
async function demarrer() {
    espace.hidden = true;                 // caché tant que la connexion n'est pas vérifiée
    utilisateur = await verifierSession();
    if (!utilisateur) return;

    try {
        commerce = lireResultat(await Donnees.lireCommerceDe(utilisateur.id))[0] || null;
    } catch (erreur) {
        espace.hidden = false;
        sectionFormulaire.hidden = true;
        afficher(messageListe, 'Erreur : ' + erreur.message, true);
        return;
    }

    espace.hidden = false;
    if (!commerce) {
        // Premier passage : il faut d'abord créer le commerce
        sectionCommerce.hidden = false;
        sectionFormulaire.hidden = true;
        sectionListe.hidden = true;
        return;
    }
    afficherEspaceComplet();
    await chargerPaniers();
}

demarrer();