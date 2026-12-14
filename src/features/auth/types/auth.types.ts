import type { TenantOrgType } from "@/features/tenants/types";
import type { SessionTypeConfig } from "@/features/sessions/types";
import type { RewardLevels } from "@/features/student-profile/types";

export interface LoginDto {
  username: string;
  password: string;
}

/** `GET /auth/me` → `tenant` / `activeTenant`. */
export interface ActiveTenant {
  id: string;
  name: string;
  slug: string;
  type: TenantOrgType | null;
  isActive: boolean;
  /** "Bugun", "dars boshlandimi" hisoblari uchun. */
  timezone: string;
  /** Teacher bir martada bitta o'quvchiga bera oladigan maksimal coin; `null` — cheklov yo'q. */
  teacherCoinLimit: number | null;
}

/** Admin harakatini kutayotgan xaridlar (sidebar badge'i, Xaridlar tab sonlari). */
export interface PurchaseBadges {
  pendingPurchases: number;
  approvedPurchases: number;
  /** pending + approved */
  purchasesToHandle: number;
}

export interface UserMe {
  id: string;
  username: string;
  phone: string;
  fullName: string;
  email: string | null;
  avatarUrl: string | null;
  parentPhone: string | null;
  isActive?: boolean;
  archivedAt: boolean | null;
  archivedById: string | null;
  tenantId: string;
  role: {
    id: string;
    name: string;
    displayName: string;
    /** creator 100 › super_admin 90 › admin 60 › teacher 40 › student 20 */
    level: number;
  };
  wallet: {
    balance: number;
  };
  // O'z tenanti; super_admin/creator uchun — system tenant (odatda type: null).
  tenant: ActiveTenant | null;
  /**
   * Ishlash kerak bo'lgan tenant. admin/teacher/student — `tenant` bilan bir xil;
   * super_admin/creator — `?tenantId=` dagi tenant (topilmasa `null`).
   */
  activeTenant: ActiveTenant | null;
  /** `GET /sessions/types` javobi bilan bir xil. */
  sessionTypes: SessionTypeConfig[];
  /** Faqat admin/super_admin/creator (tenant tanlangan bo'lsa); boshqalarda `null`. */
  badges: PurchaseBadges | null;
  /** Faqat student — do'kondagi faol sovg'alar narxi oralig'i. */
  rewardLevels: RewardLevels | null;
}

export interface ResponseUserMe {
  status: string;
  message: string;
  data: UserMe;
}

export interface ResponseLogin {
  status: string;
  message: string;
  user: {
    id: string;
    username: string;
    phone: string;
    fullName: string;
    role: string;
    tenantId: string;
  };
}
