import Image from "next/image";
import { cn } from "@/lib/utils";

export type ReceiptData = {
  title: string;
  date: string;
  customer?: string;
  phone?: string;
  address?: string;
  items: { name: string; extras: string[] }[];
  payment?: string;
};

const Cut = () => (
  <hr className="border-0 border-t border-dashed border-linha-forte" />
);

type Props = { data: ReceiptData; className?: string };

export function Receipt({ data, className }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 bg-fundo-superficie px-6 pt-6 pb-4 text-texto-principal",
        className,
      )}
    >
      <Image
        src="/painel/logotipo.svg"
        alt="Degusta"
        width={55}
        height={56}
        loading="eager"
        className="h-14 w-auto self-center"
      />
      <div className="text-center">
        <p className="estilo-titulo-3">{data.title}</p>
        <p className="estilo-legenda text-texto-secundario">{data.date}</p>
      </div>
      <Cut />
      {data.customer && (
        <>
          <div className="break-words">
            <p className="estilo-corpo-forte">{data.customer}</p>
            <p className="estilo-corpo">{data.phone}</p>
            <p className="estilo-corpo text-texto-secundario">{data.address}</p>
          </div>
          <Cut />
        </>
      )}
      <ul className="break-words">
        {data.items.map((item, index) => (
          <li key={index}>
            <p className="estilo-titulo-3">{item.name}</p>
            {item.extras.map((extra, extraIndex) => (
              <p key={extraIndex} className="estilo-corpo-forte">
                {extra}
              </p>
            ))}
          </li>
        ))}
      </ul>
      <Cut />
      {data.payment && (
        <p className="estilo-corpo">Pagamento: {data.payment}</p>
      )}
      <p className="estilo-legenda text-center text-texto-secundario">
        Obrigado pela preferência!
      </p>
    </div>
  );
}
