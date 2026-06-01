import { ArrowLeft, Calendar, DollarSign, User } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getActivitiesByOpportunityId } from "@/actions/activities";
import { getOpportunityById } from "@/actions/opportunities";
import { ActivityForm } from "@/components/forms/activity-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Activity, Opportunity } from "@/db/schema";

export const dynamic = "force-dynamic";

const stages = [
  {
    value: "qualification",
    label: "Qualification",
    color: "bg-blue-100 text-blue-800 border-blue-200",
  },
  {
    value: "presentation",
    label: "Presentation",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
  {
    value: "proposal",
    label: "Proposal",
    color: "bg-orange-100 text-orange-800 border-orange-200",
  },
  {
    value: "contracting",
    label: "Contracting",
    color: "bg-purple-100 text-purple-800 border-purple-200",
  },
  {
    value: "closed_won",
    label: "Closed Won",
    color: "bg-green-100 text-green-800 border-green-200",
  },
] as const;

export default async function OpportunityDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const opportunity: Opportunity | null = await getOpportunityById(params.id);
  if (!opportunity) notFound();

  const activities: Activity[] = await getActivitiesByOpportunityId(params.id);
  const stageInfo = stages.find((s) => s.value === opportunity.stage);

  const groupedActivities = stages.map((stage) => ({
    ...stage,
    activities: activities.filter((a) => a.stage === stage.value),
  }));

  return (
    <div className="space-y-6">
      <Link
        href="/opportunities"
        className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Opportunities
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-semibold">{opportunity.name}</h1>
            <span
              className={`px-3 py-1 rounded-full text-xs border ${stageInfo?.color}`}
            >
              {stageInfo?.label}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {stages.map((stage) => (
          <div
            key={stage.value}
            className={`flex-1 text-center px-3 py-2 rounded-md text-xs border ${
              stage.value === opportunity.stage
                ? stage.color
                : "bg-muted text-muted-foreground border-muted"
            }`}
          >
            {stage.label}
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {opportunity.totalValue
                ? `$${Number(opportunity.totalValue).toLocaleString()}`
                : "N/A"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Expected Close
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {opportunity.expectedCloseDate
                ? new Date(opportunity.expectedCloseDate).toLocaleDateString()
                : "N/A"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <User className="h-4 w-4" />
              Owner
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {opportunity.ownerUserId || "N/A"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Account
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {opportunity.accountId || "N/A"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activities & Notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <ActivityForm opportunityId={params.id} />

          {activities.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No activities yet. Add one above to get started.
            </p>
          ) : (
            <div className="space-y-4">
              {groupedActivities.map((group) => (
                <div key={group.value}>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs border ${group.color}`}
                    >
                      {group.label}
                      <span className="ml-1 text-xs opacity-75">
                        ({group.activities.length})
                      </span>
                    </span>
                  </div>
                  {group.activities.length === 0 ? (
                    <p className="text-xs text-muted-foreground ml-1">
                      No activities in this stage
                    </p>
                  ) : (
                    <div className="space-y-2 ml-1">
                      {group.activities.map((activity: Activity) => (
                        <ActivityRow
                          key={activity.id}
                          activity={activity}
                          stage={group}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ActivityRow({
  activity,
  stage,
}: {
  activity: Activity;
  stage: { label: string; color: string };
}) {
  return (
    <div className="p-3 rounded-md border">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activity.type === "task"
                  ? "bg-blue-100 text-blue-800"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {activity.type}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activity.status === "completed"
                  ? "bg-green-100 text-green-800"
                  : "bg-yellow-100 text-yellow-800"
              }`}
            >
              {activity.status?.replace("_", " ") || "N/A"}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs border ${stage.color}`}
            >
              {stage.label}
            </span>
          </div>
          <p className="text-sm">{activity.description}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {activity.createdAt
              ? new Date(activity.createdAt).toLocaleString()
              : "N/A"}
          </p>
        </div>
      </div>
    </div>
  );
}
