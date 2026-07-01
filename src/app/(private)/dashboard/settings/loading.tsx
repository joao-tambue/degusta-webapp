export default function SettingsLoading() {
  return (
    <div className="bg-[#F8F8F8] min-h-screen p-6">
      <div className="h-14 mb-6">
        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="space-y-6 px-5">
        <div className="flex gap-2">
          <div className="h-9 w-32 bg-gray-200 rounded animate-pulse" />
          <div className="h-9 w-40 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="bg-white rounded-lg h-64 animate-pulse" />
      </div>
    </div>
  );
}
