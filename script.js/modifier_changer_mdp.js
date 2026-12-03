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

// Fermer avec le bouton croix 
fermerPopup.addEventListener("click", function () {
    popup.close();
});

// Quand on envoie le formulaire : envoyer le lien et afficher le message
formOublie.addEventListener("submit", async function (e) {
    e.preventDefault();

    const courriel = formOublie.querySelector('input[type="email"]').value;

    await client.auth.resetPasswordForEmail(courriel, {
        redirectTo: "https://nhdlike-oss.github.io/ProjetLibre/html/modifier_changer_mdp.html"
    });

    messageOublie.hidden = false;
});