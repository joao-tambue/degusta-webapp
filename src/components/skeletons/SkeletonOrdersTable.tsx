import React from "react";

export function SkeletonOrdersTable() {
  return (
    <div className="p-4 overflow-x-auto animate-pulse">
      <table className="min-w-[980px] w-full text-sm">
        <thead>
          <tr className="text-xs text-gray-500 text-left border-b bg-gray-50">
            <th className="py-3 pl-4 w-[160px]">Cliente</th>
            <th className="py-3">Email</th>
            <th className="py-3">Telefone</th>
            <th className="py-3">Status</th>
            <th className="py-3">Total</th>
            <th className="py-3">Endereço</th>
            <th className="py-3">Data</th>
            <th className="py-3 pr-4 text-right">Ação</th>
          </tr>
        </thead>

        <tbody>
          {[...Array(6)].map((_, i) => (
            <tr key={i} className="border-b last:border-b-0">
              {/* Cliente */}
              <td className="py-4 pl-4">
                <div className="h-4 w-32 bg-gray-200 rounded"></div>
              </td>

              {/* Email */}
              <td className="py-4">
                <div className="h-4 w-44 bg-gray-200 rounded"></div>
              </td>

              {/* Telefone */}
              <td className="py-4">
                <div className="h-4 w-28 bg-gray-200 rounded"></div>
              </td>

              {/* Status */}
              <td className="py-4">
                <div className="h-5 w-16 bg-gray-200 rounded-full"></div>
              </td>

              {/* Total */}
              <td className="py-4">
                <div className="h-4 w-16 bg-gray-200 rounded"></div>
              </td>

              {/* Endereço */}
              <td className="py-4">
                <div className="h-4 w-64 bg-gray-200 rounded"></div>
              </td>

              {/* Data */}
              <td className="py-4">
                <div className="h-4 w-24 bg-gray-200 rounded"></div>
              </td>

              {/* Ação */}
              <td className="py-4 pr-4 text-right">
                <div className="inline-flex justify-end gap-2">
                  <div className="w-8 h-8 bg-gray-200 rounded"></div>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}