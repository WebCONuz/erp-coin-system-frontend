import type { CoinReversalFields } from "@/types";
import type { PurchaseStatus } from "@/features/purchases/types";

export interface DashboardSession {
  id: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  sessionType: string;
  topic?: string | null;
  group: { id: string; name: string };
  room?: { id: string; name: string };
  subject?: { id: string; name: string } | null;
}

// Teskari yozuv maydonlari (reversalOfId / reversal) bilan.
export interface DashboardTransaction extends CoinReversalFields {
  id: string;
  amount: number;
  direction: "earn" | "deduct";
  sourceType: string;
  note?: string | null;
  createdAt: string;
}

export interface DashboardPendingPurchase {
  id: string;
  coinSpent: number;
  status: PurchaseStatus;
  purchasedAt: string;
  // null — hali topshirilmagan.
  deliveredAt: string | null;
  reward: { id: string; title: string; imageUrl: string | null };
}

// Do'kondagi faol sovg'alar narxi oralig'i — GardenPath darajalari shundan hisoblanadi.
// Faol sovg'a bo'lmasa: minPrice/maxPrice = null, activeCount = 0.
export interface RewardLevels {
  minPrice: number | null;
  maxPrice: number | null;
  activeCount: number;
}

/** Eng arzon faol sovg'a (narxlari teng bo'lsa — avval qo'shilgani). */
export interface CheapestReward {
  id: string;
  title: string;
  coinPrice: number;
  /** Nisbiy yo'l — oldiga `VITE_API_URL` qo'shiladi. */
  imageUrl: string | null;
}

export interface DashboardRewards extends RewardLevels {
  /** Faol sovg'a bo'lmasa `null`. */
  cheapest: CheapestReward | null;
}

export interface DashboardResponse {
  student: { id: string; fullName: string; avatarUrl: string | null };
  wallet: { balance: number; weekDelta: number; monthDelta: number };
  attendance: {
    last30Days: {
      totalSessions: number;
      presentCount: number;
      absentCount: number;
      attendanceRate: number;
      homeworkDoneCount: number;
      homeworkRate: number;
    };
  };
  todaySessions: DashboardSession[];
  upcomingSessions: DashboardSession[];
  recentTransactions: DashboardTransaction[];
  purchases: {
    pendingCount: number;
    recent: DashboardPendingPurchase[];
  };
  rewards: DashboardRewards;
}
