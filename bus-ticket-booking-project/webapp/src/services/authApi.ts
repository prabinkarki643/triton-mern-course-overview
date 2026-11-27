// src/services/authApi.ts
// One object of async methods. Each unwraps the API's envelope so the hooks
// above never see it.
//
// Why data.data? Axios puts the response body on response.data, and our
// controllers wrap success in their own { data: ... }. So `data` is the body
// and `data.data` is what is inside the envelope.
//
// The five OTP endpoints are the exception -- they return { message } at the
// top level, with no envelope, so they unwrap one level less.
import api from "./api";
import type {
  AuthResponse,
  ChangePasswordData,
  ForgotPasswordData,
  LoginData,
  MessageResponse,
  RegisterData,
  ResetPasswordData,
  User,
  VerifyEmailData,
} from "@/types/user";

export const authApi = {
  async register(payload: RegisterData): Promise<AuthResponse> {
    const { data } = await api.post<{ data: AuthResponse }>(
      "/auth/register",
      payload
    );
    return data.data;
  },

  async login(payload: LoginData): Promise<AuthResponse> {
    const { data } = await api.post<{ data: AuthResponse }>(
      "/auth/login",
      payload
    );
    return data.data;
  },

  async getMe(): Promise<User> {
    const { data } = await api.get<{ data: User }>("/auth/me");
    return data.data;
  },

  // --- No envelope below this line ---

  async forgotPassword(payload: ForgotPasswordData): Promise<MessageResponse> {
    const { data } = await api.post<MessageResponse>(
      "/auth/forgot-password",
      payload
    );
    return data;
  },

  async resetPassword(payload: ResetPasswordData): Promise<MessageResponse> {
    const { data } = await api.post<MessageResponse>(
      "/auth/reset-password",
      payload
    );
    return data;
  },

  async changePassword(payload: ChangePasswordData): Promise<MessageResponse> {
    const { data } = await api.post<MessageResponse>(
      "/auth/change-password",
      payload
    );
    return data;
  },

  async sendEmailVerifyOtp(): Promise<MessageResponse> {
    const { data } = await api.post<MessageResponse>(
      "/auth/send-email-verify-otp"
    );
    return data;
  },

  async verifyEmail(payload: VerifyEmailData): Promise<MessageResponse> {
    const { data } = await api.post<MessageResponse>(
      "/auth/verify-email",
      payload
    );
    return data;
  },
};
