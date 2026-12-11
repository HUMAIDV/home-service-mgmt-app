import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export const useRecurringScheduleById = (id) => {
    return useQuery({
        queryKey: ['recurringSchedules', 'byId', id],
        queryFn: async () => {
            const res = await api.get(`/recurring-schedules/${id}`);
            return res.data;
        },
        enabled: !!id
    });
};

export const useRecurringSchedules = () => {
    const queryClient = useQueryClient();

    const recurringSchedulesQuery = useQuery({
        queryKey: ['recurringSchedules'],
        queryFn: async () => {
            const res = await api.get('/recurring-schedules');
            return res.data;
        }
    });

    const createRecurringSchedule = useMutation({
        mutationFn: async (recurringScheduleData) => {
            const res = await api.post('/recurring-schedules', recurringScheduleData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['recurringSchedules'] });
        }
    });

    const updateRecurringSchedule = useMutation({
        mutationFn: async ({ id, recurringScheduleData }) => {
            const res = await api.patch(`/recurring-schedules/${id}`, recurringScheduleData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['recurringSchedules'] });
        }
    });

    const deleteRecurringSchedule = useMutation({
        mutationFn: async (id) => {
            console.log('Deleting schedule with ID:', id); // Debugging line
            const res = await api.delete(`/recurring-schedules/${id}`);
            console.log("Respd", res)
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['recurringSchedules'] });
        }
    });

    return {
        recurringSchedules: recurringSchedulesQuery.data,
        isLoading: recurringSchedulesQuery.isLoading,
        isError: recurringSchedulesQuery.isError,
        error: recurringSchedulesQuery.error,

        createRecurringSchedule,
        updateRecurringSchedule,
        deleteRecurringSchedule
    };
};      