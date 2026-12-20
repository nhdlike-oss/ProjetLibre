# Projet libre du cours **8WEB101 - Conception et programmation de sites Web** (UQAC).

ZeroPerte

Site Web anti-gaspillage alimentaire pour le Saguenay–Lac-Saint-Jean. Des commerces y publient leurs invendus sous forme de paniers surprise à prix réduit, et les gens peuvent les trouver, les voir sur une carte et les mettre en favoris.
Site Web en ligen: ZeroPerte https://nhdlike-oss.github.io/ProjetLibre/



## Ojectif
Réduire le gaspillage alimentaire tout en permettant aux habitants d’accéder à des produits alimentaires à prix abordable grâce à une plateforme simple, rapide et accessible sur ordinateur comme sur téléphone.


## Équipe
 Membre|Rôle principal
 
* Nene Hassy Diallo	Page d'accueil, carte interactive (Leaflet), connexion et authentification pour    la page connexion (Supabase)
* Suzie Valentin	Base de données/ JavaScript de panier , favoris et espace commerçant 
* Hassane Moussa Traore	 | espace commercant
* Evodie Gaspard |	lire les paniers , filtre par type de commerce ,barre de recherche par nom de panier , favoris des paniers .
* Tout l'équipe | adaptabilité sur téléphone et tablette .


## Public visé
Clients : personnes qui cherchent des paniers à prix réduit près de chez elles.
Commerçants : boulangeries, cafés, restaurants et dépanneurs qui veulent écouler leurs invendus.

## Technologies explorées
- **Supabase** (https://supabase.com/) : base de données PostgreSQL, authentification avec rôles et sécurité RLS (Row Level Security)
- **Leaflet** (https://leafletjs.com/) : cartes interactives
- HTML
- CSS
-  JavaScript
-  Git/GitHub

## Fonctionnalités Principales 
*Inscription et connexion réinitialisation du mot de passe et déconnexion
* Publication d'un article avec photo, titre et prix (commerçant)
* Modification et suppression de ses propres articles (commerçant)
* Liste des articles publiés (client)
* Affichage horodaté des articles avec recherche et filtres
* Site utilisable sur téléphone

### Fonctionnalités secondaires

* Carte Leaflet avec un marqueur par commerce ; un clic ouvre la fiche du commerce
* Liste des commerces sous la carte, filtrée par la barre de recherche
* Suggestions de recherche sous la barre de recherche
* Lien entre les paniers et la carte (depuis un panier, ouvrir son commerce sur la carte)
* Favoris (enregistrés dans le navigateur)
* Page de profil du commerce
* Bouton "Y aller" qui ouvre l'itinéraire vers le commerce dans Google Maps 


##  Structure du projet

```

ProjetLibre/
├── index.html            Page d'accueil (recherche, carte, liste des commerces)
├── accuiel.css            Styles de la page d'accueil et les autres pages de  style ()
├── html/                 Autres pages (paniers, favoris, connexion, espace commerçant)
├── script.js/
│   ├── supabaseClient.js Connexion à Supabase
│   ├── data.js           Accès aux données (objet Donnees)
│   ├── carte.js          Carte Leaflet, liste des commerces, recherche
│   ├── paniers.js        Page des paniers
│   └── favoris.js
│   └── espace_commercant.js
│   └── modifier_changer_mdp.js
│   └── espace_commercant.js
│   └── inscription.js
│   └── nouveau_mdp.js
├── images/               Logo, bannière, code QR
└── outils/               Outils (génération du code QR)
│── librerie              pour les outils de la carte leaflet 

```

## Limites connues
* La carte dépend des tuiles d'OpenStreetMap, qui peuvent être bloquées selon le contexte.
* Les favoris sont propres au navigateur (non synchronisés entre appareils).

 ## 
 Pistes d'amélioration

* Réservation de paniers en ligne
* Notifications pour les nouveaux paniers

## Code QR

Un code QR du site est disponible dans images/qr-zeroperte.png. Il a été généré avec le script outils/generer_qr.py (bibliothèque Python qrcode).
