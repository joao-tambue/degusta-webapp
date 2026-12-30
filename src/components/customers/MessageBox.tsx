"use client";

import { useId, useState, type FormEvent } from "react";
import { PanelButton } from "@/components/painel";
import { useTask } from "@/hooks/useTask";
import { panelToast } from "@/lib/panel-toast";
import { messagingService, SMS_LIMIT } from "@/services/messaging.service";
import type { Customer } from "@/utils/customers";
import { httpStatus } from "@/utils/http";

export function MessageBox({ customer }: { customer: Customer }) {
  const id = useId();
  const { busy, run } = useTask();
  const [message, setMessage] = useState("");
  const text = message.trim();
  const [firstName] = customer.name.split(/\s+/);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !text) return;
    const sent = await run(() => messagingService.sendOne(customer.id, text), {
      done: `SMS enviado a ${customer.name}`,
      failed: "Não deu para enviar o SMS",
      handle: (error) => {
        if (httpStatus(error) !== undefined) return false;
        panelToast.error(
          "Não sabemos se o SMS seguiu",
          "Confirma com o cliente antes de enviares outra vez.",
        );
        return true;
      },
    });
    if (sent) setMessage("");
  }

  return (
    <form
      onSubmit={submit}
      className="flex shrink-0 flex-col gap-3 rounded-28 bg-fundo-superficie p-5"
    >
      <label htmlFor={id} className="estilo-titulo-3 self-start">
        Enviar mensagem
      </label>
      <textarea
        id={id}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        maxLength={SMS_LIMIT}
        placeholder={`Escreve a mensagem para ${firstName}`}
        disabled={busy}
        aria-describedby={`${id}-contagem`}
        className="estilo-corpo block h-[88px] w-full shrink-0 resize-none rounded-20 bg-fundo-superficie px-[17px] py-[17px] text-texto-principal inset-ring inset-ring-linha-normal outline-none placeholder:text-texto-secundario focus:inset-ring-linha-foco pointer-coarse:text-[16px]"
      />
      <div className="flex items-center gap-3">
        <p
          id={`${id}-contagem`}
          className="estilo-legenda min-w-0 flex-1 text-texto-secundario"
        >
          {message.length} de {SMS_LIMIT} caracteres
        </p>
        <PanelButton
          type="submit"
          icon={busy ? undefined : "conversa"}
          disabled={busy || !text}
        >
          {busy ? "A enviar…" : "Enviar SMS"}
        </PanelButton>
      </div>
    </form>
  );
}
