import { z } from "zod";

export const createPostSchema = z.object({
  title: z
    .string({ required_error: "O título é obrigatório." })
    .min(1, "O título é obrigatório.")
    .max(255, "O título não pode ter mais de 255 caracteres."),

  cover: z
    .instanceof(File, { message: "A imagem de capa é obrigatória." })
    .refine(
      (file) => ["image/png", "image/jpeg", "image/webp"].includes(file.type),
      "Formato inválido. Use PNG, JPG ou WEBP.",
    )
    .refine(
      (file) => file.size <= 5 * 1024 * 1024,
      "A imagem não pode exceder 5MB.",
    ),

  discount_percent: z
    .number()
    .min(0, "O desconto não pode ser negativo.")
    .max(100, "O desconto não pode ultrapassar 100%.")
    .optional(),

  start_date: z
    .string({ required_error: "A data de início é obrigatória." })
    .min(1, "A data de início é obrigatória."),

  end_date: z
    .string()
    .optional()
    .refine((val) => !val || val.length > 0, "Data de fim inválida."),
}).refine(
  (data) => {
    if (!data.end_date) return true;
    return new Date(data.end_date) > new Date(data.start_date);
  },
  {
    message: "A data de fim deve ser posterior à data de início.",
    path: ["end_date"],
  },
);

export type CreatePostSchema = z.infer<typeof createPostSchema>;