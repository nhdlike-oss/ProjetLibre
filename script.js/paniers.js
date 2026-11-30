// Logique de la page Paniers : affichage des cartes, recherche, filtres.
// Les données viennent de Donnees.lirePaniers() (data.js).

let tousLesPaniers = [];
let typeChoisi = "";

const champRecherche = document.getElementById("recherche");
const boutonsFiltre  = document.querySelectorAll("#filtres button");
const liste          = document.getElementById("liste-paniers");
const messageVide    = document.getElementById("aucun-panier");
