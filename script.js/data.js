const Donnees = {

  // -- Page Paniers et page Favoris --
  async lirePaniers() {
    return await client
      .from("paniers")
      .select("id, nom, prix, ancien_prix, quantite, heure_ramassage, photo, commerces(id, nom, type, ville, adresse, latitude, longitude)")
      .gt("quantite", 0)
      .order("heure_ramassage");
  },

  // Page Favoris : seulement les paniers dont l'id est dans la liste
  // enregistrée dans le navigateur (Local.lireFavoris()).
  async lirePaniersParIds(ids) {
    return await client
      .from("paniers")
      .select("id, nom, prix, ancien_prix, quantite, heure_ramassage, photo, commerces(id, nom, type, ville, adresse, latitude, longitude)")
      .in("id", ids);
  },

  // -- Autres fonctions (carte, espace commerçant) : à ajouter ici --

};