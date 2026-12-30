import type { IconName } from "./icon";
import { PanelButton } from "./panel-button";
import { StateMessage } from "./state-message";
import type { Tone } from "./tones";

type Props = {
  icon: IconName;
  tone?: Tone;
  what: string;
  onRetry: () => void;
  busy?: boolean;
};

export function LoadError({ icon, tone, what, onRetry, busy }: Props) {
  return (
    <StateMessage
      icon={icon}
      tone={tone}
      title={`Não conseguimos carregar ${what}`}
      text="Vê se tens internet e tenta outra vez."
      className="pt-6 lg:py-[98px]"
    >
      <PanelButton variant="dark" onClick={onRetry} disabled={busy}>
        Tentar agora
      </PanelButton>
    </StateMessage>
  );
}
