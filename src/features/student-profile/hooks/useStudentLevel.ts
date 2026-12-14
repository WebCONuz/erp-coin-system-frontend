import { useMemo } from "react";
import { useAuth } from "@/features/auth/hooks/useLogin";
import { buildStudentLevels, getLevelProgress } from "../lib/level";

// Daraja chegaralari `GET /auth/me` → `rewardLevels` dan olinadi (student
// dashboard'idagi `rewards` bilan bir xil) — sidebar/profil alohida so'rov yubormaydi.
// `progress: null` — do'konda faol sovg'a yo'q yoki ma'lumot hali kelmagan.
export const useStudentLevel = (balance: number) => {
  const { user, isLoading } = useAuth();
  const rewards = user?.rewardLevels;

  const progress = useMemo(() => {
    const levels = buildStudentLevels(rewards);
    return levels ? getLevelProgress(balance, levels) : null;
  }, [rewards, balance]);

  return { progress, isLoading };
};
