import { User } from "lucide-react";

    type SectionCardsProps = {
        title: string;
        price: string;
        analitics: string;
        clients?: string;
    }

    function getAnaliticsColor (title: string) {
        if (title === 'Clientes') {
            return '#E53935';
        } else if (title === 'Total Sales') {
            return '#FF8901';
        } else if (title === 'Total de Pedidos') {
            return '#FF8901';
        } else {
            return '#43A047';
        }
    }
export function SectionCards({title, price, analitics, }: SectionCardsProps) {
    const analiticsColor = getAnaliticsColor(title);
    return (
        <div className="bg-[#FFFFFF] border border-gray-400/20 w-full max-h-28 h-full flex flex-col
        justify-between p-4 rounded-lg">
            <div className="flex justify-between items-center gap-6">
                <h2 className="text-[14px] text-gray-500 font-medium">{title}</h2>
                <p style={{ color: analiticsColor }}
                    className="text-[14px] flex  justify-end mt-2">
                    {analitics}
                </p>

            </div>
            <div className="flex justify-between items-center gap-6">
                <p className="text-2xl font-semibold text-slate-800">{price}</p>
                {/* {clients &&<p className="text-2xl font-semibold text-slate-800">{clients}</p>} */}
                <div className="mt-2">
                    <User />
                </div>
            </div>
        </div>
    )
}
