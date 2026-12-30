"use client";

import {
  DataTable,
  formatCount,
  LoadError,
  MobileRow,
  PanelButton,
  RemoveWindow,
  RoleRow,
  StateMessage,
} from "@/components/painel";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import type { RoleList, Team } from "@/hooks/useTeam";
import { useWindow, type WindowState } from "@/hooks/useWindow";
import { panelToast } from "@/lib/panel-toast";
import type { Role } from "@/services/roles.service";
import {
  accessText,
  FULL_ACCESS,
  isBuiltInRole,
  roleLabel,
} from "@/utils/permissions/roles";
import { RoleDrawer } from "./RoleDrawer";
import { RolesSkeleton } from "./SettingsSkeleton";

type Props = { list: RoleList; team: Team; editing: WindowState<Role> };

export function RolesView({ list, team, editing }: Props) {
  const desktop = useIsDesktop();
  const removing = useWindow<Role>();

  const countPeople = (role: Role) =>
    team.loading || team.failed
      ? undefined
      : team.people.filter((person) => person.role === role.name).length;

  function askRemove(role: Role) {
    const label = roleLabel(role.name);
    const count = countPeople(role);
    if (isBuiltInRole(role.name)) {
      panelToast.error(
        `${label} não pode ser removida`,
        "Esta função faz parte do painel.",
      );
      return;
    }
    if (count !== 0) {
      panelToast.error(
        `${label} não pode ser removida agora`,
        count
          ? `Remove primeiro ${count === 1 ? "a pessoa que a usa" : `as ${count} pessoas que a usam`}.`
          : "Ainda não sabemos quem a usa. Tenta outra vez.",
      );
      return;
    }
    editing.close();
    removing.show(role);
  }

  function renderList() {
    if (list.loading) return <RolesSkeleton />;
    if (list.failed) {
      return (
        <LoadError
          icon="cadeado"
          tone="uva"
          what="as funções"
          onRetry={list.refresh}
          busy={list.refreshing}
        />
      );
    }
    if (list.roles.length === 0) {
      return (
        <StateMessage
          icon="cadeado"
          tone="uva"
          title="Ainda não há funções"
          text="Cria a primeira para escolheres o que cada pessoa pode abrir."
          className="pt-6 lg:py-[98px]"
        >
          <PanelButton
            variant="dark"
            icon="adicionar"
            onClick={() => editing.show()}
          >
            Nova função
          </PanelButton>
        </StateMessage>
      );
    }

    const rows = [...list.roles]
      .sort((a, b) => a.id - b.id)
      .map((role) => ({
        role,
        name: roleLabel(role.name),
        access: accessText(role),
        count: countPeople(role),
        locked: role.name === FULL_ACCESS,
      }));

    if (!desktop) {
      return (
        <div className="overflow-hidden rounded-28 bg-fundo-superficie">
          {rows.map(({ role, name, access, count, locked }) => (
            <MobileRow
              key={role.id}
              title={name}
              detail={access}
              value={
                count === undefined ? undefined : formatCount(count, "pessoa")
              }
              onOpen={locked ? undefined : () => editing.show(role)}
              className="last:border-b-0"
            />
          ))}
        </div>
      );
    }
    return (
      <DataTable
        className="min-w-[860px]"
        columns={[
          { label: "Função", className: "w-[200px]" },
          { label: "Acesso a", className: "min-w-0 flex-1" },
          { label: "Pessoas", className: "w-[120px]" },
          { className: "w-[120px]" },
        ]}
      >
        {rows.map(({ role, name, access, count, locked }) => (
          <RoleRow
            key={role.id}
            name={name}
            access={access}
            peopleCount={count}
            locked={locked}
            onEdit={() => editing.show(role)}
            onDelete={() => askRemove(role)}
          />
        ))}
      </DataTable>
    );
  }

  return (
    <>
      {renderList()}
      <RoleDrawer
        key={editing.key}
        open={editing.open}
        role={editing.item}
        roles={list.roles}
        permissions={list.permissions}
        onClose={editing.close}
        onSave={(payload) =>
          editing.item
            ? list.update(editing.item.id, payload)
            : list.create(payload)
        }
        onRemove={askRemove}
      />
      <RemoveWindow
        open={removing.open}
        onClose={removing.close}
        name={removing.item ? roleLabel(removing.item.name) : ""}
        noun="função"
        text="Deixa de poder ser dada a novas pessoas."
        done="Função removida"
        onRemove={() => list.remove(removing.item?.id ?? 0)}
      />
    </>
  );
}
