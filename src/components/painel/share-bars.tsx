type Props = {
  label: string;
  rows: { id: string; name: string; amount: number; value: string }[];
};

export function ShareBars({ label, rows }: Props) {
  const highest = Math.max(1, ...rows.map(({ amount }) => amount));

  return (
    <ul aria-label={label} className="flex flex-col gap-4 text-texto-principal">
      {rows.map(({ id, name, amount, value }) => (
        <li key={id} className="flex flex-col gap-1">
          <span className="flex items-center gap-2">
            <span className="estilo-corpo min-w-0 flex-1 truncate">{name}</span>
            <span className="estilo-corpo-forte shrink-0">{value}</span>
          </span>
          <span aria-hidden className="h-2">
            <span
              className="block h-full rounded-r-[4px] bg-fundo-inverso"
              style={{ width: `${(amount / highest) * 100}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
