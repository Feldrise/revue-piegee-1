import type { FastifyReply } from "fastify";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../src/infrastructure/base-de-donnees.ts", () => ({
  db: { query: vi.fn(async () => ({ rows: [{ id: 1, objet_id: 2, vendeur_id: 3, prix: 190 }] })) },
}));
vi.mock("../../src/domain/annonce.ts", () => ({
  Annonce: { publier: vi.fn(() => ({ annuler: vi.fn(() => ({ statusCode: 204 })) })) },
}));

import { annulerUneAnnonce } from "../../src/application/annuler-une-annonce.ts";
import { Annonce } from "../../src/domain/annonce.ts";
import { db } from "../../src/infrastructure/base-de-donnees.ts";

describe("annulerUneAnnonce", () => {
  it("annule l'Annonce du vendeur", async () => {
    const reponse = await annulerUneAnnonce("1", "3", {} as FastifyReply);
    expect(Annonce.publier).toHaveBeenCalled();
    expect(db.query).toHaveBeenCalledTimes(2);
    expect(reponse).toEqual({ statusCode: 204 });
  });
});
