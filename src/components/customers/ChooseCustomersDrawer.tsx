"use client";

import { useId, useState, type FormEvent } from "react";
import {
  ChoiceRow,
  Field,
  FilterPill,
  FilterPills,
  FormActions,
  PanelButton,
  PanelDrawer,
  PersonAvatar,
  Placeholder,
  SearchField,
  toneById,
} from "@/components/painel";
import { useTask } from "@/hooks/useTask";
import {
  listCustomers,
  type Customer,
  type CustomerFilter,
} from "@/utils/customers";
import { focusFirstError } from "@/utils/forms";
import { plain } from "@/utils/text";

const STEP = 30;

const filters: { value: CustomerFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Mais ativos" },
  { value: "quiet", label: "Menos ativos" },
];

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  customers: Customer[];
  now: number;
  withOrders: boolean;
  loading?: boolean;
  takenNames?: string[];
  verb: string;
  idle: string;
  done: (count: number) => string;
  failed: string;
  onSave: (ids: number[], name: string) => Promise<unknown>;
};

export function ChooseCustomersDrawer({
  open,
  onClose,
  title,
  subtitle,
  customers,
  now,
  withOrders,
  loading = false,
  takenNames,
  verb,
  idle,
  done,
  failed,
  onSave,
}: Props) {
  const id = useId();
  const { busy, run } = useTask();
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CustomerFilter>("all");
  const [visible, setVisible] = useState(STEP);
  const [chosen, setChosen] = useState<number[]>([]);

  const named = takenNames !== undefined;
  const matching = listCustomers(customers, { filter, sort: "", search, now });
  const picked = new Set(chosen);
  const allPicked =
    matching.length > 0 && matching.every((item) => picked.has(item.id));
  const count = chosen.length;

  function toggleAll() {
    const ids = matching.map((item) => item.id);
    setChosen((current) =>
      allPicked
        ? current.filter((item) => !ids.includes(item))
        : [...new Set([...current, ...ids])],
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || count === 0) return;
    const value = name.trim();
    const problem = !named
      ? undefined
      : !value
        ? "Escreve o nome do grupo."
        : takenNames.some((item) => plain(item) === plain(value))
          ? "Já tens um grupo com esse nome."
          : undefined;
    setNameError(problem);
    if (problem) {
      focusFirstError(event.currentTarget);
      return;
    }
    const saved = await run(() => onSave(chosen, value), {
      done: done(count),
      failed,
    });
    if (saved) onClose();
  }

  return (
    <PanelDrawer
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={title}
      subtitle={subtitle}
      actions={
        <FormActions
          form={id}
          busy={busy || count === 0}
          cancelDisabled={busy}
          onCancel={onClose}
          submit={busy ? "A guardar…" : count > 0 ? `${verb} ${count}` : idle}
        />
      }
    >
      <form id={id} noValidate onSubmit={submit} className="contents">
        {named && (
          <Field
            label="Nome do grupo"
            data-foco
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={nameError}
            maxLength={60}
            disabled={busy}
          />
        )}
        <SearchField
          label="Nome ou telefone"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setVisible(STEP);
          }}
          className="w-full shrink-0"
        />
        <FilterPills aria-label="Que clientes ver" className="shrink-0">
          {filters
            .filter(({ value }) => withOrders || value !== "active")
            .map(({ value, label }) => (
              <FilterPill
                key={value}
                active={value === filter}
                onClick={() => {
                  setFilter(value);
                  setVisible(STEP);
                }}
              >
                {label}
              </FilterPill>
            ))}
        </FilterPills>
        <div className="flex shrink-0 items-center gap-2">
          <p className="estilo-corpo-forte min-w-0 flex-1" aria-live="polite">
            {count === 0
              ? "Nenhum escolhido"
              : count === 1
                ? "1 escolhido"
                : `${count} escolhidos`}
          </p>
          {matching.length > 0 && !loading && (
            <PanelButton variant="subtle" onClick={toggleAll} disabled={busy}>
              {allPicked ? "Tirar todos" : "Escolher todos"}
            </PanelButton>
          )}
        </div>
        <div className="flex flex-col gap-2" aria-busy={loading}>
          {loading &&
            [0, 1, 2, 3].map((index) => (
              <Placeholder key={index} className="h-16 w-full rounded-20" />
            ))}
          {!loading && matching.length === 0 && (
            <p className="estilo-corpo py-4 text-center text-texto-secundario">
              {search.trim()
                ? `Nenhum cliente com “${search.trim()}”`
                : "Não há mais clientes para juntar"}
            </p>
          )}
          {!loading &&
            matching.slice(0, visible).map((customer) => (
              <ChoiceRow
                key={customer.id}
                name={customer.name}
                value={customer.phone}
                leading={
                  <PersonAvatar
                    name={customer.name}
                    photo={customer.photo}
                    tone={toneById(customer.id)}
                  />
                }
                checked={picked.has(customer.id)}
                disabled={busy}
                onCheckedChange={(checked) =>
                  setChosen((ids) =>
                    checked
                      ? [...ids, customer.id]
                      : ids.filter((item) => item !== customer.id),
                  )
                }
              />
            ))}
          {!loading && matching.length > visible && (
            <PanelButton
              variant="outline"
              className="mt-2 self-center"
              onClick={() => setVisible((current) => current + STEP)}
            >
              Mostrar mais
            </PanelButton>
          )}
        </div>
      </form>
    </PanelDrawer>
  );
}
