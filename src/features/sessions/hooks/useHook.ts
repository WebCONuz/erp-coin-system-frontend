import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { dashboardKeys } from "@/features/dashboard/constants";
import { auditLogKeys } from "@/features/audit-logs/constants";
import { studentSelfKeys } from "@/features/student-profile/constants";
import { teacherSelfKeys } from "@/features/teacher-profile/constants";
import { useAuth } from "@/features/auth/hooks/useLogin";
import { lookupKeys } from "@/features/lookups/constants";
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
      // Teacher'ga yangi guruh biriktirilishi mumkin — `lookups.groups` o'zgaradi.
      queryClient.invalidateQueries({ queryKey: lookupKeys.all() });
    },
  });
};

// Sessiya detali sahifasi `roster.session` dan o'qiydi — ikkala kesh ham yangilanadi.
const invalidateSessionDetail = (queryClient: QueryClient, id: string) => {
  queryClient.invalidateQueries({ queryKey: sessionKeys.oneSessionById(id) });
  queryClient.invalidateQueries({ queryKey: sessionKeys.rosterBySessionId(id) });
};

export const useUpdateSession = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateSessionDto) => updateSession(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.allSessions() });
      invalidateSessionDetail(queryClient, id);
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
  invalidateSessionDetail(queryClient, id);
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

/**
 * Roster javobidagi `session` — `GET /sessions/:id` bilan bir xil to'liq obyekt.
 * Sessiya detali sahifasi faqat shu so'rovni yuboradi; kelgan sessiya
 * `useSession` keshiga ham yoziladi (u ishlatilgan joylar qayta so'ramaydi).
 */
export const useSessionRoster = (id: string) => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: sessionKeys.rosterBySessionId(id),
    queryFn: async () => {
      const roster = await getSessionRoster(id);
      queryClient.setQueryData(sessionKeys.oneSessionById(id), roster.session);
      return roster;
    },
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
      invalidateSessionDetail(queryClient, id);
      queryClient.invalidateQueries({ queryKey: sessionKeys.allSessions() });
    },
  });
};

export const useUnlockSession = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => unlockSession(id),
    onSuccess: () => {
      invalidateSessionDetail(queryClient, id);
      queryClient.invalidateQueries({ queryKey: sessionKeys.allSessions() });
    },
  });
};

