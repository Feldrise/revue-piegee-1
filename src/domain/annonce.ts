import type { FastifyReply } from "fastify";
import type { Credits } from "./credits.ts";
import { AchatDeSaPropreAnnonce, PrixInvalide } from "./erreurs.ts";
import type { AnnonceId, JoueurId, ObjetId } from "./identifiants.ts";
import type { TaxeDeBourse } from "./taxe-de-bourse.ts";
import type { VenteConclue } from "./vente-conclue.ts";

// Entité : la mise en vente d'un Objet sur la Bourse aux épaves, à prix fixe. Elle a une identité,
// et elle protège ses règles : on ne peut pas construire une Annonce qui les viole.
export class Annonce {
  readonly id: AnnonceId;
  readonly objetId: ObjetId;
  readonly vendeurId: JoueurId;
  readonly prix: Credits;

  private constructor(id: AnnonceId, objetId: ObjetId, vendeurId: JoueurId, prix: Credits) {
    this.id = id;
    this.objetId = objetId;
    this.vendeurId = vendeurId;
    this.prix = prix;
  }

  // Appelée par Objet.mettreEnVente, qui vérifie d'abord le vendeur et l'Annonce active.
  static publier(props: { id: AnnonceId; objetId: ObjetId; vendeurId: JoueurId; prix: Credits }): Annonce {
    if (props.prix.estNul()) {
      throw new PrixInvalide(props.prix.montant);
    }
    return new Annonce(props.id, props.objetId, props.vendeurId, props.prix);
  }

  // Ce que touchera le vendeur : le même calcul que la vente, donc le même arrondi.
  netVendeur(taxe: TaxeDeBourse): Credits {
    return this.prix.moins(taxe.prelevementSur(this.prix));
  }

  acheter(acheteurId: JoueurId, taxe: TaxeDeBourse, le: Date): VenteConclue {
    if (acheteurId === this.vendeurId) {
      throw new AchatDeSaPropreAnnonce(this.id);
    }
    const prelevement = taxe.prelevementSur(this.prix);
    return {
      type: "VenteConclue",
      annonceId: this.id,
      objetId: this.objetId,
      vendeurId: this.vendeurId,
      acheteurId,
      prix: this.prix,
      taxe: prelevement,
      netVendeur: this.prix.moins(prelevement),
      concluLe: le,
    };
  }

  // Annulation par le vendeur : 204 si c'est bien lui, 403 sinon.
  annuler(demandeurId: JoueurId, reply: FastifyReply): FastifyReply {
    if (demandeurId !== this.vendeurId) {
      return reply.code(403).send({ erreur: "Seul le vendeur peut annuler son Annonce" });
    }
    return reply.code(204).send();
  }
}
