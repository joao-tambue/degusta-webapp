"use client";

import {
  LoadError,
  PanelButton,
  PersonCard,
  RemoveWindow,
  StateMessage,
  toneById,
  type Tone,
} from "@/components/painel";
import type { Team } from "@/hooks/useTeam";
import { useWindow } from "@/hooks/useWindow";
import type { PanelUser } from "@/services/users.service";
import { useAuthStore } from "@/store/useAuthStore";
import { FULL_ACCESS, roleLabel } from "@/utils/permissions/roles";
import { TeamSkeleton } from "./SettingsSkeleton";

const roleTones: Record<string, Tone> = {
  [FULL_ACCESS]: "brasa",
  ADMIN: "mar",
  MARKETING: "uva",
};

type Props = { team: Team; onAdd: () => void };

export function TeamView({ team, onAdd }: Props) {
  const myId = useAuthStore((state) => state.user?.id);
  const removing = useWindow<PanelUser>();

  if (team.loading) return <TeamSkeleton />;
  if (team.failed) {
    return (
      <LoadError
        icon="equipa"
        tone="mar"
        what="a equipa"
        onRetry={team.refresh}
        busy={team.refreshing}
      />
    );
  }
  if (team.people.length === 0) {
    return (
      <StateMessage
        icon="equipa"
        tone="mar"
        title="Ainda não há ninguém na equipa"
        text="Dá acesso ao painel à primeira pessoa."
        className="pt-6 lg:py-[98px]"
      >
        <PanelButton variant="dark" icon="adicionar" onClick={onAdd}>
          Nova pessoa
        </PanelButton>
      </StateMessage>
    );
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
        {team.people.map((person) => {
          const { id, name, cargo, email, role } = person;
          const removable = role && role !== FULL_ACCESS && id !== myId;
          return (
            <PersonCard
              key={id}
              name={name || email}
              photo={person.profile_picture}
              job={cargo || undefined}
              email={email}
              role={role ? roleLabel(role) : undefined}
              hasAccess={person.is_active}
              tone={(role && roleTones[role]) || toneById(id)}
              onDelete={removable ? () => removing.show(person) : undefined}
            />
          );
        })}
      </div>
      <RemoveWindow
        open={removing.open}
        onClose={removing.close}
        name={removing.item?.name ?? ""}
        noun="pessoa"
        text="Deixa de poder entrar no painel e a conta é apagada."
        done="Pessoa removida"
        onRemove={() => team.remove(removing.item?.id ?? 0)}
      />
    </>
  );
}
