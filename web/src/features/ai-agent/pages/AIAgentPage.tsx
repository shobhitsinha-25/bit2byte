import BookingChat from "../components/BookingChat";

const AIAgentPage = () => {
  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-gray-900">
            Find Your Perfect Mentor
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Tell us what you want to learn. Our AI assistant
            will help you find and book the right mentor.
          </p>
        </div>

        <BookingChat />
      </div>
    </div>
  );
};

export default AIAgentPage;