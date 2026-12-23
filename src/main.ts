import { CATALOGUE } from "./catalogue";
import { ajouterAuPanier, changerQuantite, quantiteDans } from "./panier";
import { trierProduits, estTri } from "./outil";
import type { LignePanier, Tri } from "./types";

let panier: LignePanier[] = [];
let triActuel: Tri = "aucun";

const listeProduits = document.getElementById("liste-produits") as HTMLDivElement;
const listePanier = document.getElementById("liste-panier") as HTMLUListElement;
const compteur = document.getElementById("compteur") as HTMLSpanElement;
const panierVide = document.getElementById("panier-vide") as HTMLParagraphElement;
const viderBouton = document.getElementById("vider-panier") as HTMLButtonElement;
const selectTri = document.getElementById("tri") as HTMLSelectElement;

selectTri.addEventListener("change", () => {
  if (estTri(selectTri.value)) {
    triActuel = selectTri.value;
    afficherProduits();
  }
});

viderBouton.addEventListener("click", () => {
  panier = [];
  afficherPanier();
  afficherProduits();
});

function afficherProduits() {
  listeProduits.innerHTML = "";
  const produitsTries = trierProduits(CATALOGUE, triActuel);
  for (const produit of produitsTries) {
    const deja = quantiteDans(panier, produit.id);
    const reste = produit.stock - deja;

    const div = document.createElement("div");
    
    let texteStock = "";
    let texteBouton = "Ajouter au panier";
    let boutonDesactive = false;

    if (produit.stock === 0) {
      texteStock = "Rupture de stock";
      texteBouton = "Épuisé";
      boutonDesactive = true;
    } else if (reste === 0) {
      texteStock = "Tout le stock est dans votre panier";
      texteBouton = "Stock atteint";
      boutonDesactive = true;
    } else if (reste >= 1 && reste <= 3) {
      texteStock = `Plus que ${reste} disponible(s)`;
    } else {
      texteStock = `En stock : ${reste}`;
    }

    div.innerHTML = `<p>${produit.nom} - ${produit.prix} FCFA</p><p>${texteStock}</p>`;

    const bouton = document.createElement("button");
    bouton.textContent = texteBouton;
    bouton.disabled = boutonDesactive;
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
      afficherProduits();
    });

    div.appendChild(bouton);
    listeProduits.appendChild(div);
  }
}

function afficherPanier() {
  listePanier.innerHTML = "";
  let total = 0;
  for (const ligne of panier) {
    total += ligne.quantite;
    const li = document.createElement("li");

    const nom = document.createElement("span");
    nom.textContent = `${ligne.produit.nom} - ${ligne.produit.prix * ligne.quantite} FCFA `;

    const moins = document.createElement("button");
    moins.textContent = "-";
    moins.addEventListener("click", () => {
      panier = changerQuantite(panier, ligne.produit.id, -1);
      afficherPanier();
      afficherProduits();
    });

    const quantite = document.createElement("span");
    quantite.textContent = ` ${ligne.quantite} `;

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.disabled = ligne.quantite >= ligne.produit.stock;
    plus.addEventListener("click", () => {
      panier = changerQuantite(panier, ligne.produit.id, 1);
      afficherPanier();
      afficherProduits();
    });

    const retirer = document.createElement("button");
    retirer.textContent = "Retirer";
    retirer.addEventListener("click", () => {
      panier = panier.filter((l) => l.produit.id !== ligne.produit.id);
      afficherPanier();
      afficherProduits();
    });

    li.append(nom, moins, quantite, plus, retirer);
    listePanier.appendChild(li);
  }
  compteur.textContent = String(total);
  panierVide.hidden = panier.length !== 0;
  viderBouton.disabled = panier.length === 0;
}
afficherProduits();
afficherPanier();