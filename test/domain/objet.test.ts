import { describe, expect, it } from "vitest";
import { Credits } from "../../src/domain/credits.ts";
import { ObjetDejaEnVente, ObjetDUnAutreJoueur, ObjetPasEnVente, VenteDUnAutreObjet } from "../../src/domain/erreurs.ts";
import { Objet } from "../../src/domain/objet.ts";
import { TaxeDeBourse } from "../../src/domain/taxe-de-bourse.ts";

const pileIsotopique = () => new Objet({ id: "o2", nom: "Pile isotopique", proprietaireId: "kessa" });

describe("Objet", () => {
  it("se met en vente par son propriétaire et garde la trace de son Annonce active", () => {
    const objet = pileIsotopique();
    const annonce = objet.mettreEnVente({ annonceId: "a1", vendeurId: "kessa", prix: Credits.de(300) });
    expect(annonce.objetId).toBe("o2");
    expect(annonce.prix.montant).toBe(300);
    expect(objet.annonceActive).toBe("a1");
  });

  it("refuse d'être mis en vente par un autre Joueur", () => {
    expect(() => pileIsotopique().mettreEnVente({ annonceId: "a1", vendeurId: "zephyr", prix: Credits.de(300) })).toThrow(
      ObjetDUnAutreJoueur,
    );
  });

  it("n'a qu'une seule Annonce active à la fois", () => {
    const objet = pileIsotopique();
    objet.mettreEnVente({ annonceId: "a1", vendeurId: "kessa", prix: Credits.de(300) });
    expect(() => objet.mettreEnVente({ annonceId: "a2", vendeurId: "kessa", prix: Credits.de(250) })).toThrow(ObjetDejaEnVente);
    objet.retirerDeLaVente();
    expect(objet.mettreEnVente({ annonceId: "a2", vendeurId: "kessa", prix: Credits.de(250) }).id).toBe("a2");
  });

  it("ne se retire pas de la vente s'il n'y est pas", () => {
    expect(() => pileIsotopique().retirerDeLaVente()).toThrow(ObjetPasEnVente);
  });

  it("change de propriétaire après une Vente conclue et peut être remis en vente par l'acheteur seul", () => {
    const objet = pileIsotopique();
    const annonce = objet.mettreEnVente({ annonceId: "a1", vendeurId: "kessa", prix: Credits.de(300) });
    objet.ceder(annonce.acheter("zephyr", TaxeDeBourse.standard(), new Date()));
    expect(objet.proprietaireId).toBe("zephyr");
    expect(objet.annonceActive).toBeNull();
    expect(() => objet.mettreEnVente({ annonceId: "a2", vendeurId: "kessa", prix: Credits.de(300) })).toThrow(ObjetDUnAutreJoueur);
    expect(objet.mettreEnVente({ annonceId: "a2", vendeurId: "zephyr", prix: Credits.de(400) }).vendeurId).toBe("zephyr");
  });

  it("refuse une Vente conclue qui porte sur un autre Objet", () => {
    const autre = new Objet({ id: "o9", nom: "Boîte noire", proprietaireId: "lyra" });
    const annonce = autre.mettreEnVente({ annonceId: "a9", vendeurId: "lyra", prix: Credits.de(80) });
    expect(() => pileIsotopique().ceder(annonce.acheter("zephyr", TaxeDeBourse.standard(), new Date()))).toThrow(
      VenteDUnAutreObjet,
    );
  });
});
