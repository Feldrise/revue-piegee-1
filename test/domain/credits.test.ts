import { describe, expect, it } from "vitest";
import { Credits } from "../../src/domain/credits.ts";
import { MontantDeCreditsInvalide } from "../../src/domain/erreurs.ts";

describe("Crédits", () => {
  it("refuse un montant négatif ou non entier", () => {
    expect(() => Credits.de(-500)).toThrow(MontantDeCreditsInvalide);
    expect(() => Credits.de(12.5)).toThrow(MontantDeCreditsInvalide);
    expect(() => Credits.de(Number.NaN)).toThrow(MontantDeCreditsInvalide);
  });

  it("se compare par valeur", () => {
    expect(Credits.de(190).egale(Credits.de(190))).toBe(true);
    expect(Credits.de(190).egale(Credits.de(191))).toBe(false);
  });

  it("s'additionne et se soustrait sans jamais devenir négatif", () => {
    expect(Credits.de(190).plus(Credits.de(10)).montant).toBe(200);
    expect(Credits.de(190).moins(Credits.de(9)).montant).toBe(181);
    expect(() => Credits.de(9).moins(Credits.de(190))).toThrow(MontantDeCreditsInvalide);
  });

  it("est immuable : une opération rend un nouveau montant", () => {
    const solde = Credits.de(100);
    solde.plus(Credits.de(50));
    expect(solde.montant).toBe(100);
  });
});
