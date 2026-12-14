import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { getAllGroups } from "@/features/groups/api";
import { getAllRooms } from "@/features/rooms/api";
import { getAllSubjects } from "@/features/subjects/api";
import { getAllTeachers } from "@/features/teachers/api/teachers.api";
import { dashboardKeys } from "@/features/dashboard/constants";
import { auditLogKeys } from "@/features/audit-logs/constants";
import { studentSelfKeys } from "@/features/student-profile/constants";
import { teacherSelfKeys } from "@/features/teacher-profile/constants";
import { useAuth } from "@/features/auth/hooks/useLogin";
import { sessionKeys } from "../constants";
import {
  createSession,
  deleteSession,
  getAllSessions,
  getAttendance,
  getSessionById,
  getSessionRoster,
  lockSession,
  saveAttendance,
  saveResults,
  unlockSession,
  updateSession,
} from "../api";
import type {
  CreateSessionDto,
  DeleteSessionParams,
  SaveAttendanceDto,
  SaveResultsDto,
  UpdateSessionDto,
} from "../types";

export const useSessions = () => {
  const [searchParams] = useSearchParams();
  const sessionType = searchParams.get("sessionType") || undefined;
  const params = {
    groupId: searchParams.get("groupId") || undefined,
    teacherId: searchParams.get("teacherId") || undefined,
    sessionType,
    date: searchParams.get("date") || undefined,
    // isChecked filter only applies to "lesson" type sessions.
    isChecked:
      sessionType === "lesson"
        ? searchParams.get("isChecked") || undefined
        : undefined,
    page: searchParams.get("page") || undefined,
    limit: "20",
  };

  return useQuery({
    queryKey: sessionKeys.allSessions(params),
    queryFn: () => getAllSessions(params),
  });
};

export const useSession = (id: string) => {
  return useQuery({
    queryKey: sessionKeys.oneSessionById(id),
    queryFn: () => getSessionById(id),
    enabled: !!id,
  });
};

export const useCreateSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSessionDto) => createSession(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.allSessions() });
    },
  });
};

export const useUpdateSession = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateSessionDto) => updateSession(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.allSessions() });
      queryClient.invalidateQueries({
        queryKey: sessionKeys.oneSessionById(id),
      });
    },
  });
};

// Sessiya tekshiruvi (yo'qlama/natija) yoki o'chirilishi guruh a'zolarining
// coin balansi/statistikasiga ta'sir qiladi — shu sababli barcha rollarning
// dashboardlarini ham yangilaymiz.
const invalidateCoinDashboards = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: dashboardKeys.admin() });
  queryClient.invalidateQueries({ queryKey: teacherSelfKeys.dashboard() });
  queryClient.invalidateQueries({ queryKey: studentSelfKeys.dashboard() });
};

const invalidateAfterEvaluation = (queryClient: QueryClient, id: string) => {
  queryClient.invalidateQueries({
    queryKey: sessionKeys.attendanceBySessionId(id),
  });
  queryClient.invalidateQueries({ queryKey: sessionKeys.rosterBySessionId(id) });
  queryClient.invalidateQueries({ queryKey: sessionKeys.oneSessionById(id) });
  queryClient.invalidateQueries({ queryKey: sessionKeys.allSessions() });
  invalidateCoinDashboards(queryClient);
  // Coin o'zgarsa sessiya bo'yicha audit yozuvi qo'shiladi (`entityType: Session`).
  queryClient.invalidateQueries({ queryKey: auditLogKeys.allAuditLogs() });
};

export const useDeleteSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: DeleteSessionParams) => deleteSession(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.allSessions() });
      // O'chirilganda sessiya orqali berilgan coinlar qaytariladi.
      invalidateCoinDashboards(queryClient);
      queryClient.invalidateQueries({ queryKey: auditLogKeys.allAuditLogs() });
    },
  });
};

/** Tur → rejim konfiguratsiyasi deyarli o'zgarmaydi, shuning uchun bir marta olinadi. */
// Sessiya turlari `GET /auth/me` → `sessionTypes` da keladi (alohida so'rovsiz).
// Interfeys useQuery'ga o'xshash ({ data }) qoldirilgan.
export const useSessionTypes = () => {
  const { user } = useAuth();
  return { data: user?.sessionTypes };
};

export const useAttendance = (id: string) => {
  return useQuery({
    queryKey: sessionKeys.attendanceBySessionId(id),
    queryFn: () => getAttendance(id),
    enabled: !!id,
  });
};

export const useSessionRoster = (id: string) => {
  return useQuery({
    queryKey: sessionKeys.rosterBySessionId(id),
    queryFn: () => getSessionRoster(id),
    enabled: !!id,
  });
};

export const useSaveAttendance = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SaveAttendanceDto) => saveAttendance(id, data),
    onSuccess: () => invalidateAfterEvaluation(queryClient, id),
  });
};

export const useSaveResults = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SaveResultsDto) => saveResults(id, data),
    onSuccess: () => invalidateAfterEvaluation(queryClient, id),
  });
};

export const useLockSession = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => lockSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: sessionKeys.oneSessionById(id),
      });
      queryClient.invalidateQueries({ queryKey: sessionKeys.allSessions() });
    },
  });
};

export const useUnlockSession = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => unlockSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: sessionKeys.oneSessionById(id),
      });
      queryClient.invalidateQueries({ queryKey: sessionKeys.allSessions() });
    },
  });
};

// ─── Form lookups ─────────────────────────────────────────────────────────────
// Fetched independently of the URL search params (the sessions page reuses
// `page`/`groupId`/etc. for its own filters, which would otherwise leak into
// these dropdown queries if we reused the groups/rooms/teachers page hooks).
export const useSessionGroupOptions = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ["session-form-groups"],
    queryFn: () => getAllGroups({ isActive: "true" }),
    enabled,
  });
};

export const useSessionRoomOptions = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ["session-form-rooms"],
    queryFn: () => getAllRooms({ isActive: "true" }),
    enabled,
  });
};

// Formalarda sessiya o'qituvchisi faqat faol teacher bo'lishi mumkin (aks holda
// 404). Filtrlarda (`activeOnly: false`) arxivdagilar ham — eski darslarini topish uchun.
export const useSessionTeacherOptions = (
  enabled: boolean = true,
  activeOnly: boolean = true,
) => {
  return useQuery({
    queryKey: ["session-form-teachers", { activeOnly }],
    queryFn: () =>
      getAllTeachers(activeOnly ? { isActive: "true" } : {}),
    enabled,
  });
};

export const useSessionSubjectOptions = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ["session-form-subjects"],
    queryFn: () => getAllSubjects({ isActive: "true", limit: "100" }),
    enabled,
  });
};
