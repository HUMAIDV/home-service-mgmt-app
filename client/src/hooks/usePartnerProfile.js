import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export const usePartnerProfile = () => {
    const queryClient = useQueryClient();

    const partnerProfileQuery = useQuery({
        queryKey: ['partner', 'profile'],
        queryFn: async () => {
            const res = await api.get('/partners/profile');
            return res.data;
        }
    });

    const updatePartnerProfile = useMutation({
        mutationFn: async (partnerData) => {
            const res = await api.patch('/partners/profile', partnerData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['partner', 'profile']
            });
        }
    });

    return {
        partner: partnerProfileQuery.data,
        isLoading: partnerProfileQuery.isLoading,
        isError: partnerProfileQuery.isError,
        updatePartnerProfile
    };
};