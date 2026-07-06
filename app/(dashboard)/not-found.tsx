export default function DashboardNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <h2 className="text-xl font-semibold">Page Not Found</h2>
      <p className="text-muted-foreground">The page you are looking for does not exist.</p>
      <a href="/dashboard" className="inline-flex items-center justify-center h-10 px-4 rounded-md text-sm font-medium bg-brand-500 text-white hover:bg-brand-600">Go Home</a>
    </div>
  );
}
