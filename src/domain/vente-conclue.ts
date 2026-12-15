import type { Credits } from "./credits.ts";
import type { AnnonceId, JoueurId, ObjetId } from "./identifiants.ts";

// Événement de domaine : une Annonce a été achetée. Il dit ce qui s'est passé, au passé, et ne change plus.
// En S5, c'est lui que le Service Bourse publie et que le Service Inventaire consomme.
export type VenteConclue = Readonly<{
  type: "VenteConclue";
  annonceId: AnnonceId;
  objetId: ObjetId;
  vendeurId: JoueurId;
  acheteurId: JoueurId;
  prix: Credits;
  taxe: Credits;
  netVendeur: Credits;
  concluLe: Date;
}>;
