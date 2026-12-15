// Les erreurs du Domain : chacune nomme une règle de la Bourse aux épaves qui vient d'être refusée.
// Elles ne connaissent ni HTTP ni la base : c'est l'adapter HTTP (S3) qui choisira leur code de statut.

export class ErreurDuDomaine extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class MontantDeCreditsInvalide extends ErreurDuDomaine {
  constructor(montant: number) {
    super(`Un montant de Crédits est un entier positif ou nul (reçu : ${montant})`);
  }
}

export class TauxDeTaxeInvalide extends ErreurDuDomaine {
  constructor(taux: number) {
    super(`Le taux de la Taxe de Bourse est un pourcentage entier de 0 à 100 (reçu : ${taux})`);
  }
}

export class PrixInvalide extends ErreurDuDomaine {
  constructor(montant: number) {
    super(`Le prix d'une Annonce est strictement positif (reçu : ${montant} Crédits)`);
  }
}

export class ObjetDUnAutreJoueur extends ErreurDuDomaine {
  constructor(objetId: string, joueurId: string) {
    super(`L'Objet ${objetId} n'appartient pas au Joueur ${joueurId}`);
  }
}

export class ObjetDejaEnVente extends ErreurDuDomaine {
  constructor(objetId: string) {
    super(`L'Objet ${objetId} a déjà une Annonce active`);
  }
}

export class ObjetPasEnVente extends ErreurDuDomaine {
  constructor(objetId: string) {
    super(`L'Objet ${objetId} n'a aucune Annonce active`);
  }
}

export class AchatDeSaPropreAnnonce extends ErreurDuDomaine {
  constructor(annonceId: string) {
    super(`Un Joueur ne peut pas acheter sa propre Annonce (Annonce ${annonceId})`);
  }
}

export class VenteDUnAutreObjet extends ErreurDuDomaine {
  constructor(objetId: string, venteObjetId: string) {
    super(`La Vente conclue porte sur l'Objet ${venteObjetId}, pas sur l'Objet ${objetId}`);
  }
}
