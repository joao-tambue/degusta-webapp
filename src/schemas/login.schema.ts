import { z } from "zod";

export const loginSchema = z.object({
  phone: z
    .string()
    .min(9, "O número deve ter pelo menos 9 dígitos")
    .regex(/^[0-9]+$/, "Somente números são permitidos"),

  password: z
    .string()
    .min(6, "A senha deve ter no mínimo 6 caracteres"),
});

export type LoginFormData = z.infer<typeof loginSchema>;