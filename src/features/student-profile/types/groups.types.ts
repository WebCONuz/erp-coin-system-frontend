import type { SessionType } from "@/features/sessions/types";

/** Guruh bo'yicha statistika (backend hisoblaydi). */
export interface MyGroupStats {
  /** Joriy oy (tenant timezone'i bo'yicha): olingan − ayirilgan; manfiy bo'lishi mumkin. */
  coinThisMonth: number;
  /** 0–100, oxirgi `periodDays` kun; davrda yozuv bo'lmasa `null`. */
  attendanceRate: number | null;
  homeworkDone: number;
  homeworkTotal: number;
  periodDays: number;
}

export interface MyGroupNextSession {
  id: string;
  sessionDate: string;
  startTime: string | null;
  endTime: string | null;
  sessionType: SessionType;
  topic: string | null;
  room: { id: string; name: string };
  subject: { id: string; name: string } | null;
  teacher: { id: string; fullName: string };
}

export interface MyGroupItem {
  membershipId: string;
  joinedAt: string;
  membershipActive: boolean;
  id: string;
  name: string;
  isActive: boolean;
  course: { id: string; title: string };
  teacher: { id: string; fullName: string; phone: string };
  _count: { students: number };
  /** Guruh bo'yicha statistika (oy — tenant timezone'i, davomat — oxirgi 30 kun). */
  stats: MyGroupStats;
  /** Eng yaqin hali tugamagan dars (muddat cheklovisiz); yo'q bo'lsa `null`. */
  nextSession: MyGroupNextSession | null;
}
