import { WAX_PRODUCTS } from "@/lib/fashion-sample";

type Piece = { name: string; image: string; price: number };
export type ExampleShop = {
  name: string;
  category: string;
  city: string;
  cover: string;
  campaign: string;
  brief: string;
  hint: string;
  match: RegExp;
  products: Piece[];
};

export const shops: ExampleShop[] = [
  {
    name: "Naya Studio",
    campaign: "/campaigns/naya.webp",
    hint: "Je vends des robes en wax à Dakar, avec livraison et paiement par Wave…",
    category: "Mode",
    city: "Dakar",
    cover: "/templates/naya.webp",
    brief:
      "Une boutique de robes en wax à Dakar, avec des photos en pleine page, paiement Wave et livraison aux Almadies.",
    match:
      /\b(?:mode|wax|robes?|vetements?|couture|blouses?|pret.a.porter|tailleurs?|bazins?|tenues?)\b/,
    products: WAX_PRODUCTS,
  },
  {
    name: "Aya",
    campaign: "/campaigns/aya.webp",
    hint: "Je vends des soins au karité à Abidjan et je prends les commandes sur WhatsApp…",
    category: "Beauté",
    city: "Abidjan",
    cover: "/templates/skincare_aya.jpg",
    brief:
      "Des soins naturels au karité à Abidjan. Je veux un catalogue aux tons crème et des commandes par WhatsApp.",
    match:
      /\b(?:cosmetiques?|karite|beaute|soins?|cremes?|maquillage|savons?|skincare|serums?)\b/,
    products: [
      {
        name: "Crème pour le corps",
        image: "/templates/skincare_aya.jpg",
        price: 14000,
      },
      {
        name: "Soin de jour",
        image: "/templates/prod_cream_clean.jpg",
        price: 12000,
      },
      {
        name: "Soin au karité",
        image: "/templates/prod_perfume_clean.jpg",
        price: 9500,
      },
    ],
  },
  {
    name: "Dakar Club",
    campaign: "/campaigns/club.webp",
    hint: "Je vends des sneakers à Dakar, avec un choix de pointures et de coloris…",
    category: "Sneakers",
    city: "Dakar",
    cover: "/templates/sneaker_dakar.jpg",
    brief:
      "Une sélection de sneakers à Dakar, avec un choix de pointures et le paiement à la livraison.",
    match: /\b(?:baskets?|sneakers?|chaussures?|streetwear|tennis)\b/,
    products: [
      { name: "Club 01", image: "/templates/sneaker_dakar.jpg", price: 48000 },
    ],
  },
  {
    name: "Mono",
    campaign: "/campaigns/mono.webp",
    hint: "Je vends des casques et des écouteurs à Cotonou, avec paiement mobile…",
    category: "High-tech",
    city: "Cotonou",
    cover: "/templates/prod_headphones.jpg",
    brief:
      "Des casques et accessoires audio à Cotonou, avec des fiches techniques et le paiement par Mobile Money.",
    match:
      /\b(?:high.tech|tech|casques?|audio|telephones?|ordinateurs?|ecouteurs?|electronique)\b/,
    products: [
      {
        name: "Casque Studio",
        image: "/templates/prod_headphones.jpg",
        price: 39000,
      },
      {
        name: "Casque Air",
        image: "/templates/prod_headphone_clean.jpg",
        price: 55000,
      },
    ],
  },
  {
    name: "Atelier Baobab",
    campaign: "/campaigns/baobab.webp",
    hint: "Je fabrique des sacs en cuir à Abidjan et je livre à domicile…",
    category: "Maroquinerie",
    city: "Abidjan",
    cover: "/templates/prod_bag.jpg",
    brief:
      "Une maison de maroquinerie à Abidjan, des sacs en cuir et un paiement par Wave.",
    match: /\b(?:maroquinerie|sacs?|cuir|pochettes?|bagages?)\b/,
    products: [
      { name: "Sac Riviera", image: "/templates/prod_bag.jpg", price: 59000 },
      {
        name: "Sac matelassé",
        image: "/templates/leather_baobab.jpg",
        price: 65000,
      },
    ],
  },
];

/** Use the description locally. Nothing is sent to the studio until submission. */
export function shopForPrompt(prompt: string) {
  const normalized = prompt
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  return shops.findIndex((shop) => shop.match.test(normalized));
}

/** Keep the carousel continuous across the last and first shops. */
export const wrap = (turn: number) =>
  ((turn % shops.length) + shops.length) % shops.length;
export const distance = (offset: number) =>
  wrap(offset + shops.length / 2) - shops.length / 2;
