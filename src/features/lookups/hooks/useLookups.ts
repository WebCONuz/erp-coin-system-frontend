import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/hooks/useLogin";
import { ROLES } from "@/assets/constants";
import { getLookups } from "../api";
import { LOOKUP_SETS, lookupKeys } from "../constants";
import type { LookupsData } from "../types";

const EMPTY_LOOKUPS: LookupsData = {
  groups: [],
  teachers: [],
  rooms: [],
  subjects: [],
  courses: [],
  roles: [],
  coinRules: [],
};

interface UseLookupsOptions {
  /** Yopiq modal/drawer'da `open` bering — ochilmaguncha so'rov ketmaydi. */
  enabled?: boolean;
}

/**
 * Dropdown'lar uchun tanlov ro'yxatlari (`GET /lookups`).
 * Rol bo'yicha standart to'plam so'raladi, `select` bilan keraklisi olinadi:
 *
 * ```ts
 * const { data: rooms = [] } = useLookups((d) => d.rooms, { enabled: open });
 * ```
 *
 * Teacher javobida `teachers`/`roles` bo'lmaydi — ular bo'sh massiv bo'lib keladi.
 * Student uchun so'rov yuborilmaydi (backend 403).
 */
export const useLookups = <T>(
  select: (data: LookupsData) => T,
  { enabled = true }: UseLookupsOptions = {},
) => {
  const { user } = useAuth();
  const roleName = user?.role?.name;
  const keys =
    roleName === ROLES.TEACHER ? LOOKUP_SETS.teacher : LOOKUP_SETS.admin;

  return useQuery({
    queryKey: lookupKeys.byInclude(keys),
    queryFn: async (): Promise<LookupsData> => ({
      ...EMPTY_LOOKUPS,
      ...(await getLookups(keys)),
    }),
    select,
    staleTime: 1000 * 60 * 5,
    enabled: enabled && !!roleName && roleName !== ROLES.STUDENT,
  });
};
