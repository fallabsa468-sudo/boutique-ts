import type { LignePanier, Produit, Tri } from "./types";

export function estTri(valeur: string): valeur is Tri {
  return valeur === "aucun" || valeur === "prix-croissant" || valeur === "prix-decroissant" || valeur === "nom";
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom));
    case "aucun":
    default:
      return produits;
  }
}

export function panierVersTexte(panier: LignePanier[]): string {
  const lignes = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite,
  }));
  return JSON.stringify(lignes);
}

export function texteVersPanier(
  texte: string | null,
  catalogue: Produit[]
): LignePanier[] {
  if (texte === null) {
    return [];
  }

  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return [];
  }

  if (!Array.isArray(donnees)) {
    return [];
  }

  const panier: LignePanier[] = [];

  for (const ligne of donnees) {
    if (typeof ligne !== "object" || ligne === null) {
      continue;
    }

    const id = (ligne as { id?: unknown }).id;
    const quantite = (ligne as { quantite?: unknown }).quantite;

    if (typeof id !== "number" || !Number.isInteger(id)) {
      continue;
    }
    if (typeof quantite !== "number" || !Number.isInteger(quantite) || quantite <= 0) {
      continue;
    }

    const produit = catalogue.find((p) => p.id === id);
    if (produit === undefined || produit.stock === 0) {
      continue;
    }

    const dejaLa = panier.find((l) => l.produit.id === id);
    const quantiteTotale = (dejaLa?.quantite ?? 0) + quantite;
    const quantiteLimitee = Math.min(quantiteTotale, produit.stock);

    if (dejaLa !== undefined) {
      dejaLa.quantite = quantiteLimitee;
    } else {
      panier.push({ produit: produit, quantite: quantiteLimitee });
    }
  }

  return panier;
}