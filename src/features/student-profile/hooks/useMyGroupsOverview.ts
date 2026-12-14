import { useMyGroups } from "./useMyGroups";

// "Guruhlarim" kartalari — statistika (`stats`) va keyingi dars (`nextSession`)
// `GET /groups/me` javobida backend tomonidan hisoblanib keladi.
export const useMyGroupsOverview = () => {
  const { data, isLoading } = useMyGroups();
  return { data: data ?? [], isLoading };
};
