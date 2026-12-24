import { Link, useNavigate } from "react-router-dom";
import { useRecurringSchedules } from "../../hooks/useRecurringSchedule";
import { FaRegCheckCircle, FaRegEdit, FaRegTrashAlt } from "react-icons/fa"
import DeleteButton from "../../components/common/DeleteButton";
import Loader from "../../components/common/Loader";


function Schedules() {
    const { recurringSchedules, isLoading, isError } = useRecurringSchedules();


    const { deleteRecurringSchedule } = useRecurringSchedules();
    const navigate = useNavigate();

    const handleDelete = async (scheduleId) => {
        try {
            await deleteRecurringSchedule.mutateAsync(scheduleId);
            navigate('/services');
        } catch (error) {
            console.error('Error deleting schedule:', error);
        }
    };

    if (isLoading) return (<Loader />);
    if (isError || !recurringSchedules) return <p className="p-10 text-center text-gray-500"> Unable to load service requests.</p>;

    return (
        <div className='max-w-full m-5 sm:m-15 mt-10 md:px-3'>
            {recurringSchedules.length > 0 ? (
                <>

                    <h1 className='font-bold my-2'>My Schedules</h1>

                    <div className="overflow-x-auto max-w-fit bg-white rounded-xl px-3 py-2 shadow-xl mt-2">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Service</th>
                                    <th>Amount</th>
                                    <th>Frequency</th>
                                    <th>Scheduled Day</th>
                                    <th>Scheduled Date</th>
                                    <th>Scheduled Time</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Next Schedule</th>
                                    <th>Status</th>
                                    <th>Created On</th>

                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {recurringSchedules?.map((schedule, index) => (

                                    <tr key={schedule._id}>

                                        <th className='text-gray-500'>
                                            {index + 1}
                                        </th>

                                        <td>{schedule?.serviceId?.name}</td>
                                        <td>{schedule?.serviceId?.basePrice}</td>

                                        <td>{schedule?.frequency.toUpperCase()}</td>
                                        <td>
                                            {(schedule?.frequency === "daily" || schedule?.frequency === "monthly") ? 'NA' : schedule?.scheduledDay}
                                        </td>

                                        <td>
                                            {(schedule?.frequency === "daily" || schedule?.frequency === "weekly") ? 'NA' : schedule?.scheduledDate}
                                        </td>
                                        <td>{schedule?.scheduledTime}</td>
                                        <td>{new Date(schedule?.startDate).toDateString()}</td>
                                        <td>{schedule?.endDate ? new Date(schedule?.endDate).toDateString() : 'NA'}</td>
                                        <td>{new Date(schedule?.nextRunAt).toDateString()}</td>

                                        <td className="min-w-40">
                                            <span
                                                className={`inline-flex items-center gap-2 p-1 px-2 rounded-lg border-2 max-w-fit ${schedule?.isActive ? 'border-green-300' : 'border-yellow-300'
                                                    }`}
                                            >
                                                {schedule?.isActive ? (
                                                    <>
                                                        <FaRegCheckCircle />
                                                        <span>Active</span>
                                                    </>
                                                ) : (
                                                    <span>Cancelled</span>
                                                )}
                                            </span>
                                        </td>
                                        <td>{new Date(schedule?.createdAt).toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: true,
                                        })}</td>

                                        <td>
                                            {schedule?.isActive ? (
                                                <span className="flex items-center gap-2">

                                                    <Link
                                                        to={`${schedule._id}/edit`}
                                                        aria-label="Delete schedule"
                                                        className="btn bg-black text-white hover:opacity-80 rounded- px-3 border-2 border-black"
                                                    >
                                                        <FaRegEdit />
                                                    </Link>
                                                    <DeleteButton onDelete={handleDelete} id={schedule?._id} />
                                                </span>
                                            ) : (
                                                'NA'
                                            )}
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

export default Schedules;