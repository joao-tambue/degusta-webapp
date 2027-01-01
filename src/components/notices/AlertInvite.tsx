"use client";

import { Icon, PanelButton } from "@/components/painel";
import { useAlertSettings, useOrderArea } from "@/hooks/useAlerts";

export function AlertInvite() {
  const { supported, notices, asked, busy, turnNotices, later } =
    useAlertSettings();
  const hearsOrders = useOrderArea() !== null;
  if (!supported || notices || asked || !hearsOrders) return null;

  return (
    <section
      aria-label="Avisos de pedidos novos"
      className="flex flex-col gap-3 rounded-28 bg-fundo-suave p-4 text-texto-principal lg:flex-row lg:items-center lg:gap-4 lg:px-5"
    >
      <div className="flex min-w-0 flex-1 gap-3 lg:items-center lg:gap-4">
        <Icon name="avisos" size={24} className="shrink-0" />
        <div className="min-w-0">
          <p className="estilo-corpo-forte">Não percas nenhum pedido</p>
          <p className="estilo-corpo text-texto-secundario">
            Recebe um aviso com som, mesmo quando estás noutra janela.
          </p>
        </div>
      </div>
      <div className="flex gap-2 max-lg:*:flex-1">
        <PanelButton variant="subtle" onClick={later}>
          Agora não
        </PanelButton>
        <PanelButton
          variant="dark"
          disabled={busy}
          onClick={() => void turnNotices(true)}
        >
          Ativar avisos
        </PanelButton>
      </div>
    </section>
  );
}
