export function Input({
  label,
  name,
  value,
  onChange,
  placeholder,
  prefix,
  iconRight,
  type = "text",
}: {
  label: string;
  name?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  prefix?: string;
  iconRight?: React.ReactNode;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-2.5 text-gray-400 text-sm">{prefix}</span>
        )}
        <input
          name={name}
          value={value}
          onChange={onChange}
          type={type}
          placeholder={placeholder}
          className={`w-full border rounded-md px-3 py-2 text-sm ${
            prefix ? "pl-8" : ""
          }`}
        />
        {iconRight && <div className="absolute right-3 top-2.5 text-gray-400">{iconRight}</div>}
      </div>
    </div>
  );
}