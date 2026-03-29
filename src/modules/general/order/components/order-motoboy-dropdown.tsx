"use client";

import { useEffect, useRef } from "react";
import { User } from "lucide-react";
import { Motoboy } from "@/modules/super-admin/motoboy/types/motoboy";

type Props = {
  motoboys: Motoboy[];
  onSelect: (motoboyId: string) => void;
  onClose: () => void;
};

export function OrderMotoboyDropdown({
  motoboys,
  onSelect,
  onClose,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClose();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute right-0 mt-2 w-48 rounded-md border bg-white shadow-lg z-50"
    >
      {motoboys.map((motoboy) => (
        <button
          key={motoboy.id}
          onClick={() => {
            onSelect(motoboy.id);
            onClose();
          }}
          className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
        >
          <User size={16} />
          {motoboy.name}
        </button>
      ))}

      {motoboys.length === 0 && (
        <div className="px-4 py-2 text-sm text-gray-500">
          Nenhum motoboy disponível
        </div>
      )}
    </div>
  );
}
