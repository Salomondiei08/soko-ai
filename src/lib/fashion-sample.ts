import type { ProductItem } from "@/types/store";

export const WAX_PRODUCTS: ProductItem[] = [
  {
    name: "Blouse Éclat",
    description: "Volants plissés, rouge coquelicot",
    price: 35000,
    category: "Hauts",
  },
  {
    name: "Robe Aïda",
    description: "Robe longue en wax noir et sable",
    price: 48000,
    category: "Robes",
  },
  {
    name: "Ensemble Sira",
    description: "Veste et pantalon en lin ivoire",
    price: 65000,
    category: "Ensembles",
  },
  {
    name: "Top Nola",
    description: "Coupe asymétrique en wax ocre",
    price: 25000,
    category: "Hauts",
  },
].map((product, index) => ({
  ...product,
  id: `w${index + 1}`,
  image: `/templates/piece-${index}.webp`,
  inStock: true,
}));
