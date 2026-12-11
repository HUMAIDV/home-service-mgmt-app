import { create } from "zustand"
import api from "../services/api"

const useServiceStore = create((set,get) => ({
    services: [],
    loading: false,
    pending: false,

    getServices: async () => {
        set({ loading: true });
        try {
            const res = await api.get('/services');
            set({ services: res.data });
        } catch (error) {
            console.error('Error fetching services:', error);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    getServiceById: async (id) => {
        set({ loading: true });
        try {
            const res = await api.get(`/services/${id}`);
            return res.data;
        } catch (error) {
            console.error('Error fetching service:', error);
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    createService: async (serviceData) => {
        set({ pending: true });
        try {
            const res = await api.post('/services', serviceData);
            get().getServices();
            return res.data;
        } catch (error) {
            console.error('Error creating service:', error);
            throw error;
        } finally {
            set({ pending: false });
        }
    },

    updateService: async (id, serviceData) => {
        set({ pending: true });
        try {
            const res = await api.patch(`/services/${id}`, serviceData);
            get().getServices();
            return res.data;
        } catch (error) {
            console.error('Error updating service:', error);
            throw error;
        } finally {
            set({ pending: false });
        }
    },

    deleteService: async (id) => {
        set({ pending: true });
        try {
            await api.delete(`/services/${id}`);
            get().getServices();
        } catch (error) {
            console.error('Error deleting service:', error);
            throw error;
        } finally {
            set({ pending: false });
        }
    }
}));

export default useServiceStore;