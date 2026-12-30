import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export const iconNames = [
  "adicionar",
  "ajuda",
  "apagar",
  "avancar",
  "avisos",
  "cadeado",
  "calendario",
  "camara",
  "carrinho",
  "cartao",
  "chama",
  "confirmar",
  "conversa",
  "copiar",
  "cozinha",
  "cupao",
  "definicoes",
  "desativar",
  "dinheiro",
  "editar",
  "email",
  "equipa",
  "estafeta",
  "estrela",
  "exportar",
  "favorito-vazio",
  "favorito",
  "fechar",
  "filtro",
  "imagem",
  "imprimir",
  "inicio",
  "lista",
  "mais-opcoes",
  "morada",
  "pedidos",
  "perfil",
  "pesquisa",
  "produtos",
  "promocoes",
  "quadro",
  "referencia",
  "relogio",
  "remover",
  "sair",
  "sem-ligacao",
  "seta-baixo",
  "seta-direita",
  "telefone",
  "telemovel",
  "trabalho",
  "vendas",
  "ver",
  "voltar",
] as const;

export type IconName = (typeof iconNames)[number];

type Props = { name: IconName; size?: number; className?: string };

export function Icon({ name, size = 24, className }: Props) {
  const mask = `url(/painel/icones/${name}.svg) center / contain no-repeat`;
  const style: CSSProperties = {
    width: size,
    height: size,
    mask,
    WebkitMask: mask,
  };

  return (
    <span
      aria-hidden
      data-icon={name}
      className={cn(
        "inline-block shrink-0 bg-current forced-colors:bg-[CanvasText]",
        className,
      )}
      style={style}
    />
  );
}
