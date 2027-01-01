"use client";

import { SettingRow } from "@/components/painel";
import { useAlertSettings, useOrderArea } from "@/hooks/useAlerts";

export function AlertSettings() {
  const alerts = useAlertSettings();
  const hearsOrders = useOrderArea() !== null;
  if (!alerts.supported && !hearsOrders) return null;

  return (
    <section className="flex flex-col gap-2">
      <h3 className="estilo-titulo-3 text-texto-principal">
        Neste computador
      </h3>
      {hearsOrders && (
        <SettingRow
          title="Som nos pedidos novos"
          description="Toca sempre que entra um pedido, com o painel aberto."
          checked={alerts.sound}
          onCheckedChange={alerts.turnSound}
          className="gap-4 rounded-20 p-4"
        />
      )}
      {alerts.supported && (
        <SettingRow
          title="Avisos no ecrã"
          description="Aparecem mesmo quando estás noutra janela."
          checked={alerts.notices}
          onCheckedChange={(on) => void alerts.turnNotices(on)}
          disabled={alerts.busy}
          className="gap-4 rounded-20 p-4"
        />
      )}
    </section>
  );
}
