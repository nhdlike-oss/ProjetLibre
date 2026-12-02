const auth = document.getElementById("auth");
const boutonInscrire = document.getElementById("boutonInscrire");
const boutonConnecter = document.getElementById("boutonConnecter");

boutonInscrire.addEventListener("click", function () {
    auth.classList.add("mode-inscription");
});

boutonConnecter.addEventListener("click", function () {
    auth.classList.remove("mode-inscription");
});
const formInscription = document.getElementById("formInscription");
const messageInscription = document.getElementById("messageInscription");

formInscription.addEventListener("submit", async function (e) {
    e.preventDefault();

    const nom = document.getElementById("nom").value;
    const prenom = document.getElementById("prenom").value;
    const courriel = document.getElementById("emailInscription").value;
    const motDePasse = document.getElementById("mdpInscription").value;

    // Envoi à Supabase
    const resultat = await client.auth.signUp({
        email: courriel,
        password: motDePasse,
        options: {
            data: { nom: nom, prenom: prenom }
        }
    });

    // Résultat
    if (resultat.error) {
        messageInscription.textContent = "Erreur : " + resultat.error.message;
    } else {
        messageInscription.textContent = "Compte créé avec succes !.";
        formInscription.reset();
    }
});
const formConnexion = document.getElementById("formConnexion");
const messageConnexion = document.getElementById("messageConnexion");


const pageCommercant = "espace_commercant.html";

formConnexion.addEventListener("submit", async function (e) {
    e.preventDefault();

    const courriel = document.getElementById("emailConnexion").value;
    const motDePasse = document.getElementById("mdpConnexion").value;

    const resultat = await client.auth.signInWithPassword({
        email: courriel,
        password: motDePasse
    });

    if (resultat.error) {
        messageConnexion.textContent = "Courriel ou mot de passe incorrect.";
    } else {
        window.location.href = pageCommercant;
    }
});