import { Link, useNavigate } from "react-router-dom";
import { FaRegCheckCircle, FaRegEdit } from "react-icons/fa"
import { useServices } from "../../hooks/useServices";
import DeleteButton from "../../components/common/DeleteButton";
import useAuthStore from "../../store/authStore";
import Loader from "../../components/common/Loader";

function AllServices() {
    const user = useAuthStore((state) => state.user)
    const { servicesQueryForAdmin, deleteService } = useServices(user?.role);

    const services = servicesQueryForAdmin.data;

    const navigate = useNavigate();

    const handleDelete = async (serviceId) => {
        try {
            await deleteService.mutateAsync(serviceId);
            navigate('/services');
        } catch (error) {
            console.error('Error deleting service:', error);
        }
    };

    if (servicesQueryForAdmin.isLoading) return (<Loader />);
    if (servicesQueryForAdmin.isError || !services) return <p className="p-10 text-center text-gray-500"> Unable to load service.</p>;


    return (
        <div className='max-w-full m-5 sm:m-15 mt-10'>
            {services.length > 0 ? (
                <>

                    <h1 className='font-bold my-2'>All Services</h1>

                    <div className="overflow-x-auto max-w-4xl bg-white rounded-xl px-3 py-2 shadow-xl mt-2">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Name</th>
                                    <th>Category</th>

                                    <th>Base Price</th>
                                    <th>Created On</th>
                                    <th>Status</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {services?.map((service, index) => (

                                    <tr key={service._id}>

                                        <th className='text-gray-500'>
                                            {index + 1}
                                        </th>
                                        <td>{service?.name}</td>
                                        <td>{service?.category}</td>
                                        <td>{service?.basePrice}</td>

                                        <td>{new Date(service?.createdAt).toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: true,
                                        })}</td>


                                        <td className="min-w-40">
                                            <span className={`bg-white p-1 px-2 rounded-lg border-2 ${service.isActive ? 'border-green-300 flex items-center gap-2 max-w-fit' : 'border-yellow-300'}`}>
                                                {service.isActive && (
                                                    <FaRegCheckCircle />
                                                )}
                                                {service?.isActive ? 'Active' : 'De-activated'}
                                            </span>
                                        </td>
                                        <td>
                                            {service.isActive ? (

                                                <span className="flex items-center gap-2">

                                                    <Link
                                                        to={`${service._id}/edit`}
                                                        aria-label="Delete schedule"
                                                        className="btn bg-black text-white hover:opacity-80 rounded- px-3 border-2 border-black"
                                                    >
                                                        <FaRegEdit />
                                                    </Link>
                                                    <DeleteButton onDelete={handleDelete} id={service?._id} />
                                                </span>
                                            ) : ('NA')}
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

export default AllServices;