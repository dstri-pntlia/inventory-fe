import { create } from "zustand";
import { RegisterInput, LoginInput, RegisterPayload } from "../schemas/auth";
import { register as registerAPI, login as loginAPI, logout as logoutAPI } from "../api/auth";

type User = {
  id: string;
  username: string;
  email: string;
  role: "ADMIN" | "USER";
  fullName: string;
};

type AuthStore = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;

  registerUser: (data: RegisterPayload) => Promise<void>;
  loginUser: (data: LoginInput) => Promise<void>;
  logoutUser: () => Promise<void>;
  checkAuth: () => Promise<void>;
  initialize: () => Promise<void>;
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  registerUser: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await registerAPI(data);


      set({ isLoading: false });
      return;
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Registration failed",
        isLoading: false,
      });
      throw error;
    }
  },

  loginUser: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await loginAPI(data);
      const token = response.data?.token;
      if (!token) throw new Error("Token not found in response");

      localStorage.setItem("token", token);

      set({ token, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Login failed",
        isLoading: false,
      });
      return null;
    }
  },

  //Logout user
  logoutUser: async () => {
    set({ isLoading: true });
    try {
      const { token } = get();
      if (token) {
        await logoutAPI(token);
      }
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      set({ user: null, token: null, isLoading: false });
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      set({ user: null, token: null, isLoading: false });
    }
  },

  // ✅ Check if token and user exist
  checkAuth: async () => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (token && user) {
      set({ token, user: JSON.parse(user) });
    } else {
      set({ user: null, token: null });
    }
  },

  // ✅ Initialize auth state
  initialize: async () => {
    await get().checkAuth();
  },
}));
