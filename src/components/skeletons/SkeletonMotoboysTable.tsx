import React from "react";

export function SkeletonMotoboysTable() {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 animate-pulse">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <div className="h-5 w-44 bg-gray-300 rounded mb-2"></div>
          <div className="h-3 w-64 bg-gray-200 rounded"></div>
        </div>

        <div className="h-9 w-40 bg-gray-300 rounded"></div>
      </div>

      {/* Tabela skeleton */}
      <div className="p-4 overflow-x-auto">
        <table className="min-w-[700px] w-full border-collapse text-sm">
          <thead>
            <tr className="text-xs text-gray-500 text-left border-b bg-gray-50">
              <th className="py-3 pl-4 w-[250px] font-semibold">Nome</th>
              <th className="py-3 font-semibold">Telefone</th>
              <th className="py-3 font-semibold">Placa</th>
              <th className="py-3 w-[100px] font-semibold text-center">Ações</th>
            </tr>
          </thead>

          <tbody>
            {[...Array(4)].map((_, i) => (
              <tr key={i} className="border-b last:border-b-0">
                <td className="py-4 pl-4">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-gray-200 rounded-full"></div>
                    <div className="h-4 w-40 bg-gray-200 rounded"></div>
                  </div>
                </td>

                <td className="py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-gray-200 rounded-full"></div>
                    <div className="h-4 w-28 bg-gray-200 rounded"></div>
                  </div>
                </td>

                <td className="py-4 text-center">
                  <div className="flex justify-center gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded"></div>
                    <div className="w-8 h-8 bg-gray-200 rounded"></div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}