"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Flag, X } from "lucide-react";

const REPORT_CATEGORIES = [
  { value: "spam", label: "Spam" },
  { value: "fake_profile", label: "Fake Profile" },
  { value: "harassment", label: "Harassment" },
  { value: "inappropriate", label: "Inappropriate Behaviour" },
  { value: "scam", label: "Scam" },
  { value: "no_show", label: "No-show" },
  { value: "other", label: "Other" },
];

interface ReportDialogProps {
  userId: string;
  open: boolean;
  onClose: () => void;
}

export function ReportDialog({ userId, open, onClose }: ReportDialogProps) {
  const [category, setCategory] = useState<string>("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  if (!open) return null;

  const handleSubmit = async () => {
    if (!category) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${userId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, description: description || undefined }),
      });
      if (!res.ok) throw new Error("Failed to submit report");
      setSubmitted(true);
      toast("Report submitted. We'll review it shortly.", "success");
    } catch {
      toast("Failed to submit report. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-lg border border-border-default bg-bg-primary p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
        {submitted ? (
          <div className="text-center py-6">
            <div className="text-4xl mb-3">✅</div>
            <h3 className="text-lg font-semibold text-text-primary mb-1">Report Submitted</h3>
            <p className="text-sm text-text-secondary">Thank you for helping keep Roam safe.</p>
            <Button variant="outline" className="mt-4" onClick={onClose}>Close</Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                <Flag className="h-4 w-4 text-error" />
                Report User
              </h3>
              <button onClick={onClose} className="text-text-tertiary hover:text-text-primary">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-text-secondary mb-4">Why are you reporting this user?</p>
            <div className="space-y-2 mb-4">
              {REPORT_CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={`w-full rounded-lg border p-3 text-left text-sm transition-colors ${
                    category === cat.value
                      ? "border-error bg-error/5 text-error"
                      : "border-border-default text-text-secondary hover:border-border-hover"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <Input
              placeholder="Additional details (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mb-4"
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button onClick={handleSubmit} loading={loading} disabled={!category}>
                Submit Report
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
