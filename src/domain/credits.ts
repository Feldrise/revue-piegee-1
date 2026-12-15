import { MontantDeCreditsInvalide } from "./erreurs.ts";

// Value object : une somme de Crédits, toujours un entier positif ou nul. Immuable, comparé par sa valeur.
export class Credits {
  readonly montant: number;

  private constructor(montant: number) {
    this.montant = montant;
  }

  static de(montant: number): Credits {
    if (!Number.isSafeInteger(montant) || montant < 0) {
      throw new MontantDeCreditsInvalide(montant);
    }
    return new Credits(montant);
  }

  static zero(): Credits {
    return new Credits(0);
  }

  plus(autre: Credits): Credits {
    return Credits.de(this.montant + autre.montant);
  }

  // Refuse un résultat négatif : on ne retire pas plus de Crédits qu'il n'y en a.
  moins(autre: Credits): Credits {
    return Credits.de(this.montant - autre.montant);
  }

  estNul(): boolean {
    return this.montant === 0;
  }

  egale(autre: Credits): boolean {
    return this.montant === autre.montant;
  }

  toString(): string {
    return `${this.montant} Crédits`;
  }
}
