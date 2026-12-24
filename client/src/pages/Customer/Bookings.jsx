import { Link, useNavigate } from "react-router-dom";
import DeleteButton from "../../components/common/DeleteButton";
import { useServiceRequests } from "../../hooks/useServiceRequest";
import { FaRegCheckCircle, FaRegEdit } from "react-icons/fa"
import { useFeedbacks } from "../../hooks/useFeedback";
import useAuthStore from "../../store/authStore";
import Loader from "../../components/common/Loader";
import ChangeStatusButton from "../../components/common/ChangeStatusButton";


function Bookings() {

    const user = useAuthStore((state) => state.user);

    const navigate = useNavigate();

    const { serviceRequestsByUserId, isLoadingByUserId, isErrorByUserId, cancelServiceRequest } = useServiceRequests(user?.role);

    const { feedbacks, isLoading, isError, error, deleteFeedback } = useFeedbacks()

    const handleCancel = async (serviceRequestId) => {
        try {
            await cancelServiceRequest.mutateAsync(serviceRequestId);
        } catch (error) {
            console.error('Error deleting service request:', error);
        }
    };

    const handleDeleteFeedback = async (feedbackId) => {
        try {
            await deleteFeedback.mutateAsync(feedbackId);
            navigate('/bookings');
        } catch (error) {
            console.error('Error deleting feedback:', error);
        }
    };

    if (isLoadingByUserId) return (<Loader />);
    if (isErrorByUserId || !serviceRequestsByUserId) return <p className="p-10 text-center text-gray-500"> Unable to load service requests.</p>;

    return (
        <div className='max-w-full m-5 sm:m-15 mt-10 md:px-3'>
            {serviceRequestsByUserId.length > 0 ? (
                <>

                    <h1 className='font-bold my-2'>My Bookings</h1>

                    <div className="overflow-x-auto max-w-fit bg-white rounded-xl px-3 py-2 shadow-xl mt-2">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Service</th>
                                    <th>Amount</th>
                                    <th>Scheduled At</th>
                                    <th>Booking Status</th>
                                    <th>Partner Details</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {serviceRequestsByUserId?.map((booking, index) => {
                                    const existingFeedback = feedbacks?.find((feedback) => {
                                        const reqId = feedback.requestId._id;
                                        return reqId?.toString() === booking._id.toString();
                                    });

                                    return (
                                        <tr key={booking._id}>
                                            <th className="text-gray-500">{index + 1}</th>

                                        <td>{booking?.serviceId?.name}</td>
                                        <td>{booking?.price}</td>
                                            <td>
                                                {new Date(booking?.scheduledAt).toLocaleDateString("en-IN", {
                                                    timeZone: "UTC",
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                    hour12: true,
                                                })}
                                            </td>

                                            <td className="min-w-40">
                                                <span
                                                    className={`p-1 px-2 rounded-lg border-2 ${booking.status === "completed"
                                                        ? "border-green-300 flex items-center gap-2 max-w-fit"
                                                        : "border-yellow-300"
                                                        }`}
                                                >
                                                    {booking.status === "completed" && <FaRegCheckCircle />}
                                                    {booking?.status?.toUpperCase()}
                                                </span>
                                            </td>
                                            {["in-progress", "accepted", "completed"].includes(booking.status) ? (
                                                <td>
                                                    {`${booking?.partnerId?.userId?.name} - ${booking?.partnerId?.userId?.contact}`}
                                                </td>
                                            ) : (<td>NA</td>)}

                                            <td className="min-w-60">
                                                <span className="flex items-center gap-2">
                                                    {!["in-progress", "completed", "cancelled"].includes(
                                                        booking.status
                                                    ) ? (
                                                        <>
                                                            <Link
                                                                to={`${booking._id}/edit`}
                                                                aria-label="Edit schedule"
                                                                className="btn bg-black text-white hover:opacity-80"
                                                            >
                                                                <FaRegEdit />
                                                            </Link>
                                                            {booking.status !== 'accepted' && (
                                                                <ChangeStatusButton label={'Cancel Booking'} onChange={handleCancel} id={booking._id} />
                                                            )}

                                                        </>
                                                    ) : (
                                                        booking.status !== "completed" && "NA"
                                                    )}

                                                    {booking.status === "completed" && (
                                                        <>

                                                            {existingFeedback ? (
                                                                <>
                                                                    <Link
                                                                        to={`edit-feedback/${existingFeedback._id}`}
                                                                        className="btn flex items-center gap-2"
                                                                    >
                                                                        Edit Feedback
                                                                    </Link>
                                                                    <DeleteButton
                                                                        onDelete={handleDeleteFeedback}
                                                                        id={existingFeedback._id}
                                                                    />
                                                                </>
                                                            ) : (
                                                                <Link
                                                                    to={`${booking._id}/create-feedback`}
                                                                    className="btn flex items-center gap-2"
                                                                >
                                                                    Add Feedback
                                                                </Link>
                                                            )}
                                                            {booking.completedAt && (
                                                                <span>Completed On:
                                                                    {new Date(booking.completedAt).toLocaleDateString("en-IN", {
                                                                        day: "numeric",
                                                                        month: "short",
                                                                        year: "numeric",
                                                                        hour: "2-digit",
                                                                        minute: "2-digit",
                                                                        hour12: true,
                                                                    })}
                                                                </span>
                                                            )}
                                                        </>
                                                    )}

                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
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

export default Bookings;