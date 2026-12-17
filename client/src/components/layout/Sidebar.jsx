import React from 'react'
import { NavLink } from 'react-router-dom'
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
        <div className='flex flex-col p-2'>
                <NavLink to={'/dashboard/services/create'} className={({isActive})=>`hover:bg-gray-200 p-3 rounded-xl ${isActive ? 'bg-gray-200 font-bold' : ''}`}>
                    <button>Add Service</button>
                </NavLink>
                <NavLink to={'/dashboard/customers'} className={({isActive})=>`hover:bg-gray-200 p-3 rounded-xl ${isActive ? 'bg-gray-200 font-bold' : ''}`}>
                    <button>All Customers</button>
                </NavLink>
                <NavLink to={'/dashboard/partners'} className={({isActive})=>`hover:bg-gray-200 p-3 rounded-xl ${isActive ? 'bg-gray-200 font-bold' : ''}`}>
                    <button>All Partners</button>
                </NavLink>
                <NavLink to={'/dashboard/services'} end className={({isActive})=>`hover:bg-gray-200 p-3 rounded-xl ${isActive ? 'bg-gray-200 font-bold' : ''}`}>
                    <button>All Services</button>
                </NavLink>
                <NavLink to={'/dashboard/bookings'} className={({isActive})=>`hover:bg-gray-200 p-3 rounded-xl ${isActive ? 'bg-gray-200 font-bold' : ''}`}>
                    <button>All Bookings</button>
                </NavLink>
                <NavLink to={'/dashboard/schedules'} className={({isActive})=>`hover:bg-gray-200 p-3 rounded-xl ${isActive ? 'bg-gray-200 font-bold' : ''}`}>
                    <button>All Schedules</button>
                </NavLink>
                <NavLink to={'/dashboard/feedbacks'} className={({isActive})=>`hover:bg-gray-200 p-3 rounded-xl ${isActive ? 'bg-gray-200 font-bold' : ''}`}>
                    <button>All Feedbacks</button>
                </NavLink>
                
            </div>
    </div>
  )
}

export default Sidebar