import { Link, useNavigate } from "react-router-dom";
import DeleteButton from "../../components/common/DeleteButton";
import { FaRegCheckCircle, FaRegEdit } from "react-icons/fa"
import { useServiceRequests } from "../../hooks/useServiceRequest";


function AllBookings() {
    const { serviceRequests, isLoading, isError } = useServiceRequests();

    if (isLoading) return <p>Loading...</p>;
    if (isError || !serviceRequests) return <p>Unable to load service requests.</p>;

    return (
        <div className='max-w-full m-5 sm:m-15 mt-10 overflow-x-scroll'>
            {serviceRequests.length > 0 ? (
                <>

                    <h1 className='font-bold my-2'>All Bookings</h1>

                    <div className="overflow-x-auto max-w-fit bg-white rounded-xl px-3 py-2 shadow-xl mt-2">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Service Name</th>
                                    <th>Amount</th>
                                    <th>Scheduled At</th>
                                    <th>Address</th>
                                    <th>Customer Details</th>
                                    <th>Partner Details</th>
                                    <th>Request Status</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {serviceRequests?.map((booking, index) => (

                                    <tr key={booking._id}>

                                        <th className='text-gray-500'>
                                            {index + 1}
                                        </th>

                                        <td>{booking?.serviceId?.name}</td>
                                        <td>{booking?.price}</td>

                                        <td>{new Date(booking?.scheduledAt).toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: true,
                                        })}</td>
                                        <td>{`${booking?.address?.street}, ${booking?.address?.city} - ${booking?.address?.pincode}`}</td>
                                        <td>{`${booking?.customerId?.name} - ${booking?.customerId?.contact}`}</td>
                                        {booking.status === 'pending' ? (
                                            <td>NA</td>
                                        ):(
                                            <td>{`${booking?.partnerId?.userId?.name} - ${booking?.partnerId?.userId?.contact}`}</td>

                                        )}


                                        <td className="min-w-40">
                                            <span className={`p-1 px-2 rounded-lg border-2 ${booking.status === 'completed' ? 'border-green-300 flex items-center gap-2 max-w-fit' : 'border-yellow-300'}`}>
                                                {booking.status === 'paid' && (
                                                    <FaRegCheckCircle />
                                                )}
                                                {booking?.status?.toUpperCase()}
                                            </span>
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

export default AllBookings;