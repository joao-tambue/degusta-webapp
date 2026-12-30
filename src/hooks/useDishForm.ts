"use client";

import { useState } from "react";
import type { Product } from "@/components/products/types/product";
import { imageProblem, type ImageProblem } from "@/utils/images";
import { moneyInput, moneyText, parseMoney } from "@/utils/money";
import { plain } from "@/utils/text";
import { useIsDesktop } from "./useIsDesktop";
import { useObjectUrl } from "./useObjectUrl";

type Values = {
  name: string;
  description: string;
  category: string;
  price: string;
  stock: string;
};

type Errors = Partial<Record<Exclude<keyof Values, "description">, string>> & {
  photo?: ImageProblem;
};

const initialValues = (dish?: Product): Values => ({
  name: dish?.name ?? "",
  description: dish?.description ?? "",
  category: dish?.category ? String(dish.category) : "",
  price: dish ? moneyText(dish.price) : "",
  stock: dish ? String(dish.stock) : "",
});

const formFields = (values: Values): Values => ({
  ...values,
  name: values.name.trim(),
  description: values.description.trim(),
  price: String(parseMoney(values.price)),
});

type Options = { dish?: Product; dishes?: Product[] };

export function useDishForm({ dish, dishes = [] }: Options) {
  const desktop = useIsDesktop();
  const [values, setValues] = useState(() => initialValues(dish));
  const [photo, setPhoto] = useState<File | null>(null);
  const [checked, setChecked] = useState(false);

  const photoError = imageProblem(photo);
  const preview = useObjectUrl(photoError ? null : photo);

  const problems: Errors = {
    photo:
      photoError ??
      (!dish && !photo
        ? { title: "Falta a fotografia", hint: "PNG, JPG ou GIF até 5 MB" }
        : undefined),
    name: !values.name.trim()
      ? "Escreve o nome do prato."
      : dishes.some(({ name }) => plain(name) === plain(values.name))
        ? "Já tens um prato com esse nome."
        : undefined,
    category: dish || values.category ? undefined : "Escolhe uma categoria.",
    price:
      parseMoney(values.price) > 0
        ? undefined
        : desktop
          ? "Escreve um preço acima de 0."
          : "Põe um preço acima de 0.",
    stock: values.stock ? undefined : "Escreve a quantidade.",
  };
  const problemCount = Object.values(problems).filter(Boolean).length;
  const errors: Errors = checked ? problems : { photo: photoError };

  const set = (key: keyof Values) => (value: string) =>
    setValues((current) => ({
      ...current,
      [key]:
        key === "price"
          ? moneyInput(value)
          : key === "stock"
            ? value.replace(/\D/g, "").slice(0, 6)
            : value,
    }));

  return {
    values,
    set,
    photo,
    setPhoto,
    preview,
    errors,
    errorCount: checked ? problemCount : photoError ? 1 : 0,
    check: (): boolean => {
      setChecked(true);
      return problemCount === 0;
    },
    fields: () => formFields(values),
    changes: () => {
      if (!dish) return {};
      const before = formFields(initialValues(dish));
      return Object.fromEntries(
        Object.entries(formFields(values)).filter(
          ([key, value]) => value !== before[key as keyof Values],
        ),
      );
    },
    saved: () => {
      setPhoto(null);
      setChecked(false);
    },
  };
}

export type DishForm = ReturnType<typeof useDishForm>;
