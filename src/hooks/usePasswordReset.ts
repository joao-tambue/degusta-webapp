"use client";

import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { notify } from "@/lib/notification";
import { authService } from "@/services/auth.service";

type Step = "phone" | "code" | "password";

function connectionMessage(error: unknown): string {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status === 429) {
    return "Fizeste demasiadas tentativas. Espera um pouco e tenta de novo.";
  }
  return status
    ? "O servidor não conseguiu responder. Tenta de novo."
    : "Sem ligação ao servidor. Verifica a internet e tenta de novo.";
}

const isRejected = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 400;

export function usePasswordReset() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const returnToPhone = () => setStep("phone");
    window.addEventListener("popstate", returnToPhone);
    return () => window.removeEventListener("popstate", returnToPhone);
  }, []);

  const back = () => {
    if (step === "phone") router.push("/login");
    else window.history.back();
  };

  const attempt = async (
    action: () => Promise<void>,
    onRejected?: (error: unknown) => string | undefined,
  ): Promise<string | undefined> => {
    setLoading(true);
    try {
      await action();
    } catch (error) {
      if (onRejected && isRejected(error)) return onRejected(error);
      notify.error(connectionMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const sendCode = (number: string) =>
    attempt(
      async () => {
        await authService.requestPasswordReset(number);
        setPhone(number);
        setStep("code");
        window.history.pushState(null, "");
      },
      () => "O servidor não aceitou este número. Confirma-o.",
    );

  const resendCode = () =>
    attempt(async () => {
      await authService.requestPasswordReset(phone);
      notify.success("Enviámos um novo código.");
    });

  const verifyCode = (code: string) =>
    attempt(
      async () => {
        setResetToken(await authService.verifyResetCode(phone, code));
        setStep("password");
      },
      () => "Código errado ou expirado. Confirma o SMS ou pede outro.",
    );

  const savePassword = (password: string) =>
    attempt(
      async () => {
        await authService.confirmPasswordReset(resetToken, password);
        notify.success("Senha alterada. Já podes entrar.");
        router.push("/login");
      },
      (error) => {
        const refused = isAxiosError(error)
          ? error.response?.data?.new_password
          : undefined;
        if (refused) return [refused].flat().join(" ");
        notify.error("O tempo para mudar a senha acabou. Pede outro código.");
        back();
      },
    );

  return {
    step,
    phone,
    loading,
    back,
    sendCode,
    resendCode,
    verifyCode,
    savePassword,
  };
}
