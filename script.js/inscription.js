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
        messageInscription.textContent = "Compte créé avec !.";
        formInscription.reset();
    }
});