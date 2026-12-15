import type { FastifyReply } from "fastify";
import { Annonce } from "../domain/annonce.ts";
import { Credits } from "../domain/credits.ts";
import { db } from "../infrastructure/base-de-donnees.ts";

// Use case « Annuler une Annonce » : le vendeur retire son Annonce de la Bourse aux épaves.
export async function annulerUneAnnonce(annonceId: string, demandeurId: string, reply: FastifyReply): Promise<FastifyReply> {
  const { rows } = await db.query("SELECT * FROM annonce WHERE id = $1 AND statut = 'active'", [annonceId]);
  if (rows.length === 0) {
    return reply.code(404).send({ erreur: "Annonce introuvable" });
  }
  const annonce = Annonce.publier({
    id: String(rows[0].id),
    objetId: String(rows[0].objet_id),
    vendeurId: String(rows[0].vendeur_id),
    prix: Credits.de(rows[0].prix),
  });
  const reponse = annonce.annuler(demandeurId, reply);
  if (reponse.statusCode === 204) {
    await db.query("UPDATE annonce SET statut = 'retiree' WHERE id = $1", [annonceId]);
  }
  return reponse;
}
