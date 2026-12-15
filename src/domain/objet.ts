import { Annonce } from "./annonce.ts";
import type { Credits } from "./credits.ts";
import { ObjetDejaEnVente, ObjetDUnAutreJoueur, ObjetPasEnVente, VenteDUnAutreObjet } from "./erreurs.ts";
import type { AnnonceId, JoueurId, ObjetId } from "./identifiants.ts";
import type { VenteConclue } from "./vente-conclue.ts";

// Entité : un exemplaire unique de butin. C'est lui qui sait s'il a déjà une Annonce active :
// la règle « une seule Annonce active par Objet » vit donc ici, et une Annonce ne naît que par lui.
export class Objet {
  readonly id: ObjetId;
  readonly nom: string;
  #proprietaireId: JoueurId;
  #annonceActive: AnnonceId | null;

  constructor(props: { id: ObjetId; nom: string; proprietaireId: JoueurId; annonceActive?: AnnonceId | null }) {
    this.id = props.id;
    this.nom = props.nom;
    this.#proprietaireId = props.proprietaireId;
    this.#annonceActive = props.annonceActive ?? null;
  }

  get proprietaireId(): JoueurId {
    return this.#proprietaireId;
  }

  get annonceActive(): AnnonceId | null {
    return this.#annonceActive;
  }

  mettreEnVente(props: { annonceId: AnnonceId; vendeurId: JoueurId; prix: Credits }): Annonce {
    if (props.vendeurId !== this.#proprietaireId) {
      throw new ObjetDUnAutreJoueur(this.id, props.vendeurId);
    }
    if (this.#annonceActive !== null) {
      throw new ObjetDejaEnVente(this.id);
    }
    const annonce = Annonce.publier({ id: props.annonceId, objetId: this.id, vendeurId: props.vendeurId, prix: props.prix });
    this.#annonceActive = annonce.id;
    return annonce;
  }

  retirerDeLaVente(): void {
    if (this.#annonceActive === null) {
      throw new ObjetPasEnVente(this.id);
    }
    this.#annonceActive = null;
  }

  // Après une Vente conclue, l'Objet change de propriétaire et n'est plus en vente.
  ceder(vente: VenteConclue): void {
    if (vente.objetId !== this.id) {
      throw new VenteDUnAutreObjet(this.id, vente.objetId);
    }
    this.#proprietaireId = vente.acheteurId;
    this.#annonceActive = null;
  }
}
