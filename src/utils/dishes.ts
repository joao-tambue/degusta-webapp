import type { Product } from "@/components/products/types/product";
import type { TagTone } from "@/components/painel/tag";
import type { Category } from "@/services/categories.service";
import { plain } from "@/utils/text";

const LOW_STOCK = 5;

export function stockWarning(
  stock: number,
): { text: string; tone: TagTone } | undefined {
  if (stock <= 0) return { text: "Esgotado", tone: "error" };
  if (stock <= LOW_STOCK) return { text: "Quase a acabar", tone: "error" };
  return undefined;
}

export const knowsCategories = (dishes: Product[]): boolean =>
  dishes.some(({ category }) => category !== undefined);

export const categoryName = (dish: Product, categories: Category[]): string =>
  categories.find(({ id }) => id === dish.category)?.name ?? "";

export function matchesDish(
  dish: Product,
  search: string,
  categories: Category[],
): boolean {
  const query = plain(search);
  return (
    !query ||
    plain(dish.name).includes(query) ||
    plain(categoryName(dish, categories)).includes(query)
  );
}
