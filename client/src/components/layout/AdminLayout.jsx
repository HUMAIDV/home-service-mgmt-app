import { Outlet } from 'react-router-dom';
import Navbar2 from './DashboardNavbar';
import Sidebar from './Sidebar';

export default function AdminLayout() {
  return (
    <div className="admin-container">
      <Navbar2 />
      <div className="flex">
        <Sidebar />
        <main className='m-0 mt-10 mb-10 md:ml-75'>
          <Outlet /> {/* Dashboard, CreateService, etc. will render here */}
        </main>
      </div>
    </div>
  );
};
