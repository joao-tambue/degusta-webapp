"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  DishPhoto,
  dishTone,
  Icon,
  PanelButton,
  PanelDrawer,
  Stars,
  Tag,
  ToneCircle,
  type IconName,
} from "@/components/painel";
import { CUSTOMERS_HREF } from "@/data/side-bar-data";
import { useTask } from "@/hooks/useTask";
import type { Category } from "@/services/categories.service";
import type { Review } from "@/services/reviews.service";
import { useAuthStore } from "@/store/useAuthStore";
import { formatPhone } from "@/utils/phone";
import { can } from "@/utils/permissions/rbac";
import { ratingWord, reviewDate, reviewMoment } from "@/utils/reviews";

type Props = {
  open: boolean;
  review?: Review;
  categories: Category[];
  now: number;
  onClose: () => void;
  onHide: (review: Review) => void;
  onShow: (review: Review) => Promise<void>;
};

function Card({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  return (
    <section
      className={`flex shrink-0 flex-col rounded-28 bg-fundo-superficie p-5 ${className}`}
    >
      {children}
    </section>
  );
}

function Contact({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <p className="flex items-start gap-3">
      <Icon name={icon} size={20} className="mt-px text-texto-secundario" />
      <span className="estilo-corpo min-w-0 flex-1 break-words">
        {children}
      </span>
    </p>
  );
}

export function ReviewDrawer({
  open,
  review,
  categories,
  now,
  onClose,
  onHide,
  onShow,
}: Props) {
  const { busy, run } = useTask();
  const seesCustomers = useAuthStore((state) =>
    can(state.user?.role ?? null, "CUSTOMERS"),
  );
  if (!review) return null;

  const { product, user, rating, comment } = review;
  const moderation = [
    review.moderated_by?.name,
    review.moderated_at && reviewMoment(review.moderated_at, now),
  ]
    .filter(Boolean)
    .join(", ");

  async function show(item: Review) {
    const shown = await run(() => onShow(item), {
      done: "A avaliação voltou à app",
      failed: "Não deu para mostrar a avaliação",
    });
    if (shown) onClose();
  }

  return (
    <PanelDrawer
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Avaliação"
      subtitle={reviewDate(review.created_at, now)}
      actions={
        review.is_visible ? (
          <PanelButton variant="outline" onClick={() => onHide(review)}>
            Ocultar da app
          </PanelButton>
        ) : (
          <PanelButton
            variant="dark"
            disabled={busy}
            onClick={() => void show(review)}
          >
            {busy ? "A mostrar…" : "Mostrar na app"}
          </PanelButton>
        )
      }
    >
      {!review.is_visible && (
        <Card className="gap-2">
          <div className="flex items-center gap-3">
            <h3 className="estilo-corpo-forte min-w-0 flex-1">
              Não aparece na app
            </h3>
            <Tag tone="neutral">Oculta</Tag>
          </div>
          {review.moderation_reason && (
            <p className="estilo-corpo break-words whitespace-pre-line">
              {review.moderation_reason}
            </p>
          )}
          {moderation && (
            <p className="estilo-legenda break-words text-texto-secundario">
              {moderation}
            </p>
          )}
        </Card>
      )}
      <Card className="gap-4">
        <div className="flex items-center gap-4">
          <ToneCircle size={52} tone={dishTone(product, categories)}>
            <DishPhoto src={product.image} size={46} />
          </ToneCircle>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className="estilo-corpo-forte break-words">{product.name}</h3>
            <p className="flex items-center gap-2">
              <Stars rating={rating} />
              <span className="estilo-legenda text-texto-secundario">
                {ratingWord(rating)}
              </span>
            </p>
          </div>
        </div>
        {comment && (
          <p className="estilo-corpo break-words whitespace-pre-line">
            {comment}
          </p>
        )}
      </Card>
      <Card className="gap-4">
        <div className="flex items-center gap-3">
          <h3 className="estilo-corpo-forte min-w-0 flex-1">Cliente</h3>
          {seesCustomers && (
            <PanelButton asChild variant="subtle">
              <Link href={`${CUSTOMERS_HREF}?cliente=${user.id}`}>
                Ver cliente
              </Link>
            </PanelButton>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <Contact icon="perfil">{user.name}</Contact>
          <Contact icon="telefone">{formatPhone(user.phone)}</Contact>
          {user.email && <Contact icon="email">{user.email}</Contact>}
        </div>
      </Card>
    </PanelDrawer>
  );
}
