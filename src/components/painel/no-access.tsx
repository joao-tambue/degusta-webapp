import Link from "next/link";
import { PanelButton } from "./panel-button";
import { PanelHeader } from "./panel-header";
import { StateMessage } from "./state-message";

type Props = { title: string; area: string; back?: string };

export function NoAccess({ title, area, back }: Props) {
  return (
    <>
      <div className="lg:hidden">
        <PanelHeader title={title} back={back} />
      </div>
      <StateMessage
        icon="cadeado"
        tone="uva"
        title={`Não tens acesso ${area}`}
        text="Pede a quem gere a equipa para mudar a tua função."
        className="pt-[58px] lg:min-h-[calc(100svh-64px)] lg:justify-center lg:pt-0"
      >
        <PanelButton asChild variant="dark">
          <Link href="/dashboard">Voltar ao início</Link>
        </PanelButton>
      </StateMessage>
    </>
  );
}
