import { Link, NavLink } from "react-router-dom"
import useAuthStore from "../../store/authStore"
import { GoHomeFill } from "react-icons/go"
import { RiCalendarScheduleFill } from 'react-icons/ri'
import { MdAccountCircle, MdExplore, MdLibraryBooks, MdOutlineBookmarkAdd, MdOutlineBookmarkAdded, MdOutlinePendingActions } from 'react-icons/md'

function BottomNavbar() {

    const user = useAuthStore((state) => state.user)

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 mt-10">
            {!user && (
                <div className="grid grid-cols-2 h-16">

                    <NavLink to="/" end className="flex flex-col items-center justify-center gap-1">
                        <span className="text-xl"><GoHomeFill /></span>
                        <span className="text-[10px] font-semibold">Home</span>
                    </NavLink>

                    <NavLink to="/services" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                        <span className="text-xl"><MdExplore /></span>
                        <span className="text-[10px]">Explore</span>
                    </NavLink>
                </div>
            )}
            {(user && user.role === 'partner') && (
                <div className="grid grid-cols-3 h-16">

                    <NavLink to="/pending-requests" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                        <span className="text-xl"><MdOutlineBookmarkAdd /></span>
                        <span className="text-[10px]">Pending Requests</span>
                    </NavLink>

                    <NavLink to="/accepted-requests" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                        <span className="text-xl"><MdOutlineBookmarkAdded /></span>
                        <span className="text-[10px]">Accepted Requests</span>
                    </NavLink>

                    <NavLink to="/profile" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                        <span className="text-xl"><MdAccountCircle /></span>
                        <span className="text-[10px]">Account</span>
                    </NavLink>
                </div>
            )}
            {(user && user.role === 'customer') && (

                <div className="grid grid-cols-4 h-16">

                    <NavLink to="/" className="flex flex-col items-center justify-center gap-1 text-black">
                        <span className="text-xl"><GoHomeFill /></span>
                        <span className="text-[10px] font-semibold">Home</span>
                    </NavLink>

                    <NavLink to="/bookings" end className="flex flex-col items-center justify-center gap-1 text-gray-400">
                        <span className="text-xl"><MdLibraryBooks /></span>
                        <span className="text-[10px]">My Bookings</span>
                    </NavLink>

                    <NavLink to="/schedules" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                        <span className="text-xl"><RiCalendarScheduleFill /></span>
                        <span className="text-[10px]">My Schedules</span>
                    </NavLink>
                    <NavLink to="/profile" className="flex flex-col items-center justify-center gap-1 text-gray-400">
                        <span className="text-xl"><MdAccountCircle /></span>
                        <span className="text-[10px]">Account</span>
                    </NavLink>
                </div>
            )}


        </nav>

    )
}

export default BottomNavbar