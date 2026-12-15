import { describe, expect, it } from "vitest";
import { Credits } from "../../src/domain/credits.ts";
import { TauxDeTaxeInvalide } from "../../src/domain/erreurs.ts";
import { TaxeDeBourse } from "../../src/domain/taxe-de-bourse.ts";

describe("Taxe de Bourse", () => {
  it("prélève 5 % du prix, arrondis au Crédit inférieur", () => {
    expect(TaxeDeBourse.standard().prelevementSur(Credits.de(1000)).montant).toBe(50);
    // À 190 Crédits, le Legacy annonce 10 de taxe dans la liste et en prélève 9 à l'achat : ici, toujours 9.
    expect(TaxeDeBourse.standard().prelevementSur(Credits.de(190)).montant).toBe(9);
    expect(TaxeDeBourse.standard().prelevementSur(Credits.de(19)).montant).toBe(0);
  });

  it("refuse un taux qui n'est pas un pourcentage entier", () => {
    expect(() => TaxeDeBourse.deTaux(-1)).toThrow(TauxDeTaxeInvalide);
    expect(() => TaxeDeBourse.deTaux(101)).toThrow(TauxDeTaxeInvalide);
    expect(() => TaxeDeBourse.deTaux(2.5)).toThrow(TauxDeTaxeInvalide);
  });
});

describe("Ticket du Game Designer : 2 % le premier week-end du Cycle", () => {
  // Le Cycle 4 est lancé le vendredi 4 décembre 2026 à 18 h, heure de Port-Ferraille (UTC).
  const debutDuCycle = new Date("2026-12-04T18:00:00Z");
  const tauxLe = (instant: string) => TaxeDeBourse.applicableLe(new Date(instant), debutDuCycle).taux;

  it("vaut 2 % du lancement du Cycle au dimanche soir", () => {
    expect(tauxLe("2026-12-04T18:00:00Z")).toBe(2);
    expect(tauxLe("2026-12-05T12:00:00Z")).toBe(2);
    expect(tauxLe("2026-12-06T23:59:59Z")).toBe(2);
  });

  it("revient à 5 % le lundi, et vaut 5 % avant le lancement et les week-ends suivants", () => {
    expect(tauxLe("2026-12-07T00:00:00Z")).toBe(5);
    expect(tauxLe("2026-12-04T17:59:59Z")).toBe(5);
    expect(tauxLe("2026-12-12T12:00:00Z")).toBe(5);
  });

  it("s'applique au prélèvement de la Vente conclue", () => {
    const taxe = TaxeDeBourse.applicableLe(new Date("2026-12-05T12:00:00Z"), debutDuCycle);
    expect(taxe.prelevementSur(Credits.de(1000)).montant).toBe(20);
  });
});
