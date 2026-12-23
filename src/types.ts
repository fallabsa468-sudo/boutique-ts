export type Produit = {
  id: number;
  nom: string;
  prix: number;
  categorie: string;
  stock: number;
};

export type LignePanier = {
  produit: Produit;
  quantite: number;
};