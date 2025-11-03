import React from "react";

export function SkeletonInventoryTable() {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 animate-pulse">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <div className="h-5 w-52 bg-gray-300 rounded mb-2"></div>
          <div className="h-3 w-72 bg-gray-200 rounded"></div>
        </div>

        <div className="flex items-center gap-3">
          {[1, 2, 3].map((_, i) => (
            <div key={i} className="h-8 w-24 bg-gray-300 rounded"></div>
          ))}
        </div>
      </div>

      {/* Tabela */}
      <div className="p-4 overflow-x-auto">
        <table className="min-w-[980px] w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-500 text-left border-b">
              <th className="py-3 pl-4 w-[260px]">Produto</th>
              <th className="py-3">Estoque</th>
              <th className="py-3">Descrição</th>
              <th className="py-3">Valor</th>
              <th className="py-3 pr-4 text-right">Ação</th>
            </tr>
          </thead>
          <tbody>
            {[...Array(8)].map((_, i) => (
              <tr key={i} className="border-b last:border-b-0">
                <td className="py-4 pl-4 flex items-center gap-3">
                  {/* Imagem */}
                  <div className="w-10 h-10 rounded-md bg-gray-200"></div>
                  <div>
                    <div className="h-4 w-36 bg-gray-200 rounded mb-1"></div>
                    <div className="h-3 w-24 bg-gray-200 rounded"></div>
                  </div>
                </td>
                <td className="py-4">
                  <div className="h-4 w-10 bg-gray-200 rounded"></div>
                </td>
                <td className="py-4">
                  <div className="h-3 w-48 bg-gray-200 rounded"></div>
                </td>
                <td className="py-4">
                  <div className="h-4 w-12 bg-gray-200 rounded"></div>
                </td>
                <td className="py-4 pr-4 text-right">
                  <div className="flex justify-end gap-2">
                    {[1, 2, 3].map((_, j) => (
                      <div
                        key={j}
                        className="w-8 h-8 bg-gray-200 rounded border border-gray-300"
                      ></div>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      <div className="flex items-center justify-between px-4 py-3 border-t">
        <div className="h-4 w-48 bg-gray-200 rounded"></div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-gray-200 rounded"></div>
          <div className="h-8 w-8 bg-gray-200 rounded"></div>
          <div className="h-8 w-8 bg-gray-200 rounded"></div>
        </div>
      </div>
    </div>
  );
}