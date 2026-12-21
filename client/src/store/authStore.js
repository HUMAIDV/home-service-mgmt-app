import { create } from "zustand"
import api from "../services/api"

const useAuthStore = create((set) => ({
    user: null,

    loading: true,

    checkAuth: async () => {
        try {
            const res = await api.get('/auth/me')
            set({ user: res.data.user })
        } catch (error) {
            set({ user: null })
        } finally {
            set({ loading: false })
        }
    },

    register: async (formData) => {
        try {
            const res = await api.post('/auth/register', formData);
            set({ user: res.data.user });
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        }
    },

    login: async (credentials) => {
        try {
            const res = await api.post('/auth/login', credentials);
            set({ user: res.data.user });
            return res.data.user;
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    },

    logout: async () => {
        try {
            await api.post('/auth/logout');
            set({ user: null });
        } catch (error) {
            console.error('Logout failed:', error);
            throw error;
        }
    },
}))

export default useAuthStore;