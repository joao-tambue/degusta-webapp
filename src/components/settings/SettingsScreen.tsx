"use client";

import * as Tabs from "@radix-ui/react-tabs";
import {
  formatCount,
  NoAccess,
  PanelButton,
  PanelHeader,
  Segment,
  Segments,
} from "@/components/painel";
import { MORE_HREF } from "@/data/side-bar-data";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useRoleList, useTeam } from "@/hooks/useTeam";
import { useViews } from "@/hooks/useViewParam";
import { useWindow } from "@/hooks/useWindow";
import { saveCsv } from "@/lib/csv";
import type { Role } from "@/services/roles.service";
import { useAuthStore } from "@/store/useAuthStore";
import { can } from "@/utils/permissions/rbac";
import { roleLabel } from "@/utils/permissions/roles";
import { formatPhone, parsePhone } from "@/utils/phone";
import { AppView } from "./AppView";
import { PersonDrawer } from "./PersonDrawer";
import { RolesView } from "./RolesView";
import { TeamView } from "./TeamView";

const names = { roles: "funcoes", app: "app" };

export function SettingsScreen() {
  const allowed = useAuthStore((state) =>
    can(state.user?.role ?? null, "SETTINGS"),
  );
  return allowed ? (
    <Settings />
  ) : (
    <NoAccess title="Definições" area="às definições" back={MORE_HREF} />
  );
}

function Settings() {
  const desktop = useIsDesktop();
  const [view, setView] = useViews(names, "team");
  const team = useTeam();
  const roleList = useRoleList();
  const adding = useWindow();
  const editingRole = useWindow<Role>();

  const { people } = team;
  const settled = !team.loading && !team.failed;
  const withAccess = people.filter(({ is_active }) => is_active).length;

  const exportTeam = () =>
    saveCsv("equipa.csv", [
      ["Nome", "Cargo", "Função", "Email", "Telefone", "Acesso"],
      ...people.map((person) => [
        person.name,
        person.cargo,
        person.role && roleLabel(person.role),
        person.email,
        formatPhone(parsePhone(person.phone)),
        person.is_active ? "Com acesso" : "Sem acesso",
      ]),
    ]);

  if (team.forbidden || roleList.forbidden) {
    return (
      <NoAccess title="Definições" area="às definições" back={MORE_HREF} />
    );
  }

  const subtitles: Record<string, string | undefined> = {
    team:
      settled && people.length > 0
        ? `${formatCount(withAccess, "pessoa")} com acesso ao painel`
        : undefined,
    roles: "Cada função abre só as áreas de que precisa.",
    app: "Regras que valem para toda a app.",
  };

  return (
    <Tabs.Root
      value={view}
      onValueChange={setView}
      className="flex min-w-0 flex-col gap-4 lg:gap-5"
    >
      <PanelHeader
        title="Definições"
        subtitle={subtitles[view]}
        back={MORE_HREF}
      >
        {view === "team" && (
          <>
            {desktop && (
              <PanelButton
                variant="outline"
                icon="exportar"
                onClick={exportTeam}
                disabled={!settled || people.length === 0}
              >
                Exportar
              </PanelButton>
            )}
            <PanelButton
              variant="dark"
              icon="adicionar"
              onClick={() => adding.show()}
            >
              {desktop ? "Nova pessoa" : "Nova"}
            </PanelButton>
          </>
        )}
        {view === "roles" && (
          <PanelButton
            variant="dark"
            icon="adicionar"
            onClick={() => editingRole.show()}
            disabled={roleList.permissions.length === 0}
          >
            {desktop ? "Nova função" : "Nova"}
          </PanelButton>
        )}
        {view === "app" && (
          <PanelButton disabled>
            {desktop ? "Guardar alterações" : "Guardar"}
          </PanelButton>
        )}
      </PanelHeader>
      <Segments aria-label="Definições">
        <Segment value="team">Equipa</Segment>
        <Segment value="roles">Funções</Segment>
        <Segment value="app">App</Segment>
      </Segments>
      <Tabs.Content
        value={view}
        tabIndex={-1}
        className="flex min-w-0 flex-col outline-none"
      >
        {view === "team" && (
          <TeamView team={team} onAdd={() => adding.show()} />
        )}
        {view === "roles" && (
          <RolesView list={roleList} team={team} editing={editingRole} />
        )}
        {view === "app" && <AppView />}
      </Tabs.Content>
      <PersonDrawer
        key={adding.key}
        open={adding.open}
        onClose={adding.close}
        roleList={roleList}
        onSave={team.register}
      />
    </Tabs.Root>
  );
}
