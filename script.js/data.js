const Donnees = {

  // -- Page Paniers et page Favoris --
  // Si Paniers encore disponibles : quantité > 0, ramassage aujourd'hui,
  // et heure de ramassage pas encore passée (heure du visiteur, au Québec).
  async lirePaniers() {
    const maintenant = new Date();
    const aujourdhui = maintenant.toLocaleDateString("en-CA");      // ex. "2026-12-10"
    const heureActuelle = maintenant.toTimeString().slice(0, 5);    // ex. "06:39"

    return await client
      .from("paniers")
      .select("id, nom, prix, ancien_prix, quantite, heure_ramassage, photo, commerces(id, nom, type, ville, adresse, latitude, longitude)")
      .gt("quantite", 0)
      .eq("date_ramassage", aujourdhui)
      .gte("heure_ramassage", heureActuelle)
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

  // -- Espace commerçant --

  // Le commerce du commerçant connecté (data = tableau, vide s'il n'en a pas)
  async lireCommerceDe(idUtilisateur) {
    return await client
      .from("commerces")
      .select("id, nom")
      .eq("proprietaire", idUtilisateur)
      .order("id")
      .limit(1);
  },

  // Crée le commerce du commerçant (la policy impose proprietaire = auth.uid())
  async creerCommerce(idUtilisateur, champs) {
    return await client
      .from("commerces")
      .insert({ ...champs, proprietaire: idUtilisateur })
      .select("id, nom");
  },

  // Tous les paniers d'un commerce, même ceux à quantité 0
  async lirePaniersDuCommerce(idCommerce) {
    return await client
      .from("paniers")
      .select("id, nom, prix, ancien_prix, quantite, heure_ramassage, photo")
      .eq("commerce", idCommerce)
      .order("heure_ramassage");
  },

  async ajouterPanier(champs) {
    return await client.from("paniers").insert(champs);
  },

  // .select() renvoie les lignes touchées : data vide = la policy RLS a refusé
  async modifierPanier(idPanier, champs) {
    return await client.from("paniers").update(champs).eq("id", idPanier).select();
  },

  async supprimerPanier(idPanier) {
    return await client.from("paniers").delete().eq("id", idPanier).select();
  },

  // -- Autres fonctions (carte) : à ajouter ici --


 async lireCommercesCarte() {
    return await client
      .from("commerces")
      .select("*, paniers(*)");
  },

    // Envoie la photo dans le bucket « photos », dans un dossier au nom du commerçant
  async envoyerPhoto(idUtilisateur, fichier) {
    const extension = (fichier.type.split("/")[1] || "jpg").replace(/[^a-z0-9]/gi, "");
    const chemin = idUtilisateur + "/" + Date.now() + "." + extension;

    const { error } = await client.storage
      .from("photos")
      .upload(chemin, fichier, { contentType: fichier.type });
    if (error) return { data: null, error };

    const { data } = client.storage.from("photos").getPublicUrl(chemin);
    return { data: data.publicUrl, error: null };
  },
};

