import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useScraperStatus() {
  return useQuery({
    queryKey: [api.scraper.status.path],
    queryFn: async () => {
      const res = await fetch(api.scraper.status.path);
      if (!res.ok) throw new Error("Failed to fetch scraper status");
      return api.scraper.status.responses[200].parse(await res.json());
    },
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "running" ? 2000 : 10000;
    },
  });
}

export function useTriggerScraper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.scraper.trigger.path, {
        method: api.scraper.trigger.method,
      });
      if (!res.ok) throw new Error("Failed to trigger scraper");
      return api.scraper.trigger.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scraper.status.path] });
    },
  });
}
