type Props = {
  value: "monthly" | "annual"
  onChange: (value: "monthly" | "annual") => void
}

export function ChartFilter({ value, onChange }: Props) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as never)}
      className="border rounded-md px-2 py-1 text-sm bg-white"
    >
      <option value="monthly">Mensal</option>
      <option value="annual">Anual</option>
    </select>
  )
}