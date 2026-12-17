import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import useAuthStore from '../store/authStore';
import BottomNavbar from '../components/layout/BottomNavbar';
import api from '../services/api';
import { useServices } from '../hooks/useServices';
import { useFeedbacks } from '../hooks/useFeedback';
import Loader from '../components/common/Loader';
import useQueryStore from '../store/queryStore';

function Services() {

    const { search, selectedCategory, setSearch, setSelectedCategory } = useQueryStore();

    // const [search, setSearch] = useState('');
    // const [selectedCategory, setSelectedCategory] = useState('All');
    const [sortBy, setSortBy] = useState('default');

    const {
        services,
        isLoading,
        isError,
        error
    } = useServices();

    const categories = [...new Set(services?.map(s => s.category))];

    categories.unshift('All')

    const { feedbacks } = useFeedbacks()

    const filteredServices = useMemo(() => {
        let result = services ? [...services] : [];

        // Search filter
        if (search.trim()) {
            result = result.filter(service =>
                service.name.toLowerCase().includes(search.toLowerCase()) ||
                service.category.toLowerCase().includes(search.toLowerCase())
            );
        }

        // Category filter
        if (selectedCategory !== 'All') {
            result = result.filter(service =>
                service.category === selectedCategory
            );
        }

        // Sorting
        if (sortBy === 'price-low') {
            result.sort((a, b) => a.basePrice - b.basePrice);
        } else if (sortBy === 'price-high') {
            result.sort((a, b) => b.basePrice - a.basePrice);
        }

        return result;
    }, [services, search, selectedCategory, sortBy]);

    const clearFilters = () => {
        setSearch('');
        setSelectedCategory('All');
        setSortBy('default');
    };

    if (isLoading) return (<Loader />);

    if (isError) {
        return <p className="p-10 text-center text-gray-500">{error.response?.data?.message || 'Failed to load services'}</p>;
    }

    return (
        <div className="min-h-screen bg-white text-black pb-24">

            <main className="max-w-7xl mx-auto px-5 md:px-8 py-8">

                {/* Heading */}
                <section>
                    <p className="text-xs font-semibold text-gray-400 tracking-widest">
                        EXPLORE HOMESERVE
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold mt-2">
                        All Services
                    </h1>

                    <p className="text-gray-500 text-sm mt-2">
                        Find the right professional for your home.
                    </p>
                </section>

                {/* Search */}
                <div className="mt-7">
                    <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4">
                        <span className="text-xl text-gray-400">⌕</span>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search services..."
                            className="w-full py-4 outline-none text-sm"
                        />
                    </div>
                </div>

                {/* Categories */}
                <section className="mt-7">
                    <h2 className="font-bold text-sm mb-3">
                        Categories
                    </h2>

                    <div className="flex gap-2 overflow-x-auto pb-2">
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`px-4 py-2.5 rounded-full text-sm whitespace-nowrap border transition ${selectedCategory === category
                                    ? 'bg-black text-white border-black'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-black'
                                    }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </section>

                {/* Results header */}
                <section className="mt-8 flex items-center justify-between gap-3">
                    <div>
                        <h2 className="font-bold text-lg">
                            Available Services
                        </h2>

                        <p className="text-xs text-gray-400 mt-1">
                            {filteredServices.length} services found
                        </p>
                    </div>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="border border-gray-200 rounded-lg px-3 py-2 text-xs bg-white outline-none"
                    >
                        <option value="default">Sort by</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                    </select>
                </section>

                {/* Service Cards */}
                <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5 mt-5 service-card-container">

                    {filteredServices.map(service => {

                        const ratings = feedbacks?.filter(feedback => feedback.requestId?.serviceId?._id.toString() === service._id.toString()).map(f => f.rating)

                        const rating = ratings?.reduce((sum, current) => sum + current, 0) / ratings?.length;

                        return (
                            <div
                                key={service._id}
                                className="border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition"
                            >
                                <Link to={`/services/${service._id}`} className="h-40 bg-gray-100 flex items-center justify-center">
                                    <img src={service.image || '/default-service-image.png'} alt={service.image} onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = '/default-service-image.jpeg';
                                        // e.currentTarget.width = 1;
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

                                    <Link
                                        to={`/services/${service._id}/book`}
                                        className="block text-center bg-black text-white rounded-lg py-2.5 mt-4 text-xs font-semibold hover:bg-gray-800 transition"
                                    >
                                        Book Service
                                    </Link>
                                </div>
                            </div>
                        )
                    })}

                </section>

                {/* Empty state */}
                {filteredServices.length === 0 && (
                    <div className="text-center py-20">
                        <div className="text-4xl text-gray-300">⌕</div>

                        <h3 className="font-bold mt-4">
                            No services found
                        </h3>

                        <p className="text-sm text-gray-400 mt-2">
                            Try changing your search or filters.
                        </p>

                        <button
                            onClick={clearFilters}
                            className="bg-black text-white px-5 py-3 rounded-xl text-sm mt-5"
                        >
                            Clear Filters
                        </button>
                    </div>
                )}

            </main>
            <BottomNavbar />
        </div>
    );
}

export default Services;