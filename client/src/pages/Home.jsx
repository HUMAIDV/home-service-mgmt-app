import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import useAuthStore from '../store/authStore';
import BottomNavbar from '../components/layout/BottomNavbar';
import { useServices } from '../hooks/useServices';
import { useFeedbacks } from '../hooks/useFeedback';
import Loader from '../components/common/Loader';
import useQueryStore from '../store/queryStore';
import { MdHighQuality, MdPieChart, MdVerified, MdWorkspacePremium } from 'react-icons/md';

// const categories = [
//     { name: 'Cleaning', icon: '✧' },
//     { name: 'Plumbing', icon: '⌁' },
//     { name: 'Electrical', icon: 'ϟ' },
//     { name: 'Painting', icon: '▧' },
//     { name: 'Carpentry', icon: '⌘' },
//     { name: 'Appliance', icon: '▣' }
// ];

const popularServices = [
    {
        name: 'Home Deep Cleaning',
        category: 'Cleaning',
        price: '₹999',
        rating: '4.9',
        icon: '✧'
    },
    {
        name: 'Plumbing Repair',
        category: 'Plumbing',
        price: '₹299',
        rating: '4.8',
        icon: '⌁'
    },
    {
        name: 'Electrical Repair',
        category: 'Electrical',
        price: '₹399',
        rating: '4.9',
        icon: 'ϟ'
    },
    {
        name: 'AC Servicing',
        category: 'Appliances',
        price: '₹599',
        rating: '4.7',
        icon: '❄'
    }
];

function Home() {

    const user = useAuthStore((state) => state.user);
    const setSearch = useQueryStore((state) => state.setSearch);
    const setSelectedCategory = useQueryStore((state) => state.setSelectedCategory);

    const { services, isLoading, isError } = useServices()
    const { feedbacks } = useFeedbacks()

    const categories = [...new Set(services?.map(s => s.category))];

    const popularServices = services?.slice(0, 5);


    if (isLoading) return (<Loader />)
    if (isError || !services) return (<p className="p-10 text-center text-gray-500"> Unable to load services...</p>)

    return (
        <>
            <div className="min-h-screen bg-white text-black md:pb-0">

                <main className="max-w-7xl mx-auto px-5 md:px-8">

                    {/* Hero Section */}
                    <section className="pt-10 md:pt-20 pb-12 md:pb-20">

                        <div className="max-w-3xl">

                            <span className="inline-flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 text-xs font-semibold mb-6">
                                <span className="w-2 h-2 rounded-full bg-black"></span>
                                YOUR HOME, OUR RESPONSIBILITY
                            </span>

                            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-tight">
                                Home services,
                                <br />
                                <span className="text-gray-400">
                                    made simple.
                                </span>
                            </h1>

                            <p className="text-gray-500 mt-5 text-base md:text-lg leading-relaxed max-w-xl">
                                Find trusted professionals for all your home needs.
                                Book quality services without the hassle.
                            </p>

                        </div>

                        {/* Search */}
                        <div className="mt-8 max-w-2xl">
                            <div className="flex items-center gap-3 border border-gray-200 rounded-2xl p-2 shadow-sm">

                                <span className="pl-3 text-gray-400 text-xl">
                                    ⌕
                                </span>

                                <input
                                    type="text"
                                    placeholder="What service do you need?"
                                    className="flex-1 min-w-0 sm:py-3 outline-none text-xs sm:text-sm bg-transparent"
                                    onChange={(e)=>setSearch(e.target.value)}
                                />

                                <Link
                                    to="/services"
                                    className="bg-black text-white px-5 py-2 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold"
                                >
                                    Search
                                </Link>

                            </div>

                            <p className="text-xs text-gray-400 mt-3 ml-1">
                                Popular: Home Cleaning, Plumbing, AC Repair
                            </p>
                        </div>

                    </section>


                    {/* Categories */}
                    <section id="categories" className="py-8">

                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-xl md:text-2xl font-bold">
                                    Explore Categories
                                </h2>
                                <p className="text-sm text-gray-400 mt-1">
                                    Everything your home needs
                                </p>
                            </div>

                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">

                            {categories.map((category) => (
                                <Link
                                    to="/services"
                                    key={category}
                                    onClick={()=>setSelectedCategory(category)}
                                    className="border border-gray-200 rounded-2xl p-4 flex flex-col items-center gap-3 hover:bg-black hover:text-white hover:border-black transition group"
                                >
                                    <span className="text-xs sm:text-sm font-semibold text-center">
                                        {category}
                                    </span>
                                </Link>
                            ))}

                        </div>

                    </section>


                    {/* Popular Services */}
                    <section className="py-12">

                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-xl md:text-2xl font-bold">
                                    Popular Services
                                </h2>
                                <p className="text-sm text-gray-400 mt-1">
                                    Services people love
                                </p>
                            </div>

                            <Link
                                to="/services"
                                className="text-sm font-semibold underline underline-offset-4"
                            >
                                See all
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 min-[426px]:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">

                            {popularServices.map((service) => {
                                const ratings = feedbacks?.filter(feedback => feedback.requestId?.serviceId?._id.toString() === service._id.toString()).map(f => f.rating)

                                const rating = ratings?.reduce((sum, current) => sum + current, 0) / ratings?.length;

                                return (
                                    <div
                                        key={service.name}
                                        className="border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition"
                                    >
                                        <Link to={`/services/${service._id}`} className="h-40 bg-gray-100 flex items-center justify-center">
                                            <img src={service.image || '/default-service-image.jpeg'} alt={service.image} onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = '/default-service-image.jpeg';
                                            }}
                                                className='object-cover w-full h-full' />

                                        </Link>

                                        <div className="p-3 sm:p-4">

                                            <p className="text-xs text-gray-400">
                                                {service.category}
                                            </p>

                                            <h3 className="font-semibold text-sm sm:text-base mt-1">
                                                {service.name}
                                            </h3>

                                            <div className="flex items-center justify-between mt-4">

                                                <span className="font-bold text-sm">
                                                    ₹ {service.basePrice}
                                                </span>
                                                {ratings?.length > 0 && (
                                                    <span className="text-xs text-gray-500">
                                                        ★ {`${Math.round(rating * 2) / 2} (${ratings.length})`}
                                                    </span>
                                                )}

                                            </div>

                                        </div>

                                    </div>
                                )
                            })}

                        </div>

                    </section>


                    {/* Why Choose Us */}
                    <section id="about" className="py-12">

                        <div className="bg-black text-white rounded-3xl p-7 md:p-12">

                            <span className="text-xs tracking-widest text-gray-400 font-semibold">
                                WHY HOMESERVE?
                            </span>

                            <h2 className="text-3xl md:text-4xl font-bold mt-4 max-w-xl">
                                Quality service.
                                <br />
                                Complete peace of mind.
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-10">

                                <div className='bg-white p-4 text-black rounded-xl flex flex-col items-center'>
                                    <span className="text-5xl md:text-7xl"><MdVerified /></span>
                                    <h3 className="font-semibold mt-3 text-center">
                                        Verified Professionals
                                    </h3>
                                    <p className="text-sm text-gray-400 mt-2 text-center">
                                        Skilled service providers you can trust.
                                    </p>
                                </div>

                                <div className='bg-white p-4 text-black rounded-xl flex flex-col items-center'>
                                    <span className="text-5xl md:text-7xl"><MdPieChart /></span>
                                    <h3 className="font-semibold mt-3 text-center">
                                        Easy Scheduling
                                    </h3>
                                    <p className="text-sm text-gray-400 mt-2 text-center">
                                        Book services at a time that suits you.
                                    </p>
                                </div>

                                <div className='bg-white p-4 text-black rounded-xl flex flex-col items-center'>
                                    <span className="text-5xl md:text-7xl"><MdWorkspacePremium /></span>
                                    <h3 className="font-semibold mt-3 text-center">
                                        Quality Experience
                                    </h3>
                                    <p className="text-sm text-gray-400 mt-2 text-center">
                                        Convenient booking and service tracking.
                                    </p>
                                </div>

                            </div>

                        </div>

                    </section>


                    {!user && (

                        <section className="py-12 text-center">

                            <h2 className="text-3xl md:text-4xl font-bold">
                                Ready to take care of your home?
                            </h2>

                            <p className="text-gray-500 mt-3">
                                Get started with HomeServe today.
                            </p>

                            <Link
                                to="/register"
                                className="inline-block bg-black text-white px-8 py-4 rounded-xl font-semibold mt-7 hover:bg-gray-800 transition"
                            >
                                Create Your Account →
                            </Link>

                        </section>
                    )}

                </main>


                {/* Footer */}
                <footer className="border-t border-gray-100 py-8">
                    <div className="max-w-7xl mx-auto px-5 md:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">

                        <h2 className="text-xl font-bold">
                            HomeServe.
                        </h2>

                        <p className="text-xs text-gray-400">
                            © 2026 HomeServe. All rights reserved.
                        </p>
                        {!user && (
                            <div className="flex gap-5 text-sm text-gray-500">
                                <Link to="/login">Login</Link>
                                <Link to="/register">Register</Link>
                            </div>
                        )}

                    </div>
                </footer>


            </div>
        </>

    );
}

export default Home;