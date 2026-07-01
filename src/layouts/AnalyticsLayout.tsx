interface AnalyticsLayoutProps {
  children: React.ReactNode;
}

export function AnalyticsLayout({ children }: AnalyticsLayoutProps) {
  return (
    <div className="bg-gray-50 min-h-screen">
      {children}
    </div>
  );
}
