import Link from "next/link";

export default function AuthNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <h2 className="text-xl font-semibold">Page Not Found</h2>
      <p className="text-text-secondary">The authentication page you are looking for does not exist.</p>
      <Link href="/login" className="text-brand-500 hover:underline">Go to Login</Link>
    </div>
  );
}
