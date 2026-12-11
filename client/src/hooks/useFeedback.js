import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export const useFeedbackById = (id) => {
    return useQuery({
        queryKey: ['feedback', 'byId', id],
        queryFn: async () => {
            const res = await api.get(`/feedbacks/${id}`);
            return res.data;
        },
        enabled: !!id
    });
};

export const useFeedbacks = () => {
    const queryClient = useQueryClient();

    const feedbacksQuery = useQuery({
        queryKey: ['feedbacks'],
        queryFn: async () => {
            const res = await api.get('/feedbacks');
            return res.data;
        }
    });

    const createFeedback = useMutation({
        mutationFn: async (feedbackData) => {
            const res = await api.post('/feedbacks', feedbackData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['feedbacks'] });
        }
    });

    const updateFeedback = useMutation({
        mutationFn: async ({ id, feedbackData }) => {
            const res = await api.patch(`/feedbacks/${id}`, feedbackData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['feedbacks'] });
        }
    });

    const deleteFeedback = useMutation({
        mutationFn: async (id) => {
            const res = await api.delete(`/feedbacks/${id}`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['feedbacks'] });
        }
    });

    return {
        feedbacks: feedbacksQuery.data,
        isLoading: feedbacksQuery.isLoading,
        isError: feedbacksQuery.isError,
        error: feedbacksQuery.error,

        createFeedback,
        updateFeedback,
        deleteFeedback
    };
};      