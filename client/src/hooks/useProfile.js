import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export const useProfile = (role) => {
    const queryClient = useQueryClient();

    const getAllUsers = useQuery({
        queryKey: ['profiles', 'allUsers'],
        queryFn: async () => {
            const res = await api.get('/users');
            return res.data;
        },
        enabled: role === 'admin',
    });

    const getAllPartners = useQuery({
        queryKey: ['profiles', 'allPartners'],
        queryFn: async () => {
            const res = await api.get('/partners');
            return res.data;
        },
        enabled: role === 'admin',
    });

    const partnerProfileQuery = useQuery({
        queryKey: ['profiles', 'partnerProfile'],
        queryFn: async () => {
            const res = await api.get('/partners/profile');
            return res.data;
        },
        enabled: role === 'partner',
    });

    const updateUserProfile = useMutation({
        mutationFn: async ({ id, profileData }) => {
            const res = await api.patch(`/users/${id}`, profileData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profiles'] });
        }
    });

    const deleteUserProfile = useMutation({
        mutationFn: async (id) => {
            const res = await api.delete(`/users/${id}`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profiles'] });
        }
    });

    const updatePartnerProfile = useMutation({
        mutationFn: async ({ id, profileData }) => {
            const res = await api.patch(`/partners/${id}`, profileData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profiles'] });
        }
    });

    const deletePartnerProfile = useMutation({
        mutationFn: async (id) => {
            const res = await api.delete(`/partners/${id}`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profiles'] });
        }
    });

    const verifyPartnerProfile = useMutation({
        mutationFn: async (id) => {
            const res = await api.patch(`/partners/${id}/verify`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profiles'] });
        }
    });

    return {

        allUsers: getAllUsers.data,
        allPartners: getAllPartners.data,

        partner: partnerProfileQuery.data,
        isLoading: partnerProfileQuery.isLoading,
        isError: partnerProfileQuery.isError,

        updateUserProfile,
        deleteUserProfile,
        updatePartnerProfile,
        deletePartnerProfile,
        verifyPartnerProfile
    };
};      