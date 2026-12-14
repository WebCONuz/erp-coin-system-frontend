import { useAuth } from "@/features/auth/hooks/useLogin";

// Ishlanayotgan tenant `GET /auth/me` → `activeTenant` da keladi:
// admin/teacher/student — o'z tenanti, super_admin/creator — `?tenantId=` dagi
// tenant (interceptor qo'shadi). Tenant almashganda `me` qayta so'raladi
// (query hash faol tenantni o'z ichiga oladi), shuning uchun alohida
// `GET /tenants/:id` kerak emas.
export const useCurrentTenant = () => {
  const { user, isLoading } = useAuth();
  const tenantType = user?.activeTenant?.type;

  return {
    tenantType,
    isLoading,
    isLearningCenter: tenantType === "learning_center",
  };
};
