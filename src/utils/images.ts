const MAX_MB = 5;
const MEGABYTE = 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

export type ImageProblem = { title: string; hint: string };

export function imageProblem(
  file: File | null,
  formats = "PNG, JPG ou GIF",
): ImageProblem | undefined {
  if (!file) return undefined;
  if (!TYPES.includes(file.type)) {
    return {
      title: "Este ficheiro não dá",
      hint: `Escolhe uma imagem ${formats}.`,
    };
  }
  if (file.size > MAX_MB * MEGABYTE) {
    const size = String(Math.ceil((file.size / MEGABYTE) * 10) / 10);
    return {
      title: `A fotografia tem ${size.replace(".", ",")} MB`,
      hint: `Escolhe outra com menos de ${MAX_MB} MB.`,
    };
  }
  return undefined;
}
