import { Link } from "react-router-dom"
import useAuthStore from "../../store/authStore"
import LogoutButton from "../common/LogoutButton"
import NotificationsSidebar from "../common/NotificationSidebar"
import { FaRegUserCircle, FaUser, FaUserAlt, FaUserCircle } from "react-icons/fa"

function Navbar() {

    const user = useAuthStore((state) => state.user)

    return (
        <header className="border-b border-gray-100 sticky top-0 z-40 bg-white/95 backdrop-blur">
            <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">

                <Link to="/" className="text-2xl font-bold tracking-tight">
                    HomeSerrve<span className="text-gray-400">.</span>
                </Link>

                <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
                    <Link to="/" className="text-black">Home</Link>
                    <Link to="/services" className="hover:text-black">Explore</Link>
                    {(user && user.role === 'partner') && (
                        <>
                        <Link to="/pending-requests" className="text-black">Pending Requests</Link>
                        <Link to="/accepted-requests" className="text-black">Accepted Requests</Link>
                        </>
                    )}
                    {(user && user.role === 'customer') && (
                        <>
                        <Link to="/bookings" className="text-black">My Bookings</Link>
                        <Link to="/schedules" className="text-black">My Schedules</Link>
                        </>
                    )}

                </nav>
                {user ? (
                    <div className="flex items-center gap-3">
                        <NotificationsSidebar />
                        <Link to='/profile' className="hidden sm:block text-sm font-medium"><FaUserCircle size={35} /></Link>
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