"use client";

import { useId, useState, type FormEvent } from "react";
import {
  AccessRow,
  Field,
  FormActions,
  PanelDrawer,
} from "@/components/painel";
import { useTask } from "@/hooks/useTask";
import type { CreateRoleDTO, Permission, Role } from "@/services/roles.service";
import { focusFirstError } from "@/utils/forms";
import {
  accessAreas,
  isBuiltInRole,
  openAreas,
  permissionIds,
  roleLabel,
} from "@/utils/permissions/roles";
import { plain } from "@/utils/text";

type Props = {
  open: boolean;
  role?: Role;
  roles: Role[];
  permissions: Permission[];
  onClose: () => void;
  onSave: (payload: CreateRoleDTO) => Promise<unknown>;
  onRemove: (role: Role) => void;
};

export function RoleDrawer({
  open,
  role,
  roles,
  permissions,
  onClose,
  onSave,
  onRemove,
}: Props) {
  const id = useId();
  const { busy, run } = useTask();
  const fixedName = role !== undefined && isBuiltInRole(role.name);
  const [name, setName] = useState(role ? roleLabel(role.name) : "");
  const [chosen, setChosen] = useState(() => openAreas(role));
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const wanted = plain(name);
    const taken = roles.some(
      (item) =>
        item.id !== role?.id &&
        [plain(item.name), plain(roleLabel(item.name))].includes(wanted),
    );
    const problem = !wanted
      ? "Escreve o nome da função."
      : taken
        ? "Já há uma função com esse nome."
        : undefined;
    setError(problem);
    if (problem) {
      focusFirstError(event.currentTarget);
      return;
    }
    const saved = await run(
      () =>
        onSave({
          name: fixedName ? role.name : name.trim().toUpperCase(),
          permission_ids: permissionIds(permissions, chosen, role),
        }),
      {
        done: role ? "Função guardada" : "Função criada",
        failed: "Não deu para guardar a função",
      },
    );
    if (saved) onClose();
  }

  return (
    <PanelDrawer
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={role ? "Editar função" : "Nova função"}
      subtitle="Escolhe o que esta função pode abrir."
      actions={
        <FormActions
          form={id}
          busy={busy}
          onCancel={onClose}
          onRemove={role && !fixedName ? () => onRemove(role) : undefined}
          submit={busy ? "A guardar…" : role ? "Guardar" : "Criar função"}
        />
      }
    >
      <form
        id={id}
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-5"
      >
        <Field
          label="Nome da função"
          data-foco={fixedName ? undefined : true}
          autoComplete="off"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(undefined);
          }}
          error={error}
          maxLength={50}
          disabled={busy || fixedName}
        />
        <fieldset className="min-w-0">
          <legend className="sr-only">Áreas que esta função abre</legend>
          <div className="flex flex-col gap-5 rounded-28 bg-fundo-superficie p-5">
            {accessAreas.map(({ title, description }) => (
              <AccessRow
                key={title}
                title={title}
                description={description}
                checked={chosen.includes(title)}
                onCheckedChange={(checked) =>
                  setChosen((areas) =>
                    checked
                      ? [...areas, title]
                      : areas.filter((area) => area !== title),
                  )
                }
                disabled={busy}
              />
            ))}
            <AccessRow
              title="Definições"
              description="Só para quem tem acesso total"
              checked={false}
              onCheckedChange={() => {}}
              disabled
            />
          </div>
        </fieldset>
      </form>
    </PanelDrawer>
  );
}
