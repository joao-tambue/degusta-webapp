import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ticketsService } from "@/services/tickets.service";
import { notify } from "@/lib/notification";

const TICKETS_KEY = ["tickets"];

export function useTickets(enabled = true) {
  return useQuery({
    queryKey: TICKETS_KEY,
    queryFn: ticketsService.getAll,
    enabled,
  });
}

export function useTicketDetail(id: number) {
  return useQuery({
    queryKey: ["ticket", id],
    queryFn: () => ticketsService.getById(id),
    enabled: !!id,
  });
}

export function useMarkTicketPrinted() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => ticketsService.markPrinted(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TICKETS_KEY });
      notify.success("Ticket marcado como impresso");
    },
    onError: () => {
      notify.error("Erro ao marcar ticket como impresso");
    },
  });
}

export function usePrintTicket() {
  return useMutation({
    mutationFn: (id: number) => ticketsService.getPrint(id),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      URL.revokeObjectURL(url);
    },
    onError: () => {
      notify.error("Erro ao imprimir ticket");
    },
  });
}
