import { FaRegCheckCircle, FaRegEdit } from "react-icons/fa"
import { Link, useNavigate } from "react-router-dom";
import { useServices } from "../../hooks/useServices";
import DeleteButton from "../../components/common/DeleteButton";
import { useFeedbacks } from "../../hooks/useFeedback";
import Loader from "../../components/common/Loader";

function AllFeedbacks() {

    const { feedbacks, isLoading, isError, error } = useFeedbacks()

    if (isLoading) return (<Loader />);
    if (isError || !feedbacks) return <p className="p-10 text-center text-gray-500"> Unable to load service.</p>;


    return (
        <div className='max-w-full m-5 sm:m-15 mt-10'>
            {feedbacks.length > 0 ? (
                <>

                    <h1 className='font-bold my-2'>All Feedbacks</h1>

                    <div className="overflow-x-auto max-w-4xl bg-white rounded-xl px-3 py-2 shadow-xl mt-2">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Service Details</th>
                                    <th>Rating</th>

                                    <th>Comment</th>
                                    <th>Recorded On</th>
                                    <th>Recorded By</th>
                                </tr>
                            </thead>
                            <tbody>
                                {feedbacks?.map((feedback, index) => (

                                    <tr key={feedback._id}>

                                        <th className='text-gray-500'>
                                            {index + 1}
                                        </th>
                                        <td>{`${feedback?.requestId?.serviceId?.name} - ${feedback?.requestId?.price}`}</td>
                                        <td>{feedback?.rating}</td>
                                        <td>{feedback?.comment}</td>

                                        <td>{new Date(feedback?.createdAt).toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: true,
                                        })}</td>
                                        <td>{feedback?.customerId?.name}</td>
                                    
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

export default AllFeedbacks;