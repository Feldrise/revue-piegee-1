import { Credits } from "./credits.ts";
import { TauxDeTaxeInvalide } from "./erreurs.ts";

// Les taux de la Taxe de Bourse, en pour cent. C'est le seul endroit du Service Bourse qui les connaît.
const TAUX_STANDARD = 5;
const TAUX_PREMIER_WEEK_END = 2;

// Value object : la Taxe de Bourse, un pourcentage prélevé sur le prix de chaque Vente conclue.
export class TaxeDeBourse {
  readonly taux: number;

  private constructor(taux: number) {
    this.taux = taux;
  }

  static deTaux(taux: number): TaxeDeBourse {
    if (!Number.isInteger(taux) || taux < 0 || taux > 100) {
      throw new TauxDeTaxeInvalide(taux);
    }
    return new TaxeDeBourse(taux);
  }

  static standard(): TaxeDeBourse {
    return new TaxeDeBourse(TAUX_STANDARD);
  }

  // Ticket du Game Designer (S1) : 2 % pendant le premier week-end du Cycle, du lancement jusqu'au lundi 0 h
  // qui suit (heure de Port-Ferraille, UTC) ; 5 % le reste du temps.
  static applicableLe(instant: Date, debutDuCycle: Date): TaxeDeBourse {
    const premierWeekEnd = instant >= debutDuCycle && instant < finDuPremierWeekEnd(debutDuCycle);
    return new TaxeDeBourse(premierWeekEnd ? TAUX_PREMIER_WEEK_END : TAUX_STANDARD);
  }

  // Le montant prélevé sur un prix, arrondi au Crédit inférieur : l'arrondi joue en faveur du vendeur.
  prelevementSur(prix: Credits): Credits {
    return Credits.de(Math.floor((prix.montant * this.taux) / 100));
  }
}

function finDuPremierWeekEnd(debutDuCycle: Date): Date {
  const joursJusquAuLundi = (8 - debutDuCycle.getUTCDay()) % 7 || 7;
  return new Date(
    Date.UTC(debutDuCycle.getUTCFullYear(), debutDuCycle.getUTCMonth(), debutDuCycle.getUTCDate() + joursJusquAuLundi),
  );
}
