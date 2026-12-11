import { Link } from "react-router-dom"
import useAuthStore from "../../store/authStore"

function BottomNavbar() {

    const user = useAuthStore((state) => state.user)

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 mt-10">
{!user && (
    <div className="grid grid-cols-2 h-16">
                    
                        <Link to="/" className="flex flex-col items-center justify-center gap-1 text-black">
                            <span className="text-xl">⌂</span>
                            <span className="text-[10px] font-semibold">Home</span>
                        </Link>

                        <Link to="/services" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                            <span className="text-xl">⌕</span>
                            <span className="text-[10px]">Explore</span>
                        </Link>
</div>
)}
                {(user && user.role === 'partner') && (
            <div className="grid grid-cols-3 h-16">

                        <Link to="/pending-requests" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                            <span className="text-xl">▤</span>
                            <span className="text-[10px]">Pending Requests</span>
                        </Link>

                        <Link to="/accepted-requests" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                            <span className="text-xl">▤</span>
                            <span className="text-[10px]">Accepted Requests</span>
                        </Link>

                        <Link to="/profile" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                            <span className="text-xl">♙</span>
                            <span className="text-[10px]">Account</span>
                        </Link>
                        </div>
                )}
                {(user && user.role === 'customer') && (

            <div className="grid grid-cols-4 h-16">
                    
                        <Link to="/" className="flex flex-col items-center justify-center gap-1 text-black">
                            <span className="text-xl">⌂</span>
                            <span className="text-[10px] font-semibold">Home</span>
                        </Link>

                        <Link to="/bookings" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                            <span className="text-xl">▤</span>
                            <span className="text-[10px]">My Bookings</span>
                        </Link>

                        <Link to="/schedules" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                            <span className="text-xl">▤</span>
                            <span className="text-[10px]">My Schedules</span>
                        </Link>
                        <Link to="/profile" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                            <span className="text-xl">♙</span>
                            <span className="text-[10px]">Account</span>
                        </Link>
                    </div>
                )}


        </nav>

    )
}

export default BottomNavbar