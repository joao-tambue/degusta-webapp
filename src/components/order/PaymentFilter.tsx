"use client";

import { FilterMenu } from "@/components/painel";
import { payments } from "@/utils/orders";

type Props = { value: string; onChange: (value: string) => void };

const options = [
  { value: "", label: "Todos os pagamentos" },
  ...Object.entries(payments).map(([value, { label }]) => ({ value, label })),
];

export const PaymentFilter = (props: Props) => (
  <FilterMenu label="Filtrar por pagamento" options={options} {...props} />
);
