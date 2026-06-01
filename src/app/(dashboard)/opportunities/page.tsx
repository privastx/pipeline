import { getAccounts } from "@/actions/accounts";
import { getOpportunities } from "@/actions/opportunities";
import OpportunitiesClient from "@/components/opportunities/opportunities-client";
import type { Opportunity } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function OpportunitiesPage() {
  const opportunities: Opportunity[] = await getOpportunities();
  const accounts = await getAccounts();

  return (
    <OpportunitiesClient opportunities={opportunities} accounts={accounts} />
  );
}
