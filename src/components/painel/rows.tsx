import type { ReactNode } from "react";
import { OrderStatus } from "@/components/order/types/recent-order";
import { cn } from "@/lib/utils";
import { formatCount, formatPercent, formatPrice } from "./format";
import { Icon } from "./icon";
import { nextSteps, OrderStatusTag } from "./order-status";
import { PanelButton } from "./panel-button";
import { RowAction } from "./row-action";
import { Tag } from "./tag";
import {
  CategoryPicture,
  DishPhoto,
  PersonAvatar,
  ToneCircle,
} from "./tone-circle";
import type { Tone } from "./tones";

type RowProps = { className?: string; children: ReactNode };

export function Row({ className, children }: RowProps) {
  return (
    <div
      className={cn(
        "fio-baixo relative flex h-[72px] min-w-0 items-center gap-4 bg-fundo-superficie px-5 text-texto-principal last:shadow-none",
        className,
      )}
    >
      {children}
    </div>
  );
}

function Actions({ className, children }: RowProps) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-end gap-2",
        className,
      )}
    >
      {children}
    </div>
  );
}

type EditProps = {
  onEdit: () => void;
  onDelete: () => void;
  locked?: boolean;
};

function EditActions({
  name,
  onEdit,
  onDelete,
  locked = false,
}: EditProps & { name: string }) {
  return (
    <>
      <RowAction
        icon="editar"
        label={`Editar ${name}`}
        onClick={onEdit}
        disabled={locked}
      />
      <RowAction
        icon="apagar"
        label={`Remover ${name}`}
        danger
        onClick={onDelete}
        disabled={locked}
      />
    </>
  );
}

type OrderRowProps = {
  number: number | string;
  status: string;
  date: string;
  customer: string;
  phone: string;
  address: string;
  total: number | string;
  onAdvance: () => void;
  onReject: () => void;
  onView: () => void;
  onOpen?: () => void;
  busy?: boolean;
};

export function OrderRow({
  number,
  status,
  date,
  customer,
  phone,
  address,
  total,
  onAdvance,
  onReject,
  onView,
  onOpen,
  busy = false,
}: OrderRowProps) {
  const nextStep = nextSteps[status];

  return (
    <Row>
      <div className="w-[110px] shrink-0">
        <p className="estilo-titulo-3 truncate">
          {onOpen ? (
            <button
              type="button"
              aria-label={`Abrir pedido ${number}`}
              onClick={onOpen}
              className="cursor-pointer outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-linha-foco"
            >
              {number}
            </button>
          ) : (
            number
          )}
        </p>
        <p className="estilo-legenda truncate text-texto-secundario">{date}</p>
      </div>
      <div className="w-[180px] shrink-0">
        <p className="estilo-corpo-forte truncate">{customer}</p>
        <p className="estilo-legenda truncate text-texto-secundario">{phone}</p>
      </div>
      <p className="estilo-corpo min-w-0 flex-1 truncate text-texto-secundario">
        {address}
      </p>
      <div className="flex w-[120px] shrink-0">
        <OrderStatusTag status={status} />
      </div>
      <p className="estilo-corpo-forte w-[100px] shrink-0 text-right">
        {formatPrice(total)}
      </p>
      <Actions className="w-[170px]">
        {status === OrderStatus.Pending && (
          <RowAction
            icon="fechar"
            label={`Rejeitar pedido ${number}`}
            danger
            onClick={onReject}
            disabled={busy}
          />
        )}
        {nextStep ? (
          <PanelButton
            variant={nextStep.variant}
            onClick={onAdvance}
            disabled={busy}
          >
            {nextStep.label}
          </PanelButton>
        ) : (
          <PanelButton variant="subtle" onClick={onView}>
            Ver
          </PanelButton>
        )}
      </Actions>
    </Row>
  );
}

type DishRowProps = EditProps & {
  name: string;
  description: string;
  category?: string;
  stock: number;
  stockWarning?: string;
  price: number | string;
  image?: string | null;
  tone?: Tone;
};

export function DishRow({
  name,
  description,
  category,
  stock,
  stockWarning,
  price,
  image,
  tone,
  ...actions
}: DishRowProps) {
  return (
    <Row className="h-[76px]">
      <ToneCircle size={52} tone={tone}>
        <DishPhoto src={image} size={46} />
      </ToneCircle>
      <div className="min-w-0 flex-1">
        <p className="estilo-corpo-forte truncate">{name}</p>
        <p className="estilo-legenda truncate text-texto-secundario">
          {description}
        </p>
      </div>
      {category !== undefined && (
        <p className="estilo-corpo w-[130px] shrink-0 truncate text-texto-secundario">
          {category}
        </p>
      )}
      <div className="flex w-[240px] shrink-0 items-center gap-3">
        <p className="estilo-corpo whitespace-nowrap">{stock} em stock</p>
        {stockWarning && <Tag tone="error">{stockWarning}</Tag>}
      </div>
      <p className="estilo-corpo-forte w-[110px] shrink-0 text-right">
        {formatPrice(price)}
      </p>
      <Actions className="w-[120px]">
        <EditActions name={name} {...actions} />
      </Actions>
    </Row>
  );
}

type CategoryRowProps = EditProps & {
  name: string;
  dishCount?: number;
  tone?: Tone;
};

export function CategoryRow({
  name,
  dishCount,
  tone,
  ...actions
}: CategoryRowProps) {
  return (
    <Row className="h-[76px]">
      <ToneCircle size={52} tone={tone}>
        <CategoryPicture name={name} size={44} />
      </ToneCircle>
      <p className="estilo-corpo-forte min-w-0 flex-1 truncate">{name}</p>
      <p className="estilo-corpo w-[200px] shrink-0 text-texto-secundario">
        {dishCount !== undefined && formatCount(dishCount, "prato")}
      </p>
      <Actions className="w-[120px]">
        <EditActions name={name} {...actions} />
      </Actions>
    </Row>
  );
}

export const couponUses = (uses: number, maxUses: number): string =>
  maxUses > 0 ? `${uses} de ${maxUses} usos` : formatCount(uses, "uso");

type CouponRowProps = EditProps & {
  code: string;
  discountPercent: number | string;
  uses: number;
  maxUses: number;
  validity: string;
  isPublic: boolean;
  ended?: string;
  onCopy: () => void;
};

export function CouponRow({
  code,
  discountPercent,
  uses,
  maxUses,
  validity,
  isPublic,
  ended,
  onCopy,
  ...actions
}: CouponRowProps) {
  const used = maxUses > 0 ? Math.min(100, (uses / maxUses) * 100) : 0;

  return (
    <Row>
      <p className="estilo-titulo-3 min-w-0 flex-1 truncate">{code}</p>
      <p className="estilo-corpo-forte w-[90px] shrink-0">
        {formatPercent(discountPercent)}
      </p>
      <div className="flex w-[160px] shrink-0 flex-col gap-2">
        <div
          aria-hidden
          className="h-1.5 overflow-hidden rounded-full bg-fundo-suave"
        >
          <div
            className={cn(
              "h-full rounded-full",
              ended ? "bg-texto-apagado" : "bg-fundo-inverso",
            )}
            style={{ width: `${used}%` }}
          />
        </div>
        <p className="estilo-legenda text-texto-secundario">
          {couponUses(uses, maxUses)}
        </p>
      </div>
      <p className="estilo-corpo w-[200px] shrink-0 truncate text-texto-secundario">
        {validity}
      </p>
      <div className="flex w-[110px] shrink-0">
        {ended ? (
          <Tag tone="neutral">{ended}</Tag>
        ) : (
          isPublic && <Tag tone="info">Público</Tag>
        )}
      </div>
      <Actions className="w-[150px]">
        <RowAction icon="copiar" label={`Copiar ${code}`} onClick={onCopy} />
        <EditActions name={code} {...actions} />
      </Actions>
    </Row>
  );
}

type CourierRowProps = EditProps & {
  name: string;
  phone: string;
  plate: string;
  activeOrders?: number;
  tone?: Tone;
};

export function CourierRow({
  name,
  phone,
  plate,
  activeOrders = 0,
  tone,
  ...actions
}: CourierRowProps) {
  return (
    <Row>
      <PersonAvatar name={name} tone={tone} />
      <p className="estilo-corpo-forte min-w-0 flex-1 truncate">{name}</p>
      <p className="estilo-corpo w-[180px] shrink-0 truncate text-texto-secundario">
        {phone}
      </p>
      <p className="estilo-corpo w-[180px] shrink-0 truncate text-texto-secundario">
        {plate}
      </p>
      <div className="flex w-[200px] shrink-0">
        {activeOrders > 0 && (
          <Tag tone="info">{formatCount(activeOrders, "pedido")} na rua</Tag>
        )}
      </div>
      <Actions className="w-[120px]">
        <EditActions name={name} {...actions} />
      </Actions>
    </Row>
  );
}

type RoleRowProps = EditProps & {
  name: string;
  access: string;
  peopleCount?: number;
};

export function RoleRow({
  name,
  access,
  peopleCount,
  ...actions
}: RoleRowProps) {
  return (
    <Row>
      <p className="estilo-corpo-forte w-[200px] shrink-0 truncate">{name}</p>
      <p className="estilo-corpo min-w-0 flex-1 truncate text-texto-secundario">
        {access}
      </p>
      <p className="estilo-corpo w-[120px] shrink-0 text-texto-secundario">
        {peopleCount !== undefined && formatCount(peopleCount, "pessoa")}
      </p>
      <Actions className="w-[120px]">
        <EditActions name={name} {...actions} />
      </Actions>
    </Row>
  );
}

type GroupRowProps = {
  name: string;
  count?: number;
  createdAt: string;
  tone?: Tone;
  onView: () => void;
};

export function GroupRow({
  name,
  count,
  createdAt,
  tone,
  onView,
}: GroupRowProps) {
  return (
    <Row>
      <ToneCircle size={44} tone={tone}>
        <Icon name="equipa" size={20} />
      </ToneCircle>
      <p className="estilo-corpo-forte min-w-0 flex-1 truncate">{name}</p>
      <p className="estilo-corpo w-[160px] shrink-0 text-texto-secundario">
        {count !== undefined && formatCount(count, "cliente")}
      </p>
      <p className="estilo-corpo w-[200px] shrink-0 truncate">{createdAt}</p>
      <Actions className="w-[100px]">
        <PanelButton
          variant="subtle"
          aria-label={`Ver ${name}`}
          onClick={onView}
        >
          Ver
        </PanelButton>
      </Actions>
    </Row>
  );
}

type CustomerRowProps = {
  name: string;
  photo?: string | null;
  phone: string;
  orderCount: number;
  lastOrder: string;
  spent?: number | string;
  tone?: Tone;
  onView: () => void;
};

export function CustomerRow({
  name,
  photo,
  phone,
  orderCount,
  lastOrder,
  spent,
  tone,
  onView,
}: CustomerRowProps) {
  return (
    <Row>
      <PersonAvatar name={name} photo={photo} tone={tone} />
      <p className="estilo-corpo-forte min-w-0 flex-1 truncate">{name}</p>
      <p className="estilo-corpo w-[160px] shrink-0 truncate text-texto-secundario">
        {phone}
      </p>
      <p className="estilo-corpo w-[130px] shrink-0">
        {formatCount(orderCount, "pedido")}
      </p>
      <p className="estilo-corpo w-[200px] shrink-0 truncate text-texto-secundario">
        {lastOrder}
      </p>
      <p className="estilo-corpo-forte w-[130px] shrink-0 text-right">
        {spent === undefined ? "–" : formatPrice(spent)}
      </p>
      <Actions className="w-[100px]">
        <PanelButton
          variant="subtle"
          aria-label={`Ver ${name}`}
          onClick={onView}
        >
          Ver
        </PanelButton>
      </Actions>
    </Row>
  );
}
