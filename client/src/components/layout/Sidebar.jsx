import React from 'react'
import { Link } from 'react-router-dom'
import useAuthStore from '../../store/authStore'
import { FaRegUserCircle } from 'react-icons/fa'

const Sidebar = () => {

    const user = useAuthStore((state)=> state.user)

  return (
    <div className='hidden md:flex flex-col fixed top-0 bottom-0 bg-white min-w-80 max-w-80 shadow-2xl z-20'>
        <div id="user" className='p-5 py-10 flex flex-col justify-center items-center border-b-2 border-gray-200 gap-2 overflow-x-hidden'>
            <FaRegUserCircle size={50} />
            <p className='font-bold'>{user?.name || "Username"}</p>
            <p className='bg-gray-200 p-2 rounded-md'>{user?.email || "Email"}</p>
        </div>
        <div className='flex flex-col p-2 gap-'>

                <Link to={'/dashboard/services/create'} className='hover:bg-gray-200 p-3 rounded-xl'>
                    <button>Add Service</button>
                </Link>
                <Link to={'/dashboard/customers'} className='hover:bg-gray-200 p-3 rounded-xl'>
                    <button>All Customers</button>
                </Link>
                <Link to={'/dashboard/partners'} className='hover:bg-gray-200 p-3 rounded-xl'>
                    <button>All Partners</button>
                </Link>
                <Link to={'/dashboard/services'} className='hover:bg-gray-200 p-3 rounded-xl'>
                    <button>All Services</button>
                </Link>
                <Link to={'/dashboard/bookings'} className='hover:bg-gray-200 p-3 rounded-xl'>
                    <button>All Bookings</button>
                </Link>
                <Link to={'/dashboard/schedules'} className='hover:bg-gray-200 p-3 rounded-xl'>
                    <button>All Schedules</button>
                </Link>
                <Link to={'/dashboard/feedbacks'} className='hover:bg-gray-200 p-3 rounded-xl'>
                    <button>All Feedbacks</button>
                </Link>
                
            </div>
    </div>
  )
}

export default Sidebar