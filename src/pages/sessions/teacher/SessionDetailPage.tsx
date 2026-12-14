import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CalendarX2 } from "lucide-react";
import { BackListButton } from "@/components/shared/back";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";
import { useSessionRoster } from "@/features/sessions/hooks";
import { SessionHeader } from "@/features/sessions/components";
import { TeacherSessionForm } from "@/features/teacher-profile/components/sessions";

const SessionDetailPage = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  // Bitta so'rov: roster javobida to'liq sessiya ham keladi.
  const {
    data: roster,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useSessionRoster(id ?? "");
  const session = roster?.session;

  return (
    <div className="space-y-4 sm:space-y-5">
      <BackListButton title={t("teacherNav.sessions")} />

      {isLoading ? (
        <div aria-busy="true" className="space-y-4">
          <Skeleton className="h-36 rounded-2xl" />
          <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
            <Skeleton className="h-96 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        </div>
      ) : isError && !session ? (
        <ErrorState onRetry={() => refetch()} isRetrying={isFetching} />
      ) : !session ? (
        <div className="rounded-2xl border bg-card">
          <EmptyState icon={CalendarX2} title={t("sessions.notFound")} />
        </div>
      ) : (
        <>
          <SessionHeader session={session} />
          <TeacherSessionForm session={session} />
        </>
      )}
    </div>
  );
};

export default SessionDetailPage;
