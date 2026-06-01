import { ArrowLeft, Building2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getAccountById } from "@/actions/accounts";
import { getContactsByAccountId } from "@/actions/contacts";
import { AccountDetailClient } from "@/components/accounts/account-detail-client";
import { AccountDetailContacts } from "@/components/accounts/account-detail-contacts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AccountDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const account = await getAccountById(params.id);
  if (!account) notFound();

  const contacts = await getContactsByAccountId(params.id);

  return (
    <div className="space-y-6">
      <Link
        href="/accounts"
        className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Accounts
      </Link>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Building2 className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-semibold">{account.name}</h1>
            {account.website && (
              <p className="text-muted-foreground">{account.website}</p>
            )}
          </div>
        </div>
        <AccountDetailClient
          account={{
            id: account.id,
            name: account.name,
            website: account.website,
            industry: account.industry,
            createdAt: account.createdAt?.toString() || "",
          }}
          initialContacts={contacts}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Industry
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>{account.industry || "Not specified"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Created
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              {account.createdAt
                ? new Date(account.createdAt).toLocaleDateString()
                : "N/A"}
            </p>
          </CardContent>
        </Card>
      </div>

      <AccountDetailContacts contacts={contacts} accountId={account.id} />
    </div>
  );
}
