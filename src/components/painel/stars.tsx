import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type Props = { rating: number; className?: string };

export function Stars({ rating, className }: Props) {
  const rounded = Math.round(rating * 2) / 2;
  const text = String(rating).replace(".", ",");

  return (
    <span
      role="img"
      aria-label={`${text} ${rating === 1 ? "estrela" : "estrelas"}`}
      className={cn("inline-flex shrink-0 items-center gap-0.5", className)}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className="relative flex size-4 text-linha-normal">
          <Icon name="estrela" size={16} />
          {rounded > star - 1 && (
            <span
              className={cn(
                "absolute inset-y-0 left-0 overflow-hidden text-estrela",
                rounded >= star ? "w-4" : "w-2",
              )}
            >
              <Icon name="estrela" size={16} className="block" />
            </span>
          )}
        </span>
      ))}
    </span>
  );
}
