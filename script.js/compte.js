async function verifierConnexion() {
    const resultat = await client.auth.getSession();

    if (!resultat.data.session) {
        window.location.href = "connexion_commercant.html";
    }
}

verifierConnexion();
const boutonDeconnexion = document.getElementById("boutonDeconnexion");
const boutonSupprimer = document.getElementById("boutonSupprimer");

if (boutonDeconnexion) {
    boutonDeconnexion.addEventListener("click", async function () {
        await client.auth.signOut();
        window.location.href = "../index.html";
    });
}

if (boutonSupprimer) {
    boutonSupprimer.addEventListener("click", async function () {
        const sur = confirm("Supprimer ton compte ? Cette action est définitive.");
        if (!sur) {
            return;
        }

        const resultat = await client.rpc("supprimer_mon_compte");

        if (resultat.error) {
            alert("Impossible de supprimer le compte.");
            return;
        }

        await client.auth.signOut();
        window.location.href = "../index.html";
    });
}