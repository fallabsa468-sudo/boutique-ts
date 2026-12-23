import type { LignePanier, Produit } from "./types";

// Combien de ce produit est déjà dans le panier ?
export function quantiteDans(panier: LignePanier[], idProduit: number): number {
  const ligne = panier.find((l) => l.produit.id === idProduit);
  return ligne ? ligne.quantite : 0;
}

// Ajouter, mais en respectant le stock
export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  const dejaDansPanier = quantiteDans(panier, produit.id);

  // Si déjà atteint le stock, on ne change rien
  if (dejaDansPanier >= produit.stock) {
    return panier;
  }

  const ligne = panier.find((l) => l.produit.id === produit.id);
  if (ligne) {
    ligne.quantite += 1;
    return [...panier];
  }

  return [...panier, { produit, quantite: 1 }];
}