import { describe, expect, it } from "vitest";
import { Annonce } from "../../src/domain/annonce.ts";
import { Credits } from "../../src/domain/credits.ts";
import { AchatDeSaPropreAnnonce, MontantDeCreditsInvalide, PrixInvalide } from "../../src/domain/erreurs.ts";
import { TaxeDeBourse } from "../../src/domain/taxe-de-bourse.ts";

const annonceDeKessa = (prix = 190) =>
  Annonce.publier({ id: "a1", objetId: "o2", vendeurId: "kessa", prix: Credits.de(prix) });

describe("Annonce", () => {
  it("refuse un prix nul ; un prix négatif n'est même pas un montant de Crédits", () => {
    expect(() => annonceDeKessa(0)).toThrow(PrixInvalide);
    expect(() => annonceDeKessa(-500)).toThrow(MontantDeCreditsInvalide);
  });

  it("refuse que le vendeur achète sa propre Annonce", () => {
    expect(() => annonceDeKessa().acheter("kessa", TaxeDeBourse.standard(), new Date())).toThrow(AchatDeSaPropreAnnonce);
  });

  it("conclut la vente : prix, Taxe de Bourse et net vendeur dans l'événement Vente conclue", () => {
    const le = new Date("2026-11-23T15:00:00Z");
    const vente = annonceDeKessa().acheter("zephyr", TaxeDeBourse.standard(), le);
    expect(vente).toMatchObject({ type: "VenteConclue", annonceId: "a1", objetId: "o2", vendeurId: "kessa", acheteurId: "zephyr", concluLe: le });
    expect([vente.prix.montant, vente.taxe.montant, vente.netVendeur.montant]).toEqual([190, 9, 181]);
  });

  it("annonce au vendeur exactement ce que la vente lui versera", () => {
    const annonce = annonceDeKessa();
    const taxe = TaxeDeBourse.standard();
    expect(annonce.netVendeur(taxe).egale(annonce.acheter("zephyr", taxe, new Date()).netVendeur)).toBe(true);
  });
});
