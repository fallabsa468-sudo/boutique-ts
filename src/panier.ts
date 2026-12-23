import type { LignePanier, Produit } from "./types";

export function quantiteDans(panier: LignePanier[], idProduit: number): number {
  const ligne = panier.find((l) => l.produit.id === idProduit);
  return ligne ? ligne.quantite : 0;
}

export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  const dejaDansPanier = quantiteDans(panier, produit.id);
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

export function changerQuantite(panier: LignePanier[], idProduit: number, ecart: number): LignePanier[] {
  return panier
    .map((ligne) => {
      if (ligne.produit.id !== idProduit) {
        return ligne;
      }
      const nouvelleQuantite = Math.min(ligne.quantite + ecart, ligne.produit.stock);
      return { ...ligne, quantite: nouvelleQuantite };
    })
    .filter((ligne) => ligne.quantite > 0);
}