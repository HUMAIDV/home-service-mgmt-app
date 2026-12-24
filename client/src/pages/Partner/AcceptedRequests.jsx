import { Link, useNavigate } from "react-router-dom";
import DeleteButton from "../../components/common/DeleteButton";
import { useServiceRequests } from "../../hooks/useServiceRequest";
import { FaRegCheckCircle, FaRegEdit } from "react-icons/fa"
import useAuthStore from "../../store/authStore";
import Loader from "../../components/common/Loader";
import ChangeStatusButton from "../../components/common/ChangeStatusButton";


function AcceptedRequests() {
    const user = useAuthStore((state) => state.user);

    const { acceptedServiceRequestsForPartner, isLoadingForAcceptedPartner, isErrorForAcceptedPartner, updateServiceRequestStatus } = useServiceRequests(user?.role);

    const handleStatus = async (serviceRequestId, status) => {
        try {
            await updateServiceRequestStatus.mutateAsync({ id: serviceRequestId, status });
        } catch (error) {
            console.error('Error update service request status:', error);
        }
    };

    if (isLoadingForAcceptedPartner) return (<Loader />);
    if (isErrorForAcceptedPartner || !acceptedServiceRequestsForPartner) return <p className="p-10 text-center text-gray-500"> Unable to load service requests.</p>;
    console.log("ForPar", acceptedServiceRequestsForPartner)

    return (
        <div className='max-w-7xl m-5 sm:mx-18'>
            {acceptedServiceRequestsForPartner.length > 0 ? (
                <>

                    <h1 className='font-bold my-2'>Accepted Requests</h1>

                    <div className="overflow-x-auto max-w-fit bg-white rounded-xl px-3 py-2 shadow-xl mt-2">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Service</th>
                                    <th>Amount</th>
                                    <th>Scheduled At</th>
                                    <th>Address</th>
                                    <th>Customer Details</th>

                                    <th>Request Status</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {acceptedServiceRequestsForPartner?.map((booking, index) => (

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
                                        <td>{`${booking?.customerId?.name} - ${booking?.customerId?.contact}`}</td>

                                        <td className="min-w-40">

                                            <span className={`p-1 px-2 rounded-lg border-2 ${booking.status === 'completed' ? 'border-green-300 flex items-center gap-2 max-w-fit' : 'border-yellow-300'}`}>
                                                {booking.status === 'completed' && (
                                                    <FaRegCheckCircle />
                                                )}
                                                {booking?.status?.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="min-w-50">
                                            {booking.status === 'accepted' && (
                                                <ChangeStatusButton label={'Start Job'} onChange={handleStatus} id={booking._id} newStatus={'in-progress'} />
                                            )}

                                            {booking.status === 'in-progress' && (
                                                <ChangeStatusButton label={'Mark Complete'} onChange={handleStatus} id={booking._id} newStatus={'completed'} />
                                            )}
                                            {booking.status === 'completed' && ('NA')}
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

export default AcceptedRequests;