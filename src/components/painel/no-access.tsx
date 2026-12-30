import Link from "next/link";
import { PanelButton } from "./panel-button";
import { StateMessage } from "./state-message";

export function NoAccess({ area }: { area: string }) {
  return (
    <StateMessage
      icon="cadeado"
      tone="uva"
      title={`Não tens acesso ${area}`}
      text="Pede a quem gere a equipa para mudar a tua função."
      className="min-h-[calc(100svh-120px)] justify-center lg:min-h-[calc(100svh-64px)]"
    >
      <PanelButton asChild variant="dark">
        <Link href="/dashboard">Voltar ao início</Link>
      </PanelButton>
    </StateMessage>
  );
}
