import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import type { IpaSound, SoundCategory } from "./types";

export function useIpaSounds(category?: SoundCategory) {
  return useQuery({
    queryKey: ["ipa", "sounds", category ?? "all"],
    queryFn: ({ signal }) => apiGet<IpaSound[]>(
      "/api/v1/ipa/sounds" + (category ? "?category=" + category : ""), signal,
    ),
  });
}
