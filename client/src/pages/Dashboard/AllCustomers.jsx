import { Link, useNavigate } from "react-router-dom";
import { FaRegCheckCircle, FaRegEdit } from "react-icons/fa"
import { useServices } from "../../hooks/useServices";
import DeleteButton from "../../components/common/DeleteButton";
import { useProfile } from "../../hooks/useProfile";

function AllCustomers() {

    const { allUsers } = useProfile()

    // if (isLoading) return <p>Loading...</p>;
    // if (isError || !services) return <p>Unable to load service.</p>;

    return (
        <div className='max-w-full m-5 sm:m-15 mt-10'>
            {allUsers?.length > 0 ? (
                <>

                    <h1 className='font-bold my-2'>All Customers</h1>

                    <div className="overflow-x-auto max-w-fit bg-white rounded-xl px-3 py-2 shadow-xl mt-2">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Contact</th>
                                    <th>Joined On</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allUsers?.map((service, index) => (

                                    <tr key={service._id}>

                                        <th className='text-gray-500'>
                                            {index + 1}
                                        </th>
                                        <td>{service?.name}</td>
                                        <td>{service?.email}</td>
                                        <td>{service?.contact}</td>


                                        <td>{new Date(service?.createdAt).toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: true,
                                        })}</td>


                                        <td>
                                            <span className={`p-1 px-2 rounded-lg border-2 ${service.isActive ? 'border-green-300 flex items-center gap-2 max-w-fit' : 'border-yellow-300'}`}>
                                                {service.isActive && (
                                                    <FaRegCheckCircle />
                                                )}
                                                {service?.isActive ? 'Active' : 'De-activated'}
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

export default AllCustomers;