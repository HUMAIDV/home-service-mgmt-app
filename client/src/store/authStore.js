import { create } from "zustand"
import api from "../services/api"

const useAuthStore = create((set) => ({
    user: null,

    loading: false,

    checkAuth: async () => {
        try {
            set({ loading: true })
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
            set({ loading: true })
            const res = await api.post('/auth/register', formData);
            set({ user: res.data.user });
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    login: async (credentials) => {
        try {
            set({ loading: true })
            const res = await api.post('/auth/login', credentials);
            set({ user: res.data.user });
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    logout: async () => {
        try {
            await api.post('/auth/logout');
        } finally {
            set({ user: null });
        }
    },
}))

export default useAuthStore;