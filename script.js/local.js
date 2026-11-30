// Gestion des favoris dans le navigateur (localStorage).

const Local = {

  // Retourne la liste des id favoris (tableau vide s'il n'y en a pas
  // ou si le navigateur bloque le stockage).
  lireFavoris() {
    try {
      return JSON.parse(localStorage.getItem("favoris")) || [];
    } catch {
      return [];
    }
  },

  // Enregistre la liste dans le navigateur.
  sauverFavoris(favoris) {
    try {
      localStorage.setItem("favoris", JSON.stringify(favoris));
    } catch {
      console.warn("Impossible d'enregistrer les favoris dans ce navigateur.");
    }
  },

  // Vrai si le panier est déjà dans les favoris (cœur plein).
  estFavori(id) {
    return this.lireFavoris().includes(id);
  },

  // Utilisé par le cœur : ajoute le panier s'il n'y est pas, le retire s'il y est.
  basculerFavori(id) {
    if (this.estFavori(id)) {
      this.retirerFavori(id);
    } else {
      this.sauverFavoris([...this.lireFavoris(), id]);
    }
  },

  // Utilisé par la page Favoris pour retirer un panier.
  retirerFavori(id) {
    this.sauverFavoris(this.lireFavoris().filter((f) => f !== id));
  },

};