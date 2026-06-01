import { ExternalLink } from "lucide-react";
import Link from "next/link";

import { getAccounts } from "@/actions/accounts";
import { EmptyState } from "@/components/common/empty-state";
import { AccountForm } from "@/components/forms/account-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Account } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const accounts: Account[] = await getAccounts();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Accounts</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Account List</CardTitle>
            </CardHeader>
            <CardContent>
              {accounts.length === 0 ? (
                <EmptyState
                  title="No accounts yet"
                  description="Create your first account to get started."
                />
              ) : (
                <div className="space-y-2">
                  {accounts.map((account: Account) => (
                    <Link
                      key={account.id}
                      href={`/accounts/${account.id}`}
                      className="flex items-center justify-between p-3 rounded-md hover:bg-accent transition-colors block"
                    >
                      <div>
                        <p className="font-medium">{account.name}</p>
                        {account.website && (
                          <p className="text-sm text-muted-foreground">
                            {account.website}
                          </p>
                        )}
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>New Account</CardTitle>
            </CardHeader>
            <CardContent>
              <AccountForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
