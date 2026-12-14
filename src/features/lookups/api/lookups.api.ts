import { request } from "@/services/api";
import { ENDPOINTS } from "@/services/endpoints";
import type { LookupKey, LookupsResponse } from "../types";

// Faqat so'ralgan to'plamlar qaytadi.
export const getLookups = async <K extends LookupKey>(
  keys: readonly K[],
): Promise<LookupsResponse<K>["data"]> => {
  const res = await request.get<LookupsResponse<K>>(ENDPOINTS.LOOKUPS, {
    params: { include: keys.join(",") },
  });
  return res.data.data;
};
