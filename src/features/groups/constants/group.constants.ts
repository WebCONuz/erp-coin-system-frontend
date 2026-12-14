export const groupKeys = {
  allGroups: (params?: Record<string, unknown>) => ["all-groups", params ?? {}],
  // `params` — `{ includeStats }`; invalidatsiya `oneGroupById(id)` bilan
  // ikkala variantga ham ta'sir qiladi.
  oneGroupById: (id: string, params?: Record<string, unknown>) => [
    "one-group-by-id",
    id,
    params ?? {},
  ],
} as const;

/** `POST /groups/:id/students/bulk` — bir so'rovda 1–300 ta, takrorsiz. */
export const BULK_ADD_STUDENTS_MAX = 300;
