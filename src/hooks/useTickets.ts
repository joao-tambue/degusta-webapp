import { useQuery } from "@tanstack/react-query";
import { ticketsService } from "@/services/tickets.service";

export function useTickets(enabled = true) {
  return useQuery({
    queryKey: ["tickets"],
    queryFn: ticketsService.getAll,
    enabled,
  });
}
