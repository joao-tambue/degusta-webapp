import dynamic from "next/dynamic";

const RegisterForm = dynamic(
  () => import("@/components/RegisterFrom").then((m) => ({ default: m.RegisterForm })),
  {
    loading: () => (
      <div className="flex min-h-svh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-[#FF8901]" />
      </div>
    ),
  }
);

export default function RegisterPage() {
  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <RegisterForm />
      </div>
    </div>
  );
}
