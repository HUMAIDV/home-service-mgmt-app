import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export const useServiceRequestById = (id) => {
    return useQuery({
        queryKey: ['serviceRequests', 'byId', id],
        queryFn: async () => {
            const res = await api.get(`/service-requests/${id}`);
            return res.data;
        },
        enabled: !!id
    });
};

export const useServiceRequests = (role) => {
    const queryClient = useQueryClient();

    const serviceRequestsQuery = useQuery({
        queryKey: ['serviceRequests'],
        queryFn: async () => {
            const res = await api.get('/service-requests');
            return res.data;
        },
        enabled: role === 'admin',
    });

    const serviceRequestsByUserIdQuery = useQuery({
        queryKey: ['serviceRequests', 'serviceRequestsByUserId'],
        queryFn: async () => {
            const res = await api.get('/service-requests/user');
            return res.data;
        },
        enabled: role === 'customer',
    });

    const pendingServiceRequestsQueryForPartner = useQuery({
        queryKey: ['serviceRequests', 'pendingServiceRequestsForPartner'],
        queryFn: async () => {
            const res = await api.get('/service-requests/pending-partner');
            return res.data;
        },
        enabled: role === 'partner',
    });

    const acceptedServiceRequestsQueryForPartner = useQuery({
        queryKey: ['serviceRequests', 'acceptedServiceRequestsForPartner'],
        queryFn: async () => {
            const res = await api.get('/service-requests/accepted-partner');
            return res.data;
        },
        enabled: role === 'partner',
    });

    const createServiceRequest = useMutation({
        mutationFn: async (serviceRequestData) => {
            const res = await api.post('/service-requests', serviceRequestData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
        }
    });

    const updateServiceRequest = useMutation({
        mutationFn: async ({ id, serviceRequestData }) => {
            const res = await api.patch(`/service-requests/${id}`, serviceRequestData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
        }
    });

    const deleteServiceRequest = useMutation({
        mutationFn: async (id) => {
            const res = await api.delete(`/service-requests/${id}`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
        }
    });

    const acceptServiceRequest = useMutation({
        mutationFn: async (id) => {
            const res = await api.patch(`/service-requests/${id}/accept`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
        }
    });

    const updateServiceRequestStatus = useMutation({
        mutationFn: async ({id, status}) => {
            const res = await api.patch(`/service-requests/${id}/update-status`, {status});
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
        }
    });

    const cancelServiceRequest = useMutation({
        mutationFn: async (id) => {
            const res = await api.patch(`/service-requests/${id}/cancel`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
        }
    });

    return {
        serviceRequests: serviceRequestsQuery.data,
        isLoading: serviceRequestsQuery.isLoading,
        isError: serviceRequestsQuery.isError,
        error: serviceRequestsQuery.error,

        serviceRequestsByUserId: serviceRequestsByUserIdQuery.data,
        isLoadingByUserId: serviceRequestsByUserIdQuery.isLoading,
        isErrorByUserId: serviceRequestsByUserIdQuery.isError,
        errorByUserId: serviceRequestsByUserIdQuery.error,

        pendingServiceRequestsForPartner: pendingServiceRequestsQueryForPartner.data,
        isLoadingForPendingPartner: pendingServiceRequestsQueryForPartner.isLoading,
        isErrorForPendingPartner: pendingServiceRequestsQueryForPartner.isError,
        errorForPendingPartner: pendingServiceRequestsQueryForPartner.error,

        acceptedServiceRequestsForPartner: acceptedServiceRequestsQueryForPartner.data,
        isLoadingForAcceptedPartner: acceptedServiceRequestsQueryForPartner.isLoading,
        isErrorForAcceptedPartner: acceptedServiceRequestsQueryForPartner.isError,
        errorForAcceptedPartner: acceptedServiceRequestsQueryForPartner.error,

        createServiceRequest,
        updateServiceRequest,
        deleteServiceRequest,
        acceptServiceRequest,
        updateServiceRequestStatus,
        cancelServiceRequest,
    };
};      