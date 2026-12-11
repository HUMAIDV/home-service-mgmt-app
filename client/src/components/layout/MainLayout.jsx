import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import BottomNavbar from './BottomNavbar';

export default function MainLayout() {
  return (
    <>
        <Navbar />
        <main className='pb-20 md:pb-0'>

        <Outlet />
        </main>
        <BottomNavbar />
    </>
  );
};
