"use client";

import {
  DataTable,
  dishTone,
  LoadError,
  MobileReviewRow,
  Pager,
  PanelButton,
  ReviewRow,
  StateMessage,
  TablePlaceholder,
} from "@/components/painel";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { REVIEWS_PAGE_SIZE, type ReviewList } from "@/hooks/useReviews";
import { cn } from "@/lib/utils";
import type { Category } from "@/services/categories.service";
import type { Review } from "@/services/reviews.service";
import { reviewDate, reviewMoment } from "@/utils/reviews";

type Props = {
  list: ReviewList;
  categories: Category[];
  now: number;
  onOpen: (review: Review) => void;
};

export function ReviewsView({ list, categories, now, onOpen }: Props) {
  const desktop = useIsDesktop();
  const { reviews, total, page, text } = list;

  if (list.loading) {
    return (
      <div aria-busy>
        <TablePlaceholder rows={desktop ? 7 : 5} />
      </div>
    );
  }
  if (list.forbidden) {
    return (
      <StateMessage
        icon="cadeado"
        tone="uva"
        title="Não tens acesso às avaliações"
        text="Pede a quem gere a equipa para mudar a tua função."
        className="pt-6 lg:py-[98px]"
      />
    );
  }
  if (list.failed) {
    return (
      <LoadError
        icon="estrela"
        what="as avaliações"
        onRetry={list.refresh}
        busy={list.refreshing}
      />
    );
  }
  if (reviews.length === 0 && !list.filtered) {
    return (
      <StateMessage
        icon="estrela"
        title="Ainda não há avaliações"
        text="As dos clientes aparecem aqui."
        className="pt-[83px] lg:py-[144px]"
      />
    );
  }
  if (reviews.length === 0) {
    return (
      <StateMessage
        icon="pesquisa"
        tone="mar"
        title={
          text ? `Nenhuma avaliação com “${text}”` : "Nenhuma avaliação aqui"
        }
        text={
          text
            ? "Confirma se está bem escrito ou procura pelo cliente."
            : "Escolhe outro filtro ou vê todas."
        }
        className="pt-6 lg:py-[98px]"
      >
        <PanelButton variant="outline" onClick={list.clear}>
          {text ? "Limpar pesquisa" : "Ver todas"}
        </PanelButton>
      </StateMessage>
    );
  }

  const rowProps = (review: Review) => ({
    dish: review.product.name,
    image: review.product.image,
    tone: dishTone(review.product, categories),
    customer: review.user.name,
    rating: review.rating,
    comment: review.comment,
    hidden: !review.is_visible,
    onOpen: () => onOpen(review),
  });
  const updating = cn(
    "flex min-w-0 flex-col gap-4 transition-opacity lg:gap-5",
    list.updating && "opacity-60",
  );

  if (!desktop) {
    return (
      <div className={updating} aria-busy={list.updating}>
        <div className="overflow-hidden rounded-28 bg-fundo-superficie">
          {reviews.map((review) => (
            <MobileReviewRow
              key={review.id}
              {...rowProps(review)}
              date={reviewMoment(review.created_at, now)}
            />
          ))}
        </div>
        {list.hasMore && (
          <PanelButton
            variant="outline"
            className="self-center"
            onClick={list.loadMore}
            disabled={list.loadingMore}
          >
            {list.loadingMore ? "A carregar…" : "Mostrar mais"}
          </PanelButton>
        )}
      </div>
    );
  }
  return (
    <div className={updating} aria-busy={list.updating}>
      <DataTable
        className="min-w-[1000px]"
        columns={[
          { label: "Prato", className: "w-[292px]" },
          { label: "Estrelas", className: "w-[104px]" },
          { label: "Comentário", className: "min-w-0 flex-1" },
          { label: "Data", className: "w-[120px]" },
          { className: "w-[157px]" },
        ]}
      >
        {reviews.map((review) => (
          <ReviewRow
            key={review.id}
            {...rowProps(review)}
            date={reviewDate(review.created_at, now)}
          />
        ))}
      </DataTable>
      <Pager
        page={page}
        pageSize={REVIEWS_PAGE_SIZE}
        total={total}
        onPageChange={list.setPage}
      />
    </div>
  );
}
