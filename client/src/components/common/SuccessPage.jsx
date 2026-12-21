import { Link } from "react-router-dom";

export default function SuccessPage() {
  return (
    <main className="min-h-screen bg-white text-black flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md border border-black p-8 sm:p-10 text-center">
        <div className="h-15 w-15 rounded-full bg-black text-white flex items-center justify-center mb-6 mx-auto">
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <p className="text-xs uppercase tracking-[0.2em] text-neutral-500 mb-2">
          SUCCESS
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-3">
          Booking Confirmed!
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mb-8">
          We&apos;ve received your booking request and will assign your request to one of our partners asap. 
          <br />
          <b>Please pay the partner at your premises.</b>
        </p>
          <p className="text-black font-medium mb-8"></p>
        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/bookings"
            className="flex-1 text-center bg-black text-white text-sm font-medium py-3 px-4 hover:bg-neutral-800 transition-colors"
          >
            View Bookings
          </Link>
          <Link
            to="/"
            className="flex-1 text-center border border-black text-black text-sm font-medium py-3 px-4 hover:bg-neutral-100 transition-colors"
          >
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
