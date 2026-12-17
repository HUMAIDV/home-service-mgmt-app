import { Link, useParams } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import Navbar from '../components/layout/Navbar';
import { useServices } from '../hooks/useServices';
import { useFeedbacks } from '../hooks/useFeedback';
import Loader from '../components/common/Loader';

function ServiceDetails() {
    const { id } = useParams();

    const {
        services,
        isLoading,
        isError,
        error
    } = useServices();

    const service = services?.find(
        item => item._id.toString() === id.toString()
    );

    const { feedbacks } = useFeedbacks()

    const ratings = service
        ? feedbacks?.filter(feedback =>
            feedback.requestId?.serviceId?._id?.toString() === service._id.toString()
        ).map(f => f.rating) || []
        : [];

    const rating = ratings?.reduce((sum, current) => sum + current, 0) / ratings?.length;

    if (isLoading) return (<Loader />);

    if (isError || !service) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center px-5">
                <h1 className="text-2xl font-bold">Service Not Found</h1>

                <p className="text-gray-500 mt-2">
                    The service you're looking for doesn't exist.
                </p>

                <Link
                    to="/services"
                    className="bg-black text-white px-6 py-3 rounded-xl mt-6"
                >
                    Browse Services
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white text-black pb-28">
            <main className="max-w-5xl mx-auto px-5 py-6">

                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
                    <Link to="/" className="hover:text-black">
                        Home
                    </Link>

                    <span>/</span>

                    <Link to="/services" className="hover:text-black">
                        Services
                    </Link>

                    <span>/</span>

                    <span className="text-black">
                        {service.name}
                    </span>
                </div>

                {/* Service Overview */}
                <section className="grid md:grid-cols-2 gap-8">

                    {/* Image Placeholder */}
                    <div className="h-64 md:h-80 bg-gray-100 rounded-3xl flex items-center justify-center overflow-hidden">
                        <span className="text-7xl text-gray-400">
                            {/* {service.icon} */}
                            <img src={service.image || '/default-service-image.jpeg'} alt={service.image} onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = '/default-service-image.jpeg';
                            }} />

                        </span>
                    </div>

                    {/* Details */}
                    <div className="flex flex-col justify-center">

                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                            {service.category}
                        </span>

                        <h1 className="text-3xl md:text-4xl font-bold mt-3">
                            {service.name}
                        </h1>

                        {ratings?.length > 0 ? (
                            <div className="flex items-center gap-3 mt-4">

                                <span className="text-sm font-semibold">
                                    ★ {Math.round(rating * 2) / 2}
                                </span>
                                <span className='text-sm text-gray-500'>
                                    ({ratings.length})
                                </span>

                            </div>

                        ) : (
                            <span className='text-sm text-gray-500 mt-5'>
                                No ratings yet.
                            </span>

                        )}

                        <p className="text-gray-500 text-sm leading-relaxed mt-5">
                            {service.description}
                        </p>

                        <div className="flex items-center gap-5 mt-6">

                            <div>
                                <p className="text-xs text-gray-400">
                                    Starting price
                                </p>

                                <p className="text-2xl font-bold mt-1">
                                    ₹ {service.basePrice}
                                </p>
                            </div>


                        </div>

                        <Link
                            to="book"
                            className=" hidden sm:block max-w-fit bg-black text-white px-7 py-3 rounded-xl text-sm font-semibold mt-5 hover:opacity-90 transition"
                        >
                            Book This Service →
                        </Link>
                    </div>

                </section>

                {/* Back */}
                <div className="mt-10">
                    <Link
                        to="/services"
                        className="text-sm font-semibold underline underline-offset-4"
                    >
                        ← Back to all services
                    </Link>
                </div>

            </main>


            {/* Mobile Booking Bar */}
            <div className="sm:hidden fixed bottom-0 left-0 right-0 z-60 bg-white border-t border-gray-200 p-4">

                <div className="flex items-center justify-between gap-4">

                    <div>
                        <p className="text-xs text-gray-400">
                            Starting from
                        </p>

                        <p className="text-xl font-bold">
                            ₹{service.basePrice}
                        </p>
                    </div>

                    <Link
                        to="book"
                        className="flex-1 text-center bg-black text-white py-3 rounded-xl text-sm font-semibold"
                    >
                        Book Service
                    </Link>

                </div>

            </div>

        </div >
    );
}

export default ServiceDetails;