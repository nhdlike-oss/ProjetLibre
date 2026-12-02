const formNouveauMdp = document.getElementById("formNouveauMdp");
const nouveauMdp = document.getElementById("nouveauMdp");
const confirmMdp = document.getElementById("confirmMdp");
const message = document.getElementById("message");
formNouveauMdp.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (nouveauMdp.value !== confirmMdp.value) {
        message.textContent = "Les mots de passe ne correspondent pas.";
        message.className="erreur";
        message.hidden = false;
        return;
    }

    await client.auth.updateUser({ password: nouveauMdp.value });

    message.textContent = "Mot de passe modifié avec succès !";
    message.hidden = false;
});