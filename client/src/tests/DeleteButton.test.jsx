import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DeleteButton from '../components/common/DeleteButton';

describe('DeleteButton Component', () => {

    it('should render delete button', () => {
        render(<DeleteButton onDelete={vi.fn()} id="service1" />);

        expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should call confirm when clicked', () => {

        render(<DeleteButton onDelete={vi.fn()} id="service1" />);

        fireEvent.click(screen.getByRole('button'));

        expect(screen.getByText('Confirm Deletion')).toBeInTheDocument();
    });

    it('should call onDelete with the provided id when confirmed', () => {
        const onDelete = vi.fn();

        render(<DeleteButton onDelete={onDelete} id="service1" />);

        fireEvent.click(screen.getByRole('button'));
        expect(screen.getByText('Confirm Deletion')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', {name: 'Delete'}));

        expect(onDelete).toHaveBeenCalledWith('service1');
    });

    it('should not call onDelete when deletion is cancelled', () => {
        const onDelete = vi.fn();

        render(<DeleteButton onDelete={onDelete} id="service1" />);

        fireEvent.click(screen.getByRole('button'));
        expect(screen.getByText('Confirm Deletion')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));

        expect(onDelete).not.toHaveBeenCalled();
    });

    it('should call onDelete only once per confirmed click', () => {
        const onDelete = vi.fn();

        render(<DeleteButton onDelete={onDelete} id="service1" />);

        fireEvent.click(screen.getByRole('button'));
        expect(screen.getByText('Confirm Deletion')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', {name: 'Delete'}));

        expect(onDelete).toHaveBeenCalledTimes(1);
    });
});