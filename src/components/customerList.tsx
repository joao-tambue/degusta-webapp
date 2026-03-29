import { FC } from "react";
import { MoreHorizontal } from "lucide-react";
import { dataList } from "@/data/dataList";
import { statusColors } from "@/modules/general/config/statusColors";

const CustomerList: FC = () => {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 w-full h-[830px]">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-700">Lista de clientes</h2>
        <button className="text-sm text-gray-500 hover:text-gray-700">More</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-600">
          <thead className="border-b text-gray-500">
            <tr>
              <th className="py-3 px-4">Products</th>
              <th className="py-3 px-4">QTY</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Receita</th>
              <th className="py-3 px-4">Lucro líquido</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {dataList.map((item, i) => (
              <tr key={i} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-200" />
                  <span>{item.name}</span>
                </td>
                <td className="py-3 px-4">{item.qty}</td>
                <td className="py-3 px-4">{item.date}</td>
                <td className="py-3 px-4">{item.receita}</td>
                <td className="py-3 px-4">{item.lucro}</td>
                <td className={`py-3 px-4 font-medium ${statusColors[item.status]}`}>
                  {item.status}
                </td>
                <td className="py-3 px-4">
                  <MoreHorizontal className="w-5 h-5 text-gray-400 cursor-pointer" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomerList;
