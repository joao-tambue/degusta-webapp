import { addEmployeeSchema } from "@/schemas/employee.schema";

describe("addEmployeeSchema", () => {
  const validData = {
    name: "Funcionário Teste",
    email: "funcionario@test.com",
    phone: "923456789",
    password: "123456",
  };

  it("accepts valid employee data", () => {
    const result = addEmployeeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("accepts optional cargo field", () => {
    const result = addEmployeeSchema.safeParse({
      ...validData,
      cargo: "Entregador",
    });
    expect(result.success).toBe(true);
  });

  it("accepts optional role_id field", () => {
    const result = addEmployeeSchema.safeParse({
      ...validData,
      role_id: 2,
    });
    expect(result.success).toBe(true);
  });

  it("rejects name with less than 3 characters", () => {
    const result = addEmployeeSchema.safeParse({
      ...validData,
      name: "AB",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "O nome deve ter pelo menos 3 caracteres",
      );
    }
  });

  it("rejects invalid email", () => {
    const result = addEmployeeSchema.safeParse({
      ...validData,
      email: "invalido",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Email inválido");
    }
  });

  it("rejects phone with less than 9 digits", () => {
    const result = addEmployeeSchema.safeParse({
      ...validData,
      phone: "12345",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "O número deve ter no mínimo 9 dígitos",
      );
    }
  });

  it("rejects phone with non-numeric characters", () => {
    const result = addEmployeeSchema.safeParse({
      ...validData,
      phone: "92345a789",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "Somente números são permitidos",
      );
    }
  });

  it("rejects short password", () => {
    const result = addEmployeeSchema.safeParse({
      ...validData,
      password: "12345",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "A senha deve ter no mínimo 6 caracteres",
      );
    }
  });
});
