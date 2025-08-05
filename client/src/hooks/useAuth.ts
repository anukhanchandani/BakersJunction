import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (res.status === 401) {
          console.log("Auth check: User not authenticated (401)");
          return null; // Not authenticated
        }
        
        if (!res.ok) {
          console.error(`Auth check failed: ${res.status} ${res.statusText}`);
          throw new Error(`${res.status}: ${res.statusText}`);
        }
        
        const userData = await res.json();
        console.log("Auth check successful:", userData.email);
        return userData;
      } catch (error) {
        console.error("Auth check failed:", error);
        return null;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchInterval: false,
    refetchIntervalInBackground: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
  };
}