import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "./useAuth";
import { getStudentWorkspace } from "@/lib/student.functions";

export function useStudentWorkspace() {
  const { user } = useAuth();
  const load = useServerFn(getStudentWorkspace);
  return useQuery({ queryKey: ["student-workspace", user?.id], queryFn: () => load(), enabled: Boolean(user) });
}