"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/src/api/fetcher";

export interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

const AUTH_QUERY_KEY = ["auth", "me"];

async function fetchCurrentUser(): Promise<User | null> {
  try {
    return await fetcher<User>("/api/auth/me");
  } catch {
    return null;
  }
}

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });

  const login = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
    router.push("/dashboard");
  }, [queryClient, router]);

  const logout = useCallback(async () => {
    try {
      await fetcher("/api/auth/logout", { method: "POST" });
    } catch {}
    queryClient.setQueryData(AUTH_QUERY_KEY, null);
    router.push("/login");
  }, [queryClient, router]);

  return {
    user: user ?? null,
    loading: isLoading,
    login,
    logout,
    isAuthenticated: !!user,
  };
}
