export default function MarketingLoading() {
  return (
    <div className="bg-[#F8F8F8] min-h-screen p-6">
      <div className="h-14 mb-6 flex items-center gap-2 px-3">
        <div className="h-6 w-6 rounded bg-gray-200 animate-pulse" />
        <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="space-y-4 px-5">
        <div className="flex gap-2">
          <div className="h-9 w-40 bg-gray-200 rounded animate-pulse" />
          <div className="h-9 w-32 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-lg h-64 animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
