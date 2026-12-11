import Navbar2 from "../../components/layout/DashboardNavbar";
import Sidebar from "../../components/layout/Sidebar";
import { useFeedbacks } from "../../hooks/useFeedback";
import { useProfile } from "../../hooks/useProfile";
import { useRecurringSchedules } from "../../hooks/useRecurringSchedule";
import { useServiceRequests } from "../../hooks/useServiceRequest";
import { useServices } from "../../hooks/useServices";
import StatsCard from "./statsCard";

function Dashboard() {

    const { services } = useServices();
    const { serviceRequests } = useServiceRequests();
    const { recurringSchedules } = useRecurringSchedules();
    const { allUsers, allPartners } = useProfile();
    const { feedbacks } = useFeedbacks();

    if(!services || !serviceRequests || !recurringSchedules || !allUsers || !allPartners || !feedbacks) return(<p>Unable to load resources.</p>)

    return (
        <>
            <div className='mx-15 mt-20'>
                <StatsCard totalServices={services.length} totalBookings={serviceRequests.length} totalSchedules={recurringSchedules.length} totalUsers={(allUsers.length)+(allPartners.length)} totalCustomers={allUsers.length} totalPartners={allPartners.length} totalFeedbacks={feedbacks.length} />
            </div>
        </>
    )
}

export default Dashboard;