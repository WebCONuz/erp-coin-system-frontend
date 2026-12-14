import type { LookupKey } from "../types";

// Har bir rol uchun BITTA standart to'plam so'raladi — butun ilovada bitta kesh
// yozuvi bo'ladi, komponentlar `select` bilan keraklisini oladi.
// Teacher `teachers`/`roles` ni so'rasa backend 403 LOOKUP_FORBIDDEN qaytaradi.
export const LOOKUP_SETS = {
  admin: [
    "groups",
    "teachers",
    "rooms",
    "subjects",
    "courses",
    "roles",
    "coinRules",
  ],
  teacher: ["groups", "rooms", "subjects", "courses", "coinRules"],
} as const satisfies Record<string, readonly LookupKey[]>;

export const lookupKeys = {
  all: () => ["lookups"],
  byInclude: (keys: readonly string[]) => ["lookups", [...keys].sort().join(",")],
} as const;
