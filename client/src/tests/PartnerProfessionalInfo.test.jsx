import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PartnerProfessionalInfo from '../pages/partner/PartnerProfessionalInfo';
import { usePartnerProfile } from '../hooks/usePartnerProfile';
import { useServices } from '../hooks/useServices';
import { useProfile } from '../hooks/useProfile';

vi.mock('../hooks/usePartnerProfile', () => ({
    usePartnerProfile: vi.fn()
}));

vi.mock('../hooks/useServices', () => ({
    useServices: vi.fn()
}));

vi.mock('../hooks/useProfile', () => ({
    useProfile: vi.fn()
}));

const mockUpdatePartner = vi.fn();

const mockPartner = {
    _id: 'partner1',
    skills: [
        { _id: 'service1' }
    ],
    experience: 3,
    availability: [
        {
            day: 'Monday',
            startTime: '09:00',
            endTime: '18:00'
        }
    ],
    verificationStatus: 'verified'
};

const mockServices = [
    { _id: 'service1', name: 'Cleaning' },
    { _id: 'service2', name: 'Plumbing' }
];

const renderComponent = () => render(<PartnerProfessionalInfo />);

describe('PartnerProfessionalInfo Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        usePartnerProfile.mockReturnValue({
            partner: mockPartner,
            isLoading: false
        });

        useServices.mockReturnValue({
            services: mockServices,
            isLoading: false
        });

        useProfile.mockReturnValue({
            updatePartnerProfile: {
                mutateAsync: mockUpdatePartner,
                isPending: false
            }
        });
    });

    it('should display loading state when partner information is loading', () => {
        usePartnerProfile.mockReturnValue({
            partner: null,
            isLoading: true
        });

        renderComponent();

        expect(
            screen.getByText('Loading professional information...')
        ).toBeInTheDocument();
    });

    it('should display loading state when services are loading', () => {
        useServices.mockReturnValue({
            services: [],
            isLoading: true
        });

        renderComponent();

        expect(
            screen.getByText('Loading professional information...')
        ).toBeInTheDocument();
    });

    it('should display message when partner profile is unavailable', () => {
        usePartnerProfile.mockReturnValue({
            partner: null,
            isLoading: false
        });

        renderComponent();

        expect(
            screen.getByText('Partner profile not found.')
        ).toBeInTheDocument();
    });

    it('should render professional information', async () => {
        renderComponent();

        expect(screen.getByText('Professional Information')).toBeInTheDocument();
        expect(screen.getByText('Services you provide')).toBeInTheDocument();
        expect(screen.getByText('Experience (years)')).toBeInTheDocument();
        expect(screen.getByText('Working Availability')).toBeInTheDocument();

        expect(
            await screen.findByText('verified')
        ).toBeInTheDocument();
    });

    it('should prefill experience from partner profile', () => {
        renderComponent();

        expect(screen.getByDisplayValue('3')).toBeInTheDocument();
    });

    it('should preselect partner skills', async () => {
        renderComponent();

        await waitFor(() => {
            expect(screen.getByLabelText('Cleaning')).toBeChecked();
        });

        expect(screen.getByLabelText('Plumbing')).not.toBeChecked();
    });

    it('should prefill partner availability', () => {
        renderComponent();

        const checkboxes = screen.getAllByRole('checkbox');

        // First two checkboxes are services.
        // The next seven are weekdays.
        expect(checkboxes[2]).toBeChecked();
    });

    it('should allow selecting and deselecting services', async () => {
        renderComponent();

        const plumbingCheckbox = screen.getByLabelText('Plumbing');

        fireEvent.click(plumbingCheckbox);

        expect(plumbingCheckbox).toBeChecked();

        fireEvent.click(plumbingCheckbox);

        expect(plumbingCheckbox).not.toBeChecked();
    });

    it('should allow updating experience', () => {
        renderComponent();

        const experienceInput = screen.getByDisplayValue('3');

        fireEvent.change(experienceInput, {
            target: { value: '5' }
        });

        expect(screen.getByDisplayValue('5')).toBeInTheDocument();
    });

    it('should allow selecting an availability day', () => {
        renderComponent();

        const checkboxes = screen.getAllByRole('checkbox');
        const tuesdayCheckbox = checkboxes[3];

        fireEvent.click(tuesdayCheckbox);

        expect(tuesdayCheckbox).toBeChecked();
    });

    it('should allow updating availability time', () => {
        renderComponent();

        const startTimeInput = screen.getByDisplayValue('09:00');

        fireEvent.change(startTimeInput, {
            target: { value: '10:00' }
        });

        expect(screen.getByDisplayValue('10:00')).toBeInTheDocument();
    });

    it('should update professional information successfully', async () => {
        mockUpdatePartner.mockResolvedValue({});

        renderComponent();

        fireEvent.change(screen.getByDisplayValue('3'), {
            target: { value: '5' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

        await waitFor(() => {
            expect(mockUpdatePartner).toHaveBeenCalledWith({
                id: 'partner1',
                profileData: {
                    skills: ['service1'],
                    experience: 5,
                    availability: [
                        {
                            day: 'Monday',
                            startTime: '09:00',
                            endTime: '18:00'
                        }
                    ]
                }
            });
        });

        expect(
            await screen.findByText('Professional information updated successfully.')
        ).toBeInTheDocument();
    });

    it('should display error when professional information update fails', async () => {
        mockUpdatePartner.mockRejectedValue({
            response: {
                data: { message: 'Unable to update profile' }
            }
        });

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

        expect(
            await screen.findByText('Unable to update profile')
        ).toBeInTheDocument();
    });
});