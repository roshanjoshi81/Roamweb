import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6 space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">Help</h1>

      <Card>
        <CardHeader><CardTitle>Getting Started</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-text-secondary">
          <p>Complete your profile, set your interests, and start matching with people nearby.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>FAQ</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-text-secondary">
          <div>
            <p className="font-medium text-text-primary">How do matches work?</p>
            <p>We suggest people near you with similar interests. You can send a hangout request to anyone you match with.</p>
          </div>
          <div>
            <p className="font-medium text-text-primary">How are points calculated?</p>
            <p>You earn points for each hangout. Bonuses are applied for meeting new people, trying new places, and maintaining streaks.</p>
          </div>
          <div>
            <p className="font-medium text-text-primary">How do I verify my account?</p>
            <p>Complete the selfie verification during onboarding. This helps keep our community safe.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Contact Support</CardTitle></CardHeader>
        <CardContent className="text-text-secondary">
          <p>Email: support@roam.com</p>
          <p>Response time: within 24 hours</p>
        </CardContent>
      </Card>
    </div>
  );
}
