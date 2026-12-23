import { CATALOGUE } from "./catalogue";
import { ajouterAuPanier, changerQuantite, quantiteDans } from "./panier";
import type { LignePanier } from "./types";

let panier: LignePanier[] = [];

const listeProduits = document.getElementById("liste-produits") as HTMLDivElement;
const listePanier = document.getElementById("liste-panier") as HTMLUListElement;
const compteur = document.getElementById("compteur") as HTMLSpanElement;
const panierVide = document.getElementById("panier-vide") as HTMLParagraphElement;
const viderBouton = document.getElementById("vider-panier") as HTMLButtonElement;

function afficherProduits() {
  listeProduits.innerHTML = "";
  for (const produit of CATALOGUE) {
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
      afficherProduits(); // ÉTAPE 12 point 4 : on réaffiche le catalogue aussi !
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
    // + grisé quand stock atteint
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