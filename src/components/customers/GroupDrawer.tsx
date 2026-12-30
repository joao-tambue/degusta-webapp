"use client";

import { useState } from "react";
import {
  formatCount,
  MemberRow,
  Pager,
  PanelButton,
  PanelDrawer,
  PersonAvatar,
  Placeholder,
  SearchField,
  toneById,
  toneByText,
} from "@/components/painel";
import { useSmsGroupMembers, type CountedGroup } from "@/hooks/useSmsGroups";
import { useTask } from "@/hooks/useTask";
import type { SmsGroupMember } from "@/services/sms-groups.service";
import type { Customer } from "@/utils/customers";
import { longDay, toDay } from "@/utils/days";
import { formatPhone, parsePhone } from "@/utils/phone";
import { plain } from "@/utils/text";

const PAGE_SIZE = 7;

type Props = {
  open: boolean;
  group: CountedGroup;
  customers: Customer[];
  now: number;
  onClose: () => void;
  onAdd: () => void;
  onDelete: () => void;
  onTake: (member: SmsGroupMember) => Promise<unknown>;
};

export function GroupDrawer({
  open,
  group,
  customers,
  now,
  onClose,
  onAdd,
  onDelete,
  onTake,
}: Props) {
  const { members, loading, failed, refresh } = useSmsGroupMembers(
    group.id,
    open,
  );
  const { busy, run } = useTask();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const known = new Map(
    customers.map((customer) => [parsePhone(customer.phone), customer]),
  );
  const people = members.map((member) => {
    const phone = parsePhone(member.phone_number);
    const customer = known.get(phone);
    return {
      member,
      phone,
      customer,
      name: customer?.name || member.name?.trim() || formatPhone(phone),
    };
  });
  const query = plain(search);
  const digits = parsePhone(query);
  const matching = people.filter(
    ({ name, phone }) =>
      !query ||
      plain(name).includes(query) ||
      (digits.length > 0 && phone.includes(digits)),
  );
  const lastPage = Math.max(0, Math.ceil(matching.length / PAGE_SIZE) - 1);
  const currentPage = Math.min(page, lastPage);
  const count = loading || failed ? group.count : members.length;

  return (
    <PanelDrawer
      open={open}
      onClose={onClose}
      title={group.name}
      subtitle={
        [
          count !== undefined && formatCount(count, "cliente"),
          group.created_at &&
            `criado a ${longDay(toDay(group.created_at), now)}`,
        ]
          .filter(Boolean)
          .join(", ") || "Grupo de clientes"
      }
      actions={
        <>
          <PanelButton
            variant="outline"
            icon="apagar"
            onClick={onDelete}
            disabled={busy}
          >
            Apagar grupo
          </PanelButton>
          <PanelButton
            variant="dark"
            icon="adicionar"
            onClick={onAdd}
            disabled={busy || loading || failed}
          >
            Juntar clientes
          </PanelButton>
        </>
      }
    >
      <SearchField
        label="Nome ou telefone"
        value={search}
        onChange={(value) => {
          setSearch(value);
          setPage(0);
        }}
        className="w-full shrink-0"
      />
      {loading && (
        <div aria-busy className="flex flex-col gap-2">
          {[0, 1, 2, 3, 4].map((index) => (
            <Placeholder key={index} className="h-[69px] w-full rounded-20" />
          ))}
        </div>
      )}
      {failed && (
        <div className="flex items-center justify-between gap-3">
          <p className="estilo-corpo text-texto-secundario">
            Não conseguimos carregar os clientes do grupo.
          </p>
          <PanelButton variant="subtle" onClick={refresh}>
            Tentar agora
          </PanelButton>
        </div>
      )}
      {!loading && !failed && matching.length === 0 && (
        <p className="estilo-corpo py-4 text-center text-texto-secundario">
          {search.trim()
            ? `Ninguém no grupo com “${search.trim()}”`
            : "Este grupo ainda não tem clientes."}
        </p>
      )}
      {matching.length > 0 && (
        <>
          <div className="shrink-0 overflow-hidden rounded-28 bg-fundo-superficie">
            {matching
              .slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
              .map(({ member, name, phone, customer }) => (
                <MemberRow
                  key={member.id}
                  name={name}
                  detail={formatPhone(phone)}
                  leading={
                    <PersonAvatar
                      name={name}
                      photo={customer?.photo}
                      tone={customer ? toneById(customer.id) : toneByText(phone)}
                    />
                  }
                  removeLabel={`Tirar ${name} do grupo`}
                  disabled={busy}
                  onRemove={() =>
                    void run(() => onTake(member), {
                      done: `${name} saiu do grupo`,
                      failed: `Não deu para tirar ${name}`,
                    })
                  }
                />
              ))}
          </div>
          {matching.length > PAGE_SIZE && (
            <div className="shrink-0">
              <Pager
                page={currentPage}
                pageSize={PAGE_SIZE}
                total={matching.length}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}
    </PanelDrawer>
  );
}
