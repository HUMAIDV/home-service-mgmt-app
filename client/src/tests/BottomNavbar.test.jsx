import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import BottomNavbar from "../components/layout/BottomNavbar";
import useAuthStore from "../store/authStore";

vi.mock('../store/authStore', () => ({
    default: vi.fn()
}))

describe("Bottom Navbar", () => {

    const renderComponent = (user = null) => {

        useAuthStore.mockImplementation((selector) => {
            const state = { user };
            return typeof selector === 'function' ? selector(state) : state
        })

        return render(
            <MemoryRouter>
                <BottomNavbar />
            </MemoryRouter>
        )
    }

    describe('Guest User', () => {
        beforeEach(() => {
            renderComponent();
        })
        it('should render common navigation links', () => {
            expect(screen.getByRole('link', { name: '⌂Home' })).toHaveAttribute('href', '/')
            expect(screen.getByRole('link', { name: '⌕Explore' })).toHaveAttribute('href', '/services')
        })
        it('should not display partner-specific navigation links', () => {
            expect(screen.queryByRole('link', { name: '▤Pending Requests' })).not.toBeInTheDocument()
            expect(screen.queryByRole('link', { name: '▤Accepted Requests' })).not.toBeInTheDocument()
            expect(screen.queryByRole('link', { name: '♙Account' })).not.toBeInTheDocument()
        })

        it('should not display customer-specific navigation links', () => {
            expect(screen.queryByRole('link', { name: '▤My Bookings' })).not.toBeInTheDocument()
            expect(screen.queryByRole('link', { name: '▤My Schedules' })).not.toBeInTheDocument()
            expect(screen.queryByRole('link', { name: '♙Account' })).not.toBeInTheDocument()
        })
    })

    describe('Customer User', () => {
        beforeEach(() => {
            renderComponent({
                _id: 'customer1',
                name: 'Alen',
                role: 'customer'
            });
        })

        it('should render customer-specific navigation links', () => {
            
            expect(screen.getByRole('link', { name: '⌂Home' })).toHaveAttribute('href', '/')
            expect(screen.getByRole('link', { name: '▤My Bookings' })).toHaveAttribute('href', '/bookings')
            expect(screen.getByRole('link', { name: '▤My Schedules' })).toHaveAttribute('href', '/schedules')
            expect(screen.getByRole('link', { name: '♙Account' })).toHaveAttribute('href', '/profile')
        })

        it('should not display partner-specific navigation links', () => {
            expect(screen.queryByRole('link', { name: '▤Pending Requests' })).not.toBeInTheDocument()
            expect(screen.queryByRole('link', { name: '▤Accepted Requests' })).not.toBeInTheDocument()
        })
    })

    describe('Partner User', ()=>{
        beforeEach(()=>{
            renderComponent({
                _id: 'partner1',
                name: 'John',
                role: 'partner'
            })
        })

          it('should render partner-specific navigation links', () => {

            expect(screen.getByRole('link', { name: '▤Pending Requests' })).toHaveAttribute('href', '/pending-requests')
            expect(screen.getByRole('link', { name: '▤Accepted Requests' })).toHaveAttribute('href', '/accepted-requests')
            expect(screen.getByRole('link', { name: '♙Account' })).toHaveAttribute('href', '/profile')
        })

        it('should not display customer-specific navigation links', () => {
            expect(screen.queryByRole('link', { name: '▤My Bookings' })).not.toBeInTheDocument()
            expect(screen.queryByRole('link', { name: '▤My Schedules' })).not.toBeInTheDocument()
        })

    })

})