import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DeleteButton from '../components/common/DeleteButton';

describe('DeleteButton Component', () => {
    beforeEach(() => {
        vi.stubGlobal('confirm', vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('should render delete button', () => {
        render(<DeleteButton onDelete={vi.fn()} id="service1" />);

        expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should call confirm when clicked', () => {
        confirm.mockReturnValue(true);

        render(<DeleteButton onDelete={vi.fn()} id="service1" />);

        fireEvent.click(screen.getByRole('button'));

        expect(confirm).toHaveBeenCalledWith(
            'Are you sure you want to delete'
        );
    });

    it('should call onDelete with the provided id when confirmed', () => {
        const onDelete = vi.fn();
        confirm.mockReturnValue(true);

        render(<DeleteButton onDelete={onDelete} id="service1" />);

        fireEvent.click(screen.getByRole('button'));

        expect(onDelete).toHaveBeenCalledWith('service1');
    });

    it('should not call onDelete when deletion is cancelled', () => {
        const onDelete = vi.fn();
        confirm.mockReturnValue(false);

        render(<DeleteButton onDelete={onDelete} id="service1" />);

        fireEvent.click(screen.getByRole('button'));

        expect(onDelete).not.toHaveBeenCalled();
    });

    it('should call onDelete only once per confirmed click', () => {
        const onDelete = vi.fn();
        confirm.mockReturnValue(true);

        render(<DeleteButton onDelete={onDelete} id="service1" />);

        fireEvent.click(screen.getByRole('button'));

        expect(onDelete).toHaveBeenCalledTimes(1);
    });
});