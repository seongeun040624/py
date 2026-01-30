import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useRegions() {
  return useQuery({
    queryKey: [api.regions.list.path],
    queryFn: async () => {
      const res = await fetch(api.regions.list.path);
      if (!res.ok) throw new Error("Failed to fetch regions");
      return api.regions.list.responses[200].parse(await res.json());
    },
  });
}

export function useRegion(slug: string) {
  return useQuery({
    queryKey: [api.regions.get.path, slug],
    queryFn: async () => {
      const url = buildUrl(api.regions.get.path, { slug });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch region");
      return api.regions.get.responses[200].parse(await res.json());
    },
    enabled: !!slug,
  });
}
