import { request } from "@/services/api";
import { ENDPOINTS } from "@/services/endpoints";
import { TENANT_KEY } from "@/features/tenants/constants";
import type {
  CalendarResponse,
  CreateExceptionDto,
  CreateScheduleTemplateDto,
  GenerateSessionsDto,
  GenerateSessionsResponse,
  ScheduleCalendarResult,
  ScheduleException,
  ScheduleTemplate,
  ScheduleTemplatesResponse,
  UpdateExceptionDto,
  UpdateScheduleTemplateDto,
  WithSessionSync,
} from "../types";

// ─── Schedule templates ───────────────────────────────────────────────────────
export const getScheduleTemplates = async (
  params?: Record<string, string | undefined>,
): Promise<ScheduleTemplatesResponse> => {
  const res = await request.get<ScheduleTemplatesResponse>(
    ENDPOINTS.SCHEDULE_TEMPLATES,
    { params },
  );
  return res.data;
};

export const createScheduleTemplate = async (
  data: CreateScheduleTemplateDto,
): Promise<ScheduleTemplate> => {
  const res = await request.post<ScheduleTemplate>(
    ENDPOINTS.SCHEDULE_TEMPLATES,
    { ...data, tenantId: localStorage.getItem(TENANT_KEY) ?? undefined },
  );
  return res.data;
};

export const updateScheduleTemplate = async (
  templateId: string,
  data: UpdateScheduleTemplateDto,
): Promise<WithSessionSync<ScheduleTemplate>> => {
  const res = await request.patch<WithSessionSync<ScheduleTemplate>>(
    `${ENDPOINTS.SCHEDULE_TEMPLATES}/${templateId}`,
    data,
  );
  return res.data;
};

export const deleteScheduleTemplate = async (
  templateId: string,
): Promise<WithSessionSync<{ message?: string }>> => {
  const res = await request.delete<WithSessionSync<{ message?: string }>>(
    `${ENDPOINTS.SCHEDULE_TEMPLATES}/${templateId}`,
  );
  return res.data;
};

// ─── Calendar ─────────────────────────────────────────────────────────────────
/**
 * `groupId` ixtiyoriy: berilmasa backend birinchi faol guruhni tanlaydi va
 * qaysi guruh ekanini `X-Calendar-Group-Id` header'ida qaytaradi (tenantda faol
 * guruh bo'lmasa — `{}` va header yo'q).
 */
export const getScheduleCalendar = async (params: {
  groupId?: string;
  year: number;
  month: number;
}): Promise<ScheduleCalendarResult> => {
  const res = await request.get<CalendarResponse>(
    `${ENDPOINTS.SCHEDULE_TEMPLATES}/calendar`,
    { params: { ...params, groupId: params.groupId || undefined } },
  );
  return {
    calendar: res.data,
    groupId: (res.headers["x-calendar-group-id"] as string | undefined) ?? null,
  };
};

export const generateSessions = async (
  data: GenerateSessionsDto,
): Promise<GenerateSessionsResponse> => {
  const res = await request.post<GenerateSessionsResponse>(
    `${ENDPOINTS.SCHEDULE_TEMPLATES}/generate-sessions`,
    data,
  );
  return res.data;
};

// ─── Exceptions ───────────────────────────────────────────────────────────────
export const createException = async (
  templateId: string,
  data: CreateExceptionDto,
): Promise<WithSessionSync<ScheduleException>> => {
  const res = await request.post<WithSessionSync<ScheduleException>>(
    `${ENDPOINTS.SCHEDULE_TEMPLATES}/${templateId}/exceptions`,
    data,
  );
  return res.data;
};

export const updateException = async (
  exceptionId: string,
  data: UpdateExceptionDto,
): Promise<WithSessionSync<ScheduleException>> => {
  const res = await request.patch<WithSessionSync<ScheduleException>>(
    `${ENDPOINTS.SCHEDULE_EXCEPTIONS}/${exceptionId}`,
    data,
  );
  return res.data;
};

export const deleteException = async (
  exceptionId: string,
): Promise<WithSessionSync<{ message?: string }>> => {
  const res = await request.delete<WithSessionSync<{ message?: string }>>(
    `${ENDPOINTS.SCHEDULE_EXCEPTIONS}/${exceptionId}`,
  );
  return res.data;
};
