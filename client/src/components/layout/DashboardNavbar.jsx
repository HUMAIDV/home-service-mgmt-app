import React from 'react'
import { Link } from 'react-router-dom';
import LogoutButton from '../common/LogoutButton';

const DashboardNavbar = () => {


  return (
    <div id='navContainer' className='md:fixed md:top-0 md:w-full z-10'>
        <nav className='flex justify-between items-center bg-white p-4 m-2 rounded-xl shadow-xl md:ml-78 md:m-0 md:rounded-none'>
            <div id="logo" className='ml-3 text-xl font-bold'>
            <Link to={'/dashboard'}>
                <p className='text-black sm:px-5'>Admin Dashboard</p>
            </Link>
            </div>
            {/* <NotificationsSidebar /> */}
            <div id="navBtn">
                <LogoutButton />
            </div>
        </nav>
    </div>
  )
}

export default DashboardNavbar