import React from "react";

export function SkeletonRecentOrders() {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 animate-pulse">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <div className="h-5 w-40 bg-gray-300 rounded mb-2"></div>
          <div className="h-3 w-56 bg-gray-200 rounded"></div>
        </div>
        <div className="h-4 w-16 bg-gray-300 rounded"></div>
      </div>

      {/* Tabela */}
      <div className="p-4 overflow-x-auto">
        <table className="min-w-[980px] w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-500 text-left border-b">
              <th className="py-3 pl-4 w-[160px]">Cliente</th>
              <th className="py-3">Email</th>
              <th className="py-3">Status</th>
              <th className="py-3">Total</th>
              <th className="py-3">Data</th>
              <th className="py-3 pr-4 text-right">Ação</th>
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i} className="border-b last:border-b-0">
                <td className="py-4 pl-4">
                  <div className="h-4 w-28 bg-gray-200 rounded"></div>
                </td>
                <td className="py-4">
                  <div className="h-4 w-36 bg-gray-200 rounded"></div>
                </td>
                <td className="py-4">
                  <div className="h-5 w-20 bg-gray-200 rounded-full"></div>
                </td>
                <td className="py-4">
                  <div className="h-4 w-16 bg-gray-200 rounded"></div>
                </td>
                <td className="py-4">
                  <div className="h-4 w-20 bg-gray-200 rounded"></div>
                </td>
                <td className="py-4 pr-4 text-right">
                  <div className="h-5 w-5 bg-gray-300 rounded-full inline-block"></div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}