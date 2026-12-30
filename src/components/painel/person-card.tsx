import { cn } from "@/lib/utils";
import { Icon } from "./icon";
import { RowAction } from "./row-action";
import { Tag } from "./tag";
import { PersonAvatar } from "./tone-circle";
import type { Tone } from "./tones";

type Props = {
  name: string;
  photo?: string | null;
  job?: string;
  email: string;
  role?: string;
  hasAccess: boolean;
  tone?: Tone;
  onDelete?: () => void;
  className?: string;
};

export function PersonCard({
  name,
  photo,
  job,
  email,
  role,
  hasAccess,
  tone,
  onDelete,
  className,
}: Props) {
  return (
    <article
      data-tom={tone}
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-28 bg-fundo-superficie p-5 text-texto-principal",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <PersonAvatar name={name} photo={photo} size={52} />
        <div className="min-w-0 flex-1">
          <h3 className="estilo-titulo-3 truncate">{name}</h3>
          {job && (
            <p className="estilo-legenda truncate text-texto-secundario">
              {job}
            </p>
          )}
        </div>
        {onDelete && (
          <RowAction
            icon="apagar"
            label={`Remover ${name}`}
            danger
            onClick={onDelete}
          />
        )}
      </div>
      <p className="flex items-center gap-2 text-texto-secundario">
        <Icon name="email" size={18} />
        <span className="estilo-corpo min-w-0 flex-1 truncate">{email}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {role && <Tag tone="category">{role}</Tag>}
        <Tag tone={hasAccess ? "success" : "neutral"}>
          {hasAccess ? "Com acesso" : "Sem acesso"}
        </Tag>
      </div>
    </article>
  );
}
