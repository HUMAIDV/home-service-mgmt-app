import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import DashboardNavbar from "../components/layout/DashboardNavbar";
import { render, screen } from "@testing-library/react";
import { describe } from "vitest";

describe('Dashboard Navbar', () => {

    it('should render Dashboard Navbar component', () => {
        render(
            <MemoryRouter>
                <DashboardNavbar />
            </MemoryRouter>
        )
        expect(screen.getByRole('link', {name: 'Admin Dashboard'})).toHaveAttribute('href', '/dashboard')
        expect(screen.getByRole('button', {name: 'Logout'}))
    })
})