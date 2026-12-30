import { z } from "zod";
import { loginSchema } from "./login.schema";

export const resetPhoneSchema = loginSchema.pick({ phone: true });

export const newPasswordSchema = z
  .object({
    password: z.string().min(8, "A senha deve ter no mínimo 8 caracteres"),
    confirmation: z.string(),
  })
  .refine((data) => data.password === data.confirmation, {
    message: "As senhas não são iguais.",
    path: ["confirmation"],
  });

export type ResetPhoneData = z.infer<typeof resetPhoneSchema>;
export type NewPasswordData = z.infer<typeof newPasswordSchema>;
