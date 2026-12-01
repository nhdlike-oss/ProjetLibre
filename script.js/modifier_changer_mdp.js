const popup = document.getElementById("popupOublie");
const lienOublie = document.getElementById("lienOublie");
const fermerPopup = document.getElementById("fermerPopup");
const formOublie = document.getElementById("formOublie");
const messageOublie = document.getElementById("messageOublie");

// Ouvrir le pop-up quand on clique sur le lien
lienOublie.addEventListener("click", function (e) {
    e.preventDefault();
    messageOublie.hidden = true;
    popup.showModal();
});

// Fermer avec le bouton ×
fermerPopup.addEventListener("click", function () {
    popup.close();
});

// Quand on envoie le formulaire : afficher le message
formOublie.addEventListener("submit", function (e) {
    e.preventDefault();
    messageOublie.hidden = false;
});