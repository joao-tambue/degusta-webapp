"use client";

import { ShieldAlert } from "lucide-react";

interface Props {
  feature?: string;
}

export function PermissionDenied({ feature }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
      <div className="rounded-full bg-amber-100 p-4 mb-6">
        <ShieldAlert className="h-12 w-12 text-amber-600" />
      </div>
      <h2 className="text-xl font-semibold text-gray-800 mb-2">
        Acesso Restrito
      </h2>
      <p className="text-gray-500 max-w-md">
        {feature
          ? `Você não tem permissão para aceder à secção "${feature}".`
          : "Você não tem permissão para aceder a esta secção."}
      </p>
      <p className="text-gray-400 text-sm mt-2">
        Contacte um administrador se precisar de acesso.
      </p>
    </div>
  );
}
