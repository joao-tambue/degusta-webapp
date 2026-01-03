export function Input({
  label,
  name,
  value,
  onChange,
  placeholder,
  iconRight,
}: {
  label: string;
  name?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  iconRight?: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <div className="relative">
        <input
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full border rounded-md px-3 py-2 text-sm pr-8 focus:ring-2 focus:ring-sky-500 outline-none"
        />
        {iconRight && <div className="absolute right-3 top-2.5 text-gray-400">{iconRight}</div>}
      </div>
    </div>
  );
}