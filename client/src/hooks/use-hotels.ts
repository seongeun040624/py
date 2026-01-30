import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

interface HotelSearchParams {
  regionId?: number;
  search?: string;
}

export function useHotels(params?: HotelSearchParams) {
  return useQuery({
    queryKey: [api.hotels.list.path, params],
    queryFn: async () => {
      // Manually construct query string since buildUrl is for path params
      const searchParams = new URLSearchParams();
      if (params?.regionId) searchParams.append("regionId", String(params.regionId));
      if (params?.search) searchParams.append("search", params.search);

      const url = `${api.hotels.list.path}?${searchParams.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch hotels");
      return api.hotels.list.responses[200].parse(await res.json());
    },
  });
}

export function useHotel(id: number) {
  return useQuery({
    queryKey: [api.hotels.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.hotels.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch hotel");
      return api.hotels.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useHotelComparison(ids: number[]) {
  return useQuery({
    queryKey: [api.hotels.compare.path, ids],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (ids.length > 0) {
        searchParams.append("ids", ids.join(","));
      }
      const url = `${api.hotels.compare.path}?${searchParams.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to compare hotels");
      return api.hotels.compare.responses[200].parse(await res.json());
    },
    enabled: ids.length > 0,
  });
}
