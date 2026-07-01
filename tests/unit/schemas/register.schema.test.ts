import { registerSchema } from "@/schemas/register.schema";

describe("registerSchema", () => {
  const validData = {
    name: "João Silva",
    phone: "923456789",
    email: "joao@test.com",
    password: "123456",
  };

  it("accepts valid registration data", () => {
    const result = registerSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("rejects name with less than 2 characters", () => {
    const result = registerSchema.safeParse({ ...validData, name: "A" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "Nome deve ter pelo menos 2 caracteres",
      );
    }
  });

  it("rejects invalid phone (too short)", () => {
    const result = registerSchema.safeParse({ ...validData, phone: "123" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "Número de telefone inválido",
      );
    }
  });

  it("rejects invalid email", () => {
    const result = registerSchema.safeParse({
      ...validData,
      email: "invalido",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("E-mail inválido");
    }
  });

  it("rejects short password", () => {
    const result = registerSchema.safeParse({
      ...validData,
      password: "12345",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "Senha deve ter pelo menos 6 caracteres",
      );
    }
  });

  it("rejects missing name", () => {
    const { name, ...withoutName } = validData;
    const result = registerSchema.safeParse(withoutName);
    expect(result.success).toBe(false);
  });

  it("rejects missing email", () => {
    const { email, ...withoutEmail } = validData;
    const result = registerSchema.safeParse(withoutEmail);
    expect(result.success).toBe(false);
  });
});
