import { Link, useNavigate } from "react-router-dom";
import { FaRegCheckCircle, FaRegEdit } from "react-icons/fa"
import { useServices } from "../../hooks/useServices";
import DeleteButton from "../../components/common/DeleteButton";
import { useProfile } from "../../hooks/useProfile";

function AllPartners() {

    const { allPartners } = useProfile()

    // if (isLoading) return <p>Loading...</p>;
    // if (isError || !services) return <p>Unable to load service.</p>;

    return (
        <div className='max-w-full m-5 sm:m-15 mt-10'>
            {allPartners?.length > 0 ? (
                <>

                    <h1 className='font-bold my-2'>All Partners</h1>

                    <div className="overflow-x-auto max-w-fit bg-white rounded-xl px-3 py-2 shadow-xl mt-2">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Contact</th>
                                    <th>Experience</th>
                                    <th>Providing Services</th>
                                    <th>Availability</th>
                                    <th>Joined On</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allPartners?.map((partner, index) => (

                                    <tr key={partner._id}>

                                        <th className='text-gray-500'>
                                            {index + 1}
                                        </th>
                                        <td>{partner?.userId?.name}</td>
                                        <td>{partner?.userId?.email}</td>
                                        <td>{partner?.userId?.contact}</td>
                                        <td>{partner?.experience}</td>
                                        <td className="min-w-50">{partner?.skills?.map(skill=>(
                                            <p key={skill._id}>{skill.name}</p>
                                        ))}</td>
                                        <td className="min-w-60">{partner?.availability?.map((item,index)=>(
                                            <p key={index}>{`${item?.day} (${item.startTime} - ${item.endTime})`}</p>
                                        ))}</td>

                                        <td className="min-w-50">{new Date(partner?.createdAt).toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: true,
                                        })}</td>

                                        <td>
                                            <span className={`p-1 px-2 rounded-lg border-2 ${partner.isActive ? 'border-green-300 flex items-center gap-2 max-w-fit' : 'border-yellow-300'}`}>
                                                {partner.isActive && (
                                                    <FaRegCheckCircle />
                                                )}
                                                {partner?.isActive ? 'Active' : 'De-activated'}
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

export default AllPartners;