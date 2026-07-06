"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GoogleButton } from "@/components/auth/google-button";
import { APP_NAME, APP_TAGLINE, OTP_LENGTH } from "@/lib/constants";

function getInitialError(): string {
  if (typeof window === "undefined") return "";
  const err = new URLSearchParams(window.location.search).get("error");
  const messages: Record<string, string> = {
    google_cancelled: "Google sign-in was cancelled",
    auth_failed: "Authentication failed. Please try again.",
    missing_code: "Invalid authentication response",
    profile_creation_failed: "Could not create your profile. Please try again.",
    unexpected: "An unexpected error occurred. Please try again.",
  };
  return err ? messages[err] ?? "" : "";
}

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(getInitialError);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: `+977${phone.replace(/^0+/, "")}` }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message || "Failed to send OTP");
      }

      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: `+977${phone.replace(/^0+/, "")}`,
          code,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message || "Invalid code");
      }

      sessionStorage.setItem("roam_name", name);
      router.push("/verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Join {APP_NAME}</CardTitle>
          <CardDescription>{APP_TAGLINE}</CardDescription>
        </CardHeader>
        <CardContent>
          {error && step === "phone" && (
            <p className="mb-4 text-xs text-error text-center">{error}</p>
          )}
          {step === "phone" ? (
            <>
              <div className="mb-6">
                <GoogleButton />
              </div>
              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border-default" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-bg-primary px-2 text-text-tertiary">or continue with phone</span>
                </div>
              </div>
              <form onSubmit={handleSendOTP} className="space-y-4">
                <Input
                  label="Your Name"
                  type="text"
                  placeholder="Prakash"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  placeholder="98XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  required
                />
                <p className="text-xs text-text-tertiary">
                  Enter your name and Nepali phone number to get started.
                </p>
                <Button type="submit" loading={loading} className="w-full">
                  Send OTP
                </Button>
                <p className="text-center text-sm text-text-secondary">
                  Already have an account?{" "}
                  <Link href="/login" className="text-brand-500 hover:underline">
                    Log in
                  </Link>
                </p>
              </form>
            </>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <Input
                label={`Enter the ${OTP_LENGTH}-digit code sent to +977${phone}`}
                type="text"
                inputMode="numeric"
                placeholder="000000"
                maxLength={OTP_LENGTH}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                error={error}
                required
              />
              <Button type="submit" loading={loading} className="w-full">
                Verify & Continue
              </Button>
              <button
                type="button"
                onClick={() => setStep("phone")}
                className="w-full text-center text-sm text-text-secondary hover:text-text-primary"
              >
                Change phone number
              </button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
