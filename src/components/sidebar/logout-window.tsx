"use client";

import { ConfirmWindow } from "@/components/painel";
import { useAuth } from "@/hooks/useAuth";

type Props = { open: boolean; onClose: () => void };

export function LogoutWindow({ open, onClose }: Props) {
  const { logout, loading } = useAuth();

  return (
    <ConfirmWindow
      open={open}
      onClose={onClose}
      onConfirm={() => void logout()}
      icon="sair"
      tone="mar"
      title="Sair do painel?"
      text={
        <>
          Deixas de receber avisos de pedidos novos{" "}
          <span className="lg:hidden">neste telemóvel.</span>
          <span className="hidden lg:inline">neste computador.</span>
        </>
      }
      cancel="Ficar"
      confirm={loading ? "A sair…" : "Sair"}
      confirmVariant="dark"
      busy={loading}
    />
  );
}
