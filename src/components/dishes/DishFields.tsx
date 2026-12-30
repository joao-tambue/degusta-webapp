import {
  Field,
  FieldPair,
  SelectField,
  TextAreaField,
} from "@/components/painel";
import type { DishForm } from "@/hooks/useDishForm";
import type { Category } from "@/services/categories.service";

type Props = {
  form: DishForm;
  categories: Category[];
  withCategory?: boolean;
  shortDescription?: boolean;
  disabled?: boolean;
};

export function DishFields({
  form: { values, set, errors },
  categories,
  withCategory = true,
  shortDescription = false,
  disabled,
}: Props) {
  return (
    <>
      <Field
        label="Nome"
        value={values.name}
        onChange={(event) => set("name")(event.target.value)}
        error={errors.name}
        maxLength={100}
        disabled={disabled}
      />
      <TextAreaField
        label="Descrição"
        value={values.description}
        onChange={(event) => set("description")(event.target.value)}
        boxClassName={shortDescription ? "h-[72px]" : undefined}
        disabled={disabled}
      />
      {withCategory && (
        <SelectField
          label="Categoria"
          value={values.category}
          onChange={set("category")}
          options={categories.map(({ id, name }) => ({
            value: String(id),
            label: name,
          }))}
          empty="Ainda não há categorias"
          error={errors.category}
          disabled={disabled}
        />
      )}
      <FieldPair>
        <Field
          label="Preço em Kz"
          inputMode="decimal"
          value={values.price}
          onChange={(event) => set("price")(event.target.value)}
          error={errors.price}
          disabled={disabled}
        />
        <Field
          label="Quantidade em stock"
          inputMode="numeric"
          value={values.stock}
          onChange={(event) => set("stock")(event.target.value)}
          error={errors.stock}
          disabled={disabled}
        />
      </FieldPair>
    </>
  );
}
