"use client";

import type { ChangeEvent } from "react";
import { formatPhone, parsePhone } from "@/utils/phone";
import { Field, type FieldProps } from "./field";

type Props = Omit<
  FieldProps,
  "label" | "icon" | "type" | "value" | "onChange"
> & {
  label?: string;
  value: string;
  onChange: (digits: string) => void;
};

export function PhoneField({
  label = "Número de telefone",
  value,
  onChange,
  ...props
}: Props) {
  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const caret = target.selectionStart ?? target.value.length;
    const beforeCaret = parsePhone(target.value.slice(0, caret));
    onChange(parsePhone(target.value));

    requestAnimationFrame(() => {
      if (document.activeElement !== target) return;
      const position = formatPhone(beforeCaret).length;
      target.setSelectionRange(position, position);
    });
  };

  return (
    <Field
      label={label}
      icon="telemovel"
      iconClassName="text-texto-principal"
      type="tel"
      autoComplete="tel-national"
      placeholder="923 456 789"
      value={formatPhone(value)}
      onChange={handleChange}
      {...props}
    />
  );
}
