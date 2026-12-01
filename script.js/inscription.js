const auth = document.getElementById("auth");
const boutonInscrire = document.getElementById("boutonInscrire");
const boutonConnecter = document.getElementById("boutonConnecter");

boutonInscrire.addEventListener("click", function () {
    auth.classList.add("mode-inscription");
});

boutonConnecter.addEventListener("click", function () {
    auth.classList.remove("mode-inscription");
});