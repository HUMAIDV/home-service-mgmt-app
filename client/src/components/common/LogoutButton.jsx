import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { LuLogOut } from 'react-icons/lu';

function LogoutButton() {
    const logout = useAuthStore((state) => state.logout);
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login', { replace: true });
        } catch (error) {
            console.log('Logout failed:', error);            
        }
    };

    return (
        <button
            onClick={handleLogout}
            className="bg-black text-white px-2 sm:px-5 py-2 rounded-lg hover:bg-gray-800 transition"
        >
            <span className='block sm:hidden'><LuLogOut /></span>
            <span className='hidden sm:block'>Logout</span>
        </button>
    );
}

export default LogoutButton;