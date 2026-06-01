import { getServerSession } from "next-auth";

import { getAccounts } from "@/actions/accounts";
import { getContacts } from "@/actions/contacts";
import { getOpportunities } from "@/actions/opportunities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  const [accounts, contacts, opportunities] = await Promise.all([
    getAccounts(),
    getContacts(),
    getOpportunities(),
  ]);

  const activeOpps = opportunities.filter((o) => o.stage !== "closed_won");
  const pipelineValue = opportunities
    .filter((o) => o.stage !== "closed_won")
    .reduce((sum, o) => sum + Number(o.totalValue || 0), 0);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-2">Dashboard</h1>
      <p className="text-muted-foreground mb-6">
        Welcome back, {session?.user?.name || "User"}. Here&apos;s your CRM
        overview.
      </p>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Accounts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{accounts.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Contacts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{contacts.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{activeOpps.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pipeline Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              ${pipelineValue.toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
