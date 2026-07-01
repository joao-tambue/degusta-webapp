import { loginSchema } from "@/schemas/login.schema";

describe("loginSchema", () => {
  it("accepts valid phone and password", () => {
    const result = loginSchema.safeParse({
      phone: "923456789",
      password: "123456",
    });
    expect(result.success).toBe(true);
  });

  it("rejects phone with less than 9 digits", () => {
    const result = loginSchema.safeParse({
      phone: "123",
      password: "123456",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "O número deve ter pelo menos 9 dígitos",
      );
    }
  });

  it("rejects phone with non-numeric characters", () => {
    const result = loginSchema.safeParse({
      phone: "92345a789",
      password: "123456",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "Somente números são permitidos",
      );
    }
  });

  it("rejects password with less than 6 characters", () => {
    const result = loginSchema.safeParse({
      phone: "923456789",
      password: "123",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "A senha deve ter no mínimo 6 caracteres",
      );
    }
  });

  it("rejects missing phone", () => {
    const result = loginSchema.safeParse({
      password: "123456",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing password", () => {
    const result = loginSchema.safeParse({
      phone: "923456789",
    });
    expect(result.success).toBe(false);
  });
});
