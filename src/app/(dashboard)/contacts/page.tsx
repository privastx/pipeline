import { getAccounts } from "@/actions/accounts";
import { getContactsByAccountId } from "@/actions/contacts";
import { ContactsPageClient } from "@/components/contacts/contacts-client";
import type { Account } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function ContactsPage() {
  const accounts: Account[] = await getAccounts();

  const accountsWithContacts = await Promise.all(
    accounts.map(async (account) => {
      const contacts = await getContactsByAccountId(account.id);
      return { account, contacts };
    }),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Contacts</h1>
      </div>
      <ContactsPageClient accountsWithContacts={accountsWithContacts} />
    </div>
  );
}
