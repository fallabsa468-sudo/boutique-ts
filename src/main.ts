import { CATALOGUE } from "./catalogue";
import { ajouterAuPanier, quantiteDans } from "./panier";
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
    li.textContent = `${ligne.produit.nom} x ${ligne.quantite}`;
    listePanier.appendChild(li);
  }
  compteur.textContent = String(total);
  panierVide.hidden = panier.length !== 0;
  viderBouton.disabled = panier.length === 0;
}

viderBouton.addEventListener("click", () => {
  if (confirm("Voulez-vous vraiment vider le panier ?")) {
    panier = [];
    afficherPanier();
    afficherProduits();
  }
});

afficherProduits();
afficherPanier();