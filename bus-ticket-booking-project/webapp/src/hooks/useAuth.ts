// src/hooks/useAuth.ts
"use client";

// There is no AuthContext in this app, and that is deliberate. The current
// user IS the React Query cache entry under ["auth","user"], fed by
// GET /auth/me. One cache, one source of truth, and every component that
// needs the user calls useCurrentUser().
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi } from "@/services/authApi";
import { getToken, removeToken, setToken } from "@/lib/auth";
import type {
  ChangePasswordData,
  ForgotPasswordData,
  LoginData,
  RegisterData,
  ResetPasswordData,
  User,
  VerifyEmailData,
} from "@/types/user";

// Centralised query keys -- one source of truth for cache invalidation.
export const authKeys = {
  all: ["auth"] as const,
  user: () => [...authKeys.all, "user"] as const,
};

// Where each role lands after logging in.
function homeFor(user: User): string {
  return user.role === "operator" ? "/operator/dashboard" : "/";
}

export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.user(),
    queryFn: () => authApi.getMe(),
    // No token means no point asking. The query stays idle rather than
    // firing a request guaranteed to 401.
    enabled: !!getToken(),
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: LoginData) => authApi.login(payload),
    onSuccess: (data) => {
      setToken(data.token);
      // Seed the cache from the login response rather than refetching.
      queryClient.setQueryData<User>(authKeys.user(), data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      router.push(homeFor(data.user));
      // Server Components already rendered still hold the PRE-login cookie,
      // so the navbar would still say "Log in". refresh() re-renders them.
      router.refresh();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Login failed");
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: RegisterData) => authApi.register(payload),
    onSuccess: (data) => {
      setToken(data.token);
      queryClient.setQueryData<User>(authKeys.user(), data.user);
      toast.success(`Welcome to BookBusTicket, ${data.user.name}!`);
      router.push(homeFor(data.user));
      router.refresh();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Registration failed");
    },
  });
}

// A plain function, not a mutation -- logging out talks to nobody.
export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return () => {
    removeToken();
    queryClient.clear();
    toast.success("Logged out");
    router.push("/login");
    router.refresh();
  };
}

// --- OTP flows ------------------------------------------------------------
// These five show the SERVER's own message, so the wording lives in one
// place (the controller) rather than being duplicated on the client.

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordData) =>
      authApi.forgotPassword(payload),
    onSuccess: (data) => toast.success(data.message),
    onError: (error: Error) =>
      toast.error(error.message || "Failed to send reset code"),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordData) => authApi.resetPassword(payload),
    onSuccess: (data) => toast.success(data.message),
    onError: (error: Error) =>
      toast.error(error.message || "Failed to reset password"),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordData) =>
      authApi.changePassword(payload),
    onSuccess: (data) => toast.success(data.message),
    onError: (error: Error) =>
      toast.error(error.message || "Failed to change password"),
  });
}

export function useSendEmailVerifyOtp() {
  return useMutation({
    mutationFn: () => authApi.sendEmailVerifyOtp(),
    onSuccess: (data) => toast.success(data.message),
    onError: (error: Error) =>
      toast.error(error.message || "Failed to send verification code"),
  });
}

export function useVerifyEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: VerifyEmailData) => authApi.verifyEmail(payload),
    onSuccess: (data) => {
      toast.success(data.message);
      // emailVerified just changed -- refetch so every badge updates.
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
    },
    onError: (error: Error) =>
      toast.error(error.message || "Failed to verify email"),
  });
}
