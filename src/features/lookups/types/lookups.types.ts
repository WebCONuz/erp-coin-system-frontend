// ─── GET /api/lookups?include=... ─────────────────────────────────────────────
// Forma va filtrlar uchun yengil tanlov ro'yxatlari (sahifalashsiz, nomi bo'yicha tartiblangan).

export type LookupKey =
  | "groups"
  | "teachers"
  | "rooms"
  | "subjects"
  | "courses"
  | "roles"
  | "coinRules";

/** Faqat faol guruhlar. Teacher — faqat o'zi kira oladiganlari. */
export interface LookupGroup {
  id: string;
  name: string;
  courseId: string;
  teacherId: string;
}

/** Faol va arxivdagi o'qituvchilar — formada faqat `isActive` larini ko'rsating. */
export interface LookupTeacher {
  id: string;
  fullName: string;
  isActive: boolean;
}

export interface LookupRoom {
  id: string;
  name: string;
  capacity: number;
}

export interface LookupSubject {
  id: string;
  name: string;
}

export interface LookupCourse {
  id: string;
  title: string;
}

/** `level` bo'yicha kamayish tartibida. */
export interface LookupRole {
  id: string;
  name: string;
  displayName: string;
  level: number;
}

/** Faol coin qoidalari (auto va manual). */
export interface LookupCoinRule {
  id: string;
  name: string;
  coinAmount: number;
  direction: "earn" | "deduct";
  triggerType: "auto" | "manual";
  sourceType: string | null;
  groupId: string | null;
  isBuiltIn: boolean;
}

export interface LookupsData {
  groups: LookupGroup[];
  teachers: LookupTeacher[];
  rooms: LookupRoom[];
  subjects: LookupSubject[];
  courses: LookupCourse[];
  roles: LookupRole[];
  coinRules: LookupCoinRule[];
}

export interface LookupsResponse<K extends LookupKey = LookupKey> {
  status: string;
  data: Pick<LookupsData, K>;
}
