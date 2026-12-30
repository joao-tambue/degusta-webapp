export type Tone = "brasa" | "manga" | "folha" | "mar" | "uva" | "lagoa";

type Look = { pattern: RegExp; tone: Tone; image: string };

const looks: Look[] = [
  { pattern: /salada/, tone: "folha", image: "saladas" },
  { pattern: /burg|hamb/, tone: "manga", image: "burgers" },
  { pattern: /pizza/, tone: "mar", image: "pizza" },
  { pattern: /massa|espargu|lasanha|macarr/, tone: "uva", image: "massas" },
  { pattern: /arroz/, tone: "lagoa", image: "arroz" },
  {
    pattern: /grelh|brasa|churras|peixe|cacusso/,
    tone: "brasa",
    image: "grelhados",
  },
];

const tones: Tone[] = ["brasa", "manga", "folha", "mar", "uva", "lagoa"];

function findLook(name: string): Look | undefined {
  const plain = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return looks.find(({ pattern }) => pattern.test(plain));
}

export const toneById = (id: number): Tone =>
  tones[Math.abs(id) % tones.length];

export const toneByText = (text: string): Tone =>
  toneById([...text].reduce((sum, char) => sum + char.charCodeAt(0), 0));

type Category = { id: number; name: string };

export const categoryTone = ({ id, name }: Category): Tone =>
  findLook(name)?.tone ?? toneById(id);

export function categoryImage(name: string): string | undefined {
  const look = findLook(name);
  return look && `/painel/categorias/${look.image}.png`;
}

type Dish = { id: number; name: string; category?: number | null };

export function dishTone(dish: Dish, categories: Category[] = []): Tone {
  const category = categories.find(({ id }) => id === dish.category);
  if (category) return categoryTone(category);
  return findLook(dish.name)?.tone ?? toneById(dish.id);
}
