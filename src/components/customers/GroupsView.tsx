"use client";

import {
  DataTable,
  formatCount,
  GroupRow,
  Icon,
  LoadError,
  MobileRow,
  PanelButton,
  RemoveWindow,
  StateMessage,
  TablePlaceholder,
  ToneCircle,
  toneByText,
} from "@/components/painel";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useSmsGroupMembers, type SmsGroupList } from "@/hooks/useSmsGroups";
import { useWindow, type WindowState } from "@/hooks/useWindow";
import type { Customer } from "@/utils/customers";
import { longDay, toDay } from "@/utils/days";
import { parsePhone } from "@/utils/phone";
import { plain } from "@/utils/text";
import { ChooseCustomersDrawer } from "./ChooseCustomersDrawer";
import { GroupDrawer } from "./GroupDrawer";

type Props = {
  list: SmsGroupList;
  search: string;
  onClear: () => void;
  customers: Customer[];
  loadingCustomers: boolean;
  withOrders: boolean;
  now: number;
  creating: WindowState<undefined>;
};

const canReceive = ({ phone }: Customer): boolean =>
  /^9\d{8}$/.test(parsePhone(phone));

export function GroupsView({
  list,
  search,
  onClear,
  customers,
  loadingCustomers,
  withOrders,
  now,
  creating,
}: Props) {
  const desktop = useIsDesktop();
  const opened = useWindow<string>();
  const adding = useWindow();
  const removing = useWindow();
  const { groups, loading, failed } = list;

  const query = plain(search);
  const listed = groups.filter(({ name }) => plain(name).includes(query));
  const group = groups.find(({ id }) => id === opened.item);
  const { members } = useSmsGroupMembers(opened.item ?? "", opened.open);
  const inGroup = new Set(
    members.map(({ phone_number }) => parsePhone(phone_number)),
  );
  const reachable = customers.filter(canReceive);

  function renderList() {
    if (loading) {
      return (
        <div aria-busy>
          <TablePlaceholder rows={5} />
        </div>
      );
    }
    if (failed) {
      return (
        <LoadError
          icon="equipa"
          tone="brasa"
          what="os grupos"
          onRetry={list.refresh}
          busy={list.refreshing}
        />
      );
    }
    if (groups.length === 0) {
      return (
        <StateMessage
          icon="equipa"
          tone="brasa"
          title="Ainda não há grupos"
          text="Junta clientes num grupo para lhes enviares SMS de uma vez."
          className="pt-6 lg:py-[98px]"
        >
          <PanelButton
            variant="dark"
            icon="adicionar"
            onClick={() => creating.show()}
          >
            Novo grupo
          </PanelButton>
        </StateMessage>
      );
    }
    if (listed.length === 0) {
      return (
        <StateMessage
          icon="pesquisa"
          tone="brasa"
          title={`Nenhum grupo com “${search.trim()}”`}
          text="Confirma se está bem escrito ou vê todos os grupos."
          className="pt-6 lg:py-[74px]"
        >
          <PanelButton variant="outline" onClick={onClear}>
            Limpar pesquisa
          </PanelButton>
        </StateMessage>
      );
    }
    if (!desktop) {
      return (
        <div className="overflow-hidden rounded-28 bg-fundo-superficie">
          {listed.map(({ id, name, count }) => (
            <MobileRow
              key={id}
              title={name}
              detail={
                count === undefined ? undefined : formatCount(count, "cliente")
              }
              leading={
                <ToneCircle size={44} tone={toneByText(id)}>
                  <Icon name="equipa" size={20} />
                </ToneCircle>
              }
              onOpen={() => opened.show(id)}
              className="last:border-b-0"
            />
          ))}
        </div>
      );
    }
    return (
      <DataTable
        className="min-w-[760px]"
        columns={[
          { label: "Grupo", className: "min-w-0 flex-1" },
          { label: "Clientes", className: "w-[160px]" },
          { label: "Criado a", className: "w-[200px]" },
          { className: "w-[100px]" },
        ]}
      >
        {listed.map(({ id, name, count, created_at }) => (
          <GroupRow
            key={id}
            name={name}
            count={count}
            createdAt={created_at ? longDay(toDay(created_at), now) : "–"}
            tone={toneByText(id)}
            onView={() => opened.show(id)}
          />
        ))}
      </DataTable>
    );
  }

  return (
    <>
      {renderList()}
      <ChooseCustomersDrawer
        key={`novo-${creating.key}`}
        open={creating.open}
        onClose={creating.close}
        title="Novo grupo"
        subtitle="Junta clientes para lhes enviares SMS de uma vez."
        customers={reachable}
        now={now}
        withOrders={withOrders}
        loading={loadingCustomers}
        takenNames={groups.map(({ name }) => name)}
        verb="Criar com"
        idle="Criar grupo"
        done={(count) => `Grupo criado com ${formatCount(count, "cliente")}`}
        failed="Não deu para criar o grupo"
        onSave={(ids, name) => list.create(name, ids)}
      />
      {group && (
        <>
          <GroupDrawer
            key={`grupo-${opened.key}`}
            open={opened.open}
            group={group}
            customers={customers}
            now={now}
            onClose={opened.close}
            onAdd={() => adding.show()}
            onDelete={() => removing.show()}
            onTake={(member) => list.take(group.id, member)}
          />
          <ChooseCustomersDrawer
            key={`juntar-${adding.key}`}
            open={adding.open}
            onClose={adding.close}
            title="Juntar clientes"
            subtitle={[
              group.name,
              group.count !== undefined && formatCount(group.count, "cliente"),
            ]
              .filter(Boolean)
              .join(", ")}
            customers={reachable.filter(
              ({ phone }) => !inGroup.has(parsePhone(phone)),
            )}
            now={now}
            withOrders={withOrders}
            loading={loadingCustomers}
            verb="Juntar"
            idle="Juntar clientes"
            done={(count) =>
              `${formatCount(count, "cliente")} ${count === 1 ? "entrou" : "entraram"} no grupo`
            }
            failed="Não deu para juntar os clientes"
            onSave={(ids) => list.add(group.id, ids)}
          />
          <RemoveWindow
            open={removing.open}
            onClose={removing.close}
            name={group.name}
            noun="grupo"
            verb="Apagar"
            text={
              group.count
                ? `${group.count === 1 ? "O cliente continua" : `Os ${group.count} clientes continuam`} na lista de clientes. Não dá para voltar atrás.`
                : "Não dá para voltar atrás."
            }
            done="Grupo apagado"
            onRemove={() => list.remove(group.id)}
            onRemoved={opened.close}
          />
        </>
      )}
    </>
  );
}
