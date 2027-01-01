import { useQuery } from "@tanstack/react-query";
import { ticketsService } from "@/services/tickets.service";
import { isRefused } from "@/utils/http";

export function useTickets(enabled = true) {
  return useQuery({
    queryKey: ["tickets"],
    queryFn: ticketsService.getAll,
    enabled: ({ state }) => enabled && !isRefused(state.error),
  });
}
