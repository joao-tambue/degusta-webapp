import { getErrorMessage } from "@/utils/get-error-message";

describe("getErrorMessage()", () => {
  it("returns the fallback when error is null", () => {
    expect(getErrorMessage(null)).toBe("Ocorreu um erro. Tente novamente.");
  });

  it("returns the fallback when error is undefined", () => {
    expect(getErrorMessage(undefined)).toBe("Ocorreu um erro. Tente novamente.");
  });

  it("returns a custom fallback when provided", () => {
    expect(getErrorMessage(null, "Fallback customizado")).toBe("Fallback customizado");
  });

  it("returns the string itself when error is a string", () => {
    expect(getErrorMessage("Erro de validação")).toBe("Erro de validação");
  });

  it("returns error.message for Error instances", () => {
    const error = new Error("Algo correu mal");
    expect(getErrorMessage(error)).toBe("Algo correu mal");
  });

  it("returns fallback when Error has empty message", () => {
    const error = new Error("");
    expect(getErrorMessage(error)).toBe("Ocorreu um erro. Tente novamente.");
  });

  it("returns fallback when Error message is whitespace", () => {
    const error = new Error("   ");
    expect(getErrorMessage(error)).toBe("Ocorreu um erro. Tente novamente.");
  });

  it("returns detail from axios error response", () => {
    const axiosError = createAxiosLikeError({
      response: {
        data: { detail: "Telefone ou senha incorretos" },
      },
    });
    expect(getErrorMessage(axiosError)).toBe("Telefone ou senha incorretos");
  });

  it("returns message from axios error response when no detail", () => {
    const axiosError = createAxiosLikeError({
      response: {
        data: { message: "Erro no servidor" },
      },
    });
    expect(getErrorMessage(axiosError)).toBe("Erro no servidor");
  });

  it("returns response data when it is a string", () => {
    const axiosError = createAxiosLikeError({
      response: {
        data: "Resposta de erro direta",
      },
    });
    expect(getErrorMessage(axiosError)).toBe("Resposta de erro direta");
  });

  it("returns axios error message as fallback", () => {
    const axiosError = createAxiosLikeError({ message: "Network Error" });
    expect(getErrorMessage(axiosError)).toBe("Network Error");
  });

  it("returns message from generic object", () => {
    const error = { message: "Objeto com mensagem" };
    expect(getErrorMessage(error)).toBe("Objeto com mensagem");
  });

  it("returns detail from generic object when no message", () => {
    const error = { detail: "Objeto com detalhe" };
    expect(getErrorMessage(error)).toBe("Objeto com detalhe");
  });

  it("returns fallback for empty object", () => {
    const error = {};
    expect(getErrorMessage(error)).toBe("Ocorreu um erro. Tente novamente.");
  });

  it("returns fallback for non-error values like numbers", () => {
    expect(getErrorMessage(42)).toBe("Ocorreu um erro. Tente novamente.");
  });
});

function createAxiosLikeError(overrides: Record<string, unknown>) {
  return {
    isAxiosError: true,
    ...overrides,
  };
}
