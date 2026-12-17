import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export const useServiceById = (id) => {
    return useQuery({
        queryKey: ['services', 'byId', id],
        queryFn: async () => {
            const res = await api.get(`/services/${id}`);
            return res.data;
        },
        enabled: !!id
    });
};

export const useServices = (role) => {
    const queryClient = useQueryClient();

    const servicesQuery = useQuery({
        queryKey: ['services'],
        queryFn: async () => {
            const res = await api.get('/services');
            return res.data;
        }
    });

    const servicesQueryForAdmin = useQuery({
        queryKey: ['servicesForAdmin'],
        queryFn: async () => {
            const res = await api.get('/services/for-admin');
            return res.data;
        },
        enabled: role === 'admin',
    });

    const createService = useMutation({
        mutationFn: async (serviceData) => {
            const res = await api.post('/services', serviceData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services', 'servicesForAdmin'] });
        }
    });

    const updateService = useMutation({
        mutationFn: async ({ id, serviceData }) => {
            const res = await api.patch(`/services/${id}`, serviceData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services', 'servicesForAdmin'] });
        }
    });

    const deleteService = useMutation({
        mutationFn: async (id) => {
            const res = await api.delete(`/services/${id}`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services', 'servicesForAdmin'] });
        }
    });

    return {
        services: servicesQuery.data,
        isLoading: servicesQuery.isLoading,
        isError: servicesQuery.isError,
        error: servicesQuery.error,

        servicesQueryForAdmin,
        createService,
        updateService,
        deleteService
    };
};