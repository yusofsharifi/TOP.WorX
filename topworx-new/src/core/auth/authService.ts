import axios from 'axios';
import { API_URL } from '../../config';
import { AxiosError } from 'axios';

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
  },
});

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export const authService = {
  async login(credentials: { username: string; password: string }): Promise<LoginResponse> {
    const response = await axiosInstance.post('/v1/auth/login', `username=${credentials.username}&password=${credentials.password}`);
    return response.data;
  },

  async getCurrentUser() {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No token found');
    }
    const response = await axiosInstance.get('/v1/auth/me');
    return response.data;
  },

  async logout() {
    const token = localStorage.getItem('token');
    if (token) {
      await axiosInstance.post('/v1/auth/logout');
      localStorage.removeItem('token');
    }
  },

  async refreshToken(): Promise<string> {
    try {
      const response = await axiosInstance.post('/v1/auth/refresh');
      return response.data.token;
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      if (axiosError.isAxiosError) {
        const errorMessage = axiosError.response?.data?.message || 'Token refresh failed';
        throw new Error(errorMessage);
      }
      throw error;
    }
  },
};