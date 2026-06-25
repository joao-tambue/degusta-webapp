import { useQuery } from "@tanstack/react-query"
import { usersService } from "@/services/users.service"

export function useActiveUsers() {
  const mostActive = useQuery({
    queryKey: ["users", "most-active"],
    queryFn: usersService.getMostActive,
  })

  const leastActive = useQuery({
    queryKey: ["users", "least-active"],
    queryFn: usersService.getLeastActive,
  })

  return {
    mostActive: mostActive.data ?? [],
    mostActiveLoading: mostActive.isLoading,
    leastActive: leastActive.data ?? [],
    leastActiveLoading: leastActive.isLoading,
  }
}
