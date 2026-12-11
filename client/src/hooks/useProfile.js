import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export const useProfile = () => {
    const queryClient = useQueryClient();
  
    const getAllUsers = useQuery({
        queryKey: ['allUsers'],
        queryFn: async () => {
            const res = await api.get('/users');
            return res.data;
        }
    });

    
    const getAllPartners = useQuery({
        queryKey: ['allPartners'],
        queryFn: async () => {
            const res = await api.get('/partners');
            return res.data;
        }
    });

    const updateUserProfile = useMutation({
        mutationFn: async ({ id, profileData }) => {
            const res = await api.patch(`/users/${id}`, profileData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['userProfiles'] });
        }
    });

    const deleteUserProfile = useMutation({
        mutationFn: async (id) => {
            const res = await api.delete(`/users/${id}`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['userProfiles'] });
        }
    });

    const updatePartnerProfile = useMutation({
        mutationFn: async ({ id, profileData }) => {
            const res = await api.patch(`/partners/${id}`, profileData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['partnerProfiles'] });
        }
    });

    const deletePartnerProfile = useMutation({
    mutationFn: async (id) => {
        const res = await api.delete(`/partners/${id}`);
        return res.data;
    },
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['partnerProfiles'] });
        queryClient.invalidateQueries({ queryKey: ['userProfiles'] });
    }
});

    const verifyPartnerProfile = useMutation({
        mutationFn: async (id) => {
            const res = await api.patch(`/partners/${id}/verify`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['partnerProfiles'] });
        }
    });

    return {

        allUsers: getAllUsers.data,
        allPartners: getAllPartners.data,

        updateUserProfile,
        deleteUserProfile,
        updatePartnerProfile,
        deletePartnerProfile,
        verifyPartnerProfile
    };
};      