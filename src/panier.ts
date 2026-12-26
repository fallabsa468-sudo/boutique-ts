import type { LignePanier, Produit } from "./types";

export interface Resume {
  sousTotal: number;
  remise: number;
  livraison: number;
  total: number;
}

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
    return panier.map((l) =>
      l.produit.id === produit.id ? { ...l, quantite: l.quantite + 1 } : l
    );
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

export const CODE_PROMO = "TERANGA10";
export const SEUIL_LIVRAISON_OFFERTE = 30000;
export const FRAIS_LIVRAISON = 2000;
export const TAUX_REMISE = 0.10;

export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}

export function resumeCommande(panier: LignePanier[], code: string): Resume {
  const sousTotal = panier.reduce((total, ligne) => total + ligne.produit.prix * ligne.quantite, 0);
  const remise = codeValide(code) ? Math.round(sousTotal * TAUX_REMISE) : 0;
  const apresRemise = sousTotal - remise;

  let livraison = 0;
  if (panier.length === 0) {
    livraison = 0;
  } else if (apresRemise >= SEUIL_LIVRAISON_OFFERTE) {
    livraison = 0;
  } else {
    livraison = FRAIS_LIVRAISON;
  }

  const total = apresRemise + livraison;
  return { sousTotal, remise, livraison, total };
}