import { Link, NavLink } from "react-router-dom"
import useAuthStore from "../../store/authStore"
import LogoutButton from "../common/LogoutButton"
import NotificationsSidebar from "../common/NotificationSidebar"
import { FaRegUserCircle, FaUser, FaUserAlt, FaUserCircle } from "react-icons/fa"
import { MdAccountCircle, MdOutlineAccountCircle } from "react-icons/md"

function Navbar() {

    const user = useAuthStore((state) => state.user)

    return (
        <header className="border-b border-gray-100 sticky top-0 z-40 bg-white/95 backdrop-blur">
            <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">

                <Link to="/" className="text-2xl font-bold tracking-tight">
                    HomeServe<span className="text-gray-400">.</span>
                </Link>

                <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
                    <NavLink to="/" className="text-black">Home</NavLink>
                    <NavLink to="/services" className="hover:text-black">Explore</NavLink>
                    {(user && user.role === 'partner') && (
                        <>
                        <NavLink to="/pending-requests" className="text-black">Pending Requests</NavLink>
                        <NavLink to="/accepted-requests" className="text-black">Accepted Requests</NavLink>
                        </>
                    )}
                    {(user && user.role === 'customer') && (
                        <>
                        <NavLink to="/bookings" end className="text-black">My Bookings</NavLink>
                        <NavLink to="/schedules" className="text-black">My Schedules</NavLink>
                        </>
                    )}

                </nav>
                {user ? (
                    <div className="flex items-center gap-3">
                        <NotificationsSidebar />
                        <NavLink to='/profile' className="hidden sm:block text-sm font-medium profile-icon"><MdOutlineAccountCircle id="inactive" size={40}/><MdAccountCircle id="active" className="hidden" size={40} /></NavLink>
                        <LogoutButton />
                    </div>
                ) : (
                    <div className="flex items-center gap-3">
                        <Link
                            to="/login"
                            className="hidden sm:block text-sm font-semibold hover:underline"
                        >
                            Sign in
                        </Link>

                        <Link
                            to="/register"
                            className="bg-black text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition"
                        >
                            Get Started
                        </Link>
                    </div>
                )}

            </div>
        </header>
    )
}

export default Navbar