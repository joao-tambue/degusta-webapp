export default function PrivateLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F8F8]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#FF8901]" />
        <p className="text-sm text-gray-500">A carregar...</p>
      </div>
    </div>
  );
}
