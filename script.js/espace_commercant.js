/* ====================================================================
   espace_commercant.js : espace commerçant de ZeroPerdu
   - vérifie la connexion
   - ajoute, modifie, met à jour la quantité et retire des paniers
   - envoie la photo vers Supabase Storage
   ==================================================================== */

// ===== RÉGLAGES (à adapter si besoin) ================================
const db = supabaseClient;                     // <-- nom du client créé dans supabaseClient.js
const TABLE_PANIERS = 'paniers';
const BUCKET_PHOTOS = 'paniers-photos';
const PAGE_CONNEXION = 'connexion_commercant.html';
const TAILLE_MAX_PHOTO = 10 * 1024 * 1024;     // 10 Mo

// ===== ÉLÉMENTS DE LA PAGE ===========================================
const espace            = document.getElementById('espace');
const sectionFormulaire = document.getElementById('sectionFormulaire');
const titreFormulaire   = document.getElementById('titreFormulaire');
const formPanier        = document.getElementById('formPanier');
const idPanier          = document.getElementById('idPanier');
const nomPanier         = document.getElementById('nomPanier');
const prixPanier        = document.getElementById('prixPanier');
const quantitePanier    = document.getElementById('quantitePanier');
const heurePanier       = document.getElementById('heurePanier');
const photoPanier       = document.getElementById('photoPanier');
const apercuPhoto       = document.getElementById('apercuPhoto');
const boutonEnvoyer     = document.getElementById('boutonEnvoyer');
const boutonAnnuler     = document.getElementById('boutonAnnuler');
const messagePanier     = document.getElementById('messagePanier');
const messageListe      = document.getElementById('messageListe');
const listePaniers      = document.getElementById('listePaniers');
const boutonDeconnexion = document.getElementById('boutonDeconnexion');

// ===== ÉTAT ==========================================================
let utilisateur = null;        // le commerçant connecté
let panierEnEdition = null;    // le panier en cours de modification (ou null)

// ===== OUTILS ========================================================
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
    const { data, error } = await db.auth.getUser();
    if (error || !data || !data.user) {
        window.location.href = PAGE_CONNEXION;
        return null;
    }
    return data.user;
}

boutonDeconnexion.addEventListener('click', async () => {
    await db.auth.signOut();
    window.location.href = PAGE_CONNEXION;
});

db.auth.onAuthStateChange((evenement) => {
    if (evenement === 'SIGNED_OUT') {
        window.location.href = PAGE_CONNEXION;
    }
});

// ===== PHOTO =========================================================
async function televerserPhoto(fichier) {
    if (!fichier.type.startsWith('image/')) {
        throw new Error('Le fichier choisi doit être une image.');
    }
    if (fichier.size > TAILLE_MAX_PHOTO) {
        throw new Error('La photo est trop lourde (10 Mo maximum).');
    }

    const extension = (fichier.type.split('/')[1] || 'jpg').replace(/[^a-z0-9]/gi, '');
    // Un dossier par commerçant : c'est ce que vérifient les règles de sécurité
    const chemin = `${utilisateur.id}/${Date.now()}.${extension}`;

    const { error } = await db.storage
        .from(BUCKET_PHOTOS)
        .upload(chemin, fichier, { contentType: fichier.type, upsert: false });
    if (error) throw error;

    const { data } = db.storage.from(BUCKET_PHOTOS).getPublicUrl(chemin);
    return data.publicUrl;
}

function cheminDepuisUrl(url) {
    const repere = `/${BUCKET_PHOTOS}/`;
    const position = url.indexOf(repere);
    return position === -1 ? null : decodeURIComponent(url.slice(position + repere.length));
}

async function supprimerPhoto(url) {
    // Nettoyage "au mieux" : une erreur ici ne doit pas bloquer le reste
    if (!url) return;
    const chemin = cheminDepuisUrl(url);
    if (!chemin) return;
    await db.storage.from(BUCKET_PHOTOS).remove([chemin]);
}

function afficherApercuExistant() {
    if (panierEnEdition && panierEnEdition.photo_url) {
        apercuPhoto.src = panierEnEdition.photo_url;
        apercuPhoto.hidden = false;
    } else {
        apercuPhoto.hidden = true;
        apercuPhoto.removeAttribute('src');
    }
}

photoPanier.addEventListener('change', () => {
    const fichier = photoPanier.files[0];
    if (fichier) {
        apercuPhoto.src = URL.createObjectURL(fichier);
        apercuPhoto.hidden = false;
    } else {
        afficherApercuExistant();
    }
});

// ===== FORMULAIRE ====================================================
function lireChampsFormulaire() {
    const nom      = nomPanier.value.trim();
    const prix     = Number.parseFloat(prixPanier.value);
    const quantite = Number.parseInt(quantitePanier.value, 10);
    const heure    = heurePanier.value;

    if (!nom) throw new Error('Le nom est obligatoire.');
    if (!Number.isFinite(prix) || prix < 0) throw new Error('Le prix doit être un nombre positif ou nul.');
    if (!Number.isInteger(quantite) || quantite < 0) throw new Error('La quantité doit être un entier positif ou nul.');
    if (!heure) throw new Error("L'heure de ramassage est obligatoire.");

    return { nom, prix, quantite, heure_ramassage: heure };
}

function reinitialiserFormulaire() {
    panierEnEdition = null;
    formPanier.reset();
    idPanier.value = '';
    titreFormulaire.textContent = 'Ajouter un panier';
    boutonEnvoyer.textContent = 'Ajouter le panier';
    boutonAnnuler.hidden = true;
    afficherApercuExistant();
}

function commencerModification(panier) {
    panierEnEdition = panier;
    idPanier.value = panier.id;
    nomPanier.value = panier.nom;
    prixPanier.value = panier.prix;
    quantitePanier.value = panier.quantite;
    heurePanier.value = formaterHeure(panier.heure_ramassage);
    photoPanier.value = '';

    titreFormulaire.textContent = 'Modifier le panier';
    boutonEnvoyer.textContent = 'Enregistrer les modifications';
    boutonAnnuler.hidden = false;
    messagePanier.textContent = '';
    afficherApercuExistant();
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
        const fichier = photoPanier.files[0];
        const anciennePhoto = panierEnEdition ? panierEnEdition.photo_url : null;

        if (fichier) {
            champs.photo_url = await televerserPhoto(fichier);
        }

        if (panierEnEdition) {
            // .select() renvoie les lignes modifiées : vide = la base a refusé (pas votre panier)
            const { data, error } = await db.from(TABLE_PANIERS)
                .update(champs)
                .eq('id', panierEnEdition.id)
                .eq('commercant_id', utilisateur.id)
                .select();
            if (error) throw error;
            if (!data || data.length === 0) {
                throw new Error("Modification refusée : ce panier ne vous appartient pas.");
            }
            if (fichier) await supprimerPhoto(anciennePhoto);
            afficher(messagePanier, 'Panier modifié.');
        } else {
            champs.commercant_id = utilisateur.id;
            const { error } = await db.from(TABLE_PANIERS).insert(champs);
            if (error) throw error;
            afficher(messagePanier, 'Panier ajouté.');
        }

        reinitialiserFormulaire();
        await chargerPaniers();
    } catch (erreur) {
        afficher(messagePanier, erreur.message || 'Une erreur est survenue.', true);
    } finally {
        boutonEnvoyer.disabled = false;
    }
});

// ===== LISTE DES PANIERS =============================================
async function chargerPaniers() {
    const { data, error } = await db.from(TABLE_PANIERS)
        .select('*')
        .eq('commercant_id', utilisateur.id)
        .order('created_at', { ascending: false });

    if (error) {
        afficher(messageListe, 'Impossible de charger vos paniers : ' + error.message, true);
        return;
    }

    listePaniers.replaceChildren();
    if (data.length === 0) {
        afficher(messageListe, "Vous n'avez aucun panier pour le moment.");
        return;
    }
    if (messageListe.className === 'message-erreur') messageListe.textContent = '';

    data.forEach((panier) => listePaniers.appendChild(creerElementPanier(panier)));
}

function creerElementPanier(panier) {
    const li = document.createElement('li');
    li.className = 'panier';
    li.dataset.id = panier.id;

    if (panier.photo_url) {
        const img = document.createElement('img');
        img.className = 'panier-photo';
        img.src = panier.photo_url;
        img.alt = 'Photo du panier ' + panier.nom;
        li.appendChild(img);
    }

    const titre = document.createElement('h3');
    titre.textContent = panier.nom;

    const details = document.createElement('p');
    details.textContent = `${Number(panier.prix).toFixed(2)} $ · Ramassage à ${formaterHeure(panier.heure_ramassage)}`;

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

    const { data, error } = await db.from(TABLE_PANIERS)
        .update({ quantite })
        .eq('id', panier.id)
        .eq('commercant_id', utilisateur.id)
        .select();

    if (error) {
        afficher(messageListe, 'Erreur : ' + error.message, true);
    } else if (!data || data.length === 0) {
        afficher(messageListe, 'Modification refusée : ce panier ne vous appartient pas.', true);
    } else {
        afficher(messageListe, 'Quantité mise à jour.');
        await chargerPaniers();
    }
}

async function retirerPanier(panier) {
    if (!confirm(`Retirer le panier « ${panier.nom} » ?`)) return;

    const { data, error } = await db.from(TABLE_PANIERS)
        .delete()
        .eq('id', panier.id)
        .eq('commercant_id', utilisateur.id)
        .select();

    if (error) {
        afficher(messageListe, 'Erreur : ' + error.message, true);
        return;
    }
    if (!data || data.length === 0) {
        afficher(messageListe, 'Suppression refusée : ce panier ne vous appartient pas.', true);
        return;
    }

    await supprimerPhoto(panier.photo_url);
    if (panierEnEdition && panierEnEdition.id === panier.id) reinitialiserFormulaire();
    await chargerPaniers();
    afficher(messageListe, 'Panier retiré.');
}

// ===== DÉMARRAGE =====================================================
async function demarrer() {
    espace.hidden = true;                 // caché tant que la connexion n'est pas vérifiée
    utilisateur = await verifierSession();
    if (!utilisateur) return;
    espace.hidden = false;
    await chargerPaniers();
}

demarrer();
