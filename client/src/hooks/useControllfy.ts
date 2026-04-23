import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export function useControllfyAuth() {
  const { data: user, isLoading, error } = trpc.auth.me.useQuery();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      utils.auth.me.invalidate();
      setLocation("/login");
    },
  });

  return {
    user,
    isLoading,
    error,
    isAuthenticated: !!user,
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
  };
}
