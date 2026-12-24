import { Link, useNavigate } from "react-router-dom";
import DeleteButton from "../../components/common/DeleteButton";
import { useServiceRequests } from "../../hooks/useServiceRequest";
import { FaRegCheckCircle, FaRegEdit } from "react-icons/fa"
import useAuthStore from "../../store/authStore";
import Loader from "../../components/common/Loader";
import ChangeStatusButton from "../../components/common/ChangeStatusButton";


function PendingRequests() {

    const user = useAuthStore((state) => state.user);

    const { pendingServiceRequestsForPartner, isLoadingForPendingPartner, isErrorForPendingPartner, acceptServiceRequest } = useServiceRequests(user?.role);

    const handleAccept = async (serviceRequestId) => {
        try {
            await acceptServiceRequest.mutateAsync(serviceRequestId);
        } catch (error) {
            console.error('Error accepting service request:', error);
        }
    };

    if (isLoadingForPendingPartner) return (<Loader />);
    if (isErrorForPendingPartner || !pendingServiceRequestsForPartner) return <p className="p-10 text-center text-gray-500"> Unable to load service requests.</p>;
    console.log("ForPar", pendingServiceRequestsForPartner)

    return (
        <div className='max-w-7xl m-5 sm:mx-18'>
            {pendingServiceRequestsForPartner.length > 0 ? (
                <>

                    <h1 className='font-bold my-2'>Pending Requests</h1>

                    <div className="overflow-x-auto max-w-fit bg-white rounded-xl px-3 py-2 shadow-xl mt-2">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Service</th>
                                    <th>Amount</th>
                                    <th>Scheduled At</th>
                                    <th>Address</th>

                                    <th>Booking Status</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingServiceRequestsForPartner?.map((booking, index) => (

                                    <tr key={booking._id}>

                                        <th className='text-gray-500'>
                                            {index + 1}
                                        </th>

                                        <td>{booking?.serviceId?.name}</td>
                                        <td>{booking?.price}</td>

                                        <td>{new Date(booking?.scheduledAt).toLocaleDateString("en-IN", {
                                            timeZone: "UTC",
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: true,
                                        })}</td>
                                        <td>{`${booking?.address?.street}, ${booking?.address?.city} - ${booking?.address?.pincode}`}</td>

                                        <td>
                                            <span className={`p-1 px-2 rounded-lg border-2 border-yellow-300`}>
                                                {booking?.status?.toUpperCase()}
                                            </span>
                                        </td>
                                        <td>
                                            <ChangeStatusButton label={'Accept'} onChange={handleAccept} id={booking._id}/>
                                        </td>
                                    </tr>
                                ))}

                            </tbody>
                        </table>


                    </div>
                </>
            ) : (
                <p className='w-full text-center mt-10'>Data not available</p>

            )}
        </div>
    )
}

export default PendingRequests;
