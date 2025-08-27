import { api } from '@/lib/api';
import { LoginInput, RegisterInput, RegisterPayload } from "../schemas/auth";



export const register = async (data: RegisterPayload) => {
  const response = await api.post(`/registration`, data);
  return response.data;
};

export const login = async (data: LoginInput) => {
  const response = await api.post(`/login`, data);
  return response.data;
};

export const logout = async (token: string) => {
  const response = await axios.post(`/auth/logout`, null, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
