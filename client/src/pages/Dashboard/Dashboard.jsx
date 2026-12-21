import Loader from "../../components/common/Loader";
import Navbar2 from "../../components/layout/DashboardNavbar";
import Sidebar from "../../components/layout/Sidebar";
import { useFeedbacks } from "../../hooks/useFeedback";
import { useProfile } from "../../hooks/useProfile";
import { useRecurringSchedules } from "../../hooks/useRecurringSchedule";
import { useServiceRequests } from "../../hooks/useServiceRequest";
import { useServices } from "../../hooks/useServices";
import useAuthStore from "../../store/authStore";
import StatsCard from "./StatsCard";

function Dashboard() {
    const user = useAuthStore((state) => state.user);

    const { servicesQueryForAdmin } = useServices(user?.role);
    const { serviceRequests } = useServiceRequests(user?.role);
    const { recurringSchedules } = useRecurringSchedules();
    const { allUsers, allPartners } = useProfile(user?.role);
    const { feedbacks } = useFeedbacks();

    const services = servicesQueryForAdmin.data;
    const isServicesLoading = servicesQueryForAdmin.isLoading;

    if(isServicesLoading) return (<Loader />)

    if(!services || !serviceRequests || !recurringSchedules || !allUsers || !allPartners || !feedbacks) return(<p className="p-10 text-center text-gray-500"> Unable to load resources.</p>)

    return (
        <>
            <div className='mx-15 mt-20'>
                <StatsCard totalServices={services.length} totalBookings={serviceRequests.length} totalSchedules={recurringSchedules.length} totalUsers={(allUsers.length)+(allPartners.length)} totalCustomers={allUsers.length} totalPartners={allPartners.length} totalFeedbacks={feedbacks.length} />
            </div>
        </>
    )
}

export default Dashboard;