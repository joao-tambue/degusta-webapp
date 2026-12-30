import { Field, SelectField, SettingRow } from "@/components/painel";

const settings = [
  {
    title: "Avisos por email",
    description: "Recebes um email quando algo importante muda.",
  },
  {
    title: "Confirmação em dois passos",
    description: "Além da senha, pede um código para entrar no painel.",
  },
  {
    title: "Modo de manutenção",
    description: "Fecha a app para todos os clientes até voltares a desligar.",
  },
];

const ignore = () => {};

export function AppView() {
  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-4 rounded-28 bg-fundo-superficie p-5 text-texto-principal">
        <h2 className="estilo-titulo-2">Geral</h2>
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-3">
          <Field
            label="Nome da app"
            value="Degusta"
            readOnly
            disabled
            className="*:last:opacity-40"
          />
          <SelectField
            label="Moeda"
            value="AOA"
            onChange={ignore}
            options={[{ value: "AOA", label: "Kwanza (Kz)" }]}
            disabled
          />
        </div>
      </section>
      {settings.map((setting) => (
        <SettingRow
          key={setting.title}
          {...setting}
          checked={false}
          onCheckedChange={ignore}
          disabled
        />
      ))}
      <p className="estilo-corpo text-texto-secundario">
        Estas definições ainda não podem ser alteradas a partir do painel.
      </p>
    </div>
  );
}
