import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { CalendarClock, ChevronRight, Users } from "lucide-react";
import type { MyGroupItem, MyGroupNextSession } from "../../types";
import { getGroupAccent } from "./groupAccent";

// Date.getDay() tartibida: 0 — yakshanba.
const WEEKDAY_KEYS = [
  "plans.weekday.sunday",
  "plans.weekday.monday",
  "plans.weekday.tuesday",
  "plans.weekday.wednesday",
  "plans.weekday.thursday",
  "plans.weekday.friday",
  "plans.weekday.saturday",
];

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function nextSessionLabel(
  t: TFunction,
  session: MyGroupNextSession | null,
) {
  if (!session) return null;
  const weekday = t(WEEKDAY_KEYS[new Date(session.sessionDate).getDay()]);
  return [
    [weekday, session.startTime].filter(Boolean).join(", "),
    session.room?.name,
  ]
    .filter(Boolean)
    .join(" · ");
}

export const MyGroupCard = ({ data }: { data: MyGroupItem }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const accent = getGroupAccent(data.id);
  const { stats } = data;
  const nextLabel = nextSessionLabel(t, data.nextSession);

  return (
    <button
      type="button"
      onClick={() => navigate(`/student/groups/${data.id}`)}
      className="text-left rounded-2xl border border-border bg-card overflow-hidden transition-shadow hover:shadow-md"
    >
      <div className={`h-1.5 ${accent.bar}`} />

      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-xs font-semibold ${accent.bg} ${accent.text}`}
            >
              {initials(data.name)}
            </div>
            <div className="min-w-0">
              <h4 className="text-base font-semibold text-foreground truncate">
                {data.name}
              </h4>
              <p className="text-xs text-muted-foreground truncate">
                {data.course.title}
              </p>
            </div>
          </div>
          {!data.isActive && (
            <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive">
              {t("common.inactive")}
            </span>
          )}
        </div>

        <p className="text-xs text-muted-foreground mt-3">{data.teacher.fullName}</p>

        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-border text-center">
          <div>
            <p className="font-heading text-base font-bold text-coin-ink">
              {stats.coinThisMonth}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {t("studentProfile.groups.coinThisMonth")}
            </p>
          </div>
          <div>
            <p className="font-heading text-base font-bold text-primary">
              {/* Davrda yo'qlama yozuvi bo'lmasa `null` — "0%" emas. */}
              {stats.attendanceRate !== null ? `${stats.attendanceRate}%` : "—"}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {t("students.detail.attendance")}
            </p>
          </div>
          <div>
            <p className="font-heading text-base font-bold text-foreground">
              {stats.homeworkDone}/{stats.homeworkTotal}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {t("studentProfile.groups.assignments")}
            </p>
          </div>
        </div>

        {nextLabel && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3 bg-muted/55 rounded-lg px-2.5 py-2">
            <CalendarClock size={13} className="shrink-0" />
            {t("studentProfile.groups.nextLesson")}{" "}
            <b className="text-foreground">{nextLabel}</b>
          </div>
        )}

        <div className="flex items-center justify-between mt-3">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users size={12} />
            {t("studentProfile.groups.studentsCount", {
              count: data._count.students,
            })}
          </span>
          <span className="flex items-center gap-0.5 text-xs font-medium text-primary">
            {t("studentProfile.groups.history")}
            <ChevronRight size={13} />
          </span>
        </div>
      </div>
    </button>
  );
};
