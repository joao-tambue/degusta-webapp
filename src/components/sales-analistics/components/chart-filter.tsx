export type ChartFilterValue = "daily" | "weekly" | "monthly" | "annual"

type Props = {
  value: ChartFilterValue
  onChange: (value: ChartFilterValue) => void
}

export function ChartFilter({ value, onChange }: Props) {
  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    onChange(event.target.value as ChartFilterValue)
  }

  return (
    <select
      value={value}
      onChange={handleChange}
      className="
        w-full
        sm:w-auto
        border
        rounded-md
        px-3
        py-2
        text-xs
        sm:text-sm
        bg-white
        focus:outline-none
        focus:ring-2
        focus:ring-sky-500
        transition
      "
    >
      <option value="daily">Diário</option>
      <option value="weekly">Semanal</option>
      <option value="monthly">Mensal</option>
      <option value="annual">Anual</option>
    </select>
  )
}
