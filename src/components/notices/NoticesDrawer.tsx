"use client";

import { useRouter } from "next/navigation";
import {
  LoadError,
  NoticeRow,
  PanelButton,
  PanelDrawer,
  Placeholder,
  StateMessage,
} from "@/components/painel";
import type { NoticeList } from "@/hooks/useNotices";
import { useTask } from "@/hooks/useTask";
import { groupNotices, type Notice } from "@/utils/notices";
import { AlertSettings } from "./AlertSettings";

type Props = {
  open: boolean;
  onClose: () => void;
  list: NoticeList;
  now: number;
};

function Loading() {
  return (
    <div aria-busy className="flex flex-col gap-2">
      <Placeholder className="h-[22px] w-12" />
      {[150, 180, 130].map((width) => (
        <div
          key={width}
          className="flex h-[66px] items-start gap-3 rounded-20 bg-fundo-superficie px-4 py-3"
        >
          <Placeholder className="size-10 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
            <span style={{ width }}>
              <Placeholder className="h-3.5" />
            </span>
            <Placeholder className="h-3.5 w-[190px]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function NoticesDrawer({ open, onClose, list, now }: Props) {
  const router = useRouter();
  const { busy, run } = useTask();
  const { notices, unread, loading, failed, refreshing, refresh } = list;
  const groups = groupNotices(notices, now);
  const empty = notices.length === 0;

  function openNotice(notice: Notice) {
    list.open(notice);
    if (!notice.href) return;
    onClose();
    router.push(notice.href);
  }

  return (
    <PanelDrawer
      open={open}
      onClose={onClose}
      title="Avisos"
      subtitle={
        unread > 0
          ? `${unread} por ler`
          : loading
            ? "A carregar…"
            : "Nenhum por ler"
      }
      headerAction={
        unread > 0 && (
          <PanelButton
            variant="subtle"
            disabled={busy}
            onClick={() =>
              void run(list.readAll, {
                failed: "Não deu para marcar os avisos como lidos",
              })
            }
          >
            Marcar lidos
          </PanelButton>
        )
      }
    >
      {groups.map(({ title, items }) => (
        <section key={title} className="flex flex-col gap-2">
          <h3 className="estilo-titulo-3 text-texto-principal">{title}</h3>
          <ul className="flex flex-col gap-2">
            {items.map((notice) => (
              <li key={notice.key}>
                <NoticeRow
                  icon={notice.icon}
                  tone={notice.tone}
                  title={notice.title}
                  text={notice.text}
                  time={notice.time}
                  unread={notice.unread}
                  onOpen={
                    notice.href || notice.unread
                      ? () => openNotice(notice)
                      : undefined
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {loading && empty && <Loading />}

      {!loading && failed && empty && (
        <LoadError
          icon="avisos"
          what="os avisos"
          onRetry={refresh}
          busy={refreshing}
        />
      )}

      {!loading && failed && !empty && (
        <div className="flex items-center gap-3 rounded-20 bg-fundo-suave py-2 pr-2 pl-4">
          <p className="estilo-corpo min-w-0 flex-1 text-texto-secundario">
            Falta carregar alguns avisos.
          </p>
          <PanelButton variant="dark" onClick={refresh} disabled={refreshing}>
            Tentar agora
          </PanelButton>
        </div>
      )}

      {!loading && !failed && empty && (
        <StateMessage
          icon="avisos"
          title="Ainda sem avisos"
          text="Os pedidos novos e outras novidades aparecem aqui."
          className="pt-6 lg:py-[98px]"
        />
      )}

      {!loading && <AlertSettings />}
    </PanelDrawer>
  );
}
