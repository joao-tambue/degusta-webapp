import { z } from "zod";

export const addEmployeeSchema = z.object({
  name: z
    .string()
    .min(3, "O nome deve ter pelo menos 3 caracteres"),

  email: z
    .string()
    .email("Email inválido"),

  phone: z
    .string()
    .min(9, "O número deve ter no mínimo 9 dígitos")
    .regex(/^[0-9]+$/, "Somente números são permitidos"),

  password: z
    .string()
    .min(6, "A senha deve ter no mínimo 6 caracteres"),

  cargo: z
    .string()
    .optional(),

  role_id: z
    .number({ invalid_type_error: "Selecione um perfil" })
    .optional(),
});

export type AddEmployeeFormData = z.infer<typeof addEmployeeSchema>;