import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import EditFeedback from '../components/common/EditFeedback';
import { useFeedbackById, useFeedbacks } from '../hooks/useFeedback';

vi.mock('../hooks/useFeedback', () => ({
    useFeedbackById: vi.fn(),
    useFeedbacks: vi.fn()
}));

const mockUpdateFeedback = vi.fn();

const mockFeedback = {
    _id: 'feedback1',
    rating: 4,
    comment: 'Good service!'
};

const renderComponent = () => {
    return render(
        <MemoryRouter initialEntries={['/edit-feedback/feedback1']}>
            <Routes>
                <Route path="/edit-feedback/:id" element={<EditFeedback />} />
            </Routes>
        </MemoryRouter>
    );
};

describe('EditFeedback Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useFeedbacks.mockReturnValue({
            updateFeedback: {
                mutateAsync: mockUpdateFeedback
            }
        });

        useFeedbackById.mockReturnValue({
            data: mockFeedback
        });
    });

    it('should render feedback form', () => {
        renderComponent();

        expect(screen.getByText('Record Feedback')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Update Feedback' })).toBeInTheDocument();
    });

    it('should prefill feedback fields', () => {
        renderComponent();

        expect(screen.getByPlaceholderText('5')).toHaveValue(4);
        expect(screen.getByPlaceholderText('Describe your experience...'))
            .toHaveValue('Good service!');
    });

    it('should update rating', () => {
        renderComponent();

        const ratingInput = screen.getByPlaceholderText('5');

        fireEvent.change(ratingInput, {
            target: { value: '3' }
        });

        expect(ratingInput).toHaveValue(3);
    });

    it('should update comment', () => {
        renderComponent();

        const commentInput = screen.getByPlaceholderText('Describe your experience...');

        fireEvent.change(commentInput, {
            target: { value: 'Very good service!' }
        });

        expect(commentInput).toHaveValue('Very good service!');
    });

    it('should update feedback successfully', async () => {
        mockUpdateFeedback.mockResolvedValue({ success: true });

        renderComponent();

        fireEvent.change(screen.getByPlaceholderText('5'), {
            target: { value: '3' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Update Feedback' }));

        await waitFor(() => {
            expect(mockUpdateFeedback).toHaveBeenCalledWith({
                id: 'feedback1',
                feedbackData: {
                    rating: 3,
                    comment: 'Good service!'
                }
            });
        });
    });

    it('should display server error when update fails', async () => {
        mockUpdateFeedback.mockRejectedValue({
            response: {
                data: {
                    message: 'Unable to update feedback'
                }
            }
        });

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Update Feedback' }));

        await waitFor(() => {
            expect(screen.getByText('Unable to update feedback')).toBeInTheDocument();
        });
    });

    it('should display fallback error when update fails without server message', async () => {
        mockUpdateFeedback.mockRejectedValue(new Error('Network error'));

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Update Feedback' }));

        await waitFor(() => {
            expect(screen.getByText('Failed to update feedback. Please try again.')).toBeInTheDocument();
        });
    });

    it('should not submit when rating is invalid', async () => {
        renderComponent();

        fireEvent.change(screen.getByPlaceholderText('5'), {
            target: { value: '6' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Update Feedback' }));

        await waitFor(() => {
            expect(mockUpdateFeedback).not.toHaveBeenCalled();
        });
    });
});