import { CATALOGUE } from "./catalogue";
import { ajouterAuPanier, changerQuantite, quantiteDans, resumeCommande, codeValide } from "./panier";
import { trierProduits, estTri, panierVersTexte, texteVersPanier } from "./outil";
import type { LignePanier, Tri } from "./types";

let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem("boutique-panier"),
  CATALOGUE
);
let triActuel: Tri = "aucun";
let codePromo = "";
let recherche = "";
let categorie = "toutes";

const listeProduits = document.getElementById("liste-produits") as HTMLDivElement;
const listePanier = document.getElementById("liste-panier") as HTMLUListElement;
const compteur = document.getElementById("compteur") as HTMLSpanElement;
const panierVide = document.getElementById("panier-vide") as HTMLParagraphElement;
const viderBouton = document.getElementById("vider-panier") as HTMLButtonElement;
const selectTri = document.getElementById("tri") as HTMLSelectElement;
const inputRecherche = document.getElementById("recherche") as HTMLInputElement;
const selectCategorie = document.getElementById("categorie") as HTMLSelectElement;
const formPromo = document.getElementById("form-promo") as HTMLFormElement;
const inputPromo = document.getElementById("code-promo") as HTMLInputElement;
const messagePromo = document.getElementById("message-promo") as HTMLParagraphElement;
const sousTotalEl = document.getElementById("sous-total") as HTMLSpanElement;
const remiseEl = document.getElementById("remise") as HTMLSpanElement;
const livraisonEl = document.getElementById("livraison") as HTMLSpanElement;
const totalEl = document.getElementById("total") as HTMLSpanElement;

selectTri.addEventListener("change", () => {
  if (estTri(selectTri.value)) {
    triActuel = selectTri.value;
    afficherProduits();
  }
});

inputRecherche.addEventListener("input", () => {
  recherche = inputRecherche.value;
  afficherProduits();
});

selectCategorie.addEventListener("change", () => {
  categorie = selectCategorie.value;
  afficherProduits();
});

viderBouton.addEventListener("click", () => {
  panier = [];
  afficherPanier();
  afficherProduits();
});

formPromo.addEventListener("submit", (e) => {
  e.preventDefault();
  codePromo = inputPromo.value;
  if (codeValide(codePromo)) {
    messagePromo.textContent = "Code TERANGA10 appliqué : 10 % de remise.";
  } else {
    messagePromo.textContent = "Code inconnu.";
  }
  afficherPanier();
});

function afficherProduits() {
  listeProduits.innerHTML = "";
  const produitsFiltres = CATALOGUE.filter((produit) => {
    const okRecherche = produit.nom.toLowerCase().includes(recherche.trim().toLowerCase());
    const okCategorie = categorie === "toutes" || produit.categorie === categorie;
    return okRecherche && okCategorie;
  });
  const produitsTries = trierProduits(produitsFiltres, triActuel);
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

    div.innerHTML = `<p>${produit.nom} - ${produit.prix} FCFA - ${produit.categorie}</p><p>${texteStock}</p>`;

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
  localStorage.setItem("boutique-panier", panierVersTexte(panier));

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

  const resume = resumeCommande(panier, codePromo);
  sousTotalEl.textContent = String(resume.sousTotal);
  remiseEl.textContent = String(resume.remise);
  livraisonEl.textContent = resume.livraison === 0 ? "Offerte" : `${resume.livraison} FCFA`;
  totalEl.textContent = String(resume.total);
}
afficherProduits();
afficherPanier();