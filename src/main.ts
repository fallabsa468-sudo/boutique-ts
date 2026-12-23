import { CATALOGUE } from "./catalogue";
import type { Produit } from "./types";

let panier: { produit: Produit; quantite: number }[] = [];

const listeProduits = document.getElementById("liste-produits") as HTMLDivElement;
const listePanier = document.getElementById("liste-panier") as HTMLUListElement;
const compteur = document.getElementById("compteur") as HTMLSpanElement;
const panierVide = document.getElementById("panier-vide") as HTMLParagraphElement;
const viderBouton = document.getElementById("vider-panier") as HTMLButtonElement;

function afficherProduits() {
  listeProduits.innerHTML = "";
  for (const produit of CATALOGUE) {
    const div = document.createElement("div");
    div.innerHTML = `<p>${produit.nom} - ${produit.prix} FCFA</p>`;

    const bouton = document.createElement("button");
    bouton.textContent = "Ajouter";
    bouton.addEventListener("click", () => {
      panier.push({ produit, quantite: 1 });
      afficherPanier();
    });

    div.appendChild(bouton);
    listeProduits.appendChild(div);
  }
}

function afficherPanier() {
  listePanier.innerHTML = "";
  let totalQuantite = 0;

  for (const ligne of panier) {
    totalQuantite += ligne.quantite;
    const li = document.createElement("li");
    li.textContent = `${ligne.produit.nom} x ${ligne.quantite}`;
    listePanier.appendChild(li);
  }

  compteur.textContent = String(totalQuantite);

  // ÉTAPE 11 : c'est ici
  panierVide.hidden = panier.length !== 0;
  viderBouton.disabled = panier.length === 0;
}

viderBouton.addEventListener("click", () => {
  if (confirm("Voulez-vous vraiment vider le panier ?")) {
    panier = [];
    afficherPanier();
  }
});

afficherProduits();
afficherPanier();