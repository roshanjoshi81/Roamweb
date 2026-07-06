import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SafetyPage() {
  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6 space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">Safety</h1>

      <Card>
        <CardHeader><CardTitle>Community Guidelines</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-text-secondary">
          <p>Roam is a community built on trust and respect. All members must:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Be respectful and kind to others</li>
            <li>Meet only in public places</li>
            <li>Report any suspicious behavior</li>
            <li>Never share personal financial information</li>
            <li>Follow local laws and regulations</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Emergency Contacts</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-text-secondary">
          <p>If you are in immediate danger, call local emergency services.</p>
          <p>Nepal Emergency: 100 (Police) | 101 (Fire) | 102 (Ambulance)</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Reporting</CardTitle></CardHeader>
        <CardContent className="text-text-secondary">
          To report a user or incident, go to their profile and use the Report button, or contact support.
        </CardContent>
      </Card>
    </div>
  );
}
