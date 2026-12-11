import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import CreateFeedback from '../components/common/CreateFeedback';
import { useFeedbacks } from '../hooks/useFeedback';

vi.mock('../hooks/useFeedback', () => ({
    useFeedbacks: vi.fn()
}));

const mockCreateFeedback = vi.fn();

const renderComponent = () => {
    return render(
        <MemoryRouter initialEntries={['/feedback/request1']}>
            <Routes>
                <Route path="/feedback/:id" element={<CreateFeedback />} />
            </Routes>
        </MemoryRouter>
    );
};

describe('CreateFeedback Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useFeedbacks.mockReturnValue({
            createFeedback: {
                mutateAsync: mockCreateFeedback
            }
        });
    });

    it('should render feedback form', () => {
        renderComponent();

        expect(screen.getByText('Record Feedback')).toBeInTheDocument();
        expect(screen.getByText('Rating')).toBeInTheDocument();
        expect(screen.getByText('Comment')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Add Feedback' })).toBeInTheDocument();
    });

    it('should have default rating of 5', () => {
        renderComponent();

        expect(screen.getByPlaceholderText('5')).toHaveValue(5);
    });

    it('should update rating', () => {
        renderComponent();

        const ratingInput = screen.getByPlaceholderText('5');

        fireEvent.change(ratingInput, {
            target: { value: '4' }
        });

        expect(ratingInput).toHaveValue(4);
    });

    it('should update comment', () => {
        renderComponent();

        const commentInput = screen.getByPlaceholderText('Describe your experience...');

        fireEvent.change(commentInput, {
            target: { value: 'Excellent service!' }
        });

        expect(commentInput).toHaveValue('Excellent service!');
    });

    it('should create feedback successfully', async () => {
        mockCreateFeedback.mockResolvedValue({ success: true });

        renderComponent();

        fireEvent.change(screen.getByPlaceholderText('Describe your experience...'), {
            target: { value: 'Excellent service!' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Add Feedback' }));

        await waitFor(() => {
            expect(mockCreateFeedback).toHaveBeenCalledWith({
                requestId: 'request1',
                rating: 5,
                comment: 'Excellent service!'
            });
        });
    });

    it('should display server error when feedback creation fails', async () => {
        mockCreateFeedback.mockRejectedValue({
            response: {
                data: {
                    message: 'Feedback already exists'
                }
            }
        });

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Add Feedback' }));

        await waitFor(() => {
            expect(screen.getByText('Feedback already exists')).toBeInTheDocument();
        });
    });

    it('should display fallback error when creation fails without server message', async () => {
        mockCreateFeedback.mockRejectedValue(new Error('Network error'));

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Add Feedback' }));

        await waitFor(() => {
            expect(screen.getByText('Failed to create feedback. Please try again.')).toBeInTheDocument();
        });
    });

    it('should not submit when rating is invalid', async () => {
        renderComponent();

        fireEvent.change(screen.getByPlaceholderText('5'), {
            target: { value: '0' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Add Feedback' }));

        await waitFor(() => {
            expect(mockCreateFeedback).not.toHaveBeenCalled();
        });
    });
});