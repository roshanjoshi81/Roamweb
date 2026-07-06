import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-border-default bg-bg-primary/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="text-xl font-bold text-brand-500">
            {APP_NAME}
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
            {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
              <Link href="/dashboard?demo=true">
                <Button variant="outline">Demo Mode</Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="max-w-2xl space-y-8">
          <h1 className="text-4xl font-bold tracking-tight text-text-primary sm:text-5xl md:text-6xl">
            Find real friends,
            <br />
            <span className="text-brand-500">right now, near you.</span>
          </h1>
          <p className="mx-auto max-w-lg text-lg text-text-secondary">
            The app that connects verified real people near you who are free right now.
            No swiping. No romance. Just real friendships.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started Free
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                I already have an account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-border-default bg-bg-secondary py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { icon: "📱", title: "Phone Signup", desc: "Quick OTP verification. No passwords needed." },
              { icon: "✅", title: "Real People", desc: "Live selfie verification means everyone is who they say they are." },
              { icon: "🎯", title: "3 Ways to Connect", desc: "Targeted, Open Status, or Broadcast — your comfort level, your choice." },
            ].map((item) => (
              <div key={item.title} className="rounded-lg border border-border-default bg-bg-primary p-6 text-center">
                <div className="text-3xl mb-3">{item.icon}</div>
                <h3 className="font-semibold text-text-primary mb-1">{item.title}</h3>
                <p className="text-sm text-text-secondary">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <blockquote className="text-xl italic text-text-secondary">
            &ldquo;I moved to Kathmandu alone. Roam helped me find my first real friend in a week.&rdquo;
          </blockquote>
          <p className="mt-4 text-sm text-text-tertiary">— First Roam user, Pulchowk Campus</p>
        </div>
      </section>

      <footer className="border-t border-border-default py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-text-tertiary md:flex-row">
          <p>&copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/safety" className="hover:text-text-secondary">Safety</Link>
            <Link href="/help" className="hover:text-text-secondary">Help</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
