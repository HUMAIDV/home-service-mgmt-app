import { Link } from "react-router-dom";

function StatsCard({
    totalServices,
    totalBookings,
    totalSchedules,
    totalUsers,
    totalCustomers,
    totalPartners,
    totalFeedbacks
}) {

    const stats = [
        {
            title: "Total Services",
            value: totalServices,
            icon: "🔧",
            description: "Recently listed services",
            link: 'services'
        },
        {
            title: "Total Bookings",
            value: totalBookings,
            icon: "📜",
            description: "Service requests received",
            link: 'bookings'
        },
        // {
        //     title: "Total Sales",
        //     value: `₹570`,
        //     icon: "💰",
        //     description: "From successful payments",
        // },
        // {
        //     title: "Pending Orders",
        //     value: 2,
        //     icon: "⏳",
        //     description: "Awaiting fulfilment",
        // },
        {
            title: "Total Schedules",
            value: totalSchedules,
            icon: "📔",
            description: "Service requests scheduled",
            link: 'schedules'
        },
        {
            title: "Total Users",
            value: totalUsers,
            icon: "👥",
            description: "Using platform",
        },
        {
            title: "Total Customers",
            value: totalCustomers,
            icon: "🧔",
            description: "Getting services",
            link: 'customers'
        },
        {
            title: "Total Partners",
            value: totalPartners,
            icon: "👨‍🔧",
            description: "Providing services",
            link: 'partners'
        },
        {
            title: "Total Feedbacks",
            value: totalFeedbacks,
            icon: "📝",
            description: "recorded",
            link: 'feedbacks'
        },
    ];


    return (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 ">
            {stats?.map((stat) => (
                <Link
                    to={stat.link}
                    key={stat.title}
                    className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                    <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-500 mr-5">
                            {stat.title}
                        </p>

                        <span className="text-3xl">
                            {stat.icon}
                        </span>
                    </div>

                    <h2 className="mt-5 text-3xl font-bold text-[#183b2a]">
                        {stat.value}
                    </h2>

                    <p className="mt-2 text-sm text-gray-400">
                        {stat.description}
                    </p>
                </Link>
            ))}
        </div>

    )
}

export default StatsCard